// BaiheShallowWaterAndCraterPatch.js — SP-29 白河浅滩 (2,1) 按需局部可变形地形与弹坑压印管理器（SPEC-ENG-KISS-001 <= 180L）。
// 职责：
//   1. 仅在玩家进入白河浅滩 (2,1) 时按需挂载局部 72m×56m 可变形地形网格（离开即释放，钢骨村 0,0 严格 0 VRAM / 0 DC / y=0 平坪）；
//   2. 同步驱动 FTEngine ThreeTerrainAndWaterAdapter（waterOptions 精确匹配 TerrainWaterSplatConfig.js 字段 + 漂移后对齐 waterMesh.position）与 DeformableHeightField 24B DeformStamp；
//   3. 引爆 barrel_2_1_a / barrel_2_1_b 时实时下凹弹坑 (-0.38m)、微隆焦边 (+0.12m) 并染黑焦炭顶点色，返回 applied===true 与 updatedVertices>0。

import { createThreeTerrainAndWaterAdapter } from '../../vendor/FTEngine/rendering/terrain/ThreeTerrainAndWaterAdapter.js';

export const BAIHE_WATER_WORLD_ORIGIN = Object.freeze([250, 0, 140]);
export const BAIHE_TERRAIN_PATCH_CENTER = Object.freeze([250, 0.02, 148]);
const PATCH_WIDTH = 72;
const PATCH_DEPTH = 56;
const PATCH_SEG_X = 72;
const PATCH_SEG_Z = 56;

function computeBankBaseY(localZ) {
  // patch centerZ = 148：河槽区 (localZ <= -2.8, worldZ <= 145.2) 保持 0.004m 沉于 y=0.06m 酸绿水面之下，
  // 岸坡区 (localZ ∈ [-2.8, -0.8]) 平滑抬升至北岸碎石滩 0.24m，使油桶 (243,148)/(257,150) 爆出的凹陷弹坑底仍在 y>=0.075m 不被 y=0.06 水面或 y=0 地坪穿插
  if (localZ <= -2.8) return 0.004;
  if (localZ >= -0.8) return 0.24;
  const t = (localZ + 2.8) / 2.0;
  const smooth = t * t * (3 - 2 * t);
  return 0.004 + smooth * (0.24 - 0.004);
}

/**
 * 创建白河浅滩 (2,1) 动态酸绿水体 + 按需局部可变形弹坑地形管理器。
 */
export function createBaiheShallowWaterAndCraterPatch({ THREE = null, scene = null } = {}) {
  let disposed = false;
  let originShiftX = 0;
  let originShiftY = 0;
  let originShiftZ = 0;

  // 严格按 TerrainWaterSplatConfig.js 真实字段传参（width/depth/waterLevelMeters/bounds/colors），避开 0 || -0.15 隐雷
  const adapter = createThreeTerrainAndWaterAdapter({
    THREE,
    scene,
    worldOrigin: [...BAIHE_WATER_WORLD_ORIGIN],
    terrainRecipe: {
      worldSizeMeters: 96,
      gridResolution: 33,
      autoMountMesh: false,
      seed: 20261213,
    },
    waterOptions: {
      enabled: false,
      autoMountMesh: false,
      width: 86,
      depth: 28,
      waterLevelMeters: 0.06,
      bounds: { width: 86, depth: 28, centerX: 0, centerZ: -4, y: 0.06 },
      colors: {
        shallow: [0.29, 0.37, 0.34],
        deep: [0.12, 0.18, 0.17],
        skyReflect: [0.56, 0.64, 0.61],
        opacity: 0.88,
      },
    },
    interactiveFieldOptions: {
      resolution: 128,
      worldSizeMeters: 36,
    },
  });

  // 按需挂载的白河 (2,1) 局部可变形地形网格（仅在 (2,1) 创建，回钢骨村立即 dispose 保证 0 VRAM 休眠与 4 轮 +0/+0）
  let patchMesh = null;
  let patchGeo = null;
  let patchMat = null;
  const appliedCraters = [];
  let lastCraterResult = null;

  function mountPatchIfNeeded() {
    if (patchMesh || disposed || !THREE || !scene || typeof THREE.PlaneGeometry !== 'function') return;
    patchGeo = new THREE.PlaneGeometry(PATCH_WIDTH, PATCH_DEPTH, PATCH_SEG_X, PATCH_SEG_Z);
    patchGeo.rotateX(-Math.PI * 0.5);
    const pos = patchGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 1) {
      const lz = pos.getZ(i);
      const baseY = computeBankBaseY(lz);
      pos.setY(i, baseY);
      // 浅滩河槽偏湿润暗淤泥，北岸碎石滩偏灰褐干燥土
      const wet = lz < -1.0 ? 0.78 : 0.96;
      colors[i * 3] = 0.44 * wet;
      colors[i * 3 + 1] = 0.41 * wet;
      colors[i * 3 + 2] = 0.35 * wet;
    }
    patchGeo.computeVertexNormals();
    patchGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    patchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    patchMesh = new THREE.Mesh(patchGeo, patchMat);
    patchMesh.name = 'FtBaiheDeformableCraterPatch';
    patchMesh.position.set(
      BAIHE_TERRAIN_PATCH_CENTER[0] + originShiftX,
      originShiftY,
      BAIHE_TERRAIN_PATCH_CENTER[2] + originShiftZ
    );
    patchMesh.receiveShadow = true;
    patchMesh.renderOrder = 2;
    scene.add(patchMesh);
    for (let i = 0; i < appliedCraters.length; i += 1) {
      deformPatchVertices(appliedCraters[i]);
    }
  }

  function disposePatch() {
    if (patchMesh && scene && typeof scene.remove === 'function') scene.remove(patchMesh);
    patchGeo?.dispose?.();
    patchMat?.dispose?.();
    patchMesh = null;
    patchGeo = null;
    patchMat = null;
  }

  function deformPatchVertices({ localX, localZ, radiusMeters, depthMeters }) {
    if (!patchGeo?.attributes?.position) return 0;
    const pos = patchGeo.attributes.position;
    const col = patchGeo.attributes.color;
    const outerR = radiusMeters * 1.5;
    let updated = 0;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const dist = Math.hypot(vx - localX, vz - localZ);
      if (dist > outerR) continue;
      const baseY = computeBankBaseY(vz);
      let nextY = pos.getY(i);
      let scorch = 0;
      if (dist <= radiusMeters) {
        const t = 1 - dist / Math.max(0.01, radiusMeters);
        const minFloorY = baseY > 0.09 ? 0.075 : 0.002;
        const bowlDrop = Math.min(depthMeters, Math.max(0.06, baseY - minFloorY)) * (t * t * (3 - 2 * t));
        nextY = Math.max(minFloorY, Math.min(nextY, baseY - bowlDrop));
        scorch = Math.min(1, 0.62 + t * 0.38);
      } else {
        const rimT = 1 - (dist - radiusMeters) / Math.max(0.01, outerR - radiusMeters);
        const rimLift = 0.24 * Math.sin(rimT * Math.PI);
        nextY = Math.max(nextY, baseY + rimLift);
        scorch = rimT * 0.42;
      }
      pos.setY(i, nextY);
      if (col && scorch > 0) {
        const keep = Math.max(0.1, 1 - scorch * 0.88);
        col.setXYZ(i, col.getX(i) * keep, col.getY(i) * keep * 0.94, col.getZ(i) * keep * 0.88);
      }
      updated += 1;
    }
    if (updated > 0) {
      pos.needsUpdate = true;
      if (col) col.needsUpdate = true;
      patchGeo.computeVertexNormals();
    }
    return updated;
  }

  function setBaiheActive(active) {
    if (disposed) return false;
    const next = Boolean(active);
    if (adapter.getDiagnostics().waterEnabled !== next) {
      adapter.setWaterEnabled(next);
      if (next && adapter.waterMesh?.position) {
        const cfg = adapter.getDiagnostics().waterConfig;
        adapter.waterMesh.position.set(
          cfg.centerX + originShiftX,
          cfg.waterY + originShiftY,
          cfg.centerZ + originShiftZ
        );
        adapter.waterMesh.renderOrder = 6;
      }
    }
    if (next) mountPatchIfNeeded();
    else disposePatch();
    return next;
  }

  function stampCrater(renderOrWorldX, renderOrWorldZ, radiusMeters = 2.8, depthMeters = 0.38) {
    if (disposed) return { applied: false, updatedVertices: 0 };
    // 兼容传入渲染空间坐标或逻辑坐标：统一换算至白河局部补丁坐标系
    const patchRenderX = BAIHE_TERRAIN_PATCH_CENTER[0] + originShiftX;
    const patchRenderZ = BAIHE_TERRAIN_PATCH_CENTER[2] + originShiftZ;
    let localX = renderOrWorldX - patchRenderX;
    let localZ = renderOrWorldZ - patchRenderZ;
    if (Math.abs(localX) > PATCH_WIDTH * 0.6 || Math.abs(localZ) > PATCH_DEPTH * 0.6) {
      localX = renderOrWorldX - BAIHE_TERRAIN_PATCH_CENTER[0];
      localZ = renderOrWorldZ - BAIHE_TERRAIN_PATCH_CENTER[2];
    }
    const radius = Math.max(0.5, Number(radiusMeters) || 2.8);
    const depth = Math.max(0.15, Math.abs(Number(depthMeters) || 0.38));

    // 1) 同源驱动 FTEngine DeformableHeightField 24B DeformStamp（精确映射到 terrainData 中心坐标系）
    const hfOrigin =
      typeof adapter.terrainData?.getOrigin === 'function'
        ? adapter.terrainData.getOrigin()
        : { x: 0, z: 0 };
    const hfCenterX = hfOrigin.x + (Number(adapter.terrainData?.worldWidthMeters) || 96) * 0.5;
    const hfCenterZ = hfOrigin.z + (Number(adapter.terrainData?.worldDepthMeters) || 96) * 0.5;
    const hfRes = adapter.heightField.applyDeformStamp({
      x: hfCenterX + localX,
      z: hfCenterZ + localZ,
      radius: Math.max(radius, 3.2),
      depth,
      rimHeight: 0.14,
    });
    // 2) 同步压印白河可见局部地形网格顶点 + 焦黑顶点色
    const craterSpec = { localX, localZ, radiusMeters: radius, depthMeters: depth };
    appliedCraters.push(craterSpec);
    const meshVerts = deformPatchVertices(craterSpec);
    const updatedVertices = Math.max(meshVerts, Number(hfRes?.affectedCells) || 0);
    lastCraterResult = {
      applied: Boolean(hfRes?.applied || meshVerts > 0),
      affectedCells: Number(hfRes?.affectedCells) || 0,
      updatedVertices,
      localX,
      localZ,
      radiusMeters: radius,
      depthMeters: depth,
    };
    return lastCraterResult;
  }

  function applyOriginShift(dx, dy, dz) {
    if (disposed) return;
    originShiftX += dx;
    originShiftY += dy;
    originShiftZ += dz;
    adapter.applyOriginShift(dx, dy, dz);
    if (patchMesh?.position) {
      patchMesh.position.x += dx;
      patchMesh.position.y += dy;
      patchMesh.position.z += dz;
    }
  }

  function dispose() {
    if (disposed) return;
    disposePatch();
    adapter.dispose();
    appliedCraters.length = 0;
    disposed = true;
  }

  return {
    adapter,
    get patchMesh() { return patchMesh; },
    setBaiheActive,
    stampCrater,
    applyOriginShift,
    onContextRestored: () => adapter.onContextRestored(),
    getDiagnostics: () => ({
      ...adapter.getDiagnostics(),
      hasBaiheCraterPatch: Boolean(patchMesh),
      appliedCraterCount: appliedCraters.length,
      lastCraterResult,
    }),
    dispose,
  };
}
