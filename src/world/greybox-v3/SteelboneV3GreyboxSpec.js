// SteelboneV3GreyboxSpec.js — 决策 #93 Step 2（L1 v2.0 唯一几何真源：纯数据 + 纯数学，零 DOM/Three 依赖，<= 420L）。
// 严格 1:1 忠实于 GD-GW-STEELBONE-V3-L1 v2.0：136m×104m 紧凑箱庭、12 栋有机偏角全可进建筑、微曲排洪沟、
// 东门嵌崖 4m、地下 U1~U5 鼠巢迷宫、VISTA-1/VISTA-2 深渊窗与 4 处 1:1 垂直投影对齐点。

export const GREYBOX_V3_BOUNDS = Object.freeze({
  widthX: 136,
  depthZ: 104,
  wallThickness: 0.32,
});

// GB-01（Three.js 右手系手性铁律）：平面图 +planZ 朝北，Three.js 中 +X 朝东、-worldZ 朝北、+worldZ 朝南；
// 统一使用显式映射 planToWorldZ(z) = 104 - z（严禁负 scale.z），rotDeg 逆时针直接对应绕 +Y 正旋 +rotDeg*PI/180！
export const planToWorldZ = (planZ) => GREYBOX_V3_BOUNDS.depthZ - planZ;
export const worldToPlanZ = (worldZ) => GREYBOX_V3_BOUNDS.depthZ - worldZ;
export const planRotDegToWorldRotY = (rotDeg) => (rotDeg * Math.PI) / 180;

// 4 处 1:1 地上↔地下垂直投影对齐点（误差严格 0.000m）
export const GREYBOX_V3_VERTICAL_ALIGNMENTS = Object.freeze([
  Object.freeze({ id: 'shaft_1_b01_u1', code: '①', label: '① B01↔U1 下行梯井', x: 58.0, z: 79.5, aboveY: 1.6, underY: -6.0, aboveZone: 'B01', underZone: 'U1', colorHex: '#ef4444', interactable: true }),
  Object.freeze({ id: 'shaft_2_e05_u3', code: '②', label: '② E05↔U3 暗通风井', x: 98.0, z: 79.0, aboveY: 2.4, underY: -7.5, aboveZone: 'E05', underZone: 'U3', colorHex: '#38bdf8', interactable: true }),
  Object.freeze({ id: 'shaft_3_northbank_u5', code: '③', label: '③ 东门北岸↔U5 战后出口', x: 99.0, z: 64.0, aboveY: 0.4, underY: -7.2, aboveZone: 'EAST_NORTH_BANK', underZone: 'U5', colorHex: '#a855f7', interactable: true }),
  Object.freeze({ id: 'skylight_u4_wasteslope', code: '★', label: '★ 东南荒坡天窗井↔U4 Boss厅', x: 104.0, z: 40.0, aboveY: 0.2, underY: -8.0, aboveZone: 'SE_ROCKY_SLOPE', underZone: 'U4', grateSize: 4.5, colorHex: '#38bdf8', interactable: false }),
]);

// 地上 12 栋 100% 全空心可进白模建筑（严格按 GD-GW-STEELBONE-V3-L1 v2.0 §1.2 三维表）
// rotDeg 在 (+X 东, +Z 北) 平面逆时针为正；Three.js rotation.y = -(rotDeg * PI / 180)
export const GREYBOX_V3_BUILDINGS = Object.freeze([
  {
    id: 'B05', name: 'B05 车牌哨塔值班屋', x: 110, z: 62, baseY: 0.8, w: 7.6, d: 7.4, h: 3.8, rotDeg: -6,
    hasSecondFloor: true, roofType: 'watchtower', totalHeight: 7.2, lookoutDeckY: 4.2,
    openings: [{ side: 'W', offset: 0, width: 2.2, height: 2.6, kind: 'door' }, { side: 'S', offset: 0, width: 2.2, height: 2.6, kind: 'door' }],
    furniture: [{ lx: 1.8, lz: 1.5, w: 1.8, d: 0.9, h: 0.9 }, { lx: 2.0, lz: -1.6, w: 1.2, d: 1.2, h: 1.1 }],
  },
  {
    id: 'B04', name: 'B04 陈姐诊所药棚', x: 78, z: 41, baseY: 0.0, w: 11.2, d: 8.6, h: 3.6, rotDeg: 3,
    roofType: 'tent', roofPitchH: 2.2,
    openings: [{ side: 'N', offset: -1.2, width: 2.4, height: 2.6, kind: 'door' }, { side: 'W', offset: 0.4, width: 2.0, height: 2.6, kind: 'shortcut' }],
    furniture: [{ lx: 0.5, lz: 0.4, w: 0.35, d: 3.2, h: 2.4 }, { lx: 3.4, lz: -1.8, w: 2.1, d: 1.0, h: 0.75 }, { lx: -3.2, lz: -2.6, w: 2.2, d: 0.7, h: 1.8 }],
  },
  {
    id: 'B03', name: 'B03 废品零件库', x: 84, z: 67, baseY: 0.0, w: 11.4, d: 9.2, h: 4.0, rotDeg: -5,
    roofType: 'mono', roofPitchH: 1.5, hasPorch: 'S', hasChimney: true,
    openings: [{ side: 'S', offset: 0.5, width: 2.4, height: 2.6, kind: 'door' }, { side: 'W', offset: 0.6, width: 2.2, height: 1.8, sillY: 0.85, kind: 'window' }],
    furniture: [{ lx: -2.2, lz: 1.2, w: 0.9, d: 3.6, h: 2.0 }, { lx: 2.4, lz: 1.0, w: 0.9, d: 3.6, h: 2.0 }, { lx: 0, lz: 3.2, w: 2.4, d: 0.9, h: 0.95 }],
  },
  {
    id: 'B02', name: 'B02 罗拓修械棚', x: 38, z: 52, baseY: 1.0, w: 13.2, d: 10.4, h: 4.6, rotDeg: 4,
    roofType: 'open_truss', roofPitchH: 2.3, hasChimney: true,
    openings: [{ side: 'E', offset: 0, width: 7.4, height: 3.8, kind: 'bay' }, { side: 'N', offset: 1.2, width: 2.2, height: 2.6, kind: 'door' }],
    furniture: [{ lx: -3.8, lz: -2.2, w: 2.6, d: 1.1, h: 1.05 }, { lx: -3.6, lz: 2.6, w: 2.2, d: 1.4, h: 1.6 }, { lx: 1.2, lz: -3.4, w: 2.8, d: 0.9, h: 1.9 }],
  },
  {
    id: 'B01', name: 'B01 周村长棚屋', x: 58, z: 76, baseY: 1.6, w: 12.4, d: 10.2, h: 4.2, rotDeg: -3,
    roofType: 'gable', roofPitchH: 2.4, hasPorch: 'S', hasChimney: true, roofTires: 3,
    openings: [{ side: 'S', offset: 0, width: 2.6, height: 2.8, kind: 'blast_door' }],
    furniture: [{ lx: -3.4, lz: 0.2, w: 2.2, d: 1.1, h: 0.85 }, { lx: 3.8, lz: -2.0, w: 2.0, d: 1.0, h: 0.65 }, { lx: 3.2, lz: 2.2, w: 1.8, d: 0.8, h: 1.8 }],
  },
  {
    id: 'E01', name: 'E01 林川门帘小屋', x: 24, z: 68, baseY: 3.4, w: 7.2, d: 6.6, h: 3.5, rotDeg: 12,
    roofType: 'gable', roofPitchH: 1.8, hasPorch: 'E', hasChimney: true,
    openings: [{ side: 'E', offset: 0, width: 2.0, height: 2.6, kind: 'curtain' }],
    furniture: [{ lx: -1.8, lz: 1.4, w: 1.9, d: 0.95, h: 0.65 }, { lx: -1.6, lz: -1.5, w: 1.5, d: 0.8, h: 0.85 }],
  },
  {
    id: 'E02', name: 'E02 苏禾精密工坊屋', x: 24, z: 39, baseY: 2.6, w: 7.6, d: 6.6, h: 3.5, rotDeg: -10,
    roofType: 'mono', roofPitchH: 1.4, hasPorch: 'E', hasChimney: true,
    openings: [{ side: 'E', offset: 0, width: 2.0, height: 2.6, kind: 'door' }, { side: 'N', offset: 0.4, width: 1.8, height: 1.8, sillY: 0.85, kind: 'window' }],
    furniture: [{ lx: -1.8, lz: -1.2, w: 2.0, d: 0.9, h: 0.9 }, { lx: -1.6, lz: 1.6, w: 1.4, d: 0.8, h: 1.5 }],
  },
  {
    id: 'E03', name: 'E03 季墨档案连排院', x: 38, z: 78, baseY: 2.8, w: 9.8, d: 7.0, h: 3.6, rotDeg: 8,
    roofType: 'gable', roofPitchH: 1.9, hasPorch: 'S', hasChimney: true,
    openings: [{ side: 'S', offset: -0.6, width: 2.2, height: 2.6, kind: 'door' }, { side: 'E', offset: 0, width: 2.2, height: 2.6, kind: 'door' }],
    furniture: [{ lx: -2.8, lz: 1.6, w: 2.4, d: 0.7, h: 2.0 }, { lx: 0.8, lz: 1.5, w: 1.8, d: 0.9, h: 0.85 }],
  },
  {
    id: 'E04', name: 'E04 冯老伯药屋连排', x: 80, z: 84, baseY: 3.2, w: 13.0, d: 7.0, h: 3.6, rotDeg: -7,
    roofType: 'gable', roofPitchH: 2.0, hasPorch: 'S', hasChimney: true,
    openings: [{ side: 'S', offset: -2.0, width: 2.0, height: 2.6, kind: 'door' }, { side: 'S', offset: 2.6, width: 2.0, height: 2.6, kind: 'door' }, { side: 'W', offset: 0, width: 1.8, height: 1.8, sillY: 0.85, kind: 'window' }],
    furniture: [{ lx: -3.8, lz: 1.8, w: 2.6, d: 0.8, h: 1.9 }, { lx: 3.4, lz: 1.6, w: 2.4, d: 0.85, h: 0.9 }],
  },
  {
    id: 'E05', name: 'E05 储水泵房(②井)', x: 98, z: 79, baseY: 2.4, w: 7.8, d: 6.8, h: 3.6, rotDeg: -14,
    roofType: 'mono', roofPitchH: 1.3, hasChimney: true,
    openings: [{ side: 'S', offset: 0, width: 2.0, height: 2.6, kind: 'door' }],
    furniture: [{ lx: -2.2, lz: 1.4, w: 1.4, d: 1.4, h: 2.0 }, { lx: 2.2, lz: 1.4, w: 1.3, d: 1.0, h: 1.2 }],
  },
  {
    id: 'E06', name: 'E06 老赵头缓坡院', x: 44, z: 16, baseY: 1.4, w: 13.2, d: 7.6, h: 3.6, rotDeg: 9,
    roofType: 'gable', roofPitchH: 1.9, hasPorch: 'N', hasRamp: true, hasChimney: true,
    openings: [{ side: 'N', offset: 0, width: 2.4, height: 2.6, kind: 'door' }, { side: 'E', offset: 0, width: 2.0, height: 2.6, kind: 'door' }],
    furniture: [{ lx: -4.2, lz: -1.8, w: 2.2, d: 1.0, h: 0.85 }, { lx: 3.0, lz: -2.0, w: 2.4, d: 0.9, h: 1.4 }],
  },
  {
    id: 'E07', name: 'E07 南岸废料拆解棚', x: 88, z: 16, baseY: 1.4, w: 11.2, d: 7.4, h: 3.6, rotDeg: -11,
    roofType: 'mono', roofPitchH: 1.45, hasPorch: 'N',
    openings: [{ side: 'N', offset: 0, width: 2.2, height: 2.6, kind: 'door' }, { side: 'W', offset: 0, width: 1.8, height: 1.8, sillY: 0.85, kind: 'window' }],
    furniture: [{ lx: -3.2, lz: -1.8, w: 2.4, d: 1.0, h: 1.5 }, { lx: 3.2, lz: -1.6, w: 1.8, d: 1.1, h: 0.95 }],
  },
]);

// 地下 U1~U5 7 个贯通单元（严格按 GD-GW-STEELBONE-V3-L1 v2.0 §2.1 精确三维盒表 + GB-07 U1 南拱门直通 U2-A）
export const GREYBOX_V3_UNDERGROUND_ROOMS = Object.freeze([
  { id: 'U1', name: 'U1 缓冲储藏间', x: 58.5, z: 79.5, baseY: -6.0, w: 13.0, d: 11.0, h: 4.0, openings: [{ side: 'E', offset: 1.5, width: 2.8, height: 3.0, kind: 'breach' }, { side: 'S', offset: 3.6, width: 4.4, height: 3.4, kind: 'arch' }] },
  { id: 'U2_A', name: 'U2-A 主水道管廊', x: 75.5, z: 71.0, baseY: -6.8, w: 21.0, d: 6.0, h: 3.8, openings: [{ side: 'W', offset: 0, width: 4.2, height: 3.4, kind: 'arch' }, { side: 'E', offset: 0, width: 4.4, height: 3.4, kind: 'arch' }, { side: 'N', offset: 2.5, width: 2.6, height: 2.8, kind: 'door' }] },
  { id: 'U2_B', name: 'U2-B 侧翼备品室', x: 75.0, z: 81.0, baseY: -6.8, w: 14.0, d: 8.0, h: 3.8, openings: [{ side: 'W', offset: 0, width: 2.6, height: 2.8, kind: 'door' }, { side: 'S', offset: 3.0, width: 2.6, height: 2.8, kind: 'door' }] },
  { id: 'U3', name: 'U3 排洪枢纽与鼠群外巢', x: 96.0, z: 77.0, baseY: -7.5, w: 20.0, d: 18.0, h: 4.8, openings: [{ side: 'W', offset: -6.0, width: 4.4, height: 3.4, kind: 'arch' }, { side: 'N', offset: -2.0, width: 6.0, height: 3.8, kind: 'vista_grate' }, { side: 'S', offset: -2.0, width: 5.2, height: 3.6, kind: 'arch' }] },
  { id: 'U3_U4', name: 'U3→U4 啃咬微折前廊', x: 94.0, z: 59.0, baseY: -7.8, w: 6.0, d: 18.0, h: 4.0, openings: [{ side: 'N', offset: 0, width: 5.2, height: 3.6, kind: 'arch' }, { side: 'S', offset: 0, width: 5.2, height: 3.6, kind: 'arch' }, { side: 'E', offset: -2.5, width: 4.2, height: 1.5, sillY: 1.15, kind: 'peek_grate' }] },
  { id: 'U4', name: 'U4 巨鼠母巢 Boss 厅', x: 104.0, z: 40.0, baseY: -8.0, w: 20.0, d: 20.0, h: 5.8, openings: [{ side: 'N', offset: -7.0, width: 5.2, height: 3.8, kind: 'arch' }, { side: 'N', offset: -1.0, width: 3.0, height: 3.2, kind: 'post_boss_door' }, { side: 'E', offset: 0, width: 8.4, height: 4.4, kind: 'vista_grate' }] },
  { id: 'U5', name: 'U5 史东薇尔回返廊', x: 101.5, z: 57.0, baseY: -7.2, w: 5.8, d: 14.0, h: 3.6, openings: [{ side: 'S', offset: 1.2, width: 3.0, height: 3.2, kind: 'post_boss_door' }, { side: 'W', offset: -0.5, width: 4.2, height: 1.5, sillY: 1.15, kind: 'peek_grate' }] },
]);

export const GREYBOX_V3_LANDMARKS = Object.freeze({
  eastGate: { x: 118, z: 53, width: 7.6, height: 5.8, northWingEndZ: 70, southWingEndZ: 36, cliffEmbedMeters: 4.0 },
  mainRoad: { xMin: 44, xMax: 134, centerZ: 53, widthZ: 6.4 },
  gullyPoints: [{ x: 16, z: 26 }, { x: 42, z: 29 }, { x: 68, z: 25 }, { x: 92, z: 28 }, { x: 115, z: 25 }],
  gullyWidth: 4.6, gullyDepth: -0.85,
  bridges: [
    { id: 'WEST_BRIDGE', x: 44, z: 28.69, rotDeg: -8.75, w: 4.4, d: 7.6 },
    { id: 'EAST_BRIDGE', x: 88, z: 27.5, rotDeg: 7.13, w: 4.4, d: 7.6 },
  ],
  culvert: { x: 115, z: 25 }, oldWell: { x: 65, z: 51 }, communalStove: { x: 60, z: 56 },
  b01Stairs: { x: 58, zStart: 59, zEnd: 70.5, width: 3.8, yStart: 0.0, yEnd: 1.6 },
  // GB-03 + v3.1：B05 西梯贴西墙南实墙段（彻底让开西门洞），直达 4.2m 二层防弹哨台（总塔高 7.2m）
  b05Ladder: { x: 105.79, z: 60.08, localX: -4.15, localZ: -2.35, bottomY: 0.8, topY: 5.05 },
  b05Ramp: { x: 110.35, zStart: 54.4, zEnd: 58.4, yStart: 0.0, yEnd: 0.8 },
  northCemetery: { xMin: 44, xMax: 82, zMin: 91, zMax: 99, baseY: 4.8, linLieGrave: { x: 63, z: 95.5 }, graveCount: 17 },
  vistas: [
    { id: 'VISTA-1', x: 94, z: 86, baseY: -7.5, dirX: 0, dirZ: 1, width: 6.0, height: 3.8 },
    { id: 'VISTA-2', x: 114, z: 40, baseY: -8.0, dirX: 1, dirZ: 0, width: 8.4, height: 4.4 },
  ],
});

// 6 处直供 L3 彩图覆绘的干净无 HUD 黄金机位（1600×900 · 平面坐标系 [planX, y, planZ]，运行时经 planToWorldZ 映射）
export const GREYBOX_V3_CAMERA_PRESETS = Object.freeze([
  { id: 'GB_00', file: 'GB_00_high_aerial_valley.png', title: '高空俯瞰全谷 136×104m（北上东右）', layer: 'aboveground', pos: [68, 102, -24], lookAt: [68, 1, 53], fov: 46 },
  { id: 'GB_01', file: 'GB_01_main_street_plaza_pov.png', title: '主街西望广场老井大灶 B01(右)/B04(左)', layer: 'aboveground', pos: [96, 5.0, 51.5], lookAt: [48, 3.4, 58], fov: 54 },
  { id: 'GB_02', file: 'GB_02_east_gate_b05_and_grate.png', title: '望东门6m防线 + 7.2m高脚B05(左) + 天窗井(右)', layer: 'aboveground', pos: [85, 10.0, 48.5], lookAt: [112, 3.4, 52], fov: 56 },
  { id: 'GB_03', file: 'GB_03_north_to_south_curved_gully.png', title: '北望南坡凹槽排洪沟 + 栏杆双木桥 + E06/E07', layer: 'aboveground', pos: [66, 13.0, 58], lookAt: [66, 0.8, 21], fov: 56 },
  { id: 'GB_04', file: 'GB_04_underground_u2_u3_ratnest_vista1.png', title: '地下 U3 拱肋管廊鼠巢 + VISTA-1 深渊', layer: 'underground', pos: [93.0, -4.6, 68.5], lookAt: [95.0, -5.6, 86.0], fov: 62 },
  { id: 'GB_05', file: 'GB_05_underground_u4_boss_hall_skylight_vista2.png', title: '地下 U4 20m 四柱井字梁天窗 Boss 厅 + VISTA-2', layer: 'underground', pos: [95.6, -4.4, 41.0], lookAt: [108.5, -5.6, 39.8], fov: 64 },
]);

export function sampleGullyCenterZ(x) {
  const pts = GREYBOX_V3_LANDMARKS.gullyPoints;
  if (x <= pts[0].x) return pts[0].z;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (x <= b.x) {
      const t = (x - a.x) / Math.max(0.001, b.x - a.x);
      return a.z + (b.z - a.z) * t;
    }
  }
  return pts[pts.length - 1].z;
}

export function worldToBuildingLocal(b, wx, wz) {
  const rad = (b.rotDeg * Math.PI) / 180;
  const dx = wx - b.x;
  const dz = wz - b.z;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  // 逆变换：(x', z') = (x*c - z*s, x*s + z*c) => (x, z) = (dx*c + dz*s, -dx*s + dz*c)
  return { lx: dx * c + dz * s, lz: -dx * s + dz * c };
}

export function sampleGreyboxV3GroundY(x, z, layer = 'aboveground', currentY = 0) {
  if (layer === 'underground') {
    // GB-07：U1 南口→U2-A 西口过渡转角通道 (x∈[59.5,65.5], z∈[68.5,74.5]) 平顺高程过渡
    if (x >= 59.5 && x <= 65.5 && z >= 68.5 && z <= 74.5) {
      const t = Math.max(0, Math.min(1, (74.2 - z) / 4.2));
      return Number((-6.0 - 0.8 * t).toFixed(3));
    }
    for (const r of GREYBOX_V3_UNDERGROUND_ROOMS) {
      if (Math.abs(x - r.x) <= r.w * 0.5 + 0.5 && Math.abs(z - r.z) <= r.d * 0.5 + 0.5) {
        return r.baseY;
      }
    }
    return -7.5;
  }

  // B05 二层防弹哨台高度支持（baseY + 4.2m = 5.0m）
  const b05 = GREYBOX_V3_BUILDINGS[0];
  const b05Loc = worldToBuildingLocal(b05, x, z);
  if (currentY >= 3.2 && Math.abs(b05Loc.lx) <= b05.w * 0.5 + 0.35 && Math.abs(b05Loc.lz) <= b05.d * 0.5 + 0.35) {
    return b05.baseY + (b05.lookoutDeckY || b05.h);
  }

  // 精确匹配 12 栋室内平地高度
  for (const b of GREYBOX_V3_BUILDINGS) {
    const loc = worldToBuildingLocal(b, x, z);
    if (Math.abs(loc.lx) <= b.w * 0.5 + 0.6 && Math.abs(loc.lz) <= b.d * 0.5 + 0.6) return b.baseY;
  }
  const st = GREYBOX_V3_LANDMARKS.b01Stairs;
  if (Math.abs(x - st.x) <= st.width * 0.5 + 0.4 && z >= st.zStart && z <= st.zEnd) {
    return st.yStart + (st.yEnd - st.yStart) * ((z - st.zStart) / (st.zEnd - st.zStart));
  }
  for (const br of GREYBOX_V3_LANDMARKS.bridges) {
    const loc = worldToBuildingLocal(br, x, z);
    if (Math.abs(loc.lx) <= br.w * 0.5 + 0.2 && Math.abs(loc.lz) <= br.d * 0.5 + 0.2) return 0.15;
  }
  const cem = GREYBOX_V3_LANDMARKS.northCemetery;
  if (x >= cem.xMin - 2 && x <= cem.xMax + 2 && z >= cem.zMin - 2 && z <= cem.zMax + 2) return cem.baseY;
  if (x >= 14 && x <= 116) {
    const dist = Math.abs(z - sampleGullyCenterZ(x));
    const hw = GREYBOX_V3_LANDMARKS.gullyWidth * 0.5;
    if (dist <= hw) return GREYBOX_V3_LANDMARKS.gullyDepth;
    if (dist <= hw + 2.2) return GREYBOX_V3_LANDMARKS.gullyDepth * (1 - (dist - hw) / 2.2);
  }
  // 山坳阶梯式坡地台地抬升（广场 0m -> B01 1.6m -> 西/北中排 2.4~3.4m -> 北坡坟台 4.8~5.4m）
  let h = 0;
  if (x < 46) h = Math.max(h, Math.min(3.8, ((46 - x) / 26) * 3.4));
  if (z > 66) h = Math.max(h, Math.min(5.2, ((z - 66) / 28) * 4.8));
  if (z < 23) h = Math.max(h, Math.min(1.5, ((23 - z) / 8) * 1.4));
  return Number(h.toFixed(3));
}

// 纯逻辑 2D 碰撞盒生成（墙段扣除真实门洞，支持旋转建筑 OBB 与地下室墙体）
export function buildHollowWallSegments(w, d, h, wallT, openings = []) {
  const halfW = w * 0.5;
  const halfD = d * 0.5;
  const segs = [];

  const splitWall = (side, span, fixedCoord, isHorizontal) => {
    const sideOpenings = openings
      .filter((o) => o.side === side)
      .sort((a, b) => a.offset - b.offset);
    let cursor = -span * 0.5;
    const end = span * 0.5;
    for (const op of sideOpenings) {
      const opMin = Math.max(cursor, op.offset - op.width * 0.5);
      const opMax = Math.min(end, op.offset + op.width * 0.5);
      if (opMin - cursor > 0.08) {
        const len = opMin - cursor;
        const mid = (cursor + opMin) * 0.5;
        segs.push(
          isHorizontal
            ? { lx: mid, ly: h * 0.5, lz: fixedCoord, sx: len, sy: h, sz: wallT, solid: true }
            : { lx: fixedCoord, ly: h * 0.5, lz: mid, sx: wallT, sy: h, sz: len, solid: true }
        );
      }
      // 门楣上墙
      const sillY = op.sillY || 0;
      const topY = sillY + op.height;
      const opW = Math.max(0.1, opMax - opMin);
      const opMid = (opMin + opMax) * 0.5;
      if (h - topY > 0.08) {
        const lintelH = h - topY;
        segs.push(
          isHorizontal
            ? { lx: opMid, ly: topY + lintelH * 0.5, lz: fixedCoord, sx: opW, sy: lintelH, sz: wallT, solid: false }
            : { lx: fixedCoord, ly: topY + lintelH * 0.5, lz: opMid, sx: wallT, sy: lintelH, sz: opW, solid: false }
        );
      }
      // 窗台下墙（破窗可翻越但低墙可视）
      if (sillY > 0.08) {
        segs.push(
          isHorizontal
            ? { lx: opMid, ly: sillY * 0.5, lz: fixedCoord, sx: opW, sy: sillY, sz: wallT, solid: false }
            : { lx: fixedCoord, ly: sillY * 0.5, lz: opMid, sx: wallT, sy: sillY, sz: opW, solid: false }
        );
      }
      cursor = opMax;
    }
    if (end - cursor > 0.08) {
      const len = end - cursor;
      const mid = (cursor + end) * 0.5;
      segs.push(
        isHorizontal
          ? { lx: mid, ly: h * 0.5, lz: fixedCoord, sx: len, sy: h, sz: wallT, solid: true }
          : { lx: fixedCoord, ly: h * 0.5, lz: mid, sx: wallT, sy: h, sz: len, solid: true }
      );
    }
  };

  splitWall('N', w, halfD - wallT * 0.5, true);
  splitWall('S', w, -halfD + wallT * 0.5, true);
  splitWall('E', d - wallT * 2, halfW - wallT * 0.5, false);
  splitWall('W', d - wallT * 2, -halfW + wallT * 0.5, false);
  return segs;
}

// 检测玩家当前位置可触发的上下层/捷径/大门交互提示
export function findNearestGreyboxV3Interaction(x, y, z, layer, state = {}) {
  const candidates = [];
  if (layer === 'aboveground') {
    const b05Lad = GREYBOX_V3_LANDMARKS.b05Ladder;
    if (Math.hypot(x - b05Lad.x, z - b05Lad.z) <= 2.4) {
      candidates.push(
        y < 2.8
          ? { id: 'b05_climb_up', label: '[E] 攀爬 B05 西铁梯登二层平台（望东南天窗井）', dist: Math.hypot(x - b05Lad.x, z - b05Lad.z) }
          : { id: 'b05_climb_down', label: '[E] 沿 B05 西铁梯返回一层地面', dist: Math.hypot(x - b05Lad.x, z - b05Lad.z) }
      );
    }
    const eg = GREYBOX_V3_LANDMARKS.eastGate;
    if (Math.hypot(x - eg.x, z - eg.z) <= 4.5) {
      candidates.push({
        id: 'toggle_east_gate',
        label: state.eastGateOpen ? '[E] 关闭钢骨村东大门' : '[E] 开启钢骨村东大门（嵌崖4m咽喉口）',
        dist: Math.hypot(x - eg.x, z - eg.z),
      });
    }
    for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
      if (!al.interactable) continue;
      const dist = Math.hypot(x - al.x, z - al.z);
      if (dist <= 2.6) {
        candidates.push({ id: `enter_${al.id}`, alignment: al, label: `[E] 经 ${al.label} 下入地下层`, dist });
      }
    }
  } else {
    for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
      if (!al.interactable) continue;
      const dist = Math.hypot(x - al.x, z - al.z);
      if (dist <= 2.8) {
        candidates.push({ id: `exit_${al.id}`, alignment: al, label: `[E] 经 ${al.label} 返回地上层`, dist });
      }
    }
    if (Math.hypot(x - 103, z - 50) <= 3.0) {
      candidates.push({
        id: 'toggle_u4_u5_door',
        label: state.u5DoorOpen ? '[E] 关闭 U4→U5 战后单向铁门' : '[E] 推开 U4→U5 战后单向回返铁门',
        dist: Math.hypot(x - 103, z - 50),
      });
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0] || null;
}

export function createGreyboxV3BuildingColliders() {
  return GREYBOX_V3_BUILDINGS.map((b) => ({
    b,
    solidSegs: buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings).filter((s) => s.solid),
  }));
}

export function isGreyboxV3PointBlocked(nx, nz, state, buildingColliders) {
  const r = 0.42;
  if (state.layer === 'aboveground') {
    if (nx < 14.5 || nx > 132 || nz < 10.5 || nz > 97.5) return true;
    const eg = GREYBOX_V3_LANDMARKS.eastGate;
    if (Math.abs(nx - eg.x) < 0.9 + r && (Math.abs(nz - eg.z) >= eg.width * 0.5 - r || !state.eastGateOpen)) return true;
    if (state.player.y < 3.2) {
      for (const { b, solidSegs } of buildingColliders) {
        const loc = worldToBuildingLocal(b, nx, nz);
        if (Math.abs(loc.lx) > b.w * 0.5 + 1 || Math.abs(loc.lz) > b.d * 0.5 + 1) continue;
        for (const s of solidSegs) {
          if (Math.abs(loc.lx - s.lx) < s.sx * 0.5 + r && Math.abs(loc.lz - s.lz) < s.sz * 0.5 + r) return true;
        }
      }
    }
    return false;
  }
  if (!state.u5DoorOpen && Math.abs(nz - 50.0) < 0.45 + r && Math.abs(nx - 103.0) < 1.8) return true;
  for (const [cx, cz] of [[99, 45], [109, 45], [99, 35], [109, 35]]) {
    if (Math.abs(nx - cx) < 0.55 + r && Math.abs(nz - cz) < 0.55 + r) return true;
  }
  for (const rm of GREYBOX_V3_UNDERGROUND_ROOMS) {
    if (Math.abs(nx - rm.x) <= rm.w * 0.5 - 0.35 && Math.abs(nz - rm.z) <= rm.d * 0.5 - 0.35) return false;
  }
  // GB-07：U1 南拱门(x∈[60,64.2], z=74)↔U2-A 西拱门(x=65, z∈[69,73]) 宽 >=4.0m 过渡廊全直通（blockedCount === 0）
  const links = [[62.6, 72.0, 3.0, 2.8], [65.5, 71, 2.4, 2.6], [66.5, 81, 2.4, 2], [78, 75.5, 1.8, 3], [86, 71, 2.2, 2.6], [94, 68, 2.8, 2.2], [94, 50, 2.8, 2.2], [103, 50, 1.8, 2]];
  for (const [lx, lz, hw, hd] of links) {
    if (Math.abs(nx - lx) <= hw && Math.abs(nz - lz) <= hd) return false;
  }
  return true;
}

// GB-06：精确判定玩家是否处于 12 栋任一旋转建筑室内（用于自动收敛室内相机臂长 <= 2.6m）
export function isInsideAnyGreyboxBuilding(x, z, margin = 0.25) {
  for (const b of GREYBOX_V3_BUILDINGS) {
    const loc = worldToBuildingLocal(b, x, z);
    if (Math.abs(loc.lx) <= b.w * 0.5 - margin && Math.abs(loc.lz) <= b.d * 0.5 - margin) return b;
  }
  return null;
}

// GB-06：将 12 栋旋转建筑的实墙细分为 <=1.5m 紧凑微 AABB（外推半墙厚，严防任何轴对齐角点侵入 E01(+12°) 等室内有效空间！）
export function buildRotatedBuildingCameraColliders() {
  const boxes = [];
  for (const b of GREYBOX_V3_BUILDINGS) {
    const rad = (b.rotDeg * Math.PI) / 180;
    const c = Math.cos(rad); const s = Math.sin(rad);
    const segs = buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings).filter((g) => g.solid);
    for (const seg of segs) {
      const horiz = seg.sx >= seg.sz;
      const span = horiz ? seg.sx : seg.sz;
      const steps = Math.max(1, Math.ceil(span / 1.4));
      const piece = span / steps;
      const outN = horiz ? (seg.lz > 0 ? 0.14 : -0.14) : (seg.lx > 0 ? 0.14 : -0.14);
      for (let i = 0; i < steps; i += 1) {
        const off = -span * 0.5 + (i + 0.5) * piece;
        const lx = horiz ? seg.lx + off : seg.lx + outN;
        const lz = horiz ? seg.lz + outN : seg.lz + off;
        const wx = b.x + lx * c - lz * s;
        const planZ = b.z + lx * s + lz * c;
        const wz = planToWorldZ(planZ);
        const hx = (Math.abs(c) * (horiz ? piece : 0.24) + Math.abs(s) * (horiz ? 0.24 : piece)) * 0.45;
        const hz = (Math.abs(s) * (horiz ? piece : 0.24) + Math.abs(c) * (horiz ? 0.24 : piece)) * 0.45;
        boxes.push({ minX: wx - hx, maxX: wx + hx, minY: b.baseY, maxY: b.baseY + b.h, minZ: wz - hz, maxZ: wz + hz, buildingId: b.id });
      }
    }
  }
  return boxes;
}
