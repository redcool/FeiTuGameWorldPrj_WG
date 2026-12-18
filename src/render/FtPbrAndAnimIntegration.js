// FtPbrAndAnimIntegration.js — 《废土中的正义》v0.3.1.0（决策 #73）FTEngine v0.5.5.0 零妥协渲染与动画集成子系统（<= 420L）。
// 核心职责：
//   1. 全场 FT_PBR 真上屏（convertSceneToFtPbr 原生保留 prevCacheKey/ftatLayout/blendSlotBudget，已拆除 Phase M5 临时垫片）；
//   2. GPU AnimTexture 默认化（CharacterAnimationComponent + SharedBoneTexturePool 覆盖 50 骨人形、71 骨 float32 机甲与 28 骨变异鼠/巨鼠 Boss，FTAT v2 0 新增纹理槽位）；
//   3. 维护真实 SceneGraphWorld（GameObject + Transform SSOT）与复合 pbrAdapter/animController 供 FTEditor 与 FT Statistics 直连。

import { createSceneGraphWorld } from '@ft/common/scene-graph/index.js';
import {
  FLOATS_PER_BONE,
  createBoneTextureAtlas,
  createSharedBoneTexturePool,
  writeColumnMajorMatrixToAtlas,
} from '@ft/common/anim-texture/index.js';
import {
  FT_PBR_DIAGNOSTIC_MODES,
  convertSceneToFtPbr,
} from '@ft/engine/rendering/pbr/FtPbrMaterialAdapter.js';
import {
  ANIMATION_MODES,
  CPU_FALLBACK_REASONS,
  CharacterAnimationComponent,
} from '@ft/engine/animation/CharacterAnimationComponent.js';

const IDENTITY_MAT4 = new Float32Array([
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 0, 1,
]);

/**
 * 构建 1 帧绑定姿态静态 BoneTexture 图集（用于无内置剪辑的 71 骨侦察机甲保活 GPU AnimTexture float32 管线）。
 */
function buildSingleFrameIdentityBoneAtlas(boneCount, boneNames = null, precision = 'float32') {
  const safeCount = Math.max(1, Math.trunc(Number(boneCount) || 1));
  const names =
    Array.isArray(boneNames) && boneNames.length === safeCount
      ? boneNames
      : Array.from({ length: safeCount }, (_v, idx) => `Bone_${idx}`);
  const floatData = new Float32Array(safeCount * FLOATS_PER_BONE);
  for (let b = 0; b < safeCount; b += 1) {
    writeColumnMajorMatrixToAtlas(floatData, safeCount, 0, b, IDENTITY_MAT4);
  }
  return createBoneTextureAtlas({
    boneCount: safeCount,
    totalFrames: 1,
    sampleFrameRate: 30,
    precision,
    boneNames: names,
    clips: [{ name: 'Idle', startFrame: 0, endFrame: 0, durationSeconds: 1.0, isLooping: true }],
    floatData,
  });
}

/**
 * 创建 FTEngine v0.5.3.0 FT_PBR + CharacterAnimationComponent + SceneGraphWorld 零妥协集成器。
 */
export function createFtPbrAndAnimIntegration({
  THREE = null,
  renderer = null,
  scene = null,
  simulation = null,
} = {}) {
  const sceneGraphWorld = createSceneGraphWorld({ worldName: 'SteelboneVillageWorld' });
  const sharedBonePool = createSharedBoneTexturePool();

  const villageRootGo = sceneGraphWorld.createGameObject({
    name: 'SteelboneVillage_0_0',
    tag: 'WorldChunk',
    editorFolderPath: 'World/Chunks',
  });
  villageRootGo.transform.setLocalPosition(50, 0, 50);

  const heroGo = sceneGraphWorld.createGameObject({
    name: 'Hero_LinChuan',
    tag: 'Player',
    editorFolderPath: 'Characters/Hero',
  });
  heroGo.transform.setLocalPosition(50, 0, 50);

  const mechGo = sceneGraphWorld.createGameObject({
    name: 'ReconMech_01_71Bone',
    tag: 'Vehicle',
    editorFolderPath: 'Characters/Mech',
  });
  mechGo.transform.setLocalPosition(56, 0, 44);

  const npcGroupGo = sceneGraphWorld.createGameObject({
    name: 'SteelboneVillagers_50Bone',
    tag: 'NPCs',
    editorFolderPath: 'Characters/NPCs',
  });

  const rigidEnemiesGo = sceneGraphWorld.createGameObject({
    name: 'RigidProceduralEnemies',
    tag: 'Enemies',
    editorFolderPath: 'Characters/Enemies',
  });

  /** @type {Map<string, ReturnType<typeof convertSceneToFtPbr>>} */
  const pbrHandles = new Map();
  /** @type {Map<string, CharacterAnimationComponent>} */
  const animComponents = new Map();

  let activePbrMode = FT_PBR_DIAGNOSTIC_MODES.FT_PBR;
  let lastAmbientShState = { sh9: null, sh16: null, mode: 'SH16_Radiance', intensity: 1.0, enabled: true };
  let lastIblUniformIntensity = 1.0;
  // v0.4.1.0（决策 #84 根治 #2）：清理室外墙体/地面强制 interiorFloor/detailNormal/sss 残留，吃透 FTEngine v0.6.0.0 线性光照修复呈现锐利 90° 墙角立体感
  const globalPbrParams = {
    rainWetness: 0.0,
    snowAmount: 0.0,
    detailNormalStrength: 0.0,
    sssStrength: 0.0,
    ditherOpacity: 1.0,
    interiorFloor: 0.0,
  };

  let lastAnimUpdateMs = 0.08;
  let npcGpuVatCount = 0;
  let npcCpuSkinnedCount = 0;
  let humanoidEnemyGpuVatCount = 0;
  let mutantRatGpuVatCount = 0;
  let rigidProceduralEnemyCount = 0;
  let mechBoneCount = 71;
  let mechPrecision = 'float32';
  let layeredCombatRef = null;
  let disposed = false;

  // 默认预挂 1 个 rigid_procedural 组件占位，待实机敌兵同步时更新真实计数
  const rigidEnemyComp = rigidEnemiesGo.addComponent(
    new CharacterAnimationComponent({
      rigId: 'forma_rigid_procedural_enemies',
      cpuFallbackReason: CPU_FALLBACK_REASONS.RIGID_PROCEDURAL,
      renderer,
      THREE,
    })
  );
  animComponents.set('rigid_enemies', rigidEnemyComp);

  /**
   * 对任意 Three.js 子树执行 FT_PBR 零妥协材质升级。
   * v0.3.1.0：FTEngine v0.5.5.0 FtPbrMaterialAdapter.js:167-191 已原生保留 prevCacheKey/ftatLayout/blendSlotBudget，
   * 已彻底拆除 Phase M5 本地缓存键临时垫片。
   */
  function upgradeSubtreeToFtPbr(rootObject, tag = 'default', extraOptions = {}) {
    if (disposed || !rootObject || !THREE) return null;

    const oldHandle = pbrHandles.get(tag);
    if (oldHandle) {
      oldHandle.dispose();
      pbrHandles.delete(tag);
    }

    const handle = convertSceneToFtPbr(rootObject, {
      THREE,
      interiorFloor: globalPbrParams.interiorFloor,
      detailNormalStrength: globalPbrParams.detailNormalStrength,
      rainWetness: globalPbrParams.rainWetness,
      snowAmount: globalPbrParams.snowAmount,
      sssStrength: globalPbrParams.sssStrength,
      maxTextureSlots: 16,
      ...extraOptions,
    });

    if (activePbrMode !== FT_PBR_DIAGNOSTIC_MODES.FT_PBR) {
      handle.setPbrDiagnosticMode(activePbrMode);
    }
    // 决策 #89：异步加载的子树（商业套件/NPC/区块）升级 FT_PBR 后立即同步当前 SH16/SH9 与 IBL 状态
    if (lastAmbientShState.sh9 || lastAmbientShState.sh16 || lastAmbientShState.mode !== 'SH16_Radiance') {
      handle.setAmbientSh?.(lastAmbientShState);
    }
    handle.setIblIntensity?.(lastIblUniformIntensity);
    pbrHandles.set(tag, handle);
    return handle;
  }

  function releaseFtPbrSubtree(tag) {
    const oldHandle = pbrHandles.get(tag);
    if (oldHandle) {
      oldHandle.dispose();
      pbrHandles.delete(tag);
      return true;
    }
    return false;
  }

  /**
   * 注册主角 50 骨 GPU AnimTexture 组件（接入 SharedBoneTexturePool）。
   */
  function registerHeroGpuVat({ atlas = null, rigId = 'hero_linchuan_50bone' } = {}) {
    if (disposed) return null;
    const prev = animComponents.get('hero');
    if (prev) {
      prev.onDestroy?.();
      prev.dispose?.();
      animComponents.delete('hero');
    }
    const effectiveAtlas = atlas || buildSingleFrameIdentityBoneAtlas(50);
    const comp = heroGo.addComponent(
      new CharacterAnimationComponent({
        rigId,
        atlas: effectiveAtlas,
        sharedPool: sharedBonePool,
        renderer,
        THREE,
        precision: 'auto',
        maxSpanMeters: 1.85,
        defaultClipName: effectiveAtlas.clips?.[0]?.name || 'Idle',
      })
    );
    animComponents.set('hero', comp);
    return comp;
  }

  /**
   * 注册 71 骨侦察机甲 GPU AnimTexture 组件（precision:'auto' + 71 骨 / 3.35m 跨度自动升格 float32 防抖）。
   */
  function registerReconMech71Bone({ mechRoot = null, boneCount = 71, maxSpanMeters = 3.35 } = {}) {
    if (disposed) return null;
    let detectedBones = boneCount;
    let boneNames = null;
    if (mechRoot && typeof mechRoot.traverse === 'function') {
      mechRoot.traverse((child) => {
        if (child.isSkinnedMesh && child.skeleton?.bones?.length) {
          detectedBones = child.skeleton.bones.length;
          boneNames = child.skeleton.bones.map((b, i) => b.name || `MechBone_${i}`);
        }
      });
    }
    const prev = animComponents.get('recon_mech');
    if (prev) {
      prev.onDestroy?.();
      prev.dispose?.();
      animComponents.delete('recon_mech');
    }
    const mechAtlas = buildSingleFrameIdentityBoneAtlas(detectedBones, boneNames);
    const comp = mechGo.addComponent(
      new CharacterAnimationComponent({
        rigId: 'recon_mech_71bone',
        atlas: mechAtlas,
        boneCount: detectedBones,
        maxSpanMeters,
        precision: 'auto',
        sharedPool: sharedBonePool,
        renderer,
        THREE,
      })
    );
    mechBoneCount = detectedBones;
    mechPrecision = comp.precisionDecision?.precision || 'float32';
    animComponents.set('recon_mech', comp);
    return comp;
  }

  function registerMutantRatGpuVat({ atlas = null, rigId = 'mutant_rat_28bone', maxSpanMeters = 3.2 } = {}) {
    if (disposed) return null;
    const prev = animComponents.get(rigId);
    if (prev) {
      prev.onDestroy?.();
      prev.dispose?.();
      animComponents.delete(rigId);
    }
    const effectiveAtlas = atlas || buildSingleFrameIdentityBoneAtlas(28, null, 'float16');
    const ratGo = sceneGraphWorld.createGameObject({
      name: rigId,
      tag: 'MutantRat',
      editorFolderPath: 'Characters/Enemies',
    });
    const comp = ratGo.addComponent(
      new CharacterAnimationComponent({
        rigId,
        atlas: effectiveAtlas,
        boneCount: effectiveAtlas.boneCount || 28,
        maxSpanMeters,
        precision: 'auto',
        sharedPool: sharedBonePool,
        renderer,
        THREE,
        defaultClipName: effectiveAtlas.clips?.[0]?.name || 'rat_idle',
      })
    );
    animComponents.set(rigId, comp);
    return comp;
  }

  function registerLayeredCombatController(layeredCombat) {
    layeredCombatRef = layeredCombat || null;
  }

  /**
   * 同步钢骨村村民（50 骨共享池 GPU VAT）与活跃敌人（GPU VAT 人形/变异鼠 vs rigid_procedural 非骨骼刚体）计数。
   */
  function syncLiveAnimCounters({
    npcGpuVat = 0,
    npcCpuSkinned = 0,
    humanoidEnemyGpuVat = 0,
    mutantRatGpuVat = 0,
    rigidProceduralEnemies = 0,
    animMs = 0.08,
  } = {}) {
    npcGpuVatCount = Math.max(0, Math.trunc(Number(npcGpuVat) || 0));
    npcCpuSkinnedCount = Math.max(0, Math.trunc(Number(npcCpuSkinned) || 0));
    humanoidEnemyGpuVatCount = Math.max(0, Math.trunc(Number(humanoidEnemyGpuVat) || 0));
    mutantRatGpuVatCount = Math.max(0, Math.trunc(Number(mutantRatGpuVat) || 0));
    rigidProceduralEnemyCount = Math.max(0, Math.trunc(Number(rigidProceduralEnemies) || 0));
    if (Number.isFinite(Number(animMs))) lastAnimUpdateMs = Math.max(0.01, Number(animMs));
    rigidEnemyComp.instanceCount = Math.max(1, rigidProceduralEnemyCount);
    if (simulation?.player?.position) {
      const p = simulation.player.position;
      heroGo.transform.setLocalPosition(p.x || 0, p.y || 0, p.z || 0);
    }
  }

  function getAnimStats() {
    const heroComp = animComponents.get('hero');
    const mechComp = animComponents.get('recon_mech');
    const heroGpu = heroComp?.mode === ANIMATION_MODES.GPU_ANIM_TEXTURE ? 1 : 0;
    const mechGpu = mechComp?.mode === ANIMATION_MODES.GPU_ANIM_TEXTURE ? 1 : 0;
    const gpuVatInstances = heroGpu + mechGpu + npcGpuVatCount + humanoidEnemyGpuVatCount + mutantRatGpuVatCount;
    const cpuSkinnedCount = npcCpuSkinnedCount;
    const rigidProceduralCount = rigidProceduralEnemyCount;
    const combatTel = layeredCombatRef?.getTelemetry?.() || null;
    return {
      gpuVatInstances,
      cpuSkinnedCount,
      rigidProceduralCount,
      animMs: Number(lastAnimUpdateMs.toFixed(2)),
      // rigid_procedural 严守免误报黄警；仅当存在未授权 CPU 蒙皮且无 GPU VAT 时告警
      cpuFallbackWarning: cpuSkinnedCount > 0 && gpuVatInstances === 0,
      mechBoneCount,
      mechPrecision,
      mutantRatGpuVatCount,
      layeredCombatState: combatTel?.stateId || 'Idle',
      activeBlendSlots: combatTel?.activeBlendSlots ?? 1,
      ftatLayout: combatTel?.ftatLayout || 'ftat_v2_pos_quat_2texel',
      sharedBonePoolEntries: sharedBonePool.getDiagnostics?.()?.entryCount ?? sharedBonePool.size ?? 0,
    };
  }

  // 复合 FT_PBR 适配器代理：供 mountFtDevToolsDefault 的滑杆与 r.PbrMode ft_pbr|standard 指令实时驱动全场
  const pbrAdapter = {
    get convertedCount() {
      let total = 0;
      for (const h of pbrHandles.values()) total += h.convertedCount || 0;
      return total;
    },
    get maxTextureSlotsUsed() {
      let maxSlots = 0;
      for (const h of pbrHandles.values()) {
        if ((h.maxTextureSlotsUsed || 0) > maxSlots) maxSlots = h.maxTextureSlotsUsed;
      }
      return maxSlots;
    },
    get activeMode() {
      return activePbrMode;
    },
    setGlobalParams(params = {}) {
      Object.assign(globalPbrParams, params);
      for (const h of pbrHandles.values()) {
        h.setGlobalParams(params);
      }
      return { ...globalPbrParams };
    },
    setPbrDiagnosticMode(mode) {
      const normalized =
        mode === 'standard' || mode === FT_PBR_DIAGNOSTIC_MODES.STANDARD_AB_DIAGNOSTIC
          ? FT_PBR_DIAGNOSTIC_MODES.STANDARD_AB_DIAGNOSTIC
          : FT_PBR_DIAGNOSTIC_MODES.FT_PBR;
      activePbrMode = normalized;
      let lastRes = {
        mode: activePbrMode,
        isDiagnosticFallback: activePbrMode !== FT_PBR_DIAGNOSTIC_MODES.FT_PBR,
        warningBannerText:
          activePbrMode !== FT_PBR_DIAGNOSTIC_MODES.FT_PBR
            ? '⚠ AB 诊断模式（MeshStandardMaterial）· 严禁发版或静默妥协'
            : '',
      };
      for (const h of pbrHandles.values()) {
        lastRes = h.setPbrDiagnosticMode(activePbrMode);
      }
      return lastRes;
    },
    setDiagnosticMode(mode) {
      return this.setPbrDiagnosticMode(mode);
    },
    setAmbientSh(payload = {}) {
      if (payload.sh9) lastAmbientShState.sh9 = payload.sh9;
      if (payload.sh16) lastAmbientShState.sh16 = payload.sh16;
      if (payload.mode !== undefined) lastAmbientShState.mode = payload.mode;
      if (payload.intensity !== undefined) lastAmbientShState.intensity = payload.intensity;
      if (payload.enabled !== undefined) lastAmbientShState.enabled = Boolean(payload.enabled);
      for (const h of pbrHandles.values()) h.setAmbientSh?.(lastAmbientShState);
      return this.getAmbientShDiagnostics();
    },
    setShMode(nextMode) {
      lastAmbientShState.mode = nextMode;
      for (const h of pbrHandles.values()) h.setShMode?.(nextMode);
      return lastAmbientShState.mode;
    },
    setShIntensity(val) {
      lastAmbientShState.intensity = Number(val);
      for (const h of pbrHandles.values()) h.setShIntensity?.(val);
      return lastAmbientShState.intensity;
    },
    setIblIntensity(val) {
      lastIblUniformIntensity = Number(val);
      for (const h of pbrHandles.values()) h.setIblIntensity?.(val);
      return lastIblUniformIntensity;
    },
    getAmbientShDiagnostics() {
      const first = pbrHandles.values().next().value;
      return first?.getAmbientShDiagnostics?.() || {
        shEnabled: lastAmbientShState.enabled,
        shMode: lastAmbientShState.mode,
        shIntensity: lastAmbientShState.intensity,
        iblIntensity: lastIblUniformIntensity,
      };
    },
    getDiagnostics() {
      return {
        activeMode: activePbrMode,
        convertedCount: this.convertedCount,
        maxTextureSlotsUsed: this.maxTextureSlotsUsed,
        handleCount: pbrHandles.size,
        tags: Array.from(pbrHandles.keys()),
        globalParams: { ...globalPbrParams },
        ambientSh: this.getAmbientShDiagnostics(),
      };
    },
  };

  const animController = {
    getStats: getAnimStats,
    setMode(mode) {
      const heroComp = animComponents.get('hero');
      if (!heroComp) return { mode: ANIMATION_MODES.GPU_ANIM_TEXTURE };
      if (mode === ANIMATION_MODES.CPU_FALLBACK) {
        return heroComp.requestCpuFallback(CPU_FALLBACK_REASONS.IK_OR_RAGDOLL);
      }
      return heroComp.restoreGpuAnimTexture();
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const h of pbrHandles.values()) h.dispose();
    pbrHandles.clear();
    for (const c of animComponents.values()) {
      c.onDestroy?.();
      c.dispose?.();
    }
    animComponents.clear();
    sharedBonePool.dispose?.();
    sceneGraphWorld.dispose?.();
  }

  return {
    sceneGraphWorld,
    sharedBonePool,
    pbrAdapter,
    animController,
    upgradeSubtreeToFtPbr,
    releaseFtPbrSubtree,
    registerHeroGpuVat,
    registerReconMech71Bone,
    registerMutantRatGpuVat,
    registerLayeredCombatController,
    syncLiveAnimCounters,
    getAnimStats,
    dispose,
  };
}
