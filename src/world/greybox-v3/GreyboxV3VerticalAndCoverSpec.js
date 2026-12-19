// GreyboxV3VerticalAndCoverSpec.js — 决策 #95 战线3A（v3.2 永劫无间/史东薇尔级立体动线、交火掩体与四类关卡语义纯数据真源，<= 340L）。
// 零 DOM / 零 Three.js 依赖，供 Node 单测、运行期攀爬/高程/碰撞、以及 [G] 键四类关卡语义热切唯一共享。

import {
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_VERTICAL_ALIGNMENTS,
  sampleGreyboxV3GroundY,
  worldToBuildingLocal,
} from './SteelboneV3GreyboxSpec.js';

// ==================== 1. 三条真实可攀爬制高点立体动线（每级落脚宽 >= 1.2m，相邻台距 <= 2.2m） ====================
// 动线 1：B05 哨塔（+4.2m 瞭望台 / +7.45m 顶棚，西墙梯 + 西南踏箱）
// 动线 2：B01 老宅东侧货箱跳台阶梯 (0.75m/1.5m/2.25m/3.05m/3.85m) -> B01 屋顶瞭望平台 (+6.15m) -> 西向高空木栈道 -> E03 西高台屋檐 (+6.45m)
// 动线 3：北坡台地断崖阶梯 (+1.6m -> +4.8m 坟台 -> +5.6m 断崖瞭望台+半身伏击掩体链，俯瞰广场与排洪沟双桥)
export const GREYBOX_V32_CLIMB_PLATFORMS = Object.freeze([
  // 动线 1：B05 哨塔底层踏箱（接西铁梯，避开西门洞）
  { id: 'climb_b05_pad0', routeId: 'route_b05_tower', x: 105.0, z: 59.8, baseY: 0.8, topY: 1.55, w: 1.5, d: 1.5, kind: 'crate' },
  // 动线 2：B01 东侧外置 5 级货箱跳台 + B01 屋顶南前瞭望平台 + 西檐转角 + 跨屋高空木栈道 + E03 屋顶平台
  { id: 'climb_b01_step1', routeId: 'route_b01_rooftop', x: 65.8, z: 73.2, baseY: 1.4, topY: 2.35, w: 1.8, d: 1.8, kind: 'crate' },
  { id: 'climb_b01_step2', routeId: 'route_b01_rooftop', x: 65.8, z: 75.0, baseY: 1.4, topY: 3.10, w: 1.8, d: 1.8, kind: 'crate' },
  { id: 'climb_b01_step3', routeId: 'route_b01_rooftop', x: 65.8, z: 76.8, baseY: 1.4, topY: 3.85, w: 1.8, d: 1.8, kind: 'crate' },
  { id: 'climb_b01_step4', routeId: 'route_b01_rooftop', x: 65.6, z: 78.6, baseY: 3.6, topY: 4.65, w: 1.8, d: 1.8, kind: 'scaffold' },
  { id: 'climb_b01_step5', routeId: 'route_b01_rooftop', x: 64.2, z: 78.6, baseY: 4.5, topY: 5.45, w: 1.8, d: 1.8, kind: 'scaffold' },
  { id: 'climb_b01_roof_east', routeId: 'route_b01_rooftop', x: 63.2, z: 75.0, baseY: 5.85, topY: 6.15, w: 2.4, d: 6.6, kind: 'roof_deck' },
  { id: 'climb_b01_roof_lookout', routeId: 'route_b01_rooftop', x: 58.0, z: 72.2, baseY: 5.85, topY: 6.15, w: 12.2, d: 3.4, kind: 'roof_deck' },
  { id: 'climb_b01_roof_west', routeId: 'route_b01_rooftop', x: 52.4, z: 75.2, baseY: 5.85, topY: 6.15, w: 2.2, d: 6.2, kind: 'roof_deck' },
  { id: 'climb_b01_to_e03_bridge', routeId: 'route_b01_rooftop', x: 47.4, z: 77.6, baseY: 6.0, topY: 6.30, w: 9.4, d: 2.0, kind: 'catwalk' },
  { id: 'climb_e03_eaves_deck', routeId: 'route_b01_rooftop', x: 40.6, z: 77.8, baseY: 6.15, topY: 6.45, w: 5.2, d: 3.2, kind: 'roof_deck' },
  // 动线 3：北坡断崖高台阶梯与瞭望台（+4.8m 坟台 -> +5.6m 崖台，俯瞰全谷与排洪沟双桥）
  { id: 'climb_north_step1', routeId: 'route_north_cliff', x: 68.4, z: 89.0, baseY: 4.0, topY: 5.20, w: 2.2, d: 1.8, kind: 'stone_step' },
  { id: 'climb_north_overlook', routeId: 'route_north_cliff', x: 63.0, z: 91.2, baseY: 4.8, topY: 5.60, w: 14.0, d: 3.0, kind: 'cliff_deck' },
]);

export const GREYBOX_V32_CLIMB_ROUTES = Object.freeze([
  { id: 'route_b05_tower', name: '动线1·B05高脚哨塔制高点 (+5.0m)', start: [105.79, 0.8, 60.08], top: [109.2, 5.0, 62.0], overlookTarget: [104.0, 0.2, 40.0] },
  { id: 'route_b01_rooftop', name: '动线2·B01屋顶瞭望台→E03西高台栈道 (+6.15~6.45m)', start: [65.8, 1.6, 73.2], top: [58.0, 6.15, 72.2], end: [40.6, 6.45, 77.8], overlookTarget: [65.0, 0.6, 51.0] },
  { id: 'route_north_cliff', name: '动线3·北坡崖台伏击链 (+5.6m)', start: [68.4, 4.8, 89.0], top: [63.0, 5.6, 91.2], overlookTarget: [66.0, 0.0, 26.0] },
]);

// ==================== 2. 精准交火掩体（半身 1.15m / 全身 2.30m，间距 6~10m，严保东门→老井→B01 首帧主视线 0 遮挡） ====================
export const GREYBOX_V32_COMBAT_COVERS = Object.freeze([
  // 主干道与中心广场交火推线掩体（避开 z∈[51.3, 54.7] 首帧中央通视走廊与全部 12 栋门口！）
  { id: 'cov_half_east_s', kind: 'half', x: 106.0, z: 49.4, w: 2.5, h: 1.15, d: 0.78, rotDeg: 0, zone: 'main_road' },
  { id: 'cov_full_east_n', kind: 'full', x: 100.0, z: 57.6, w: 2.2, h: 2.30, d: 1.15, rotDeg: 6, zone: 'main_road' },
  { id: 'cov_half_mid_n', kind: 'half', x: 92.5, z: 57.2, w: 2.4, h: 1.15, d: 0.78, rotDeg: -4, zone: 'main_road' },
  { id: 'cov_full_mid_s', kind: 'full', x: 92.0, z: 48.0, w: 2.2, h: 2.30, d: 1.15, rotDeg: -8, zone: 'main_road' },
  { id: 'cov_half_clinic_n', kind: 'half', x: 84.5, z: 49.2, w: 2.5, h: 1.15, d: 0.78, rotDeg: 3, zone: 'main_road' },
  { id: 'cov_full_plaza_ne', kind: 'full', x: 75.5, z: 56.8, w: 2.2, h: 2.30, d: 1.15, rotDeg: -5, zone: 'plaza' },
  { id: 'cov_half_plaza_se', kind: 'half', x: 71.0, z: 48.2, w: 2.4, h: 1.15, d: 0.78, rotDeg: 4, zone: 'plaza' },
  { id: 'cov_half_plaza_sw', kind: 'half', x: 54.0, z: 47.6, w: 2.4, h: 1.15, d: 0.78, rotDeg: -6, zone: 'plaza' },
  { id: 'cov_full_plaza_nw', kind: 'full', x: 50.2, z: 56.4, w: 2.2, h: 2.30, d: 1.15, rotDeg: 8, zone: 'plaza' },
  // 排洪沟双桥桥头半身掩体
  { id: 'cov_half_bridge_w', kind: 'half', x: 44.0, z: 34.4, w: 2.6, h: 1.15, d: 0.78, rotDeg: -8, zone: 'gully' },
  { id: 'cov_half_bridge_e', kind: 'half', x: 88.0, z: 33.4, w: 2.6, h: 1.15, d: 0.78, rotDeg: 7, zone: 'gully' },
  // 北坡断崖瞭望台 3 处伏击半身掩体
  { id: 'cov_half_north_w', kind: 'half', x: 57.6, z: 89.9, w: 2.4, h: 1.15, d: 0.65, rotDeg: 0, baseY: 5.6, zone: 'north_cliff' },
  { id: 'cov_half_north_c', kind: 'half', x: 63.0, z: 89.9, w: 2.4, h: 1.15, d: 0.65, rotDeg: 0, baseY: 5.6, zone: 'north_cliff' },
  { id: 'cov_half_north_e', kind: 'half', x: 68.4, z: 89.9, w: 2.4, h: 1.15, d: 0.65, rotDeg: 0, baseY: 5.6, zone: 'north_cliff' },
]);

// 关键主视野引导线（Sightlines）
export const GREYBOX_V32_SIGHTLINES = Object.freeze([
  { id: 'sl_eastgate_to_well', label: '东门首帧视野→老井广场', from: [114.0, 1.7, 53.0], to: [65.0, 1.6, 51.0], layer: 'aboveground' },
  { id: 'sl_well_to_b01', label: '广场→抬升B01村长屋地标', from: [65.0, 1.7, 51.0], to: [58.0, 4.2, 76.0], layer: 'aboveground' },
  { id: 'sl_b05_to_skylight', label: 'B05哨台→东南天窗铁栅', from: [109.2, 6.2, 62.0], to: [104.0, 0.5, 40.0], layer: 'aboveground' },
  { id: 'sl_b01roof_to_plaza', label: 'B01屋顶瞭望台→老井交火区', from: [58.0, 7.4, 72.2], to: [65.0, 1.2, 51.0], layer: 'aboveground' },
  { id: 'sl_north_to_bridges', label: '北坡崖台→排洪沟双木桥', from: [63.0, 6.9, 91.2], to: [66.0, 0.6, 27.0], layer: 'aboveground' },
]);

// ==================== 3. 四类关卡语义数据：刷怪/伏击区 + 16 处真实可 [E] 拾取探索点 ====================
export const GREYBOX_V32_ENEMY_SPAWNS = Object.freeze([
  { id: 'sp_eastgate_guard', name: '东门防线哨兵', x: 114.5, y: 0.0, z: 53.0, radius: 7.5, count: 2, layer: 'aboveground', patrolTo: [104.0, 53.0] },
  { id: 'sp_plaza_patrol', name: '主街巡逻拾荒者', x: 82.0, y: 0.0, z: 53.0, radius: 8.5, count: 2, layer: 'aboveground', patrolTo: [66.0, 52.0] },
  { id: 'sp_b04_rat1', name: 'B04 诊所伏击鼠#1', x: 78.0, y: 0.0, z: 41.0, radius: 5.0, count: 1, layer: 'aboveground' },
  { id: 'sp_b03_rat2', name: 'B03 零件库伏击鼠#2', x: 84.0, y: 0.0, z: 67.0, radius: 5.5, count: 1, layer: 'aboveground' },
  { id: 'sp_u2_ambush', name: 'U2 水道伏击鼠群', x: 75.5, y: -6.8, z: 71.0, radius: 6.0, count: 3, layer: 'underground', patrolTo: [82.0, 71.0] },
  { id: 'sp_u3_nest', name: 'U3 鼠群外巢(含油桶)', x: 96.0, y: -7.5, z: 77.0, radius: 8.5, count: 5, layer: 'underground' },
  { id: 'sp_u4_boss', name: 'U4 巨鼠母巢 Boss 警戒区', x: 104.0, y: -8.0, z: 38.5, radius: 9.5, count: 1, layer: 'underground' },
]);

// 16 处可按 [E] 真拾取探索物资点（全覆盖 12 栋可入建筑室内 + 2 处屋顶隐藏箱 + 2 处地下岔路奖励）
export const GREYBOX_V32_LOOT_NODES = Object.freeze([
  ...GREYBOX_V3_BUILDINGS.map((b, idx) => ({
    id: `loot_indoor_${b.id.toLowerCase()}`,
    name: `${b.id} 室内探索箱`,
    x: Number((b.x + (idx % 2 === 0 ? 0.6 : -0.6)).toFixed(2)),
    y: b.baseY,
    z: Number((b.z + (idx % 2 === 0 ? -0.4 : 0.4)).toFixed(2)),
    rewardAlloy: 15 + (idx % 3) * 5,
    layer: 'aboveground',
    category: 'indoor',
  })),
  { id: 'loot_roof_b01', name: 'B01 屋顶瞭望台隐藏军械箱', x: 59.6, y: 6.15, z: 72.2, rewardAlloy: 35, layer: 'aboveground', category: 'rooftop' },
  { id: 'loot_roof_e03', name: 'E03 西高台屋檐空投补给', x: 40.6, y: 6.45, z: 77.8, rewardAlloy: 30, layer: 'aboveground', category: 'rooftop' },
  { id: 'loot_under_u2b', name: 'U2-B 备品室岔路高熵箱', x: 75.0, y: -6.8, z: 81.5, rewardAlloy: 40, layer: 'underground', category: 'underground' },
  { id: 'loot_under_u3_ledge', name: 'U3 西高台鼠巢秘藏', x: 87.8, y: -5.6, z: 79.0, rewardAlloy: 45, layer: 'underground', category: 'underground' },
]);

export function sampleGreyboxV32WalkableY(x, z, layer = 'aboveground', currentY = 0) {
  const baseGround = sampleGreyboxV3GroundY(x, z, layer, currentY);
  if (layer !== 'aboveground') return baseGround;
  let bestY = baseGround;
  for (const p of GREYBOX_V32_CLIMB_PLATFORMS) {
    if (Math.abs(x - p.x) <= p.w * 0.5 + 0.32 && Math.abs(z - p.z) <= p.d * 0.5 + 0.32) {
      // 允许沿阶梯自然步升（单级抬升 <= 0.95m），或已在高台时稳立平台面
      if (currentY >= p.topY - 1.05 && p.topY > bestY) {
        bestY = p.topY;
      }
    }
  }
  return Number(bestY.toFixed(3));
}

export function isBlockedByV32CombatCover(nx, nz, playerY) {
  const r = 0.38;
  for (const c of GREYBOX_V32_COMBAT_COVERS) {
    const cy = c.baseY ?? sampleGreyboxV3GroundY(c.x, c.z, 'aboveground', 0);
    if (playerY > cy + c.h - 0.15 || playerY + 1.6 < cy) continue;
    const rad = ((c.rotDeg || 0) * Math.PI) / 180;
    const dx = nx - c.x;
    const dz = nz - c.z;
    const lx = dx * Math.cos(rad) + dz * Math.sin(rad);
    const lz = -dx * Math.sin(rad) + dz * Math.cos(rad);
    if (Math.abs(lx) < c.w * 0.5 + r && Math.abs(lz) < c.d * 0.5 + r) return true;
  }
  return false;
}

export function findNearestV32ExtraInteraction(x, y, z, layer, state = {}) {
  const collected = state.collectedLootIds || new Set();
  const candidates = [];
  // 1) 16 处探索物资点真实 [E] 拾取
  for (const node of GREYBOX_V32_LOOT_NODES) {
    if (node.layer !== layer || collected.has(node.id)) continue;
    const d2d = Math.hypot(x - node.x, z - node.z);
    if (d2d <= 2.4 && Math.abs(y - node.y) <= 1.6) {
      candidates.push({ id: `pickup_${node.id}`, lootNode: node, label: `[E] 拾取 ${node.name} (+${node.rewardAlloy}高熵合金)`, dist: d2d });
    }
  }
  // 2) B01 东侧货箱梯便捷攀爬（既可手动逐级跳上，也支持一键 [E] 攀登/下返，绝不卡模）
  if (layer === 'aboveground') {
    const dB01Bot = Math.hypot(x - 65.8, z - 73.2);
    if (dB01Bot <= 2.6 && y < 4.5) {
      candidates.push({ id: 'climb_b01_roof_up', label: '[E] 沿货箱阶梯攀登 B01 屋顶瞭望平台 (+6.15m)', dist: dB01Bot });
    }
    const dB01Top = Math.hypot(x - 63.2, z - 77.2);
    if (dB01Top <= 2.6 && y >= 5.2) {
      candidates.push({ id: 'climb_b01_roof_down', label: '[E] 沿货箱阶梯返回 B01 东侧地面', dist: dB01Top });
    }
    const dNorth = Math.hypot(x - 68.4, z - 89.0);
    if (dNorth <= 2.6 && y < 5.2) {
      candidates.push({ id: 'climb_north_cliff_up', label: '[E] 登上北坡断崖伏击高台 (+5.6m)', dist: dNorth });
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0] || null;
}

export function getGreyboxV32InteractHotzones() {
  const zones = [];
  for (const b of GREYBOX_V3_BUILDINGS) {
    const rad = (b.rotDeg * Math.PI) / 180;
    const c = Math.cos(rad); const s = Math.sin(rad);
    for (const op of b.openings) {
      if (op.kind === 'window') continue;
      const lx = op.side === 'E' ? b.w * 0.5 : op.side === 'W' ? -b.w * 0.5 : op.offset;
      const lz = op.side === 'N' ? b.d * 0.5 : op.side === 'S' ? -b.d * 0.5 : op.offset;
      zones.push({ id: `door_${b.id}_${op.side}`, kind: 'door', x: b.x + lx * c - lz * s, y: b.baseY + 0.1, z: b.z + lx * s + lz * c, r: 1.25, layer: 'aboveground' });
    }
  }
  const eg = GREYBOX_V3_LANDMARKS.eastGate;
  zones.push({ id: 'door_east_gate', kind: 'gate', x: eg.x, y: 0.1, z: eg.z, r: 2.2, layer: 'aboveground' });
  zones.push({ id: 'door_u4_u5_latch', kind: 'shortcut', x: 103.0, y: -7.9, z: 50.0, r: 1.6, layer: 'underground' });
  for (const al of GREYBOX_V3_VERTICAL_ALIGNMENTS) {
    if (!al.interactable) continue;
    zones.push({ id: `shaft_abv_${al.id}`, kind: 'climb', x: al.x, y: al.aboveY + 0.1, z: al.z, r: 1.35, layer: 'aboveground' });
    zones.push({ id: `shaft_und_${al.id}`, kind: 'climb', x: al.x, y: al.underY + 0.1, z: al.z, r: 1.35, layer: 'underground' });
  }
  for (const rt of GREYBOX_V32_CLIMB_ROUTES) {
    zones.push({ id: `climb_start_${rt.id}`, kind: 'climb', x: rt.start[0], y: rt.start[1] + 0.1, z: rt.start[2], r: 1.35, layer: 'aboveground' });
    zones.push({ id: `climb_top_${rt.id}`, kind: 'climb', x: rt.top[0], y: rt.top[1] + 0.08, z: rt.top[2], r: 1.5, layer: 'aboveground' });
  }
  return zones;
}

export function isPointNearAnyDoorway(px, pz, clearanceMeters = 2.0) {
  for (const b of GREYBOX_V3_BUILDINGS) {
    const loc = worldToBuildingLocal(b, px, pz);
    for (const op of b.openings) {
      if (op.kind === 'window') continue;
      const dlx = op.side === 'E' ? b.w * 0.5 : op.side === 'W' ? -b.w * 0.5 : op.offset;
      const dlz = op.side === 'N' ? b.d * 0.5 : op.side === 'S' ? -b.d * 0.5 : op.offset;
      if (Math.hypot(loc.lx - dlx, loc.lz - dlz) < clearanceMeters) return b.id;
    }
  }
  return null;
}
