// SyntyV3AtmosphereController.js — 决策 #95 战线3B（FTEngine SH16 GI + PMREM IBL + 废土残阳高对比氛围光影与自然地表切换，<= 260L）。
// 支持按 [V] 键在「Synty 商业残阳废土光影 + 低频自然地表」与「SketchUp 明亮白盒 + 1m 棋盘格」间零卡顿实时对比切换！

import {
  SH_MODES,
  projectEnvironmentToDualSh,
} from '@ft/engine/rendering/sky/SphericalHarmonicsCore.js';
import { buildAnalyticDiurnalSampler } from '@ft/engine/rendering/sky/ShThreeBridgeAndPresets.js';
import {
  PMREM_PROBE_DEFAULTS,
  createPmremReflectionProbeBaker,
} from '@ft/engine/rendering/sky/PmremReflectionProbeBaker.js';

function createWastelandNoiseTexture(THREE, { baseHex, patchHex, streakHex, repeatScale = 1, anisotropy = 8 }) {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  let seed = 1337;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 420; i += 1) {
    ctx.fillStyle = i % 3 === 0 ? streakHex : patchHex;
    ctx.globalAlpha = 0.08 + rand() * 0.16;
    const x = rand() * size; const y = rand() * size;
    const w = 6 + rand() * 34; const h = 4 + rand() * 18;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatScale, repeatScale);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 创建钢骨村 v3.3 氛围光影与材质切换控制器（接入 FTEngine SH16 + PMREM IBL，零商业 HDR 依赖）。
 */
export function createSyntyV3AtmosphereController({ THREE, renderer, scene, sunLight, hemiLight, worldRoot }) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const ownedTextures = [];
  const ownedMaterials = [];
  const makeMat = (cfg, extra = {}) => {
    const map = createWastelandNoiseTexture(THREE, { ...cfg, anisotropy });
    if (map) ownedTextures.push(map);
    const mat = new THREE.MeshStandardMaterial({
      color: extra.color ?? 0xffffff,
      map,
      roughness: extra.roughness ?? 0.9,
      metalness: extra.metalness ?? 0.06,
      side: extra.side ?? THREE.FrontSide,
    });
    ownedMaterials.push(mat);
    return mat;
  };

  // 自然低频废土沙砾/路基/锈铁屋顶/干砌石/地牢湿石 PBR 材质（仅在 Synty 模式下替换 1m 棋盘格！）
  const syntyMats = {
    ground: makeMat({ baseHex: '#a99173', patchHex: '#8d7558', streakHex: '#bfa889', repeatScale: 0.45 }, { roughness: 0.95 }),
    road: makeMat({ baseHex: '#7e6e5b', patchHex: '#5f5244', streakHex: '#9c8971', repeatScale: 0.5 }, { roughness: 0.92 }),
    gully: makeMat({ baseHex: '#59696b', patchHex: '#3f4f52', streakHex: '#738584', repeatScale: 0.5 }, { roughness: 0.72, metalness: 0.14 }),
    roof: makeMat({ baseHex: '#6e503d', patchHex: '#533a2c', streakHex: '#8a684f', repeatScale: 0.8 }, { roughness: 0.78, metalness: 0.28, side: THREE.DoubleSide }),
    building: makeMat({ baseHex: '#9a8c7a', patchHex: '#7d7060', streakHex: '#b3a593', repeatScale: 0.6 }, { roughness: 0.88 }),
    stone: makeMat({ baseHex: '#7f7466', patchHex: '#63594d', streakHex: '#988c7d', repeatScale: 0.6 }, { roughness: 0.94 }),
    underWall: makeMat({ baseHex: '#4f5a61', patchHex: '#39434a', streakHex: '#66737a', repeatScale: 0.5 }, { roughness: 0.86 }),
    underFloor: makeMat({ baseHex: '#5f686d', patchHex: '#475055', streakHex: '#727c82', repeatScale: 0.5 }, { roughness: 0.82 }),
  };

  // 备份白盒原始材质，确保按 [V] 切回白盒 100% 原汁原味恢复 1m 棋盘格！
  const swappedEntries = [];
  const hiddenInSyntyMeshes = [];
  const HIDE_IN_SYNTY_NAMES = new Set([
    'GreyboxV3_TieredHorseshoeCliffs_1DC',
    'GreyboxV32_HalfCovers_115m_1DC',
    'GreyboxV32_FullCovers_230m_1DC',
    'GreyboxV32_ClimbCrates_1DC',
    'GreyboxV3_EastGateDefenseFrame_1DC',
    'GreyboxV3_EastGateSandbags_1DC',
  ]);
  const SWAP_MAT_MAP = {
    GreyboxV3_SculptedGround_136x104: syntyMats.ground,
    GreyboxV3_RoadAndStairs_1DC: syntyMats.road,
    GreyboxV3_CurvedGully_1DC: syntyMats.gully,
    GreyboxV3_StoneTerracesWellStove_1DC: syntyMats.stone,
    GreyboxV3_BuildingFoundationsStone_1DC: syntyMats.stone,
    GreyboxV32_NorthCliffTerrace_1DC: syntyMats.stone,
    GreyboxV3_UndergroundWallsAndRibs_1DC: syntyMats.underWall,
    GreyboxV3_UndergroundFloors_1DC: syntyMats.underFloor,
  };

  worldRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (HIDE_IN_SYNTY_NAMES.has(obj.name)) {
      hiddenInSyntyMeshes.push(obj);
      return;
    }
    if (SWAP_MAT_MAP[obj.name]) {
      swappedEntries.push({ mesh: obj, greyboxMat: obj.material, syntyMat: SWAP_MAT_MAP[obj.name] });
    } else if (obj.userData?.isBuilding && Array.isArray(obj.material) && obj.material.length >= 2) {
      swappedEntries.push({
        mesh: obj,
        greyboxMat: obj.material,
        syntyMat: [syntyMats.building, obj.name.startsWith('B04') ? obj.material[1] : syntyMats.roof],
      });
    }
  });

  // 接入 FTEngine v0.6.5.1 PMREM IBL 烘焙 + SH16 残阳漫反射探针（硬切面暖阳 + 冷蓝暗部补光）
  const pmremBaker = createPmremReflectionProbeBaker({
    THREE, renderer, scene,
    resolution: PMREM_PROBE_DEFAULTS.PC_ENV_RESOLUTION,
    initialIblIntensity: 0.88,
  });
  pmremBaker.bakeDualProbes(renderer, scene);
  const bakedEnvironment = scene.environment || null;
  // 默认先还原为空，等进入 Synty 模式再激活 PMREM + SH16 LightProbe
  const duskSh = projectEnvironmentToDualSh({
    sampleDirectionRgb: buildAnalyticDiurnalSampler({
      skyColor: [0.22, 0.29, 0.42],
      horizonColor: [0.68, 0.46, 0.28],
      groundColor: [0.22, 0.16, 0.11],
      sunDir: [0.68, 0.42, 0.58],
      sunColor: [1.15, 0.72, 0.38],
      sunPower: 6.0,
    }),
  });
  const shLightProbe = new THREE.LightProbe();
  shLightProbe.name = 'SyntyV3_SH16_DuskAmbientProbe';
  if (shLightProbe.sh?.coefficients && duskSh?.sh9) {
    for (let i = 0; i < 9; i += 1) {
      shLightProbe.sh.coefficients[i].set(duskSh.sh9[i * 3], duskSh.sh9[i * 3 + 1], duskSh.sh9[i * 3 + 2]);
    }
  }
  shLightProbe.intensity = 0.52;
  shLightProbe.visible = false;
  scene.add(shLightProbe);

  // 室外广场与东门暖笼灯点光（仅 Synty 模式开启，拉出黄昏烟火感）
  const syntyAccentLights = new THREE.Group();
  syntyAccentLights.name = 'SyntyV3_DuskWarmLanternLights';
  for (const [lx, ly, lz, intensity, dist] of [
    [65, 3.8, 104 - 51, 22, 22],
    [60, 3.4, 104 - 56, 26, 24],
    [112, 4.2, 104 - 53, 24, 24],
    [58, 5.2, 104 - 72, 18, 20],
  ]) {
    const pt = new THREE.PointLight(0xffa742, intensity, dist, 1.45);
    pt.position.set(lx, ly, lz);
    syntyAccentLights.add(pt);
  }
  syntyAccentLights.visible = false;
  scene.add(syntyAccentLights);

  const duskBg = new THREE.Color(0xcf9b6e);
  const duskUnderBg = new THREE.Color(0x0b151c);
  const greyBg = new THREE.Color(0xc9d7e4);
  const greyUnderBg = new THREE.Color(0x10161e);

  let mode = 'greybox';
  let activeLayer = 'aboveground';
  let activeXray = false;

  const applyVisualState = (nextMode = mode, layer = activeLayer, xray = activeXray) => {
    mode = nextMode === 'synty' ? 'synty' : 'greybox';
    activeLayer = layer;
    activeXray = Boolean(xray);
    const isSynty = mode === 'synty';
    const isUnder = activeLayer === 'underground' && !activeXray;

    for (const m of hiddenInSyntyMeshes) m.visible = !isSynty;
    for (const e of swappedEntries) e.mesh.material = isSynty ? e.syntyMat : e.greyboxMat;

    if (isSynty) {
      scene.environment = bakedEnvironment;
      if ('environmentIntensity' in scene) scene.environmentIntensity = isUnder ? 0.28 : 0.62;
      shLightProbe.visible = !isUnder;
      syntyAccentLights.visible = !isUnder;
      renderer.toneMappingExposure = isUnder ? 1.1 : 1.04;
      if (isUnder) {
        scene.background = duskUnderBg.clone();
        scene.fog = new THREE.FogExp2(0x09131a, 0.022);
        sunLight.intensity = 0.06;
        hemiLight.color.setHex(0x325b73);
        hemiLight.groundColor.setHex(0x231a13);
        hemiLight.intensity = 0.34;
      } else {
        scene.background = duskBg.clone();
        scene.fog = new THREE.FogExp2(0xc48b60, 0.0048);
        sunLight.color.setHex(0xffa74f);
        sunLight.intensity = 3.45;
        hemiLight.color.setHex(0x52739e);
        hemiLight.groundColor.setHex(0x3f2d1e);
        hemiLight.intensity = 0.32;
      }
    } else {
      scene.environment = null;
      shLightProbe.visible = false;
      syntyAccentLights.visible = false;
      renderer.toneMappingExposure = 1.06;
      scene.background = (isUnder ? greyUnderBg : greyBg).clone();
      scene.fog = new THREE.Fog(isUnder ? 0x10161e : 0xc9d7e4, isUnder ? 26 : 110, isUnder ? 95 : 280);
      sunLight.color.setHex(0xfff4de);
      sunLight.intensity = isUnder ? 0.12 : 1.95;
      hemiLight.color.setHex(0xf3f7ff);
      hemiLight.groundColor.setHex(0x877b6a);
      hemiLight.intensity = isUnder ? 0.42 : 0.85;
    }
  };

  return {
    getMode: () => mode,
    getShMode: () => SH_MODES.SH16_RADIANCE,
    hasPmremIbl: () => Boolean(bakedEnvironment),
    applyVisualState,
    positionDuskSun(targetX, targetY, targetWz, isPreset = false) {
      if (mode !== 'synty') return;
      // 残阳低倾角斜射（约 22° 仰角），在岩石与建筑墙面切出高对比硬切面明暗交界与长投影！
      sunLight.target.position.set(targetX, targetY, targetWz);
      const dist = isPreset ? 90 : 68;
      sunLight.position.set(targetX + dist * 0.82, targetY + dist * 0.38, targetWz + dist * 0.52);
    },
    dispose() {
      pmremBaker.dispose?.();
      scene.remove(shLightProbe, syntyAccentLights);
      for (const m of ownedMaterials) m.dispose();
      for (const t of ownedTextures) t.dispose();
      ownedMaterials.length = 0; ownedTextures.length = 0;
    },
  };
}
