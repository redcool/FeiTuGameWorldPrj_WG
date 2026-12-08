// SteelboneVillageBuilder.js — 钢骨村（区块 0,0）5 栋可进建筑、15 处交互容器、广场篝火与 17 座石坟 3D 场景构建器。
// 同时支持：
//   - SharedAssets 零拷贝真实资产（3 件 Forma 水密标志件 + Synty 室内家具/道具）
//   - --no-commercial 100% 程序化废土低模自动回退（严格对齐 ArtDirector 低饱和色板，0 粉红贴图、0 报错）
// 性能优化（v0.1.2.1）：
//   - 全村静态围墙、门洞过梁、室内地坪、村道、障碍、底座与 17 座石坟统一按材质合批为 InstancedMesh，
//     在主通道与太阳阴影通道双向大幅压低 DrawCalls 与 WebGL Geometry 计数，并确保卸载零显存泄漏。

import * as THREE from 'three';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_CONTAINERS,
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_EAST_GATE_WINGS,
  STEELBONE_GRAVE_POSITIONS,
  STEELBONE_LADDERS,
  STEELBONE_PROLOGUE_NPCS,
} from '../sim/SteelboneVillageBlueprint.js';
import { CONTAINER_STATES, LOOT_RARITY_META } from '../sim/DeterministicLootSystem.js';
import { groundObjectToFloorY } from '../../vendor/FTEngine/character-controller/index.js';

const DEG_TO_RAD = Math.PI / 180;

/**
 * 构建钢骨村 0,0 区块的完整 3D 建筑、门扇、容器与地标视觉，并返回每帧更新与卸载销毁句柄。
 */
export function buildSteelboneVillageVisuals({
  chunkGroup,
  sharedMaterials,
  sharedVillageAssets,
}) {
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

  // 全村静态长方体共享单份单位立方体几何体，配合按材质分桶 InstancedMesh 彻底压低 DrawCalls 与几何体占用
  const unitBoxGeometry = trackGeo(new THREE.BoxGeometry(1, 1, 1));

  // 符合 ArtDirector 低饱和规范的钢骨村本地材质集（提亮室内地坪与混凝土漫反射，避免室内发暗）
  const villageMats = {
    bunkerConcrete: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x9b9a92, roughness: 0.86, metalness: 0.05 })
    ),
    clinicWall: trackMat(
      new THREE.MeshStandardMaterial({ color: 0xa6a298, roughness: 0.86, metalness: 0.04 })
    ),
    workshopMetal: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x626970, roughness: 0.72, metalness: 0.34 })
    ),
    watchtowerSteel: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x525a62, roughness: 0.66, metalness: 0.38 })
    ),
    agedWood: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8a7154, roughness: 0.88, metalness: 0.05 })
    ),
    interiorFloor: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7d7971, roughness: 0.9, metalness: 0.04 })
    ),
    npcContactShadow: trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0b0d0f,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    ),
    plazaDirt: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7c766b, roughness: 0.95, metalness: 0.02 })
    ),
    roofCorrugated: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b4642, roughness: 0.78, metalness: 0.34 })
    ),
    graveStone: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7a7974, roughness: 0.92, metalness: 0.04 })
    ),
    amberPlate: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8a24a,
        emissive: 0x7c5318,
        emissiveIntensity: 0.45,
        roughness: 0.48,
        metalness: 0.25,
      })
    ),
    clinicCross: trackMat(
      new THREE.MeshStandardMaterial({ color: 0xa83832, roughness: 0.75, metalness: 0.06 })
    ),
    bonfireEmber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe8964a,
        emissive: 0xd46a22,
        emissiveIntensity: 1.4,
        roughness: 0.4,
      })
    ),
    terminalScreen: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4fb8d8,
        emissive: 0x267a96,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    ),
  };

  /** @type {Map<string, { material: THREE.Material, castShadow: boolean, receiveShadow: boolean, items: Array<object> }>} */
  const staticBoxBatches = new Map();

  function queueStaticBox(batchKey, material, transform, { castShadow = true, receiveShadow = true } = {}) {
    let bucket = staticBoxBatches.get(batchKey);
    if (!bucket) {
      bucket = { material, castShadow, receiveShadow, items: [] };
      staticBoxBatches.set(batchKey, bucket);
    }
    bucket.items.push(transform);
  }

  /** @type {Map<string, object>} */
  const buildingVisuals = new Map();
  /** @type {Map<string, object>} */
  const doorVisuals = new Map();
  /** @type {Map<string, object>} */
  const containerVisuals = new Map();

  // 1) 村中土路与出生广场铺装（土路合批进 plazaDirt InstancedMesh）
  const plazaPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(9.5, 10.2, 0.05, 20)),
    villageMats.plazaDirt
  );
  plazaPad.position.set(50, 0.025, 50);
  plazaPad.receiveShadow = true;
  chunkGroup.add(plazaPad);

  const roadStripSpecs = [
    [50, 56, 4.4, 12], // 广场北向直通 B01
    [39, 51, 12, 4.0], // 广场西向通 B02
    [61, 52, 12, 4.0], // 广场东向通 B03
    [42, 40, 4.2, 16], // 西南斜通 B04
    [62, 38, 4.2, 20], // 东南通 B05
  ];
  for (const [rx, rz, rw, rd] of roadStripSpecs) {
    queueStaticBox(
      'plazaDirt',
      villageMats.plazaDirt,
      { x: rx, y: 0.02, z: rz, sx: rw, sy: 0.04, sz: rd },
      { castShadow: false, receiveShadow: true }
    );
  }

  // 2) 出生广场篝火（偏置至 46.8, 52.8 避开 50,50 出生点）+ 落地钢杆 719 深红窄旗（53.8, 54.0）
  const bonfireGroup = new THREE.Group();
  bonfireGroup.position.set(46.8, 0, 52.8);
  const firePitProp = sharedVillageAssets?.cloneSyntyProp('propFirePit', { scale: 1.1 });
  if (firePitProp) {
    bonfireGroup.add(firePitProp);
  } else {
    const stoneRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.95, 1.15, 0.28, 10)),
      villageMats.graveStone
    );
    stoneRing.position.y = 0.14;
    stoneRing.castShadow = true;
    bonfireGroup.add(stoneRing);
  }
  const emberCore = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.42, 0.72, 6)),
    villageMats.bonfireEmber
  );
  emberCore.position.y = 0.42;
  bonfireGroup.add(emberCore);
  const bonfireLight = new THREE.PointLight(0xe8964a, 2.2, 14, 1.6);
  bonfireLight.position.set(0, 1.35, 0);
  bonfireGroup.add(bonfireLight);
  chunkGroup.add(bonfireGroup);

  // 广场褪色警戒布条与铁皮风标（正典口径：序章撤去过早 719 红旗，沿用重钢落地底座 + 4.4m 落地旗杆杜绝悬空）
  const flagX = 53.8;
  const flagZ = 54.0;
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
    x: flagX,
    y: 0.12,
    z: flagZ,
    sx: 0.44,
    sy: 0.24,
    sz: 0.44,
  });
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
    x: flagX,
    y: 4.24,
    z: flagZ + 0.32,
    sx: 0.06,
    sy: 0.06,
    sz: 0.68,
  });
  const flagpoleMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.08, 4.4, 8)),
    sharedMaterials.darkSteel
  );
  flagpoleMesh.position.set(flagX, 2.2, flagZ);
  flagpoleMesh.castShadow = true;
  flagpoleMesh.receiveShadow = true;
  chunkGroup.add(flagpoleMesh);

  queueStaticBox('agedWood', villageMats.agedWood, {
    x: flagX,
    y: 3.45,
    z: flagZ + 0.34,
    sx: 0.05,
    sy: 1.48,
    sz: 0.48,
  });
  queueStaticBox('workshopMetal', villageMats.workshopMetal, {
    x: flagX,
    y: 4.38,
    z: flagZ,
    sx: 0.72,
    sy: 0.16,
    sz: 0.06,
  });

  // B05 哨塔垂直锈蚀铁梯（双立柱 + 10 级踏步全量入桶合批至 rustMetal InstancedMesh，零额外 DrawCall）
  for (const ladderSpec of STEELBONE_LADDERS) {
    const lx = ladderSpec.basePos.x;
    const lz = ladderSpec.basePos.z;
    const lh = ladderSpec.topPos.y - ladderSpec.basePos.y;
    queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
      x: lx,
      y: lh * 0.5,
      z: lz - 0.36,
      sx: 0.08,
      sy: lh,
      sz: 0.08,
    });
    queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
      x: lx,
      y: lh * 0.5,
      z: lz + 0.36,
      sx: 0.08,
      sy: lh,
      sz: 0.08,
    });
    for (let rung = 1; rung <= 10; rung += 1) {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: lx,
        y: (rung / 11) * lh,
        z: lz,
        sx: 0.06,
        sy: 0.06,
        sz: 0.74,
      });
    }
  }

  // 3) 5 栋可探索建筑（静态围墙、过梁、窗台与地坪全部合批至 InstancedMesh；门扇与可消隐屋顶保留独立节点）
  const wallBatchByBuilding = {
    B01: { key: 'bunkerConcrete', mat: villageMats.bunkerConcrete },
    B02: { key: 'workshopMetal', mat: villageMats.workshopMetal },
    B03: { key: 'bunkerConcrete', mat: villageMats.bunkerConcrete },
    B04: { key: 'clinicWall', mat: villageMats.clinicWall },
    B05: { key: 'watchtowerSteel', mat: villageMats.watchtowerSteel },
  };

  for (const spec of STEELBONE_BUILDINGS) {
    const buildingGroup = new THREE.Group();
    const wallBatch = wallBatchByBuilding[spec.buildingId] || {
      key: 'bunkerConcrete',
      mat: villageMats.bunkerConcrete,
    };
    const widthX = spec.outerBox.maxX - spec.outerBox.minX;
    const depthZ = spec.outerBox.maxZ - spec.outerBox.minZ;
    const heightY = spec.outerBox.maxY;
    const centerX = (spec.outerBox.minX + spec.outerBox.maxX) * 0.5;
    const centerZ = (spec.outerBox.minZ + spec.outerBox.maxZ) * 0.5;

    // 室内地坪合批
    queueStaticBox(
      'interiorFloor',
      villageMats.interiorFloor,
      { x: centerX, y: 0.04, z: centerZ, sx: widthX - 0.1, sy: 0.08, sz: depthZ - 0.1 },
      { castShadow: false, receiveShadow: true }
    );

    const isB05WithForma =
      spec.buildingId === 'B05' && Boolean(sharedVillageAssets?.formaScenes.has('formaWatchtower'));

    let formaWatchtowerUpperNodes = [];
    let roofGroup = null;

    if (isB05WithForma) {
      const watchtowerScene = sharedVillageAssets.cloneFormaScene('formaWatchtower');
      if (watchtowerScene) {
        watchtowerScene.position.set(spec.center.x, 0, spec.center.z);
        watchtowerScene.traverse((child) => {
          const name = String(child.name || '');
          if (
            name === 'tower_floor_2' ||
            name.startsWith('plate_') ||
            name === 'warning_beacon'
          ) {
            formaWatchtowerUpperNodes.push(child);
          }
        });
        buildingGroup.add(watchtowerScene);
      }
    } else {
      // 逐段入桶精准围墙（门洞/破窗自动留空，视觉与 AABB 100% 对齐）
      for (const seg of spec.wallSegments) {
        const segW = Math.max(0.05, seg.maxX - seg.minX);
        const segH = Math.max(0.1, seg.maxY - seg.minY);
        const segD = Math.max(0.05, seg.maxZ - seg.minZ);
        queueStaticBox(wallBatch.key, wallBatch.mat, {
          x: (seg.minX + seg.maxX) * 0.5,
          y: (seg.minY + seg.maxY) * 0.5,
          z: (seg.minZ + seg.maxZ) * 0.5,
          sx: segW,
          sy: segH,
          sz: segD,
        });
      }

      // 门洞过梁 & 破窗窗台入桶合批（厚度内收 0.02m 且顶面下移 0.02m，彻底消除墙柱/屋顶共面 Z-fighting 闪烁）
      for (const op of spec.openings) {
        const isNS = op.side === 'north' || op.side === 'south';
        const lintelHeight = Math.max(0.36, heightY - 2.85 - 0.02);
        const insetThickness = Math.max(0.12, spec.wallThickness - 0.02);
        const lintelW = isNS ? Math.max(0.2, op.width - 0.02) : insetThickness;
        const lintelD = isNS ? insetThickness : Math.max(0.2, op.width - 0.02);
        const lintelX =
          op.side === 'west'
            ? spec.outerBox.minX + spec.wallThickness * 0.5
            : op.side === 'east'
              ? spec.outerBox.maxX - spec.wallThickness * 0.5
              : op.center;
        const lintelZ =
          op.side === 'south'
            ? spec.outerBox.minZ + spec.wallThickness * 0.5
            : op.side === 'north'
              ? spec.outerBox.maxZ - spec.wallThickness * 0.5
              : op.center;

        queueStaticBox(wallBatch.key, wallBatch.mat, {
          x: lintelX,
          y: heightY - 0.02 - lintelHeight * 0.5,
          z: lintelZ,
          sx: lintelW,
          sy: lintelHeight,
          sz: lintelD,
        });

        if (op.doorType === 'window_vault') {
          queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
            x: lintelX,
            y: 0.46,
            z: lintelZ,
            sx: lintelW,
            sy: 0.92,
            sz: lintelD,
          });
        }
      }

      // 屋顶/二层消隐组（B01 为永久覆土掩体直接合批进 bunkerGrass，B02~B05 保留独立可消隐 roofGroup）
      if (spec.buildingId === 'B01') {
        queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, {
          x: centerX,
          y: heightY + 0.19,
          z: centerZ,
          sx: widthX + 0.5,
          sy: 0.38,
          sz: depthZ + 0.5,
        });
      } else {
        roofGroup = new THREE.Group();
        if (spec.buildingId === 'B05' && spec.upperPlatform) {
          const deck = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
          deck.position.set(centerX, 3.38, centerZ);
          deck.scale.set(widthX + 0.4, 0.36, depthZ + 0.4);
          deck.castShadow = true;
          deck.receiveShadow = true;
          roofGroup.add(deck);

          // 3 段废车牌低护栏合批为单 DrawCall InstancedMesh（北缘、西斜坡口与北移 z=29.2 铁梯口开放）
          const railSpecs = [
            [centerX, 3.96, spec.outerBox.minZ, widthX, 0.72, 0.14],
            [spec.outerBox.maxX, 3.96, centerZ, 0.14, 0.72, depthZ],
            [spec.outerBox.minX, 3.96, 25.8, 0.14, 0.72, 4.2],
          ];
          const railInstanced = new THREE.InstancedMesh(
            unitBoxGeometry,
            sharedMaterials.rustMetal,
            railSpecs.length
          );
          railInstanced.castShadow = true;
          const railDummy = new THREE.Object3D();
          railSpecs.forEach(([px, py, pz, pw, ph, pd], idx) => {
            railDummy.position.set(px, py, pz);
            railDummy.rotation.set(0, 0, 0);
            railDummy.scale.set(pw, ph, pd);
            railDummy.updateMatrix();
            railInstanced.setMatrixAt(idx, railDummy.matrix);
          });
          railInstanced.instanceMatrix.needsUpdate = true;
          roofGroup.add(railInstanced);

          const beacon = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 8)),
            villageMats.amberPlate
          );
          beacon.position.set(spec.outerBox.maxX - 0.8, 4.85, spec.outerBox.maxZ - 0.8);
          roofGroup.add(beacon);

          // 西侧外置金属斜坡入桶合批
          const ramp = spec.upperPlatform.rampBox;
          const rampLen = Math.hypot(ramp.endX - ramp.startX, ramp.endY - ramp.startY);
          const rampSlopeAngle = Math.atan2(ramp.endY - ramp.startY, ramp.endX - ramp.startX);
          queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
            x: (ramp.startX + ramp.endX) * 0.5,
            y: (ramp.startY + ramp.endY) * 0.5 - 0.1,
            z: (ramp.minZ + ramp.maxZ) * 0.5,
            sx: rampLen,
            sy: 0.22,
            sz: ramp.maxZ - ramp.minZ,
            rz: rampSlopeAngle,
          });
        } else {
          const roofSlab = new THREE.Mesh(unitBoxGeometry, villageMats.roofCorrugated);
          roofSlab.position.set(centerX, heightY + 0.19, centerZ);
          roofSlab.scale.set(widthX + 0.5, 0.38, depthZ + 0.5);
          roofSlab.castShadow = true;
          roofSlab.receiveShadow = true;
          roofGroup.add(roofSlab);
        }
        buildingGroup.add(roofGroup);
      }
    }

    // 建筑标志性外部特征与室内暖/冷应急灯
    if (spec.buildingId === 'B01') {
      queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: spec.outerBox.minX - 1.5,
        y: 1.4,
        z: centerZ,
        sx: 3.2,
        sy: 3.2,
        sz: depthZ - 1,
        rz: 0.28,
      });
      queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: spec.outerBox.maxX + 1.5,
        y: 1.4,
        z: centerZ,
        sx: 3.2,
        sy: 3.2,
        sz: depthZ - 1,
        rz: -0.28,
      });

      const safeSign = sharedVillageAssets?.cloneSyntyProp('propSignSafeHouse', { scale: 1.0 });
      if (safeSign) {
        safeSign.position.set(53.4, 0, 59.5);
        buildingGroup.add(safeSign);
      }
    } else if (spec.buildingId === 'B02') {
      const repairsSign = sharedVillageAssets?.cloneSyntyProp('propSignRepairs', { scale: 0.9 });
      if (repairsSign) {
        repairsSign.position.set(33.2, 3.2, 52.0);
        repairsSign.rotation.y = Math.PI * 0.5;
        buildingGroup.add(repairsSign);
      }
    } else if (spec.buildingId === 'B04') {
      queueStaticBox(
        'clinicCross',
        villageMats.clinicCross,
        { x: 32, y: 3.25, z: spec.outerBox.maxZ + 0.08, sx: 1.1, sy: 0.32, sz: 0.12 },
        { castShadow: false, receiveShadow: false }
      );
      queueStaticBox(
        'clinicCross',
        villageMats.clinicCross,
        { x: 32, y: 3.25, z: spec.outerBox.maxZ + 0.08, sx: 0.32, sy: 1.1, sz: 0.12 },
        { castShadow: false, receiveShadow: false }
      );
    }

    // 统一遍历蓝图 spec.ambientLights 生成明亮柔和的室内顶灯，消除前厅/死角昏暗
    if (Array.isArray(spec.ambientLights)) {
      for (const lightSpec of spec.ambientLights) {
        const ptLight = new THREE.PointLight(
          lightSpec.colorHex ?? 0xf5d6a8,
          lightSpec.intensity ?? 1.8,
          lightSpec.distance ?? 13,
          1.4
        );
        ptLight.position.set(
          lightSpec.localPos.x,
          lightSpec.localPos.y,
          lightSpec.localPos.z
        );
        buildingGroup.add(ptLight);
      }
    }

    // 室内装饰与实心障碍物（每根承重柱严格保留 1 个干净无重叠的单体 Cube，底 >= 0.085m 且顶 <= heightY - 0.05m 彻底根治 Z-fighting 闪烁）
    for (const obs of spec.interiorObstacles) {
      const ow = Math.max(0.2, obs.maxX - obs.minX);
      const od = Math.max(0.2, obs.maxZ - obs.minZ);
      const baseY = Math.max(0.085, Number(obs.minY || 0));
      const maxAllowTopY = Math.max(baseY + 0.25, heightY - 0.05);
      const topY = Math.min(maxAllowTopY, Math.max(baseY + 0.25, Number(obs.maxY || 1.0)));
      const oh = Math.max(0.2, topY - baseY);
      const ox = (obs.minX + obs.maxX) * 0.5;
      const oy = (baseY + topY) * 0.5;
      const oz = (obs.minZ + obs.maxZ) * 0.5;

      let placedProp = null;
      if (obs.id.includes('bunk')) {
        placedProp = sharedVillageAssets?.cloneSyntyProp('propBedBunk', { scale: 0.95 });
      } else if (obs.id.includes('bed')) {
        placedProp = sharedVillageAssets?.cloneSyntyProp('propBedHospital', { scale: 0.95 });
      }
      if (placedProp) {
        placedProp.position.set(ox, 0.085, oz);
        buildingGroup.add(placedProp);
      } else if (obs.id === 'B02_mech_gantry') {
        // SP-07：将 B02 东风-07 维护架由巨型棕色方块升级为镂空龙门钢架（4 立柱 + 顶纵横梁 + 下部工具柜，全量入桶零新增 DC）
        const postOffsets = [
          [obs.minX + 0.12, obs.minZ + 0.12],
          [obs.maxX - 0.12, obs.minZ + 0.12],
          [obs.minX + 0.12, obs.maxZ - 0.12],
          [obs.maxX - 0.12, obs.maxZ - 0.12],
        ];
        for (const [px, pz] of postOffsets) {
          queueStaticBox('workshopMetal', villageMats.workshopMetal, {
            x: px,
            y: baseY + oh * 0.5,
            z: pz,
            sx: 0.14,
            sy: oh,
            sz: 0.14,
          });
        }
        // 顶部纵横钢梁与吊轨
        for (const bx of [obs.minX + 0.12, obs.maxX - 0.12]) {
          queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
            x: bx,
            y: topY - 0.09,
            z: oz,
            sx: 0.14,
            sy: 0.16,
            sz: od,
          });
        }
        for (const bz of [obs.minZ + 0.12, oz, obs.maxZ - 0.12]) {
          queueStaticBox('workshopMetal', villageMats.workshopMetal, {
            x: ox,
            y: topY - 0.09,
            z: bz,
            sx: ow,
            sy: 0.14,
            sz: 0.14,
          });
        }
        // 下层维护工具柜与警示条
        queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
          x: ox,
          y: baseY + 0.42,
          z: obs.minZ + 0.62,
          sx: ow * 0.72,
          sy: 0.84,
          sz: 0.86,
        });
        queueStaticBox('amberPlate', villageMats.amberPlate, {
          x: ox,
          y: topY - 0.09,
          z: obs.minZ + 0.12,
          sx: ow * 0.55,
          sy: 0.08,
          sz: 0.18,
        });
      } else if (obs.id === 'B02_workbench') {
        // SP-07：B02 机械工作台改工业钢腿长桌（零大褐箱，全量合批零新增 DC）
        for (const [lx, lz] of [
          [obs.minX + 0.1, obs.minZ + 0.1],
          [obs.maxX - 0.1, obs.minZ + 0.1],
          [obs.minX + 0.1, obs.maxZ - 0.1],
          [obs.maxX - 0.1, obs.maxZ - 0.1],
        ]) {
          queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
            x: lx,
            y: baseY + (oh - 0.1) * 0.5,
            z: lz,
            sx: 0.09,
            sy: Math.max(0.2, oh - 0.1),
            sz: 0.09,
          });
        }
        queueStaticBox('workshopMetal', villageMats.workshopMetal, {
          x: ox,
          y: topY - 0.05,
          z: oz,
          sx: ow,
          sy: 0.1,
          sz: od,
        });
        queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
          x: ox,
          y: baseY + 0.24,
          z: oz,
          sx: ow - 0.22,
          sy: 0.06,
          sz: od - 0.22,
        });
      } else if (obs.id.includes('shelf')) {
        // SP-07：B03 废铁货架改工业 3 层镂空钢架 + 层板 + 废料箱（彻底替换实心褐块，全量入桶零新增 DC）
        const postXs = [obs.minX + 0.08, obs.maxX - 0.08];
        const postZs = [obs.minZ + 0.1, oz, obs.maxZ - 0.1];
        for (const px of postXs) {
          for (const pz of postZs) {
            queueStaticBox('workshopMetal', villageMats.workshopMetal, {
              x: px,
              y: baseY + oh * 0.5,
              z: pz,
              sx: 0.08,
              sy: oh,
              sz: 0.08,
            });
          }
        }
        const tierHeights = [baseY + 0.24, baseY + 1.02, topY - 0.16];
        for (const ty of tierHeights) {
          queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
            x: ox,
            y: ty,
            z: oz,
            sx: ow - 0.04,
            sy: 0.07,
            sz: od - 0.04,
          });
        }
        // 在层板上点缀错落工业零件箱与钢件，增强仓库废品辨识度且保持层间通透
        const crateSpecs = [
          [ox - 0.12, tierHeights[0] + 0.24, obs.minZ + 0.72, 0.58, 0.42, 0.78, 'agedWood'],
          [ox + 0.08, tierHeights[0] + 0.22, obs.maxZ - 0.88, 0.66, 0.38, 0.92, 'darkSteel'],
          [ox + 0.04, tierHeights[1] + 0.22, obs.minZ + 1.25, 0.62, 0.38, 0.85, 'darkSteel'],
          [ox - 0.08, tierHeights[1] + 0.2, obs.maxZ - 0.78, 0.54, 0.34, 0.74, 'agedWood'],
          [ox, tierHeights[2] + 0.18, oz - 0.45, 0.58, 0.3, 0.72, 'workshopMetal'],
        ];
        for (const [cx, cy, cz, csx, csy, csz, cKey] of crateSpecs) {
          const cMat =
            cKey === 'darkSteel'
              ? sharedMaterials.darkSteel
              : cKey === 'workshopMetal'
                ? villageMats.workshopMetal
                : villageMats.agedWood;
          queueStaticBox(cKey, cMat, { x: cx, y: cy, z: cz, sx: csx, sy: csy, sz: csz });
        }
      } else {
        const obsBatchKey = obs.id.includes('frame')
          ? 'mechExoFrame'
          : obs.id.includes('pillar')
            ? spec.buildingId === 'B05'
              ? 'watchtowerSteel'
              : 'bunkerConcrete'
            : 'agedWood';
        const obsMat =
          obsBatchKey === 'mechExoFrame'
            ? sharedMaterials.mechExoFrame
            : obsBatchKey === 'watchtowerSteel'
              ? villageMats.watchtowerSteel
              : obsBatchKey === 'bunkerConcrete'
                ? villageMats.bunkerConcrete
                : villageMats.agedWood;
        queueStaticBox(obsBatchKey, obsMat, {
          x: ox,
          y: oy,
          z: oz,
          sx: ow,
          sy: oh,
          sz: od,
        });
      }
    }

    // 动态可开关门扇（B01 防爆门 + B04 东侧单向内锁暗门）
    for (const op of spec.openings) {
      if (op.doorType === 'blast_hinge') {
        const doorPivot = new THREE.Group();
        doorPivot.position.set(op.center + op.width * 0.5, 0.08, spec.outerBox.minZ + 0.22);
        const baseRotationY = Math.PI;
        doorPivot.rotation.y = baseRotationY;

        const formaDoor = sharedVillageAssets?.cloneFormaScene('formaBlastDoor');
        if (formaDoor) {
          doorPivot.add(formaDoor);
        } else {
          const slab = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
          slab.position.set(op.width * 0.5, 1.43, 0);
          slab.scale.set(op.width, 2.86, 0.24);
          slab.castShadow = true;
          doorPivot.add(slab);

          const amberPlate = new THREE.Mesh(unitBoxGeometry, villageMats.amberPlate);
          amberPlate.position.set(op.width * 0.5, 1.95, 0.02);
          amberPlate.scale.set(0.95, 0.42, 0.28);
          doorPivot.add(amberPlate);

          const wheel = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12)),
            sharedMaterials.rustMetal
          );
          wheel.rotation.x = Math.PI * 0.5;
          wheel.position.set(op.width * 0.72, 1.25, 0.15);
          doorPivot.add(wheel);
        }

        buildingGroup.add(doorPivot);
        doorVisuals.set(op.openingId, {
          pivot: doorPivot,
          baseRotationY,
          openSign: 1,
          openAngleRadians: (op.openAngleDegrees || 95) * DEG_TO_RAD,
          latchMaterial: null,
        });
      } else if (op.doorType === 'one_way_inside_east') {
        const doorPivot = new THREE.Group();
        doorPivot.position.set(spec.outerBox.maxX - 0.18, 0.08, op.center - op.width * 0.5);
        const baseRotationY = 0;
        const latchMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xc75146,
            emissive: 0x8c241c,
            emissiveIntensity: 0.9,
            roughness: 0.35,
          })
        );
        const slab = new THREE.Mesh(unitBoxGeometry, sharedMaterials.rustMetal);
        slab.position.set(0, 1.36, op.width * 0.5);
        slab.scale.set(0.18, 2.72, op.width);
        slab.castShadow = true;
        doorPivot.add(slab);

        const latchBar = new THREE.Mesh(unitBoxGeometry, latchMat);
        latchBar.position.set(0, 1.2, op.width * 0.65);
        latchBar.scale.set(0.28, 0.18, 0.95);
        doorPivot.add(latchBar);

        buildingGroup.add(doorPivot);
        doorVisuals.set(op.openingId, {
          pivot: doorPivot,
          baseRotationY,
          openSign: -1,
          openAngleRadians: (op.openAngleDegrees || 95) * DEG_TO_RAD,
          latchMaterial: latchMat,
        });
      }
    }

    chunkGroup.add(buildingGroup);
    buildingVisuals.set(spec.buildingId, {
      buildingId: spec.buildingId,
      group: buildingGroup,
      roofGroup,
      formaWatchtowerUpperNodes,
    });
  }

  // 4) 15 处钢骨村具名探索交互点（静态箱体底座入桶合批，动态翻盖与独立品质锁扣保留逐箱驱动）
  for (const spec of STEELBONE_CONTAINERS) {
    const root = new THREE.Group();
    const posX = spec.localPosition.x;
    const posY = spec.localPosition.y || 0;
    const posZ = spec.localPosition.z;
    const rotY = spec.rotationY || 0;
    root.position.set(posX, posY, posZ);
    root.rotation.y = rotY;

    const rarityMeta = LOOT_RARITY_META[spec.visualTierHint] || LOOT_RARITY_META.COMMON;
    const latchMaterial = trackMat(
      new THREE.MeshStandardMaterial({
        color: rarityMeta.colorInt,
        emissive: rarityMeta.colorInt,
        emissiveIntensity: 0.85,
        roughness: 0.3,
        metalness: 0.4,
      })
    );

    let lidPivot = null;
    const isFormaCrate = spec.modelKey === 'formaLootCrate';

    if (isFormaCrate && sharedVillageAssets?.formaScenes.has('formaLootCrate')) {
      const crateScene = sharedVillageAssets.cloneFormaScene('formaLootCrate');
      if (crateScene) {
        let lidNode = null;
        crateScene.traverse((child) => {
          if (child.name === 'crate_lid') {
            lidNode = child;
          } else if (child.name === 'crate_latch' && child.isMesh) {
            child.material = latchMaterial;
          }
        });
        if (lidNode && lidNode.parent) {
          const parent = lidNode.parent;
          lidPivot = new THREE.Group();
          lidPivot.position.set(0, 0.44, -0.34);
          parent.add(lidPivot);
          lidNode.position.set(
            lidNode.position.x,
            lidNode.position.y - 0.44,
            lidNode.position.z + 0.34
          );
          lidPivot.add(lidNode);
        }
        root.add(crateScene);
      }
    } else {
      // SP-07：修械台（propWorkbench）改用多部件工业钢架车床台（解决原 GLB 工具挂板 UV 错乱与桌顶悬空蓝块），其余道具沿用 Synty
      const useCustomIndustrialWorkbench = spec.modelKey === 'propWorkbench';
      const syntyProp =
        !useCustomIndustrialWorkbench && spec.modelKey && spec.modelKey !== 'formaLootCrate'
          ? sharedVillageAssets?.cloneSyntyProp(spec.modelKey, {
              scale: spec.modelKey === 'propLaptop' ? 1.5 : spec.modelKey === 'propToolbox' ? 1.6 : 1.0,
            })
          : null;

      if (syntyProp) {
        root.add(syntyProp);
        // 紧凑贴边品质指示灯带，避免悬浮大块压挡道具造型
        const indicator = new THREE.Mesh(unitBoxGeometry, latchMaterial);
        indicator.position.set(0, 0.72, 0.28);
        indicator.scale.set(0.22, 0.05, 0.08);
        root.add(indicator);
      } else if (spec.interactionKind === 'terminal') {
        queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
          x: posX,
          y: posY + 0.41,
          z: posZ,
          sx: 1.3,
          sy: 0.82,
          sz: 0.72,
          ry: rotY,
        });
        const monitor = new THREE.Mesh(unitBoxGeometry, villageMats.terminalScreen);
        monitor.position.set(0, 1.06, -0.1);
        monitor.scale.set(0.68, 0.44, 0.12);
        root.add(monitor);
      } else if (useCustomIndustrialWorkbench || spec.interactionKind === 'workbench') {
        // SP-07：工业车床修械台（钢架底座 + 台面 + 砂轮/虎钳 + 齐平工具背板 + 紧凑诊断指示条，全量合批零额外 DC）
        const cosR = Math.cos(rotY);
        const sinR = Math.sin(rotY);
        const toWorld = (lx, lz) => [posX + lx * cosR + lz * sinR, posZ - lx * sinR + lz * cosR];
        for (const [lx, lz] of [
          [-0.84, -0.36],
          [0.84, -0.36],
          [-0.84, 0.36],
          [0.84, 0.36],
        ]) {
          const [wx, wz] = toWorld(lx, lz);
          queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
            x: wx,
            y: posY + 0.44,
            z: wz,
            sx: 0.1,
            sy: 0.88,
            sz: 0.1,
            ry: rotY,
          });
        }
        queueStaticBox('workshopMetal', villageMats.workshopMetal, {
          x: posX,
          y: posY + 0.9,
          z: posZ,
          sx: 1.88,
          sy: 0.1,
          sz: 0.86,
          ry: rotY,
        });
        queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
          x: posX,
          y: posY + 0.28,
          z: posZ,
          sx: 1.66,
          sy: 0.06,
          sz: 0.68,
          ry: rotY,
        });
        // 后侧工具挂板 + 台钳细节
        const [backX, backZ] = toWorld(0, -0.39);
        queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
          x: backX,
          y: posY + 1.42,
          z: backZ,
          sx: 1.82,
          sy: 0.94,
          sz: 0.06,
          ry: rotY,
        });
        const [viseX, viseZ] = toWorld(-0.56, 0.18);
        queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
          x: viseX,
          y: posY + 1.06,
          z: viseZ,
          sx: 0.28,
          sy: 0.22,
          sz: 0.26,
          ry: rotY,
        });
        // 贴紧台面右上方的紧凑青蓝诊断灯条（无悬空大蓝块）
        const diagStrip = new THREE.Mesh(unitBoxGeometry, latchMaterial);
        diagStrip.position.set(0.42, 1.0, -0.32);
        diagStrip.scale.set(0.48, 0.16, 0.06);
        root.add(diagStrip);
      } else {
        // 标准程序化高熵宝箱：静态底座合批，后铰链翻盖与品质锁扣保留逐箱动画
        queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
          x: posX,
          y: posY + 0.24,
          z: posZ,
          sx: 1.06,
          sy: 0.48,
          sz: 0.68,
          ry: rotY,
        });

        lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.48, -0.34);
        const lidMesh = new THREE.Mesh(unitBoxGeometry, sharedMaterials.rustMetal);
        lidMesh.position.set(0, 0.07, 0.34);
        lidMesh.scale.set(1.1, 0.14, 0.72);
        lidMesh.castShadow = true;
        lidPivot.add(lidMesh);
        root.add(lidPivot);

        const latchMesh = new THREE.Mesh(unitBoxGeometry, latchMaterial);
        latchMesh.position.set(0, 0.46, 0.36);
        latchMesh.scale.set(0.28, 0.16, 0.12);
        root.add(latchMesh);
      }
    }

    chunkGroup.add(root);
    containerVisuals.set(spec.containerId, {
      containerId: spec.containerId,
      root,
      lidPivot,
      latchMaterial,
      interactionKind: spec.interactionKind,
    });
  }

  // 5) 村南防线废车路障（无商业素材时合批至 rustMetal InstancedMesh）
  const southWreckCoords = [
    [22, 13, 0.18],
    [42, 12, -0.14],
    [58, 12.5, 0.25],
    [82, 13.5, -0.22],
  ];
  for (const [wx, wz, rotY] of southWreckCoords) {
    const carProp = sharedVillageAssets?.cloneSyntyProp('propCarWrecked', { scale: 1.0 });
    if (carProp) {
      carProp.position.set(wx, 0, wz);
      carProp.rotation.y = rotY;
      chunkGroup.add(carProp);
    } else {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: wx,
        y: 0.72,
        z: wz,
        sx: 4.2,
        sy: 1.45,
        sz: 1.95,
        ry: rotY,
      });
    }
  }

  // 6) 村后 17 座石坟纪念带 + 林烈衣冠冢深红系带（全部进入按材质 InstancedMesh 合批）
  for (const grave of STEELBONE_GRAVE_POSITIONS) {
    const heightScale = grave.isLinLieCenotaph ? 1.45 : 0.92 + (grave.index % 3) * 0.1;
    queueStaticBox('graveStone', villageMats.graveStone, {
      x: grave.x,
      y: 0.58 * heightScale,
      z: grave.z,
      sx: 0.75 * (grave.isLinLieCenotaph ? 1.2 : 1.0),
      sy: 1.15 * heightScale,
      sz: 0.28,
      ry: ((grave.index % 5) - 2) * 0.06,
      rz: ((grave.index % 3) - 1) * 0.03,
    });
  }
  queueStaticBox(
    'crimsonCloak',
    sharedMaterials.crimsonCloak,
    { x: 50, y: 1.18, z: 87.5, sx: 0.95, sy: 0.16, sz: 0.34 },
    { castShadow: false, receiveShadow: false }
  );

  // 6.5) 东村口门控隔离栅栏（绑定 FLAG_VILLAGE_EXIT_UNLOCKED：解锁后自动滑开释放出村通路）+ 南北实体钢筋围栏翼墙（SP-05）
  for (const wing of STEELBONE_EAST_GATE_WINGS) {
    const wx = (wing.minX + wing.maxX) * 0.5;
    const wz = (wing.minZ + wing.maxZ) * 0.5;
    const wLen = wing.maxZ - wing.minZ;
    // 混凝土防撞底座
    queueStaticBox('bunkerConcrete', villageMats.bunkerConcrete, {
      x: wx,
      y: 0.58,
      z: wz,
      sx: 0.95,
      sy: 1.16,
      sz: wLen,
    });
    // 上部防翻越钢筋立柱与双层横梁（全部入桶合批，零额外 DrawCall）
    const postCount = Math.max(2, Math.round(wLen / 2.2) + 1);
    for (let pi = 0; pi < postCount; pi += 1) {
      const pz = wing.minZ + 0.25 + (pi / Math.max(1, postCount - 1)) * (wLen - 0.5);
      queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
        x: wx,
        y: 2.22,
        z: pz,
        sx: 0.14,
        sy: 2.16,
        sz: 0.14,
      });
    }
    for (const railY of [1.95, 2.95]) {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: wx,
        y: railY,
        z: wz,
        sx: 0.1,
        sy: 0.12,
        sz: wLen,
      });
    }
  }

  const eastExitGatePivot = new THREE.Group();
  eastExitGatePivot.position.set(
    STEELBONE_EAST_EXIT_GATE.position.x,
    0,
    STEELBONE_EAST_EXIT_GATE.position.z
  );
  const syntyGate = sharedVillageAssets?.cloneSyntyProp('propQuarantineGate', { scale: 1.0 });
  if (syntyGate) {
    syntyGate.rotation.y = Math.PI * 0.5;
    eastExitGatePivot.add(syntyGate);
  } else {
    const gateFrame = new THREE.Mesh(unitBoxGeometry, sharedMaterials.rustMetal);
    gateFrame.position.set(0, 1.6, 0);
    gateFrame.scale.set(0.32, 3.2, 8.6);
    gateFrame.castShadow = false;
    gateFrame.receiveShadow = true;
    eastExitGatePivot.add(gateFrame);
  }
  chunkGroup.add(eastExitGatePivot);

  // 6.6) 钢骨村核心短对话 NPC（50 骨 LOD0 双面 Synty + HumanoidAnimationClipPlayer 真实待机动画 + groundObjectToFloorY 精确贴地 + 接触阴影）
  const npcContactShadowGeo = trackGeo(new THREE.CircleGeometry(0.46, 12));
  npcContactShadowGeo.rotateX(-Math.PI * 0.5);
  const npcVisuals = new Map();
  for (const npcSpec of STEELBONE_PROLOGUE_NPCS) {
    const npcGroup = new THREE.Group();
    const floorY = npcSpec.localPosition.y || 0;
    npcGroup.position.set(npcSpec.localPosition.x, floorY, npcSpec.localPosition.z);
    npcGroup.rotation.y = npcSpec.rotationY || 0;
    npcGroup.visible = !npcSpec.requiresFlag;

    let animator = null;
    const idleVariant = npcSpec.npcId === 'npc_zhou_chief' || npcSpec.npcId === 'npc_chen_doc' ? 'villagerIdle' : 'idle';
    const skinnedNpc = sharedVillageAssets?.cloneSkinnedCharacter(
      npcSpec.modelKey,
      npcSpec.atlasKey,
      { idleState: idleVariant }
    );
    if (skinnedNpc) {
      npcGroup.add(skinnedNpc.root);
      // 调用 FTEngine v0.0.1.7 groundObjectToFloorY 将角色脚底严格对齐地面高度 floorY（零漂浮悬空）
      groundObjectToFloorY(skinnedNpc.root, 0, { threeNamespace: THREE });
      animator = skinnedNpc.animator;
    } else {
      // 无商业素材洁净低模人形（共享 unitBoxGeometry，底面 y=0 严格贴地）
      const torsoMat =
        npcSpec.npcId === 'npc_zhang_yuan'
          ? sharedMaterials.rustMetal
          : npcSpec.npcId === 'npc_chen_doc'
            ? villageMats.clinicWall
            : sharedMaterials.survivorGear;
      const legs = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
      legs.position.y = 0.36;
      legs.scale.set(0.36, 0.72, 0.22);
      const body = new THREE.Mesh(unitBoxGeometry, torsoMat);
      body.position.y = 1.06;
      body.scale.set(0.48, 0.72, 0.28);
      const head = new THREE.Mesh(unitBoxGeometry, sharedMaterials.skinTone);
      head.position.y = 1.58;
      head.scale.set(0.28, 0.28, 0.28);
      npcGroup.add(legs, body, head);
      groundObjectToFloorY(npcGroup, floorY, { threeNamespace: THREE });
    }

    // 轻量化脚底接触阴影贴片，增强视觉接地感
    const contactShadow = new THREE.Mesh(npcContactShadowGeo, villageMats.npcContactShadow);
    contactShadow.position.y = 0.025;
    npcGroup.add(contactShadow);

    // 短发女流民怀抱灰瞳婴儿石头轻量化襁褓（仅随张远抵达显现）
    if (npcSpec.npcId === 'npc_traveler_woman') {
      const swaddle = new THREE.Mesh(unitBoxGeometry, villageMats.agedWood);
      swaddle.position.set(0, 1.08, 0.24);
      swaddle.scale.set(0.32, 0.18, 0.18);
      npcGroup.add(swaddle);
    }

    chunkGroup.add(npcGroup);
    npcVisuals.set(npcSpec.npcId, {
      npcId: npcSpec.npcId,
      requiresFlag: npcSpec.requiresFlag,
      group: npcGroup,
      animator,
    });
  }

  // 7) 统一提交全部按材质分桶的静态长方体 InstancedMesh（大幅压缩 DrawCalls 与 WebGL Geometry 计数）
  const dummy = new THREE.Object3D();
  let staticInstancedBatchCount = 0;
  let staticInstancedInstanceCount = 0;

  for (const bucket of staticBoxBatches.values()) {
    if (bucket.items.length === 0) {
      continue;
    }
    const instancedMesh = new THREE.InstancedMesh(
      unitBoxGeometry,
      bucket.material,
      bucket.items.length
    );
    instancedMesh.castShadow = bucket.castShadow;
    instancedMesh.receiveShadow = bucket.receiveShadow;

    for (let idx = 0; idx < bucket.items.length; idx += 1) {
      const item = bucket.items[idx];
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(item.rx || 0, item.ry || 0, item.rz || 0);
      dummy.scale.set(item.sx, item.sy, item.sz);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(idx, dummy.matrix);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    chunkGroup.add(instancedMesh);
    staticInstancedBatchCount += 1;
    staticInstancedInstanceCount += bucket.items.length;
  }

  /**
   * 每帧同步 5 栋建筑屋顶/二层消隐、B01/B04 门扇旋开角、15 处容器翻盖、品质锁扣与 NPC 真实待机动画。
   */
  function updateVisuals(elapsedSeconds, simulation, atmosphere, deltaSeconds = 0.016) {
    const safeDelta = Math.min(0.05, Math.max(0.001, Number(deltaSeconds || 0.016)));
    const hiddenSet = new Set(atmosphere?.roofHiddenBuildingIds || []);
    const playerY = Number(simulation.player.position.y || 0);
    for (const [buildingId, visual] of buildingVisuals.entries()) {
      const shouldHideRoof =
        hiddenSet.has(buildingId) && !(buildingId === 'B05' && playerY >= 2.2);
      if (visual.roofGroup) {
        visual.roofGroup.visible = !shouldHideRoof;
      }
      if (visual.formaWatchtowerUpperNodes.length > 0) {
        for (const node of visual.formaWatchtowerUpperNodes) {
          node.visible = !shouldHideRoof;
        }
      }
    }

    for (const door of simulation.buildingSystem.getAllDoors()) {
      const visual = doorVisuals.get(door.openingId);
      if (!visual) {
        continue;
      }
      visual.pivot.rotation.y =
        visual.baseRotationY + visual.openSign * door.openRatio * visual.openAngleRadians;
      if (visual.latchMaterial) {
        if (door.state === 'OPEN' || door.state === 'OPENING') {
          visual.latchMaterial.color.setHex(0x67b26f);
          visual.latchMaterial.emissive.setHex(0x2a6632);
        } else {
          visual.latchMaterial.color.setHex(0xc75146);
          visual.latchMaterial.emissive.setHex(0x8c241c);
        }
      }
    }

    const pulse = 0.55 + Math.sin(elapsedSeconds * 3.4) * 0.35;
    for (const [containerId, visual] of containerVisuals.entries()) {
      const runtime = simulation.activeVillageContainers.get(containerId);
      if (!runtime) {
        continue;
      }
      if (visual.lidPivot) {
        visual.lidPivot.rotation.x = -runtime.lidOpenRatio * 75 * DEG_TO_RAD;
      }
      if (visual.latchMaterial) {
        if (runtime.interactionKind === 'loot') {
          if (runtime.state === CONTAINER_STATES.OPENED_CLAIMED) {
            visual.latchMaterial.emissiveIntensity = 0;
            visual.latchMaterial.color.setHex(0x3f4348);
          } else {
            visual.latchMaterial.emissiveIntensity = pulse;
          }
        } else {
          visual.latchMaterial.emissiveIntensity = 0.75 + Math.sin(elapsedSeconds * 2.2) * 0.2;
        }
      }
    }

    bonfireLight.intensity = 2.0 + Math.sin(elapsedSeconds * 7.5) * 0.28;

    // 东村口隔离大门滑开动画
    const gateUnlocked = simulation.buildingSystem.isEastExitGateUnlocked();
    const targetGateZ = gateUnlocked
      ? STEELBONE_EAST_EXIT_GATE.position.z + 8.4
      : STEELBONE_EAST_EXIT_GATE.position.z;
    eastExitGatePivot.position.z += (targetGateZ - eastExitGatePivot.position.z) * 0.12;

    // 同步核心村民与张远一行显隐（石头与张远严格仅在 FLAG_ZHANGYUAN_ARRIVED=true 后现身）
    for (const npcVis of npcVisuals.values()) {
      const visible =
        !npcVis.requiresFlag || Boolean(simulation.worldSave?.flags?.[npcVis.requiresFlag]);
      npcVis.group.visible = visible;
      if (visible && npcVis.animator) {
        npcVis.animator.update(safeDelta, { moveSpeed: 0 });
      }
    }
  }

  function dispose() {
    for (const npcVis of npcVisuals.values()) {
      npcVis.animator?.dispose?.();
    }
    npcVisuals.clear();
    for (const geo of disposableGeometries) {
      geo.dispose();
    }
    for (const mat of disposableMaterials) {
      mat.dispose();
    }
    disposableGeometries.length = 0;
    disposableMaterials.length = 0;
    buildingVisuals.clear();
    doorVisuals.clear();
    containerVisuals.clear();
  }

  return {
    buildingVisuals,
    doorVisuals,
    containerVisuals,
    npcVisuals,
    eastExitGatePivot,
    bonfireLight,
    staticInstancedBatchCount,
    staticInstancedInstanceCount,
    updateVisuals,
    dispose,
  };
}
