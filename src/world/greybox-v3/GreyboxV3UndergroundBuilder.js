// GreyboxV3UndergroundBuilder.js — 决策 #93 Step 2.1（地下 U1~U5 拱肋粗管 + U4 柱墩铁箍/井字粗梁/不规则天窗/深渊巨管，<= 260L）。
// 严格遵循右手系 planToWorldZ(z) = 104 - z，全部静态构件按材质合批控制在 <= 10 DC。

import {
  GREYBOX_V3_UNDERGROUND_ROOMS,
  GREYBOX_V3_VERTICAL_ALIGNMENTS,
  buildHollowWallSegments,
  planToWorldZ,
} from './SteelboneV3GreyboxSpec.js';
import { createMetricBoxGeo, mergeMetricPrimitives } from './GreyboxV3PrimitiveGeometry.js';

function addUnderBatch(THREE, parent, name, planSpecs, material, disposableGeos, castShadow = true) {
  const worldSpecs = planSpecs.map((s) => ({ ...s, z: planToWorldZ(s.z) }));
  const geo = mergeMetricPrimitives(THREE, worldSpecs);
  if (!geo) return null;
  disposableGeos.push(geo);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function buildGreyboxV3Underground(THREE, undergroundGroup, materials, { addLabel, disposableGeos, underCameraBoxes, pushPlanBox }) {
  const wallSpecs = [];
  const floorSpecs = [];
  const ironSpecs = [];
  const redSpecs = [];
  const ratSpecs = [];
  const lanternSpecs = [];

  for (const r of GREYBOX_V3_UNDERGROUND_ROOMS) {
    const segs = buildHollowWallSegments(r.w, r.d, r.h, 0.35, r.openings);
    for (const s of segs) {
      wallSpecs.push({ x: r.x + s.lx, y: r.baseY + s.ly, z: r.z + s.lz, sx: s.sx, sy: s.sy, sz: s.sz });
      if (s.solid) pushPlanBox(underCameraBoxes, r.x + s.lx, r.baseY + s.ly, r.z + s.lz, s.sx, s.sy, s.sz);
    }
    floorSpecs.push({ x: r.x, y: r.baseY - 0.15, z: r.z, sx: r.w + 0.4, sy: 0.3, sz: r.d + 0.4 });
    if (r.id === 'U4') {
      const cy = r.baseY + r.h + 0.15;
      // U4 顶板留 4.5×4.5m 天窗破洞 + 贴顶齐平的 4 处不规则断裂缺角混凝土（零下垂悬空块！）
      wallSpecs.push(
        { x: 104, y: cy, z: 46.125, sx: 20.4, sy: 0.3, sz: 7.75 },
        { x: 104, y: cy, z: 33.875, sx: 20.4, sy: 0.3, sz: 7.75 },
        { x: 97.875, y: cy, z: 40, sx: 7.75, sy: 0.3, sz: 4.5 },
        { x: 110.125, y: cy, z: 40, sx: 7.75, sy: 0.3, sz: 4.5 },
        { x: 102.05, y: cy, z: 42.05, sx: 1.1, sy: 0.32, sz: 1.1, ry: 0.78 },
        { x: 105.95, y: cy, z: 42.05, sx: 1.0, sy: 0.32, sz: 0.9, ry: 0.65 },
        { x: 102.05, y: cy, z: 37.95, sx: 0.95, sy: 0.32, sz: 1.05, ry: 0.85 },
        { x: 105.95, y: cy, z: 37.95, sx: 1.15, sy: 0.32, sz: 0.95, ry: 0.72 }
      );
    } else {
      wallSpecs.push({ x: r.x, y: r.baseY + r.h + 0.15, z: r.z, sx: r.w + 0.4, sy: 0.3, sz: r.d + 0.4 });
    }
    addLabel(r.name, r.x, r.baseY + r.h - 0.55, r.z, 'underground', '#38bdf8');
  }

  // GB-07：U1 南拱门 → U2-A 西拱门实墙围合宽过渡廊
  wallSpecs.push(
    { x: 59.7, y: -4.5, z: 71.3, sx: 0.35, sy: 4.0, sz: 5.8 },
    { x: 62.4, y: -4.5, z: 68.4, sx: 5.6, sy: 4.0, sz: 0.35 },
    { x: 62.4, y: -2.45, z: 71.3, sx: 5.6, sy: 0.3, sz: 5.8 }
  );
  floorSpecs.push(
    { x: 62.5, y: -6.45, z: 71.3, sx: 5.8, sy: 0.3, sz: 5.8 },
    { x: 62.5, y: -6.22, z: 73.2, sx: 4.8, sy: 0.28, sz: 2.2 },
    { x: 65.5, y: -6.68, z: 71.0, sx: 2.4, sy: 0.28, sz: 4.8 },
    { x: 66.5, y: -6.45, z: 81.0, sx: 3.2, sy: 0.25, sz: 4.0, rz: -0.22 },
    { x: 86.2, y: -7.2, z: 71.0, sx: 3.0, sy: 0.25, sz: 5.6, rz: -0.2 },
    { x: 87.8, y: -6.5, z: 79.0, sx: 2.8, sy: 1.8, sz: 11.0 }
  );

  // ==================== Step 2.1：U2 / U3 混凝土顶部拱肋横梁 + 侧墙粗管道圆柱 ====================
  for (const ax of [68, 72.5, 77, 81.5]) {
    wallSpecs.push(
      { x: ax, y: -3.28, z: 71.0, sx: 0.45, sy: 0.55, sz: 5.8 },
      { kind: 'wedge', x: ax, y: -3.72, z: 73.3, sx: 0.85, sy: 0.85, sz: 0.45, ry: Math.PI * 0.5 },
      { kind: 'wedge', x: ax, y: -3.72, z: 68.7, sx: 0.85, sy: 0.85, sz: 0.45, ry: -Math.PI * 0.5 }
    );
  }
  for (const uz of [71.5, 76.5, 81.5]) {
    wallSpecs.push(
      { x: 96.0, y: -3.05, z: uz, sx: 19.6, sy: 0.65, sz: 0.55 },
      { x: 86.4, y: -5.1, z: uz, sx: 0.65, sy: 4.5, sz: 0.55 },
      { x: 105.6, y: -5.1, z: uz, sx: 0.65, sy: 4.5, sz: 0.55 }
    );
  }
  // 侧墙水平工业粗管道（U2-A 南北壁 + U3 东西壁 + U3->U4 走廊顶壁）
  ironSpecs.push(
    { kind: 'cyl', x: 75.5, y: -4.15, z: 73.5, r: 0.28, h: 20.0, seg: 10, rz: Math.PI * 0.5 },
    { kind: 'cyl', x: 75.5, y: -4.75, z: 73.5, r: 0.2, h: 20.0, seg: 10, rz: Math.PI * 0.5 },
    { kind: 'cyl', x: 105.4, y: -4.1, z: 77.0, r: 0.34, h: 17.0, seg: 10, rx: Math.PI * 0.5 },
    { kind: 'cyl', x: 105.4, y: -4.9, z: 77.0, r: 0.24, h: 17.0, seg: 10, rx: Math.PI * 0.5 },
    { kind: 'cyl', x: 86.5, y: -3.85, z: 77.0, r: 0.3, h: 17.0, seg: 10, rx: Math.PI * 0.5 },
    { kind: 'cyl', x: 91.5, y: -4.4, z: 59.0, r: 0.26, h: 17.0, seg: 10, rx: Math.PI * 0.5 }
  );

  // ==================== Step 2.1：U4 20m Boss 厅 四粗柱(墩台+柱帽+铁箍) + 顶面井字粗横梁 + 凹陷十字排水沟 ====================
  for (const [cx, cz] of [[99, 45], [109, 45], [99, 35], [109, 35]]) {
    wallSpecs.push(
      { x: cx, y: -8.0 + 2.9, z: cz, sx: 1.12, sy: 5.8, sz: 1.12 }, // 柱身
      { x: cx, y: -8.0 + 0.42, z: cz, sx: 1.65, sy: 0.84, sz: 1.65 }, // 阶梯柱脚墩台
      { x: cx, y: -8.0 + 0.96, z: cz, sx: 1.38, sy: 0.28, sz: 1.38 },
      { x: cx, y: -2.42, z: cz, sx: 1.62, sy: 0.45, sz: 1.62 } // 顶部柱帽托座
    );
    // 铁箍环（每柱上下 3 道深冷钢箍）
    for (const hy of [-6.6, -5.0, -3.4]) {
      ironSpecs.push({ x: cx, y: hy, z: cz, sx: 1.24, sy: 0.16, sz: 1.24 });
    }
    pushPlanBox(underCameraBoxes, cx, -8.0 + 2.9, cz, 1.12, 5.8, 1.12);
  }
  // 顶面井字粗大混凝土横梁（纵横交错贯穿四柱与外墙，还原图04电影级混凝土井字顶结构！）
  wallSpecs.push(
    { x: 99, y: -2.55, z: 40, sx: 0.78, sy: 0.72, sz: 19.8 },
    { x: 109, y: -2.55, z: 40, sx: 0.78, sy: 0.72, sz: 19.8 },
    { x: 104, y: -2.55, z: 45, sx: 19.8, sy: 0.72, sz: 0.78 },
    { x: 104, y: -2.55, z: 35, sx: 19.8, sy: 0.72, sz: 0.78 }
  );

  // 凹陷十字铸铁排水沟（外沿石框 + 内部横竖肋格栅条）
  wallSpecs.push(
    { x: 104, y: -7.95, z: 41.0, sx: 14.4, sy: 0.14, sz: 0.22 },
    { x: 104, y: -7.95, z: 39.0, sx: 14.4, sy: 0.14, sz: 0.22 },
    { x: 105.0, y: -7.95, z: 40, sx: 0.22, sy: 0.14, sz: 14.4 },
    { x: 103.0, y: -7.95, z: 40, sx: 0.22, sy: 0.14, sz: 14.4 }
  );
  ironSpecs.push(
    { x: 104, y: -7.97, z: 40, sx: 14.0, sy: 0.08, sz: 1.7 },
    { x: 104, y: -7.97, z: 40, sx: 1.7, sy: 0.08, sz: 14.0 }
  );
  for (let i = -6; i <= 6; i += 1) {
    ironSpecs.push(
      { x: 104 + i * 1.05, y: -7.91, z: 40, sx: 0.12, sy: 0.06, sz: 1.75 },
      { x: 104, y: -7.91, z: 40 + i * 1.05, sx: 1.75, sy: 0.06, sz: 0.12 }
    );
  }
  // U4 墙面 4 盏暖笼壁灯点睛（与冷蓝天窗光形成图04冷暖对比）
  for (const [lx, ly, lz] of [[94.4, -4.6, 44], [94.4, -4.6, 36], [104, -4.6, 30.5], [104, -4.6, 49.5]]) {
    lanternSpecs.push({ kind: 'cyl', x: lx, y: ly, z: lz, r: 0.18, h: 0.38, seg: 8 });
  }

  // GB-04：U4 天窗洞口横竖粗锈铁栅条
  for (let k = -2; k <= 2; k += 1) {
    ironSpecs.push(
      { x: 104 + k * 0.92, y: -2.18, z: 40, sx: 0.14, sy: 0.14, sz: 4.5 },
      { x: 104, y: -2.18, z: 40 + k * 0.92, sx: 4.5, sy: 0.14, sz: 0.14 }
    );
  }
  // U3->U4 东壁 U5 窥视格栅
  for (let i = 0; i < 9; i += 1) ironSpecs.push({ x: 97.1, y: -5.9, z: 54.6 + i * 0.48, sx: 0.1, sy: 1.5, sz: 0.08 });

  // VISTA-1（U3 北栅）与 VISTA-2（U4 东大栅）+ 栅外幽暗巨管/拱肋纵深剪影
  for (let i = -5; i <= 5; i += 1) ironSpecs.push({ x: 94 + i * 0.56, y: -5.6, z: 86.0, sx: 0.14, sy: 3.8, sz: 0.14 });
  for (let d = 1; d <= 5; d += 1) {
    const vz = 86 + d * 6.0;
    wallSpecs.push(
      { x: 94 - 4.8 - d * 0.6, y: -5.5, z: vz, sx: 1.2, sy: 7.0, sz: 2.0 },
      { x: 94 + 4.8 + d * 0.6, y: -5.5, z: vz, sx: 1.2, sy: 7.0, sz: 2.0 },
      { x: 94, y: -1.8, z: vz, sx: 11 + d * 1.4, sy: 1.0, sz: 1.6 }
    );
    ironSpecs.push({ kind: 'cyl', x: 94, y: -6.2 - d * 0.35, z: vz, r: 0.65, h: 12 + d * 1.4, seg: 10, rz: Math.PI * 0.5 });
  }
  for (let i = -7; i <= 7; i += 1) ironSpecs.push({ x: 114.0, y: -5.8, z: 40 + i * 0.56, sx: 0.16, sy: 4.4, sz: 0.16 });
  for (let d = 1; d <= 5; d += 1) {
    const vx = 114 + d * 6.2;
    wallSpecs.push(
      { x: vx, y: -5.2, z: 40 - 6.0 - d * 0.7, sx: 2.0, sy: 8.5, sz: 1.4 },
      { x: vx, y: -5.2, z: 40 + 6.0 + d * 0.7, sx: 2.0, sy: 8.5, sz: 1.4 },
      { x: vx, y: -0.8, z: 40, sx: 1.8, sy: 1.2, sz: 13.5 + d * 1.6 }
    );
    ironSpecs.push({ kind: 'cyl', x: vx, y: -5.8 - d * 0.35, z: 40, r: 0.78, h: 13 + d * 1.5, seg: 10, rx: Math.PI * 0.5 });
  }
  addLabel('VISTA-1 深渊铁栅', 94, -4.1, 85.4, 'underground', '#38bdf8');
  addLabel('VISTA-2 深渊窗', 113.2, -3.5, 40, 'underground', '#38bdf8');

  // 诱爆油桶圆柱 + 鼠群剪影 + 3 处梯井铁梯
  redSpecs.push(
    { kind: 'cyl', x: 94.5, y: -6.95, z: 75.5, r: 0.42, h: 1.12, seg: 10 },
    { kind: 'cyl', x: 98.2, y: -6.95, z: 73.2, r: 0.42, h: 1.12, seg: 10 }
  );
  for (const [rx, ry, rz] of [[72, -6.4, 71], [79, -6.4, 70.5], [75, -6.4, 81.5], [93, -7.1, 78], [97, -7.1, 76], [101, -7.1, 78], [96, -7.1, 72.5]]) {
    ratSpecs.push({ x: rx, y: ry, z: rz, sx: 0.75, sy: 0.65, sz: 1.3 });
  }
  for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
    if (!al.interactable) continue;
    ironSpecs.push({ x: al.x, y: al.underY + 2.0, z: al.z, sx: 0.8, sy: 4.0, sz: 0.16 });
    addLabel(al.label, al.x, al.underY + 3.1, al.z, 'underground', al.colorHex);
  }

  for (const [name, specs, mat, cast] of [
    ['GreyboxV3_UndergroundWallsAndRibs_1DC', wallSpecs, materials.undergroundWall, true],
    ['GreyboxV3_UndergroundFloors_1DC', floorSpecs, materials.undergroundFloor, false],
    ['GreyboxV3_UndergroundPipesAndIronBars_1DC', ironSpecs, materials.ironBar, false],
    ['GreyboxV3_UndergroundBarrels_1DC', redSpecs, materials.gateRed, true],
    ['GreyboxV3_UndergroundRatSilhouettes_1DC', ratSpecs, materials.ratSilhouette, true],
    ['GreyboxV3_UndergroundWallLanterns_1DC', lanternSpecs, materials.lanternGlow, false],
  ]) addUnderBatch(THREE, undergroundGroup, name, specs, mat, disposableGeos, cast);

  // 巨鼠 Boss 体块剪影（俯身兽头斜楔 + 长尾圆柱，压低身姿更具扑击压迫感）
  const bossGeo = mergeMetricPrimitives(THREE, [
    { x: 0, y: 1.0, z: 0, sx: 2.4, sy: 1.9, sz: 3.4 },
    { kind: 'wedge', x: 0, y: 1.15, z: -2.35, sx: 1.5, sy: 1.2, sz: 1.5, ry: Math.PI * 0.5 },
    { kind: 'cyl', x: 0, y: 0.45, z: 2.35, rt: 0.14, rb: 0.34, h: 2.2, seg: 8, rx: 1.35 },
  ]);
  disposableGeos.push(bossGeo);
  const bossMesh = new THREE.Mesh(bossGeo, materials.bossSilhouette);
  bossMesh.name = 'GreyboxV3_U4_GiantRatBossPlaceholder';
  bossMesh.position.set(104.0, -8.0, planToWorldZ(37.5));
  bossMesh.castShadow = true;
  undergroundGroup.add(bossMesh);

  const u5DoorGeo = createMetricBoxGeo(THREE, 3.0, 3.2, 0.3);
  disposableGeos.push(u5DoorGeo);
  const u5DoorMesh = new THREE.Mesh(u5DoorGeo, materials.shaftPurple);
  u5DoorMesh.name = 'GreyboxV3_U4_U5_PostBossDoor';
  u5DoorMesh.position.set(103.0, -6.4, planToWorldZ(50.0));
  undergroundGroup.add(u5DoorMesh);

  return { u5DoorMesh };
}
