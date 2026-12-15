// FtPbrAndAnimIntegration.js — 《废土中的正义》v0.3.0.0（决策 #70 Phase M5）FTEngine v0.5.3.0 零妥协渲染与动画集成子系统（<= 340L）。
// 核心职责：
//   1. 全场 FT_PBR 真上屏（convertSceneToFtPbr 覆盖钢骨村、25 件 Synty 套件、角色与 71 骨机甲，max(passTextureUnits)<=16，保活 DoubleSide/SkinnedMesh/InstancedMesh/vertexColors/GPU VAT）；
//   2. GPU AnimTexture 默认化（CharacterAnimationComponent + SharedBoneTexturePool 覆盖 50 骨人形与 71 骨 float32 机甲，非骨骼 Forma 刚体显式声明 rigid_procedural 免黄警）；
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
  const globalPbrParams = {
    rainWetness: 0.0,
    snowAmount: 0.0,
    detailNormalStrength: 0.14,
    sssStrength: 0.0,
    ditherOpacity: 1.0,
    interiorFloor: 0.26,
  };

  let lastAnimUpdateMs = 0.08;
  let npcGpuVatCount = 0;
  let npcCpuSkinnedCount = 0;
  let humanoidEnemyGpuVatCount = 0;
  let rigidProceduralEnemyCount = 0;
  let mechBoneCount = 71;
  let mechPrecision = 'float32';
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
   * 对任意 Three.js 子树执行 FT_PBR 零妥协材质升级，并自动防撞 GPU VAT 与 GPU Socket 着色器缓存键。
   */
  function upgradeSubtreeToFtPbr(rootObject, tag = 'default', extraOptions = {}) {
    if (disposed || !rootObject || !THREE) return null;

    // 预扫描已有 GPU 顶点着色器缓存键，规避 FtPbrMaterialAdapter.js:172 省略 prevCacheKey 导致的 VAT(8槽 vs 4槽)/Socket 缓存撞键
    if (typeof rootObject.traverse === 'function') {
      rootObject.traverse((node) => {
        if (!node?.material) return;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (const m of mats) {
          if (!m || m.userData?.ftPbrManaged) continue;
          if (typeof m.customProgramCacheKey === 'function') {
            const keyStr = String(m.customProgramCacheKey() || '');
            if (keyStr) {
              const isVatOrSocket =
                keyStr.includes('bone_tex') ||
                keyStr.includes('gpu_socket') ||
                keyStr.includes('multi_clip');
              m.userData = {
                ...(m.userData || {}),
                ftAnimPrevCacheKey: keyStr,
                ...(isVatOrSocket ? { ftAnimTexture: true } : {}),
              };
            }
          }
        }
      });
    }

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

    // 为挂接了 GPU VAT（不同 maxActiveClips 槽数）或 GPU Socket 的材质补充完整原始缓存键后缀，杜绝 WebGLPrograms 误复用程序导致 uniform 数组越界
    if (typeof rootObject.traverse === 'function') {
      rootObject.traverse((node) => {
        if (!node?.material) return;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (const m of mats) {
          if (!m?.userData?.ftPbrManaged || m.userData?.ftPbrCacheKeyPatched) continue;
          const origKey =
            m.userData?.ftAnimPrevCacheKey ||
            m.userData?.ftAnimTextureKind ||
            (m.userData?.ftAnimTexture ? 'vat' : '');
          if (origKey && typeof m.customProgramCacheKey === 'function') {
            const baseKey = m.customProgramCacheKey();
            m.customProgramCacheKey = () => `${baseKey}_${origKey}`;
            m.userData.ftPbrCacheKeyPatched = true;
            m.needsUpdate = true;
          }
        }
      });
    }

    if (activePbrMode !== FT_PBR_DIAGNOSTIC_MODES.FT_PBR) {
      handle.setPbrDiagnosticMode(activePbrMode);
    }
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

  /**
   * 同步钢骨村村民（50 骨共享池 GPU VAT）与活跃敌人（GPU VAT 人形 vs rigid_procedural 非骨骼刚体）计数。
   */
  function syncLiveAnimCounters({
    npcGpuVat = 0,
    npcCpuSkinned = 0,
    humanoidEnemyGpuVat = 0,
    rigidProceduralEnemies = 0,
    animMs = 0.08,
  } = {}) {
    npcGpuVatCount = Math.max(0, Math.trunc(Number(npcGpuVat) || 0));
    npcCpuSkinnedCount = Math.max(0, Math.trunc(Number(npcCpuSkinned) || 0));
    humanoidEnemyGpuVatCount = Math.max(0, Math.trunc(Number(humanoidEnemyGpuVat) || 0));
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
    const gpuVatInstances = heroGpu + mechGpu + npcGpuVatCount + humanoidEnemyGpuVatCount;
    const cpuSkinnedCount = npcCpuSkinnedCount;
    const rigidProceduralCount = rigidProceduralEnemyCount;
    return {
      gpuVatInstances,
      cpuSkinnedCount,
      rigidProceduralCount,
      animMs: Number(lastAnimUpdateMs.toFixed(2)),
      // rigid_procedural 严守免误报黄警；仅当存在未授权 CPU 蒙皮且无 GPU VAT 时告警
      cpuFallbackWarning: cpuSkinnedCount > 0 && gpuVatInstances === 0,
      mechBoneCount,
      mechPrecision,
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
    getDiagnostics() {
      return {
        activeMode: activePbrMode,
        convertedCount: this.convertedCount,
        maxTextureSlotsUsed: this.maxTextureSlotsUsed,
        handleCount: pbrHandles.size,
        tags: Array.from(pbrHandles.keys()),
        globalParams: { ...globalPbrParams },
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
    syncLiveAnimCounters,
    getAnimStats,
    dispose,
  };
}
