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
  STEELBONE_INDOOR_LAMPS,
  STEELBONE_LADDERS,
  STEELBONE_LIVING_PROPS,
  STEELBONE_PERIMETER_SEGMENTS,
  STEELBONE_PROLOGUE_NPCS,
} from '../sim/SteelboneVillageBlueprint.js';
import {
  getSteelboneBuildingBaseY,
  sampleSteelboneTerrainY,
} from '../sim/SteelboneTerrainHeightfield.js';
import { CONTAINER_STATES, LOOT_RARITY_META } from '../sim/DeterministicLootSystem.js';
import { groundObjectToFloorY } from '@ft/engine/animation/character-controller/index.js';
import { mergeStaticObjectsToSingleGeometry } from './TextureVramBudgetHelper.js';
import {
  attachWorldSpaceWallConcreteShader,
  createWeatheredConcreteWallTexture,
} from './WastelandGroundTextureFactory.js';

const DEG_TO_RAD = Math.PI / 180;

/**
 * 构建钢骨村 0,0 区块的完整 3D 建筑、门扇、容器与地标视觉，并返回每帧更新与卸载销毁句柄。
 */
export function buildSteelboneVillageVisuals({
  chunkGroup,
  sharedMaterials,
  sharedVillageAssets,
  sceneConfig = null,
}) {
  const options = { sceneConfig };
  const disposableGeometries = [];
  const disposableMaterials = [];
  const disposableTextures = [];

  const trackGeo = (geo) => {
    disposableGeometries.push(geo);
    return geo;
  };
  const trackMat = (mat) => {
    disposableMaterials.push(mat);
    return mat;
  };
  const trackTex = (tex) => {
    disposableTextures.push(tex);
    return tex;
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
      // v0.2.7.0（GW-R3）：微亮 B02 修械棚金属后墙漫反射并降低无环境贴图金属压黑，保留硬朗工坊钢板质感
      new THREE.MeshStandardMaterial({
        color: 0x767e86,
        emissive: 0x1a1e24,
        emissiveIntensity: 0.3,
        roughness: 0.76,
        metalness: 0.22,
      })
    ),
    watchtowerSteel: trackMat(
      // SP-26：提升 --no-commercial 洁净模式 B05 钢墙基色明度并降低无环境贴图金属压黑，补微弱漫反射环境基底防止背光面死黑
      new THREE.MeshStandardMaterial({
        color: 0x868c92,
        emissive: 0x202429,
        emissiveIntensity: 0.42,
        roughness: 0.8,
        metalness: 0.12,
      })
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
  // SP-44：收集钢骨村 0,0 区块纯静态 Synty 道具与纯静态 Forma 摆件，统一合并为各 1 DC 超级静态网格（严禁混入动态门/交互箱/屋顶/铁梯）
  const isEditorTransformMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('ftEditor') === '1';
  const staticSyntyStaging = [];
  const staticFormaStaging = [];

  // 1) v0.4.0.0（轻3A去灰盒）：移除覆盖 4-Splat 焦土地表的扁平灰饼广场与矩形土路盒，让 4-Splat 砂石/焦土/碎砾自然透出

  // 2) v0.5.0.0：广场中轴烟火焦心已由中央公共稀粥大灶 (49,0,51)+炊烟与老石井 (53,0,44) 承载，隐去旧篝火避免重叠并省 1 DC
  const bonfireGroup = new THREE.Group();
  bonfireGroup.position.set(46.8, 0, 52.8);
  bonfireGroup.visible = false;
  const firePitProp = null;
  if (firePitProp) {
    if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial) {
      firePitProp.position.set(46.8, 0, 52.8);
      staticSyntyStaging.push(firePitProp);
    } else {
      bonfireGroup.add(firePitProp);
    }
  } else {
    const stoneRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.95, 1.15, 0.28, 10)),
      villageMats.graveStone
    );
    stoneRing.position.y = 0.14;
    stoneRing.castShadow = false;
    bonfireGroup.add(stoneRing);
  }
  // PM_Ops 裁决 #3 + SP-44：严禁 THREE.AdditiveBlending，篝火三层焰火合并为 1-DC InstancedMesh（3 DC -> 1 DC，NormalBlending 柔光层次）
  const flameInstMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  const flameUnitConeGeo = trackGeo(new THREE.ConeGeometry(0.46, 0.88, 7));
  const bonfireFlameInstanced = new THREE.InstancedMesh(flameUnitConeGeo, flameInstMat, 3);
  bonfireFlameInstanced.name = 'BonfireFlames_1DC';
  const flameColorTmp = new THREE.Color();
  flameColorTmp.setHex(0xd95f20);
  bonfireFlameInstanced.setColorAt(0, flameColorTmp);
  flameColorTmp.setHex(0xf09a36);
  bonfireFlameInstanced.setColorAt(1, flameColorTmp);
  flameColorTmp.setHex(0xffe49e);
  bonfireFlameInstanced.setColorAt(2, flameColorTmp);
  if (bonfireFlameInstanced.instanceColor) bonfireFlameInstanced.instanceColor.needsUpdate = true;
  const flameDummy = new THREE.Object3D();
  const flameOuter = 0;
  const flameMid = 1;
  const emberCore = 2;
  bonfireGroup.add(bonfireFlameInstanced);
  // v0.4.0.0：零散点光源全部回收至 Light3aEnvironmentAndCullingHelper 池化管理（PC<=4 / Pad<=3 / Mobile<=2）
  const bonfireLight = null;
  chunkGroup.add(bonfireGroup);
  let bonfireEmberAccumulator = 0;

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
  flagpoleMesh.castShadow = false;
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

  // B05 哨塔垂直锈蚀铁梯（双立柱 + 10 级踏步全量入桶合批至 rustMetal InstancedMesh，随 basePos.y=+0.60m 抬升）
  for (const ladderSpec of STEELBONE_LADDERS) {
    const lx = ladderSpec.basePos.x;
    const ly0 = ladderSpec.basePos.y || 0;
    const lz = ladderSpec.basePos.z;
    const lh = ladderSpec.topPos.y - ly0;
    queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
      x: lx,
      y: ly0 + lh * 0.5,
      z: lz - 0.36,
      sx: 0.08,
      sy: lh,
      sz: 0.08,
    });
    queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
      x: lx,
      y: ly0 + lh * 0.5,
      z: lz + 0.36,
      sx: 0.08,
      sy: lh,
      sz: 0.08,
    });
    for (let rung = 1; rung <= 10; rung += 1) {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: lx,
        y: ly0 + (rung / 11) * lh,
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
    buildingGroup.name = `Building_${spec.buildingId}_${spec.displayName}`;
    buildingGroup.userData.isBuilding = true;
    buildingGroup.userData.buildingId = spec.buildingId;
    buildingGroup.userData.ftPickable = true;
    const wallBatch = wallBatchByBuilding[spec.buildingId] || {
      key: 'bunkerConcrete',
      mat: villageMats.bunkerConcrete,
    };
    const widthX = spec.outerBox.maxX - spec.outerBox.minX;
    const depthZ = spec.outerBox.maxZ - spec.outerBox.minZ;
    const heightY = spec.outerBox.maxY;
    const bBaseY = Number(spec.baseY || 0);
    const centerX = (spec.outerBox.minX + spec.outerBox.maxX) * 0.5;
    const centerZ = (spec.outerBox.minZ + spec.outerBox.maxZ) * 0.5;

    // 室内地坪合批（随台地 baseY 同步抬落，并补 0.45m 埋地裙边防止微坡缝隙）
    queueStaticBox(
      'interiorFloor',
      villageMats.interiorFloor,
      { x: centerX, y: bBaseY + 0.04, z: centerZ, sx: widthX - 0.1, sy: 0.08, sz: depthZ - 0.1 },
      { castShadow: false, receiveShadow: true }
    );
    if (bBaseY > 0.1) {
      queueStaticBox(
        'bunkerConcrete',
        villageMats.bunkerConcrete,
        { x: centerX, y: bBaseY - 0.28, z: centerZ, sx: widthX + 0.22, sy: 0.56, sz: depthZ + 0.22 },
        { castShadow: false, receiveShadow: true }
      );
    }

    // v0.5.0.0（决策 #88）：有商资时 B05 改由 SteelboneOuterVillageInstancer 挂升级版 landmark_b05_license_watchtower.glb，此处跳过旧 formaWatchtower 避免重影
    const isB05WithV2Kit =
      spec.buildingId === 'B05' && Boolean(sharedVillageAssets?.hasSharedAssets);
    const isB05WithForma =
      !isB05WithV2Kit &&
      spec.buildingId === 'B05' &&
      Boolean(sharedVillageAssets?.formaScenes.has('formaWatchtower'));

    let formaWatchtowerUpperNodes = [];
    let roofGroup = null;

    if (isB05WithV2Kit) {
      // landmark_b05_license_watchtower.glb 自带外侧完整阶梯与直梯，此处不再重复叠放旧金属斜坡避免浮空重影
    } else if (isB05WithForma) {
      const watchtowerScene = sharedVillageAssets.cloneFormaScene('formaWatchtower');
      if (watchtowerScene) {
        watchtowerScene.position.set(spec.center.x, bBaseY, spec.center.z);
        if (!isEditorTransformMode && sharedVillageAssets?.sharedFormaBakedMaterial) {
          // SP-44：B05 哨塔（含永久常驻二层）直接并入村内 1-DC 静态 Forma 超级合批
          staticFormaStaging.push(watchtowerScene);
        } else {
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
      }
    } else {
      // 逐段入桶精准围墙（门洞/破窗自动留空，视觉与 AABB 100% 对齐，同步抬升 bBaseY）
      for (const seg of spec.wallSegments) {
        const segW = Math.max(0.05, seg.maxX - seg.minX);
        const segH = Math.max(0.1, seg.maxY - seg.minY);
        const segD = Math.max(0.05, seg.maxZ - seg.minZ);
        queueStaticBox(wallBatch.key, wallBatch.mat, {
          x: (seg.minX + seg.maxX) * 0.5,
          y: bBaseY + (seg.minY + seg.maxY) * 0.5,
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
          y: bBaseY + heightY - 0.02 - lintelHeight * 0.5,
          z: lintelZ,
          sx: lintelW,
          sy: lintelHeight,
          sz: lintelD,
        });

        if (op.doorType === 'window_vault') {
          queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
            x: lintelX,
            y: bBaseY + 0.46,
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
          y: bBaseY + heightY + 0.19,
          z: centerZ,
          sx: widthX + 0.5,
          sy: 0.38,
          sz: depthZ + 0.5,
        });
      } else {
        roofGroup = new THREE.Group();
        if (spec.buildingId === 'B05' && spec.upperPlatform) {
          // v0.4.0.0（60 FPS 合批）：B05 二层甲板与 3 段护栏永久常驻，直接入静态超级合批 0 新增 DC
          queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
            x: centerX,
            y: bBaseY + 3.38,
            z: centerZ,
            sx: widthX + 0.4,
            sy: 0.36,
            sz: depthZ + 0.4,
          });
          const railSpecs = [
            [centerX, bBaseY + 3.96, spec.outerBox.minZ, widthX, 0.72, 0.14],
            [spec.outerBox.maxX, bBaseY + 3.96, centerZ, 0.14, 0.72, depthZ],
            [spec.outerBox.minX, bBaseY + 3.96, 25.8, 0.14, 0.72, 4.2],
          ];
          for (const [px, py, pz, pw, ph, pd] of railSpecs) {
            queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
              x: px, y: py, z: pz, sx: pw, sy: ph, sz: pd,
            });
          }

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
          // v0.4.0.0：永久常驻屋顶直接并入静态超级合批（0 新增 DC，保留物理 BLAS 与屋顶实体遮挡）
          queueStaticBox('roofCorrugated', villageMats.roofCorrugated, {
            x: centerX,
            y: bBaseY + heightY + 0.19,
            z: centerZ,
            sx: widthX + 0.5,
            sy: 0.38,
            sz: depthZ + 0.5,
          });
        }
        buildingGroup.add(roofGroup);
      }
    }

    // 建筑标志性外部特征与室内暖/冷应急灯
    if (spec.buildingId === 'B01') {
      queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: spec.outerBox.minX - 1.5,
        y: bBaseY + 1.4,
        z: centerZ,
        sx: 3.2,
        sy: 3.2,
        sz: depthZ - 1,
        rz: 0.28,
      });
      queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, {
        x: spec.outerBox.maxX + 1.5,
        y: bBaseY + 1.4,
        z: centerZ,
        sx: 3.2,
        sy: 3.2,
        sz: depthZ - 1,
        rz: -0.28,
      });

      const safeSign = sharedVillageAssets?.cloneSyntyProp('propSignSafeHouse', { scale: 1.0 });
      if (safeSign) {
        safeSign.position.set(53.4, bBaseY, 59.5);
        if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial) {
          staticSyntyStaging.push(safeSign);
        } else {
          buildingGroup.add(safeSign);
        }
      }
    } else if (spec.buildingId === 'B02') {
      const repairsSign = sharedVillageAssets?.cloneSyntyProp('propSignRepairs', { scale: 0.9 });
      if (repairsSign) {
        repairsSign.position.set(33.2, bBaseY + 3.2, 52.0);
        repairsSign.rotation.y = Math.PI * 0.5;
        if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial) {
          staticSyntyStaging.push(repairsSign);
        } else {
          buildingGroup.add(repairsSign);
        }
      }
    } else if (spec.buildingId === 'B04') {
      queueStaticBox(
        'clinicCross',
        villageMats.clinicCross,
        { x: 32, y: bBaseY + 3.25, z: spec.outerBox.maxZ + 0.08, sx: 1.1, sy: 0.32, sz: 0.12 },
        { castShadow: false, receiveShadow: false }
      );
      queueStaticBox(
        'clinicCross',
        villageMats.clinicCross,
        { x: 32, y: bBaseY + 3.25, z: spec.outerBox.maxZ + 0.08, sx: 0.32, sy: 1.1, sz: 0.12 },
        { castShadow: false, receiveShadow: false }
      );
    }

    // v0.4.0.0（60 FPS 光源硬预算）：室内点光源改由 Light3aEnvironmentAndCullingHelper 池化按距离调度（PC<=4 / Pad<=3 / Mobile<=2），不再为 5 栋屋预建 10+ 散乱常驻 PointLight，配合 1-DC 暖色吊灯实体灯罩与探针 interiorMinAmbientFloor=0.28 维持明亮柔和室内观感

    // 室内装饰与实心障碍物（每根承重柱严格保留 1 个干净无重叠的单体 Cube，同步抬升 bBaseY）
    for (const obs of spec.interiorObstacles) {
      const ow = Math.max(0.2, obs.maxX - obs.minX);
      const od = Math.max(0.2, obs.maxZ - obs.minZ);
      const baseY = bBaseY + Math.max(0.085, Number(obs.minY || 0));
      const maxAllowTopY = Math.max(baseY + 0.25, bBaseY + heightY - 0.05);
      const topY = Math.min(maxAllowTopY, Math.max(baseY + 0.25, bBaseY + Number(obs.maxY || 1.0)));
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
        placedProp.position.set(ox, bBaseY + 0.085, oz);
        if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial) {
          staticSyntyStaging.push(placedProp);
        } else {
          buildingGroup.add(placedProp);
        }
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

    // 动态可开关门扇（B01 防爆门 + B04 东侧单向内锁暗门，随 bBaseY 同步抬升）
    for (const op of spec.openings) {
      if (op.doorType === 'blast_hinge') {
        const doorPivot = new THREE.Group();
        doorPivot.position.set(op.center + op.width * 0.5, bBaseY + 0.08, spec.outerBox.minZ + 0.22);
        const baseRotationY = Math.PI;
        doorPivot.rotation.y = baseRotationY;

        const formaDoor = sharedVillageAssets?.cloneFormaScene('formaBlastDoor');
        if (formaDoor) {
          doorPivot.add(formaDoor);
        } else {
          const slab = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
          slab.position.set(op.width * 0.5, 1.43, 0);
          slab.scale.set(op.width, 2.86, 0.24);
          slab.castShadow = false;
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
        doorPivot.position.set(spec.outerBox.maxX - 0.18, bBaseY + 0.08, op.center - op.width * 0.5);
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
        slab.castShadow = false;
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

  // 4) 15 处钢骨村具名探索交互点（静态箱体底座入桶合批，动态翻盖与独立品质锁扣保留逐箱驱动，随所属建筑台地 baseY 同步抬升）
  for (const spec of STEELBONE_CONTAINERS) {
    const root = new THREE.Group();
    const posX = spec.localPosition.x;
    const bldBaseY = getSteelboneBuildingBaseY(spec.buildingId);
    const posY = (spec.localPosition.y || 0) + bldBaseY;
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
              // 决策 #38 反馈 #4（GD-GW-STORY-001 §3.3）：SM_Item_Ammo_Crate_01 原生仅 0.24m，按 2.6× 缩放为 0.62×0.88×0.62m 清晰实体箱
              scale:
                spec.modelKey === 'propAmmoCrate'
                  ? 2.6
                  : spec.modelKey === 'propLaptop'
                    ? 1.5
                    : spec.modelKey === 'propToolbox'
                      ? 1.6
                      : 1.0,
            })
          : null;

      if (syntyProp) {
        // 严格在局部坐标系下贴地 y=0 并量测真实局部包围盒，使品质指示灯条紧贴箱盖前上沿（绝不悬空）
        groundObjectToFloorY(syntyProp, 0, { threeNamespace: THREE });
        syntyProp.updateMatrixWorld(true);
        const localPropBox = new THREE.Box3().setFromObject(syntyProp);
        root.add(syntyProp);
        const indicatorY = !localPropBox.isEmpty() ? Math.max(0.18, localPropBox.max.y - 0.04) : 0.68;
        const indicatorZ = !localPropBox.isEmpty() ? Math.min(0.46, Math.max(0.16, localPropBox.max.z - 0.02)) : 0.28;
        const indicator = new THREE.Mesh(unitBoxGeometry, latchMaterial);
        indicator.position.set(0, indicatorY, indicatorZ);
        indicator.scale.set(0.24, 0.055, 0.08);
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
        // 标准程序化高熵宝箱：静态底座合批（SP-26：改用高可读暖锈军箱 crateBody 取代黑钢，确保 --no-commercial 室内箱体醒目清晰），后铰链翻盖与品质锁扣保留逐箱动画
        queueStaticBox('crateBody', sharedMaterials.crateBody, {
          x: posX,
          y: posY + 0.28,
          z: posZ,
          sx: 1.06,
          sy: 0.56,
          sz: 0.72,
          ry: rotY,
        });

        lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.56, -0.36);
        const lidMesh = new THREE.Mesh(unitBoxGeometry, villageMats.watchtowerSteel);
        lidMesh.position.set(0, 0.07, 0.36);
        lidMesh.scale.set(1.1, 0.14, 0.76);
        lidMesh.castShadow = false;
        lidPivot.add(lidMesh);
        root.add(lidPivot);

        const latchMesh = new THREE.Mesh(unitBoxGeometry, latchMaterial);
        latchMesh.position.set(0, 0.52, 0.38);
        latchMesh.scale.set(0.32, 0.18, 0.12);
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
      if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial) {
        staticSyntyStaging.push(carProp);
      } else {
        chunkGroup.add(carProp);
      }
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

  // 6) v0.5.0.0（决策 #88）：北坡 17 座低矮乱石坟已升维迁至 y=5.40m 交由 SteelboneOuterVillageInstancer 挂 landmark_stone_grave_cluster.glb 实例化渲染，此处跳过旧立碑防止与 H07~H09 冲突
  if (false) for (const grave of STEELBONE_GRAVE_POSITIONS) {
    const heightScale = grave.isLinLieCenotaph ? 1.52 : 0.88 + (grave.index % 4) * 0.09;
    const tiltZ = grave.isLinLieCenotaph ? 0.02 : (((grave.index * 7) % 5) - 2) * 0.065;
    const tiltX = grave.isLinLieCenotaph ? -0.02 : (((grave.index * 5) % 3) - 1) * 0.05;
    const yawY = (((grave.index * 3) % 5) - 2) * 0.09;
    // 石碑主身
    queueStaticBox('graveStone', villageMats.graveStone, {
      x: grave.x,
      y: 0.56 * heightScale,
      z: grave.z,
      sx: 0.72 * (grave.isLinLieCenotaph ? 1.28 : 1.0),
      sy: 1.12 * heightScale,
      sz: 0.24,
      rx: tiltX,
      ry: yawY,
      rz: tiltZ,
    });
    // 风化碎石堆基座（消除光秃水泥块直接插地感）
    queueStaticBox('bunkerConcrete', villageMats.bunkerConcrete, {
      x: grave.x,
      y: 0.1,
      z: grave.z + 0.06,
      sx: grave.isLinLieCenotaph ? 1.45 : 1.05,
      sy: 0.2,
      sz: grave.isLinLieCenotaph ? 0.92 : 0.68,
      ry: yawY * 0.5,
    });
    // 旁侧风化小石块与低饱和枯草簇
    const sideSign = grave.index % 2 === 0 ? 1 : -1;
    queueStaticBox('graveStone', villageMats.graveStone, {
      x: grave.x + sideSign * 0.56,
      y: 0.14,
      z: grave.z - 0.34,
      sx: 0.34,
      sy: 0.24,
      sz: 0.28,
      ry: yawY + 0.4,
      rz: 0.14 * sideSign,
    });
    if (grave.index % 2 === 0 || grave.isLinLieCenotaph) {
      queueStaticBox(
        'bunkerGrass',
        sharedMaterials.bunkerGrass,
        {
          x: grave.x - sideSign * 0.62,
          y: 0.16,
          z: grave.z + 0.38,
          sx: 0.42,
          sy: 0.32,
          sz: 0.32,
          ry: grave.index * 0.7,
          rz: 0.18 * sideSign,
        },
        { castShadow: false, receiveShadow: true }
      );
    }
  }
  // 林烈衣冠冢深红布带与前祭石
  queueStaticBox(
    'crimsonCloak',
    sharedMaterials.crimsonCloak,
    { x: 50, y: 1.24, z: 87.5, sx: 1.02, sy: 0.18, sz: 0.32 },
    { castShadow: false, receiveShadow: false }
  );
  queueStaticBox(
    'crimsonCloak',
    sharedMaterials.crimsonCloak,
    { x: 50.48, y: 0.96, z: 87.38, sx: 0.14, sy: 0.48, sz: 0.08, rz: -0.14 },
    { castShadow: false, receiveShadow: false }
  );

  // 6.2) v0.2.2.0 钢骨村 4 件烟火气共用 Forma 小件（车牌警戒锣 / 晒药架 / 烤饼炉 / 哨塔三脚架望远镜，缺失时洁净程序化回退）
  const livingPropVisuals = new Map();
  for (const propSpec of STEELBONE_LIVING_PROPS) {
    const propGroup = new THREE.Group();
    const px = propSpec.localPosition.x;
    const groundOffsetY =
      propSpec.propId === 'PROP_SCOPE_TRIPOD'
        ? getSteelboneBuildingBaseY('B05')
        : sampleSteelboneTerrainY(px, propSpec.localPosition.z, 0);
    const py = (propSpec.localPosition.y || 0) + groundOffsetY;
    const pz = propSpec.localPosition.z;
    const ry = propSpec.rotationY || 0;
    propGroup.position.set(px, py, pz);
    propGroup.rotation.y = ry;

    const formaProp = sharedVillageAssets?.cloneFormaScene(propSpec.formaKey);
    if (formaProp) {
      groundObjectToFloorY(formaProp, 0, { threeNamespace: THREE });
      if (!isEditorTransformMode && sharedVillageAssets?.sharedFormaBakedMaterial) {
        const stagedWrapper = new THREE.Group();
        stagedWrapper.position.set(px, py, pz);
        stagedWrapper.rotation.y = ry;
        stagedWrapper.add(formaProp);
        staticFormaStaging.push(stagedWrapper);
      } else {
        propGroup.add(formaProp);
      }
    } else if (propSpec.propId === 'PROP_WARNING_GONG') {
      // 程序化回退：双木柱 + 横梁 + 车牌警锣
      queueStaticBox('agedWood', villageMats.agedWood, { x: px, y: 0.75, z: pz - 0.46, sx: 0.1, sy: 1.5, sz: 0.1 });
      queueStaticBox('agedWood', villageMats.agedWood, { x: px, y: 0.75, z: pz + 0.46, sx: 0.1, sy: 1.5, sz: 0.1 });
      queueStaticBox('agedWood', villageMats.agedWood, { x: px, y: 1.48, z: pz, sx: 0.12, sy: 0.1, sz: 1.12 });
      queueStaticBox('amberPlate', villageMats.amberPlate, { x: px, y: 0.94, z: pz, sx: 0.06, sy: 0.56, sz: 0.72 });
    } else if (propSpec.propId === 'PROP_HERB_RACK') {
      // 程序化回退：晒药钢管架 + 草药束
      queueStaticBox('workshopMetal', villageMats.workshopMetal, { x: px - 0.58, y: 0.8, z: pz, sx: 0.08, sy: 1.6, sz: 0.08 });
      queueStaticBox('workshopMetal', villageMats.workshopMetal, { x: px + 0.58, y: 0.8, z: pz, sx: 0.08, sy: 1.6, sz: 0.08 });
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: px, y: 1.42, z: pz, sx: 1.24, sy: 0.06, sz: 0.06 });
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: px, y: 0.88, z: pz, sx: 1.24, sy: 0.06, sz: 0.06 });
      for (const hx of [-0.36, 0, 0.36]) {
        queueStaticBox('bunkerGrass', sharedMaterials.bunkerGrass, { x: px + hx, y: 1.16, z: pz, sx: 0.18, sy: 0.4, sz: 0.16 });
      }
    } else if (propSpec.propId === 'PROP_BREAD_OVEN') {
      // 程序化回退：油桶烤饼炉 + 烟囱 + 炉膛炭火
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: px, y: 0.48, z: pz, sx: 0.62, sy: 0.96, sz: 0.62, ry });
      queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: px, y: 1.38, z: pz, sx: 0.14, sy: 0.84, sz: 0.14, ry });
      queueStaticBox('amberPlate', villageMats.amberPlate, { x: px, y: 0.42, z: pz + 0.28, sx: 0.28, sy: 0.24, sz: 0.1, ry });
    } else if (propSpec.propId === 'PROP_SCOPE_TRIPOD') {
      // 程序化回退：B05 塔顶望远镜三脚架
      const tripodStem = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
      tripodStem.position.set(0, 0.68, 0);
      tripodStem.scale.set(0.1, 1.36, 0.1);
      const scopeTube = new THREE.Mesh(unitBoxGeometry, villageMats.workshopMetal);
      scopeTube.position.set(0, 1.42, 0.08);
      scopeTube.scale.set(0.14, 0.14, 0.62);
      propGroup.add(tripodStem, scopeTube);
    }

    chunkGroup.add(propGroup);
    livingPropVisuals.set(propSpec.propId, {
      propId: propSpec.propId,
      group: propGroup,
      hasForma: Boolean(formaProp),
    });
  }

  // 6.3) SP-18：钢骨村 5 栋建筑高对比工业喷漆标识牌 + 广场中央方向指路桩（共享单张 512×256 CanvasTexture 图集，零额外 DC 爆炸且 unload 彻底释放）
  const createSignAtlasTexture = () => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const labels = [
      { code: 'B01', title: 'B01 · 周村长棚屋', accent: '#67B26F' },
      { code: 'B02', title: '旧车床修械棚 · 罗拓', accent: '#38BDF8' },
      { code: 'B03', title: '废品零件库', accent: '#D8A24A' },
      { code: 'B04', title: '废弃诊所 · 村医陈姐', accent: '#E06055' },
      { code: 'B05', title: '东村口瞭望哨塔', accent: '#F2C14E' },
      { code: '东门', title: '← B02修械  ↑ B01村长屋  B05哨塔 →', accent: '#D8A24A', compact: true },
    ];
    const rowH = 85;
    // SP-22：增加左右安全留白 padding 并按 maxWidth 自适应，彻底杜绝牌面文字右端贴边裁切
    const titleStartX = 110;
    const rightPaddingPx = 22;
    const maxTitleWidth = 512 - titleStartX - rightPaddingPx;
    labels.forEach((item, idx) => {
      const y0 = idx * rowH;
      ctx.fillStyle = '#1b1d20';
      ctx.fillRect(0, y0, 512, rowH - 2);
      ctx.fillStyle = item.accent;
      ctx.fillRect(0, y0, 12, rowH - 2);
      ctx.strokeStyle = '#6f6557';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, y0 + 2, 508, rowH - 6);
      ctx.fillStyle = item.accent;
      ctx.font = 'bold 28px sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.code, 26, y0 + rowH * 0.5, 76);
      ctx.fillStyle = '#f2ede2';
      ctx.font = item.compact ? 'bold 23px sans-serif' : 'bold 25px sans-serif';
      ctx.fillText(item.title, titleStartX, y0 + rowH * 0.5, maxTitleWidth);
    });
    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // ART-GW-PROD-001 §1.2：钢骨村建筑墙脚 0.28m 深灰防潮踢脚带（随 b.baseY 同步抬落，0 新增 DC）
  for (const b of STEELBONE_BUILDINGS) {
    if (!b.outerBox) continue;
    if (b.buildingId === 'B05' && sharedVillageAssets?.hasSharedAssets) continue;
    const bY = Number(b.baseY || 0);
    const cx = (b.outerBox.minX + b.outerBox.maxX) * 0.5;
    const cz = (b.outerBox.minZ + b.outerBox.maxZ) * 0.5;
    const w = b.outerBox.maxX - b.outerBox.minX;
    const d = b.outerBox.maxZ - b.outerBox.minZ;
    queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: cx, y: bY + 0.14, z: b.outerBox.minZ - 0.03, sx: w + 0.12, sy: 0.28, sz: 0.1 });
    queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: cx, y: bY + 0.14, z: b.outerBox.maxZ + 0.03, sx: w + 0.12, sy: 0.28, sz: 0.1 });
    queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: b.outerBox.minX - 0.03, y: bY + 0.14, z: cz, sx: 0.1, sy: 0.28, sz: d + 0.12 });
    queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: b.outerBox.maxX + 0.03, y: bY + 0.14, z: cz, sx: 0.1, sy: 0.28, sz: d + 0.12 });
  }
  // GD-GW-POLISH-063 §1.3：B02 门外战备试刀靶桩 (34.2, 56.2) 与广场钢板布告栏 (48.2, 58.0)（合批 0 新增 DC）
  queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: 34.2, y: 0.72, z: 56.2, sx: 0.26, sy: 1.44, sz: 0.26 });
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: 34.2, y: 1.15, z: 56.2, sx: 0.72, sy: 0.16, sz: 0.22 });
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, { x: 48.2, y: 1.15, z: 58.0, sx: 1.45, sy: 0.92, sz: 0.1 });
  queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: 47.62, y: 0.55, z: 58.0, sx: 0.1, sy: 1.1, sz: 0.1 });
  queueStaticBox('rustMetal', sharedMaterials.rustMetal, { x: 48.78, y: 0.55, z: 58.0, sx: 0.1, sy: 1.1, sz: 0.1 });
  // 广场指路桩钢柱与钢板牌面入桶合批（文字并入 1-DC 3D SDF 标牌渲染器，省 1 张 512×512 CanvasTexture = -1.5MB VRAM 与 -1 DC）
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
    x: 44.4,
    y: 0.85,
    z: 55.6,
    sx: 0.1,
    sy: 1.7,
    sz: 0.1,
  });
  queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
    x: 44.4,
    y: 1.92,
    z: 55.6,
    sx: 2.2,
    sy: 0.44,
    sz: 0.07,
  });

  const signAtlasTex = typeof createSignAtlasTexture === 'function' ? null : createSignAtlasTexture();
  if (signAtlasTex) {
    // SP-22：采用 FrontSide 单面材质，广场指路桩改用背靠背两片 FrontSide 牌面（±0.025m 间隙、背面旋转 PI），根治背面镜像反字与 Z-fighting
    const signMat = trackMat(
      new THREE.MeshBasicMaterial({ map: signAtlasTex, side: THREE.FrontSide })
    );
    const signPlacements = [
      { row: 5, x: 44.4, y: 1.92, z: 55.6, ry: Math.PI, w: 2.2, h: 0.44, doubleFaced: true },
    ];
    const signMeshesToMerge = [];
    for (const sp of signPlacements) {
      const geo = trackGeo(new THREE.PlaneGeometry(sp.w, sp.h));
      const uvAttr = geo.attributes.uv;
      const vTop = 1 - (sp.row * 85 + 2) / 512;
      const vBot = 1 - ((sp.row + 1) * 85 - 2) / 512;
      uvAttr.setXY(0, 0, vTop);
      uvAttr.setXY(1, 1, vTop);
      uvAttr.setXY(2, 0, vBot);
      uvAttr.setXY(3, 1, vBot);
      uvAttr.needsUpdate = true;
      if (sp.doubleFaced) {
        const halfGap = 0.025;
        const normalX = Math.sin(sp.ry);
        const normalZ = Math.cos(sp.ry);
        const frontMesh = new THREE.Mesh(geo, signMat);
        frontMesh.position.set(sp.x + normalX * halfGap, sp.y, sp.z + normalZ * halfGap);
        frontMesh.rotation.y = sp.ry;
        const backMesh = new THREE.Mesh(geo, signMat);
        backMesh.position.set(sp.x - normalX * halfGap, sp.y, sp.z - normalZ * halfGap);
        backMesh.rotation.y = sp.ry + Math.PI;
        signMeshesToMerge.push(frontMesh, backMesh);
      } else {
        const mesh = new THREE.Mesh(geo, signMat);
        mesh.position.set(sp.x, sp.y, sp.z);
        mesh.rotation.y = sp.ry;
        signMeshesToMerge.push(mesh);
      }
    }
    const mergedSignGeo = mergeStaticObjectsToSingleGeometry(THREE, signMeshesToMerge, { includeUv: true });
    if (mergedSignGeo) {
      trackGeo(mergedSignGeo);
      const mergedSignMesh = new THREE.Mesh(mergedSignGeo, signMat);
      mergedSignMesh.name = 'SteelboneSignpost_1DC';
      chunkGroup.add(mergedSignMesh);
    } else {
      for (const sm of signMeshesToMerge) chunkGroup.add(sm);
    }
  }

  // 6.5) 东村口门控隔离栅栏（稳守 (92.5, 0.60, 26.0)）+ 南北实体钢筋围栏翼墙（随东微坡 +0.60m 抬升）
  const eastGateGroundY = STEELBONE_EAST_EXIT_GATE.position.y || 0.6;
  for (const wing of STEELBONE_EAST_GATE_WINGS) {
    const wx = (wing.minX + wing.maxX) * 0.5;
    const wz = (wing.minZ + wing.maxZ) * 0.5;
    const wLen = wing.maxZ - wing.minZ;
    // 混凝土防撞底座
    queueStaticBox('bunkerConcrete', villageMats.bunkerConcrete, {
      x: wx,
      y: eastGateGroundY + 0.58,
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
        y: eastGateGroundY + 2.22,
        z: pz,
        sx: 0.14,
        sy: 2.16,
        sz: 0.14,
      });
    }
    for (const railY of [1.95, 2.95]) {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: wx,
        y: eastGateGroundY + railY,
        z: wz,
        sx: 0.1,
        sy: 0.12,
        sz: wLen,
      });
    }
  }

  const eastExitGatePivot = new THREE.Group();
  eastExitGatePivot.name = 'VILLAGE_EAST_GATE';
  eastExitGatePivot.userData.isBuilding = true;
  eastExitGatePivot.userData.ftPickable = true;
  eastExitGatePivot.userData.buildingId = 'VILLAGE_EAST_GATE';
  eastExitGatePivot.userData.gameObject = {
    name: 'VILLAGE_EAST_GATE',
    components: [
      {
        componentType: 'EastExitGateComponent',
        name: 'EastExitGateComponent',
        enabled: true,
        positionX: STEELBONE_EAST_EXIT_GATE.position.x,
        positionZ: STEELBONE_EAST_EXIT_GATE.position.z,
        blockingWidthMeters: 9.0,
      },
    ],
  };
  // v0.4.3.0/v0.5.0.0：在正东围墙出村口 (92.5, 0.60, 21.5..30.5) 补齐双侧重钢门柱与顶横梁（合批 0 新增 DC）
  for (const postZ of [21.5, 30.5]) {
    queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
      x: 92.5,
      y: eastGateGroundY + 2.0,
      z: postZ,
      sx: 0.65,
      sy: 4.0,
      sz: 0.65,
    });
  }
  queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
    x: 92.5,
    y: eastGateGroundY + 3.88,
    z: 26.0,
    sx: 0.56,
    sy: 0.34,
    sz: 9.6,
  });
  const gateCfg = options.sceneConfig?.eastExitGate || {};
  const gatePos = Array.isArray(gateCfg.position) ? gateCfg.position : [
    STEELBONE_EAST_EXIT_GATE.position.x,
    eastGateGroundY,
    STEELBONE_EAST_EXIT_GATE.position.z,
  ];
  const gateRotDeg = Array.isArray(gateCfg.rotationDegrees) ? gateCfg.rotationDegrees : [0, 0, 0];
  const gateScale = Array.isArray(gateCfg.scale) ? gateCfg.scale : [1.0, 0.88, 1.8];
  eastExitGatePivot.position.set(gatePos[0], Number.isFinite(gatePos[1]) ? gatePos[1] : eastGateGroundY, gatePos[2]);
  eastExitGatePivot.rotation.set(
    (gateRotDeg[0] || 0) * DEG_TO_RAD,
    (gateRotDeg[1] || 0) * DEG_TO_RAD,
    (gateRotDeg[2] || 0) * DEG_TO_RAD
  );
  eastExitGatePivot.scale.set(gateScale[0] || 1, gateScale[1] || 1, gateScale[2] || 1);

  const syntyGate = sharedVillageAssets?.cloneSyntyProp('propQuarantineGate', { scale: 1.0 });
  if (syntyGate) {
    // 反馈 #3 5-Why 根治：SM_Prop_Wall_Quarantine_Gate_01 原生沿 Z 轴宽 5.0m 且偏心 -2.44m，
    // 先按包围盒水平居中并精确贴地 y=0，再保持默认 rotationY=0 + scaleZ=1.8 与南北隔离翼墙严丝合缝衔接（不再错旋 90° 横插路中）
    syntyGate.updateMatrixWorld(true);
    const gateBox = new THREE.Box3().setFromObject(syntyGate);
    if (!gateBox.isEmpty()) {
      const gateCenter = new THREE.Vector3();
      gateBox.getCenter(gateCenter);
      syntyGate.position.set(-gateCenter.x, -gateBox.min.y, -gateCenter.z);
    }
    eastExitGatePivot.add(syntyGate);
  } else {
    const gateFrame = new THREE.Mesh(unitBoxGeometry, sharedMaterials.rustMetal);
    gateFrame.position.set(0, 1.85, 0);
    gateFrame.scale.set(0.36, 3.7, 5.0);
    gateFrame.castShadow = false;
    gateFrame.receiveShadow = true;
    eastExitGatePivot.add(gateFrame);
  }
  chunkGroup.add(eastExitGatePivot);

  // 记录东大门基础配置（供 FTEditor Scene 视图实时拖拽/旋转/缩放生效与滑门动画协同）
  let eastGateBaseZ = eastExitGatePivot.position.z;
  const eastGateOpenSlideDeltaZ = Number(options.sceneConfig?.eastExitGate?.openSlideDeltaZ) || 9.2;

  function setEastExitGateTransform({ position, rotationDegrees, scale } = {}) {
    if (Array.isArray(position) && position.length >= 3) {
      eastExitGatePivot.position.x = Number(position[0]) || eastExitGatePivot.position.x;
      eastExitGatePivot.position.y = Number(position[1]) || 0;
      eastGateBaseZ = Number(position[2]) || eastGateBaseZ;
      eastExitGatePivot.position.z = eastGateBaseZ;
    }
    if (Array.isArray(rotationDegrees) && rotationDegrees.length >= 3) {
      eastExitGatePivot.rotation.set(
        (Number(rotationDegrees[0]) || 0) * DEG_TO_RAD,
        (Number(rotationDegrees[1]) || 0) * DEG_TO_RAD,
        (Number(rotationDegrees[2]) || 0) * DEG_TO_RAD
      );
    }
    if (Array.isArray(scale) && scale.length >= 3) {
      eastExitGatePivot.scale.set(
        Math.max(0.05, Number(scale[0]) || 1),
        Math.max(0.05, Number(scale[1]) || 1),
        Math.max(0.05, Number(scale[2]) || 1)
      );
    }
  }

  // 6.55) v0.2.4.0（GD-GW-SB-H3-001 §3.1）：钢骨村四面完整围合边界 9 段（PERIM_*）
  // 连续骨架/铁丝网/碎石堤/混凝土墩全部合批入 staticBoxBatches（+0 DC），关键节段挂轻量化 Synty 废土剪影道具并暴露 setPerimeterSegmentTransform 供 ?ftEditor=1 实时调参
  const perimeterVisualGroups = new Map();
  const sceneObjectsById = new Map();
  for (const obj of options.sceneConfig?.objects || []) {
    if (obj?.id) sceneObjectsById.set(obj.id, obj);
  }

  const placeCenteredSyntyProp = (parent, propKey, x, y, z, rotY = 0, scale = 1.0) => {
    const cloned = sharedVillageAssets?.cloneSyntyProp(propKey, { scale });
    if (!cloned) return null;
    cloned.rotation.y = rotY;
    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    if (!box.isEmpty()) {
      const center = new THREE.Vector3();
      box.getCenter(center);
      cloned.position.set(x - center.x, y - box.min.y, z - center.z);
    } else {
      cloned.position.set(x, y, z);
    }
    parent.add(cloned);
    return cloned;
  };

  for (const seg of STEELBONE_PERIMETER_SEGMENTS) {
    // v0.5.0.0（决策 #88）：西/北/南三面已由 14 段马蹄断崖实装合抱，仅渲染正东 2 段围墙实体（咬合东北山崖且绝不挡 B05 望远镜）
    if (seg.side !== 'east') continue;
    const overrideObj = sceneObjectsById.get(seg.id);
    const pos = overrideObj?.transform?.position || seg.position;
    const rotDeg = overrideObj?.transform?.rotationDeg || [0, 0, 0];
    const scl = overrideObj?.transform?.scale || [1, 1, 1];
    const cx = Number(pos[0] ?? seg.position[0]);
    const cy = Number(pos[1] ?? seg.position[1]);
    const cz = Number(pos[2] ?? seg.position[2]);
    const sx = seg.size[0] * Number(scl[0] ?? 1);
    const sy = seg.size[1] * Number(scl[1] ?? 1);
    const sz = seg.size[2] * Number(scl[2] ?? 1);
    const isEastWestSpan = sx >= sz;
    const spanLen = isEastWestSpan ? sx : sz;

    // 连续围合底座（混凝土隔离墩/碎石土堤/沙袋基座）与竖立钢柱、三道防翻越横梁全量入桶合批（+0 额外 DrawCall）
    const baseHeight = seg.side === 'north' || seg.side === 'west' ? 1.05 : 0.78;
    const baseKey = seg.side === 'north' ? 'graveStone' : seg.side === 'west' ? 'plazaDirt' : 'bunkerConcrete';
    const baseMat = seg.side === 'north' ? villageMats.graveStone : seg.side === 'west' ? villageMats.plazaDirt : villageMats.bunkerConcrete;
    queueStaticBox(baseKey, baseMat, {
      x: cx,
      y: cy + baseHeight * 0.5,
      z: cz,
      sx: isEastWestSpan ? spanLen : Math.min(1.15, sx),
      sy: baseHeight,
      sz: isEastWestSpan ? Math.min(1.15, sz) : spanLen,
    });

    const postSpacing = 4.5;
    const postCount = Math.max(2, Math.floor(spanLen / postSpacing) + 1);
    const fenceHeight = Math.min(2.95, sy);
    for (let pi = 0; pi < postCount; pi += 1) {
      const frac = postCount === 1 ? 0 : pi / (postCount - 1) - 0.5;
      const px = isEastWestSpan ? cx + frac * (spanLen - 0.6) : cx;
      const pz = isEastWestSpan ? cz : cz + frac * (spanLen - 0.6);
      queueStaticBox('darkSteel', sharedMaterials.darkSteel, {
        x: px,
        y: cy + fenceHeight * 0.5,
        z: pz,
        sx: 0.16,
        sy: fenceHeight,
        sz: 0.16,
      });
    }

    // 2~3 道废钢筋/波纹挡板横梁，保证视野通透且 100% 明确封边感
    const railHeights = seg.side === 'north' ? [1.55, 2.25] : [1.35, 2.05, Math.min(2.72, fenceHeight - 0.12)];
    for (const rh of railHeights) {
      queueStaticBox('rustMetal', sharedMaterials.rustMetal, {
        x: cx,
        y: cy + rh,
        z: cz,
        sx: isEastWestSpan ? spanLen : 0.12,
        sy: seg.style.includes('corrugated') && rh < 2.2 ? 0.52 : 0.09,
        sz: isEastWestSpan ? 0.12 : spanLen,
      });
    }

    // 独立可选段组（挂轻量化 Synty 关键废土剪影，支持 ?ftEditor=1 实时平移/旋转/缩放）
    const segGroup = new THREE.Group();
    segGroup.name = seg.id;
    segGroup.position.set(cx, cy, cz);
    segGroup.rotation.set(
      (Number(rotDeg[0]) || 0) * DEG_TO_RAD,
      (Number(rotDeg[1]) || 0) * DEG_TO_RAD,
      (Number(rotDeg[2]) || 0) * DEG_TO_RAD
    );
    segGroup.scale.set(
      Math.max(0.1, Number(scl[0]) || 1),
      Math.max(0.1, Number(scl[1]) || 1),
      Math.max(0.1, Number(scl[2]) || 1)
    );

    if (seg.id === 'PERIM_EAST_NORTH_1') {
      // 严守红线：起自 z=42.5、高 <= 3.0m，在偏北 z≈59 放 1 件集装箱作动作掩体轮廓，绝不挡 B05 5× 望远镜看东废墟
      placeCenteredSyntyProp(segGroup, 'propShippingContainer', 0, 0, 3.0, 0, 0.92);
    } else if (seg.id === 'PERIM_EAST_NORTH_2') {
      placeCenteredSyntyProp(segGroup, 'propBarricadeCorrugated', 0, 0, -4.0, Math.PI * 0.5, 1.15);
      placeCenteredSyntyProp(segGroup, 'propBarricadeCorrugated', 0, 0, 6.0, Math.PI * 0.5, 1.15);
    } else if (seg.id === 'PERIM_SOUTH_WEST') {
      placeCenteredSyntyProp(segGroup, 'propSandbagWall', -4.5, 0, 0, 0, 1.2);
      placeCenteredSyntyProp(segGroup, 'propSandbagWall', 5.5, 0, 0, 0, 1.2);
    } else if (seg.id === 'PERIM_SOUTH_MID') {
      placeCenteredSyntyProp(segGroup, 'propBarricadeWired', -7.0, 0, 0, 0, 1.15);
      placeCenteredSyntyProp(segGroup, 'propBarricadeWired', 7.0, 0, 0, 0, 1.15);
    } else if (seg.id === 'PERIM_SOUTH_EAST') {
      placeCenteredSyntyProp(segGroup, 'propSandbagWall', -3.5, 0, 0, 0, 1.2);
    } else if (seg.id === 'PERIM_WEST_SOUTH') {
      placeCenteredSyntyProp(segGroup, 'propTireWall', 0, 0, -8.0, Math.PI * 0.5, 1.2);
      placeCenteredSyntyProp(segGroup, 'propEnvRock', -0.4, 0, 8.0, 0.4, 1.35);
    } else if (seg.id === 'PERIM_WEST_NORTH') {
      placeCenteredSyntyProp(segGroup, 'propBarricadeCorrugated', 0, 0, -6.0, Math.PI * 0.5, 1.15);
      placeCenteredSyntyProp(segGroup, 'propEnvRock', -0.4, 0, 9.0, 1.2, 1.4);
    } else if (seg.id === 'PERIM_NORTH_WEST') {
      placeCenteredSyntyProp(segGroup, 'propTreeDead', -11.0, 0, 0.4, 0.3, 1.05);
      placeCenteredSyntyProp(segGroup, 'propTreeDead', 8.0, 0, 0.4, 1.8, 1.15);
    } else if (seg.id === 'PERIM_NORTH_EAST') {
      placeCenteredSyntyProp(segGroup, 'propTreeDead', -9.0, 0, 0.4, 0.9, 1.1);
      placeCenteredSyntyProp(segGroup, 'propTreeDead', 11.0, 0, 0.4, 2.4, 1.0);
      // 东北角混凝土岗墩（92.0, 95.0）
      queueStaticBox('bunkerConcrete', villageMats.bunkerConcrete, {
        x: 92.0,
        y: 1.35,
        z: 95.0,
        sx: 1.6,
        sy: 2.7,
        sz: 1.6,
      });
    }

    if (!isEditorTransformMode && sharedVillageAssets?.sharedApocalypseMaterial && segGroup.children.length > 0) {
      // SP-44：非编辑器态将 9 段静态围栏 Synty 剪影道具并入单 1-DC 静态合批（直省 15 DC），空 segGroup 仍保留供统计与元数据查询
      const stagedSeg = new THREE.Group();
      stagedSeg.position.copy(segGroup.position);
      stagedSeg.rotation.copy(segGroup.rotation);
      stagedSeg.scale.copy(segGroup.scale);
      while (segGroup.children.length > 0) {
        stagedSeg.add(segGroup.children[0]);
      }
      staticSyntyStaging.push(stagedSeg);
    }
    chunkGroup.add(segGroup);
    perimeterVisualGroups.set(seg.id, { group: segGroup, spec: seg });
  }

  function setPerimeterSegmentTransform(segmentId, { position, rotationDegrees, scale } = {}) {
    const entry = perimeterVisualGroups.get(segmentId);
    if (!entry) return false;
    if (Array.isArray(position) && position.length >= 3) {
      entry.group.position.set(
        Number(position[0]) || entry.group.position.x,
        Number(position[1]) || 0,
        Number(position[2]) || entry.group.position.z
      );
    }
    if (Array.isArray(rotationDegrees) && rotationDegrees.length >= 3) {
      entry.group.rotation.set(
        (Number(rotationDegrees[0]) || 0) * DEG_TO_RAD,
        (Number(rotationDegrees[1]) || 0) * DEG_TO_RAD,
        (Number(rotationDegrees[2]) || 0) * DEG_TO_RAD
      );
    }
    if (Array.isArray(scale) && scale.length >= 3) {
      entry.group.scale.set(
        Math.max(0.1, Number(scale[0]) || 1),
        Math.max(0.1, Number(scale[1]) || 1),
        Math.max(0.1, Number(scale[2]) || 1)
      );
    }
    return true;
  }

  // 6.58) v0.2.4.0（GD-GW-SB-H3-001 §3.3 A）：B01~B05 室内 10 处暖色工业笼式头灯实体（吊杆+灯罩入桶 0 DC，灯芯与光晕锥各 1 InstancedMesh = 仅 +2 DC）
  const lampBulbGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
  const lampBulbMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
    })
  );
  const lampBulbInstanced = new THREE.InstancedMesh(lampBulbGeo, lampBulbMat, STEELBONE_INDOOR_LAMPS.length);
  lampBulbInstanced.castShadow = false;
  lampBulbInstanced.receiveShadow = false;

  const lampConeGeo = trackGeo(new THREE.ConeGeometry(0.95, 1.5, 12, 1, true));
  // PM_Ops 裁决 #3 + v0.4.0.1 显存零反弹：室内吊灯光锥改用零纹理 NormalBlending 柔光（省 1 张 CanvasTexture 给外墙风化混凝土）
  const lampConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffd296,
      transparent: true,
      opacity: 0.11,
      blending: THREE.NormalBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const lampConeInstanced = new THREE.InstancedMesh(lampConeGeo, lampConeMat, STEELBONE_INDOOR_LAMPS.length);
  lampConeInstanced.castShadow = false;
  lampConeInstanced.receiveShadow = false;

  const lampDummy = new THREE.Object3D();
  const lampColorTemp = new THREE.Color();
  STEELBONE_INDOOR_LAMPS.forEach((lamp, idx) => {
    const bldY = getSteelboneBuildingBaseY(lamp.buildingId);
    const lx = lamp.localPos.x;
    const ly = lamp.localPos.y + bldY;
    const lz = lamp.localPos.z;
    const rodHeight = Math.max(0.18, ((lamp.ceilingY ?? lamp.localPos.y + 0.36) + bldY) - (ly + 0.08));
    queueStaticBox(
      'darkSteel',
      sharedMaterials.darkSteel,
      { x: lx, y: ly + 0.08 + rodHeight * 0.5, z: lz, sx: 0.06, sy: rodHeight, sz: 0.06 },
      { castShadow: false, receiveShadow: false }
    );
    queueStaticBox(
      'workshopMetal',
      villageMats.workshopMetal,
      { x: lx, y: ly + 0.07, z: lz, sx: 0.42, sy: 0.14, sz: 0.42 },
      { castShadow: false, receiveShadow: false }
    );

    lampDummy.position.set(lx, ly - 0.04, lz);
    lampDummy.rotation.set(0, 0, 0);
    lampDummy.scale.set(1, 1, 1);
    lampDummy.updateMatrix();
    lampBulbInstanced.setMatrixAt(idx, lampDummy.matrix);
    lampColorTemp.setHex(lamp.bulbHex ?? 0xffcf87);
    lampBulbInstanced.setColorAt(idx, lampColorTemp);

    lampDummy.position.set(lx, ly - 0.82, lz);
    lampDummy.updateMatrix();
    lampConeInstanced.setMatrixAt(idx, lampDummy.matrix);
    lampColorTemp.setHex(lamp.colorHex ?? 0xf7cfa0);
    lampConeInstanced.setColorAt(idx, lampColorTemp);
  });
  lampBulbInstanced.instanceMatrix.needsUpdate = true;
  if (lampBulbInstanced.instanceColor) lampBulbInstanced.instanceColor.needsUpdate = true;
  lampConeInstanced.instanceMatrix.needsUpdate = true;
  if (lampConeInstanced.instanceColor) lampConeInstanced.instanceColor.needsUpdate = true;
  chunkGroup.add(lampBulbInstanced, lampConeInstanced);

  // 6.6) 钢骨村核心短对话 NPC（50 骨 LOD0 双面 Synty + HumanoidAnimationClipPlayer 真实待机/步行/小跑动画 + groundObjectToFloorY 精确贴地 + 接触阴影）
  const npcContactShadowGeo = trackGeo(new THREE.CircleGeometry(0.46, 12));
  npcContactShadowGeo.rotateX(-Math.PI * 0.5);
  const swaddleBlanketMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9e9484, roughness: 0.9, metalness: 0.02 })
  );
  const swaddleHeadMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.85, metalness: 0.02 })
  );
  const thinManCoatMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7d7466, roughness: 0.9, metalness: 0.04 })
  );
  const womanCoatMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d5948, roughness: 0.9, metalness: 0.04 })
  );
  const chenCoatMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5b5852, roughness: 0.86, metalness: 0.05 })
  );
  const bundleCanvasMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x867a63, roughness: 0.92, metalness: 0.02 })
  );
  const bundlePlasticMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4a5560, roughness: 0.55, metalness: 0.08 })
  );

  const createBabySwaddleGroup = () => {
    const swaddleRoot = new THREE.Group();
    swaddleRoot.name = 'baby_shitou_swaddle';
    swaddleRoot.position.set(0, 1.08, 0.24);
    const blanket = new THREE.Mesh(unitBoxGeometry, swaddleBlanketMat);
    blanket.scale.set(0.36, 0.2, 0.2);
    blanket.rotation.z = 0.14;
    const head = new THREE.Mesh(unitBoxGeometry, swaddleHeadMat);
    head.position.set(-0.12, 0.05, 0.06);
    head.scale.set(0.14, 0.14, 0.14);
    swaddleRoot.add(blanket, head);
    return swaddleRoot;
  };

  const npcVisuals = new Map();
  for (const npcSpec of STEELBONE_PROLOGUE_NPCS) {
    const npcGroup = new THREE.Group();
    const floorY = Number.isFinite(npcSpec.localPosition.y) && npcSpec.localPosition.y !== 0
      ? npcSpec.localPosition.y
      : sampleSteelboneTerrainY(npcSpec.localPosition.x, npcSpec.localPosition.z, 0);
    npcGroup.position.set(npcSpec.localPosition.x, floorY, npcSpec.localPosition.z);
    npcGroup.rotation.y = npcSpec.rotationY || 0;
    npcGroup.visible = !npcSpec.requiresFlag;

    let animator = null;
    let proceduralLimbs = null;
    const idleVariant =
      npcSpec.animMode ||
      (npcSpec.npcId === 'npc_zhou_village_chief' ||
      npcSpec.npcId === 'npc_chenjie' ||
      npcSpec.npcId === 'npc_thin_man'
        ? 'villagerIdle'
        : 'idle');
    const skinnedNpc = sharedVillageAssets?.cloneSkinnedCharacter(
      npcSpec.modelKey,
      npcSpec.atlasKey,
      { idleState: idleVariant }
    );
    if (skinnedNpc) {
      if (Array.isArray(npcSpec.scale) && npcSpec.scale.length >= 3) {
        skinnedNpc.root.scale.set(npcSpec.scale[0], npcSpec.scale[1], npcSpec.scale[2]);
      }
      // v0.4.0.0：老猎手冯老伯守望位保持微含胸姿态（枯瘦守望者剪影）
      if (Number.isFinite(npcSpec.hunchPitchRad) && npcSpec.hunchPitchRad !== 0) {
        skinnedNpc.root.rotation.x = npcSpec.hunchPitchRad;
      }
      npcGroup.add(skinnedNpc.root);
      // 调用 FTEngine groundObjectToFloorY 将角色脚底严格对齐地面高度 floorY（零漂浮悬空）
      groundObjectToFloorY(skinnedNpc.root, 0, { threeNamespace: THREE });
      animator = skinnedNpc.animator;
    } else {
      // SP-15 & v0.2.4.0：无商资洁净低模人形保持完整双臂双腿，按正典外套色相一眼可辨；静态生态村民合并为单 Mesh 严格控制 --no-commercial DC <= 125
      let torsoMat =
        npcSpec.npcId === 'npc_zhang_yuan'
          ? sharedMaterials.rustMetal
          : npcSpec.npcId === 'npc_thin_man'
            ? thinManCoatMat
            : npcSpec.npcId === 'npc_traveler_woman'
              ? womanCoatMat
              : npcSpec.npcId === 'npc_chenjie'
                ? chenCoatMat
                : sharedMaterials.survivorGear;
      if (npcSpec.proceduralCoatHex) {
        torsoMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: npcSpec.proceduralCoatHex,
            roughness: 0.88,
            metalness: 0.04,
          })
        );
      }
      const isCrouching = npcSpec.animMode === 'crouchIdle';
      const bodyWidth = npcSpec.npcId === 'npc_thin_man' ? 0.36 : npcSpec.npcId === 'npc_zhang_yuan' ? 0.5 : 0.46;
      // v0.4.0.0（60 FPS 合批）：无商资程序化回退 NPC 全部合并为单 1-DC 顶点色人形（省 20+ DC），移动时通过轻柔步频起伏表现步态
      const needsAnimatedLimbs = false;
      if (!needsAnimatedLimbs) {
        // 静态生态/站岗村民：把双腿/躯干/双臂/头合并成单份顶点色 BufferGeometry（每名静态村民仅 1 DrawCall！）
        const coatColor = new THREE.Color(npcSpec.proceduralCoatHex || torsoMat.color?.getHex?.() || 0x4b5346);
        const legColor = new THREE.Color(0x2c3239);
        const skinColor = new THREE.Color(0xd8b191);
        const yOff = isCrouching ? -0.26 : 0;
        const armX = bodyWidth * 0.5 + 0.08;
        const parts = [
          { pos: [-0.11, isCrouching ? 0.24 : 0.36, 0], scl: [0.15, isCrouching ? 0.48 : 0.72, 0.19], col: legColor },
          { pos: [0.11, isCrouching ? 0.24 : 0.36, 0], scl: [0.15, isCrouching ? 0.48 : 0.72, 0.19], col: legColor },
          { pos: [0, 1.06 + yOff, 0], scl: [bodyWidth, 0.7, 0.25], col: coatColor },
          { pos: [-armX, 1.04 + yOff, 0.02], scl: [0.13, 0.62, 0.15], col: coatColor },
          { pos: [armX, 1.04 + yOff, 0.02], scl: [0.13, 0.62, 0.15], col: coatColor },
          { pos: [0, 1.58 + yOff, 0], scl: [0.28, 0.28, 0.28], col: skinColor },
        ];
        const posArr = [];
        const normArr = [];
        const colArr = [];
        const basePosAttr = unitBoxGeometry.attributes.position;
        const baseNormAttr = unitBoxGeometry.attributes.normal;
        const baseIdx = unitBoxGeometry.index;
        const vertCount = baseIdx ? baseIdx.count : basePosAttr.count;
        for (const part of parts) {
          for (let vi = 0; vi < vertCount; vi += 1) {
            const idx = baseIdx ? baseIdx.getX(vi) : vi;
            posArr.push(
              basePosAttr.getX(idx) * part.scl[0] + part.pos[0],
              basePosAttr.getY(idx) * part.scl[1] + part.pos[1],
              basePosAttr.getZ(idx) * part.scl[2] + part.pos[2]
            );
            normArr.push(baseNormAttr.getX(idx), baseNormAttr.getY(idx), baseNormAttr.getZ(idx));
            colArr.push(part.col.r, part.col.g, part.col.b);
          }
        }
        const mergedGeo = trackGeo(new THREE.BufferGeometry());
        mergedGeo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
        mergedGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
        mergedGeo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
        const mergedMat = trackMat(
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.06 })
        );
        const mergedMesh = new THREE.Mesh(mergedGeo, mergedMat);
        npcGroup.add(mergedMesh);
        groundObjectToFloorY(npcGroup, floorY, { threeNamespace: THREE });
      } else {
        const leftLeg = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
        leftLeg.position.set(-0.11, 0.36, 0);
        leftLeg.scale.set(0.15, 0.72, 0.19);
        const rightLeg = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
        rightLeg.position.set(0.11, 0.36, 0);
        rightLeg.scale.set(0.15, 0.72, 0.19);
        const body = new THREE.Mesh(unitBoxGeometry, torsoMat);
        body.position.y = 1.06;
        body.scale.set(bodyWidth, 0.7, 0.25);
        if (npcSpec.npcId === 'npc_thin_man') {
          body.rotation.x = 0.06;
        }
        const armOffsetX = bodyWidth * 0.5 + 0.08;
        const leftArm = new THREE.Mesh(unitBoxGeometry, torsoMat);
        leftArm.position.set(-armOffsetX, 1.04, 0.02);
        leftArm.rotation.z = 0.08;
        leftArm.scale.set(0.13, 0.62, 0.15);
        const rightArm = new THREE.Mesh(unitBoxGeometry, torsoMat);
        rightArm.position.set(armOffsetX, 1.04, 0.02);
        rightArm.rotation.z = -0.08;
        rightArm.scale.set(0.13, 0.62, 0.15);
        const head = new THREE.Mesh(unitBoxGeometry, sharedMaterials.skinTone);
        head.position.y = 1.58;
        head.scale.set(0.28, 0.28, 0.28);
        npcGroup.add(leftLeg, rightLeg, body, leftArm, rightArm, head);
        if (npcSpec.npcId === 'npc_zhang_yuan') {
          // 张远独眼左眼深色眼罩条带
          const eyepatch = new THREE.Mesh(unitBoxGeometry, sharedMaterials.darkSteel);
          eyepatch.position.set(0.06, 1.6, 0.145);
          eyepatch.scale.set(0.11, 0.06, 0.03);
          npcGroup.add(eyepatch);
        }
        proceduralLimbs = { leftLeg, rightLeg, leftArm, rightArm };
        groundObjectToFloorY(npcGroup, floorY, { threeNamespace: THREE });
      }
    }

    // WorldWriter 正典视觉辨识锚点：干瘦男同伴背负帆布与塑料布拼接鼓囊大包裹（商资与无商资双模式可见）
    if (npcSpec.hasBigBundle) {
      const bundleGroup = new THREE.Group();
      bundleGroup.name = 'thin_man_canvas_bundle';
      bundleGroup.position.set(0, 1.16, -0.27);
      const canvasPack = new THREE.Mesh(unitBoxGeometry, bundleCanvasMat);
      canvasPack.scale.set(0.42, 0.54, 0.28);
      canvasPack.rotation.z = 0.06;
      const plasticWrap = new THREE.Mesh(unitBoxGeometry, bundlePlasticMat);
      plasticWrap.position.set(0.04, 0.18, -0.05);
      plasticWrap.scale.set(0.36, 0.24, 0.22);
      plasticWrap.rotation.x = -0.14;
      bundleGroup.add(canvasPack, plasticWrap);
      npcGroup.add(bundleGroup);
    }

    // 灰瞳婴儿石头襁褓挂件：短发女流民初遇怀抱，东村口交接 cue 后平滑移交至陈姐胸前带入 B04 诊所
    let babySwaddle = null;
    if (npcSpec.npcId === 'npc_traveler_woman' || npcSpec.npcId === 'npc_chenjie') {
      babySwaddle = createBabySwaddleGroup();
      babySwaddle.visible = Boolean(npcSpec.hasBabySwaddle);
      npcGroup.add(babySwaddle);
    }

    // v0.4.0.0：全村 14 名 NPC 脚底接触阴影合批为单 1-DC InstancedMesh（14 DC -> 1 DC），每帧同步矩阵
    chunkGroup.add(npcGroup);
    npcVisuals.set(npcSpec.npcId, {
      npcId: npcSpec.npcId,
      shadowIndex: npcVisuals.size,
      requiresFlag: npcSpec.requiresFlag,
      baseYaw: npcSpec.rotationY || 0,
      idleTurnAmp: Number(npcSpec.idleTurnAmp || 0),
      phaseOffset: npcVisuals.size * 1.17,
      group: npcGroup,
      animator,
      proceduralLimbs,
      babySwaddle,
    });
  }

  const npcShadowInstanced = new THREE.InstancedMesh(
    npcContactShadowGeo,
    villageMats.npcContactShadow,
    Math.max(1, npcVisuals.size)
  );
  npcShadowInstanced.name = 'NpcContactShadows_1DC';
  npcShadowInstanced.receiveShadow = false;
  npcShadowInstanced.castShadow = false;
  const npcShadowDummy = new THREE.Object3D();
  for (const npcVis of npcVisuals.values()) {
    npcShadowDummy.position.set(npcVis.group.position.x, 0.025, npcVis.group.position.z);
    npcShadowDummy.rotation.set(0, 0, 0);
    npcShadowDummy.scale.setScalar(npcVis.group.visible ? 1 : 0);
    npcShadowDummy.updateMatrix();
    npcShadowInstanced.setMatrixAt(npcVis.shadowIndex, npcShadowDummy.matrix);
  }
  npcShadowInstanced.instanceMatrix.needsUpdate = true;
  chunkGroup.add(npcShadowInstanced);

  // 7) v0.4.0.0（60 FPS 超级合批）：将 16 个纯色静态长方体桶按材质物理属性（哑光建筑/金属杂物）合并为 2 个 instanceColor InstancedMesh（16 DC -> 2 DC！）
  const dummy = new THREE.Object3D();
  const batchColorTemp = new THREE.Color();
  let staticInstancedBatchCount = 0;
  let staticInstancedInstanceCount = 0;

  const matteItems = [];
  const metalItems = [];
  const specialBuckets = [];
  for (const [batchKey, bucket] of staticBoxBatches.entries()) {
    if (bucket.items.length === 0) continue;
    const mat = bucket.material;
    const hasTextureOrEmissive =
      Boolean(mat?.map || mat?.emissiveMap) || Number(mat?.emissiveIntensity || 0) > 0.15;
    if (hasTextureOrEmissive) {
      specialBuckets.push([batchKey, bucket]);
      continue;
    }
    const colorHex = mat?.color ? mat.color.getHex() : 0x7a7670;
    const isMetal = Number(mat?.metalness || 0) >= 0.25;
    const targetList = isMetal ? metalItems : matteItems;
    for (let i = 0; i < bucket.items.length; i += 1) {
      targetList.push({ item: bucket.items[i], colorHex });
    }
  }

  // v0.4.0.1 精修 #3：为钢骨村 B01~B05 共享哑光墙体超级合批挂 0-DC 复用风化混凝土纹理 + 三向世界 UV 与墙脚污渍梯度
  const weatheredConcreteWallTex = createWeatheredConcreteWallTexture(
    THREE,
    sharedVillageAssets?.targetAnisotropy || 8
  );
  if (weatheredConcreteWallTex) trackTex(weatheredConcreteWallTex);

  const commitSuperBatch = (entries, matOptions, castShadow, useWallConcreteShader = false) => {
    if (entries.length === 0) return;
    const superMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, ...matOptions }));
    if (useWallConcreteShader) attachWorldSpaceWallConcreteShader(superMat);
    const inst = new THREE.InstancedMesh(unitBoxGeometry, superMat, entries.length);
    inst.name = castShadow ? 'SteelboneStaticMatteSuperBatch_1DC' : 'SteelboneStaticMetalSuperBatch_1DC';
    inst.castShadow = castShadow;
    inst.receiveShadow = true;
    inst.userData.isBuilding = true;
    inst.userData.ftPickable = true;
    // v0.4.2.0（决策 #86）：挂实 GameObject.components 供 Unity Inspector 完整折叠展示与实时编辑
    inst.userData.gameObject = {
      name: inst.name,
      components: [
        {
          componentType: 'BuildingStructureComponent',
          name: 'BuildingStructureComponent',
          enabled: true,
          buildingCount: STEELBONE_BUILDINGS.length,
          instanceCount: entries.length,
          weatheredConcrete0Dc: Boolean(useWallConcreteShader),
          castShadow: Boolean(castShadow),
        },
        {
          componentType: 'PhysicsColliderGroupComponent',
          name: 'PhysicsColliderGroupComponent',
          enabled: true,
          staticWallBatches: STEELBONE_BUILDINGS.length,
          doorHeaderColliders: 8,
          roofColliders: 6,
        },
      ],
    };
    const resolveBuildingPartLabel = (item, idx) => {
      for (const b of STEELBONE_BUILDINGS) {
        if (
          item.x >= b.outerBox.minX - 1.2 &&
          item.x <= b.outerBox.maxX + 1.2 &&
          item.z >= b.outerBox.minZ - 1.2 &&
          item.z <= b.outerBox.maxZ + 1.2
        ) {
          return {
            label: `${b.buildingId}_${b.displayName}_Part_${idx}`,
            buildingId: b.buildingId,
          };
        }
      }
      return {
        label: `${inst.name}_Part_${idx}`,
        buildingId: null,
      };
    };
    const instanceLabels = [];
    const instanceMetadata = [];
    for (let idx = 0; idx < entries.length; idx += 1) {
      const { item, colorHex } = entries[idx];
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(item.rx || 0, item.ry || 0, item.rz || 0);
      dummy.scale.set(item.sx, item.sy, item.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      batchColorTemp.setHex(colorHex);
      inst.setColorAt(idx, batchColorTemp);
      const info = resolveBuildingPartLabel(item, idx);
      instanceLabels.push(info.label);
      instanceMetadata.push({
        name: info.label,
        buildingId: info.buildingId,
        gameObject: {
          name: info.label,
          components: [
            {
              componentType: 'BuildingStructurePartComponent',
              name: 'BuildingStructurePartComponent',
              enabled: true,
              buildingId: info.buildingId || 'STEELBONE',
              instanceIndex: idx,
              castShadow: Boolean(castShadow),
            },
          ],
        },
      });
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    // 决策 #91：显式补全包围盒与包围球，确保 FTEngine v0.6.5.0 单实例级精准点选 B01~B05 每一段墙体/屋顶并支持 setMatrixAt 写回
    inst.computeBoundingBox?.();
    inst.computeBoundingSphere?.();
    inst.userData.instanceLabels = instanceLabels;
    inst.userData.instanceMetadata = instanceMetadata;
    chunkGroup.add(inst);
    staticInstancedBatchCount += 1;
    staticInstancedInstanceCount += entries.length;
  };

  commitSuperBatch(
    matteItems,
    { map: weatheredConcreteWallTex || null, roughness: 0.89, metalness: 0.05 },
    true,
    Boolean(weatheredConcreteWallTex)
  );
  commitSuperBatch(metalItems, { roughness: 0.62, metalness: 0.38 }, false, false);

  for (const [, bucket] of specialBuckets) {
    const instancedMesh = new THREE.InstancedMesh(unitBoxGeometry, bucket.material, bucket.items.length);
    instancedMesh.castShadow = false;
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
    instancedMesh.computeBoundingBox?.();
    instancedMesh.computeBoundingSphere?.();
    chunkGroup.add(instancedMesh);
    staticInstancedBatchCount += 1;
    staticInstancedInstanceCount += bucket.items.length;
  }

  // SP-44：合并全部纯静态 Synty 道具（围栏/废车/家具/告示牌）为 1 DC，全部纯静态 Forma 摆件（B05/警锣/晒药架/烤饼炉/望远镜）为 1 DC
  if (staticSyntyStaging.length > 0 && sharedVillageAssets?.sharedApocalypseMaterial) {
    const mergedSyntyGeo = mergeStaticObjectsToSingleGeometry(THREE, staticSyntyStaging, { includeUv: true });
    if (mergedSyntyGeo) {
      trackGeo(mergedSyntyGeo);
      const mergedSyntyMesh = new THREE.Mesh(mergedSyntyGeo, sharedVillageAssets.sharedApocalypseMaterial);
      mergedSyntyMesh.name = 'SteelboneStaticSyntyProps_1DC';
      mergedSyntyMesh.castShadow = false;
      mergedSyntyMesh.receiveShadow = true;
      chunkGroup.add(mergedSyntyMesh);
      staticInstancedBatchCount += 1;
    }
  }
  if (staticFormaStaging.length > 0 && sharedVillageAssets?.sharedFormaBakedMaterial) {
    const mergedFormaGeo = mergeStaticObjectsToSingleGeometry(THREE, staticFormaStaging, {
      includeUv: Boolean(weatheredConcreteWallTex),
      includeColor: true,
    });
    if (mergedFormaGeo) {
      trackGeo(mergedFormaGeo);
      let formaMat = sharedVillageAssets.sharedFormaBakedMaterial;
      if (weatheredConcreteWallTex) {
        formaMat = trackMat(sharedVillageAssets.sharedFormaBakedMaterial.clone());
        formaMat.map = weatheredConcreteWallTex;
        formaMat.needsUpdate = true;
        attachWorldSpaceWallConcreteShader(formaMat);
      }
      const mergedFormaMesh = new THREE.Mesh(mergedFormaGeo, formaMat);
      mergedFormaMesh.name = 'SteelboneStaticFormaProps_1DC';
      mergedFormaMesh.castShadow = false;
      mergedFormaMesh.receiveShadow = true;
      mergedFormaMesh.userData.isBuilding = true;
      mergedFormaMesh.userData.ftPickable = true;
      mergedFormaMesh.userData.gameObject = {
        name: 'B05_Watchtower_And_FormaProps',
        components: [
          {
            componentType: 'WatchtowerRampComponent',
            name: 'WatchtowerRampComponent',
            enabled: true,
            buildingId: 'B05',
            upperFloorY: 3.56,
            slopeObbActive: true,
            weatheredConcrete0Dc: Boolean(weatheredConcreteWallTex),
          },
        ],
      };
      chunkGroup.add(mergedFormaMesh);
      staticInstancedBatchCount += 1;
    }
  }

  /**
   * 每帧同步 5 栋建筑屋顶/二层消隐、B01/B04 门扇旋开角、15 处容器翻盖、品质锁扣与 NPC 真实待机动画。
   */
  function updateVisuals(
    elapsedSeconds,
    simulation,
    atmosphere,
    deltaSeconds = 0.016,
    sharedVfxPool = null
  ) {
    const safeDelta = Math.min(0.05, Math.max(0.001, Number(deltaSeconds || 0.016)));
    // v0.2.9.0（决策 #67 场景 #1）：全村 B01~B05 屋顶与哨塔二层永久常驻可见，严禁进屋自动消失；配合室内天花板相机夹紧确保操作流畅
    for (const visual of buildingVisuals.values()) {
      if (visual.roofGroup) {
        visual.roofGroup.visible = true;
      }
      if (visual.formaWatchtowerUpperNodes.length > 0) {
        for (const node of visual.formaWatchtowerUpperNodes) {
          node.visible = true;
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

    // v0.4.0.0 & SP-44：未开封物资箱暗琥珀呼吸边光，动态盖/灯条按室内/端侧距离裁剪（室内 11m / 手机 11m / 平板 13m / PC 室外 15m）
    const pLocalX = (simulation.player?.position?.x || 50) - chunkGroup.position.x;
    const pLocalZ = (simulation.player?.position?.z || 50) - chunkGroup.position.z;
    const vpW = typeof window !== 'undefined' ? (window.innerWidth || 1280) : 1280;
    const containerRadius = atmosphere?.activeBuildingId ? 10 : vpW <= 520 ? 10 : vpW <= 1040 ? 12 : 13;
    const containerRadiusSq = containerRadius * containerRadius;
    const pulse = 0.45 + Math.sin(elapsedSeconds * Math.PI * 1.4) * 0.35;
    for (const [containerId, visual] of containerVisuals.entries()) {
      const runtime = simulation.activeVillageContainers.get(containerId);
      if (!runtime) {
        continue;
      }
      if (visual.root) {
        const dx = visual.root.position.x - pLocalX;
        const dz = visual.root.position.z - pLocalZ;
        visual.root.visible = dx * dx + dz * dz <= containerRadiusSq;
        if (!visual.root.visible) continue;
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
            visual.latchMaterial.color.setHex(0xf2ae4b);
            visual.latchMaterial.emissive?.setHex?.(0xc97b22);
            visual.latchMaterial.emissiveIntensity = pulse;
          }
        } else {
          visual.latchMaterial.emissiveIntensity = 0.68 + Math.sin(elapsedSeconds * 2.2) * 0.18;
        }
      }
    }

    // SP-13 + SP-44：篝火三层焰火以 1-DC InstancedMesh 动态呼吸跳动 + 周期性通过 SharedVfxPool 升起暖色余烬火星
    const flickerA = Math.sin(elapsedSeconds * 11.5) * 0.12 + Math.sin(elapsedSeconds * 19.3) * 0.06;
    const flickerB = Math.cos(elapsedSeconds * 13.7) * 0.11;
    flameDummy.rotation.set(0, 0, 0);
    flameDummy.position.set(0, 0.48, 0);
    flameDummy.scale.set(1 + flickerA * 0.4, 1 + flickerA * 1.15, 1 - flickerB * 0.4);
    flameDummy.updateMatrix();
    bonfireFlameInstanced.setMatrixAt(flameOuter, flameDummy.matrix);
    flameDummy.position.set(0.05, 0.45, -0.04);
    flameDummy.scale.set((0.32 / 0.46) * (1 - flickerB * 0.5), (0.74 / 0.88) * (1 + flickerB * 1.25), (0.32 / 0.46) * (1 + flickerA * 0.4));
    flameDummy.updateMatrix();
    bonfireFlameInstanced.setMatrixAt(flameMid, flameDummy.matrix);
    flameDummy.position.set(-0.04, 0.4, 0.03);
    flameDummy.scale.set((0.18 / 0.46) * (1 + flickerA * 0.3), (0.56 / 0.88) * (0.96 + Math.abs(flickerB) * 1.1), (0.18 / 0.46) * (1 + flickerB * 0.3));
    flameDummy.updateMatrix();
    bonfireFlameInstanced.setMatrixAt(emberCore, flameDummy.matrix);
    bonfireFlameInstanced.instanceMatrix.needsUpdate = true;
    if (bonfireLight) {
      bonfireLight.intensity = 2.25 + flickerA * 1.8;
    }
    if (sharedVfxPool) {
      bonfireEmberAccumulator += safeDelta;
      if (bonfireEmberAccumulator >= 0.22) {
        bonfireEmberAccumulator = 0;
        const bx = chunkGroup.position.x + 46.8 + (Math.sin(elapsedSeconds * 5.3) * 0.24);
        const bz = chunkGroup.position.z + 52.8 + (Math.cos(elapsedSeconds * 4.7) * 0.24);
        sharedVfxPool.spawnSpark({
          x: bx,
          y: 0.72,
          z: bz,
          vx: Math.sin(elapsedSeconds * 3.1) * 0.45,
          vy: 1.85 + Math.abs(flickerA) * 1.8,
          vz: Math.cos(elapsedSeconds * 2.9) * 0.45,
          gravity: -0.45,
          drag: 0.985,
          lifetime: 0.75,
          scaleStart: 0.62,
          scaleEnd: 0.08,
          colorHex: 0xffb347,
        });
      }
    }

    // 东村口隔离大门滑开动画
    const gateUnlocked = simulation.buildingSystem.isEastExitGateUnlocked();
    const targetGateZ = gateUnlocked ? eastGateBaseZ + eastGateOpenSlideDeltaZ : eastGateBaseZ;
    eastExitGatePivot.position.z += (targetGateZ - eastExitGatePivot.position.z) * 0.12;

    // v0.4.0.0：室内吊灯光锥仅在进入建筑或靠近门洞时显示，室外省 1 DC
    lampConeInstanced.visible = Boolean(atmosphere?.activeBuildingId);
    // 同步核心村民与张远 3 人组动态位置/朝向/移动动画、1-DC 接触阴影矩阵与婴儿襁褓交接（按室内与端侧距离裁剪墙后远端 NPC）
    const npcCullRadius = atmosphere?.activeBuildingId
      ? 21
      : vpW <= 520
        ? 16
        : vpW <= 1040
          ? 19
          : 22.5;
    const npcCullRadiusSq = npcCullRadius * npcCullRadius;
    for (const npcVis of npcVisuals.values()) {
      const flagOk =
        !npcVis.requiresFlag || Boolean(simulation.worldSave?.flags?.[npcVis.requiresFlag]);
      const npcRuntime = simulation.activeVillageNpcs?.get(npcVis.npcId);
      let withinRange = true;
      if (flagOk && npcRuntime?.position) {
        const ndx = npcRuntime.position.x - chunkGroup.position.x - pLocalX;
        const ndz = npcRuntime.position.z - chunkGroup.position.z - pLocalZ;
        withinRange = ndx * ndx + ndz * ndz <= npcCullRadiusSq;
      }
      const visible = flagOk && withinRange;
      npcVis.group.visible = visible;
      if (!visible) {
        npcShadowDummy.scale.setScalar(0);
        npcShadowDummy.updateMatrix();
        npcShadowInstanced.setMatrixAt(npcVis.shadowIndex, npcShadowDummy.matrix);
        continue;
      }

      const moveSpeed = Number(npcRuntime?.moveSpeed || 0);
      if (npcRuntime?.position) {
        const npcLocalX = npcRuntime.position.x - chunkGroup.position.x;
        const npcLocalZ = npcRuntime.position.z - chunkGroup.position.z;
        const npcTerrainY = sampleSteelboneTerrainY(npcLocalX, npcLocalZ, 0);
        const npcLocalY = Math.abs((npcRuntime.position.y || 0) - npcTerrainY) > 0.08 && (npcRuntime.position.y || 0) === 0
          ? npcTerrainY
          : (npcRuntime.position.y ?? npcTerrainY);
        npcVis.group.position.set(npcLocalX, npcLocalY, npcLocalZ);
        if (Number.isFinite(npcRuntime.yawRadians)) {
          // v0.4.1.0（决策 #84 根治 #4）：彻底移除 idleTurn 缓慢自转漂移，静止站岗/坐姿 NPC 稳如磐石（仅对话时平滑面向玩家）
          npcVis.group.rotation.y = npcRuntime.yawRadians;
        }
      }
      npcShadowDummy.position.set(npcVis.group.position.x, npcVis.group.position.y + 0.025, npcVis.group.position.z);
      npcShadowDummy.rotation.set(0, 0, 0);
      npcShadowDummy.scale.setScalar(1);
      npcShadowDummy.updateMatrix();
      npcShadowInstanced.setMatrixAt(npcVis.shadowIndex, npcShadowDummy.matrix);
      if (npcVis.babySwaddle && npcRuntime) {
        npcVis.babySwaddle.visible = Boolean(npcRuntime.isCarryingBaby);
      }
      if (npcVis.animator) {
        npcVis.animator.update(safeDelta, { moveSpeed });
      } else if (npcVis.proceduralLimbs) {
        const stride = moveSpeed > 0.12 ? Math.sin(elapsedSeconds * (moveSpeed > 3.2 ? 12 : 8)) * 0.45 : 0;
        npcVis.proceduralLimbs.leftLeg.rotation.x = stride;
        npcVis.proceduralLimbs.rightLeg.rotation.x = -stride;
        npcVis.proceduralLimbs.leftArm.rotation.x = -stride * 0.6;
        npcVis.proceduralLimbs.rightArm.rotation.x = stride * 0.6;
      }
    }
    npcShadowInstanced.instanceMatrix.needsUpdate = true;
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
    for (const tex of disposableTextures) {
      tex.dispose();
    }
    disposableGeometries.length = 0;
    disposableMaterials.length = 0;
    disposableTextures.length = 0;
    livingPropVisuals.clear();
    buildingVisuals.clear();
    doorVisuals.clear();
    containerVisuals.clear();
  }

  return {
    buildingVisuals,
    doorVisuals,
    containerVisuals,
    livingPropVisuals,
    npcVisuals,
    perimeterVisualGroups,
    indoorLampCount: STEELBONE_INDOOR_LAMPS.length,
    eastExitGatePivot,
    setEastExitGateTransform,
    setPerimeterSegmentTransform,
    bonfireLight,
    staticInstancedBatchCount,
    staticInstancedInstanceCount,
    updateVisuals,
    dispose,
  };
}
