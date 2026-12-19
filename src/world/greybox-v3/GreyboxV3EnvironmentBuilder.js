// GreyboxV3EnvironmentBuilder.js — 决策 #93 Step 2.1（阶梯斜坡马蹄断崖 / 干砌石台地 / 6m东大门防线 / 凹槽河道与广场烟火道具，<= 420L）。
// 严格遵循右手系 worldZ = planToWorldZ(planZ) = 104 - planZ，按材质桶合并为 1 DC/类，总增耗严控 <= 12 DC。

import {
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_LANDMARKS,
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
  sampleGullyCenterZ,
} from './SteelboneV3GreyboxSpec.js';
import { mergeMetricPrimitives } from './GreyboxV3PrimitiveGeometry.js';

function planSpecToWorld(s) {
  return { ...s, z: planToWorldZ(s.z) };
}

function addPrimitiveBatch(THREE, parent, name, planSpecs, material, disposableGeos, { castShadow = true, receiveShadow = true, ignorePick = false } = {}) {
  const geo = mergeMetricPrimitives(THREE, planSpecs.map(planSpecToWorld));
  if (!geo) return null;
  disposableGeos.push(geo);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (ignorePick) mesh.userData.ftEditorIgnorePick = true;
  parent.add(mesh);
  return mesh;
}

// 生成 3~4 级错落阶梯斜坡断崖段（每段由宽基底+向上层层内收斜楔组成，彻底告别 90° 垂直大黑块！）
function pushTieredCliffBand(specs, { x, z, len, baseDepth, baseH, tiers = 4, facing = 'E', yaw = 0 }) {
  // facing: 'E'(面向+X, ry=0), 'S'(面向-planZ=>Three +Z, ry=-PI/2), 'N'(面向+planZ=>Three -Z, ry=+PI/2), 'W'(面向-X, ry=PI)
  const dirMap = { E: { rx: 1, rz: 0, ry: 0 }, W: { rx: -1, rz: 0, ry: Math.PI }, S: { rx: 0, rz: -1, ry: -Math.PI * 0.5 }, N: { rx: 0, rz: 1, ry: Math.PI * 0.5 } };
  const d = dirMap[facing];
  const stepH = baseH / tiers;
  for (let t = 0; t < tiers; t += 1) {
    const k = 1 - t * 0.2;
    const depth = baseDepth * k;
    const backOffset = (baseDepth - depth) * 0.5;
    const cx = x - d.rx * backOffset;
    const cz = z - d.rz * backOffset;
    const cy = t * stepH + stepH * 0.5;
    // 主阶梯岩块
    const isEW = facing === 'E' || facing === 'W';
    specs.push({
      x: cx, y: cy, z: cz,
      sx: isEW ? depth * 0.62 : len * (1 - t * 0.03),
      sy: stepH + 0.15,
      sz: isEW ? len * (1 - t * 0.03) : depth * 0.62,
      ry: yaw,
    });
    // 前倾岩石斜坡楔（沿面向谷内方向自然倾落！）
    const wedgeOff = depth * 0.52;
    specs.push({
      kind: 'wedge',
      x: cx + d.rx * wedgeOff,
      y: cy,
      z: cz + d.rz * wedgeOff,
      sx: depth * 0.48,
      sy: stepH + 0.12,
      sz: len * (0.96 - t * 0.04),
      ry: d.ry + yaw,
    });
  }
}

export function buildGreyboxV3Environment(THREE, parent, materials, { addLabel, disposableGeos, cameraWallBoxes, pushPlanBox }) {
  // ==================== 1. 道路 / 广场 / 干砌石台地与阶梯 / B05 南缓坡 ====================
  const roadSpecs = [
    { x: 89, y: 0.04, z: 53, sx: 90, sy: 0.08, sz: 6.4 },
    { x: 60, y: 0.05, z: 53, sx: 22, sy: 0.1, sz: 14 },
  ];
  const stoneSpecs = [];
  // B01 宽阔干砌石阶（9 级平稳上 +1.6m）+ 两侧石矮护栏
  const st = GREYBOX_V3_LANDMARKS.b01Stairs;
  for (let i = 0; i < 9; i += 1) {
    const t = (i + 0.5) / 9;
    const sy = st.yStart + (st.yEnd - st.yStart) * t;
    roadSpecs.push({ x: st.x, y: sy * 0.5 + 0.04, z: st.zStart + (st.zEnd - st.zStart) * t, sx: st.width, sy: sy + 0.08, sz: (st.zEnd - st.zStart) / 9 + 0.14 });
  }
  stoneSpecs.push(
    { x: st.x - st.width * 0.5 - 0.28, y: 0.95, z: (st.zStart + st.zEnd) * 0.5, sx: 0.5, sy: 1.9, sz: st.zEnd - st.zStart + 0.4 },
    { x: st.x + st.width * 0.5 + 0.28, y: 0.95, z: (st.zStart + st.zEnd) * 0.5, sx: 0.5, sy: 1.9, sz: st.zEnd - st.zStart + 0.4 },
    // 西坡/北坡多层干砌石挡土台地（拉开广场 0m -> B01 1.6m -> 西北中排 2.4~3.4m -> 北坡坟台 4.8m 纵深！）
    { x: 30, y: 1.2, z: 66, sx: 1.2, sy: 2.6, sz: 22, ry: 0.12 },
    { x: 30, y: 0.9, z: 40, sx: 1.2, sy: 2.0, sz: 16, ry: -0.1 },
    { x: 60, y: 0.85, z: 68.8, sx: 26, sy: 1.75, sz: 1.1 },
    { x: 40, y: 1.3, z: 72.5, sx: 16, sy: 2.6, sz: 1.1, ry: 0.12 },
    { x: 80, y: 1.5, z: 78.6, sx: 22, sy: 3.0, sz: 1.1, ry: -0.1 },
    { x: 63, y: 2.4, z: 89.6, sx: 42, sy: 4.8, sz: 1.4 },
    // 南岸干砌护堤（在东西双桥及 E06 缓坡/E07 北门口精确留出通行豁口，绝不挡门！）
    { x: 35.5, y: 0.65, z: 22.0, sx: 7.5, sy: 1.35, sz: 0.95, ry: 0.12 },
    { x: 52.8, y: 0.65, z: 21.6, sx: 8.5, sy: 1.35, sz: 0.95, ry: 0.12 },
    { x: 80.5, y: 0.65, z: 21.8, sx: 7.0, sy: 1.35, sz: 0.95, ry: -0.12 },
    { x: 96.0, y: 0.65, z: 21.6, sx: 7.5, sy: 1.35, sz: 0.95, ry: -0.12 }
  );
  // 坡地连贯宽石阶（通往西坡 E01/E03 与北坡 17 坟台）
  for (let i = 0; i < 6; i += 1) {
    const t = (i + 0.5) / 6;
    roadSpecs.push(
      { x: 30.8 - t * 3.2, y: (1.0 + t * 2.2) * 0.5, z: 58.5, sx: 0.7, sy: 1.0 + t * 2.2, sz: 3.2 },
      { x: 63, y: (1.6 + t * 3.2) * 0.5, z: 84.0 + t * 6.0, sx: 3.6, sy: 1.6 + t * 3.2, sz: 1.1 }
    );
  }
  // B05 南缓坡（6 级平底贴地阶坡平滑由 y=0 升至 +0.8m 接 B05 南门台面）
  const b05 = GREYBOX_V3_BUILDINGS[0];
  const b05Rad = (b05.rotDeg * Math.PI) / 180;
  const b05Ry = planRotDegToWorldRotY(b05.rotDeg);
  for (let i = 0; i < 6; i += 1) {
    const t = (i + 0.5) / 6;
    const hStep = 0.12 + 0.68 * t;
    const localZ = -b05.d * 0.5 - 3.6 + t * 3.6;
    roadSpecs.push({ x: b05.x - localZ * Math.sin(b05Rad), y: hStep * 0.5, z: b05.z + localZ * Math.cos(b05Rad), sx: 2.8, sy: hStep, sz: 0.72, ry: b05Ry });
  }
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_RoadAndStairs_1DC', roadSpecs, materials.road, disposableGeos, { castShadow: false, ignorePick: true });

  // ==================== 2. 凹陷斜坡微曲排洪沟（-0.85m 沟底 + 两侧石砌斜护坡） ====================
  const gullySpecs = [];
  const gPts = GREYBOX_V3_LANDMARKS.gullyPoints;
  for (let i = 0; i < gPts.length - 1; i += 1) {
    const a = gPts[i]; const b = gPts[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z) + 0.8;
    const ang = Math.atan2(b.z - a.z, b.x - a.x);
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    gullySpecs.push({ x: mx, y: -0.82, z: mz, sx: len, sy: 0.14, sz: 4.4, ry: ang });
    // 南北两侧斜坡护岸（用斜楔/斜墙勾勒出清晰凹槽河岸）
    const nx = -Math.sin(ang); const nz = Math.cos(ang);
    stoneSpecs.push(
      { x: mx + nx * 2.55, y: -0.35, z: mz + nz * 2.55, sx: len, sy: 0.92, sz: 0.65, ry: ang },
      { x: mx - nx * 2.55, y: -0.35, z: mz - nz * 2.55, sx: len, sy: 0.92, sz: 0.65, ry: ang }
    );
  }
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_CurvedGully_1DC', gullySpecs, materials.gully, disposableGeos, { castShadow: false, ignorePick: true });

  // ==================== 3. 广场烟火地标：八角老石井棚 / 砖泥大灶 / 双木栏杆桥 / 暖笼灯杆 / 拒马 / 道具群 ====================
  const woodSpecs = [];
  const lanternGlowSpecs = [];
  const ironSpecs = [];
  const sandbagSpecs = [];

  // 两座带木栏杆、扶手横杆与竖立桥墩的跨沟木简桥
  for (const br of GREYBOX_V3_LANDMARKS.bridges) {
    const rad = (br.rotDeg * Math.PI) / 180;
    const ry = planRotDegToWorldRotY(br.rotDeg);
    const cosR = Math.cos(rad); const sinR = Math.sin(rad);
    woodSpecs.push({ x: br.x, y: 0.14, z: br.z, sx: br.w, sy: 0.24, sz: br.d, ry });
    for (const sideX of [-1.98, 1.98]) {
      // 上下两道扶手木栏杆
      woodSpecs.push(
        { x: br.x + sideX * cosR, y: 1.02, z: br.z + sideX * sinR, sx: 0.14, sy: 0.12, sz: br.d, ry },
        { x: br.x + sideX * cosR, y: 0.62, z: br.z + sideX * sinR, sx: 0.12, sy: 0.1, sz: br.d, ry }
      );
      for (const lz of [-3.3, -1.1, 1.1, 3.3]) {
        const px = br.x + sideX * cosR - lz * sinR;
        const pz = br.z + sideX * sinR + lz * cosR;
        woodSpecs.push({ x: px, y: 0.6, z: pz, sx: 0.16, sy: 1.05, sz: 0.16, ry });
        if (Math.abs(lz) < 2.0) woodSpecs.push({ kind: 'cyl', x: px, y: -0.42, z: pz, r: 0.2, h: 1.1, seg: 8 });
      }
    }
  }

  // 广场中央八角井台 + 双坡小木棚老石井 (65, 51)
  const well = GREYBOX_V3_LANDMARKS.oldWell;
  stoneSpecs.push(
    { kind: 'cyl', x: well.x, y: 0.12, z: well.z, r: 1.85, h: 0.24, seg: 8 },
    { kind: 'cyl', x: well.x, y: 0.65, z: well.z, r: 1.25, h: 0.92, seg: 8 }
  );
  woodSpecs.push(
    { x: well.x - 1.15, y: 1.75, z: well.z, sx: 0.18, sy: 2.8, sz: 0.18 },
    { x: well.x + 1.15, y: 1.75, z: well.z, sx: 0.18, sy: 2.8, sz: 0.18 },
    { x: well.x, y: 2.35, z: well.z, sx: 2.3, sy: 0.14, sz: 0.14 },
    { kind: 'gable', x: well.x, y: 2.85, z: well.z, sx: 2.9, sy: 0.95, sz: 2.6 }
  );

  // 带烟囱与遮雨棚的砖泥大灶 (60, 56)
  const stove = GREYBOX_V3_LANDMARKS.communalStove;
  stoneSpecs.push(
    { x: stove.x, y: 0.55, z: stove.z, sx: 3.1, sy: 1.1, sz: 2.3 },
    { kind: 'cyl', x: stove.x - 0.95, y: 2.25, z: stove.z + 0.55, r: 0.36, h: 2.9, seg: 8 }
  );
  ironSpecs.push({ kind: 'cyl', x: stove.x + 0.45, y: 1.16, z: stove.z, r: 0.65, h: 0.26, seg: 12 });
  woodSpecs.push(
    { x: stove.x - 1.5, y: 1.65, z: stove.z - 1.1, sx: 0.16, sy: 3.2, sz: 0.16 },
    { x: stove.x + 1.5, y: 1.65, z: stove.z - 1.1, sx: 0.16, sy: 3.2, sz: 0.16 },
    { x: stove.x + 1.5, y: 1.65, z: stove.z + 1.1, sx: 0.16, sy: 3.2, sz: 0.16 },
    { x: stove.x, y: 3.25, z: stove.z, sx: 3.8, sy: 0.16, sz: 3.0, rx: 0.14 }
  );

  // 沿主街与西坡动线的暖笼灯杆导引链 + 绳旗杆 + 轮胎/木箱群
  for (const [lx, lz] of [[106, 56.8], [94, 56.8], [80, 56.8], [69, 57.5], [53, 59.5], [46, 55.0], [34, 60.5], [54, 46.5], [86, 46.5]]) {
    const gy = sampleGreyboxV3GroundY(lx, lz, 'aboveground', 0);
    woodSpecs.push(
      { x: lx, y: gy + 1.95, z: lz, sx: 0.16, sy: 3.9, sz: 0.16 },
      { x: lx, y: gy + 3.72, z: lz - 0.38, sx: 0.12, sy: 0.12, sz: 0.92 }
    );
    lanternGlowSpecs.push({ kind: 'cyl', x: lx, y: gy + 3.38, z: lz - 0.72, r: 0.2, h: 0.38, seg: 8 });
  }
  for (const [cx, cz] of [[72, 47.5], [48, 48.2], [91, 61.5], [68, 63.5], [42, 62.5]]) {
    const gy = sampleGreyboxV3GroundY(cx, cz, 'aboveground', 0);
    woodSpecs.push({ x: cx, y: gy + 0.45, z: cz, sx: 1.1, sy: 0.9, sz: 0.9 }, { x: cx + 1.05, y: gy + 0.35, z: cz + 0.2, sx: 0.8, sy: 0.7, sz: 0.8, ry: 0.3 });
    ironSpecs.push({ kind: 'cyl', x: cx - 0.95, y: gy + 0.24, z: cz - 0.3, r: 0.48, h: 0.32, seg: 10 }, { kind: 'cyl', x: cx - 0.95, y: gy + 0.56, z: cz - 0.25, r: 0.46, h: 0.32, seg: 10 });
  }
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_StoneTerracesWellStove_1DC', stoneSpecs, materials.stoneTerrace, disposableGeos);

  // ==================== 4. 3~4 级阶梯斜坡马蹄断崖 + 北坡 17 座低矮乱石坟 ====================
  const cliffSpecs = [];
  pushTieredCliffBand(cliffSpecs, { x: 8, z: 52, len: 92, baseDepth: 15, baseH: 20, tiers: 4, facing: 'E' });
  pushTieredCliffBand(cliffSpecs, { x: 15, z: 89, len: 26, baseDepth: 11, baseH: 17, tiers: 3, facing: 'E', yaw: -0.35 });
  pushTieredCliffBand(cliffSpecs, { x: 15, z: 16, len: 26, baseDepth: 11, baseH: 16, tiers: 3, facing: 'E', yaw: 0.35 });
  pushTieredCliffBand(cliffSpecs, { x: 68, z: 100.5, len: 116, baseDepth: 11, baseH: 22, tiers: 4, facing: 'S' });
  pushTieredCliffBand(cliffSpecs, { x: 124, z: 85, len: 36, baseDepth: 14, baseH: 19, tiers: 4, facing: 'W' });
  pushTieredCliffBand(cliffSpecs, { x: 112, z: 95, len: 22, baseDepth: 10, baseH: 18, tiers: 3, facing: 'S', yaw: -0.3 });
  pushTieredCliffBand(cliffSpecs, { x: 68, z: 4.5, len: 116, baseDepth: 12, baseH: 18, tiers: 4, facing: 'N' });
  pushTieredCliffBand(cliffSpecs, { x: 124, z: 21, len: 34, baseDepth: 14, baseH: 17, tiers: 4, facing: 'W' });

  const cem = GREYBOX_V3_LANDMARKS.northCemetery;
  for (let i = 0; i < 17; i += 1) {
    const row = i < 9 ? 0 : 1; const col = i < 9 ? i : i - 9; const isLinLie = i === 4;
    const gx = isLinLie ? cem.linLieGrave.x : 46 + col * 4.2 + (row === 1 ? 1.8 : 0);
    const gz = isLinLie ? cem.linLieGrave.z : (row === 0 ? 96.5 : 93.5);
    cliffSpecs.push(
      { x: gx, y: cem.baseY + (isLinLie ? 0.42 : 0.28), z: gz, sx: isLinLie ? 2.2 : 1.6, sy: isLinLie ? 0.85 : 0.56, sz: 1.1 },
      { x: gx, y: cem.baseY + (isLinLie ? 1.25 : 0.85), z: gz + 0.35, sx: isLinLie ? 0.55 : 0.35, sy: isLinLie ? 1.3 : 0.85, sz: 0.2 }
    );
  }
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_TieredHorseshoeCliffs_1DC', cliffSpecs, materials.cliff, disposableGeos);

  // ==================== 5. 6m 东大门咽喉防线（粗框门柱 + 格栅铁门 + 铁丝网斜棱 + 斜肋护墙 + 沙袋/拒马/油桶） ====================
  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  const nLen = eg.northWingEndZ - (eg.z + eg.width * 0.5);
  const sLen = (eg.z - eg.width * 0.5) - eg.southWingEndZ;
  const wingSpecs = [
    { x: eg.x, y: 2.5, z: (eg.z + eg.width * 0.5 + eg.northWingEndZ) * 0.5, sx: 1.3, sy: 5.0, sz: nLen },
    { x: eg.x, y: 2.5, z: (eg.z - eg.width * 0.5 + eg.southWingEndZ) * 0.5, sx: 1.3, sy: 5.0, sz: sLen },
    // 6m 高粗厚门柱 + 双层横梁门框
    { x: eg.x, y: 3.2, z: eg.z + eg.width * 0.5 + 0.35, sx: 1.6, sy: 6.4, sz: 0.9 },
    { x: eg.x, y: 3.2, z: eg.z - eg.width * 0.5 - 0.35, sx: 1.6, sy: 6.4, sz: 0.9 },
    { x: eg.x, y: eg.height + 0.35, z: eg.z, sx: 1.5, sy: 0.72, sz: eg.width + 2.2 },
    { x: eg.x, y: eg.height - 0.55, z: eg.z, sx: 1.1, sy: 0.32, sz: eg.width + 1.4 },
  ];
  // 护墙内外侧斜肋支撑（还原图03防弹挡墙三角斜撑）+ 门外红锈油桶圆柱群
  for (const bz of [40, 44.5, 61.5, 66]) {
    wingSpecs.push({ kind: 'wedge', x: eg.x - 1.25, y: 1.6, z: bz, sx: 1.3, sy: 3.2, sz: 0.65, ry: Math.PI });
    wingSpecs.push({ kind: 'wedge', x: eg.x + 1.25, y: 1.6, z: bz, sx: 1.3, sy: 3.2, sz: 0.65, ry: 0 });
  }
  for (const [bx, bz] of [[120.8, 58.6], [121.6, 59.5], [120.6, 47.2], [114.8, 58.2], [115.6, 47.4]]) {
    wingSpecs.push({ kind: 'cyl', x: bx, y: 0.58, z: bz, r: 0.42, h: 1.12, seg: 10 });
  }
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_EastGateDefenseFrame_1DC', wingSpecs, materials.gateRed, disposableGeos);
  for (const w of wingSpecs.slice(0, 5)) pushPlanBox(cameraWallBoxes, w.x, w.y, w.z, w.sx, w.sy, w.sz);

  // 顶沿铁丝网斜撑棱 + 横拉丝线
  for (let wz = eg.southWingEndZ + 1; wz <= eg.northWingEndZ - 1; wz += 2.2) {
    const topY = Math.abs(wz - eg.z) <= eg.width * 0.5 + 0.6 ? eg.height + 0.85 : 5.3;
    ironSpecs.push({ x: eg.x + 0.35, y: topY, z: wz, sx: 0.1, sy: 1.1, sz: 0.1, rz: -0.45 });
  }
  ironSpecs.push(
    { x: eg.x + 0.55, y: 5.72, z: (eg.z + eg.width * 0.5 + eg.northWingEndZ) * 0.5, sx: 0.08, sy: 0.08, sz: nLen },
    { x: eg.x + 0.55, y: 5.72, z: (eg.z - eg.width * 0.5 + eg.southWingEndZ) * 0.5, sx: 0.08, sy: 0.08, sz: sLen }
  );

  // 门外/门侧沙袋块堆 + X 形木拒马
  for (const [sx, sz, len] of [[120.2, 60.5, 4.2], [120.2, 45.5, 4.2], [115.6, 60.2, 3.2], [115.6, 45.8, 3.2]]) {
    sandbagSpecs.push({ x: sx, y: 0.42, z: sz, sx: 1.25, sy: 0.84, sz: len }, { x: sx, y: 1.0, z: sz, sx: 0.88, sy: 0.42, sz: len - 0.5 });
  }
  for (const [hx, hz] of [[122.4, 57.6], [122.4, 48.4], [113.8, 57.2], [113.8, 48.8]]) {
    woodSpecs.push(
      { x: hx, y: 0.72, z: hz, sx: 0.18, sy: 1.75, sz: 0.18, rx: 0.68 },
      { x: hx, y: 0.72, z: hz, sx: 0.18, sy: 1.75, sz: 0.18, rx: -0.68 },
      { x: hx, y: 0.72, z: hz, sx: 0.18, sy: 1.75, sz: 0.18, rz: 0.62 }
    );
  }

  // 可交互双扇格栅铁门扇（竖筋栅条 + 上下横框 + 斜撑，彻底告别纯实心红板！）
  const gateLeafSpecs = [
    { x: 0, y: 0.25, z: 0, sx: 0.26, sy: 0.36, sz: eg.width },
    { x: 0, y: eg.height - 0.75, z: 0, sx: 0.26, sy: 0.36, sz: eg.width },
    { x: 0, y: eg.height * 0.46, z: 0, sx: 0.24, sy: 0.26, sz: eg.width },
    { x: 0, y: eg.height * 0.46, z: -eg.width * 0.25, sx: 0.18, sy: 0.2, sz: 4.8, rx: 0.72 },
    { x: 0, y: eg.height * 0.46, z: eg.width * 0.25, sx: 0.18, sy: 0.2, sz: 4.8, rx: -0.72 },
  ];
  for (let i = -8; i <= 8; i += 1) {
    gateLeafSpecs.push({ x: 0, y: (eg.height - 0.5) * 0.5, z: i * (eg.width / 17), sx: 0.14, sy: eg.height - 0.6, sz: 0.12 });
  }
  const eastGateLeafGeo = mergeMetricPrimitives(THREE, gateLeafSpecs);
  disposableGeos.push(eastGateLeafGeo);
  const eastGateDoorMesh = new THREE.Mesh(eastGateLeafGeo, materials.ironBar);
  eastGateDoorMesh.name = 'EAST_GATE_钢骨村东大门';
  eastGateDoorMesh.position.set(eg.x, 0, planToWorldZ(eg.z));
  eastGateDoorMesh.castShadow = true;
  eastGateDoorMesh.receiveShadow = true;
  eastGateDoorMesh.userData.ftPickable = true;
  parent.add(eastGateDoorMesh);
  addLabel('东大门 118,53', eg.x, 7.2, eg.z, 'aboveground', '#ef4444');

  // B05 外置斜木梯（贴西墙南段避开门洞，直达 4.2m 二层哨台）+ 东南涵洞铁栅 + 4.5m 天窗铁栅井
  const lad = GREYBOX_V3_LANDMARKS.b05Ladder;
  const b05Cos = Math.cos(b05Rad); const b05Sin = Math.sin(b05Rad);
  const ladPt = (dlx, dlz) => ({ x: b05.x + (lad.localX + dlx) * b05Cos - (lad.localZ + dlz) * b05Sin, z: b05.z + (lad.localX + dlx) * b05Sin + (lad.localZ + dlz) * b05Cos });
  const rL = ladPt(0, -0.36); const rR = ladPt(0, 0.36); const lM = ladPt(0, 0);
  const ladH = lad.topY - lad.bottomY;
  woodSpecs.push(
    { x: rL.x, y: (lad.bottomY + lad.topY) * 0.5, z: rL.z, sx: 0.14, sy: ladH, sz: 0.12, ry: b05Ry, rz: -0.14 },
    { x: rR.x, y: (lad.bottomY + lad.topY) * 0.5, z: rR.z, sx: 0.14, sy: ladH, sz: 0.12, ry: b05Ry, rz: -0.14 }
  );
  for (let r = 0; r < 10; r += 1) {
    const frac = (r + 0.5) / 10;
    const stepPt = ladPt((0.5 - frac) * 0.55, 0);
    woodSpecs.push({ x: stepPt.x, y: lad.bottomY + frac * ladH, z: stepPt.z, sx: 0.1, sy: 0.08, sz: 0.78, ry: b05Ry });
  }
  for (let k = -2; k <= 2; k += 1) {
    ironSpecs.push(
      { x: 115.2, y: 0.4, z: 25 + k * 0.85, sx: 0.16, sy: 2.4, sz: 0.16 },
      { x: 104 + k * 0.95, y: 0.34, z: 40, sx: 0.18, sy: 0.2, sz: 4.5 },
      { x: 104, y: 0.34, z: 40 + k * 0.95, sx: 4.5, sy: 0.2, sz: 0.18 }
    );
  }

  addPrimitiveBatch(THREE, parent, 'GreyboxV3_BridgesWellLanternPoles_1DC', woodSpecs, materials.bridgeWood, disposableGeos);
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_EastGateSandbags_1DC', sandbagSpecs, materials.sandbag, disposableGeos);
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_AbovegroundIronGrates_1DC', ironSpecs, materials.ironBar, disposableGeos);
  addPrimitiveBatch(THREE, parent, 'GreyboxV3_WarmLanternsGlow_1DC', lanternGlowSpecs, materials.lanternGlow, disposableGeos, { castShadow: false, receiveShadow: false });

  return { eastGateDoorMesh };
}
