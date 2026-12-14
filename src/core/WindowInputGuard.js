// WindowInputGuard.js — 键盘/鼠标输入状态守卫与切屏失焦防卡键控制器（纯逻辑，零强 DOM 依赖，可直接在 Node 单测）。
// 设计原因：浏览器在玩家按住 WASD / Shift / 攻击键时执行 Alt+Tab 切屏、点击地址栏或系统弹窗抢焦，
// 不会向页面补发 keyup / pointerup 事件，必须监听 window blur、document visibilitychange 与 pointercancel
// 统一清空按住态与拖拽态，彻底杜绝永久卡键与视角黏连。

/**
 * 创建键盘按键与边缘触发状态守卫。
 * @returns {{
 *   heldKeyCodes: Set<string>,
 *   edgePressQueue: {
 *     rollPressed: boolean,
 *     lightAttackPressed: boolean,
 *     heavyAttackPressed: boolean,
 *     interactPressed: boolean,
 *     toggleMechPressed: boolean,
 *     toggleLockPressed: boolean,
 *     opticsTogglePressed: boolean,
 *     opticsZoomPressed: boolean,
 *     opticsSpotPressed: boolean,
 *   },
 *   isOrbitDragging: boolean,
 *   handleKeyDown: (code: string) => void,
 *   handleKeyUp: (code: string) => void,
 *   consumeFrameEdgePresses: () => {
 *     rollPressed: boolean,
 *     lightAttackPressed: boolean,
 *     heavyAttackPressed: boolean,
 *     interactPressed: boolean,
 *     toggleMechPressed: boolean,
 *     toggleLockPressed: boolean,
 *     opticsTogglePressed: boolean,
 *     opticsZoomPressed: boolean,
 *     opticsSpotPressed: boolean,
 *   },
 *   readLocalDirectionalAxes: () => { localRight: number, localForward: number },
 *   isFastSlideHeld: () => boolean,
 *   clearAllTransientInputs: (reason?: string) => number,
 *   bindWindowFocusGuards: (windowTarget: EventTarget, documentTarget?: EventTarget | null) => () => void,
 * }}
 */
export const SPACE_SPRINT_HOLD_THRESHOLD_MS = 220;

function readNowMs(explicitNowMs) {
  if (typeof explicitNowMs === 'number' && Number.isFinite(explicitNowMs)) {
    return explicitNowMs;
  }
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function createWindowInputGuard() {
  const heldKeyCodes = new Set();
  const edgePressQueue = {
    rollPressed: false,
    jumpPressed: false,
    lightAttackPressed: false,
    heavyAttackPressed: false,
    interactPressed: false,
    toggleMechPressed: false,
    toggleLockPressed: false,
    opticsTogglePressed: false,
    opticsZoomPressed: false,
    opticsSpotPressed: false,
    boxScanPressed: false,
  };

  let isOrbitDragging = false;
  let totalFocusClearCount = 0;
  let lastClearReason = '';
  // 决策 #67 模块 D：魂系 Space 长按（>=220ms）冲刺 / 短按松开（<220ms）翻滚状态机
  let spaceHeldSinceMs = null;
  let spaceSprintTriggered = false;

  function handleKeyDown(code, nowMs) {
    if (!code) {
      return;
    }
    const ts = readNowMs(nowMs);
    if (!heldKeyCodes.has(code)) {
      if (code === 'Space') {
        spaceHeldSinceMs = ts;
        spaceSprintTriggered = false;
      }
      if (code === 'KeyJ') edgePressQueue.lightAttackPressed = true;
      if (code === 'KeyK') edgePressQueue.heavyAttackPressed = true;
      if (code === 'KeyE') edgePressQueue.interactPressed = true;
      if (code === 'KeyM') edgePressQueue.toggleMechPressed = true;
      if (code === 'KeyQ') edgePressQueue.toggleLockPressed = true;
      if (code === 'KeyV') edgePressQueue.opticsTogglePressed = true;
      if (code === 'KeyZ') edgePressQueue.opticsZoomPressed = true;
      // 决策 #67 模块 D：F 键在常规探索/战斗触发跳跃，望远镜开镜时保留标定功能（由模拟层按 optics.isActive 互斥路由）
      if (code === 'KeyF') {
        edgePressQueue.opticsSpotPressed = true;
        edgePressQueue.jumpPressed = true;
      }
      if (code === 'KeyX') edgePressQueue.boxScanPressed = true;
    }
    heldKeyCodes.add(code);
  }

  function handleKeyUp(code, nowMs) {
    if (!code) {
      return;
    }
    if (code === 'Space' && heldKeyCodes.has('Space')) {
      const ts = readNowMs(nowMs);
      const heldMs = spaceHeldSinceMs !== null ? Math.max(0, ts - spaceHeldSinceMs) : 0;
      if (!spaceSprintTriggered && heldMs < SPACE_SPRINT_HOLD_THRESHOLD_MS) {
        edgePressQueue.rollPressed = true;
      }
      spaceHeldSinceMs = null;
      spaceSprintTriggered = false;
    }
    heldKeyCodes.delete(code);
  }

  function isSprintHeld(nowMs) {
    if (!heldKeyCodes.has('Space') || spaceHeldSinceMs === null) {
      return false;
    }
    const ts = readNowMs(nowMs);
    if (ts - spaceHeldSinceMs >= SPACE_SPRINT_HOLD_THRESHOLD_MS) {
      spaceSprintTriggered = true;
      return true;
    }
    return false;
  }

  function consumeFrameEdgePresses() {
    const snapshot = {
      rollPressed: edgePressQueue.rollPressed,
      jumpPressed: edgePressQueue.jumpPressed,
      lightAttackPressed: edgePressQueue.lightAttackPressed,
      heavyAttackPressed: edgePressQueue.heavyAttackPressed,
      interactPressed: edgePressQueue.interactPressed,
      toggleMechPressed: edgePressQueue.toggleMechPressed,
      toggleLockPressed: edgePressQueue.toggleLockPressed,
      opticsTogglePressed: edgePressQueue.opticsTogglePressed,
      opticsZoomPressed: edgePressQueue.opticsZoomPressed,
      opticsSpotPressed: edgePressQueue.opticsSpotPressed,
      boxScanPressed: edgePressQueue.boxScanPressed,
    };

    edgePressQueue.rollPressed = false;
    edgePressQueue.jumpPressed = false;
    edgePressQueue.lightAttackPressed = false;
    edgePressQueue.heavyAttackPressed = false;
    edgePressQueue.interactPressed = false;
    edgePressQueue.toggleMechPressed = false;
    edgePressQueue.toggleLockPressed = false;
    edgePressQueue.opticsTogglePressed = false;
    edgePressQueue.opticsZoomPressed = false;
    edgePressQueue.opticsSpotPressed = false;
    edgePressQueue.boxScanPressed = false;
    return snapshot;
  }

  function readLocalDirectionalAxes() {
    const localRight =
      (heldKeyCodes.has('KeyD') || heldKeyCodes.has('ArrowRight') ? 1 : 0) -
      (heldKeyCodes.has('KeyA') || heldKeyCodes.has('ArrowLeft') ? 1 : 0);
    const localForward =
      (heldKeyCodes.has('KeyW') || heldKeyCodes.has('ArrowUp') ? 1 : 0) -
      (heldKeyCodes.has('KeyS') || heldKeyCodes.has('ArrowDown') ? 1 : 0);
    return { localRight, localForward };
  }

  function isFastSlideHeld() {
    return heldKeyCodes.has('ShiftLeft') || heldKeyCodes.has('ShiftRight');
  }

  /**
   * 失焦/隐藏页面/指针被系统打断时清空全部持续按键、待消费边缘按键与右键拖拽状态。
   * @param {string} [reason='manual'] - 清空触发来源（用于结构化日志与 QA 探针排查）。
   * @returns {number} 本次释放的持续按键数量。
   */
  function clearAllTransientInputs(reason = 'manual') {
    const clearedKeyCount = heldKeyCodes.size;
    heldKeyCodes.clear();
    spaceHeldSinceMs = null;
    spaceSprintTriggered = false;
    edgePressQueue.rollPressed = false;
    edgePressQueue.jumpPressed = false;
    edgePressQueue.lightAttackPressed = false;
    edgePressQueue.heavyAttackPressed = false;
    edgePressQueue.interactPressed = false;
    edgePressQueue.toggleMechPressed = false;
    edgePressQueue.toggleLockPressed = false;
    edgePressQueue.opticsTogglePressed = false;
    edgePressQueue.opticsZoomPressed = false;
    edgePressQueue.opticsSpotPressed = false;
    edgePressQueue.boxScanPressed = false;
    isOrbitDragging = false;
    totalFocusClearCount += 1;
    lastClearReason = String(reason || 'manual');
    return clearedKeyCount;
  }

  /**
   * 为窗口与文档绑定失焦防卡键监听器，返回解绑函数。
   */
  function bindWindowFocusGuards(windowTarget, documentTarget = null) {
    const onWindowBlur = () => clearAllTransientInputs('window_blur');
    const onPointerCancel = () => clearAllTransientInputs('pointer_cancel');
    const onVisibilityChange = () => {
      // 仅当页面切到后台（hidden === true）时清键，切回前台不误清玩家新输入
      if (documentTarget && documentTarget.hidden) {
        clearAllTransientInputs('visibility_hidden');
      }
    };

    windowTarget?.addEventListener?.('blur', onWindowBlur);
    windowTarget?.addEventListener?.('pointercancel', onPointerCancel);
    documentTarget?.addEventListener?.('visibilitychange', onVisibilityChange);

    return () => {
      windowTarget?.removeEventListener?.('blur', onWindowBlur);
      windowTarget?.removeEventListener?.('pointercancel', onPointerCancel);
      documentTarget?.removeEventListener?.('visibilitychange', onVisibilityChange);
    };
  }

  return {
    heldKeyCodes,
    edgePressQueue,

    get isOrbitDragging() {
      return isOrbitDragging;
    },
    set isOrbitDragging(value) {
      isOrbitDragging = Boolean(value);
    },

    get totalFocusClearCount() {
      return totalFocusClearCount;
    },
    get lastClearReason() {
      return lastClearReason;
    },

    handleKeyDown,
    handleKeyUp,
    consumeFrameEdgePresses,
    readLocalDirectionalAxes,
    isSprintHeld,
    isFastSlideHeld,
    clearAllTransientInputs,
    bindWindowFocusGuards,
  };
}
