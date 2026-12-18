// EldenCrossEquipHud.js — 《废土中的正义》v0.5.2.0（决策 #91）左下角《艾尔登法环》废土科幻极简十字 4 图标 HUD（<= 180L）。
// 十字布局：
//   - 上（Top）：废土脉冲探测扫描 [X]（就绪/冷却态）
//   - 下（Bottom）：盐水止血瓶 [R]（实时数量 ×N + 低血琥珀提醒）
//   - 左（Left）：左手工具/副手撬棍管钳 [1]
//   - 右（Right）：右手主武器半熔砍刀 [2]
// 零每帧 DOM 节点创建/销毁，仅做差分 textContent / classList 更新；纯函数 buildEldenCrossHudState 支持 Node 零 DOM 单测。

/**
 * 纯逻辑计算十字 4 槽展示状态（供 DOM 更新与 Node 单测共用）。
 */
export function buildEldenCrossHudState({
  mvpSnap = null,
  player = null,
  scanCooldownRemainingSec = 0,
  opticsActive = false,
} = {}) {
  const activeWeaponId = mvpSnap?.activeWeapon?.id || 'wep_spring_steel_machete';
  const unlocked = Array.isArray(mvpSnap?.unlockedWeaponIds) ? mvpSnap.unlockedWeaponIds : [];
  const isSoulsMvp = Boolean(mvpSnap?.isSoulsMvpMode);

  const hasCrowbar = !isSoulsMvp || unlocked.includes('wep_scrap_crowbar');
  const hasMachete = !isSoulsMvp || unlocked.includes('wep_spring_steel_machete');
  const flaskCount = Number.isFinite(Number(mvpSnap?.flaskCount)) ? Math.max(0, Math.floor(mvpSnap.flaskCount)) : 2;
  const maxFlaskCount = Number.isFinite(Number(mvpSnap?.maxFlaskCount)) ? Math.max(1, Math.floor(mvpSnap.maxFlaskCount)) : 4;
  const hp = Number(player?.health ?? 100);
  const maxHp = Math.max(1, Number(player?.maxHealth ?? 100));
  const lowHealth = hp / maxHp <= 0.65;
  const cdSec = Math.max(0, Number(scanCooldownRemainingSec) || 0);

  const leftActive = isSoulsMvp ? activeWeaponId === 'wep_scrap_crowbar' : false;
  const rightActive = isSoulsMvp
    ? activeWeaponId === 'wep_spring_steel_machete' || (!leftActive && hasMachete)
    : true;

  return {
    top: {
      slot: 'top',
      keyHint: 'X',
      label: opticsActive ? '望远镜' : cdSec > 0.05 ? `冷却 ${cdSec.toFixed(1)}s` : '脉冲扫描',
      active: opticsActive || cdSec <= 0.05,
      coolingDown: cdSec > 0.05,
    },
    left: {
      slot: 'left',
      keyHint: '1',
      label: isSoulsMvp ? (hasCrowbar ? '废铁撬棍' : '徒手') : '红漆管钳',
      active: leftActive,
      locked: isSoulsMvp && !hasCrowbar,
    },
    right: {
      slot: 'right',
      keyHint: '2',
      label: isSoulsMvp
        ? hasMachete
          ? mvpSnap?.activeWeapon?.isTempered
            ? '淬刃砍刀'
            : '半熔砍刀'
          : '待拾砍刀'
        : '半熔砍刀',
      active: rightActive,
      locked: isSoulsMvp && !hasMachete,
    },
    bottom: {
      slot: 'bottom',
      keyHint: 'R',
      label: '盐水瓶',
      count: flaskCount,
      maxCount: maxFlaskCount,
      countText: `×${flaskCount}`,
      active: flaskCount > 0 && lowHealth,
      depleted: flaskCount <= 0,
    },
  };
}

/**
 * 挂载并托管左下角十字 4 图标 HUD 的差分 DOM 刷新器（零每帧节点分配）。
 */
export function createEldenCrossEquipHudController({ documentObj = typeof document !== 'undefined' ? document : null } = {}) {
  if (!documentObj) {
    return { update: () => null, getLastState: () => null };
  }

  const els = {
    topSlot: documentObj.getElementById('hud-cross-slot-top'),
    topLabel: documentObj.getElementById('hud-cross-scan-label'),
    leftSlot: documentObj.getElementById('hud-cross-slot-left'),
    leftLabel: documentObj.getElementById('hud-weapon-slot-1'),
    rightSlot: documentObj.getElementById('hud-cross-slot-right'),
    rightLabel: documentObj.getElementById('hud-weapon-slot-2'),
    bottomSlot: documentObj.getElementById('hud-cross-slot-bottom'),
    bottomLabel: documentObj.getElementById('hud-cross-flask-label'),
    bottomCount: documentObj.getElementById('hud-cross-flask-count'),
  };

  let lastKey = '';
  let lastState = null;

  function update(params) {
    const state = buildEldenCrossHudState(params);
    lastState = state;
    const key = [
      state.top.label, state.top.active ? 1 : 0, state.top.coolingDown ? 1 : 0,
      state.left.label, state.left.active ? 1 : 0, state.left.locked ? 1 : 0,
      state.right.label, state.right.active ? 1 : 0, state.right.locked ? 1 : 0,
      state.bottom.countText, state.bottom.active ? 1 : 0, state.bottom.depleted ? 1 : 0,
    ].join('|');
    if (key === lastKey) return state;
    lastKey = key;

    if (els.topLabel) els.topLabel.textContent = state.top.label;
    if (els.topSlot) {
      els.topSlot.classList.toggle('is-active', state.top.active && !state.top.coolingDown);
      els.topSlot.classList.toggle('is-dimmed', state.top.coolingDown);
    }

    if (els.leftLabel) els.leftLabel.textContent = state.left.label;
    if (els.leftSlot) {
      els.leftSlot.classList.toggle('is-active', state.left.active);
      els.leftSlot.classList.toggle('is-dimmed', state.left.locked);
    }

    if (els.rightLabel) els.rightLabel.textContent = state.right.label;
    if (els.rightSlot) {
      els.rightSlot.classList.toggle('is-active', state.right.active);
      els.rightSlot.classList.toggle('is-dimmed', state.right.locked);
    }

    if (els.bottomLabel) els.bottomLabel.textContent = state.bottom.label;
    if (els.bottomCount) els.bottomCount.textContent = state.bottom.countText;
    if (els.bottomSlot) {
      els.bottomSlot.classList.toggle('is-active', state.bottom.active);
      els.bottomSlot.classList.toggle('is-dimmed', state.bottom.depleted);
    }
    return state;
  }

  return {
    update,
    getLastState: () => lastState,
  };
}
