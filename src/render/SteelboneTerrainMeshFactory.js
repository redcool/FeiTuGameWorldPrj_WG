// SteelboneTerrainMeshFactory.js — 《废土中的正义》v0.5.0.0（决策 #88）240m×200m 连续起伏马蹄山坳 1-DC 立体地形网格生成器（<= 220L）。
// 特性：
//   1. 与 sampleSteelboneTerrainY(x, z, 0) 100% 四端同源，零偏移；
//   2. 单 1 DC Mesh（120×100 顶点网格）+ 4 材程序化顶点色（黄土主路 / 干涸排洪沟泥石床 / 碎石阶梯台地 / 崖脚风化岩）叠加沙砾微纹理彻底去重复；
//   3. 标记 ftEditorIgnorePick = true 与 isGroundPlane = true，绝不干扰 Unity 模式 FTEditor 直选建筑。

import {
  STEELBONE_VALLEY_BOUNDS,
  sampleSteelboneTerrainY,
} from '../sim/SteelboneTerrainHeightfield.js';

/** 决策 #91：室外地表纹理自然平铺周期（13.0m ∈ [12, 14]m，配 albedoMap.repeat=1×1 根治过密网格感）。 */
export const GROUND_TILE_PERIOD_METERS = 13.0;

function smoothstep(e0, e1, v) {
  const t = v <= e0 ? 0 : v >= e1 ? 1 : (v - e0) / (e1 - e0);
  return t * t * (3 - 2 * t);
}

/** 确定性 2D 柔和低频噪波（去重复色块微变，零随机闪烁）。 */
function valueNoise2D(x, z) {
  const s1 = Math.sin(x * 0.083 + z * 0.067) * Math.cos(x * 0.049 - z * 0.091);
  const s2 = Math.sin(x * 0.19 - z * 0.15 + 1.3) * 0.5;
  return 0.5 + 0.35 * s1 + 0.15 * s2;
}

/**
 * 构建 240m×200m 马蹄山坳连续起伏 4-Splat 顶点色地形单 Mesh（挂载至 0,0 chunkGroup，局部原点即为 (0,0,0)）。
 */
export function createSteelboneHorseshoeTerrainMesh({
  THREE,
  baseMaterial = null,
  segX = 120,
  segZ = 100,
} = {}) {
  const { minX, maxX, minZ, maxZ, widthMeters, depthMeters } = STEELBONE_VALLEY_BOUNDS;
  const cols = Math.max(40, Math.floor(segX));
  const rows = Math.max(40, Math.floor(segZ));
  const vertCount = (cols + 1) * (rows + 1);

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const colors = new Float32Array(vertCount * 3);

  // 4 种废土正典地表色阶（线性偏暖日晒沙砾基调，与 DAYLIGHT_DEFAULT 11:00 天空及 60-30-10 规范和谐统一）
  const colRoadR = 0.88, colRoadG = 0.83, colRoadB = 0.74;       // 1) 黄土沙砾主路与广场
  const colGullyR = 0.62, colGullyG = 0.58, colGullyB = 0.52;    // 2) 干涸排洪沟暗泥石床
  const colSlopeR = 0.79, colSlopeG = 0.76, colSlopeB = 0.70;    // 3) 西/北/南阶梯碎石台地
  const colCliffR = 0.65, colCliffG = 0.62, colCliffB = 0.57;    // 4) 外圈马蹄崖脚风化层岩

  let ptr3 = 0;
  let ptr2 = 0;
  for (let iz = 0; iz <= rows; iz += 1) {
    const vz = iz / rows;
    const wz = minZ + vz * depthMeters;
    const xGully = 42 + (wz - 40) * 0.22;
    for (let ix = 0; ix <= cols; ix += 1) {
      const vx = ix / cols;
      const wx = minX + vx * widthMeters;
      const wy = sampleSteelboneTerrainY(wx, wz, 0);

      positions[ptr3] = wx;
      positions[ptr3 + 1] = wy;
      positions[ptr3 + 2] = wz;

      // 决策 #91：世界空间自然等比例 UV（13.0m 周期，配 albedoMap.repeat=1×1 消除过密网格平铺与摩尔纹）
      uvs[ptr2] = wx / GROUND_TILE_PERIOD_METERS;
      uvs[ptr2 + 1] = wz / GROUND_TILE_PERIOD_METERS;

      // 4-Splat 权重计算（叠加低频去重复噪波）
      const n = valueNoise2D(wx, wz);
      const gullyDist = Math.abs(wx - xGully);
      const gullyMask =
        (1 - smoothstep(1.6, 4.4, gullyDist)) *
        smoothstep(-10, -2, wz) *
        (1 - smoothstep(54, 61, wz));
      const cliffMask = smoothstep(5.6, 11.5, wy);
      const slopeMask = smoothstep(0.95, 2.3, wy) * (1 - cliffMask);

      // 东门主道 & 广场人行黄土带提亮
      const eastRoadMask =
        smoothstep(38, 52, wx) * (1 - smoothstep(92, 106, wx)) * (1 - smoothstep(4.5, 11.5, Math.abs(wz - 26)));
      const plazaMask = 1 - smoothstep(9.0, 22.0, Math.hypot(wx - 50, wz - 46));
      const pathBoost = Math.max(eastRoadMask * 0.75, plazaMask * 0.65);

      let r = colRoadR * (1 - slopeMask) + colSlopeR * slopeMask;
      let g = colRoadG * (1 - slopeMask) + colSlopeG * slopeMask;
      let b = colRoadB * (1 - slopeMask) + colSlopeB * slopeMask;

      r = r * (1 - gullyMask) + colGullyR * gullyMask;
      g = g * (1 - gullyMask) + colGullyG * gullyMask;
      b = b * (1 - gullyMask) + colGullyB * gullyMask;

      r = r * (1 - cliffMask) + colCliffR * cliffMask;
      g = g * (1 - cliffMask) + colCliffG * cliffMask;
      b = b * (1 - cliffMask) + colCliffB * cliffMask;

      // 叠加低频自然风沙明暗变化（±7%，消除大平面单调重复感）
      const shade = 0.93 + n * 0.14 + pathBoost * 0.05;
      colors[ptr3] = Math.min(1.0, r * shade);
      colors[ptr3 + 1] = Math.min(1.0, g * shade);
      colors[ptr3 + 2] = Math.min(1.0, b * shade);

      ptr3 += 3;
      ptr2 += 2;
    }
  }

  const indices = new Uint32Array(cols * rows * 6);
  let idxPtr = 0;
  const stride = cols + 1;
  for (let iz = 0; iz < rows; iz += 1) {
    for (let ix = 0; ix < cols; ix += 1) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices[idxPtr++] = a;
      indices[idxPtr++] = c;
      indices[idxPtr++] = b;
      indices[idxPtr++] = b;
      indices[idxPtr++] = c;
      indices[idxPtr++] = d;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  let material;
  let ownsMaterial = false;
  if (baseMaterial && typeof baseMaterial.clone === 'function') {
    material = baseMaterial.clone();
    material.vertexColors = true;
    material.roughness = Math.max(0.88, Number(material.roughness ?? 0.92));
    material.metalness = Math.min(0.05, Number(material.metalness ?? 0.02));
    material.needsUpdate = true;
    ownsMaterial = true;
  } else {
    material = new THREE.MeshStandardMaterial({
      color: 0xa69b8a,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02,
    });
    ownsMaterial = true;
  }

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'ChunkGround_0,0_HorseshoeValley_240x200_1DC';
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.userData.ftEditorIgnorePick = true;
  mesh.userData.isGroundPlane = true;
  mesh.userData.isSteelboneTerrainHeightfield = true;
  mesh.userData.disposeTerrainResources = () => {
    geometry.dispose();
    if (ownsMaterial) material.dispose();
  };
  return mesh;
}
