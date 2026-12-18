// SteelboneVillageBlueprint.js — 钢骨村（区块 0,0）5 栋可探索建筑、15 处交互点与室内外氛围纯数据蓝图。
// 严格对齐：
//   - GameDesigner《钢骨村场景建筑探索与随机奖励设计案.md》（§1~§3）
//   - ArtDirector《废土宇宙视觉风格与低模质感总规范.md》（§2~§4）
//   - WorldWriter 正典与合规地名规范（国家科学研究院、青岩、平川、蓉城、天启）
// 纯数据结构模块，零 DOM / Three.js 依赖，供纯逻辑碰撞、渲染构建与 Node 单元测试共用。

export const STEELBONE_CHUNK_KEY = '0,0';
export const PLAYER_COLLISION_RADIUS_METERS = 0.45;

import {
  OUTER_VILLAGE_HOUSES_H01_H17,
  STEELBONE_BUILDING_BASE_Y,
  sampleSteelboneTerrainY,
} from './SteelboneTerrainHeightfield.js';

export { OUTER_VILLAGE_HOUSES_H01_H17, STEELBONE_BUILDING_BASE_Y, sampleSteelboneTerrainY };

/** 室外基准气候（钢骨村 / 旧国道 / 青岩室外，进屋严格保持同级亮度不压暗）。 */
export const OUTDOOR_STEELBONE_ATMOSPHERE = Object.freeze({
  zoneId: 'outdoor_steelbone',
  displayName: '钢骨村室外广场',
  fogColorHex: 0xbfc3c0,
  fogDensity: 0.0032,
  sunIntensity: 1.45,
  hemiSkyHex: 0xdce4ea,
  hemiGroundHex: 0x847a6e,
  hemiIntensity: 0.88,
  cameraArmMeters: 5.2,
  flashlightEnabled: false,
  hideRoofWhenBlended: false,
});

/** 决策 #91：按 landmark_b05_license_watchtower.glb 实模世界包围盒 (X[73.05..78.95], Z[24.0..28.0], Y[0.6..7.16]) 精确重建 B05 四角钢腿碰撞体（避开底层撬棍/药瓶/西门/梯子通道）。 */
export const B05_REAL_WATCHTOWER_COLLIDERS = Object.freeze([
  Object.freeze({ id: 'b05_real_leg_sw', label: 'B05 哨塔西南钢柱', minX: 73.25, maxX: 73.85, minY: 0.6, maxY: 4.16, minZ: 24.15, maxZ: 24.75 }),
  Object.freeze({ id: 'b05_real_leg_nw', label: 'B05 哨塔西北钢柱', minX: 73.25, maxX: 73.85, minY: 0.6, maxY: 4.16, minZ: 27.25, maxZ: 27.85 }),
  Object.freeze({ id: 'b05_real_leg_se', label: 'B05 哨塔东南钢柱', minX: 78.25, maxX: 78.85, minY: 0.6, maxY: 4.16, minZ: 24.15, maxZ: 24.75 }),
  Object.freeze({ id: 'b05_real_leg_ne', label: 'B05 哨塔东北钢柱', minX: 78.25, maxX: 78.85, minY: 0.6, maxY: 4.16, minZ: 27.25, maxZ: 27.85 }),
]);

/** 广场静态 Prefab 障碍碰撞体（遵循第 20 条 Prefab 规范：篝火石圈与指路桩立柱自带实体碰撞，防穿模）。 */
export const STEELBONE_PLAZA_OBSTACLES = Object.freeze([
  Object.freeze({
    id: 'plaza_bonfire_pit',
    label: '广场篝火石圈',
    minX: 45.75,
    maxX: 47.85,
    minY: 0,
    maxY: 1.25,
    minZ: 51.75,
    maxZ: 53.85,
  }),
  // PMD-06：广场指路牌西移至 (44.4, 55.6) 彻底让开首屏主角直视周村长与 B01 防爆门的视线走廊，同步配立柱碰撞体
  Object.freeze({
    id: 'plaza_direction_signpost',
    label: '广场方向指路桩',
    minX: 44.15,
    maxX: 44.65,
    minY: 0,
    maxY: 2.15,
    minZ: 55.35,
    maxZ: 55.85,
  }),
]);

/**
 * 依据建筑外框与开口定义，生成精确的墙体碰撞与渲染段列表（保证所有门洞/破窗与几何 100% 一致）。
 */
function buildPerimeterWallSegments(buildingId, outerBox, wallThickness, heightMeters, openings) {
  const segments = [];
  const { minX, maxX, minZ, maxZ } = outerBox;
  const openingMap = { north: [], south: [], east: [], west: [] };
  for (const opening of openings) {
    openingMap[opening.side].push(opening);
  }

  // 北墙 (maxZ - t .. maxZ) 与南墙 (minZ .. minZ + t) 沿 X 轴切分
  for (const side of ['south', 'north']) {
    const zMin = side === 'south' ? minZ : maxZ - wallThickness;
    const zMax = side === 'south' ? minZ + wallThickness : maxZ;
    const sorted = [...openingMap[side]].sort((a, b) => a.center - b.center);
    let cursorX = minX;
    let partIndex = 0;

    for (const op of sorted) {
      const gapStart = Math.max(minX, op.center - op.width * 0.5);
      const gapEnd = Math.min(maxX, op.center + op.width * 0.5);
      if (gapStart - cursorX > 0.05) {
        segments.push({
          id: `${buildingId}_wall_${side}_${partIndex++}`,
          minX: cursorX,
          maxX: gapStart,
          minY: 0,
          maxY: heightMeters,
          minZ: zMin,
          maxZ: zMax,
        });
      }
      cursorX = Math.max(cursorX, gapEnd);
    }
    if (maxX - cursorX > 0.05) {
      segments.push({
        id: `${buildingId}_wall_${side}_${partIndex++}`,
        minX: cursorX,
        maxX: maxX,
        minY: 0,
        maxY: heightMeters,
        minZ: zMin,
        maxZ: zMax,
      });
    }
  }

  // 西墙 (minX .. minX + t) 与东墙 (maxX - t .. maxX) 沿 Z 轴切分（内缩墙厚避免角部重叠）
  for (const side of ['west', 'east']) {
    const xMin = side === 'west' ? minX : maxX - wallThickness;
    const xMax = side === 'west' ? minX + wallThickness : maxX;
    const sorted = [...openingMap[side]].sort((a, b) => a.center - b.center);
    let cursorZ = minZ + wallThickness;
    const endZ = maxZ - wallThickness;
    let partIndex = 0;

    for (const op of sorted) {
      const gapStart = Math.max(cursorZ, op.center - op.width * 0.5);
      const gapEnd = Math.min(endZ, op.center + op.width * 0.5);
      if (gapStart - cursorZ > 0.05) {
        segments.push({
          id: `${buildingId}_wall_${side}_${partIndex++}`,
          minX: xMin,
          maxX: xMax,
          minY: 0,
          maxY: heightMeters,
          minZ: cursorZ,
          maxZ: gapStart,
        });
      }
      cursorZ = Math.max(cursorZ, gapEnd);
    }
    if (endZ - cursorZ > 0.05) {
      segments.push({
        id: `${buildingId}_wall_${side}_${partIndex++}`,
        minX: xMin,
        maxX: xMax,
        minY: 0,
        maxY: heightMeters,
        minZ: cursorZ,
        maxZ: endZ,
      });
    }
  }

  return segments;
}

/**
 * 钢骨村 5 栋可探索建筑蓝图（B01~B05，严格零重叠、门洞净宽 >= 2.4m、室内通道 >= 2.2m）。
 */
export const STEELBONE_BUILDINGS = Object.freeze([
  (() => {
    const outerBox = { minX: 44, maxX: 56, minY: 0, maxY: 3.8, minZ: 60, maxZ: 76 };
    const openings = [
      {
        openingId: 'B01_SOUTH_BLAST_DOOR',
        side: 'south',
        center: 50,
        width: 2.6,
        height: 3.0,
        doorType: 'blast_hinge',
        displayName: 'B01 村长室重门',
        openDurationSeconds: 1.1,
        initialState: 'CLOSED',
        doorBox: { minX: 48.7, maxX: 51.3, minY: 0, maxY: 3.0, minZ: 59.8, maxZ: 60.6 },
        interactPoint: { x: 50, y: 0, z: 60 },
      },
    ];
    return Object.freeze({
      buildingId: 'B01',
      displayName: '周村长棚屋 · 防辐射地窖',
      baseY: STEELBONE_BUILDING_BASE_Y.B01,
      riskTier: 'safe',
      center: { x: 50, z: 68 },
      outerBox,
      wallThickness: 0.8,
      heightMeters: 3.8,
      hideRoofWhenInside: false,
      safeNoEnemyLine: true,
      openings,
      wallSegments: buildPerimeterWallSegments('B01', outerBox, 0.8, 3.8, openings),
      interiorObstacles: [
        // 中轴对称 2 根单块无重叠承重柱（高度 3.66m 顶面 3.74m < 3.80m 屋顶板，根治共面 Z-fighting 闪烁）
        { id: 'B01_pillar_west', label: '承重柱', minX: 47.12, maxX: 47.88, minY: 0.08, maxY: 3.74, minZ: 65.62, maxZ: 66.38 },
        { id: 'B01_pillar_east', label: '承重柱', minX: 52.12, maxX: 52.88, minY: 0.08, maxY: 3.74, minZ: 65.62, maxZ: 66.38 },
        // 东墙翻倒行军床（矮障碍，距柱子与北侧通道均 >= 2.2m）
        { id: 'B01_bunk_1', label: '翻倒行军床', minX: 53.8, maxX: 55.1, minY: 0, maxY: 0.7, minZ: 62.2, maxZ: 64.4 },
      ],
      zoneVolume: {
        interiorBox: { minX: 44.6, maxX: 55.4, minY: 0, maxY: 3.8, minZ: 60.4, maxZ: 75.4 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B01',
          displayName: '防辐射地窖室内',
          fogColorHex: 0xbfc3c0,
          fogDensity: 0.0032,
          sunIntensity: 1.45,
          hemiSkyHex: 0xdce4ea,
          hemiGroundHex: 0x847a6e,
          hemiIntensity: 0.88,
          cameraArmMeters: 4.8,
          flashlightEnabled: true,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        // v0.2.4.0（GD-GW-SB-H3-001 §3.3）：B01 地窖暖色工业笼灯点光源（严守进屋不压暗环境光红线）
        { lampId: 'LAMP_B01_FRONT', colorHex: 0xf7cfa0, intensity: 2.2, distance: 13, decay: 1.5, localPos: { x: 50.0, y: 3.35, z: 63.2 } },
        { lampId: 'LAMP_B01_BACK', colorHex: 0xf2ba78, intensity: 2.0, distance: 13, decay: 1.5, localPos: { x: 50.0, y: 3.35, z: 71.8 } },
      ],
    });
  })(),

  (() => {
    const outerBox = { minX: 19, maxX: 33, minY: 0, maxY: 4.6, minZ: 46, maxZ: 58 };
    const openings = [
      {
        openingId: 'B02_EAST_HANGAR_DOOR',
        side: 'east',
        center: 52,
        width: 4.0,
        height: 3.8,
        doorType: 'always_open',
        displayName: '东向机库卷帘门',
        openDurationSeconds: 0,
        initialState: 'OPEN',
        doorBox: null,
        interactPoint: { x: 33, y: 0, z: 52 },
      },
      {
        openingId: 'B02_SOUTH_SIDE_DOOR',
        side: 'south',
        center: 26,
        width: 2.4,
        height: 2.8,
        doorType: 'always_open',
        displayName: '工坊南侧门',
        openDurationSeconds: 0,
        initialState: 'OPEN',
        doorBox: null,
        interactPoint: { x: 26, y: 0, z: 46 },
      },
    ];
    return Object.freeze({
      buildingId: 'B02',
      displayName: '旧车床修械棚（罗拓）',
      baseY: STEELBONE_BUILDING_BASE_Y.B02,
      riskTier: 'safe',
      center: { x: 26, z: 52 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 4.6,
      hideRoofWhenInside: false,
      safeNoEnemyLine: true,
      openings,
      wallSegments: buildPerimeterWallSegments('B02', outerBox, 0.6, 4.6, openings),
      interiorObstacles: [
        // 西侧机甲诊断维护台（留出回字形 >= 2.6m 环绕通道）
        { id: 'B02_mech_gantry', label: '东风-07 维护架', minX: 20.0, maxX: 21.8, minY: 0, maxY: 2.6, minZ: 52.8, maxZ: 56.2 },
        { id: 'B02_workbench', label: '机械工作台', minX: 20.8, maxX: 23.6, minY: 0, maxY: 1.0, minZ: 47.0, maxZ: 48.2 },
      ],
      zoneVolume: {
        interiorBox: { minX: 19.4, maxX: 32.6, minY: 0, maxY: 4.6, minZ: 46.4, maxZ: 57.6 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B02',
          displayName: '旧车床修械棚',
          fogColorHex: 0xbfc3c0,
          fogDensity: 0.0032,
          sunIntensity: 1.45,
          hemiSkyHex: 0xdce4ea,
          hemiGroundHex: 0x847a6e,
          hemiIntensity: 0.88,
          cameraArmMeters: 5.0,
          flashlightEnabled: false,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        { lampId: 'LAMP_B02_MAIN', colorHex: 0xf5c78e, intensity: 2.35, distance: 15, decay: 1.45, localPos: { x: 27.2, y: 4.1, z: 52.0 } },
        // v0.2.7.0（GW-R3）：补亮 B02 修械棚西侧后墙与维护架作业面（严守不增额外光源预算、不压暗环境光 sun=1.45/hemi=0.88）
        { lampId: 'LAMP_B02_LATHE', colorHex: 0xe3eef5, intensity: 2.45, distance: 14.5, decay: 1.35, localPos: { x: 21.8, y: 3.15, z: 52.2 } },
      ],
    });
  })(),

  (() => {
    const outerBox = { minX: 68, maxX: 80, minY: 0, maxY: 4.0, minZ: 47, maxZ: 61 };
    const openings = [
      {
        openingId: 'B03_WEST_MAIN_DOOR',
        side: 'west',
        center: 54,
        width: 2.6,
        height: 2.8,
        doorType: 'always_open',
        displayName: '零件库西正门',
        openDurationSeconds: 0,
        initialState: 'OPEN',
        doorBox: null,
        interactPoint: { x: 68, y: 0, z: 54 },
      },
      {
        openingId: 'B03_NORTH_BROKEN_WINDOW',
        side: 'north',
        center: 74,
        width: 2.4,
        height: 2.0,
        doorType: 'window_vault',
        displayName: '北侧破窗捷径',
        openDurationSeconds: 0.25,
        initialState: 'WINDOW_VAULT',
        doorBox: { minX: 72.8, maxX: 75.2, minY: 0, maxY: 0.55, minZ: 60.4, maxZ: 61.0 },
        interactPoint: { x: 74, y: 0, z: 61 },
      },
    ];
    return Object.freeze({
      buildingId: 'B03',
      displayName: '废品零件库',
      baseY: STEELBONE_BUILDING_BASE_Y.B03,
      riskTier: 'mid',
      center: { x: 74, z: 54 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 4.0,
      hideRoofWhenInside: false,
      safeNoEnemyLine: false,
      openings,
      wallSegments: buildPerimeterWallSegments('B03', outerBox, 0.6, 4.0, openings),
      interiorObstacles: [
        // 2 组并排 1.4x4.0m 废铁货架：中通道 2.8m，两侧通道各 2.6m（日字双环绕柱通道）
        { id: 'B03_shelf_west', label: '废铁货架', minX: 71.2, maxX: 72.6, minY: 0, maxY: 2.1, minZ: 52.0, maxZ: 56.0 },
        { id: 'B03_shelf_east', label: '废铁货架', minX: 75.4, maxX: 76.8, minY: 0, maxY: 2.1, minZ: 52.0, maxZ: 56.0 },
      ],
      zoneVolume: {
        interiorBox: { minX: 68.4, maxX: 79.6, minY: 0, maxY: 4.0, minZ: 47.4, maxZ: 60.6 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B03',
          displayName: '废品零件库室内',
          fogColorHex: 0xbfc3c0,
          fogDensity: 0.0032,
          sunIntensity: 1.45,
          hemiSkyHex: 0xdce4ea,
          hemiGroundHex: 0x847a6e,
          hemiIntensity: 0.88,
          cameraArmMeters: 4.8,
          flashlightEnabled: true,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        { lampId: 'LAMP_B03_WEST', colorHex: 0xf0c082, intensity: 2.0, distance: 12, decay: 1.5, localPos: { x: 70.4, y: 3.55, z: 54.0 } },
        { lampId: 'LAMP_B03_EAST', colorHex: 0xebb778, intensity: 1.9, distance: 12, decay: 1.5, localPos: { x: 76.6, y: 3.55, z: 54.0 } },
      ],
    });
  })(),

  (() => {
    const outerBox = { minX: 26, maxX: 38, minY: 0, maxY: 3.6, minZ: 23, maxZ: 33 };
    const openings = [
      {
        openingId: 'B04_NORTH_MAIN_DOOR',
        side: 'north',
        center: 32,
        width: 2.4,
        height: 2.6,
        doorType: 'always_open',
        displayName: '诊所北正门',
        openDurationSeconds: 0,
        initialState: 'OPEN',
        doorBox: null,
        interactPoint: { x: 32, y: 0, z: 33 },
      },
      {
        openingId: 'B04_EAST_ONEWAY_DOOR',
        side: 'east',
        center: 28,
        width: 2.4,
        height: 2.6,
        doorType: 'one_way_inside_east',
        displayName: '诊所东侧内锁暗门',
        openDurationSeconds: 0.65,
        initialState: 'LOCKED_ONE_WAY',
        doorBox: { minX: 37.4, maxX: 38.0, minY: 0, maxY: 2.6, minZ: 26.8, maxZ: 29.2 },
        interactPoint: { x: 37.7, y: 0, z: 28 },
      },
    ];
    return Object.freeze({
      buildingId: 'B04',
      displayName: '废弃诊所与民防物资站',
      baseY: STEELBONE_BUILDING_BASE_Y.B04,
      riskTier: 'mid',
      center: { x: 32, z: 28 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 3.6,
      hideRoofWhenInside: false,
      safeNoEnemyLine: false,
      openings,
      wallSegments: buildPerimeterWallSegments('B04', outerBox, 0.6, 3.6, openings),
      interiorObstacles: [
        // L 形内隔墙（西端内缩 0.02m 避开西内墙 26.60 共面 Z-fighting，高 2.4m 防镜头遮挡）
        { id: 'B04_partition_wall', label: '诊所内隔墙', minX: 26.62, maxX: 34.4, minY: 0.08, maxY: 2.4, minZ: 27.9, maxZ: 28.4 },
      ],
      zoneVolume: {
        interiorBox: { minX: 26.4, maxX: 37.6, minY: 0, maxY: 3.6, minZ: 23.4, maxZ: 32.6 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B04',
          displayName: '废弃诊所室内',
          fogColorHex: 0xbfc3c0,
          fogDensity: 0.0032,
          sunIntensity: 1.45,
          hemiSkyHex: 0xdce4ea,
          hemiGroundHex: 0x847a6e,
          hemiIntensity: 0.88,
          cameraArmMeters: 4.8,
          flashlightEnabled: true,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        { lampId: 'LAMP_B04_HALL', colorHex: 0xf6dfbe, intensity: 2.1, distance: 12, decay: 1.5, localPos: { x: 32.2, y: 3.18, z: 30.6 } },
        { lampId: 'LAMP_B04_WARD', colorHex: 0xcbe8d6, intensity: 1.6, distance: 11, decay: 1.5, localPos: { x: 31.5, y: 3.12, z: 25.4 } },
      ],
    });
  })(),

  (() => {
    const outerBox = { minX: 71, maxX: 81, minY: 0, maxY: 3.2, minZ: 21, maxZ: 31 };
    const openings = [
      {
        openingId: 'B05_WEST_IRON_DOOR',
        side: 'west',
        center: 26,
        width: 2.6,
        height: 2.6,
        doorType: 'always_open',
        displayName: '岗哨底层西铁门',
        openDurationSeconds: 0,
        initialState: 'OPEN',
        doorBox: null,
        interactPoint: { x: 71, y: 0, z: 26 },
      },
    ];
    return Object.freeze({
      buildingId: 'B05',
      displayName: '东村口车牌瞭望岗哨',
      baseY: STEELBONE_BUILDING_BASE_Y.B05,
      riskTier: 'high',
      center: { x: 76, z: 26 },
      outerBox,
      wallThickness: 0.5,
      heightMeters: 3.2,
      hideRoofWhenInside: false,
      safeNoEnemyLine: false,
      openings,
      wallSegments: buildPerimeterWallSegments('B05', outerBox, 0.5, 3.2, openings),
      interiorObstacles: [
        // 中央单块钢架核心柱（顶面 3.14m < 3.20m 二层底板，零共面闪烁）
        { id: 'B05_center_pillar', label: '钢架核心柱', minX: 75.56, maxX: 76.44, minY: 0.08, maxY: 3.14, minZ: 25.56, maxZ: 26.44 },
      ],
      // v0.5.0.0 + v0.5.2.0（决策 #91）：B05 实模边界对齐 landmark_b05_license_watchtower.glb，斜坡起点贴合 x=64.8 实际地形高程 (+0.05m) 根治绕塔侧面瞬移上顶
      realGlbBounds: Object.freeze({ minX: 73.05, maxX: 78.95, minY: 0.6, maxY: 7.16, minZ: 24.0, maxZ: 28.0 }),
      upperPlatform: {
        minX: 70.9,
        maxX: 81.1,
        minZ: 20.9,
        maxZ: 31.1,
        floorY: 4.16,
        rampBox: { minX: 64.8, maxX: 71.1, minZ: 21.2, maxZ: 23.2, startX: 64.8, endX: 70.8, startY: 0.05, endY: 4.16 },
      },
      zoneVolume: {
        interiorBox: { minX: 71.3, maxX: 80.7, minY: 0, maxY: 2.6, minZ: 21.3, maxZ: 30.7 },
        bufferMarginMeters: 1.2,
        atmosphere: {
          zoneId: 'zone_B05',
          displayName: '村口岗哨底层',
          fogColorHex: 0xbfc3c0,
          fogDensity: 0.0032,
          sunIntensity: 1.45,
          hemiSkyHex: 0xdce4ea,
          hemiGroundHex: 0x847a6e,
          hemiIntensity: 0.88,
          cameraArmMeters: 4.8,
          flashlightEnabled: false,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        // v0.2.4.0 & SP-26：避开中央钢柱 B05_center_pillar，双侧暖色工业笼灯点亮底层弹药箱与猎犬/军械箱（同时保底无商资室内清晰可读）
        { lampId: 'LAMP_B05_WEST', colorHex: 0xf5c284, intensity: 6.2, distance: 14, decay: 1.25, localPos: { x: 73.2, y: 2.75, z: 25.8 } },
        { lampId: 'LAMP_B05_EAST', colorHex: 0xf5c284, intensity: 6.2, distance: 14, decay: 1.25, localPos: { x: 78.8, y: 2.75, z: 25.8 } },
      ],
    });
  })(),
]);

/**
 * 钢骨村 15 处室内探索交互点（严格对齐策划案 §2 & AssetDev 供货清单 §3）。
 */
export const STEELBONE_CONTAINERS = Object.freeze([
  // B01 03 号掩体安全屋（3 处）
  {
    containerId: 'L_B01_CRATE',
    legacyLootTableId: 3001,
    buildingId: 'B01',
    displayName: '03号掩体应急补给箱',
    interactionKind: 'loot',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'formaLootCrate',
    localPosition: { x: 46.2, y: 0, z: 72.5 },
    rotationY: 0.3,
    fixedRewardSpec: {
      rarityTier: 'RARE',
      alloyReward: 25,
      items: [
        { itemCode: 'wep_old_pistol', displayName: '旧时代 9mm 手枪', quantity: 1, rewardCategory: 'WEAPON', rarityTier: 'RARE' },
        { itemCode: 'item_rad_med', displayName: '旧民防抗辐射药', quantity: 1, rewardCategory: 'MEDICAL', rarityTier: 'UNCOMMON' },
      ],
      flavorNote: '旧民防工程遗留的密封高熵合金片、防身手枪与抗辐射药',
    },
  },
  {
    containerId: 'L_B01_LOCKER',
    buildingId: 'B01',
    displayName: '旧民防铁皮储物柜',
    interactionKind: 'loot',
    poolId: 'POOL_VILLAGE_LOW',
    visualTierHint: 'COMMON',
    modelKey: 'propLocker',
    localPosition: { x: 54.0, y: 0, z: 71.0 },
    rotationY: -Math.PI * 0.5,
  },
  {
    containerId: 'L_B01_TERMINAL',
    buildingId: 'B01',
    displayName: '旧地窖收音终端',
    interactionKind: 'terminal',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'propLaptop',
    localPosition: { x: 50.0, y: 0, z: 74.2 },
    rotationY: Math.PI,
    narrativeMessage: '【地窖收音终端】已休整回复生命与精力：短波杂音夹杂北边高频金属扫频，建议前往 B02 修械棚整备后登哨塔远眺。',
  },

  // B02 旧车床修械棚（3 处）
  {
    containerId: 'L_B02_TOOLBOX',
    buildingId: 'B02',
    displayName: '罗拓精密工具箱',
    interactionKind: 'loot',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'propToolbox',
    localPosition: { x: 22.5, y: 0, z: 48.0 },
    rotationY: 0.4,
    fixedRewardSpec: {
      rarityTier: 'RARE',
      alloyReward: 20,
      items: [
        { itemCode: 'mat_repair_parts', displayName: '罗拓修械精密零件', quantity: 3, rewardCategory: 'PARTS', rarityTier: 'UNCOMMON' },
      ],
      flavorNote: '修械棚必备的精密扳手与高熵合金焊料',
    },
  },
  {
    containerId: 'L_B02_MECH_BENCH',
    buildingId: 'B02',
    displayName: '罗拓车床修械台',
    interactionKind: 'workbench',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'propWorkbench',
    localPosition: { x: 23.0, y: 0, z: 54.5 },
    rotationY: Math.PI * 0.5,
    narrativeMessage: '【旧车床修械棚】已完成林川半熔砍刀磨刃强化（攻击 +6），止血包与旧手枪已装入快捷槽（单兵负重 6.8 / 10.0 kg）。',
  },
  {
    containerId: 'L_B02_PARTS_CRATE',
    buildingId: 'B02',
    displayName: '机库备件铁箱',
    interactionKind: 'loot',
    poolId: 'POOL_VILLAGE_LOW',
    visualTierHint: 'COMMON',
    modelKey: 'propCrateClosed',
    localPosition: { x: 30.2, y: 0, z: 56.2 },
    rotationY: -0.25,
  },

  // B03 废品零件库（3 处）
  {
    containerId: 'L_B03_SHELF_BOX',
    buildingId: 'B03',
    displayName: '中排高熵零件箱',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'UNCOMMON',
    modelKey: 'formaLootCrate',
    localPosition: { x: 74.0, y: 0, z: 53.5 },
    rotationY: 0,
    onClaimTrigger: 'b03_hound_ambush',
  },
  {
    containerId: 'L_B03_LOCKER',
    buildingId: 'B03',
    displayName: '东北角上锁工具柜',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'UNCOMMON',
    modelKey: 'propPowerBox',
    localPosition: { x: 78.5, y: 0, z: 58.2 },
    rotationY: -Math.PI * 0.5,
  },
  {
    containerId: 'L_B03_SALVAGE',
    buildingId: 'B03',
    displayName: '报废猎犬拆解台',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'RARE',
    modelKey: 'propWorkbench',
    localPosition: { x: 78.2, y: 0, z: 49.0 },
    rotationY: -Math.PI * 0.5,
  },

  // B04 废弃诊所与民防物资站（3 处）
  {
    containerId: 'L_B04_MED_CAB',
    buildingId: 'B04',
    displayName: '后室应急药柜',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'UNCOMMON',
    modelKey: 'propMedicalShelf',
    localPosition: { x: 28.2, y: 0, z: 25.5 },
    rotationY: Math.PI * 0.5,
    preferredCategory: 'MEDICAL',
  },
  {
    containerId: 'L_B04_CRATE',
    buildingId: 'B04',
    displayName: '民防密封物资箱',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'UNCOMMON',
    modelKey: 'propMedicalContainer',
    localPosition: { x: 35.5, y: 0, z: 25.0 },
    rotationY: -0.4,
  },
  {
    containerId: 'L_B04_DESK',
    buildingId: 'B04',
    displayName: '前厅陈旧病历台',
    interactionKind: 'loot',
    poolId: 'POOL_VILLAGE_LOW',
    visualTierHint: 'COMMON',
    modelKey: 'propDesk',
    localPosition: { x: 30.0, y: 0, z: 30.8 },
    rotationY: 0,
    narrativeMessage: '【诊所残页】青岩民防诊所撤离记录：抗辐射药已转入后室，东侧暗门从内部拔闩可直通村东土路。',
  },

  // B05 东村口车牌瞭望岗哨（3 处）
  {
    containerId: 'L_B05_ARMORY',
    buildingId: 'B05',
    displayName: '底层军械保险箱',
    interactionKind: 'loot',
    poolId: 'POOL_OUTPOST_HIGH',
    visualTierHint: 'EPIC',
    modelKey: 'formaLootCrate',
    localPosition: { x: 79.2, y: 0, z: 22.8 },
    rotationY: -Math.PI * 0.5,
  },
  {
    containerId: 'L_B05_AMMO',
    buildingId: 'B05',
    displayName: '底层弹药补给箱',
    interactionKind: 'loot',
    poolId: 'POOL_RUIN_MID',
    visualTierHint: 'UNCOMMON',
    // 决策 #38 反馈 #4（GD-GW-STORY-001 §3.3）：切用 SM_Prop_Crate_01.glb（0.83×0.83×0.82m 饱满军用木铁补给箱），告别微型扁盒
    modelKey: 'propCrateClosed',
    localPosition: { x: 73.0, y: 0, z: 29.5 },
    rotationY: 0.25,
  },
  {
    containerId: 'L_B05_TOWER_BOX',
    buildingId: 'B05',
    displayName: '二层哨台侦察箱',
    interactionKind: 'loot',
    poolId: 'POOL_OUTPOST_HIGH',
    visualTierHint: 'EPIC',
    modelKey: 'formaLootCrate',
    localPosition: { x: 76.5, y: 3.56, z: 26.0 },
    rotationY: Math.PI * 0.5,
    onClaimTrigger: 'b05_tower_outlook',
  },
]);

/**
 * 村后 17 座石坟纪念带坐标（中心 50,90 为林烈衣冠冢）。
 */
export const STEELBONE_GRAVE_POSITIONS = Object.freeze(
  Array.from({ length: 17 }, (_item, index) => {
    const row = index < 9 ? 0 : 1;
    const col = row === 0 ? index : index - 9;
    const x = row === 0 ? 34 + col * 4 : 36 + col * 4;
    const z = row === 0 ? 87.5 : 91.5;
    return Object.freeze({
      index,
      x,
      z,
      isLinLieCenotaph: row === 0 && col === 4,
    });
  })
);

/**
 * 纯逻辑空间完整性校验（供 Node 单元测试断言 5 栋建筑零重叠、门洞 >= 2.4m、出生点开阔）。
 */
export function validateSteelboneLayoutGeometry() {
  const errors = [];

  for (let i = 0; i < STEELBONE_BUILDINGS.length; i += 1) {
    const first = STEELBONE_BUILDINGS[i];
    for (let j = i + 1; j < STEELBONE_BUILDINGS.length; j += 1) {
      const second = STEELBONE_BUILDINGS[j];
      const overlapsX = first.outerBox.minX < second.outerBox.maxX && first.outerBox.maxX > second.outerBox.minX;
      const overlapsZ = first.outerBox.minZ < second.outerBox.maxZ && first.outerBox.maxZ > second.outerBox.minZ;
      if (overlapsX && overlapsZ) {
        errors.push(`建筑外框重叠：${first.buildingId} 与 ${second.buildingId}`);
      }
    }

    for (const opening of first.openings) {
      if (opening.width < 2.4) {
        errors.push(`开口净宽不足 2.4m：${opening.openingId} (${opening.width}m)`);
      }
    }
  }

  // 校验出生点 (50, 50) 距全部建筑外框均有足够安全距离
  for (const building of STEELBONE_BUILDINGS) {
    const insideX = 50 >= building.outerBox.minX - 2 && 50 <= building.outerBox.maxX + 2;
    const insideZ = 50 >= building.outerBox.minZ - 2 && 50 <= building.outerBox.maxZ + 2;
    if (insideX && insideZ) {
      errors.push(`出生点 (50, 50) 过近于建筑 ${building.buildingId}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    buildingCount: STEELBONE_BUILDINGS.length,
    containerCount: STEELBONE_CONTAINERS.length,
    graveCount: STEELBONE_GRAVE_POSITIONS.length,
  };
}

/**
 * 钢骨村与村外可攀爬锈蚀铁梯锚点（对齐 FTEngine LadderClimbAndRollController，支持 100m 整格漂移平移）。
 */
export const STEELBONE_LADDERS = Object.freeze([
  Object.freeze({
    id: 'B05_WEST_LADDER',
    chunkKey: STEELBONE_CHUNK_KEY,
    displayName: 'B05 哨塔锈蚀铁梯',
    // v0.5.0.0（GD-GW-STEELBONE-22B-088）：B05 抬落东微坡 baseY=+0.60m，西铁梯 (70.65,0.60,29.2)->(70.65,4.16,29.2) 100% 畅通无路障
    basePos: Object.freeze({ x: 70.65, y: 0.6, z: 29.2 }),
    topPos: Object.freeze({ x: 70.65, y: 4.16, z: 29.2 }),
    topExitPos: Object.freeze({ x: 72.1, y: 4.16, z: 29.2 }),
    bottomExitPos: Object.freeze({ x: 69.5, y: 0.6, z: 29.2 }),
    facingYawRadians: Math.PI * 0.5,
    entryRadiusMeters: 1.65,
  }),
]);

/**
 * 东村口隔离门控大门（绑定 FLAG_VILLAGE_EXIT_UNLOCKED：稳守正东 (92.5, 0.60, 26.0)）。
 */
export const STEELBONE_EAST_EXIT_GATE = Object.freeze({
  id: 'VILLAGE_EAST_GATE',
  displayName: '东村口钢筋隔离栅栏',
  position: Object.freeze({ x: 92.5, y: 0.6, z: 26.0 }),
  blockingBox: Object.freeze({
    minX: 91.8,
    maxX: 93.2,
    minY: 0.6,
    maxY: 4.8,
    minZ: 21.5,
    maxZ: 30.5,
  }),
  interactPoint: Object.freeze({ x: 91.4, y: 0.6, z: 26.0 }),
});

/**
 * SP-05：东村口隔离门南北两侧实体钢筋/混凝土路障翼墙（永久不可绕行，随原点漂移同步平移）。
 */
export const STEELBONE_EAST_GATE_WINGS = Object.freeze([
  Object.freeze({
    id: 'east_gate_wing_south',
    label: '东村口南翼隔离栅栏',
    minX: 91.9,
    maxX: 93.1,
    minY: 0,
    maxY: 3.4,
    minZ: 10.5,
    maxZ: 21.5,
  }),
  Object.freeze({
    id: 'east_gate_wing_north',
    label: '东村口北翼隔离栅栏',
    minX: 91.9,
    maxX: 93.1,
    minY: 0,
    maxY: 3.4,
    minZ: 30.5,
    maxZ: 42.5,
  }),
]);

/**
 * v0.2.4.0（决策 #39 · GD-GW-SB-H3-001 §3.1）：钢骨村四面完整围合边界 9 段配置（x∈[10.0,92.5] × z∈[11.0,95.5]）。
 * 严守红线：PERIM_EAST_NORTH_1 起自 z=42.5、高 <= 3.0m，100% 不遮挡 B05 5× 望远镜看东废墟张远 (168,1.4,38) 视线；
 * 全部同步写入 content/data/scenes/steelbone_village.scene.json 支持 ?ftEditor=1 选中精调与 Ctrl+S 落盘。
 */
export const STEELBONE_PERIMETER_SEGMENTS = Object.freeze([
  Object.freeze({
    id: 'PERIM_EAST_NORTH_1',
    name: '东防线北段1（铁丝网与集装箱掩体）',
    side: 'east',
    style: 'east_wire_container',
    position: Object.freeze([92.5, 0, 55.75]),
    size: Object.freeze([1.2, 3.0, 26.5]),
    minX: 91.9,
    maxX: 93.1,
    minY: 0,
    maxY: 3.0,
    minZ: 42.5,
    maxZ: 69.0,
  }),
  Object.freeze({
    id: 'PERIM_EAST_NORTH_2',
    name: '东防线北段2（锈铁波纹挡板）',
    side: 'east',
    style: 'east_corrugated',
    position: Object.freeze([92.5, 0, 82.25]),
    size: Object.freeze([1.2, 3.0, 26.5]),
    minX: 91.9,
    maxX: 93.1,
    minY: 0,
    maxY: 3.0,
    minZ: 69.0,
    maxZ: 95.5,
  }),
  Object.freeze({
    id: 'PERIM_SOUTH_WEST',
    name: '南崖防线西段（马蹄南崖外缘边界）',
    side: 'south',
    style: 'south_sandbag',
    position: Object.freeze([-6.0, 0, -19.0]),
    size: Object.freeze([64.0, 14.0, 2.0]),
    minX: -38.0,
    maxX: 26.0,
    minY: 0,
    maxY: 14.0,
    minZ: -20.0,
    maxZ: -18.0,
  }),
  Object.freeze({
    id: 'PERIM_SOUTH_MID',
    name: '南崖防线中段（马蹄南崖外缘边界）',
    side: 'south',
    style: 'south_barricade',
    position: Object.freeze([45.0, 0, -19.0]),
    size: Object.freeze([38.0, 14.0, 2.0]),
    minX: 26.0,
    maxX: 64.0,
    minY: 0,
    maxY: 14.0,
    minZ: -20.0,
    maxZ: -18.0,
  }),
  Object.freeze({
    id: 'PERIM_SOUTH_EAST',
    name: '南崖防线东段（南崖咬合东防线翼墙）',
    side: 'south',
    style: 'south_sandbag',
    position: Object.freeze([78.25, 0, -19.0]),
    size: Object.freeze([28.5, 14.0, 2.0]),
    minX: 64.0,
    maxX: 92.5,
    minY: 0,
    maxY: 14.0,
    minZ: -20.0,
    maxZ: -18.0,
  }),
  Object.freeze({
    id: 'PERIM_WEST_SOUTH',
    name: '西崖防线南段（马蹄西崖外缘边界）',
    side: 'west',
    style: 'west_tire_rock',
    position: Object.freeze([-38.0, 0, 18.0]),
    size: Object.freeze([2.0, 18.0, 74.0]),
    minX: -39.0,
    maxX: -37.0,
    minY: 0,
    maxY: 18.0,
    minZ: -19.0,
    maxZ: 55.0,
  }),
  Object.freeze({
    id: 'PERIM_WEST_NORTH',
    name: '西崖防线北段（马蹄西崖外缘边界）',
    side: 'west',
    style: 'west_corrugated_rock',
    position: Object.freeze([-38.0, 0, 91.5]),
    size: Object.freeze([2.0, 18.0, 73.0]),
    minX: -39.0,
    maxX: -37.0,
    minY: 0,
    maxY: 18.0,
    minZ: 55.0,
    maxZ: 128.0,
  }),
  Object.freeze({
    id: 'PERIM_NORTH_WEST',
    name: '北崖防线西段（马蹄北崖外缘边界）',
    side: 'north',
    style: 'north_berm_trees',
    position: Object.freeze([7.0, 0, 128.0]),
    size: Object.freeze([90.0, 18.0, 2.0]),
    minX: -38.0,
    maxX: 52.0,
    minY: 0,
    maxY: 18.0,
    minZ: 127.0,
    maxZ: 129.0,
  }),
  Object.freeze({
    id: 'PERIM_NORTH_EAST',
    name: '北崖防线东段（马蹄北崖咬合东北山角）',
    side: 'north',
    style: 'north_berm_corner',
    position: Object.freeze([72.25, 0, 128.0]),
    size: Object.freeze([40.5, 18.0, 2.0]),
    minX: 52.0,
    maxX: 92.5,
    minY: 0,
    maxY: 18.0,
    minZ: 127.0,
    maxZ: 129.0,
  }),
]);

/**
 * v0.2.4.0（GD-GW-SB-H3-001 §3.3）：B01~B05 室内 10 处暖色工业笼式头灯物理构件锚点（全村合批 <= 2 额外 DC）。
 */
export const STEELBONE_INDOOR_LAMPS = Object.freeze([
  Object.freeze({ id: 'LAMP_B01_FRONT', buildingId: 'B01', localPos: Object.freeze({ x: 50.0, y: 3.35, z: 63.2 }), ceilingY: 3.78, colorHex: 0xf7cfa0, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B01_BACK', buildingId: 'B01', localPos: Object.freeze({ x: 50.0, y: 3.35, z: 71.8 }), ceilingY: 3.78, colorHex: 0xf2ba78, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B02_MAIN', buildingId: 'B02', localPos: Object.freeze({ x: 27.2, y: 4.1, z: 52.0 }), ceilingY: 4.55, colorHex: 0xf5c78e, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B02_LATHE', buildingId: 'B02', localPos: Object.freeze({ x: 22.6, y: 2.85, z: 54.4 }), ceilingY: 3.25, colorHex: 0x84d4f4, bulbHex: 0xaee8ff }),
  Object.freeze({ id: 'LAMP_B03_WEST', buildingId: 'B03', localPos: Object.freeze({ x: 70.4, y: 3.55, z: 54.0 }), ceilingY: 3.96, colorHex: 0xf0c082, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B03_EAST', buildingId: 'B03', localPos: Object.freeze({ x: 76.6, y: 3.55, z: 54.0 }), ceilingY: 3.96, colorHex: 0xebb778, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B04_HALL', buildingId: 'B04', localPos: Object.freeze({ x: 32.2, y: 3.18, z: 30.6 }), ceilingY: 3.56, colorHex: 0xf6dfbe, bulbHex: 0xffdc9e }),
  Object.freeze({ id: 'LAMP_B04_WARD', buildingId: 'B04', localPos: Object.freeze({ x: 31.5, y: 3.12, z: 25.4 }), ceilingY: 3.56, colorHex: 0xcbe8d6, bulbHex: 0xd9f7e4 }),
  Object.freeze({ id: 'LAMP_B05_WEST', buildingId: 'B05', localPos: Object.freeze({ x: 73.2, y: 2.75, z: 25.8 }), ceilingY: 3.16, colorHex: 0xf5c284, bulbHex: 0xffcf87 }),
  Object.freeze({ id: 'LAMP_B05_EAST', buildingId: 'B05', localPos: Object.freeze({ x: 78.8, y: 2.75, z: 25.8 }), ceilingY: 3.16, colorHex: 0xf5c284, bulbHex: 0xffcf87 }),
]);

/**
 * v0.2.4.0（GD-GW-SB-H3-001 §4.1）：顶部军用罗盘固定地标锚点（B01~B05 与东大门）。
 */
export const STEELBONE_COMPASS_LANDMARKS = Object.freeze([
  Object.freeze({ id: 'B01', label: 'B01', logicalPosition: Object.freeze({ x: 50, y: 0, z: 66 }) }),
  Object.freeze({ id: 'B02', label: 'B02', logicalPosition: Object.freeze({ x: 26, y: 0, z: 52 }) }),
  Object.freeze({ id: 'B03', label: 'B03', logicalPosition: Object.freeze({ x: 74, y: 0, z: 54 }) }),
  Object.freeze({ id: 'B04', label: 'B04', logicalPosition: Object.freeze({ x: 32, y: 0, z: 28 }) }),
  Object.freeze({ id: 'B05', label: 'B05', logicalPosition: Object.freeze({ x: 76, y: 0, z: 26 }) }),
  Object.freeze({ id: 'EAST_GATE', label: '东门', logicalPosition: Object.freeze({ x: 92.5, y: 0, z: 26 }) }),
]);

/**
 * 《06-钢骨村核心NPC正典人物志》标准 slot_id 兼容映射表（兼容旧存档与剧情脚本别称，运行期统一归口至正典槽位 ID）。
 */
export const LEGACY_NPC_SLOT_ALIASES = Object.freeze({
  npc_zhou_chief: 'npc_zhou_village_chief',
  npc_luo_smith: 'npc_luotuo',
  npc_chen_doc: 'npc_chenjie',
  npc_wang_lei: 'npc_wanglei',
  npc_ji_mo: 'npc_jimo_archivist',
  npc_su_he: 'npc_suhe_engraver',
  npc_zhangyuan: 'npc_zhang_yuan',
  npc_woman_baby: 'npc_traveler_woman',
});

export function resolveCanonicalNpcSlotId(rawId) {
  const key = String(rawId || '');
  return LEGACY_NPC_SLOT_ALIASES[key] || key;
}

/**
 * 钢骨村核心短对话 NPC（严格对齐《06-钢骨村核心NPC正典人物志》统一标准 slot_id；
 * 常驻 11 位村民 + 东村口抵达 3 位流民 = 全村 14 位，周村长/季墨/苏禾严格独立零串名，补齐常驻刘婶 npc_liushen）。
 */
export const STEELBONE_PROLOGUE_NPCS = Object.freeze([
  Object.freeze({
    npcId: 'npc_zhou_village_chief',
    displayName: '周村长',
    roleTag: '村长 · B01 门廊平顶',
    modelKey: 'chrZhouChief',
    atlasKey: 'apoc01',
    localPosition: Object.freeze({ x: 52.8, y: 1.6, z: 59.4 }),
    rotationY: Math.PI,
    requiresFlag: null,
    dialogueBeforeArrival: '林川，先进 B01 地窖拿应急补给箱，再去罗拓修械棚磨好砍刀。',
    dialogueMidProgress: '刀磨利了就去东边 B05 帮王大爷上塔看看，今早北风带着焦味。',
    dialogueAfterArrival: '躲着活，能活多久？拿着若楠照片和耐辐射高熵合金存储片，去把你爹没走完的路走完。',
    ambientBark: '北边短波又断了……',
  }),
  Object.freeze({
    npcId: 'npc_luotuo',
    displayName: '罗拓',
    roleTag: '修械师 · B02 修械棚',
    modelKey: 'chrLuoSmith',
    atlasKey: 'apoc04',
    localPosition: Object.freeze({ x: 26.8, y: 1.0, z: 53.2 }),
    rotationY: Math.PI * 0.5,
    requiresFlag: null,
    dialogueBeforeArrival: '砍刀卷刃了就去车床修械台 [E] 磨一下，顺手查查 10kg 负重，待会儿去 B03 试试身手。',
    dialogueMidProgress: '手感顺多了吧？门外靶桩随便劈几刀试手，攒够 30 块高熵合金我再帮你淬一遍刃。',
    dialogueAfterArrival: '外头机械疯了，路上省着体力翻滚绕背！白河那头听见履带声就先找掩体。',
    ambientBark: '碳化硅砂轮快见底了。',
  }),
  Object.freeze({
    npcId: 'npc_wang_guard',
    displayName: '王大爷',
    roleTag: '岗哨守卫 · B05 塔下',
    modelKey: 'chrWangGuard',
    atlasKey: 'apoc02',
    localPosition: Object.freeze({ x: 69.2, y: 0.5, z: 25.4 }),
    rotationY: -Math.PI * 0.4,
    requiresFlag: null,
    dialogueBeforeArrival: '小子，抓着西侧锈蚀铁梯 [E] 爬上哨塔！按 [V] 举望远镜朝东和东北扫一眼，我听着外头动静不对。',
    dialogueMidProgress: '塔底下那只瘸腿猎犬清干净了吧？快上二层架好望远镜，东废墟好像有人影。',
    dialogueAfterArrival: '放进栅栏口，叫陈姐先救娃！你出村后往东沿旧公路走，小心废车阵里的伏兵。',
    ambientBark: '铁网南段明早还得补两道铁丝。',
  }),
  Object.freeze({
    npcId: 'npc_chenjie',
    storyActorId: 'npc_chenjie',
    displayName: '陈姐',
    roleTag: '村医 · B04 诊所外',
    roleTagInClinic: '村医 · B04 诊所',
    modelKey: 'chrChenDoc',
    atlasKey: 'apoc02',
    localPosition: Object.freeze({ x: 34.4, y: 0, z: 34.0 }),
    rotationY: 0.35,
    requiresFlag: null,
    dialogueBeforeArrival: '止血包放快捷槽里，出事了别硬扛。',
    dialogueMidProgress: '诊所后室还有几盒抗辐射药，顺手把东边暗门插销拔了，回头跑路省一半腿脚。',
    dialogueAfterArrival: '娃烧退了些，灰瞳倒是少见……你放心走，村里大伙儿会帮张远他们撑着。',
    ambientBark: '纱布煮完得趁太阳晒透。',
  }),
  // 决策 #38 反馈 #5（GD-GW-STORY-001 & WorldWriter 正典规范）：东村口完整 3 名可见流民 + 怀抱灰瞳婴儿石头（严格仅在 FLAG_ZHANGYUAN_ARRIVED=true 后显现）
  Object.freeze({
    npcId: 'npc_zhang_yuan',
    storyActorId: 'npc_zhangyuan',
    displayName: '张远',
    roleTag: '独眼流民领队 · 东门',
    roleTagInClinic: '独眼流民领队 · B04 诊所',
    modelKey: 'chrZhangYuan',
    atlasKey: 'apoc03',
    localPosition: Object.freeze({ x: 85.6, y: 0, z: 25.4 }),
    rotationY: -Math.PI * 0.5,
    requiresFlag: 'FLAG_ZHANGYUAN_ARRIVED',
    dialogueBeforeArrival: '',
    dialogueMidProgress: '孩子撑不住了，求你们先救救石头！',
    dialogueAfterArrival: '水……有水吗？孩子快扛不住了。北边天启生产线醒了，白河断桥那头架着一台四足重型巡逻机，别硬顶正面枪口！',
    ambientBark: '北边二十多个村子……全没了。',
  }),
  Object.freeze({
    npcId: 'npc_thin_man',
    storyActorId: 'npc_thin_man',
    displayName: '干瘦男同伴',
    roleTag: '随行逃难者 · 东门',
    roleTagInClinic: '随行逃难者 · B04 诊所',
    modelKey: 'chrThinMan',
    atlasKey: 'apoc04',
    scale: Object.freeze([0.92, 0.99, 0.92]),
    hasBigBundle: true,
    localPosition: Object.freeze({ x: 86.8, y: 0, z: 23.8 }),
    rotationY: -Math.PI * 0.55,
    requiresFlag: 'FLAG_ZHANGYUAN_ARRIVED',
    dialogueBeforeArrival: '',
    dialogueMidProgress: '别问了，先给娃口水……我们逃了四天三夜。',
    dialogueAfterArrival: '包裹里只剩几卷旧铜线和半壶水，你们村这铁围墙真救了命。',
    ambientBark: '终于能喘口气了……',
  }),
  Object.freeze({
    npcId: 'npc_traveler_woman',
    storyActorId: 'npc_woman_baby',
    displayName: '短发女流民（怀抱石头）',
    displayNameInClinic: '短发女流民',
    roleTag: '随行幸存者 · 怀抱灰瞳婴儿石头',
    roleTagInClinic: '随行幸存者 · B04 诊所',
    modelKey: 'chrTravelerWoman',
    atlasKey: 'apoc01',
    hasBabySwaddle: true,
    localPosition: Object.freeze({ x: 86.4, y: 0, z: 27.2 }),
    rotationY: -Math.PI * 0.45,
    requiresFlag: 'FLAG_ZHANGYUAN_ARRIVED',
    dialogueBeforeArrival: '',
    dialogueMidProgress: '求求你们……娃烧得发烫，从昨天起就不哭了。',
    dialogueAfterArrival: '娃睡稳了，灰眼珠盯着顶灯转呢。你们村都是好人。',
    ambientBark: '别怕，安全了……',
  }),
  // v0.2.4.0 & v0.2.10.0（对齐《06-钢骨村核心NPC正典人物志》）：全村 7 位正典原住民生态村民（含新增常驻刘婶 npc_liushen，严守 0 挡门/0 挡护送道）
  Object.freeze({
    npcId: 'npc_ding_lan',
    displayName: '丁兰',
    roleTag: '广场守灶大娘 · 烤饼炉',
    modelKey: 'chrDingLan',
    atlasKey: 'apoc02',
    proceduralCoatHex: 0x7d5e46,
    animMode: 'villagerIdle',
    idleTurnAmp: 0.28,
    isAmbientVillager: true,
    localPosition: Object.freeze({ x: 43.2, y: 0, z: 51.0 }),
    rotationY: 0.9,
    requiresFlag: null,
    dialogueBeforeArrival: '麦饼刚出炉，北风硬，出村前记得揣两块！',
    dialogueMidProgress: '听见 B03 那边叮当响了，没擦伤吧？炉边热饼管够。',
    dialogueAfterArrival: '刚给诊所端了碗热糊糊，那娃小手抓着陈姐衣角不松呢。',
    ambientBark: '糊香飘出来了，趁热吃。',
  }),
  Object.freeze({
    npcId: 'npc_wanglei',
    displayName: '王磊',
    roleTag: '修械与晶体学徒 · B02 门外',
    modelKey: 'chrWangLei',
    atlasKey: 'apoc03',
    proceduralCoatHex: 0x4e5d6b,
    animMode: 'crouchIdle',
    isAmbientVillager: true,
    localPosition: Object.freeze({ x: 35.2, y: 0, z: 49.4 }),
    rotationY: -1.1,
    requiresFlag: null,
    dialogueBeforeArrival: '罗叔教的碳化硅打磨法真管用，苏禾姐还教我怎么给望远镜镜片校焦。',
    dialogueMidProgress: '刚才看你在靶桩挥刀带风，这半熔砍刀真顺手！',
    dialogueAfterArrival: '听王大爷说东门外有异动，我把多余的铁片先焊死！',
    ambientBark: '这焊缝敲着还挺实诚。',
  }),
  Object.freeze({
    npcId: 'npc_chen_xiaoman',
    displayName: '陈小曼',
    roleTag: '晒药学徒 · B04 晒药架',
    modelKey: 'chrChenXiaoman',
    atlasKey: 'apoc01',
    proceduralCoatHex: 0x9aa39c,
    animMode: 'villagerIdle',
    idleTurnAmp: 0.22,
    isAmbientVillager: true,
    // 站位紧邻 B04 晒药架北侧空地 (37.6, 36.8)，与陈姐东奔 A* 主路 (z≈35.1) 留足 1.7m 净距，零阻挡护送通道
    localPosition: Object.freeze({ x: 37.6, y: 0, z: 36.8 }),
    rotationY: -2.4,
    requiresFlag: null,
    dialogueBeforeArrival: '这批苦艾晒干了，刘婶说防辐射药剂还差两味。',
    dialogueMidProgress: '诊所里头蟑螂清掉了？可算能安心进后室取药罐了。',
    dialogueAfterArrival: '陈姐正给娃喂温盐水，我把备用的干净纱布拿进去！',
    ambientBark: '苦艾受潮就废了。',
  }),
  // v0.2.10.0（对齐《06-钢骨村核心NPC正典人物志》§4.3）：补齐常驻长辈药剂师刘婶，立于 B04 诊所北西侧空地 (27.6, 35.6)，距北门洞 >3.2m 零挡路
  Object.freeze({
    npcId: 'npc_liushen',
    displayName: '刘婶',
    roleTag: '药剂师 · B04 晒药坪',
    modelKey: 'chrDingLan',
    atlasKey: 'apoc04',
    scale: Object.freeze([0.92, 0.90, 0.92]),
    proceduralCoatHex: 0x6f685f,
    animMode: 'villagerIdle',
    idleTurnAmp: 0.14,
    isAmbientVillager: true,
    localPosition: Object.freeze({ x: 27.6, y: 0, z: 35.6 }),
    rotationY: 0.65,
    requiresFlag: null,
    dialogueBeforeArrival: '防辐射药快见底了，北风越刮越硬……你进诊所拿药时手轻点。',
    dialogueMidProgress: '陈小曼晒的那批苦艾成色不错，可惜还差两味中和剂。',
    dialogueAfterArrival: '这娃烧得吓人，好在陈姐手稳……我再去熬半锅安神草汤。',
    ambientBark: '咳……这药罐子得趁热封口。',
  }),
  Object.freeze({
    npcId: 'npc_feng_hunter',
    displayName: '冯老伯',
    roleTag: '老猎人 · H07 向阳老屋矮凳',
    modelKey: 'chrFengHunter',
    atlasKey: 'apoc02',
    proceduralCoatHex: 0x55614c,
    animMode: 'villagerIdle',
    idleTurnAmp: 0.08,
    hunchPitchRad: 0.09,
    isAmbientVillager: true,
    // 决策 #88 §2.3：65 岁枯瘦微含胸冯老伯落位北坡下台 H07 向阳矮凳 (26.0, 2.20, 84.5)，背靠 H07 面向正南广场晒太阳守望
    localPosition: Object.freeze({ x: 26.0, y: 2.2, z: 84.5 }),
    rotationY: 2.98,
    requiresFlag: null,
    dialogueBeforeArrival: '东坡草动得不对劲，昨晚听见外头有铁爪刮地。',
    dialogueMidProgress: '西郊废铁沟那头也有猎犬游荡，想练闪避可以先去那儿顺手捞点零件。',
    dialogueAfterArrival: '北边真出大事了……东墙铁丝网我刚巡完，结实着呢。',
    ambientBark: '风向转硬，晒干的苦艾先收进箱里。',
  }),
  Object.freeze({
    npcId: 'npc_jimo_archivist',
    displayName: '季墨',
    roleTag: '白发记录员 · B01 西侧记录棚平顶',
    modelKey: 'chrJiMo',
    atlasKey: 'apoc04',
    proceduralCoatHex: 0x585b60,
    animMode: 'villagerIdle',
    idleTurnAmp: 0.16,
    isAmbientVillager: true,
    localPosition: Object.freeze({ x: 42.4, y: 1.6, z: 61.2 }),
    rotationY: 0.7,
    requiresFlag: null,
    dialogueBeforeArrival: '四十六口人的口粮账都在脑子里，少一斤都过不了冬。',
    dialogueMidProgress: 'B01 墙上那张村外草图我刚补完，青岩西口那台铁疙瘩可不好惹。',
    dialogueAfterArrival: '多添三口人加一个娃，明早得把地窖底那袋干薯翻出来。',
    ambientBark: '高熵合金存量：勉强够半月。',
  }),
  Object.freeze({
    npcId: 'npc_suhe_engraver',
    displayName: '苏禾',
    roleTag: '晶体工匠 · B02 东檐精密台',
    modelKey: 'chrSuHe',
    atlasKey: 'apoc01',
    proceduralCoatHex: 0x7e776b,
    animMode: 'idle',
    idleTurnAmp: 0.24,
    isAmbientVillager: true,
    localPosition: Object.freeze({ x: 33.2, y: 1.0, z: 54.6 }),
    rotationY: 1.45,
    requiresFlag: null,
    dialogueBeforeArrival: '镜片差半毫就看不清远处，左手小指缺半截不碍事——林川，今天轮到你上 B05 值守？',
    dialogueMidProgress: '这枚晶体透镜刚磨完，按 [X] 扫一圈村子，废墟里找暗箱挺管用。',
    dialogueAfterArrival: '村长把旧存储片交给你了？那玩意儿耐辐射，贴身收好。',
    ambientBark: '石英微粉见底了，得省着磨。',
  }),
]);

/**
 * 东村口张远三人抵达与陈姐接应剧情命名锚点（区块 0,0 局部坐标，对齐 GD-GW-STORY-001 §2.1 与 steelbone_village.scene.json）。
 * SP-24：新增 4 个 B04 室内专属落位锚点，两两间距 >= 1.88m 且彻底避开北门洞通道区 (x∈[30.6,33.4], z>=31.2) 与 L_B04_DESK / 内隔墙。
 */
export const STEELBONE_STORY_ANCHORS = Object.freeze({
  B04_door: Object.freeze([34.4, 0, 34.2]),
  B04_north_threshold: Object.freeze([32.0, 0, 34.2]),
  village_east_lane_mid: Object.freeze([68.0, 0, 35.5]),
  B05_north_corner: Object.freeze([83.2, 0, 34.0]),
  east_gate_handover: Object.freeze([85.0, 0, 27.0]),
  B04_clinic_inside: Object.freeze([35.4, 0, 29.3]),
  B04_clinic_spot_chen: Object.freeze([35.4, 0, 29.3]),
  B04_clinic_spot_woman: Object.freeze([36.2, 0, 31.0]),
  B04_clinic_spot_zhangyuan: Object.freeze([31.8, 0, 29.5]),
  B04_clinic_spot_thin_man: Object.freeze([34.2, 0, 31.0]),
});

/**
 * B05 哨塔望远镜三层正典远景标定目标（输出 MIL-05 标准标定包，支持 100m 原点漂移）。
 */
export const STEELBONE_OPTICS_TARGETS = Object.freeze([
  Object.freeze({
    targetId: 'spot_east_traps',
    label: '村东 50m 废墟陷阱区',
    threatTag: 'landmark',
    localPosition: Object.freeze({ x: 138, y: 1.0, z: 26 }),
    narrativeHint: '【光学测距教学】已标定东侧水泥板块与陷阱带，方位正东，距离约 62m。',
  }),
  Object.freeze({
    targetId: 'spot_ne_smoke_recon',
    label: '东北极远烟柱 · 高空巡航机反光',
    threatTag: 'artillery_battery',
    localPosition: Object.freeze({ x: 248, y: 26.0, z: -110 }),
    narrativeHint: '【MIL-05 远距异常热源】已记录东北天际烟柱与高空银灰反光点方位角与高抛落弹估算——北边恐有天启远程火力异动！',
  }),
  Object.freeze({
    targetId: 'spot_zhangyuan_party',
    label: '东废墟蹒跚旅行者（张远一行三人）',
    threatTag: 'traveler',
    // SP-21：同步北移至 (168, 1.4, 38)，与东废墟三人剪影重合且彻底绕开东门门柱，B05 全哨台 5× 视野零遮挡
    localPosition: Object.freeze({ x: 168, y: 1.4, z: 38 }),
    narrativeHint: '【发现旅行者】林川：「来人了。三个，没带家伙，怀里抱着个娃。」王大爷：「放进栅栏口，叫陈姐！」请下塔汇合！',
  }),
]);

/**
 * 村后林烈衣冠冢致意交互点（17 座石坟中心）。
 */
export const STEELBONE_MEMORIAL_POINT = Object.freeze({
  id: 'MEMORIAL_LINLIE_CENOTAPH',
  displayName: '林烈石碑（村后 17 座石坟）',
  localPosition: Object.freeze({ x: 50.0, y: 0, z: 86.2 }),
  interactRadiusMeters: 3.0,
});

/**
 * v0.2.2.0 钢骨村 4 件烟火气共用 Forma 小件（严格遵守 Prefab 第 20 条规范：每件自带碰撞体 AABB、程序化回退与轻量正典彩蛋交互）。
 */
export const STEELBONE_LIVING_PROPS = Object.freeze([
  Object.freeze({
    propId: 'PROP_WARNING_GONG',
    displayName: '王大爷车牌警戒锣',
    formaKey: 'formaWarningGong',
    interactPrompt: '[E] 敲响王大爷车牌警戒锣',
    // v0.4.3.0（决策 #87）：移至王大爷南西侧 (68.4, 24.4)，距 B05 铁梯入口 (70.65, 29.2) 达 5.3m 且避开西斜坡，确保上下梯子全程畅通无阻
    localPosition: Object.freeze({ x: 68.4, y: 0, z: 24.4 }),
    rotationY: -Math.PI * 0.5,
    interactRadiusMeters: 2.6,
    colliderBox: Object.freeze({
      id: 'living_prop_warning_gong',
      minX: 68.05,
      maxX: 68.75,
      minY: 0,
      maxY: 1.55,
      minZ: 23.8,
      maxZ: 25.0,
    }),
    effectKind: 'gong_chime',
    narrativeTitle: '车牌警戒锣',
    // SP-23：文案数值与真实恢复量 +25 严格一致
    narrativeMessage: '旧车牌焊成的村口警钟发出沉闷回响——王大爷摆手：「非敌袭别乱敲，省得吓着里头的娃！」（精力恢复 +25）',
    tone: 'warning',
  }),
  Object.freeze({
    propId: 'PROP_HERB_RACK',
    displayName: '陈姐诊所晒药架',
    formaKey: 'formaHerbRack',
    interactPrompt: '[E] 检查陈姐晒药架（草药包补给）',
    localPosition: Object.freeze({ x: 36.6, y: 0, z: 34.4 }),
    rotationY: 0,
    interactRadiusMeters: 2.6,
    colliderBox: Object.freeze({
      id: 'living_prop_herb_rack',
      minX: 35.95,
      maxX: 37.25,
      minY: 0,
      maxY: 1.65,
      minZ: 34.05,
      maxZ: 34.75,
    }),
    effectKind: 'herb_heal',
    narrativeTitle: '陈姐晒药架',
    narrativeMessage: '捆着苦艾与防辐射草药：陈姐留话「外头擦伤先按住出血点，别拿脏布缠！」（生命恢复 +25）',
    tone: 'safe',
  }),
  Object.freeze({
    propId: 'PROP_BREAD_OVEN',
    displayName: '丁兰广场烤饼炉',
    formaKey: 'formaBreadOven',
    interactPrompt: '[E] 检查丁兰烤饼炉（温热杂粮饼）',
    localPosition: Object.freeze({ x: 44.2, y: 0, z: 50.2 }),
    rotationY: 0.45,
    interactRadiusMeters: 2.6,
    colliderBox: Object.freeze({
      id: 'living_prop_bread_oven',
      minX: 43.8,
      maxX: 44.6,
      minY: 0,
      maxY: 1.8,
      minZ: 49.8,
      maxZ: 50.6,
    }),
    effectKind: 'bread_meal',
    narrativeTitle: '丁兰烤饼炉',
    narrativeMessage: '油桶炉膛留着暗红炭火与焦香麦饼：「带上两块干粮，北边风硬，别空腹赶路。」（生命 +15 · 精力 +30）',
    tone: 'safe',
  }),
  Object.freeze({
    propId: 'PROP_SCOPE_TRIPOD',
    displayName: 'B05 哨塔望远镜三脚架',
    formaKey: 'formaScopeTripod',
    interactPrompt: '[E] 借用哨塔三脚架望远镜远眺',
    localPosition: Object.freeze({ x: 78.6, y: 3.56, z: 29.0 }),
    rotationY: Math.PI * 0.5,
    interactRadiusMeters: 2.5,
    colliderBox: Object.freeze({
      id: 'living_prop_scope_tripod',
      minX: 78.2,
      maxX: 79.0,
      minY: 3.56,
      maxY: 5.09,
      minZ: 28.6,
      maxZ: 29.4,
    }),
    effectKind: 'optics_tripod',
    narrativeTitle: '哨塔三脚架望远镜',
    narrativeMessage: '三脚架已稳固对准东废墟走廊，按 [Z] 切 5× 变焦、[F] 标定东侧远景目标！',
    tone: 'rare',
  }),
]);

/**
 * 村外 4 区块（1,0 公路 / 2,0 青岩西 / 2,1 白河断桥 / -1,0 西郊废铁沟）三层 POI 去单一化配置。
 */
export const EXTERIOR_WORLD_POIS = Object.freeze({
  '1,0': Object.freeze({
    chunkKey: '1,0',
    l1Pylons: Object.freeze([
      // PMD-05 根治：原 (22,24) 位于东门外废墟公路入口 (122,26) 旁 2m 致左侧 40% 画面被黑柱挡屏；北移至 (26,68) 彻底让开公路主视廊
      { x: 26, z: 68, height: 17.5, tiltZ: 0.22 },
      { x: 76, z: 76, height: 18.2, tiltZ: -0.18 },
    ]),
    l2ClimbableSubstation: Object.freeze({
      id: 'POI_1_0_SUBSTATION',
      displayName: '废墟变电站观测台',
      // SP-10：南移至 z∈[10,18] 完全让开 B05 哨塔 5× 望远镜观测东废墟张远一行 (168, 30) 的视线走廊
      platformBox: { minX: 54, maxX: 62, minY: 0, maxY: 3.4, minZ: 10, maxZ: 18, floorY: 3.4 },
      ladder: {
        id: 'CHUNK_1_0_SUBSTATION_LADDER',
        chunkKey: '1,0',
        displayName: '变电站观测梯',
        basePos: { x: 53.7, y: 0, z: 14.0 },
        topPos: { x: 53.7, y: 3.4, z: 14.0 },
        topExitPos: { x: 55.2, y: 3.4, z: 14.0 },
        bottomExitPos: { x: 52.6, y: 0, z: 14.0 },
        facingYawRadians: Math.PI * 0.5,
        entryRadiusMeters: 1.65,
      },
    }),
    l3ExplosiveBarrels: Object.freeze([
      { barrelId: 'barrel_1_0_a', localX: 44, localZ: 47 },
      { barrelId: 'barrel_1_0_b', localX: 66, localZ: 52 },
    ]),
  }),
  '2,0': Object.freeze({
    chunkKey: '2,0',
    l1RuinTower: Object.freeze({ x: 78, z: 78, width: 12, height: 19, depth: 10 }),
    l2ClimbableSubstation: Object.freeze({
      id: 'POI_2_0_OVERLOOK',
      displayName: '青岩西路标集装箱观测台',
      platformBox: { minX: 28, maxX: 36, minY: 0, maxY: 3.2, minZ: 60, maxZ: 66, floorY: 3.2 },
      ladder: {
        id: 'CHUNK_2_0_OVERLOOK_LADDER',
        chunkKey: '2,0',
        displayName: '集装箱观测铁梯',
        basePos: { x: 27.7, y: 0, z: 63.0 },
        topPos: { x: 27.7, y: 3.2, z: 63.0 },
        topExitPos: { x: 29.2, y: 3.2, z: 63.0 },
        bottomExitPos: { x: 26.6, y: 0, z: 63.0 },
        facingYawRadians: Math.PI * 0.5,
        entryRadiusMeters: 1.65,
      },
    }),
    l3ExplosiveBarrels: Object.freeze([
      { barrelId: 'barrel_2_0_a', localX: 45, localZ: 48 },
      { barrelId: 'barrel_2_0_b', localX: 62, localZ: 54 },
    ]),
  }),
  '2,1': Object.freeze({
    chunkKey: '2,1',
    l1CollapsedViaduct: Object.freeze({ x: 50, z: 86, width: 24, height: 14, tiltX: -0.26 }),
    l3ExplosiveBarrels: Object.freeze([
      { barrelId: 'barrel_2_1_a', localX: 43, localZ: 48 },
      { barrelId: 'barrel_2_1_b', localX: 57, localZ: 50 },
    ]),
  }),
  '-1,0': Object.freeze({
    chunkKey: '-1,0',
    l1Pylons: Object.freeze([{ x: 64, z: 42, height: 16.5, tiltZ: -0.24 }]),
    l3ExplosiveBarrels: Object.freeze([
      { barrelId: 'barrel_m1_0_a', localX: 74, localZ: 52 },
      { barrelId: 'barrel_m1_0_b', localX: 54, localZ: 46 },
    ]),
  }),
});

// GD-GW-POLISH-063 §1.3：B02 门外战备试刀靶桩（安全区零损耗测试刀光/顿帧/3D SDF 飘字）与隐蔽暗箱锚点
export const STEELBONE_PRACTICE_DUMMY_ANCHOR = Object.freeze({
  id: 'P_B02_DUMMY_POST',
  displayName: 'B02 战备试刀靶桩',
  localPosition: Object.freeze({ x: 34.2, y: 0, z: 56.2 }),
  radiusMeters: 0.55,
});

export const STEELBONE_BONUS_SCAN_STASHES = Object.freeze([
  Object.freeze({ id: 'P_PLAZA_BULLETIN', displayName: '钢骨村布告栏', localPosition: Object.freeze({ x: 48.2, y: 0, z: 58.0 }) }),
  Object.freeze({ id: 'L_NORTH_GRAVE_OFFERING', displayName: '林烈碑东侧铁盒', localPosition: Object.freeze({ x: 54.8, y: 0, z: 86.4 }) }),
  Object.freeze({ id: 'L_SOUTH_SANDBAG_STASH', displayName: '南防线沙袋暗藏备件箱', localPosition: Object.freeze({ x: 50.6, y: 0, z: 14.2 }) }),
]);
