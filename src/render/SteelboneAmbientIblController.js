// SteelboneAmbientIblController.js — 《废土中的正义》v0.5.1.0（决策 #89 Wave 2A）全局 SH16/SH9 Ambient Probe + 双份昼夜 PMREM IBL + 局部室内/地下室探针盒控制器（<= 240L）。
// 工程纪律：
//   1. 严格零拷贝直连 FTEngine v0.6.4.0（ThreeSkyAndProbeAdapter / ShThreeBridgeAndPresets / SphericalHarmonicsCore）；
//   2. 默认室外 SH16_Radiance + 白天 11:00 PMREM IBL 1.20 + 旧 HemisphereLight 归 0 防双重叠加抬灰；
//   3. 为 B01~B04 室内与 B01 20m 地下室预烘 2 份（daySh / nightSh）局部探针盒，每帧零 GC 原地混合；
//   4. 零 DOM 硬依赖、零空 catch、严禁加色混合、4 轮销毁重建显存 +0/+0。

import {
  SH_MODES,
  blendShProbes,
  projectEnvironmentToDualSh,
} from '@ft/engine/rendering/sky/SphericalHarmonicsCore.js';
import { buildAnalyticDiurnalSampler } from '@ft/engine/rendering/sky/ShThreeBridgeAndPresets.js';
import {
  PMREM_PROBE_DEFAULTS,
  createPmremReflectionProbeBaker,
} from '@ft/engine/rendering/sky/PmremReflectionProbeBaker.js';
import { STEELBONE_BUILDINGS } from '../sim/SteelboneVillageBlueprint.js';
import { BASEMENT_ARENA_BOUNDS } from '../sim/BasementRatBossSystem.js';

/** B01~B04 室内与 B01 20m 地下室双份（昼/夜）局部探针盒解析光谱预设（零商业 HDR 依赖）。 */
export const STEELBONE_LOCAL_SH_PRESETS = Object.freeze({
  indoorRoom: Object.freeze({
    iblIntensityDay: 0.52,
    iblIntensityNight: 0.42,
    daySpec: Object.freeze({
      skyColor: [0.15, 0.20, 0.28],
      horizonColor: [0.24, 0.22, 0.19],
      groundColor: [0.10, 0.085, 0.07],
      sunDir: [0.35, 0.70, 0.52],
      sunColor: [0.26, 0.22, 0.17],
      sunPower: 4.0,
    }),
    nightSpec: Object.freeze({
      skyColor: [0.07, 0.075, 0.11],
      horizonColor: [0.24, 0.145, 0.08],
      groundColor: [0.07, 0.05, 0.035],
      sunDir: [0.2, 0.55, 0.72],
      sunColor: [0.36, 0.21, 0.09],
      sunPower: 3.5,
    }),
  }),
  basementArena: Object.freeze({
    iblIntensityDay: 0.48,
    iblIntensityNight: 0.45,
    daySpec: Object.freeze({
      // 地下室阴冷混凝土地窖天顶 + 暖笼灯/火把地坪反弹，既保氛围深邃又杜绝阴影死黑与过曝
      skyColor: [0.14, 0.19, 0.26],
      horizonColor: [0.23, 0.18, 0.13],
      groundColor: [0.11, 0.085, 0.065],
      sunDir: [0.12, 0.88, 0.35],
      sunColor: [0.28, 0.19, 0.11],
      sunPower: 3.6,
    }),
    nightSpec: Object.freeze({
      skyColor: [0.10, 0.14, 0.21],
      horizonColor: [0.24, 0.15, 0.09],
      groundColor: [0.09, 0.065, 0.045],
      sunDir: [-0.15, 0.82, 0.45],
      sunColor: [0.32, 0.18, 0.08],
      sunPower: 3.4,
    }),
  }),
});

/** 构建 B01~B04 室内 + B01 20m 地下室局部探针盒清单（全部带 2 份 daySh/nightSh 标识）。 */
export function buildSteelboneLocalProbeBoxSpecs() {
  const specs = [];
  for (const b of STEELBONE_BUILDINGS) {
    if (b.buildingId === 'B05') continue;
    const baseY = Number(b.baseY || 0);
    specs.push(
      Object.freeze({
        id: `local_sh_probe_${b.buildingId}`,
        buildingId: b.buildingId,
        name: `${b.displayName || b.buildingId} 局部昼夜 SH 探针盒`,
        kind: 'indoorRoom',
        isInterior: true,
        shSlotCount: 2,
        boxMin: [b.outerBox.minX, b.outerBox.minY + baseY, b.outerBox.minZ],
        boxMax: [b.outerBox.maxX, b.outerBox.maxY + baseY + 0.4, b.outerBox.maxZ],
        probePos: [
          (b.outerBox.minX + b.outerBox.maxX) * 0.5,
          baseY + Math.min(b.outerBox.maxY - 0.6, 2.2),
          (b.outerBox.minZ + b.outerBox.maxZ) * 0.5,
        ],
        blendDistance: 1.4,
        importance: 12,
        boxProjection: true,
        interiorMinAmbientFloor: 0.22,
        iblIntensity: STEELBONE_LOCAL_SH_PRESETS.indoorRoom.iblIntensityDay,
      })
    );
  }
  const ba = BASEMENT_ARENA_BOUNDS;
  specs.push(
    Object.freeze({
      id: 'local_sh_probe_B01_basement_20m',
      buildingId: 'B01_BASEMENT',
      name: 'B01 20m 地下室 Boss 房局部昼夜 SH 探针盒',
      kind: 'basementArena',
      isInterior: true,
      shSlotCount: 2,
      boxMin: [ba.minX, ba.floorY - 0.5, ba.minZ],
      boxMax: [ba.maxX, ba.ceilingY + 0.5, ba.maxZ],
      probePos: [(ba.minX + ba.maxX) * 0.5, ba.floorY + 2.8, (ba.minZ + ba.maxZ) * 0.5],
      blendDistance: 1.8,
      importance: 16,
      boxProjection: true,
      interiorMinAmbientFloor: 0.24,
      iblIntensity: STEELBONE_LOCAL_SH_PRESETS.basementArena.iblIntensityDay,
    })
  );
  return Object.freeze(specs);
}

/** 创建钢骨村全局 SH16(默认)/SH9 + 双份昼夜 PMREM IBL + 局部室内/地下室探针盒控制器。 */
export function createSteelboneAmbientIblController({
  THREE = null,
  scene = null,
  renderer = null,
  skyAndProbes = null,
  pbrAdapter = null,
  hemisphereLight = null,
  basementHemiLight = null,
  isMobileTier = false,
  initialHour = 11.0,
  faceSize = 12,
} = {}) {
  const localBoxSpecs = buildSteelboneLocalProbeBoxSpecs();

  const bakePair = (preset) => ({
    daySh: projectEnvironmentToDualSh({
      faceSize,
      sampleDirectionRgb: buildAnalyticDiurnalSampler(preset.daySpec),
      sh9WindowingStrength: 0.04,
      sh16WindowingStrength: 0.08,
    }),
    nightSh: projectEnvironmentToDualSh({
      faceSize,
      sampleDirectionRgb: buildAnalyticDiurnalSampler(preset.nightSpec),
      sh9WindowingStrength: 0.04,
      sh16WindowingStrength: 0.08,
    }),
    iblDay: preset.iblIntensityDay,
    iblNight: preset.iblIntensityNight,
  });

  const bakedLocalPairs = {
    indoorRoom: bakePair(STEELBONE_LOCAL_SH_PRESETS.indoorRoom),
    basementArena: bakePair(STEELBONE_LOCAL_SH_PRESETS.basementArena),
  };

  // 向 EnvironmentProbeSystem 注册 B01~B04 + B01 20m 地下室局部探针盒
  if (skyAndProbes?.probeSystem?.registerProbeVolume) {
    for (const spec of localBoxSpecs) {
      const pair = bakedLocalPairs[spec.kind];
      skyAndProbes.probeSystem.registerProbeVolume({
        ...spec,
        daySh: pair.daySh,
        nightSh: pair.nightSh,
      });
    }
  }

  // 一键绑定双份昼夜 PMREM + SH16_Radiance 默认模式 + 旧 HemisphereLight 降权归 0 防双重叠加抬灰
  let bindSummary = null;
  if (skyAndProbes?.bindToScene) {
    bindSummary = skyAndProbes.bindToScene({
      renderer,
      scene,
      pbrAdapter,
      hemisphereLight,
      hemisphereResidualScale: 0.0,
      enableThreeLightProbe: false,
    });
    skyAndProbes.setShMode(SH_MODES.SH16_RADIANCE);
    skyAndProbes.setShIntensity(1.0);
    skyAndProbes.setTimeOfDay(initialHour);
  } else if (hemisphereLight) {
    hemisphereLight.intensity = 0;
  }
  if (basementHemiLight) basementHemiLight.intensity = 0;

  // 若底层 pipeline.skyAndProbes 以 THREE:null 构造导致 PMREM 未实烘，则由本控制器直调官方 PmremReflectionProbeBaker 真机烘焙双份昼夜 PMREM 并绑定 scene.environment
  let ownedPmremBaker = null;
  if (!scene?.environment && THREE && renderer) {
    ownedPmremBaker = createPmremReflectionProbeBaker({
      THREE,
      renderer,
      scene,
      resolution: isMobileTier
        ? PMREM_PROBE_DEFAULTS.MOBILE_ENV_RESOLUTION
        : PMREM_PROBE_DEFAULTS.PC_ENV_RESOLUTION,
      initialIblIntensity: PMREM_PROBE_DEFAULTS.DAY_IBL_INTENSITY,
    });
    const ownBake = ownedPmremBaker.bakeDualProbes(renderer, scene);
    if (bindSummary) bindSummary = { ...bindSummary, bakeResult: ownBake };
    else bindSummary = { bakeResult: ownBake };
  }
  const activePmremBaker = ownedPmremBaker || skyAndProbes?.pmremBaker || null;

  // 零 GC 预分配混合缓冲
  const outLocalSh9 = new Float32Array(27);
  const outLocalSh16 = new Float32Array(48);
  const pairScratch = [null, null];
  const weightScratch = [0, 0];

  let activeLocalProbeId = null;
  let lastHour = Number.isFinite(Number(initialHour)) ? Number(initialHour) : 11.0;
  let manualIblOverride = null;
  let disposed = false;

  function applyLocalProbeOverride(kind, nightFactor, shMode, shIntensity) {
    const pair = bakedLocalPairs[kind];
    if (!pair) return;
    pairScratch[0] = pair.daySh.sh9;
    pairScratch[1] = pair.nightSh.sh9;
    weightScratch[0] = 1 - nightFactor;
    weightScratch[1] = nightFactor;
    blendShProbes(pairScratch, weightScratch, outLocalSh9, SH_MODES.SH9_IRRADIANCE);

    pairScratch[0] = pair.daySh.sh16;
    pairScratch[1] = pair.nightSh.sh16;
    blendShProbes(pairScratch, weightScratch, outLocalSh16, SH_MODES.SH16_RADIANCE);

    pbrAdapter?.setAmbientSh?.({
      sh9: outLocalSh9,
      sh16: outLocalSh16,
      mode: shMode,
      intensity: shIntensity,
      enabled: true,
    });

    if (manualIblOverride === null) {
      const targetIbl = pair.iblDay * (1 - nightFactor) + pair.iblNight * nightFactor;
      activePmremBaker?.syncWithDiurnal?.({ nightFactor, recommendedIblIntensity: targetIbl });
      activePmremBaker?.setIblIntensity?.(targetIbl);
      if (scene && 'environmentIntensity' in scene) scene.environmentIntensity = targetIbl;
    } else {
      activePmremBaker?.syncWithDiurnal?.({ nightFactor, recommendedIblIntensity: manualIblOverride });
      activePmremBaker?.setIblIntensity?.(manualIblOverride);
      if (scene && 'environmentIntensity' in scene) scene.environmentIntensity = manualIblOverride;
    }
  }

  function detectLocalBuildingIdAtPos(pos) {
    if (!pos) return null;
    const px = Number(pos.x || 0);
    const py = Number(pos.y || 0);
    const pz = Number(pos.z || 0);
    for (const s of localBoxSpecs) {
      if (s.kind !== 'indoorRoom') continue;
      if (
        px >= s.boxMin[0] && px <= s.boxMax[0] &&
        py >= s.boxMin[1] - 0.5 && py <= s.boxMax[1] &&
        pz >= s.boxMin[2] && pz <= s.boxMax[2]
      ) {
        return s.buildingId;
      }
    }
    return null;
  }

  function update({
    hour = lastHour,
    isInterior = false,
    activeBuildingId = null,
    inBasement = false,
    playerPosition = null,
  } = {}) {
    if (disposed || !skyAndProbes) return null;
    lastHour = Number.isFinite(Number(hour)) ? ((Number(hour) % 24) + 24) % 24 : lastHour;
    if (hemisphereLight && hemisphereLight.intensity !== 0) hemisphereLight.intensity = 0;
    if (basementHemiLight && basementHemiLight.intensity !== 0) basementHemiLight.intensity = 0;

    const resolvedBuildingId = activeBuildingId || detectLocalBuildingIdAtPos(playerPosition);
    const inIndoorBox = Boolean((isInterior || resolvedBuildingId) && resolvedBuildingId && resolvedBuildingId !== 'B05');
    const interiorBlend = inBasement || inIndoorBox ? 1.0 : 0.0;
    skyAndProbes.setTimeOfDay(lastHour);
    skyAndProbes.setInteriorBlend(interiorBlend);

    const diag = skyAndProbes.getDiagnostics();
    const nightFactor = Math.max(0, Math.min(1, (Math.abs(lastHour - 12.0) - 4.5) / 4.5));
    if (inBasement) {
      activeLocalProbeId = 'local_sh_probe_B01_basement_20m';
      applyLocalProbeOverride('basementArena', nightFactor, diag.shMode, diag.shIntensity);
    } else if (inIndoorBox) {
      activeLocalProbeId = `local_sh_probe_${resolvedBuildingId}`;
      applyLocalProbeOverride('indoorRoom', nightFactor, diag.shMode, diag.shIntensity);
    } else {
      activeLocalProbeId = null;
      const targetIbl = manualIblOverride !== null ? manualIblOverride : diag.iblIntensity;
      activePmremBaker?.syncWithDiurnal?.({ nightFactor, recommendedIblIntensity: targetIbl });
      activePmremBaker?.setIblIntensity?.(targetIbl);
      if (scene && 'environmentIntensity' in scene) scene.environmentIntensity = targetIbl;
      if (manualIblOverride !== null) {
        skyAndProbes.setIblIntensity(manualIblOverride);
      }
    }
    return getDiagnostics();
  }

  function setShMode(mode) {
    return skyAndProbes?.setShMode?.(mode) || SH_MODES.SH16_RADIANCE;
  }

  function setShIntensity(val) {
    return skyAndProbes?.setShIntensity?.(val) ?? 1.0;
  }

  function setIblIntensity(val) {
    if (val === null || val === undefined || val === 'auto') {
      manualIblOverride = null;
      const autoVal = skyAndProbes?.setIblIntensity?.('auto') ?? PMREM_PROBE_DEFAULTS.DAY_IBL_INTENSITY;
      activePmremBaker?.setIblIntensity?.(autoVal);
      if (scene && 'environmentIntensity' in scene) scene.environmentIntensity = autoVal;
      return autoVal;
    }
    const clamped = Math.max(0, Math.min(2.5, Number(val)));
    manualIblOverride = Number.isFinite(clamped) ? clamped : PMREM_PROBE_DEFAULTS.DAY_IBL_INTENSITY;
    activePmremBaker?.setIblIntensity?.(manualIblOverride);
    if (scene && 'environmentIntensity' in scene) scene.environmentIntensity = manualIblOverride;
    return skyAndProbes?.setIblIntensity?.(manualIblOverride) ?? manualIblOverride;
  }

  function setTimeOfDay(hour) {
    if (Number.isFinite(Number(hour))) lastHour = ((Number(hour) % 24) + 24) % 24;
    return skyAndProbes?.setTimeOfDay?.(lastHour) || null;
  }

  function setInteriorBlend(blend) {
    return skyAndProbes?.setInteriorBlend?.(blend) || null;
  }

  function setCloudResolution(res) {
    return skyAndProbes?.setCloudResolution?.(res) || 64;
  }

  function getDiagnostics() {
    const skyDiag = skyAndProbes?.getDiagnostics?.() || null;
    return {
      shMode: skyDiag?.shMode || SH_MODES.SH16_RADIANCE,
      shIntensity: skyDiag?.shIntensity ?? 1.0,
      iblIntensity: scene && 'environmentIntensity' in scene ? Number(scene.environmentIntensity) : (skyDiag?.iblIntensity ?? 1.2),
      hasSceneEnvironment: Boolean(scene?.environment),
      hemisphereIntensity: hemisphereLight ? hemisphereLight.intensity : 0,
      basementHemiIntensity: basementHemiLight ? basementHemiLight.intensity : 0,
      activeLocalProbeId,
      localProbeBoxIds: localBoxSpecs.map((s) => s.id),
      localProbeBoxCount: localBoxSpecs.length,
      pmrem: activePmremBaker?.getDiagnostics?.() || skyDiag?.pmrem || null,
      hour: lastHour,
      manualIblOverride,
      bindSummary,
    };
  }

  function dispose() {
    disposed = true;
    activeLocalProbeId = null;
    ownedPmremBaker?.dispose?.();
    ownedPmremBaker = null;
  }

  return {
    localBoxSpecs,
    bakedLocalPairs,
    skySystem: skyAndProbes?.skySystem || null,
    probeSystem: skyAndProbes?.probeSystem || null,
    pmremBaker: activePmremBaker,
    diurnalSh: skyAndProbes?.diurnalSh || null,
    update,
    setTimeOfDay,
    setInteriorBlend,
    setCloudResolution,
    setShMode,
    setShIntensity,
    setIblIntensity,
    getDiagnostics,
    dispose,
  };
}
