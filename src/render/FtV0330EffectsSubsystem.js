// FtV0330EffectsSubsystem.js — 《废土中的正义》v0.2.8.0（决策 #64 Round 1 Step C）FTEngine v0.3.3.0 实机 GPU 渲染与打击感子系统集合。
// 严格遵守 SPEC-ENG-KISS-001（<= 450L）与 8 号文档工具类收口哲学：
//   1. 真 GPU ThreePostProcessComposer（Dual-Kawase Bloom + 真 ZLIB 解压 256×16 LUT 清晨/黄昏/酸雾平滑过渡 + uInteriorBlend 室内零压暗 + 390×844 DRS 0.75× 0 黑边 + rtRebuildCount===0）；
//   2. 真 GPU ThreeTerrainAndWaterAdapter（对齐 worldOrigin 与 4-Splat 语义、钢骨村 0 显存水体休眠、白河浅滩激活与 wadingActors[] 多人涉水波纹、爆桶实时弹坑）；
//   3. 真 GPU 3 挂载器：mountBoxCloudShadowToThree（isInterior=true 零穿透）、mountFoliageWindToThree（枯草浪+踩草回弹）、mountBoxScanToThree（[X] 32m 废土脉冲扫描）；
//   4. 真 GPU TrailRenderer 砍刀双锚点刀光（breakStrip() 断带 + 移动端安全混合 + 可选 vfx_trail_slash_256.ktx2）；
//   5. CameraImpulseAndHitstop（轻32/重52/破65/终结90ms + 严格锁定决策 #N1 0 伤冷铁 0ms，CameraImpulseRig 直挂 SoulsCameraRig 内聚防穿墙）。

import { createThreePostProcessComposer } from '../../vendor/FTEngine/rendering/post-process/ThreePostProcessComposer.js';
import { TONE_MAP_PRESETS } from '../../vendor/FTEngine/rendering/post-process/ToneMapping.js';
import { SIMPLE_BLOOM_STAGE_PRESETS } from '../../vendor/FTEngine/rendering/post-process/SimpleBloomPass.js';
import { createBaiheShallowWaterAndCraterPatch } from './BaiheShallowWaterAndCraterPatch.js';
import {
  mountBoxCloudShadowToThree,
  mountBoxScanToThree,
} from '../../vendor/FTEngine/rendering/box-render/ThreeBoxEffectMounters.js';
import { mountFoliageWindToThree } from '../../vendor/FTEngine/rendering/foliage/ThreeFoliageWindMounter.js';
import {
  TRAIL_MODES,
  createTrailRenderer,
  mountTrailRendererToThree,
} from '../../vendor/FTEngine/rendering/vfx/TrailRenderer.js';
import {
  createCameraImpulseRig,
  createHitstopController,
} from '../../vendor/FTEngine/world/camera/CameraImpulseAndHitstop.js';
import { SAFE_BLEND_INTENTS } from '../../vendor/FTEngine/rendering/common/GpuTextureAndBufferTools.js';

export const STAGE_ATMOSPHERE_IDS = Object.freeze({
  STEELBONE_MORNING: 'steelbone_morning',
  WASTELAND_DUSK: 'wasteland_dusk_battle',
  BAIHE_ACID_MIST: 'baihe_acid_mist',
});

export function resolveAtmosphereStageForLogicalPos(logicalX, logicalZ) {
  const x = Number(logicalX) || 0;
  const z = Number(logicalZ) || 0;
  if (x >= 180 && z >= 95) {
    return STAGE_ATMOSPHERE_IDS.BAIHE_ACID_MIST;
  }
  if (x > 96 || x < 6 || z > 100 || z < 4) {
    return STAGE_ATMOSPHERE_IDS.WASTELAND_DUSK;
  }
  return STAGE_ATMOSPHERE_IDS.STEELBONE_MORNING;
}

/**
 * 创建 FTEngine v0.3.3.0 实机 GPU 后效 / 地形水体 / 云影草浪扫描 / 砍刀刀光 / 顿帧屏震聚合子系统。
 */
export function createFtV0330EffectsSubsystem({
  THREE = null,
  scene = null,
  renderer = null,
  pipeline = null,
  viewportWidth = 1280,
  viewportHeight = 800,
  isMobileTier = false,
  commercialAssetsEnabled = true,
} = {}) {
  const eventBus = pipeline?.eventBus || null;
  let disposed = false;
  let currentStageId = STAGE_ATMOSPHERE_IDS.STEELBONE_MORNING;
  let isCommercialAvailable = Boolean(commercialAssetsEnabled);
  let lastBoxScanAtSec = -99;
  let elapsedSec = 0;

  // 1. 真 GPU ThreePostProcessComposer（预分配 1920×1080 包络 RT，确保 1280×800 / 390×844 / 1920×1080 均 0 黑边且 rtRebuildCount===0）
  // 零 GC 渲染器代理（兼容守卫 Three.js r170 shadowMap.render() 结束时按 rt.viewport/scissor 还原视口导致 ThreePostProcessComposer
  // Pass-1 setViewport(0,0,baseW,baseH) 被覆盖的问题，并准确捕获 Pass-1 3D 场景真实 DrawCalls/Triangles，同步上报 Round 2 引擎反馈 R2-GW-01/02）
  let lastSceneDrawCalls = 0;
  let lastSceneTriangles = 0;
  const postRendererProxy = renderer
    ? new Proxy(renderer, {
        get(target, prop) {
          if (prop === 'setViewport') {
            return (x, y, w, h) => {
              const rt = typeof target.getRenderTarget === 'function' ? target.getRenderTarget() : null;
              if (rt?.viewport && typeof rt.viewport.set === 'function') {
                rt.viewport.set(x, y, w, h);
              }
              return target.setViewport(x, y, w, h);
            };
          }
          if (prop === 'setScissor') {
            return (x, y, w, h) => {
              const rt = typeof target.getRenderTarget === 'function' ? target.getRenderTarget() : null;
              if (rt?.scissor && typeof rt.scissor.set === 'function') {
                rt.scissor.set(x, y, w, h);
              }
              return target.setScissor(x, y, w, h);
            };
          }
          if (prop === 'setScissorTest') {
            return (val) => {
              const rt = typeof target.getRenderTarget === 'function' ? target.getRenderTarget() : null;
              if (rt) rt.scissorTest = Boolean(val);
              return target.setScissorTest(val);
            };
          }
          if (prop === 'render') {
            return (renderScene, renderCam) => {
              const out = target.render(renderScene, renderCam);
              if (renderScene === scene && target.info?.render) {
                lastSceneDrawCalls = target.info.render.calls || 0;
                lastSceneTriangles = target.info.render.triangles || 0;
              }
              return out;
            };
          }
          const val = target[prop];
          return typeof val === 'function' ? val.bind(target) : val;
        },
      })
    : null;

  const postComposer = createThreePostProcessComposer({
    THREE,
    renderer: postRendererProxy,
    maxWidth: 1920,
    maxHeight: 1080,
    simpleBloomPass: pipeline?.simpleBloomPass || null,
    gtaoLitePass: pipeline?.gtaoLitePass || null,
    simpleDofPass: pipeline?.simpleDofPass || null,
    toneMapping: pipeline?.toneMapping || null,
    antiAliasing: pipeline?.antiAliasing || null,
    drsScaler: pipeline?.drsScaler || null,
    enabled: Boolean(THREE && renderer),
    lutIntensity: 0.82,
  });
  postComposer.setViewportSize(viewportWidth, viewportHeight);

  const loadedLutCache = new Map();
  async function loadStageLutAsync(stageId) {
    if (disposed || !postComposer) return null;
    if (loadedLutCache.has(stageId)) {
      const cached = loadedLutCache.get(stageId);
      if (cached?.data) postComposer.setLutData(cached.data, cached.source);
      return cached;
    }
    const mode = isCommercialAvailable ? 'default' : 'no-commercial';
    const fetcher =
      isCommercialAvailable && typeof globalThis.fetch === 'function'
        ? (u) => globalThis.fetch(u)
        : null;
    const res = await postComposer.loadLutForPreset(stageId, { mode, fetcher }).catch(() => null);
    if (res) loadedLutCache.set(stageId, res);
    return res;
  }

  // 2. SP-29：白河浅滩 (2,1) 真酸绿动态水体（y=+0.06m）+ 按需局部可变形弹坑地形（钢骨村 0,0 严格 0 VRAM 休眠）
  const baihePatch = createBaiheShallowWaterAndCraterPatch({ THREE, scene });
  const baiheTerrainWater = baihePatch.adapter;

  // 3. 真 GPU 3 挂载器：云影（isInterior 零穿透）+ 两片荒原枯草浪 + 32m BoxScan 脉冲扫描
  const cloudShadowMounter = THREE
    ? mountBoxCloudShadowToThree({
        THREE,
        scene,
        cloudShadowPass: pipeline?.boxCloudShadowPass || null,
        enabled: true,
        areaSize: [150, 150],
        position: [72, 0.045, 52],
        cloudScale: 0.024,
        coverage: 0.48,
        darkness: 0.25,
        windSpeed: [1.4, 0.9],
      })
    : null;

  const grassCountScale = isMobileTier ? 0.55 : 1.0;
  const foliageMounters = THREE
    ? [
        mountFoliageWindToThree({
          THREE,
          scene,
          enabled: true,
          instanceCount: Math.round(300 * grassCountScale),
          areaSize: [42, 12],
          position: [50, 0, 102],
          bladeWidth: 0.2,
          bladeHeight: 0.62,
          windDir: [0.85, 0.52],
          windStrength: 0.55,
          baseColor: 0x4d4535,
          tipColor: 0x8c7e52,
          seed: 20261213,
        }),
        mountFoliageWindToThree({
          THREE,
          scene,
          enabled: true,
          instanceCount: Math.round(340 * grassCountScale),
          areaSize: [46, 14],
          position: [136, 0, 14],
          bladeWidth: 0.22,
          bladeHeight: 0.68,
          windDir: [0.85, 0.52],
          windStrength: 0.62,
          baseColor: 0x4d4535,
          tipColor: 0x8c7e52,
          seed: 20261214,
        }),
      ]
    : [];

  const boxScanMounter = THREE
    ? mountBoxScanToThree({
        THREE,
        scene,
        enabled: true,
        maxRadius: 32.0,
        ringWidth: 2.0,
        gridSpacing: 2.5,
        gridAlpha: 0.2,
        ringColorHex: '#38bdf8',
        position: [50, 0.08, 50],
        opacity: 0.86,
      })
    : null;

  // 4. 真 GPU TrailRenderer 砍刀挥砍双锚点拖尾（冷钢白轻斩 / 熔铁橙重劈，严格禁硬件 Additive）
  const bladeTrail = createTrailRenderer({
    mode: TRAIL_MODES.BLADE,
    maxSamples: 20,
    lifetimeSeconds: 0.16,
    tailTaper: 0.8,
    minDistanceMeters: 0.02,
    coreColor: '#E6EDF2',
    edgeColor: '#C96D2E',
    opacity: 0.9,
    emissiveGain: 1.32,
    hdrIntensityCap: 1.5,
    blendIntent: SAFE_BLEND_INTENTS.LOCAL_SPARK,
    eventBus,
    THREE,
  });
  const bladeTrailMount = THREE
    ? mountTrailRendererToThree({
        THREE,
        scene,
        trailRenderer: bladeTrail,
        blendIntent: SAFE_BLEND_INTENTS.LOCAL_SPARK,
        renderOrder: 14,
      })
    : null;
  let trailSamplingActive = false;

  // 5. 确定性战斗顿帧（32/52/65/90ms + 严格锁定决策 #N1 ZERO_DAMAGE_DEFLECT = 0ms）与 6-DOF 弹簧屏震
  const hitstopController = createHitstopController({
    eventBus,
    frozenTimeScale: 0.05,
    resetOnBlur: true,
  });
  const cameraImpulseRig = createCameraImpulseRig({
    eventBus,
    stiffness: 260,
    damping: 22,
    maxPosOffset: 0.28,
    maxRotOffset: 0.065,
  });
  const reusableHitstopOut = {
    timeScale: 1.0,
    scaledDt: 0,
    rawDt: 0,
    isFrozen: false,
    remainingMs: 0,
    activeTag: '',
    priority: -1,
  };
  const reusableWadingActors = [];

  function setCommercialAssetsAvailable(flag) {
    isCommercialAvailable = Boolean(flag);
    loadStageLutAsync(currentStageId);
  }

  function applyAtmosphereStage(stageId) {
    if (disposed || !stageId || stageId === currentStageId) return false;
    currentStageId = stageId;
    if (pipeline?.toneMapping) {
      if (stageId === STAGE_ATMOSPHERE_IDS.WASTELAND_DUSK) {
        pipeline.toneMapping.transitionToPreset?.(TONE_MAP_PRESETS.DUSK_COMBAT_RUST, 0.45);
        postComposer.setLutIntensity(0.86);
        pipeline.simpleBloomPass?.setStagePreset?.(SIMPLE_BLOOM_STAGE_PRESETS.COMBAT_NIGHT_VFX);
      } else if (stageId === STAGE_ATMOSPHERE_IDS.BAIHE_ACID_MIST) {
        pipeline.toneMapping.transitionLutPreset?.('baihe_acid_mist', 0.45);
        postComposer.setLutIntensity(0.84);
        pipeline.simpleBloomPass?.setStagePreset?.(SIMPLE_BLOOM_STAGE_PRESETS.STEELBONE_MORNING);
      } else {
        pipeline.toneMapping.transitionToPreset?.(TONE_MAP_PRESETS.STEEL_VILLAGE_DAWN, 0.45);
        postComposer.setLutIntensity(0.82);
        pipeline.simpleBloomPass?.setStagePreset?.(SIMPLE_BLOOM_STAGE_PRESETS.STEELBONE_MORNING);
      }
    }
    loadStageLutAsync(stageId);
    return true;
  }

  function beginBladeSwing(isHeavyAttack = false) {
    if (disposed) return;
    bladeTrail.breakStrip();
    if (isHeavyAttack) {
      bladeTrail.setColors('#FFF3D6', '#EA580C');
      bladeTrail.setEmissiveGain(1.48);
    } else {
      bladeTrail.setColors('#E6EDF2', '#C96D2E');
      bladeTrail.setEmissiveGain(1.32);
    }
    trailSamplingActive = true;
  }

  function sampleBladeTrail(rootPos, tipPos, isHeavyAttack = false) {
    if (disposed || !trailSamplingActive || !rootPos || !tipPos) return false;
    return bladeTrail.emitBladeSample(rootPos, tipPos, isHeavyAttack ? 0.21 : 0.14);
  }

  function endBladeSwing() {
    if (trailSamplingActive) {
      bladeTrail.breakStrip();
      trailSamplingActive = false;
    }
  }

  function triggerCombatHitstop(kind, opts = {}) {
    if (disposed) return { triggered: false, appliedMs: 0, reason: 'disposed' };
    if (kind === 'ZERO_DAMAGE_DEFLECT' || opts.isZeroDamageDeflect) {
      return hitstopController.trigger('ZERO_DAMAGE_DEFLECT', { isZeroDamageDeflect: true, priority: 0 });
    }
    return hitstopController.trigger(kind, opts);
  }

  function addCombatImpulse(spec) {
    if (disposed) return 0;
    return cameraImpulseRig.addImpulse(spec);
  }

  function triggerBoxScan(originPos, cooldownSeconds = 6.0) {
    if (disposed) return { triggered: false, reason: 'disposed' };
    if (elapsedSec - lastBoxScanAtSec < cooldownSeconds) {
      return {
        triggered: false,
        reason: 'cooldown',
        remainingSeconds: Number((cooldownSeconds - (elapsedSec - lastBoxScanAtSec)).toFixed(1)),
      };
    }
    lastBoxScanAtSec = elapsedSec;
    const ox = Number(originPos?.x ?? 50);
    const oz = Number(originPos?.z ?? 50);
    boxScanMounter?.triggerPulse([ox, 0.08, oz]);
    return { triggered: true, origin: [ox, 0.08, oz], maxRadius: 32.0 };
  }

  function stampExplosionCrater(worldX, worldZ, radiusMeters = 2.8, depthMeters = 0.38) {
    if (disposed) return { applied: false, updatedVertices: 0 };
    return baihePatch.stampCrater(worldX, worldZ, radiusMeters, depthMeters);
  }

  function stepHitstop(rawDtSeconds) {
    return hitstopController.step(rawDtSeconds, reusableHitstopOut);
  }

  function update(
    dtSeconds,
    {
      camera = null,
      playerPosition = { x: 50, y: 0, z: 50 },
      playerLogicalPosition = null,
      playerVelocity = { x: 0, z: 0 },
      isInterior = false,
      opticsActive = false,
      wadingActors = null,
    } = {}
  ) {
    if (disposed) return;
    const dt = Math.max(0, Math.min(0.1, Number(dtSeconds) || 0));
    elapsedSec += dt;

    const lx = playerLogicalPosition ? playerLogicalPosition.x : playerPosition.x;
    const lz = playerLogicalPosition ? playerLogicalPosition.z : playerPosition.z;
    const nextStage = resolveAtmosphereStageForLogicalPos(lx, lz);
    applyAtmosphereStage(nextStage);
    pipeline?.toneMapping?.update?.(dt);
    postComposer.setInteriorBlend(isInterior ? 1.0 : 0.0);

    // 钢骨村 0 显存水体与局部地形休眠，进入/靠近白河浅滩 (2,1) 自动激活酸绿水面与多人涉水波纹
    const nearBaiheWater = lx >= 175 && lz >= 85;
    baihePatch.setBaiheActive(nearBaiheWater);
    if (nearBaiheWater) {
      reusableWadingActors.length = 0;
      const pSpeed = Math.hypot(playerVelocity?.x || 0, playerVelocity?.z || 0);
      const playerWading = lz >= 122 && lz <= 154;
      reusableWadingActors.push({
        position: [playerPosition.x || 0, playerPosition.y || 0, playerPosition.z || 0],
        speed: pSpeed,
        isWading: playerWading,
      });
      if (Array.isArray(wadingActors)) {
        for (let i = 0; i < wadingActors.length; i += 1) reusableWadingActors.push(wadingActors[i]);
      }
      baiheTerrainWater.update(dt, {
        playerPosition: [playerPosition.x || 0, playerPosition.y || 0, playerPosition.z || 0],
        playerSpeedMetersPerSec: pSpeed,
        isWading: playerWading,
        wadingActors: reusableWadingActors,
      });
    }

    cloudShadowMounter?.update(dt, { isInterior: Boolean(isInterior) });
    for (let i = 0; i < foliageMounters.length; i += 1) {
      foliageMounters[i].update(dt, {
        tramplePosition: playerPosition,
        trampleRadius: 1.7,
        trampleStrength: 0.92,
      });
    }
    boxScanMounter?.update(dt, { expansionSpeed: 22.0, warFogVisible: opticsActive ? 0.0 : 1.0 });
    bladeTrail.update(dt, camera?.position || null);
    bladeTrailMount?.sync();
  }

  function render(sceneArg, cameraArg) {
    if (disposed) return null;
    // 确保已缓存的真实 ZLIB KTX2 LUT 不会被 toneMapping CPU 过渡覆盖
    const cachedLut = loadedLutCache.get(currentStageId);
    const metrics = postComposer.render(sceneArg || scene, cameraArg);
    if (cachedLut?.source === 'shared_assets_ktx2' && postComposer.activeLutSource !== 'shared_assets_ktx2') {
      postComposer.setLutData(cachedLut.data, cachedLut.source);
    }
    if (metrics && pipeline?.profiler) {
      pipeline.profiler.recordPostProcess({
        bloomLevels: metrics.bloomLevels || 0,
        bloomMs: metrics.bloomMs || 0,
        gtaoActive: Boolean(metrics.gtaoActive),
        gtaoMs: 0,
        dofEnabled: Boolean(metrics.dofEnabled),
        ssprMode: 'webgl2_ibl_fallback',
        ssprMs: 0,
        rtRebuildCount: metrics.rtRebuildCount || 0,
        drsUvClampActive: Boolean(metrics.drsUvClampActive),
      });
    }
    return metrics;
  }

  function setViewportSize(w, h) {
    postComposer.setViewportSize(w, h);
  }

  function setDrsScale(scale) {
    postComposer.setDrsScale(scale);
  }

  function applyOriginShift(dx, dy, dz) {
    if (disposed) return;
    baihePatch.applyOriginShift(dx, dy, dz);
    cloudShadowMounter?.applyOriginShift(dx, dy, dz);
    for (let i = 0; i < foliageMounters.length; i += 1) {
      foliageMounters[i].applyOriginShift(dx, dy, dz);
    }
    boxScanMounter?.applyOriginShift(dx, dy, dz);
    bladeTrail.breakStrip();
    bladeTrail.applyOriginShift(dx, dy, dz);
  }

  function getDiagnostics() {
    return {
      stageId: currentStageId,
      lastSceneDrawCalls,
      lastSceneTriangles,
      postComposer: postComposer.getDiagnostics(),
      terrainAndWater: baihePatch.getDiagnostics(),
      cloudShadowMounter: cloudShadowMounter ? cloudShadowMounter.getDiagnostics() : null,
      foliageMounters: foliageMounters.map((m) => m.getDiagnostics()),
      boxScanMounter: boxScanMounter ? boxScanMounter.getDiagnostics() : null,
      bladeTrail: bladeTrail.getDiagnostics(),
      hitstop: hitstopController.getDiagnostics(),
      cameraImpulse: cameraImpulseRig.getDiagnostics(),
      disposed,
    };
  }

  function dispose() {
    if (disposed) return;
    postComposer.dispose();
    baihePatch.dispose();
    cloudShadowMounter?.dispose();
    for (let i = 0; i < foliageMounters.length; i += 1) foliageMounters[i].dispose();
    boxScanMounter?.dispose();
    bladeTrailMount?.dispose();
    bladeTrail.dispose();
    hitstopController.dispose();
    cameraImpulseRig.dispose();
    loadedLutCache.clear();
    disposed = true;
  }

  function onContextRestored() {
    if (disposed) return null;
    const postRes = postComposer.onContextRestored();
    const waterRes = baihePatch.onContextRestored();
    return { postRes, waterRes };
  }

  return {
    postComposer,
    baihePatch,
    baiheTerrainWater,
    onContextRestored,
    cloudShadowMounter,
    foliageMounters,
    boxScanMounter,
    bladeTrail,
    hitstopController,
    cameraImpulseRig,
    get lastSceneDrawCalls() { return lastSceneDrawCalls; },
    get lastSceneTriangles() { return lastSceneTriangles; },
    setCommercialAssetsAvailable,
    applyAtmosphereStage,
    beginBladeSwing,
    sampleBladeTrail,
    endBladeSwing,
    triggerCombatHitstop,
    addCombatImpulse,
    triggerBoxScan,
    stampExplosionCrater,
    stepHitstop,
    setViewportSize,
    setDrsScale,
    update,
    render,
    applyOriginShift,
    getDiagnostics,
    dispose,
  };
}
