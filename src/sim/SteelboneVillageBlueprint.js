// SteelboneVillageBlueprint.js — 钢骨村（区块 0,0）5 栋可探索建筑、15 处交互点与室内外氛围纯数据蓝图。
// 严格对齐：
//   - GameDesigner《钢骨村场景建筑探索与随机奖励设计案.md》（§1~§3）
//   - ArtDirector《废土宇宙视觉风格与低模质感总规范.md》（§2~§4）
//   - WorldWriter 正典与合规地名规范（国家科学研究院、青岩、平川、蓉城、天启）
// 纯数据结构模块，零 DOM / Three.js 依赖，供纯逻辑碰撞、渲染构建与 Node 单元测试共用。

export const STEELBONE_CHUNK_KEY = '0,0';
export const PLAYER_COLLISION_RADIUS_METERS = 0.45;

/** 室外基准气候（钢骨村 / 旧国道 / 青岩室外，对齐 ArtDirector §3.2 地域 1）。 */
export const OUTDOOR_STEELBONE_ATMOSPHERE = Object.freeze({
  zoneId: 'outdoor_steelbone',
  displayName: '钢骨村室外广场',
  fogColorHex: 0xb7bcbd,
  fogDensity: 0.0068,
  sunIntensity: 1.4,
  hemiSkyHex: 0xd6dfe6,
  hemiGroundHex: 0x7b746a,
  hemiIntensity: 0.82,
  cameraArmMeters: 6.2,
  flashlightEnabled: false,
  hideRoofWhenBlended: false,
});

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
        displayName: '03 号掩体防爆重门',
        openDurationSeconds: 1.1,
        initialState: 'CLOSED',
        doorBox: { minX: 48.7, maxX: 51.3, minY: 0, maxY: 3.0, minZ: 59.8, maxZ: 60.6 },
        interactPoint: { x: 50, y: 0, z: 60 },
      },
    ];
    return Object.freeze({
      buildingId: 'B01',
      displayName: '03 号掩体 · 林川安全屋',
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
        // 中轴对称 2 根 1.0x1.0m 承重柱（柱距 4.0m，距两侧内墙各 2.2m）
        { id: 'B01_pillar_west', label: '承重柱', minX: 47.0, maxX: 48.0, minY: 0, maxY: 3.8, minZ: 65.5, maxZ: 66.5 },
        { id: 'B01_pillar_east', label: '承重柱', minX: 52.0, maxX: 53.0, minY: 0, maxY: 3.8, minZ: 65.5, maxZ: 66.5 },
        // 东墙翻倒行军床（矮障碍，距柱子与北侧通道均 >= 2.2m）
        { id: 'B01_bunk_1', label: '翻倒行军床', minX: 53.8, maxX: 55.1, minY: 0, maxY: 0.7, minZ: 62.2, maxZ: 64.4 },
      ],
      zoneVolume: {
        interiorBox: { minX: 44.6, maxX: 55.4, minY: 0, maxY: 3.8, minZ: 60.4, maxZ: 75.4 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B01',
          displayName: '03 号掩体室内',
          fogColorHex: 0x1b2226,
          fogDensity: 0.032,
          sunIntensity: 0.15,
          hemiSkyHex: 0x24323a,
          hemiGroundHex: 0x101417,
          hemiIntensity: 0.22,
          cameraArmMeters: 3.6,
          flashlightEnabled: true,
          hideRoofWhenBlended: false,
        },
      },
      ambientLights: [
        { colorHex: 0xf59e0b, intensity: 1.8, distance: 12, localPos: { x: 50, y: 3.2, z: 63.5 } },
        { colorHex: 0x68b884, intensity: 1.3, distance: 11, localPos: { x: 50, y: 3.2, z: 72.5 } },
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
      displayName: '奥森维修与东风-07 停机工坊',
      riskTier: 'safe',
      center: { x: 26, z: 52 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 4.6,
      hideRoofWhenInside: true,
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
          displayName: '东风-07 停机工坊',
          fogColorHex: 0x252b2e,
          fogDensity: 0.016,
          sunIntensity: 0.45,
          hemiSkyHex: 0x38434a,
          hemiGroundHex: 0x1e201f,
          hemiIntensity: 0.42,
          cameraArmMeters: 4.6,
          flashlightEnabled: false,
          hideRoofWhenBlended: true,
        },
      },
      ambientLights: [
        { colorHex: 0xf59e0b, intensity: 2.0, distance: 14, localPos: { x: 27.5, y: 3.8, z: 52.0 } },
        { colorHex: 0x38bdf8, intensity: 1.6, distance: 10, localPos: { x: 22.8, y: 2.4, z: 54.5 } },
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
      riskTier: 'mid',
      center: { x: 74, z: 54 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 4.0,
      hideRoofWhenInside: true,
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
          fogColorHex: 0x23282b,
          fogDensity: 0.022,
          sunIntensity: 0.32,
          hemiSkyHex: 0x3b454c,
          hemiGroundHex: 0x1a1d1f,
          hemiIntensity: 0.32,
          cameraArmMeters: 4.2,
          flashlightEnabled: true,
          hideRoofWhenBlended: true,
        },
      },
      ambientLights: [
        { colorHex: 0xd6dfe6, intensity: 1.4, distance: 10, localPos: { x: 74.0, y: 3.1, z: 59.5 } },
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
      riskTier: 'mid',
      center: { x: 32, z: 28 },
      outerBox,
      wallThickness: 0.6,
      heightMeters: 3.6,
      hideRoofWhenInside: true,
      safeNoEnemyLine: false,
      openings,
      wallSegments: buildPerimeterWallSegments('B04', outerBox, 0.6, 3.6, openings),
      interiorObstacles: [
        // L 形内隔墙（高 2.4m 防镜头遮挡，东侧留宽 3.0m 通道）
        { id: 'B04_partition_wall', label: '诊所内隔墙', minX: 26.6, maxX: 34.4, minY: 0, maxY: 2.4, minZ: 27.9, maxZ: 28.4 },
      ],
      zoneVolume: {
        interiorBox: { minX: 26.4, maxX: 37.6, minY: 0, maxY: 3.6, minZ: 23.4, maxZ: 32.6 },
        bufferMarginMeters: 1.5,
        atmosphere: {
          zoneId: 'zone_B04',
          displayName: '废弃诊所暗室',
          fogColorHex: 0x1a2420,
          fogDensity: 0.026,
          sunIntensity: 0.22,
          hemiSkyHex: 0x2a3b33,
          hemiGroundHex: 0x121916,
          hemiIntensity: 0.28,
          cameraArmMeters: 4.0,
          flashlightEnabled: true,
          hideRoofWhenBlended: true,
        },
      },
      ambientLights: [
        { colorHex: 0x67b26f, intensity: 1.5, distance: 11, localPos: { x: 31.8, y: 2.8, z: 25.8 } },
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
      riskTier: 'high',
      center: { x: 76, z: 26 },
      outerBox,
      wallThickness: 0.5,
      heightMeters: 3.2,
      hideRoofWhenInside: true,
      safeNoEnemyLine: false,
      openings,
      wallSegments: buildPerimeterWallSegments('B05', outerBox, 0.5, 3.2, openings),
      interiorObstacles: [
        // 中央 1.2x1.2m 钢架核心柱（四周绕柱净宽 >= 3.8m）
        { id: 'B05_center_pillar', label: '钢架核心柱', minX: 75.4, maxX: 76.6, minY: 0, maxY: 3.2, minZ: 25.4, maxZ: 26.6 },
      ],
      // 西侧外接斜坡（精确对齐 steelbone_watchtower.forma: x∈[64.8, 70.8], z∈[21.5, 23.3]）与二层开放哨台 y=3.56m
      upperPlatform: {
        minX: 70.9,
        maxX: 81.1,
        minZ: 20.9,
        maxZ: 31.1,
        floorY: 3.56,
        rampBox: { minX: 64.8, maxX: 71.1, minZ: 21.3, maxZ: 23.6, startX: 64.8, endX: 70.8, startY: 0, endY: 3.56 },
      },
      zoneVolume: {
        interiorBox: { minX: 71.3, maxX: 80.7, minY: 0, maxY: 2.6, minZ: 21.3, maxZ: 30.7 },
        bufferMarginMeters: 1.2,
        atmosphere: {
          zoneId: 'zone_B05',
          displayName: '村口岗哨底层',
          fogColorHex: 0x2a3035,
          fogDensity: 0.018,
          sunIntensity: 0.42,
          hemiSkyHex: 0x454e55,
          hemiGroundHex: 0x1c1f22,
          hemiIntensity: 0.36,
          cameraArmMeters: 4.2,
          flashlightEnabled: false,
          hideRoofWhenBlended: true,
        },
      },
      ambientLights: [
        { colorHex: 0xff281e, intensity: 1.7, distance: 10, localPos: { x: 76.0, y: 2.7, z: 26.0 } },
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
    displayName: '03号掩体离线日志终端',
    interactionKind: 'terminal',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'propTerminal',
    localPosition: { x: 50.0, y: 0, z: 74.2 },
    rotationY: Math.PI,
    narrativeMessage: '【03号掩体离线日志】已同步安全点并回复生命：国家科学研究院青岩外环监测恢复，719 方位指向东出废墟公路。',
  },

  // B02 东风-07 停机工坊（3 处）
  {
    containerId: 'L_B02_TOOLBOX',
    buildingId: 'B02',
    displayName: '奥森精密工具箱',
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
        { itemCode: 'mat_repair_parts', displayName: '奥森精密维修零件', quantity: 3, rewardCategory: 'PARTS', rarityTier: 'UNCOMMON' },
      ],
      flavorNote: '工坊必备的精密扳手与高熵合金焊料',
    },
  },
  {
    containerId: 'L_B02_MECH_BENCH',
    buildingId: 'B02',
    displayName: '东风-07 残件整备台',
    interactionKind: 'workbench',
    poolId: 'POOL_SAFE_FIXED',
    visualTierHint: 'RARE',
    modelKey: 'propWorkbench',
    localPosition: { x: 23.0, y: 0, z: 54.5 },
    rotationY: Math.PI * 0.5,
    narrativeMessage: '【奥森维修工坊】东风-07 诊断回路已校准（按 M 切换外骨骼机甲）；搜集蓝图与合金可强化林烈砍刀与铁板护甲。',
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
    modelKey: 'propAmmoCrate',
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
