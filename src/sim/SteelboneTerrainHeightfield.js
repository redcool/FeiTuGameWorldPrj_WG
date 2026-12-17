// SteelboneTerrainHeightfield.js — 《废土中的正义》v0.5.0.0（决策 #88）240m×200m 马蹄山坳四端同源 0-GC 高度场与 22 栋大聚落精确布局真源（<= 420L，零 DOM / 零 Three.js）。
// 严格 1:1 落实 GD-GW-STEELBONE-22B-088 §1~§3：
//   1. sampleSteelboneTerrainY(x, z, baseY) 零 GC 纯数学高度场，供渲染地形网格、Ue5FeelOrchestrator Foot IK、SoulsCameraRig 防插地与全量建筑/NPC 落位四端共用；
//   2. 内圈 B01(+1.60m) / B02(+1.00m) / B03(0.00m) / B04(0.00m) / B05(+0.60m) 台地高程 + B05 登塔斜坡 (+0.60m -> +4.16m)；
//   3. 外圈 17 栋阶梯民居 H01~H17（M1~M4）、14 段马蹄断崖、26 段干砌石挡土墙、7 处干砌石阶、北坡 5 组 17 座低矮乱石坟与灵魂地标（老石井/大灶/双木板桥）。

export const STEELBONE_VALLEY_BOUNDS = Object.freeze({
  minX: -105,
  maxX: 135,
  minZ: -50,
  maxZ: 150,
  widthMeters: 240,
  depthMeters: 200,
});

export const STEELBONE_BUILDING_BASE_Y = Object.freeze({
  B01: 1.6,
  B02: 1.0,
  B03: 0.0,
  B04: 0.0,
  B05: 0.6,
});

function clamp01(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep(e0, e1, v) {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * 判断逻辑坐标 (x, z) 是否位于钢骨村马蹄山坳立体高度场作用范围内（东门外 x>=104 渐隐回 y=0 衔接旧公路）。
 */
export function isWithinSteelboneTerrainDomain(x, z) {
  return x >= -105 && x <= 112 && z >= -50 && z <= 150;
}

/**
 * GD-GW-STEELBONE-22B-088 §1.2 四端同源 0-GC 连续高度场唯一真源。
 * - baseY <= -3.0 时固定返回 -6.0（B01 20m×20m 地下室地坪 100% 兼容旧逻辑）；
 * - 村东门外 (x > 96) 在 [96..108] 平滑回落至 0.00m，无缝衔接东郊 (1,0) 废墟公路平面。
 */
export function sampleSteelboneTerrainY(x, z, baseY = 0) {
  if (baseY <= -3.0) return -6.0;
  if (!isWithinSteelboneTerrainDomain(x, z)) return 0.0;

  // 1) 内圈三平顶：B01 西台地(+1.60m)、B02 修械台(+1.00m)、东防线微坡含 B05(+0.60m)
  const b01 = (1 - smoothstep(8.0, 12.5, Math.abs(x - 50))) * (1 - smoothstep(8.5, 13.0, Math.abs(z - 68)));
  const b02 = (1 - smoothstep(7.5, 11.5, Math.abs(x - 26))) * (1 - smoothstep(6.5, 10.5, Math.abs(z - 52)));
  const east = smoothstep(64, 71, x) * (1 - smoothstep(14, 20, Math.abs(z - 27)));
  let h = Math.max(1.6 * b01, 1.0 * b02, 0.6 * east);

  // 2) 外圈西/北/南三坡阶梯民居台地 (+1.4 ~ +5.4m，正东谷口自动让平)
  const westT = 2.6 * smoothstep(14, 7, x) + 2.2 * smoothstep(-8, -16, x);
  const northT = 2.2 * smoothstep(78, 84, z) + 2.0 * smoothstep(95, 101, z) + 1.2 * smoothstep(110, 114, z);
  const southT = 1.4 * smoothstep(16, 9, z) + 1.6 * smoothstep(-2, -9, z);
  const eastClear = smoothstep(86, 94, x) * (1 - smoothstep(12, 20, Math.abs(z - 26)));
  h = Math.max(h, Math.max(westT, northT, southT) * (1 - eastClear));

  // 3) 谷心斜贯干涸排洪沟(-0.55m，中心线 xGully=42+(z-40)*0.22) + 双木板桥平整覆写(+0.08m)
  const inBridgeS = x >= 35.8 && x <= 41.8 && z >= 23.6 && z <= 27.4;
  const inBridgeM = x >= 39.6 && x <= 45.6 && z >= 40.8 && z <= 44.6;
  if (inBridgeS || inBridgeM) {
    h = 0.08;
  } else {
    const gZ = smoothstep(-10, -4, z) * (1 - smoothstep(54, 60, z));
    const gW = 1 - smoothstep(1.2, 3.6, Math.abs(x - (42 + (z - 40) * 0.22)));
    h -= 0.55 * gZ * gW * (1 - b01);
  }

  // 4) 三面马蹄断崖围墙(+12m ~ +22m，屋脊严格低于山脊线)
  const cliff = Math.max(
    16 * smoothstep(-34, -52, x),
    17 * smoothstep(127, 144, z),
    14 * smoothstep(-18, -34, z)
  );
  let totalY = h + cliff * (1 - eastClear);

  // 5) 正东谷口外侧 x∈[96, 108] 平滑过渡至东郊旧公路 y=0（零接缝）
  if (x > 96.0) {
    const eastBlend = 1 - smoothstep(96.0, 108.0, x);
    totalY *= eastBlend;
  }
  return totalY;
}

/**
 * 含 B05 登塔斜坡（+0.60m -> +4.16m）与东门外缓坡的可行走/Foot IK/相机防插地高度采样器（0 GC）。
 */
export function sampleSteelboneWalkableY(x, z, baseY = 0) {
  if (baseY <= -3.0) return -6.0;
  // B05 西侧登塔斜坡 x∈[67.5,73.5], z∈[21.0,23.6] 顺接东微坡 +0.60m -> 哨台 +4.16m
  if (x >= 67.5 && x <= 73.5 && z >= 21.0 && z <= 23.6) {
    const t = clamp01((x - 67.5) / 6.0);
    return 0.6 + t * 3.56;
  }
  return sampleSteelboneTerrainY(x, z, baseY);
}

export function getSteelboneBuildingBaseY(buildingId) {
  return STEELBONE_BUILDING_BASE_Y[buildingId] ?? 0.0;
}

/** 套件外框尺寸（100% 对齐 SharedAssets/glb/steelbone-v2-kit/manifest.json dimensionsMeters）。 */
export const HOUSE_KIT_DIMENSIONS = Object.freeze({
  M1: Object.freeze({ slotId: 'sbv2_house_m1', widthX: 5.68, heightY: 3.62, depthZ: 4.97 }),
  M2: Object.freeze({ slotId: 'sbv2_house_m2', widthX: 6.1, heightY: 3.85, depthZ: 5.33 }),
  M3: Object.freeze({ slotId: 'sbv2_house_m3', widthX: 4.9, heightY: 3.0, depthZ: 4.73 }),
  M4: Object.freeze({ slotId: 'sbv2_house_m4', widthX: 7.81, heightY: 4.02, depthZ: 5.52 }),
});

function buildRotatedHouseCollider(house) {
  const dim = HOUSE_KIT_DIMENSIONS[house.kitKey];
  const c = Math.abs(Math.cos(house.rotY));
  const s = Math.abs(Math.sin(house.rotY));
  // 适度内收 0.25m 留出屋檐/门帘擦边余量，避免角色在通道处被空气檐角卡住
  const halfX = Math.max(1.8, (dim.widthX * c + dim.depthZ * s) * 0.5 - 0.25);
  const halfZ = Math.max(1.8, (dim.widthX * s + dim.depthZ * c) * 0.5 - 0.25);
  return Object.freeze({
    id: `outer_house_${house.id}`,
    buildingId: house.id,
    label: house.label,
    minX: Number((house.x - halfX).toFixed(2)),
    maxX: Number((house.x + halfX).toFixed(2)),
    minY: Number((house.y - 0.2).toFixed(2)),
    maxY: Number((house.y + dim.heightY).toFixed(2)),
    minZ: Number((house.z - halfZ).toFixed(2)),
    maxZ: Number((house.z + halfZ).toFixed(2)),
  });
}

/**
 * 外圈 17 栋阶梯民居精确坐标表（H01~H17，100% 对齐 GD-GW-STEELBONE-22B-088 §2.2；与内圈 B01~B05 合计精确 22 栋，两两净距 >= 1.5m，0 重叠）。
 */
const RAW_OUTER_HOUSES = [
  // 西坡下台 y=+2.60m
  { id: 'H01', x: 2, y: 2.6, z: 64, rotY: 1.57, kitKey: 'M1', zone: 'west_lower', label: '林川塑料布门帘小屋' },
  { id: 'H02', x: 1, y: 2.6, z: 42, rotY: 1.48, kitKey: 'M4', zone: 'west_lower', label: '西坡双间石铁民居' },
  { id: 'H03', x: 2, y: 2.6, z: 24, rotY: 1.35, kitKey: 'M1', zone: 'west_lower', label: '西南坡石屋' },
  // 西坡上台 y=+4.80m
  { id: 'H04', x: -20, y: 4.8, z: 72, rotY: 1.57, kitKey: 'M1', zone: 'west_upper', label: '西崖上台半地穴石屋' },
  { id: 'H05', x: -21, y: 4.8, z: 50, rotY: 1.57, kitKey: 'M2', zone: 'west_upper', label: '苏禾/工坊青壮住屋' },
  { id: 'H06', x: -20, y: 4.8, z: 28, rotY: 1.42, kitKey: 'M4', zone: 'west_upper', label: '西南上台拐角复合屋' },
  // 北坡下台 y=+2.20m
  { id: 'H07', x: 26, y: 2.2, z: 88, rotY: 0.0, kitKey: 'M2', zone: 'north_lower', label: '冯老伯临缓坡向阳老屋' },
  { id: 'H08', x: 46, y: 2.2, z: 89, rotY: 0.0, kitKey: 'M2', zone: 'north_lower', label: '刘婶/陈小曼住屋' },
  { id: 'H09', x: 68, y: 2.2, z: 88, rotY: -0.15, kitKey: 'M4', zone: 'north_lower', label: '东北坡双间家庭屋' },
  // 北坡上台 y=+4.20m
  { id: 'H10', x: 20, y: 4.2, z: 104, rotY: 0.12, kitKey: 'M2', zone: 'north_upper', label: '北坡上台向阳棚屋' },
  { id: 'H11', x: 48, y: 4.2, z: 105, rotY: 0.0, kitKey: 'M1', zone: 'north_upper', label: '北坡中轴石屋' },
  { id: 'H12', x: 74, y: 4.2, z: 103, rotY: -0.18, kitKey: 'M2', zone: 'north_upper', label: '东北高台民居' },
  // 南坡低台 y=+1.40m
  { id: 'H13', x: 22, y: 1.4, z: 4, rotY: 3.14, kitKey: 'M3', zone: 'south_lower', label: '老赵头无障碍缓坡屋' },
  { id: 'H14', x: 48, y: 1.4, z: 4, rotY: 3.14, kitKey: 'M3', zone: 'south_lower', label: '丁兰住屋' },
  { id: 'H17', x: 72, y: 1.4, z: 4, rotY: 2.95, kitKey: 'M3', zone: 'south_lower', label: '王大爷临东口值勤小屋' },
  // 南坡上台 y=+3.00m
  { id: 'H15', x: 16, y: 3.0, z: -12, rotY: 3.02, kitKey: 'M3', zone: 'south_upper', label: '西南上阶低矮民居' },
  { id: 'H16', x: 44, y: 3.0, z: -13, rotY: 3.14, kitKey: 'M4', zone: 'south_upper', label: '南坡主双间民居' },
];

export const OUTER_VILLAGE_HOUSES_H01_H17 = Object.freeze(
  RAW_OUTER_HOUSES.map((h) =>
    Object.freeze({
      ...h,
      collider: buildRotatedHouseCollider(h),
    })
  )
);

/** 广场中轴灵魂地标与双木板桥（彻底撤除高架水塔）。 */
export const VILLAGE_SOUL_LANDMARKS = Object.freeze({
  oldStoneWell: Object.freeze({
    id: 'LANDMARK_OLD_STONE_WELL',
    slotId: 'sbv2_old_stone_well',
    label: '广场中轴老石井',
    x: 53.0,
    y: 0.0,
    z: 44.0,
    rotY: 0.3,
    collider: Object.freeze({
      id: 'landmark_col_old_stone_well',
      label: '老石井井栏',
      minX: 51.65,
      maxX: 54.35,
      minY: 0,
      maxY: 2.9,
      minZ: 42.65,
      maxZ: 45.35,
    }),
  }),
  communalStove: Object.freeze({
    id: 'LANDMARK_COMMUNAL_STOVE',
    slotId: 'sbv2_communal_stove',
    label: '中央公共稀粥大灶',
    x: 49.0,
    y: 0.0,
    z: 51.0,
    rotY: -0.2,
    collider: Object.freeze({
      id: 'landmark_col_communal_stove',
      label: '中央公共大灶',
      minX: 47.6,
      maxX: 50.1,
      minY: 0,
      maxY: 2.6,
      minZ: 50.65,
      maxZ: 52.1,
    }),
  }),
  woodBridges: Object.freeze([
    Object.freeze({
      id: 'LANDMARK_WOOD_BRIDGE_SOUTH',
      slotId: 'sbv2_wood_plank_bridge',
      label: '排洪沟南木板桥',
      x: 38.8,
      y: 0.08,
      z: 25.5,
      rotY: 0.22,
    }),
    Object.freeze({
      id: 'LANDMARK_WOOD_BRIDGE_MID',
      slotId: 'sbv2_wood_plank_bridge',
      label: '排洪沟中木板桥',
      x: 42.6,
      y: 0.08,
      z: 42.7,
      rotY: 0.22,
    }),
  ]),
});

/** 北坡高台 5 组低矮椭圆乱石坟（4+4+3+3+3=17 座，含 (50,5.4,118) 林烈石坟）。 */
export const NORTH_GRAVE_CLUSTERS = Object.freeze([
  Object.freeze({ id: 'GRAVE_CLUSTER_01', x: 30, y: 5.4, z: 117, rotY: 0.08, scale: 1.0, count: 4 }),
  Object.freeze({ id: 'GRAVE_CLUSTER_02', x: 40, y: 5.4, z: 121, rotY: -0.06, scale: 1.0, count: 4 }),
  Object.freeze({ id: 'GRAVE_CLUSTER_03_LINLIE', x: 50, y: 5.4, z: 118, rotY: 0.0, scale: 1.04, count: 3, isLinLieCluster: true }),
  Object.freeze({ id: 'GRAVE_CLUSTER_04', x: 60, y: 5.4, z: 121, rotY: 0.05, scale: 0.96, count: 3 }),
  Object.freeze({ id: 'GRAVE_CLUSTER_05', x: 70, y: 5.4, z: 117, rotY: -0.08, scale: 0.96, count: 3 }),
]);

/** 马蹄三面断崖 14 段精确拼接（西 5 + 北 4 + 南 3 wall_a + 西北/西南 2 wall_b，合抱 240×200m 山谷，东口敞开）。 */
export const HORSESHOE_CLIFF_PLACEMENTS = Object.freeze([
  // 西崖 5 段 wall_a（沿 x=-46, z∈[-10..120], 面向东 +X）
  Object.freeze({ id: 'CLIFF_W1', kind: 'wall_a', x: -46, y: 2.5, z: -2, rotY: Math.PI * 0.5, scaleX: 1.12, scaleY: 1.02, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_W2', kind: 'wall_a', x: -46, y: 2.5, z: 24, rotY: Math.PI * 0.5, scaleX: 1.12, scaleY: 1.08, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_W3', kind: 'wall_a', x: -46, y: 2.5, z: 50, rotY: Math.PI * 0.5, scaleX: 1.12, scaleY: 1.15, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_W4', kind: 'wall_a', x: -46, y: 2.5, z: 76, rotY: Math.PI * 0.5, scaleX: 1.12, scaleY: 1.12, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_W5', kind: 'wall_a', x: -46, y: 2.5, z: 102, rotY: Math.PI * 0.5, scaleX: 1.12, scaleY: 1.06, scaleZ: 1.0 }),
  // 北崖 4 段 wall_a（沿 z=136, x∈[-16..86], 面向南 -Z）
  Object.freeze({ id: 'CLIFF_N1', kind: 'wall_a', x: -10, y: 3.2, z: 136, rotY: Math.PI, scaleX: 1.12, scaleY: 1.05, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_N2', kind: 'wall_a', x: 18, y: 3.2, z: 136, rotY: Math.PI, scaleX: 1.15, scaleY: 1.14, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_N3', kind: 'wall_a', x: 48, y: 3.2, z: 136, rotY: Math.PI, scaleX: 1.18, scaleY: 1.18, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_N4', kind: 'wall_a', x: 78, y: 3.2, z: 136, rotY: Math.PI, scaleX: 1.16, scaleY: 1.04, scaleZ: 1.0 }),
  // 南崖 3 段 wall_a（沿 z=-26, x∈[-12..72], 面向北 +Z）
  Object.freeze({ id: 'CLIFF_S1', kind: 'wall_a', x: -4, y: 1.8, z: -26, rotY: 0, scaleX: 1.14, scaleY: 0.96, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_S2', kind: 'wall_a', x: 28, y: 1.8, z: -26, rotY: 0, scaleX: 1.18, scaleY: 1.02, scaleZ: 1.0 }),
  Object.freeze({ id: 'CLIFF_S3', kind: 'wall_a', x: 60, y: 1.8, z: -26, rotY: 0, scaleX: 1.18, scaleY: 0.94, scaleZ: 1.0 }),
  // 西北 & 西南 2 枚折角段 wall_b 封死无漏缝
  Object.freeze({ id: 'CLIFF_CORNER_NW', kind: 'wall_b', x: -42, y: 3.0, z: 130, rotY: Math.PI * 0.5, scaleX: 1.08, scaleY: 1.08, scaleZ: 1.08 }),
  Object.freeze({ id: 'CLIFF_CORNER_SW', kind: 'wall_b', x: -42, y: 2.0, z: -22, rotY: 0, scaleX: 1.08, scaleY: 1.0, scaleZ: 1.08 }),
]);

/** 外圈 3 道隐形防穿崖边界 AABB（防角色冲刺翻滚与相机穿崖）。 */
export const CLIFF_BOUNDARY_COLLIDERS = Object.freeze([
  Object.freeze({ id: 'cliff_bound_west', label: '马蹄西崖防穿边界', minX: -46, maxX: -37.5, minY: 0, maxY: 26, minZ: -26, maxZ: 136 }),
  Object.freeze({ id: 'cliff_bound_north', label: '马蹄北崖防穿边界', minX: -42, maxX: 94, minY: 0, maxY: 26, minZ: 127.5, maxZ: 138 }),
  Object.freeze({ id: 'cliff_bound_south', label: '马蹄南崖防穿边界', minX: -42, maxX: 94, minY: 0, maxY: 24, minZ: -28, maxZ: -18.5 }),
]);

/** 7 处干砌石阶精确落位（含 B01 正前 3.2m 宽石阶，走连续高度场斜坡防卡脚）。 */
export const DRY_STONE_STAIRS_PLACEMENTS = Object.freeze([
  Object.freeze({ id: 'STAIRS_B01_FRONT', x: 50, y: 0.0, z: 57.5, rotY: Math.PI, scaleY: 0.9 }),
  Object.freeze({ id: 'STAIRS_WEST_NORTH', x: 11, y: 0.0, z: 52, rotY: -Math.PI * 0.5, scaleY: 1.25 }),
  Object.freeze({ id: 'STAIRS_WEST_SOUTH', x: 11, y: 0.0, z: 34, rotY: -Math.PI * 0.5, scaleY: 1.25 }),
  Object.freeze({ id: 'STAIRS_NORTH_WEST', x: 36, y: 0.0, z: 80, rotY: Math.PI, scaleY: 1.15 }),
  Object.freeze({ id: 'STAIRS_NORTH_EAST', x: 62, y: 0.0, z: 80, rotY: Math.PI, scaleY: 1.15 }),
  Object.freeze({ id: 'STAIRS_NORTH_GRAVES', x: 50, y: 4.2, z: 110, rotY: Math.PI, scaleY: 0.72 }),
  Object.freeze({ id: 'STAIRS_SOUTH_MID', x: 35, y: 0.0, z: 12, rotY: 0, scaleY: 0.85 }),
]);

/** 26 段干砌石挡土墙沿 B01 前缘及西/北/南三坡台地排布（严格留空全部 7 处石阶通道）。 */
export const DRY_STONE_WALL_PLACEMENTS = Object.freeze([
  // B01 台地前缘 z=57.5（留空 x=50 石阶）
  { x: 43.2, y: 0.0, z: 57.5, rotY: 0, scaleY: 0.92 },
  { x: 56.8, y: 0.0, z: 57.5, rotY: 0, scaleY: 0.92 },
  // 西坡下台边沿 x=11（留空 z=34 与 z=52 石阶）
  { x: 11, y: 0.0, z: 22, rotY: Math.PI * 0.5, scaleY: 1.32 },
  { x: 11, y: 0.0, z: 28, rotY: Math.PI * 0.5, scaleY: 1.32 },
  { x: 11, y: 0.0, z: 42, rotY: Math.PI * 0.5, scaleY: 1.32 },
  { x: 11, y: 0.0, z: 60, rotY: Math.PI * 0.5, scaleY: 1.32 },
  { x: 11, y: 0.0, z: 67, rotY: Math.PI * 0.5, scaleY: 1.32 },
  { x: 11, y: 0.0, z: 74, rotY: Math.PI * 0.5, scaleY: 1.32 },
  // 西坡上台边沿 x=-11
  { x: -11, y: 2.5, z: 26, rotY: Math.PI * 0.5, scaleY: 1.28 },
  { x: -11, y: 2.5, z: 38, rotY: Math.PI * 0.5, scaleY: 1.28 },
  { x: -11, y: 2.5, z: 56, rotY: Math.PI * 0.5, scaleY: 1.28 },
  { x: -11, y: 2.5, z: 70, rotY: Math.PI * 0.5, scaleY: 1.28 },
  // 北坡下台边沿 z=80（留空 x=36 与 x=62 石阶）
  { x: 18, y: 0.0, z: 80, rotY: 0, scaleY: 1.18 },
  { x: 26, y: 0.0, z: 80, rotY: 0, scaleY: 1.18 },
  { x: 45, y: 0.0, z: 80, rotY: 0, scaleY: 1.18 },
  { x: 53, y: 0.0, z: 80, rotY: 0, scaleY: 1.18 },
  { x: 72, y: 0.0, z: 80, rotY: 0, scaleY: 1.18 },
  // 北坡上台边沿 z=97
  { x: 22, y: 2.1, z: 97, rotY: 0, scaleY: 1.15 },
  { x: 36, y: 2.1, z: 97, rotY: 0, scaleY: 1.15 },
  { x: 54, y: 2.1, z: 97, rotY: 0, scaleY: 1.15 },
  { x: 70, y: 2.1, z: 97, rotY: 0, scaleY: 1.15 },
  // 北坡坟台前缘 z=110（留空 x=50 石阶）
  { x: 34, y: 4.1, z: 110, rotY: 0, scaleY: 0.78 },
  { x: 66, y: 4.1, z: 110, rotY: 0, scaleY: 0.78 },
  // 南坡低台边沿 z=12（留空 x=35 石阶）
  { x: 22, y: 0.0, z: 12, rotY: 0, scaleY: 0.86 },
  { x: 48, y: 0.0, z: 12, rotY: 0, scaleY: 0.86 },
  { x: 64, y: 0.0, z: 12, rotY: 0, scaleY: 0.86 },
].map((w, idx) => Object.freeze({ id: `STONE_WALL_${String(idx + 1).padStart(2, '0')}`, ...w })));

/**
 * 校验内圈 5 栋 + 外圈 17 栋 = 精确 22 栋建筑零重叠且两两净距 >= 1.5m。
 */
export function validateSteelbone22BuildingLayout(innerBuildings = []) {
  const boxes = [];
  for (const b of innerBuildings) {
    if (!b?.outerBox) continue;
    boxes.push({
      id: b.buildingId,
      minX: b.outerBox.minX,
      maxX: b.outerBox.maxX,
      minZ: b.outerBox.minZ,
      maxZ: b.outerBox.maxZ,
    });
  }
  for (const h of OUTER_VILLAGE_HOUSES_H01_H17) {
    boxes.push({
      id: h.id,
      minX: h.collider.minX,
      maxX: h.collider.maxX,
      minZ: h.collider.minZ,
      maxZ: h.collider.maxZ,
    });
  }

  const errors = [];
  let minPairClearanceMeters = Infinity;
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i];
      const b = boxes[j];
      const dx = Math.max(0, a.minX - b.maxX, b.minX - a.maxX);
      const dz = Math.max(0, a.minZ - b.maxZ, b.minZ - a.maxZ);
      const dist = Math.hypot(dx, dz);
      if (dist < minPairClearanceMeters) minPairClearanceMeters = dist;
      if (dist < 1.5) {
        errors.push(`${a.id} 与 ${b.id} 净距 ${dist.toFixed(2)}m < 1.5m`);
      }
    }
  }
  return {
    valid: errors.length === 0 && boxes.length === 22,
    totalBuildings: boxes.length,
    innerCount: innerBuildings.length,
    outerCount: OUTER_VILLAGE_HOUSES_H01_H17.length,
    minPairClearanceMeters: Number.isFinite(minPairClearanceMeters) ? Number(minPairClearanceMeters.toFixed(2)) : 0,
    errors,
  };
}
