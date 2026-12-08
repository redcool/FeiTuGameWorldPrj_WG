// ExteriorWorldPoiBuilder.js — 村外 4 区块（1,0 公路 / 2,0 青岩西 / 2,1 白河断桥 / -1,0 西郊废铁沟）
// 三层低成本 POI 去单一化构建器（全量按材质分桶 InstancedMesh 合批 + 零显存泄漏卸载）。
//   - L1 远景天际线锚点：折断高压电塔群、青岩残楼骨架、白河斜塌高架主梁、东北天际烟柱与高空巡航机微光
//   - L2 中距玩法点：可攀爬废墟变电站/集装箱观测台（复用 FTEngine LadderAnchor + 望远镜先制侦察）
//   - L3 微距战术道具：可点爆红色警示油桶（受击引爆清怪）

import * as THREE from 'three';
import { EXTERIOR_WORLD_POIS } from '../sim/SteelboneVillageBlueprint.js';
import { groundObjectToFloorY } from '../../vendor/FTEngine/character-controller/index.js';

/**
 * 为指定村外区块构建 L1/L2/L3 场景丰度几何体并返回可卸载与更新句柄。
 */
export function buildExteriorChunkPois({
  chunkKey,
  chunkGroup,
  sharedMaterials,
  sharedChunkGeometries,
  sharedVillageAssets,
}) {
  const poiSpec = EXTERIOR_WORLD_POIS[chunkKey];
  if (!poiSpec) {
    return null;
  }

  const disposableGeometries = [];
  const disposableMaterials = [];
  const trackGeo = (geo) => {
    disposableGeometries.push(geo);
    return geo;
  };
  const trackMat = (mat) => {
    disposableMaterials.push(mat);
    return mat;
  };

  const unitBox = sharedChunkGeometries.unitBox;
  const barrelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb8362a,
      emissive: 0x45110c,
      emissiveIntensity: 0.35,
      roughness: 0.52,
      metalness: 0.35,
    })
  );
  const smokeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x5c6268,
      transparent: true,
      opacity: 0.36,
    })
  );
  const glintMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
    })
  );

  /** @type {Map<string, { material: THREE.Material, items: Array<object> }>} */
  const batches = new Map();
  function queueBox(key, material, transform) {
    let bucket = batches.get(key);
    if (!bucket) {
      bucket = { material, items: [] };
      batches.set(key, bucket);
    }
    bucket.items.push(transform);
  }

  // 1) L1 远景天际线锚点：折断高压电塔群（倾斜主桁架 + 双横臂，兼顾远眺辨识度与极低面数）
  if (Array.isArray(poiSpec.l1Pylons)) {
    for (const pylon of poiSpec.l1Pylons) {
      const h = pylon.height || 17.5;
      // 底座柱
      queueBox('darkSteel', sharedMaterials.darkSteel, {
        x: pylon.x,
        y: h * 0.25,
        z: pylon.z,
        sx: 2.2,
        sy: h * 0.5,
        sz: 2.2,
      });
      // 折断倾斜上塔身
      queueBox('darkSteel', sharedMaterials.darkSteel, {
        x: pylon.x + Math.sin(pylon.tiltZ || 0.2) * h * 0.28,
        y: h * 0.72,
        z: pylon.z,
        sx: 1.2,
        sy: h * 0.52,
        sz: 1.2,
        rz: pylon.tiltZ || 0.2,
      });
      // 顶部残缺横臂
      queueBox('rustMetal', sharedMaterials.rustMetal, {
        x: pylon.x + Math.sin(pylon.tiltZ || 0.2) * h * 0.45,
        y: h * 0.88,
        z: pylon.z,
        sx: 6.4,
        sy: 0.45,
        sz: 0.45,
        rz: pylon.tiltZ || 0.2,
      });
    }
  }

  // 青岩六层残楼骨架（L1）
  if (poiSpec.l1RuinTower) {
    const t = poiSpec.l1RuinTower;
    queueBox('concrete', sharedMaterials.concrete, {
      x: t.x,
      y: t.height * 0.5,
      z: t.z,
      sx: t.width,
      sy: t.height,
      sz: t.depth,
    });
    // 顶部残缺楼板剪影
    queueBox('darkSteel', sharedMaterials.darkSteel, {
      x: t.x - t.width * 0.25,
      y: t.height + 1.4,
      z: t.z,
      sx: t.width * 0.45,
      sy: 2.8,
      sz: t.depth * 0.5,
      rz: 0.14,
    });
  }

  // 白河斜塌高架主梁（L1）
  if (poiSpec.l1CollapsedViaduct) {
    const v = poiSpec.l1CollapsedViaduct;
    queueBox('concrete', sharedMaterials.concrete, {
      x: v.x,
      y: v.height * 0.48,
      z: v.z,
      sx: v.width,
      sy: 2.4,
      sz: 12,
      rx: v.tiltX || -0.26,
    });
    queueBox('concrete', sharedMaterials.concrete, {
      x: v.x - 8,
      y: v.height * 0.35,
      z: v.z + 2,
      sx: 2.4,
      sy: v.height * 0.7,
      sz: 2.4,
    });
    queueBox('concrete', sharedMaterials.concrete, {
      x: v.x + 8,
      y: v.height * 0.35,
      z: v.z + 2,
      sx: 2.4,
      sy: v.height * 0.7,
      sz: 2.4,
    });
  }

  // 东北天际烟柱与高空银灰巡航机微光点（仅在 1,0 区块远景挂载，供 B05 望远镜观测）
  if (chunkKey === '1,0') {
    const smokeCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.8, 5.2, 34, 8)), smokeMat);
    smokeCol.position.set(148, 17, -110);
    chunkGroup.add(smokeCol);

    const reconGlint = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(1.1, 0)), glintMat);
    reconGlint.position.set(148, 34, -110);
    chunkGroup.add(reconGlint);
  }

  // 2) L2 可攀爬变电站 / 集装箱观测台（复用 FTEngine LadderAnchor）
  if (poiSpec.l2ClimbableSubstation) {
    const pb = poiSpec.l2ClimbableSubstation.platformBox;
    const pw = pb.maxX - pb.minX;
    const pd = pb.maxZ - pb.minZ;
    const ph = pb.floorY;
    queueBox('concrete', sharedMaterials.concrete, {
      x: (pb.minX + pb.maxX) * 0.5,
      y: ph * 0.5,
      z: (pb.minZ + pb.maxZ) * 0.5,
      sx: pw,
      sy: ph,
      sz: pd,
    });
    // 顶部围栏边沿
    queueBox('rustMetal', sharedMaterials.rustMetal, {
      x: (pb.minX + pb.maxX) * 0.5,
      y: ph + 0.45,
      z: pb.maxZ - 0.1,
      sx: pw,
      sy: 0.9,
      sz: 0.16,
    });
    // 垂直锈蚀铁梯（双立柱 + 9 级踏步合批入 rustMetal）
    const lad = poiSpec.l2ClimbableSubstation.ladder;
    if (lad) {
      const lx = lad.basePos.x;
      const lz = lad.basePos.z;
      const lh = lad.topPos.y - lad.basePos.y;
      queueBox('rustMetal', sharedMaterials.rustMetal, {
        x: lx,
        y: lh * 0.5,
        z: lz - 0.34,
        sx: 0.08,
        sy: lh,
        sz: 0.08,
      });
      queueBox('rustMetal', sharedMaterials.rustMetal, {
        x: lx,
        y: lh * 0.5,
        z: lz + 0.34,
        sx: 0.08,
        sy: lh,
        sz: 0.08,
      });
      for (let rung = 1; rung <= 9; rung += 1) {
        queueBox('rustMetal', sharedMaterials.rustMetal, {
          x: lx,
          y: (rung / 10) * lh,
          z: lz,
          sx: 0.06,
          sy: 0.06,
          sz: 0.72,
        });
      }
    }
  }

  // 3) 提交本区块全部 L1/L2 InstancedMesh（关闭远景投阴影以死守 DrawCall <= 160 / <= 120）
  const dummy = new THREE.Object3D();
  for (const bucket of batches.values()) {
    if (bucket.items.length === 0) continue;
    const instanced = new THREE.InstancedMesh(unitBox, bucket.material, bucket.items.length);
    instanced.castShadow = false;
    instanced.receiveShadow = true;
    bucket.items.forEach((item, idx) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(item.rx || 0, item.ry || 0, item.rz || 0);
      dummy.scale.set(item.sx, item.sy, item.sz);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    chunkGroup.add(instanced);
  }

  // 4) L3 可点爆红色警示油桶（单件轻量可视，爆炸后隐藏）
  const barrelVisuals = new Map();
  const barrelGeo = trackGeo(new THREE.CylinderGeometry(0.34, 0.36, 1.02, 8));
  if (Array.isArray(poiSpec.l3ExplosiveBarrels)) {
    for (const bSpec of poiSpec.l3ExplosiveBarrels) {
      const root = new THREE.Group();
      // 略抬 0.015m 与贴齐 y=0.01 的公路/断桥顶面齐平，根治 QA S-02 爆桶半埋成井盖缺陷
      root.position.set(bSpec.localX, 0.015, bSpec.localZ);
      const syntyBarrel = sharedVillageAssets?.cloneSyntyProp('propBarrelWarning', { scale: 1.0 });
      if (syntyBarrel) {
        // SM_Prop_Barrel_Warning_01 原点位于桶身中部，调用 groundObjectToFloorY 严格将桶底贴齐地表，根治半埋成井盖（QA S-02）
        groundObjectToFloorY(syntyBarrel, 0, { threeNamespace: THREE });
        root.add(syntyBarrel);
      } else {
        const cyl = new THREE.Mesh(barrelGeo, barrelMat);
        cyl.position.y = 0.51;
        root.add(cyl);
      }
      chunkGroup.add(root);
      barrelVisuals.set(bSpec.barrelId, root);
    }
  }

  function syncBarrels(activeExplosiveBarrels) {
    for (const [barrelId, root] of barrelVisuals.entries()) {
      const runtime = activeExplosiveBarrels.get(barrelId);
      root.visible = Boolean(runtime && !runtime.exploded);
    }
  }

  function dispose() {
    for (const g of disposableGeometries) g.dispose();
    for (const m of disposableMaterials) m.dispose();
    disposableGeometries.length = 0;
    disposableMaterials.length = 0;
    barrelVisuals.clear();
  }

  return {
    chunkKey,
    barrelVisuals,
    syncBarrels,
    dispose,
  };
}
