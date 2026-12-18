// SteelboneV3GreyboxBuilder.js — 决策 #93 Step 2（L1 v2 1:1 右手系 SketchUp 1m 棋盘格 3D 白模建造器，<= 420L）。
// 严格执行 GB-01 右手系手性铁律：worldZ = planToWorldZ(planZ) = 104 - planZ（+X东/-Z北/+Z南，0 负缩放），rotY = +rotDeg*PI/180！

import {
  GREYBOX_V3_BOUNDS,
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_UNDERGROUND_ROOMS,
  GREYBOX_V3_VERTICAL_ALIGNMENTS,
  buildHollowWallSegments,
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
  worldToPlanZ,
} from './SteelboneV3GreyboxSpec.js';
import {
  createGreyboxLabelSprite,
  createGreyboxV3MaterialPalette,
  createMetricBoxGeometry,
  mergeMetricBoxSpecs,
} from './GreyboxV3CheckerMaterialFactory.js';

function addBatchedMesh(THREE, parent, name, specs, material, { castShadow = true, receiveShadow = true, ignorePick = false } = {}) {
  const geo = mergeMetricBoxSpecs(THREE, specs);
  if (!geo) return null;
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (ignorePick) mesh.userData.ftEditorIgnorePick = true;
  parent.add(mesh);
  return mesh;
}

function buildSculptedGroundMesh(THREE, material) {
  const geo = new THREE.PlaneGeometry(GREYBOX_V3_BOUNDS.widthX, GREYBOX_V3_BOUNDS.depthZ, 68, 52);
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

// 统一将平面坐标 [planX, y, planZ] 映射至 Three.js 右手系 [planX, y, 104 - planZ]
function toWorldSpec(s) {
  return { ...s, z: planToWorldZ(s.z) };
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
  const addPlanBatch = (parent, name, planSpecs, mat, opts) => {
    const m = addBatchedMesh(THREE, parent, name, planSpecs.map(toWorldSpec), mat, opts);
    if (m) disposableGeos.push(m.geometry);
    return m;
  };

  // ==================== 1. 地上层地形 / 道路 / B05 南缓坡 / 排洪沟 / 正交双木桥 / 马蹄断崖 ====================
  const groundMesh = buildSculptedGroundMesh(THREE, materials.ground);
  disposableGeos.push(groundMesh.geometry);
  abovegroundGroup.add(groundMesh);

  const roadSpecs = [
    { x: 89, y: 0.04, z: 53, sx: 90, sy: 0.08, sz: 6.4 },
    { x: 60, y: 0.05, z: 53, sx: 22, sy: 0.1, sz: 14 },
  ];
  // B01 干砌石阶（8 级平稳上 +1.6m）
  const st = GREYBOX_V3_LANDMARKS.b01Stairs;
  for (let i = 0; i < 8; i += 1) {
    const t = (i + 0.5) / 8;
    const sy = st.yStart + (st.yEnd - st.yStart) * t;
    roadSpecs.push({ x: st.x, y: sy * 0.5 + 0.04, z: st.zStart + (st.zEnd - st.zStart) * t, sx: st.width, sy: sy + 0.08, sz: (st.zEnd - st.zStart) / 8 + 0.14 });
  }
  // GB-03：B05 南缓坡（6 级平底贴地阶坡平滑由 y=0 升至 +0.8m 接 B05 南门台面，彻底根治孤立悬空歪楔）
  const b05 = GREYBOX_V3_BUILDINGS[0];
  const b05Rad = (b05.rotDeg * Math.PI) / 180;
  const b05Ry = planRotDegToWorldRotY(b05.rotDeg);
  for (let i = 0; i < 6; i += 1) {
    const t = (i + 0.5) / 6;
    const hStep = 0.12 + 0.68 * t;
    const localZ = -b05.d * 0.5 - 3.6 + t * 3.6;
    const wx = b05.x - localZ * Math.sin(b05Rad);
    const wz = b05.z + localZ * Math.cos(b05Rad);
    roadSpecs.push({ x: wx, y: hStep * 0.5, z: wz, sx: 2.8, sy: hStep, sz: 0.72, ry: b05Ry });
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_RoadAndStairs_1DC', roadSpecs, materials.road, { castShadow: false, ignorePick: true });

  // 自然微曲排洪沟冷灰蓝底渠（右手系 +ry = atan2(dz, dx) 精确衔接）
  const gullySpecs = [];
  const gPts = GREYBOX_V3_LANDMARKS.gullyPoints;
  for (let i = 0; i < gPts.length - 1; i += 1) {
    const a = gPts[i]; const b = gPts[i + 1];
    gullySpecs.push({ x: (a.x + b.x) * 0.5, y: -0.62, z: (a.z + b.z) * 0.5, sx: Math.hypot(b.x - a.x, b.z - a.z) + 0.8, sy: 0.12, sz: 4.1, ry: Math.atan2(b.z - a.z, b.x - a.x) });
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_CurvedGully_1DC', gullySpecs, materials.gully, { castShadow: false, ignorePick: true });

  // GB-03：正交稳跨两岸双木简桥（护栏随桥面角度精确旋转偏移）+ 老石井/大灶/绳旗柱
  const woodSpecs = [];
  const landmarkIronSpecs = [];
  for (const br of GREYBOX_V3_LANDMARKS.bridges) {
    const rad = (br.rotDeg * Math.PI) / 180;
    const ry = planRotDegToWorldRotY(br.rotDeg);
    const cosR = Math.cos(rad); const sinR = Math.sin(rad);
    woodSpecs.push({ x: br.x, y: 0.14, z: br.z, sx: br.w, sy: 0.24, sz: br.d, ry });
    for (const sideX of [-1.95, 1.95]) {
      woodSpecs.push({ x: br.x + sideX * cosR, y: 0.68, z: br.z + sideX * sinR, sx: 0.18, sy: 0.9, sz: br.d, ry });
    }
  }
  woodSpecs.push(
    { x: 65, y: 0.55, z: 51, sx: 2.2, sy: 1.1, sz: 2.2 },
    { x: 60, y: 0.65, z: 56, sx: 2.8, sy: 1.3, sz: 2.2 },
    { x: 60, y: 2.2, z: 56, sx: 0.7, sy: 2.0, sz: 0.7 }
  );
  for (const [px, pz] of [[46, 56], [52, 60], [34, 62], [72, 54], [92, 56]]) {
    woodSpecs.push({ x: px, y: sampleGreyboxV3GroundY(px, pz, 'aboveground', 0) + 1.8, z: pz, sx: 0.22, sy: 3.6, sz: 0.22 });
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_BridgesAndProps_1DC', woodSpecs, materials.bridgeWood);

  // 三面合抱马蹄断崖 (+14~22m) + 北坡 17 座低矮乱石坟
  const cliffSpecs = [
    { x: 6, y: 9.0, z: 52, sx: 14, sy: 18, sz: 104 }, { x: 14, y: 6.5, z: 88, sx: 10, sy: 14, sz: 24, ry: 0.22 },
    { x: 14, y: 6.0, z: 16, sx: 10, sy: 13, sz: 24, ry: -0.22 }, { x: 68, y: 10.5, z: 101.5, sx: 124, sy: 21, sz: 7 },
    { x: 112, y: 9.0, z: 92, sx: 24, sy: 18, sz: 16, ry: 0.25 }, { x: 126, y: 9.0, z: 84, sx: 20, sy: 18, sz: 36 },
    { x: 68, y: 8.5, z: 4.5, sx: 124, sy: 17, sz: 10 }, { x: 126, y: 8.0, z: 22, sx: 20, sy: 16, sz: 36 },
  ];
  const cem = GREYBOX_V3_LANDMARKS.northCemetery;
  for (let i = 0; i < 17; i += 1) {
    const row = i < 9 ? 0 : 1; const col = i < 9 ? i : i - 9; const isLinLie = i === 4;
    cliffSpecs.push({ x: isLinLie ? cem.linLieGrave.x : 46 + col * 4.2 + (row === 1 ? 1.8 : 0), y: cem.baseY + (isLinLie ? 0.5 : 0.32), z: isLinLie ? cem.linLieGrave.z : (row === 0 ? 96.5 : 93.5), sx: isLinLie ? 2.4 : 1.8, sy: isLinLie ? 1.0 : 0.65, sz: 1.2 });
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_HorseshoeCliffsAndGraves_1DC', cliffSpecs, materials.cliff);

  // 东大门 (118,53) 嵌崖 4m 防弹翼墙 + 可交互大门扇
  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  const wingSpecs = [
    { x: eg.x, y: 2.6, z: (eg.z + eg.width * 0.5 + eg.northWingEndZ) * 0.5, sx: 1.4, sy: 5.2, sz: eg.northWingEndZ - (eg.z + eg.width * 0.5) },
    { x: eg.x, y: 2.6, z: (eg.z - eg.width * 0.5 + eg.southWingEndZ) * 0.5, sx: 1.4, sy: 5.2, sz: (eg.z - eg.width * 0.5) - eg.southWingEndZ },
    { x: eg.x, y: eg.height + 0.7, z: eg.z, sx: 1.6, sy: 1.4, sz: eg.width + 1.2 },
  ];
  addPlanBatch(abovegroundGroup, 'GreyboxV3_EastGateWings_Embed4m_1DC', wingSpecs, materials.gateRed);
  for (const w of wingSpecs) pushPlanBox(cameraWallBoxes, w.x, w.y, w.z, w.sx, w.sy, w.sz);

  const eastGateLeafGeo = createMetricBoxGeometry(THREE, 0.5, eg.height, eg.width);
  disposableGeos.push(eastGateLeafGeo);
  const eastGateDoorMesh = new THREE.Mesh(eastGateLeafGeo, materials.gateRed);
  eastGateDoorMesh.name = 'EAST_GATE_钢骨村东大门';
  eastGateDoorMesh.position.set(eg.x, eg.height * 0.5, planToWorldZ(eg.z));
  eastGateDoorMesh.castShadow = true;
  eastGateDoorMesh.receiveShadow = true;
  eastGateDoorMesh.userData.ftPickable = true;
  abovegroundGroup.add(eastGateDoorMesh);
  addLabel('东大门 118,53', eg.x, 6.0, eg.z, 'aboveground', '#ef4444');

  // ==================== 2. 地上 12 栋空心可进白模建筑（右手系正旋 +rotDeg，12 DC + 家具 1 DC） ====================
  const allFurnitureSpecs = [];
  for (const b of GREYBOX_V3_BUILDINGS) {
    const ry = planRotDegToWorldRotY(b.rotDeg);
    const segs = buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings);
    // 局部平面 +lz 朝北 => Three.js 局部 -lz 朝北（严格保持右手系正法线，0 负缩放）
    const localBoxSpecs = segs.map((s) => ({ x: s.lx, y: s.ly, z: -s.lz, sx: s.sx, sy: s.sy, sz: s.sz }));
    localBoxSpecs.push({ x: 0, y: 0.05, z: 0, sx: b.w, sy: 0.1, sz: b.d }, { x: 0, y: b.h + 0.12, z: 0, sx: b.w + 0.4, sy: 0.24, sz: b.d + 0.4 });
    if (b.hasSecondFloor) {
      const py = b.h + 0.72;
      // B05 二层围栏：西侧南段留铁梯上口（对应 local plan lz=-2.35 => threeZ=+2.35）
      localBoxSpecs.push(
        { x: 0, y: py, z: -b.d * 0.5 + 0.15, sx: b.w, sy: 1.0, sz: 0.25 },
        { x: 0, y: py, z: b.d * 0.5 - 0.15, sx: b.w, sy: 1.0, sz: 0.25 },
        { x: b.w * 0.5 - 0.15, y: py, z: 0, sx: 0.25, sy: 1.0, sz: b.d },
        { x: -b.w * 0.5 + 0.15, y: py, z: -1.1, sx: 0.25, sy: 1.0, sz: b.d * 0.64 }
      );
    }
    const geo = mergeMetricBoxSpecs(THREE, localBoxSpecs);
    if (!geo) continue;
    disposableGeos.push(geo);
    const mesh = new THREE.Mesh(geo, materials.building);
    mesh.name = `${b.id}_${b.name.replace(/^[BE]\d+\s*/, '')}`;
    mesh.position.set(b.x, b.baseY, planToWorldZ(b.z));
    mesh.rotation.y = ry;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isBuilding = true;
    mesh.userData.ftPickable = true;
    mesh.userData.gameObject = { name: mesh.name, components: [{ componentType: 'GreyboxV3Building', buildingId: b.id, dims: `${b.w}x${b.d}x${b.h}`, rotDeg: b.rotDeg, enabled: true }] };
    abovegroundGroup.add(mesh);
    pickableBuildings.push(mesh);
    addLabel(`${b.id} (${b.rotDeg >= 0 ? '+' : ''}${b.rotDeg}°)`, b.x, b.baseY + b.h + (b.hasSecondFloor ? 2.2 : 1.3), b.z, 'aboveground');

    const rad = (b.rotDeg * Math.PI) / 180;
    const cosR = Math.cos(rad); const sinR = Math.sin(rad);
    for (const f of b.furniture || []) {
      allFurnitureSpecs.push({ x: b.x + f.lx * cosR - f.lz * sinR, y: b.baseY + f.h * 0.5 + 0.1, z: b.z + f.lx * sinR + f.lz * cosR, sx: f.w, sy: f.h, sz: f.d, ry });
    }
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_InteriorFurniture_1DC', allFurnitureSpecs, materials.furniture);

  // GB-03：B05 西梯贴西墙南实墙段（彻底让开西门洞！）+ 东南铁栅暗涵 + 东南荒坡 4.5×4.5m 天窗铁栅井 (104,40)
  const lad = GREYBOX_V3_LANDMARKS.b05Ladder;
  const b05Cos = Math.cos(b05Rad); const b05Sin = Math.sin(b05Rad);
  const ladPoint = (dlx, dlz) => ({ x: b05.x + (lad.localX + dlx) * b05Cos - (lad.localZ + dlz) * b05Sin, z: b05.z + (lad.localX + dlx) * b05Sin + (lad.localZ + dlz) * b05Cos });
  const railL = ladPoint(0, -0.34); const railR = ladPoint(0, 0.34); const ladMid = ladPoint(0, 0);
  landmarkIronSpecs.push(
    { x: railL.x, y: (lad.bottomY + lad.topY) * 0.5, z: railL.z, sx: 0.1, sy: lad.topY - lad.bottomY, sz: 0.1, ry: b05Ry },
    { x: railR.x, y: (lad.bottomY + lad.topY) * 0.5, z: railR.z, sx: 0.1, sy: lad.topY - lad.bottomY, sz: 0.1, ry: b05Ry }
  );
  for (let r = 0; r < 9; r += 1) landmarkIronSpecs.push({ x: ladMid.x, y: lad.bottomY + 0.38 + r * 0.44, z: ladMid.z, sx: 0.08, sy: 0.08, sz: 0.72, ry: b05Ry });
  for (let k = -2; k <= 2; k += 1) {
    landmarkIronSpecs.push(
      { x: 115.2, y: 0.4, z: 25 + k * 0.85, sx: 0.16, sy: 2.2, sz: 0.16 },
      { x: 104 + k * 0.95, y: 0.34, z: 40, sx: 0.18, sy: 0.2, sz: 4.5 },
      { x: 104, y: 0.34, z: 40 + k * 0.95, sx: 4.5, sy: 0.2, sz: 0.18 }
    );
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_AbovegroundIronGrates_1DC', landmarkIronSpecs, materials.ironBar);

  // 4 处垂直投影对齐标记块（青/紫标记 + 透视激光柱）
  const cyanSpecs = []; const purpleSpecs = [];
  for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
    const sz = al.grateSize ? al.grateSize + 0.6 : 2.2;
    (al.code === '③' ? purpleSpecs : cyanSpecs).push({ x: al.x, y: al.aboveY + 0.05, z: al.z, sx: sz, sy: 0.12, sz });
    addLabel(al.label, al.x, al.aboveY + 2.4, al.z, 'aboveground', al.colorHex);
    const colGeo = new THREE.CylinderGeometry(0.28, 0.28, 12.0, 10, 1, true);
    disposableGeos.push(colGeo);
    const beam = new THREE.Mesh(colGeo, materials.xrayBeam);
    beam.position.set(al.x, (al.aboveY + al.underY) * 0.5, planToWorldZ(al.z));
    beam.userData.ftEditorIgnorePick = true;
    xrayGroup.add(beam);
  }
  addPlanBatch(abovegroundGroup, 'GreyboxV3_VerticalAlignCyan_1DC', cyanSpecs, materials.shaftCyan, { castShadow: false });
  addPlanBatch(abovegroundGroup, 'GreyboxV3_VerticalAlignPurple_1DC', purpleSpecs, materials.shaftPurple, { castShadow: false });

  // ==================== 3. 地下层 U1~U5 完整鼠巢迷宫（右手系 planToWorldZ 对齐，<= 10 DC） ====================
  const underWallSpecs = []; const underFloorSpecs = []; const underIronSpecs = []; const underRedSpecs = []; const ratSpecs = [];
  for (const r of GREYBOX_V3_UNDERGROUND_ROOMS) {
    const segs = buildHollowWallSegments(r.w, r.d, r.h, 0.35, r.openings);
    for (const s of segs) {
      underWallSpecs.push({ x: r.x + s.lx, y: r.baseY + s.ly, z: r.z + s.lz, sx: s.sx, sy: s.sy, sz: s.sz });
      if (s.solid) pushPlanBox(underCameraBoxes, r.x + s.lx, r.baseY + s.ly, r.z + s.lz, s.sx, s.sy, s.sz);
    }
    underFloorSpecs.push({ x: r.x, y: r.baseY - 0.15, z: r.z, sx: r.w + 0.4, sy: 0.3, sz: r.d + 0.4 });
    if (r.id === 'U4') {
      const cy = r.baseY + r.h + 0.15;
      underWallSpecs.push(
        { x: 104, y: cy, z: 46.125, sx: 20.4, sy: 0.3, sz: 7.75 },
        { x: 104, y: cy, z: 33.875, sx: 20.4, sy: 0.3, sz: 7.75 },
        { x: 97.875, y: cy, z: 40, sx: 7.75, sy: 0.3, sz: 4.5 },
        { x: 110.125, y: cy, z: 40, sx: 7.75, sy: 0.3, sz: 4.5 }
      );
    } else {
      underWallSpecs.push({ x: r.x, y: r.baseY + r.h + 0.15, z: r.z, sx: r.w + 0.4, sy: 0.3, sz: r.d + 0.4 });
    }
    addLabel(r.name, r.x, r.baseY + r.h - 0.55, r.z, 'underground', '#38bdf8');
  }

  // GB-07：U1 南拱门(x∈[60,64.2], z=74) → U2-A 西拱门(x=65, z∈[69,73]) 实墙围合转角连通廊（宽 >=4.0m，0 穿墙漏风）
  underWallSpecs.push(
    { x: 59.7, y: -4.5, z: 71.3, sx: 0.35, sy: 4.0, sz: 5.8 }, // 过渡廊西墙
    { x: 62.4, y: -4.5, z: 68.4, sx: 5.6, sy: 4.0, sz: 0.35 }, // 过渡廊南墙
    { x: 62.4, y: -2.45, z: 71.3, sx: 5.6, sy: 0.3, sz: 5.8 } // 过渡廊顶棚
  );
  underFloorSpecs.push(
    { x: 62.5, y: -6.45, z: 71.3, sx: 5.8, sy: 0.3, sz: 5.8 }, // 过渡廊平顺地坪
    { x: 62.5, y: -6.22, z: 73.2, sx: 4.8, sy: 0.28, sz: 2.2 }, // U1->过渡廊台阶
    { x: 65.5, y: -6.68, z: 71.0, sx: 2.4, sy: 0.28, sz: 4.8 }, // 过渡廊->U2-A 台阶
    { x: 66.5, y: -6.45, z: 81.0, sx: 3.2, sy: 0.25, sz: 4.0, rz: -0.22 },
    { x: 86.2, y: -7.2, z: 71.0, sx: 3.0, sy: 0.25, sz: 5.6, rz: -0.2 },
    { x: 87.8, y: -6.5, z: 79.0, sx: 2.8, sy: 1.8, sz: 11.0 }
  );
  for (const [cx, cz] of [[99, 45], [109, 45], [99, 35], [109, 35]]) {
    underWallSpecs.push({ x: cx, y: -8.0 + 2.9, z: cz, sx: 1.1, sy: 5.8, sz: 1.1 });
    pushPlanBox(underCameraBoxes, cx, -8.0 + 2.9, cz, 1.1, 5.8, 1.1);
  }
  underIronSpecs.push({ x: 104, y: -7.96, z: 40, sx: 14.0, sy: 0.08, sz: 1.6 }, { x: 104, y: -7.96, z: 40, sx: 1.6, sy: 0.08, sz: 14.0 });
  // GB-04：U4 天窗洞口补齐横竖粗锈铁栅条（仰望清晰透亮无深灰圆饼！）
  for (let k = -2; k <= 2; k += 1) {
    underIronSpecs.push(
      { x: 104 + k * 0.92, y: -2.18, z: 40, sx: 0.14, sy: 0.14, sz: 4.5 },
      { x: 104, y: -2.18, z: 40 + k * 0.92, sx: 4.5, sy: 0.14, sz: 0.14 }
    );
  }
  for (let i = 0; i < 9; i += 1) underIronSpecs.push({ x: 97.1, y: -5.9, z: 54.6 + i * 0.48, sx: 0.1, sy: 1.5, sz: 0.08 });
  for (let i = -5; i <= 5; i += 1) underIronSpecs.push({ x: 94 + i * 0.56, y: -5.6, z: 86.0, sx: 0.14, sy: 3.8, sz: 0.14 });
  for (let d = 1; d <= 5; d += 1) {
    const vz = 86 + d * 6.0;
    underWallSpecs.push({ x: 94 - 4.8 - d * 0.6, y: -5.5, z: vz, sx: 1.2, sy: 7.0, sz: 2.0 }, { x: 94 + 4.8 + d * 0.6, y: -5.5, z: vz, sx: 1.2, sy: 7.0, sz: 2.0 }, { x: 94, y: -1.8, z: vz, sx: 11 + d * 1.4, sy: 1.0, sz: 1.6 });
  }
  for (let i = -7; i <= 7; i += 1) underIronSpecs.push({ x: 114.0, y: -5.8, z: 40 + i * 0.56, sx: 0.16, sy: 4.4, sz: 0.16 });
  for (let d = 1; d <= 5; d += 1) {
    const vx = 114 + d * 6.2;
    underWallSpecs.push({ x: vx, y: -5.2, z: 40 - 6.0 - d * 0.7, sx: 2.0, sy: 8.5, sz: 1.4 }, { x: vx, y: -5.2, z: 40 + 6.0 + d * 0.7, sx: 2.0, sy: 8.5, sz: 1.4 }, { x: vx, y: -0.8, z: 40, sx: 1.8, sy: 1.2, sz: 13.5 + d * 1.6 });
  }
  addLabel('VISTA-1 深渊铁栅', 94, -4.1, 85.4, 'underground', '#38bdf8');
  addLabel('VISTA-2 深渊窗', 113.2, -3.5, 40, 'underground', '#38bdf8');

  underRedSpecs.push({ x: 94.5, y: -6.95, z: 75.5, sx: 0.85, sy: 1.1, sz: 0.85 }, { x: 98.2, y: -6.95, z: 73.2, sx: 0.85, sy: 1.1, sz: 0.85 });
  for (const [rx, ry, rz] of [[72, -6.4, 71], [79, -6.4, 70.5], [75, -6.4, 81.5], [93, -7.1, 78], [97, -7.1, 76], [101, -7.1, 78], [96, -7.1, 72.5]]) {
    ratSpecs.push({ x: rx, y: ry, z: rz, sx: 0.75, sy: 0.65, sz: 1.3 });
  }
  for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
    if (!al.interactable) continue;
    underIronSpecs.push({ x: al.x, y: al.underY + 2.0, z: al.z, sx: 0.8, sy: 4.0, sz: 0.16 });
    addLabel(al.label, al.x, al.underY + 3.1, al.z, 'underground', al.colorHex);
  }
  for (const [name, specs, mat, cast] of [
    ['GreyboxV3_UndergroundWallsAndVistas_1DC', underWallSpecs, materials.undergroundWall, true],
    ['GreyboxV3_UndergroundFloors_1DC', underFloorSpecs, materials.undergroundFloor, false],
    ['GreyboxV3_UndergroundIronBars_1DC', underIronSpecs, materials.ironBar, false],
    ['GreyboxV3_UndergroundBarrels_1DC', underRedSpecs, materials.gateRed, true],
    ['GreyboxV3_UndergroundRatSilhouettes_1DC', ratSpecs, materials.ratSilhouette, true],
  ]) addPlanBatch(undergroundGroup, name, specs, mat, { castShadow: cast });

  const bossGeo = createMetricBoxGeometry(THREE, 2.6, 2.3, 4.2);
  disposableGeos.push(bossGeo);
  const bossMesh = new THREE.Mesh(bossGeo, materials.bossSilhouette);
  bossMesh.name = 'GreyboxV3_U4_GiantRatBossPlaceholder';
  bossMesh.position.set(104.0, -6.85, planToWorldZ(37.5));
  bossMesh.castShadow = true;
  undergroundGroup.add(bossMesh);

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

  const u5DoorGeo = createMetricBoxGeometry(THREE, 3.0, 3.2, 0.3);
  disposableGeos.push(u5DoorGeo);
  const u5DoorMesh = new THREE.Mesh(u5DoorGeo, materials.shaftPurple);
  u5DoorMesh.name = 'GreyboxV3_U4_U5_PostBossDoor';
  u5DoorMesh.position.set(103.0, -6.4, planToWorldZ(50.0));
  undergroundGroup.add(u5DoorMesh);

  const underLights = new THREE.Group();
  const skylightPt = new THREE.PointLight(0x88ccff, 58, 36, 1.25);
  skylightPt.position.set(104.0, -2.5, planToWorldZ(40.0));
  underLights.add(skylightPt);
  for (const [lx, ly, lz, intensity] of [[58.5, -2.8, 79.5, 22], [75.5, -3.6, 71.0, 24], [96.0, -3.4, 77.0, 36], [101.5, -4.2, 57.0, 22]]) {
    const pt = new THREE.PointLight(0xf6b352, intensity, 26, 1.35);
    pt.position.set(lx, ly, planToWorldZ(lz));
    underLights.add(pt);
  }
  undergroundGroup.add(underLights);

  return {
    rootGroup, abovegroundGroup, undergroundGroup, labelsGroup, xrayGroup, eastGateDoorMesh, u5DoorMesh,
    pickableBuildings, cameraWallBoxes, underCameraBoxes,
    setLabelsVisible(visible) { labelsGroup.visible = Boolean(visible); },
    setLayerMode(layer, xray = false) {
      xrayGroup.visible = Boolean(xray);
      abovegroundGroup.visible = xray || layer === 'aboveground';
      undergroundGroup.visible = xray || layer === 'underground';
      for (const sp of disposableSprites) sp.visible = xray || sp.userData.layer === layer;
    },
    setEastGateOpen(open) { eastGateDoorMesh.position.z = planToWorldZ(open ? eg.z + eg.width * 0.92 : eg.z); },
    setU5DoorOpen(open) { u5DoorMesh.position.x = open ? 105.6 : 103.0; },
    dispose() {
      palette.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const sp of disposableSprites) { sp.material.map?.dispose(); sp.material.dispose(); }
      disposableGeos.length = 0; disposableSprites.length = 0;
    },
  };
}
