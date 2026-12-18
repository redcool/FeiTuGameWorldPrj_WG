// ExteriorWorldPoiBuilder.js — 村外 4 区块（1,0 公路 / 2,0 青岩西 / 2,1 白河断桥 / -1,0 西郊废铁沟）
// 三层低成本 POI 去单一化构建器（全量按材质分桶 InstancedMesh 合批 + 零显存泄漏卸载）。
//   - L1 远景天际线锚点：折断高压电塔群、青岩残楼骨架、白河斜塌高架主梁、东北天际烟柱与高空巡航机微光
//   - L2 中距玩法点：可攀爬废墟变电站/集装箱观测台（复用 FTEngine LadderAnchor + 望远镜先制侦察）
//   - L3 微距战术道具：可点爆红色警示油桶（受击引爆清怪）

import * as THREE from 'three';
import { EXTERIOR_WORLD_POIS } from '../sim/SteelboneVillageBlueprint.js';
import { groundObjectToFloorY } from '@ft/engine/animation/character-controller/index.js';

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

  // SP-14：青岩六层残楼骨架（L1）—— 补齐转角承重柱、逐层窗洞深色内凹与残缺楼板挑檐，告别光秃纯灰长方体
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
    // 四角外凸结构柱 + 逐层水平挑檐楼板线 + 暗色破碎窗框带（全量合批零新增 DC）
    for (const sx of [-t.width * 0.5, t.width * 0.5]) {
      for (const sz of [-t.depth * 0.5, t.depth * 0.5]) {
        queueBox('darkSteel', sharedMaterials.darkSteel, {
          x: t.x + sx,
          y: t.height * 0.5,
          z: t.z + sz,
          sx: 0.72,
          sy: t.height + 0.4,
          sz: 0.72,
        });
      }
    }
    for (let floorIdx = 1; floorIdx <= 5; floorIdx += 1) {
      const fy = floorIdx * 3.1;
      // 层间混凝土挑檐腰线
      queueBox('rustMetal', sharedMaterials.rustMetal, {
        x: t.x,
        y: fy,
        z: t.z,
        sx: t.width + 0.42,
        sy: 0.28,
        sz: t.depth + 0.42,
      });
      // 西/南立面深色破窗框（面向废墟公路方向最醒目）
      for (let wIdx = -1; wIdx <= 1; wIdx += 1) {
        queueBox('darkSteel', sharedMaterials.darkSteel, {
          x: t.x - t.width * 0.5 - 0.08,
          y: fy - 1.45,
          z: t.z + wIdx * 2.8,
          sx: 0.14,
          sy: 1.55,
          sz: 1.45,
        });
        queueBox('darkSteel', sharedMaterials.darkSteel, {
          x: t.x + wIdx * 3.2,
          y: fy - 1.45,
          z: t.z - t.depth * 0.5 - 0.08,
          sx: 1.65,
          sy: 1.55,
          sz: 0.14,
        });
      }
    }
    // 顶部残缺斜塌楼板剪影与外露钢筋
    queueBox('darkSteel', sharedMaterials.darkSteel, {
      x: t.x - t.width * 0.25,
      y: t.height + 1.4,
      z: t.z,
      sx: t.width * 0.45,
      sy: 2.8,
      sz: t.depth * 0.5,
      rz: 0.14,
    });
    queueBox('rustMetal', sharedMaterials.rustMetal, {
      x: t.x + t.width * 0.24,
      y: t.height + 1.2,
      z: t.z - 1.5,
      sx: 0.18,
      sy: 2.6,
      sz: 0.18,
      rz: -0.22,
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

  // 东北天际烟柱、高空银灰巡航机微光点与东废墟张远一行三人剪影（仅在 1,0 区块远景挂载，供 B05 5× 望远镜观测 SP-10）
  let travelerPartyGroup = null;
  const travelerFigures = [];
  if (chunkKey === '1,0') {
    const smokeCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.8, 5.2, 34, 8)), smokeMat);
    smokeCol.position.set(148, 17, -110);
    chunkGroup.add(smokeCol);

    const reconGlint = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(1.1, 0)), glintMat);
    reconGlint.position.set(148, 34, -110);
    chunkGroup.add(reconGlint);

    // v0.2.2.0 热修（SP-21）：北移至区块 1,0 局部 (68, 0, 38)（世界 168, 0, 38）—— 确保 B05 哨台全平台 z∈[25.5,29.5] 5.0× 望远镜均彻底避开东门立柱，完整看清 3 名废土旅行者
    travelerPartyGroup = new THREE.Group();
    travelerPartyGroup.name = 'zhangyuan_distant_party';
    travelerPartyGroup.position.set(68, 0, 38);

    // SP-14：废墟公路两侧补齐分段混凝土路缘石、碎石墩与荒野枯草过渡（全量入桶合批，零新增 DC）
    for (let cx = 8; cx <= 92; cx += 12) {
      queueBox('concrete', sharedMaterials.concrete, {
        x: cx,
        y: 0.14,
        z: 41.6,
        sx: 5.2,
        sy: 0.26,
        sz: 0.42,
        ry: ((cx % 24) === 8 ? 0.04 : -0.05),
      });
      queueBox('concrete', sharedMaterials.concrete, {
        x: cx + 4,
        y: 0.14,
        z: 58.4,
        sx: 4.8,
        sy: 0.26,
        sz: 0.42,
        ry: ((cx % 24) === 8 ? -0.05 : 0.04),
      });
      queueBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: cx + 2,
        y: 0.2,
        z: 39.2,
        sx: 0.85,
        sy: 0.4,
        sz: 0.65,
        ry: cx * 0.3,
      });
      queueBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: cx - 1,
        y: 0.2,
        z: 60.8,
        sx: 0.9,
        sy: 0.42,
        sz: 0.7,
        ry: cx * 0.5,
      });
    }

    const silhouetteCoatMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b342d, roughness: 0.9, metalness: 0.05 })
    );
    const silhouetteScarfMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9c4b34, roughness: 0.85, metalness: 0.04 })
    );
    const silhouetteSwaddleMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.88, metalness: 0.02 })
    );

    // ART-GW-PROD-001 §1.1：升级 91m 处张远三人剪影为分段低模人形（双腿+收腰躯干+双臂+球头+帆布大包裹/婴儿襁褓），彻底告别方块盒
    const headGeo = trackGeo(new THREE.SphereGeometry(0.145, 8, 6));
    const limbGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.065, 0.76, 6));
    const torsoGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.19, 0.68, 7));
    const packGeo = trackGeo(new THREE.SphereGeometry(0.24, 8, 6));
    const memberSpecs = [
      { id: 'zhangyuan', dx: -1.1, dz: -0.2, height: 1.84, phase: 0.0, coat: silhouetteScarfMat, hasBaby: false, hasPack: false },
      { id: 'companion', dx: 0.7, dz: -1.3, height: 1.76, phase: 2.1, coat: silhouetteCoatMat, hasBaby: false, hasPack: true },
      { id: 'woman_baby', dx: 0.9, dz: 1.2, height: 1.66, phase: 4.2, coat: silhouetteCoatMat, hasBaby: true, hasPack: false },
    ];
    for (const member of memberSpecs) {
      const fig = new THREE.Group();
      fig.position.set(member.dx, 0, member.dz);
      fig.rotation.y = -Math.PI * 0.5;
      const scaleH = member.height / 1.75;

      const leftLeg = new THREE.Mesh(limbGeo, sharedMaterials.darkSteel);
      leftLeg.position.set(-0.11, 0.4 * scaleH, 0);
      leftLeg.scale.set(1, scaleH, 1);
      const rightLeg = new THREE.Mesh(limbGeo, sharedMaterials.darkSteel);
      rightLeg.position.set(0.11, 0.4 * scaleH, 0);
      rightLeg.scale.set(1, scaleH, 1);
      const torso = new THREE.Mesh(torsoGeo, member.coat);
      torso.position.y = 1.12 * scaleH;
      torso.scale.set(1, scaleH, 0.78);
      const leftArm = new THREE.Mesh(limbGeo, member.coat);
      leftArm.position.set(-0.27, 1.1 * scaleH, 0.05);
      leftArm.rotation.z = 0.16;
      leftArm.scale.set(0.76, 0.78 * scaleH, 0.76);
      const rightArm = new THREE.Mesh(limbGeo, member.coat);
      rightArm.position.set(0.27, 1.1 * scaleH, 0.05);
      rightArm.rotation.z = -0.16;
      rightArm.scale.set(0.76, 0.78 * scaleH, 0.76);
      const head = new THREE.Mesh(headGeo, sharedMaterials.skinTone);
      head.position.y = 1.62 * scaleH;
      fig.add(leftLeg, rightLeg, torso, leftArm, rightArm, head);

      if (member.hasPack) {
        const pack = new THREE.Mesh(packGeo, silhouetteSwaddleMat);
        pack.position.set(0, 1.16 * scaleH, -0.26);
        pack.scale.set(1.15, 1.35, 0.9);
        fig.add(pack);
      }
      if (member.hasBaby) {
        const baby = new THREE.Mesh(packGeo, silhouetteSwaddleMat);
        baby.position.set(0, 1.1 * scaleH, 0.24);
        baby.scale.set(0.85, 0.55, 0.55);
        fig.add(baby);
      }
      travelerPartyGroup.add(fig);
      travelerFigures.push({ group: fig, baseX: member.dx, baseZ: member.dz, phase: member.phase });
    }
    chunkGroup.add(travelerPartyGroup);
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
    instanced.computeBoundingBox?.();
    instanced.computeBoundingSphere?.();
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

  function syncTravelerParty(elapsedSeconds, worldSave, options = {}) {
    if (!travelerPartyGroup) return;
    const arrived = Boolean(worldSave?.flags?.FLAG_ZHANGYUAN_ARRIVED);
    const opticsActive = Boolean(options.opticsActive);
    const isSoulsMvpMode = Boolean(options.isSoulsMvpMode);
    const lp = options.playerLogicalPos || null;
    const nearEastRuins = lp ? Math.hypot((lp.x || 0) - 168, (lp.z || 0) - 38) <= 55 : false;
    // v0.4.0.0（60 FPS DC 瘦身）：远景张远三人剪影在常规村内近景隐藏（省 23 DC），仅开望远镜或接近废墟公路时显示
    const shouldShow = !arrived && !isSoulsMvpMode && (opticsActive || nearEastRuins);
    travelerPartyGroup.visible = shouldShow;
    if (shouldShow) {
      for (const fig of travelerFigures) {
        const stride = Math.sin(elapsedSeconds * 3.2 + fig.phase);
        fig.group.position.y = Math.abs(stride) * 0.08;
        fig.group.rotation.z = stride * 0.07;
      }
    }
  }

  function dispose() {
    for (const g of disposableGeometries) g.dispose();
    for (const m of disposableMaterials) m.dispose();
    disposableGeometries.length = 0;
    disposableMaterials.length = 0;
    barrelVisuals.clear();
    travelerFigures.length = 0;
  }

  return {
    chunkKey,
    barrelVisuals,
    travelerPartyGroup,
    syncBarrels,
    syncTravelerParty,
    dispose,
  };
}
