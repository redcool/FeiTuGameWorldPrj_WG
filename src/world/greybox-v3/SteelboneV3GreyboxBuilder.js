// SteelboneV3GreyboxBuilder.js — 决策 #93 Step 2.1（SketchUp 建筑原画级体块白模总编排器，<= 200L）。
// 严格执行 GB-01 右手系手性铁律：worldZ = planToWorldZ(planZ) = 104 - planZ（+X东/-Z北/+Z南，0 负缩放），rotY = +rotDeg*PI/180！

import {
  GREYBOX_V3_BOUNDS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_VERTICAL_ALIGNMENTS,
  planToWorldZ,
  sampleGreyboxV3GroundY,
  worldToPlanZ,
} from './SteelboneV3GreyboxSpec.js';
import {
  createGreyboxLabelSprite,
  createGreyboxV3MaterialPalette,
  mergeMetricBoxSpecs,
} from './GreyboxV3CheckerMaterialFactory.js';
import { buildGreyboxV3Environment } from './GreyboxV3EnvironmentBuilder.js';
import { buildGreyboxV3Buildings } from './GreyboxV3BuildingMassingBuilder.js';
import { buildGreyboxV3Underground } from './GreyboxV3UndergroundBuilder.js';
import { buildGreyboxV32FunctionalAndSemantics } from './GreyboxV3LevelSemantics.js';

function buildSculptedGroundMesh(THREE, material) {
  const geo = new THREE.PlaneGeometry(GREYBOX_V3_BOUNDS.widthX, GREYBOX_V3_BOUNDS.depthZ, 84, 64);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i += 1) {
    const wx = pos.getX(i) + GREYBOX_V3_BOUNDS.widthX * 0.5;
    const wz = pos.getZ(i) + GREYBOX_V3_BOUNDS.depthZ * 0.5;
    const planZ = worldToPlanZ(wz);
    pos.setXYZ(i, wx, sampleGreyboxV3GroundY(wx, planZ, 'aboveground', 0), wz);
    uv.setXY(i, wx * 0.2, planZ * 0.2);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'GreyboxV3_SculptedGround_136x104';
  mesh.receiveShadow = true;
  mesh.userData.ftEditorIgnorePick = true;
  return mesh;
}

export function buildSteelboneV3GreyboxWorld(THREE, { anisotropy = 8 } = {}) {
  const palette = createGreyboxV3MaterialPalette(THREE, { anisotropy });
  const { materials } = palette;
  const rootGroup = new THREE.Group();
  rootGroup.name = 'SteelboneV3GreyboxRoot';
  const abovegroundGroup = new THREE.Group(); abovegroundGroup.name = 'GreyboxV3_Aboveground';
  const undergroundGroup = new THREE.Group(); undergroundGroup.name = 'GreyboxV3_Underground';
  const labelsGroup = new THREE.Group(); labelsGroup.name = 'GreyboxV3_Labels';
  const xrayGroup = new THREE.Group(); xrayGroup.name = 'GreyboxV3_VerticalXray'; xrayGroup.visible = false;
  rootGroup.add(abovegroundGroup, undergroundGroup, labelsGroup, xrayGroup);

  const disposableGeos = [];
  const disposableSprites = [];
  const cameraWallBoxes = [];
  const underCameraBoxes = [];
  const pickableBuildings = [];
  const pushPlanBox = (arr, px, y, pz, sx, sy, sz) => {
    const wz = planToWorldZ(pz);
    arr.push({ minX: px - sx * 0.5, maxX: px + sx * 0.5, minY: y - sy * 0.5, maxY: y + sy * 0.5, minZ: wz - sz * 0.5, maxZ: wz + sz * 0.5 });
  };
  const addLabel = (text, px, y, pz, layer, borderColor = '#f59e0b') => {
    const isUnder = layer === 'underground';
    const sp = createGreyboxLabelSprite(THREE, text, {
      borderColor,
      scaleW: isUnder ? 2.0 : 2.8,
      scaleH: isUnder ? 0.38 : 0.54,
    });
    if (!sp) return;
    sp.position.set(px, y, planToWorldZ(pz));
    sp.userData.layer = layer;
    labelsGroup.add(sp);
    disposableSprites.push(sp);
  };

  // 1. 地上层立体地形 + 阶梯马蹄断崖 + 6m 东门防线 + 凹槽排洪沟与广场道具
  const groundMesh = buildSculptedGroundMesh(THREE, materials.ground);
  disposableGeos.push(groundMesh.geometry);
  abovegroundGroup.add(groundMesh);

  const { eastGateDoorMesh } = buildGreyboxV3Environment(THREE, abovegroundGroup, materials, {
    addLabel, disposableGeos, cameraWallBoxes, pushPlanBox,
  });

  // 2. 地上 12 栋空心可进原画级体块白模（多坡顶 / 敞开木桁架 / 军用帐篷 / 7.2m 高脚哨塔）
  buildGreyboxV3Buildings(THREE, abovegroundGroup, materials, {
    addLabel, disposableGeos, pickableBuildings,
  });

  // 3. 4 处 1:1 垂直投影对齐标记块（青/紫标记 + 透视激光柱）
  const cyanSpecs = [];
  const purpleSpecs = [];
  for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
    const sz = al.grateSize ? al.grateSize + 0.6 : 2.2;
    (al.code === '③' ? purpleSpecs : cyanSpecs).push({ x: al.x, y: al.aboveY + 0.05, z: planToWorldZ(al.z), sx: sz, sy: 0.12, sz });
    addLabel(al.label, al.x, al.aboveY + 2.4, al.z, 'aboveground', al.colorHex);
    const colGeo = new THREE.CylinderGeometry(0.28, 0.28, 12.0, 10, 1, true);
    disposableGeos.push(colGeo);
    const beam = new THREE.Mesh(colGeo, materials.xrayBeam);
    beam.position.set(al.x, (al.aboveY + al.underY) * 0.5, planToWorldZ(al.z));
    beam.userData.ftEditorIgnorePick = true;
    xrayGroup.add(beam);
  }
  for (const [name, specs, mat] of [
    ['GreyboxV3_VerticalAlignCyan_1DC', cyanSpecs, materials.shaftCyan],
    ['GreyboxV3_VerticalAlignPurple_1DC', purpleSpecs, materials.shaftPurple],
  ]) {
    const g = mergeMetricBoxSpecs(THREE, specs);
    if (!g) continue;
    disposableGeos.push(g);
    const m = new THREE.Mesh(g, mat);
    m.name = name;
    m.receiveShadow = true;
    abovegroundGroup.add(m);
  }

  // 4. 地下层 U1~U5 拱肋管廊 + U4 20m 四柱墩台井字梁天窗 Boss 厅
  const { u5DoorMesh } = buildGreyboxV3Underground(THREE, undergroundGroup, materials, {
    addLabel, disposableGeos, underCameraBoxes, pushPlanBox,
  });

  // GB-04：开放两端天窗光锥（高度严格止于顶板 y=-2.2m，顶部加冷蓝天光背板透出清晰铁栅轮廓）
  const beamGeo = new THREE.CylinderGeometry(2.05, 3.05, 5.8, 16, 1, true);
  disposableGeos.push(beamGeo);
  const skylightBeamMesh = new THREE.Mesh(beamGeo, materials.skylightBeam);
  skylightBeamMesh.name = 'GreyboxV3_U4_SkylightBeam';
  skylightBeamMesh.position.set(104.0, -5.1, planToWorldZ(40.0));
  skylightBeamMesh.userData.ftEditorIgnorePick = true;
  undergroundGroup.add(skylightBeamMesh);

  const skyCapGeo = new THREE.PlaneGeometry(4.5, 4.5);
  skyCapGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(skyCapGeo);
  const skyCapMesh = new THREE.Mesh(skyCapGeo, materials.skylightGlow);
  skyCapMesh.name = 'GreyboxV3_U4_SkylightGlowPlane';
  skyCapMesh.position.set(104.0, -1.96, planToWorldZ(40.0));
  skyCapMesh.userData.ftEditorIgnorePick = true;
  undergroundGroup.add(skyCapMesh);

  const underLights = new THREE.Group();
  const skylightPt = new THREE.PointLight(0x88ccff, 64, 38, 1.25);
  skylightPt.position.set(104.0, -2.5, planToWorldZ(40.0));
  underLights.add(skylightPt);
  for (const [lx, ly, lz, intensity] of [[58.5, -2.8, 79.5, 22], [75.5, -3.6, 71.0, 26], [96.0, -3.4, 77.0, 38], [101.5, -4.2, 57.0, 22], [95.0, -4.4, 40.0, 18]]) {
    const pt = new THREE.PointLight(0xf6b352, intensity, 28, 1.35);
    pt.position.set(lx, ly, planToWorldZ(lz));
    underLights.add(pt);
  }
  undergroundGroup.add(underLights);

  // 5. v3.2 永劫/史东薇尔级立体攀爬/掩体实体 + 16 探索点 + [G] 四类关卡功能语义热区
  const semantics = buildGreyboxV32FunctionalAndSemantics(THREE, {
    abovegroundGroup, undergroundGroup, rootGroup, materials, disposableGeos, cameraWallBoxes, pushPlanBox,
  });

  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  let semanticsVisible = false;
  let currentLayer = 'aboveground';
  let currentXray = false;
  return {
    rootGroup, abovegroundGroup, undergroundGroup, labelsGroup, xrayGroup, eastGateDoorMesh, u5DoorMesh,
    pickableBuildings, cameraWallBoxes, underCameraBoxes,
    setLabelsVisible(visible) { labelsGroup.visible = Boolean(visible); },
    setSemanticsVisible(visible) {
      semanticsVisible = Boolean(visible);
      semantics.setSemanticsVisible(semanticsVisible, currentLayer, currentXray);
    },
    markLootCollected(lootId) { semantics.markLootCollected(lootId); },
    updateLabelVisibilityByDistance(px, planZ, layer, xray = false, maxDist = 28, minDist = 6.5) {
      const wz = planToWorldZ(planZ);
      for (const sp of disposableSprites) {
        const layerMatch = xray || sp.userData.layer === layer;
        if (!layerMatch) { sp.visible = false; continue; }
        const d = Math.hypot(sp.position.x - px, sp.position.z - wz);
        sp.visible = xray || (d >= minDist && d <= maxDist);
      }
    },
    setLayerMode(layer, xray = false) {
      currentLayer = layer;
      currentXray = Boolean(xray);
      xrayGroup.visible = currentXray;
      abovegroundGroup.visible = currentXray || layer === 'aboveground';
      undergroundGroup.visible = currentXray || layer === 'underground';
      semantics.setSemanticsVisible(semanticsVisible, currentLayer, currentXray);
      for (const sp of disposableSprites) sp.visible = currentXray || sp.userData.layer === layer;
    },
    setEastGateOpen(open) { eastGateDoorMesh.position.z = planToWorldZ(open ? eg.z + eg.width * 0.92 : eg.z); },
    setU5DoorOpen(open) { u5DoorMesh.position.x = open ? 105.6 : 103.0; },
    dispose() {
      palette.dispose();
      semantics.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const sp of disposableSprites) { sp.material.map?.dispose(); sp.material.dispose(); }
      disposableGeos.length = 0; disposableSprites.length = 0;
    },
  };
}
