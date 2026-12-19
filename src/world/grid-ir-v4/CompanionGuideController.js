// CompanionGuideController.js — 决策 #96 战线3C（苏禾自主同伴 AI 引导控制器，运行在单 JSON 编译的 NavGrid A* 与 coverNodes 上，<= 260L）。
// 零 DOM / 零 Three.js 依赖：支持 Node 单测与浏览器实机 1:1 共用，实现「领路 → 掩体蹲伏警戒 → 等待主角并气泡引导 → 自动推进下一目标」。

function parseNodeKey(key) {
  const [layerId, coords] = String(key).split(':');
  const [gx, gz] = String(coords || '0,0').split(',').map(Number);
  return { layerId, gx, gz };
}

function makeNodeKey(layerId, gx, gz) {
  return `${layerId}:${gx},${gz}`;
}

export const COMPANION_STATES = Object.freeze({
  LEAD_PATH: 'LEAD_PATH',
  TAKE_COVER_GUARD: 'TAKE_COVER_GUARD',
  WAIT_FOR_PLAYER: 'WAIT_FOR_PLAYER',
  ARRIVED_MILESTONE: 'ARRIVED_MILESTONE',
});

export const SUHE_DEFAULT_MILESTONES = Object.freeze([
  { id: 'ms_cover_line', layerId: 'aboveground_plaza', gx: 5, gz: 0, label: '主街掩体线', coverId: 'cov_road_half_2', bubble: '苏禾：前面有废车掩体，跟我贴掩体推进！' },
  { id: 'ms_old_well', layerId: 'aboveground_plaza', gx: -1, gz: 0, label: '老井中心广场', coverId: 'cov_plaza_half_3', bubble: '苏禾：广场安全了，去 B01 东侧箱梯可以上屋顶侦察！' },
  { id: 'ms_b01_climb', layerId: 'aboveground_plaza', gx: 0, gz: -6, label: 'B01 东侧攀爬点', coverId: 'cov_plaza_full_2', bubble: '苏禾：沿着这堆木箱能翻上 B01 屋顶，或者进屋下地下溶洞！' },
  { id: 'ms_cave_shaft', layerId: 'aboveground_plaza', gx: -3, gz: -7, label: '地下鼠巢溶洞入口', coverId: null, bubble: '苏禾：就是这口铁栅井！按 [E] 下去就是巨鼠溶洞。' },
]);

/**
 * 创建苏禾自主废土同伴 AI 控制器（直接消费 compileSceneGridIR 输出的 aiNavigationAndTactics）。
 */
export function createCompanionGuideController({ compiled, startPos = [27.5, 0, 0], milestones = SUHE_DEFAULT_MILESTONES } = {}) {
  const nav = compiled?.aiNavigationAndTactics;
  const unit = nav?.navGrid?.unitMeters || 2.5;
  const walkableSet = new Set(nav?.navGrid?.walkableKeys || []);
  const coverNodes = Array.isArray(nav?.coverNodes) ? nav.coverNodes : [];

  const pos = { x: Number(startPos[0]) || 27.5, y: Number(startPos[1]) || 0, z: Number(startPos[2]) || 0 };
  let layerId = 'aboveground_plaza';
  let yaw = -Math.PI * 0.5;
  let state = COMPANION_STATES.LEAD_PATH;
  let milestoneIdx = 0;
  let crouchFactor = 0;
  let coverHoldTimer = 0;
  let visitedCoverIds = new Set();
  let activePathKeys = [];
  let activePathWorld = [];
  let pathCursor = 0;
  let bubbleText = '苏禾：林川，跟紧我！先穿过东门主路掩体去老井广场。';

  const findNearestWalkableKey = (x, z, targetLayer) => {
    const baseGx = Math.round(x / unit);
    const baseGz = Math.round(z / unit);
    const exact = makeNodeKey(targetLayer, baseGx, baseGz);
    if (walkableSet.has(exact)) return exact;
    let bestKey = '';
    let bestDist = Infinity;
    for (const k of walkableSet) {
      const p = parseNodeKey(k);
      if (p.layerId !== targetLayer) continue;
      const d = Math.hypot(p.gx * unit - x, p.gz * unit - z);
      if (d < bestDist) { bestDist = d; bestKey = k; }
    }
    return bestKey;
  };

  const planPathToCurrentMilestone = () => {
    const ms = milestones[Math.min(milestoneIdx, milestones.length - 1)];
    if (!ms || !nav?.findNavPath) return { found: false, path: [] };
    const startKey = findNearestWalkableKey(pos.x, pos.z, layerId);
    const goalKey = makeNodeKey(ms.layerId, ms.gx, ms.gz);
    const res = nav.findNavPath(startKey, goalKey);
    if (res.found && res.path.length > 0) {
      activePathKeys = res.path;
      activePathWorld = res.path.map((k) => {
        const p = parseNodeKey(k);
        return { x: p.gx * unit, y: p.layerId === 'underground_rat_cave' ? -7.5 : (p.layerId === 'aboveground_b01_roof' ? 3.6 : 0), z: p.gz * unit, key: k };
      });
      pathCursor = activePathWorld.length > 1 ? 1 : 0;
    } else {
      activePathKeys = [];
      activePathWorld = [];
      pathCursor = 0;
    }
    return res;
  };

  planPathToCurrentMilestone();

  const findNearbyUnusedCover = () => {
    const ms = milestones[Math.min(milestoneIdx, milestones.length - 1)];
    if (!ms?.coverId || visitedCoverIds.has(ms.coverId)) return null;
    const cov = coverNodes.find((c) => c.id === ms.coverId && c.layerId === layerId);
    if (!cov) return null;
    const dist = Math.hypot(cov.position[0] - pos.x, cov.position[2] - pos.z);
    return dist <= 3.8 ? cov : null;
  };

  const update = ({ dt = 1 / 60, playerPos = { x: 25, y: 0, z: 0 }, playerLayer = 'aboveground_plaza' } = {}) => {
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    const distToPlayer = Math.hypot(playerPos.x - pos.x, playerPos.z - pos.z);
    const ms = milestones[Math.min(milestoneIdx, milestones.length - 1)];

    // 玩家切入地下溶洞时同伴同步跟随入洞并引导至 Boss 溶洞
    if (playerLayer === 'underground_rat_cave' && layerId !== 'underground_rat_cave') {
      layerId = 'underground_rat_cave';
      pos.x = -7.5; pos.y = -7.5; pos.z = -17.5;
      crouchFactor = 0;
      const caveRes = nav.findNavPath(makeNodeKey(layerId, -3, -7), makeNodeKey(layerId, 7, -2));
      activePathKeys = caveRes.path || [];
      activePathWorld = activePathKeys.map((k) => {
        const p = parseNodeKey(k);
        return { x: p.gx * unit, y: -7.5, z: p.gz * unit, key: k };
      });
      pathCursor = activePathWorld.length > 1 ? 1 : 0;
      state = COMPANION_STATES.LEAD_PATH;
      bubbleText = '苏禾：溶洞潮湿！顺着通道直走就是巨鼠母巢，注意掩体！';
      return getSnapshot();
    }
    if (playerLayer !== 'underground_rat_cave' && layerId === 'underground_rat_cave') {
      layerId = 'aboveground_plaza';
      pos.x = -7.5; pos.y = 0; pos.z = -17.5;
      planPathToCurrentMilestone();
    }

    // 1. 掩体蹲伏警戒态：在交火掩体后停顿 2.2s 蹲伏侦察，引导玩家观察主路线
    if (state === COMPANION_STATES.TAKE_COVER_GUARD) {
      coverHoldTimer -= clampedDt;
      crouchFactor = Math.min(1, crouchFactor + clampedDt * 5);
      yaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      if (coverHoldTimer <= 0 || distToPlayer <= 3.6) {
        state = COMPANION_STATES.LEAD_PATH;
      }
      return getSnapshot();
    }

    // 2. 落后等待态：主角落后超过 10.5m 时主动停下转身等待并弹出沉浸引导气泡
    if (distToPlayer > 10.5 && state === COMPANION_STATES.LEAD_PATH) {
      state = COMPANION_STATES.WAIT_FOR_PLAYER;
      crouchFactor = Math.max(0, crouchFactor - clampedDt * 5);
      yaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      bubbleText = `苏禾：林川，这边！我就在${ms?.label || '前方'}等你。`;
      return getSnapshot();
    }
    if (state === COMPANION_STATES.WAIT_FOR_PLAYER) {
      yaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      if (distToPlayer <= 8.0) {
        state = COMPANION_STATES.LEAD_PATH;
        bubbleText = ms?.bubble || bubbleText;
      }
      return getSnapshot();
    }

    // 3. 到达里程碑态：等待玩家靠拢后推进至下一个主线引导点
    if (state === COMPANION_STATES.ARRIVED_MILESTONE) {
      crouchFactor = Math.max(0, crouchFactor - clampedDt * 4);
      yaw = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
      if (distToPlayer <= 5.5 && milestoneIdx < milestones.length - 1) {
        milestoneIdx += 1;
        state = COMPANION_STATES.LEAD_PATH;
        bubbleText = milestones[milestoneIdx].bubble;
        planPathToCurrentMilestone();
      }
      return getSnapshot();
    }

    // 4. 沿编译出的 A* 路径主动领路（严格避开 blockedByL1Keys 全身掩体！）
    crouchFactor = Math.max(0, crouchFactor - clampedDt * 5);
    const nearbyCover = findNearbyUnusedCover();
    if (nearbyCover) {
      visitedCoverIds.add(nearbyCover.id);
      state = COMPANION_STATES.TAKE_COVER_GUARD;
      coverHoldTimer = 2.0;
      bubbleText = `苏禾：先在掩体后蹲伏观察！${ms?.bubble?.replace(/^苏禾：/, '') || ''}`;
      return getSnapshot();
    }

    if (pathCursor < activePathWorld.length) {
      const wp = activePathWorld[pathCursor];
      const dx = wp.x - pos.x;
      const dz = wp.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const speed = 4.6;
      if (dist <= 0.35) {
        pos.x = wp.x;
        pos.z = wp.z;
        pathCursor += 1;
      } else {
        const step = Math.min(dist, speed * clampedDt);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        yaw = Math.atan2(dx, dz);
      }
    } else {
      state = COMPANION_STATES.ARRIVED_MILESTONE;
      bubbleText = ms?.bubble || '苏禾：我们到了！';
    }
    return getSnapshot();
  };

  const getSnapshot = () => ({
    state,
    layerId,
    position: { x: Number(pos.x.toFixed(3)), y: Number(pos.y.toFixed(3)), z: Number(pos.z.toFixed(3)) },
    yaw: Number(yaw.toFixed(4)),
    crouchFactor: Number(crouchFactor.toFixed(3)),
    milestoneIndex: milestoneIdx,
    milestoneCount: milestones.length,
    milestoneLabel: milestones[Math.min(milestoneIdx, milestones.length - 1)]?.label || '',
    activePathKeys: [...activePathKeys],
    activePathWorld: activePathWorld.map((p) => ({ ...p })),
    visitedCoverCount: visitedCoverIds.size,
    bubbleText,
  });

  return {
    update,
    getSnapshot,
    replanToMilestone(idx) {
      milestoneIdx = Math.max(0, Math.min(milestones.length - 1, idx));
      state = COMPANION_STATES.LEAD_PATH;
      return planPathToCurrentMilestone();
    },
  };
}
