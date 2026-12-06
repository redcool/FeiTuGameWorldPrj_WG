// SteelboneVillageBuilder.js — 钢骨村（区块 0,0）5 栋可进建筑、15 处交互容器、广场篝火与 17 座石坟 3D 场景构建器。
// 同时支持：
//   - SharedAssets 零拷贝真实资产（3 件 Forma 水密标志件 + Synty 室内家具/道具）
//   - --no-commercial 100% 程序化废土低模自动回退（严格对齐 ArtDirector 低饱和色板，0 粉红贴图、0 报错）

import * as THREE from 'three';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_CONTAINERS,
  STEELBONE_GRAVE_POSITIONS,
} from '../sim/SteelboneVillageBlueprint.js';
import { CONTAINER_STATES, LOOT_RARITY_META } from '../sim/DeterministicLootSystem.js';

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

  // 符合 ArtDirector 低饱和规范的钢骨村本地材质集（零高饱和霓虹）
  const villageMats = {
    bunkerConcrete: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8d908b, roughness: 0.88, metalness: 0.06 })
    ),
    clinicWall: trackMat(
      new THREE.MeshStandardMaterial({ color: 0xa39e93, roughness: 0.86, metalness: 0.04 })
    ),
    workshopMetal: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c6268, roughness: 0.72, metalness: 0.36 })
    ),
    agedWood: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x8a7154, roughness: 0.88, metalness: 0.05 })
    ),
    interiorFloor: trackMat(
      new THREE.MeshStandardMaterial({ color: 0x62605b, roughness: 0.9, metalness: 0.05 })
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

  /** @type {Map<string, object>} */
  const buildingVisuals = new Map();
  /** @type {Map<string, object>} */
  const doorVisuals = new Map();
  /** @type {Map<string, object>} */
  const containerVisuals = new Map();

  // 1) 村中土路与出生广场铺装（零视觉杂乱，自然引导玩家视线指向 5 栋建筑）
  const plazaPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(9.5, 10.2, 0.05, 24)),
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
    const roadMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(rw, 0.04, rd)),
      villageMats.plazaDirt
    );
    roadMesh.position.set(rx, 0.02, rz);
    roadMesh.receiveShadow = true;
    chunkGroup.add(roadMesh);
  }

  // 2) 出生广场篝火（偏置至 46.8, 52.8 避开 50,50 出生点）+ 719 深红窄旗（53.8, 54.0）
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

  const flagGroup = new THREE.Group();
  flagGroup.position.set(53.8, 0, 54.0);
  const flagProp = sharedVillageAssets?.cloneSyntyProp('propFlag', { scale: 1.0 });
  if (flagProp) {
    flagGroup.add(flagProp);
  } else {
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8)),
      sharedMaterials.darkSteel
    );
    pole.position.y = 2.2;
    pole.castShadow = true;
    flagGroup.add(pole);
  }
  // 719 深红窄旗（林烈战友标记，固定存在以保证地标辨识度）
  const crimsonBanner = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.05, 1.65, 0.56)),
    sharedMaterials.crimsonCloak
  );
  crimsonBanner.position.set(0, 3.45, 0.32);
  crimsonBanner.castShadow = true;
  flagGroup.add(crimsonBanner);
  chunkGroup.add(flagGroup);

  // 3) 5 栋可探索建筑（与 SteelboneVillageBlueprint 碰撞体 100% 同源，杜绝穿墙或空气墙）
  const wallMatByBuilding = {
    B01: villageMats.bunkerConcrete,
    B02: villageMats.workshopMetal,
    B03: villageMats.bunkerConcrete,
    B04: villageMats.clinicWall,
    B05: sharedMaterials.darkSteel,
  };

  for (const spec of STEELBONE_BUILDINGS) {
    const buildingGroup = new THREE.Group();
    const wallMat = wallMatByBuilding[spec.buildingId] || villageMats.bunkerConcrete;
    const widthX = spec.outerBox.maxX - spec.outerBox.minX;
    const depthZ = spec.outerBox.maxZ - spec.outerBox.minZ;
    const heightY = spec.outerBox.maxY;
    const centerX = (spec.outerBox.minX + spec.outerBox.maxX) * 0.5;
    const centerZ = (spec.outerBox.minZ + spec.outerBox.maxZ) * 0.5;

    // 室内地坪
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(widthX - 0.1, 0.08, depthZ - 0.1)),
      villageMats.interiorFloor
    );
    floorMesh.position.set(centerX, 0.04, centerZ);
    floorMesh.receiveShadow = true;
    buildingGroup.add(floorMesh);

    const isB05WithForma =
      spec.buildingId === 'B05' && Boolean(sharedVillageAssets?.formaScenes.has('formaWatchtower'));

    // B05 若成功挂载 Forma 水密岗哨，由 Forma 模型承载外壳与可隐藏二层，否则用程序化墙体与屋顶构建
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
      // 逐段生成精准围墙（门洞/破窗自动留空，视觉与 AABB 100% 对齐）
      for (const seg of spec.wallSegments) {
        const segW = Math.max(0.05, seg.maxX - seg.minX);
        const segH = Math.max(0.1, seg.maxY - seg.minY);
        const segD = Math.max(0.05, seg.maxZ - seg.minZ);
        const wallMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(segW, segH, segD)), wallMat);
        wallMesh.position.set(
          (seg.minX + seg.maxX) * 0.5,
          (seg.minY + seg.maxY) * 0.5,
          (seg.minZ + seg.maxZ) * 0.5
        );
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        buildingGroup.add(wallMesh);
      }

      // 门洞过梁 & 破窗窗台
      for (const op of spec.openings) {
        const isNS = op.side === 'north' || op.side === 'south';
        const lintelHeight = Math.max(0.4, heightY - 2.85);
        const lintelW = isNS ? op.width : spec.wallThickness;
        const lintelD = isNS ? spec.wallThickness : op.width;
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

        const lintel = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(lintelW, lintelHeight, lintelD)),
          wallMat
        );
        lintel.position.set(lintelX, heightY - lintelHeight * 0.5, lintelZ);
        lintel.castShadow = true;
        buildingGroup.add(lintel);

        if (op.doorType === 'window_vault') {
          const sill = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(lintelW, 0.92, lintelD)),
            sharedMaterials.rustMetal
          );
          sill.position.set(lintelX, 0.46, lintelZ);
          buildingGroup.add(sill);
        }
      }

      // 屋顶/二层消隐组（B01 为永久覆土安全屋不消隐，B02~B05 进门后自动消隐）
      roofGroup = new THREE.Group();
      if (spec.buildingId === 'B05' && spec.upperPlatform) {
        // B05 程序化二层哨台 + 废车牌胸墙 + 警示灯 + 西侧斜坡（斜坡留在主组内常显）
        const deck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(widthX + 0.4, 0.36, depthZ + 0.4)),
          sharedMaterials.darkSteel
        );
        deck.position.set(centerX, 3.38, centerZ);
        deck.castShadow = true;
        deck.receiveShadow = true;
        roofGroup.add(deck);

        // 废车牌围栏胸墙
        const railSpecs = [
          [centerX, 4.1, spec.outerBox.maxZ, widthX, 1.0, 0.16],
          [centerX, 4.1, spec.outerBox.minZ, widthX, 1.0, 0.16],
          [spec.outerBox.maxX, 4.1, centerZ, 0.16, 1.0, depthZ],
          [spec.outerBox.minX, 4.1, centerZ + 1.8, 0.16, 1.0, depthZ - 3.6],
        ];
        for (const [px, py, pz, pw, ph, pd] of railSpecs) {
          const rail = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(pw, ph, pd)),
            sharedMaterials.rustMetal
          );
          rail.position.set(px, py, pz);
          rail.castShadow = true;
          roofGroup.add(rail);
        }
        const beacon = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 8)),
          villageMats.amberPlate
        );
        beacon.position.set(spec.outerBox.maxX - 0.8, 4.85, spec.outerBox.maxZ - 0.8);
        roofGroup.add(beacon);

        // 西侧外置金属斜坡（始终显示，供玩家直接跑上二层）
        const ramp = spec.upperPlatform.rampBox;
        const rampLen = Math.hypot(ramp.endX - ramp.startX, ramp.endY - ramp.startY);
        const rampSlopeAngle = Math.atan2(ramp.endY - ramp.startY, ramp.endX - ramp.startX);
        const rampMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(rampLen, 0.22, ramp.maxZ - ramp.minZ)),
          sharedMaterials.rustMetal
        );
        rampMesh.position.set(
          (ramp.startX + ramp.endX) * 0.5,
          (ramp.startY + ramp.endY) * 0.5 - 0.1,
          (ramp.minZ + ramp.maxZ) * 0.5
        );
        rampMesh.rotation.z = rampSlopeAngle;
        rampMesh.castShadow = true;
        rampMesh.receiveShadow = true;
        buildingGroup.add(rampMesh);
      } else {
        const roofSlab = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(widthX + 0.5, 0.38, depthZ + 0.5)),
          spec.buildingId === 'B01' ? sharedMaterials.bunkerGrass : villageMats.roofCorrugated
        );
        roofSlab.position.set(centerX, heightY + 0.19, centerZ);
        roofSlab.castShadow = true;
        roofSlab.receiveShadow = true;
        roofGroup.add(roofSlab);
      }
      buildingGroup.add(roofGroup);
    }

    // 建筑标志性外部特征与室内暖/冷应急灯
    if (spec.buildingId === 'B01') {
      // 03 号掩体覆土护坡与安全屋信标灯
      const leftBerm = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(3.2, 3.2, depthZ - 1)),
        sharedMaterials.bunkerGrass
      );
      leftBerm.position.set(spec.outerBox.minX - 1.5, 1.4, centerZ);
      leftBerm.rotation.z = 0.28;
      const rightBerm = leftBerm.clone();
      rightBerm.position.x = spec.outerBox.maxX + 1.5;
      rightBerm.rotation.z = -0.28;
      buildingGroup.add(leftBerm, rightBerm);

      const safeSign = sharedVillageAssets?.cloneSyntyProp('propSignSafeHouse', { scale: 1.0 });
      if (safeSign) {
        safeSign.position.set(53.4, 0, 59.5);
        buildingGroup.add(safeSign);
      }
      const b01Lamp = new THREE.PointLight(0xf5d6a8, 2.2, 16, 1.5);
      b01Lamp.position.set(50, 3.1, 68);
      buildingGroup.add(b01Lamp);
    } else if (spec.buildingId === 'B02') {
      const b02Lamp = new THREE.PointLight(0xf0b06a, 1.8, 15, 1.5);
      b02Lamp.position.set(26, 3.4, 52);
      buildingGroup.add(b02Lamp);
    } else if (spec.buildingId === 'B03') {
      const b03Lamp = new THREE.PointLight(0x9ab0c4, 1.5, 15, 1.5);
      b03Lamp.position.set(74, 3.4, 54);
      buildingGroup.add(b03Lamp);
    } else if (spec.buildingId === 'B04') {
      const crossH = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 0.32, 0.12)),
        villageMats.clinicCross
      );
      crossH.position.set(32, 3.25, spec.outerBox.maxZ + 0.08);
      const crossV = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 1.1, 0.12)),
        villageMats.clinicCross
      );
      crossV.position.set(32, 3.25, spec.outerBox.maxZ + 0.08);
      buildingGroup.add(crossH, crossV);
      const b04Lamp = new THREE.PointLight(0xa6d1c2, 1.4, 14, 1.5);
      b04Lamp.position.set(32, 3.1, 28);
      buildingGroup.add(b04Lamp);
    }

    // 室内装饰与实心障碍物（与 interiorObstacles 精确同位）
    for (const obs of spec.interiorObstacles) {
      const ow = Math.max(0.2, obs.maxX - obs.minX);
      const oh = Math.max(0.4, obs.maxY - obs.minY);
      const od = Math.max(0.2, obs.maxZ - obs.minZ);
      const ox = (obs.minX + obs.maxX) * 0.5;
      const oz = (obs.minZ + obs.maxZ) * 0.5;

      let placedProp = null;
      if (obs.id.includes('bunk')) {
        placedProp = sharedVillageAssets?.cloneSyntyProp('propBedBunk', { scale: 0.95 });
      } else if (obs.id.includes('bed')) {
        placedProp = sharedVillageAssets?.cloneSyntyProp('propBedHospital', { scale: 0.95 });
      } else if (obs.id.includes('shelf')) {
        placedProp = sharedVillageAssets?.cloneSyntyProp('propShelf', { scale: 0.95 });
      }
      if (placedProp) {
        placedProp.position.set(ox, 0.08, oz);
        buildingGroup.add(placedProp);
      } else {
        const obsMat = obs.id.includes('frame')
          ? sharedMaterials.mechExoFrame
          : obs.id.includes('shelf')
            ? sharedMaterials.rustMetal
            : villageMats.agedWood;
        const obsMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ow, oh, od)), obsMat);
        obsMesh.position.set(ox, oh * 0.5 + 0.08, oz);
        obsMesh.castShadow = true;
        obsMesh.receiveShadow = true;
        buildingGroup.add(obsMesh);
      }
    }

    // 动态可开关门扇（B01 防爆门 + B04 东侧单向内锁暗门）
    for (const op of spec.openings) {
      if (op.doorType === 'blast_hinge') {
        const doorPivot = new THREE.Group();
        // 左铰链（从南侧正门看右侧 x=51.3，旋转 180° 后沿 -X 延伸至 48.7，正向朝南，openRatio*95° 向室内北侧旋开）
        doorPivot.position.set(op.center + op.width * 0.5, 0.08, spec.outerBox.minZ + 0.22);
        const baseRotationY = Math.PI;
        doorPivot.rotation.y = baseRotationY;

        const formaDoor = sharedVillageAssets?.cloneFormaScene('formaBlastDoor');
        if (formaDoor) {
          doorPivot.add(formaDoor);
        } else {
          const slab = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(op.width, 2.86, 0.24)),
            sharedMaterials.darkSteel
          );
          slab.position.set(op.width * 0.5, 1.43, 0);
          slab.castShadow = true;
          doorPivot.add(slab);

          const amberPlate = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.95, 0.42, 0.28)),
            villageMats.amberPlate
          );
          amberPlate.position.set(op.width * 0.5, 1.95, 0.02);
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
        const slab = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.18, 2.72, op.width)),
          sharedMaterials.rustMetal
        );
        slab.position.set(0, 1.36, op.width * 0.5);
        slab.castShadow = true;
        doorPivot.add(slab);

        const latchBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.18, 0.95)), latchMat);
        latchBar.position.set(0, 1.2, op.width * 0.65);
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

  // 4) 15 处钢骨村具名探索交互点（含 4 档品质发光锁扣 + 0->75° 翻盖动画）
  for (const spec of STEELBONE_CONTAINERS) {
    const root = new THREE.Group();
    root.position.set(spec.localPosition.x, spec.localPosition.y || 0, spec.localPosition.z);
    root.rotation.y = spec.rotationY || 0;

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
          // 依据 loot_crate_high_entropy.forma 几何尺寸（高 0.51 / 深 0.68），铰链置于后沿 (0, 0.44, -0.34)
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
      const syntyProp =
        spec.modelKey && spec.modelKey !== 'formaLootCrate'
          ? sharedVillageAssets?.cloneSyntyProp(spec.modelKey, {
              scale: spec.modelKey === 'propLaptop' ? 1.5 : spec.modelKey === 'propToolbox' ? 1.6 : 1.0,
            })
          : null;

      if (syntyProp) {
        root.add(syntyProp);
        // 附加精致锁扣/状态灯条以直观传达品质与未搜刮状态
        const indicator = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.42, 0.1, 0.14)),
          latchMaterial
        );
        indicator.position.set(0, 0.96, 0.25);
        root.add(indicator);
      } else if (spec.interactionKind === 'terminal') {
        const desk = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.3, 0.82, 0.72)),
          sharedMaterials.darkSteel
        );
        desk.position.y = 0.41;
        desk.castShadow = true;
        const monitor = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.68, 0.44, 0.12)),
          villageMats.terminalScreen
        );
        monitor.position.set(0, 1.06, -0.1);
        root.add(desk, monitor);
      } else if (spec.interactionKind === 'workbench') {
        const table = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.9, 0.9, 0.88)),
          sharedMaterials.rustMetal
        );
        table.position.y = 0.45;
        table.castShadow = true;
        const diagStrip = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.2, 0.12, 0.12)),
          latchMaterial
        );
        diagStrip.position.set(0, 0.96, 0.35);
        root.add(table, diagStrip);
      } else {
        // 标准程序化高熵宝箱（底座 + 后铰链翻盖 + 品质锁扣）
        const baseMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.06, 0.48, 0.68)),
          sharedMaterials.darkSteel
        );
        baseMesh.position.y = 0.24;
        baseMesh.castShadow = true;
        baseMesh.receiveShadow = true;
        root.add(baseMesh);

        lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.48, -0.34);
        const lidMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.1, 0.14, 0.72)),
          sharedMaterials.rustMetal
        );
        lidMesh.position.set(0, 0.07, 0.34);
        lidMesh.castShadow = true;
        lidPivot.add(lidMesh);
        root.add(lidPivot);

        const latchMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.28, 0.16, 0.12)),
          latchMaterial
        );
        latchMesh.position.set(0, 0.46, 0.36);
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

  // 5) 村南防线废车路障（z=14 一线，形成聚落边界轮廓）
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
      const hull = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.2, 1.45, 1.95)),
        sharedMaterials.rustMetal
      );
      hull.position.set(wx, 0.72, wz);
      hull.rotation.y = rotY;
      hull.castShadow = true;
      hull.receiveShadow = true;
      chunkGroup.add(hull);
    }
  }

  // 6) 村后 17 座石坟纪念带（单 DrawCall InstancedMesh，中心 50,87.5 为林烈衣冠冢）
  const graveGeometry = trackGeo(new THREE.BoxGeometry(0.75, 1.15, 0.28));
  const graveInstanced = new THREE.InstancedMesh(
    graveGeometry,
    villageMats.graveStone,
    STEELBONE_GRAVE_POSITIONS.length
  );
  graveInstanced.castShadow = true;
  graveInstanced.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (const grave of STEELBONE_GRAVE_POSITIONS) {
    const heightScale = grave.isLinLieCenotaph ? 1.45 : 0.92 + (grave.index % 3) * 0.1;
    dummy.position.set(grave.x, 0.58 * heightScale, grave.z);
    dummy.rotation.set(0, ((grave.index % 5) - 2) * 0.06, ((grave.index % 3) - 1) * 0.03);
    dummy.scale.set(grave.isLinLieCenotaph ? 1.2 : 1.0, heightScale, 1.0);
    dummy.updateMatrix();
    graveInstanced.setMatrixAt(grave.index, dummy.matrix);
  }
  graveInstanced.instanceMatrix.needsUpdate = true;
  chunkGroup.add(graveInstanced);

  // 林烈衣冠冢深红系带（视觉锚点）
  const cenotaphRibbon = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.95, 0.16, 0.34)),
    sharedMaterials.crimsonCloak
  );
  cenotaphRibbon.position.set(50, 1.18, 87.5);
  chunkGroup.add(cenotaphRibbon);

  /**
   * 每帧同步 5 栋建筑屋顶/二层消隐、B01/B04 门扇旋开角、15 处容器翻盖与品质锁扣呼吸灯。
   */
  function updateVisuals(elapsedSeconds, simulation, atmosphere) {
    // 1) 屋顶与 B05 二层哨台按滞回 blend >= 0.35 精准消隐（登上 B05 二层时恢复显示）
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

    // 2) 门扇旋开角度与 B04 暗门解锁指示色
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

    // 3) 15 处容器翻盖（0° -> -75°）与锁扣品质脉冲/熄灭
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

    // 4) 篝火柔和摇曳
    bonfireLight.intensity = 2.0 + Math.sin(elapsedSeconds * 7.5) * 0.28;
  }

  function dispose() {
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
    bonfireLight,
    updateVisuals,
    dispose,
  };
}
