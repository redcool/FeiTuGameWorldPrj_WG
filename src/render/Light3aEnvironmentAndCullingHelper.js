// Light3aEnvironmentAndCullingHelper.js — 《废土中的正义》v0.4.0.0 轻 3A 残阳废土、1-DC 枯草/暖笼灯、池化点光与地上/地下互斥剔除（<= 360L）。
// 严格落实 ART-GW-LIGHT3A-081 §1~§5 & PM_Ops_GW 4 条合流裁决：
//   1. 全场景零硬件 AdditiveBlending，仅用软透明 NormalBlending；
//   2. 1-DC 实例化风摆枯草（PC 150 / Pad 96 / Mobile 56）+ 1-DC 暖笼灯（池化活跃 PointLight <= 4 / Pad <= 3 / Mobile <= 2）；
//   3. 地上/地下互斥视区剔除（y < -2.2m 隐藏地上建筑/草/云/灯；y > -1.5m 隐藏地下室与地下灯）；
//   4. 三端自适应质量与无抖动滞回 DRS（连续 15 帧 <56 FPS 降档，60 帧 >=60 FPS 升档，rtRebuildCount === 0）。

import { STEELBONE_BUILDINGS } from '../sim/SteelboneVillageBlueprint.js';
import { SOULS_MVP_GUIDING_LAMPS } from '../sim/SteelboneSoulsMvpDirector.js';
import {
  OUTER_VILLAGE_HOUSES_H01_H17,
  sampleSteelboneTerrainY,
} from '../sim/SteelboneTerrainHeightfield.js';

export const LIGHT3A_SUNSET_PALETTE = Object.freeze({
  sunColorHex: 0xf0b67f,
  sunDirectionNormalized: Object.freeze([-0.82, 0.37, -0.43]), // 方位 242° / 仰角 22°
  sunOutdoorIntensity: 1.75,
  sunIndoorIntensity: 1.45,
  hemiSkyHex: 0x5b6e82,
  hemiGroundHex: 0x3b342d,
  hemiOutdoorIntensity: 0.72,
  hemiIntensity: 0.72,
  rimColorHex: 0x7e94ab,
  rimDirectionNormalized: Object.freeze([0.72, 0.28, 0.64]),
  rimIntensity: 0.32,
  fogColorHex: 0x8a7f74,
  fogHex: 0x8a7f74,
  fogLinearNear: 42,
  fogLinearFar: 175,
  fogNear: 42,
  fogFar: 175,
  fogOpticsNear: 95,
  fogOpticsFar: 320,
  opticsFogNear: 95,
  opticsFogFar: 320,
});

export const TIER_PERF_BUDGETS = Object.freeze({
  pc: Object.freeze({
    tier: 'pc', maxDrawCalls: 75, maxPixelRatio: 1.5, shadowMapSize: 2048,
    maxPointLights: 4, grassTuftCount: 150, drsMin: 0.85, drsMax: 1.0,
  }),
  pad: Object.freeze({
    tier: 'pad', maxDrawCalls: 65, maxPixelRatio: 1.25, shadowMapSize: 1024,
    maxPointLights: 3, grassTuftCount: 96, drsMin: 0.75, drsMax: 1.0,
  }),
  mobile: Object.freeze({
    tier: 'mobile', maxDrawCalls: 55, maxPixelRatio: 1.0, shadowMapSize: 1024,
    maxPointLights: 2, grassTuftCount: 56, drsMin: 0.65, drsMax: 0.9,
  }),
});

export function resolveDevicePerfTier(viewportWidth = 1280, viewportHeight = 800) {
  const minEdge = Math.min(Number(viewportWidth) || 1280, Number(viewportHeight) || 800);
  if (minEdge <= 520) return TIER_PERF_BUDGETS.mobile;
  if (minEdge <= 820 && Number(viewportWidth) <= 1040) return TIER_PERF_BUDGETS.pad;
  return TIER_PERF_BUDGETS.pc;
}

/** 确定性伪随机（确保枯草每次运行分布一致无闪烁）。 */
function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isInsideAnyBuilding(x, z, pad = 1.2) {
  for (let i = 0; i < STEELBONE_BUILDINGS.length; i += 1) {
    const b = STEELBONE_BUILDINGS[i].outerBox;
    if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
      return true;
    }
  }
  for (let i = 0; i < OUTER_VILLAGE_HOUSES_H01_H17.length; i += 1) {
    const b = OUTER_VILLAGE_HOUSES_H01_H17[i].collider;
    if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
      return true;
    }
  }
  return false;
}

/** 构建程序化 3 簇交叉草叶几何体（--no-commercial 0 404 兜底，1 DC 实例化）。 */
function buildProceduralDryGrassGeometry(THREE) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const bladeCount = 5;
  for (let b = 0; b < bladeCount; b += 1) {
    const angle = (b / bladeCount) * Math.PI * 2 + (b % 2) * 0.35;
    const tilt = 0.16 + (b % 3) * 0.09;
    const h = 0.34 + (b % 3) * 0.11;
    const w = 0.065;
    const cx = Math.cos(angle);
    const cz = Math.sin(angle);
    const rx = -cz * w;
    const rz = cx * w;
    const ox = cx * 0.05;
    const oz = cz * 0.05;
    const tx = ox + cx * tilt;
    const tz = oz + cz * tilt;
    positions.push(
      ox - rx, 0, oz - rz,
      ox + rx, 0, oz + rz,
      tx, h, tz
    );
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    uvs.push(0, 0, 1, 0, 0.5, 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

/** 构建无抖动滞回 DRS 控制器（连续 15 帧 <56 FPS 降档，60 帧 >=60 FPS 升档，rtRebuildCount === 0）。 */
export function createHysteresisDrsController(tierBudget = TIER_PERF_BUDGETS.pc) {
  const drsMax = Number(tierBudget?.drsMax ?? tierBudget?.initialScale ?? 1.0);
  const drsMin = Number(tierBudget?.drsMin ?? tierBudget?.minScale ?? 0.75);
  const midTier = Math.max(drsMin, Number((drsMax - 0.05).toFixed(2)));
  const tiers = [drsMax, midTier, drsMin];
  let tierIndex = 0;
  let lowFpsStreak = 0;
  let highFpsStreak = 0;
  let switchCount = 0;

  function sampleFrameFps(fps) {
    const safeFps = Number.isFinite(Number(fps)) ? Number(fps) : 60;
    if (safeFps < 56) {
      lowFpsStreak += 1;
      highFpsStreak = 0;
      if (lowFpsStreak >= 15 && tierIndex < tiers.length - 1) {
        tierIndex += 1;
        lowFpsStreak = 0;
        switchCount += 1;
        return { changed: true, scale: tiers[tierIndex], direction: 'down' };
      }
    } else if (safeFps >= 60) {
      highFpsStreak += 1;
      lowFpsStreak = 0;
      if (highFpsStreak >= 60 && tierIndex > 0) {
        tierIndex -= 1;
        highFpsStreak = 0;
        switchCount += 1;
        return { changed: true, scale: tiers[tierIndex], direction: 'up' };
      }
    } else {
      lowFpsStreak = 0;
      highFpsStreak = 0;
    }
    return { changed: false, scale: tiers[tierIndex], direction: 'hold' };
  }

  return {
    sampleFrameFps,
    getCurrentScale: () => tiers[tierIndex],
    getDiagnostics: () => ({ currentScale: tiers[tierIndex], tierIndex, lowFpsStreak, highFpsStreak, switchCount, tiers }),
  };
}

/**
 * 创建轻 3A 室外枯草 1-DC、池化暖笼灯、冷色背光轮廓灯与地上/地下互斥视区剔除器。
 */
export function createLight3aEnvironmentHelper({
  THREE,
  scene,
  worldRoot,
  viewportWidth = 1280,
  viewportHeight = 800,
} = {}) {
  const tierBudget = resolveDevicePerfTier(viewportWidth, viewportHeight);
  const drsController = createHysteresisDrsController(tierBudget);

  // 1. 残阳背向冷色轮廓辅光（禁阴影，分离深色工装与建筑背光面）
  const rimLight = new THREE.DirectionalLight(LIGHT3A_SUNSET_PALETTE.rimColorHex, LIGHT3A_SUNSET_PALETTE.rimIntensity);
  rimLight.position.set(
    LIGHT3A_SUNSET_PALETTE.rimDirectionNormalized[0] * 60,
    LIGHT3A_SUNSET_PALETTE.rimDirectionNormalized[1] * 60,
    LIGHT3A_SUNSET_PALETTE.rimDirectionNormalized[2] * 60
  );
  rimLight.castShadow = false;
  scene.add(rimLight);

  // 2. 1-DC 实例化风摆荒原枯草（沿墙根、土路边缘与草丛潜行区分布，绝不长入建筑内部）
  const outdoorEnvGroup = new THREE.Group();
  outdoorEnvGroup.name = 'Light3aOutdoorGrassAndLamps';
  worldRoot.add(outdoorEnvGroup);

  const grassGeo = buildProceduralDryGrassGeometry(THREE);
  const grassWindUniform = { value: 0 };
  // SP-43：关 receiveShadow + 暖枯草基色/自补光 + 禁止 DoubleSide 背面翻转法线至地下，彻底根治黑色 V 字尖刺
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x3b3320,
    emissiveIntensity: 0.34,
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uGrassWindTime = grassWindUniform;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uGrassWindTime;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float swayFactor = clamp(position.y * 2.2, 0.0, 1.0);
        float instPhase = instanceMatrix[3][0] * 0.37 + instanceMatrix[3][2] * 0.29;
        transformed.x += sin(uGrassWindTime * 2.1 + instPhase) * 0.065 * swayFactor;
        transformed.z += cos(uGrassWindTime * 1.7 + instPhase * 0.8) * 0.045 * swayFactor;`
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
      normal = normalize(vNormal);`
    );
  };
  grassMat.customProgramCacheKey = () => 'light3a_dry_grass_wind_warm_v2';

  const tuftCount = tierBudget.grassTuftCount;
  const grassInstanced = new THREE.InstancedMesh(grassGeo, grassMat, tuftCount);
  grassInstanced.name = 'InstancedDryGrassTufts_1DC';
  grassInstanced.castShadow = false;
  grassInstanced.receiveShadow = false;

  const rand = seededRand(20261216);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let placed = 0;
  let attempts = 0;
  while (placed < tuftCount && attempts < tuftCount * 10) {
    attempts += 1;
    const gx = 12 + rand() * 82;
    const gz = 14 + rand() * 76;
    if (isInsideAnyBuilding(gx, gz, 0.9)) continue;
    // 避开中心广场石井/大灶与东大门中轴通道，且不在排洪沟底长草
    if (Math.hypot(gx - 51, gz - 47.5) < 6.5) continue;
    if (gx >= 86 && gx <= 94 && gz >= 23 && gz <= 29) continue;
    const gy = sampleSteelboneTerrainY(gx, gz, 0);
    if (gy < -0.22) continue;
    dummy.position.set(gx, gy, gz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    const sc = 0.85 + rand() * 0.75;
    dummy.scale.set(sc, sc * (0.9 + rand() * 0.35), sc);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(placed, dummy.matrix);
    color.setHex(placed % 3 === 0 ? 0xb5a47d : placed % 3 === 1 ? 0x9f8f69 : 0x8a7d5c);
    grassInstanced.setColorAt(placed, color);
    placed += 1;
  }
  grassInstanced.count = placed;
  grassInstanced.instanceMatrix.needsUpdate = true;
  if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;
  outdoorEnvGroup.add(grassInstanced);

  // 3. 1-DC 实例化室外引导暖笼灯 + 严格池化活跃 PointLight（PC <= 4 / Pad <= 3 / Mobile <= 2）
  const lampBodyGeo = new THREE.CylinderGeometry(0.14, 0.19, 0.36, 7);
  const lampCoreMat = new THREE.MeshStandardMaterial({
    color: 0xf5b971,
    emissive: 0xf5a642,
    emissiveIntensity: 1.9,
    roughness: 0.35,
  });
  const outdoorLampInstanced = new THREE.InstancedMesh(lampBodyGeo, lampCoreMat, SOULS_MVP_GUIDING_LAMPS.length);
  outdoorLampInstanced.name = 'InstancedGuidingCageLamps_1DC';
  SOULS_MVP_GUIDING_LAMPS.forEach((lamp, idx) => {
    dummy.position.set(lamp.position.x, lamp.position.y, lamp.position.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    outdoorLampInstanced.setMatrixAt(idx, dummy.matrix);
  });
  outdoorLampInstanced.instanceMatrix.needsUpdate = true;
  outdoorEnvGroup.add(outdoorLampInstanced);

  let usingFormaGrassGlb = false;
  let usingFormaCageLampGlb = false;
  let upgradedGrassGeo = null;
  let upgradedLampGeo = null;

  /** SP-43：SharedVillageAssetLoader 就绪后将 1-DC 枯草与引导暖笼灯真换装为 wasteland_dry_grass_tuft.glb 与 steelbone_cage_lamp.glb。 */
  function upgradeFromSharedVillageAssets(sharedVillageAssets) {
    if (!sharedVillageAssets?.formaScenes) return false;
    let upgradedAny = false;
    const extractBakedGeo = (formaKey, { groundToZero = false, targetHeight = 0 } = {}) => {
      const grp = sharedVillageAssets.formaScenes.get(formaKey);
      if (!grp) return null;
      let foundMesh = null;
      grp.traverse((c) => {
        if (!foundMesh && c.isMesh && c.geometry) foundMesh = c;
      });
      if (!foundMesh?.geometry) return null;
      const clonedGeo = foundMesh.geometry.clone();
      clonedGeo.computeBoundingBox();
      const box = clonedGeo.boundingBox;
      if (box && !box.isEmpty()) {
        const cx = (box.min.x + box.max.x) * 0.5;
        const cz = (box.min.z + box.max.z) * 0.5;
        const h = Math.max(0.05, box.max.y - box.min.y);
        const yShift = groundToZero ? -box.min.y : -(box.min.y + box.max.y) * 0.5;
        clonedGeo.translate(-cx, yShift, -cz);
        if (targetHeight > 0) {
          const s = targetHeight / h;
          clonedGeo.scale(s, s, s);
        }
      }
      clonedGeo.computeBoundingSphere();
      return clonedGeo;
    };

    const grassGlbGeo = extractBakedGeo('formaDryGrassTuft', { groundToZero: true, targetHeight: 0.46 });
    if (grassGlbGeo) {
      if (upgradedGrassGeo) upgradedGrassGeo.dispose();
      upgradedGrassGeo = grassGlbGeo;
      // 保留暖枯黄 instanceColor（若 GLB 带偏暗顶点色则统一提亮至暖干草色阶，彻底杜绝黑化）
      const colAttr = upgradedGrassGeo.getAttribute('color');
      if (colAttr) {
        for (let i = 0; i < colAttr.count; i += 1) {
          colAttr.setXYZ(
            i,
            Math.min(1, Math.max(0.68, colAttr.getX(i) * 1.45 + 0.25)),
            Math.min(1, Math.max(0.62, colAttr.getY(i) * 1.45 + 0.22)),
            Math.min(1, Math.max(0.46, colAttr.getZ(i) * 1.35 + 0.16))
          );
        }
        colAttr.needsUpdate = true;
        grassMat.vertexColors = true;
        grassMat.needsUpdate = true;
      }
      grassInstanced.geometry = upgradedGrassGeo;
      if (!usingFormaGrassGlb) grassGeo.dispose();
      grassInstanced.receiveShadow = false;
      usingFormaGrassGlb = true;
      upgradedAny = true;
    }

    const lampGlbGeo = extractBakedGeo('formaCageLamp', { groundToZero: false, targetHeight: 0.46 });
    if (lampGlbGeo) {
      if (upgradedLampGeo) upgradedLampGeo.dispose();
      upgradedLampGeo = lampGlbGeo;
      outdoorLampInstanced.geometry = upgradedLampGeo;
      if (!usingFormaCageLampGlb) lampBodyGeo.dispose();
      if (upgradedLampGeo.getAttribute('color')) {
        lampCoreMat.vertexColors = true;
        lampCoreMat.color.setHex(0xffffff);
        lampCoreMat.emissive.setHex(0xf5a642);
        lampCoreMat.emissiveIntensity = 1.05;
        lampCoreMat.needsUpdate = true;
      }
      usingFormaCageLampGlb = true;
      upgradedAny = true;
    }
    return upgradedAny;
  }

  const pooledPointLights = [];
  for (let i = 0; i < tierBudget.maxPointLights; i += 1) {
    const pt = new THREE.PointLight(0xf5a642, 0, 14, 1.55);
    pt.visible = false;
    worldRoot.add(pt);
    pooledPointLights.push(pt);
  }

  let currentZoneMode = 'outdoor'; // 'outdoor' | 'basement'
  const outdoorLampSources = SOULS_MVP_GUIDING_LAMPS.map((l) => ({
    x: l.position.x, y: l.position.y - 0.25, z: l.position.z, color: 0xf5a642, intensity: 11, distance: 14,
  }));
  // SP-45：抬升地下室冷天窗主光与 3 盏暖壁笼灯覆盖与亮度，令 20m×20m 四壁与 4 根钢箍承重柱清晰可读（avgLuma∈[0.24,0.36], sidesLuma>=0.20）
  const basementLampSources = [
    { x: 50.0, y: -0.6, z: 72.0, color: 0x9cc6e8, intensity: 46, distance: 34, decay: 1.25 },
    { x: 42.5, y: -2.4, z: 64.5, color: 0xf6b352, intensity: 38, distance: 26, decay: 1.25 },
    { x: 57.5, y: -2.4, z: 64.5, color: 0xf6b352, intensity: 38, distance: 26, decay: 1.25 },
    { x: 50.0, y: -2.4, z: 79.5, color: 0xf6b352, intensity: 38, distance: 26, decay: 1.25 },
  ];
  const scoredScratch = [];

  /**
   * 地上/地下互斥视区剔除 + 池化点光按距相机/主角最近实时分配。
   */
  function update({
    deltaSeconds = 0.016,
    playerPos,
    chunkGroups = null,
    basementGroup = null,
    cloudShadowMounter = null,
    skyDomeMesh = null,
    ambientDust = null,
    opticsActive = false,
    isInterior = false,
  } = {}) {
    grassWindUniform.value += Math.min(0.05, Math.max(0.001, deltaSeconds));
    const py = Number(playerPos?.y || 0);
    // 滞回防抖阈值：y < -2.2m 进地下室；y > -1.5m 回地上
    if (py < -2.2) currentZoneMode = 'basement';
    else if (py > -1.5) currentZoneMode = 'outdoor';

    const inBasement = currentZoneMode === 'basement';
    outdoorEnvGroup.visible = !inBasement;
    rimLight.visible = !inBasement;
    if (basementGroup) basementGroup.visible = inBasement;
    const px0 = Number(playerPos?.x || 50);
    const pz0 = Number(playerPos?.z || 50);
    const inVillageCore = !inBasement && !opticsActive && px0 >= -52 && px0 <= 96 && pz0 >= -34 && pz0 <= 138;
    if (chunkGroups) {
      for (const [key, grp] of chunkGroups.entries()) {
        if (!grp) continue;
        if (inBasement) {
          grp.visible = false;
        } else if (inVillageCore) {
          // 在钢骨村四面高墙内且未开望远镜时，仅保留当前村块 0,0（出村或开望远镜即时全显 1,0 与全图），直省 12~16 DC
          grp.visible = key === '0,0';
        } else {
          grp.visible = true;
        }
      }
    }
    if (cloudShadowMounter?.mesh) cloudShadowMounter.mesh.visible = !inBasement && !isInterior;
    if (skyDomeMesh) skyDomeMesh.visible = !inBasement;
    if (ambientDust) {
      if (ambientDust.points) ambientDust.points.visible = !inBasement && !isInterior;
      else ambientDust.visible = !inBasement && !isInterior;
    }

    // 池化点光动态分配（严格 <= tierBudget.maxPointLights）
    const sources = inBasement ? basementLampSources : outdoorLampSources;
    scoredScratch.length = 0;
    const px = Number(playerPos?.x || 50);
    const pz = Number(playerPos?.z || 50);
    for (let i = 0; i < sources.length; i += 1) {
      const s = sources[i];
      const dx = s.x - px;
      const dz = s.z - pz;
      scoredScratch.push({ s, dSq: dx * dx + dz * dz });
    }
    scoredScratch.sort((a, b) => a.dSq - b.dSq);
    for (let i = 0; i < pooledPointLights.length; i += 1) {
      const pt = pooledPointLights[i];
      const pick = scoredScratch[i];
      if (pick) {
        pt.visible = true;
        pt.position.set(pick.s.x, pick.s.y, pick.s.z);
        pt.color.setHex(pick.s.color);
        pt.intensity = pick.s.intensity;
        pt.distance = pick.s.distance;
        pt.decay = pick.s.decay ?? 1.55;
      } else {
        pt.visible = false;
        pt.intensity = 0;
      }
    }
    return { inBasement, activePointLightCount: Math.min(pooledPointLights.length, scoredScratch.length) };
  }

  function dispose() {
    scene.remove(rimLight);
    worldRoot.remove(outdoorEnvGroup);
    if (!usingFormaGrassGlb) grassGeo.dispose();
    if (upgradedGrassGeo) upgradedGrassGeo.dispose();
    grassMat.dispose();
    if (!usingFormaCageLampGlb) lampBodyGeo.dispose();
    if (upgradedLampGeo) upgradedLampGeo.dispose();
    lampCoreMat.dispose();
    for (const pt of pooledPointLights) worldRoot.remove(pt);
    pooledPointLights.length = 0;
  }

  return {
    tierBudget,
    drsController,
    rimLight,
    outdoorEnvGroup,
    pooledPointLights,
    upgradeFromSharedVillageAssets,
    update,
    getDiagnostics: () => ({
      tier: tierBudget.tier,
      zoneMode: currentZoneMode,
      grassTuftCount: grassInstanced.count,
      grassReceiveShadow: grassInstanced.receiveShadow,
      usingFormaGrassGlb,
      usingFormaCageLampGlb,
      activePointLights: pooledPointLights.filter((p) => p.visible).length,
      maxPointLights: tierBudget.maxPointLights,
      drs: drsController.getDiagnostics(),
    }),
    dispose,
  };
}
