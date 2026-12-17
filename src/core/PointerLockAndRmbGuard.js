// PointerLockAndRmbGuard.js — 决策 #86 支柱 #2：PC 默认 PointerLock 鼠标直控 + window 捕获层全局禁浏览器右键（<= 110L）。
// 架构职责：
//   1. window capture 阶段屏蔽浏览器原生右键菜单（仅 <input>/<textarea>/<select>/contentEditable 放行），保证 Editor 自定义右键菜单零冲突；
//   2. PC 游玩态左键进入 PointerLock 后直接用 movementX/Y 丝滑转向（带首帧跳变滤波与 ±120px 夹紧），并解放右键作格挡；
//   3. 未锁鼠态自动降级为右键拖拽视角，暂停态（ESC/Editor）自动让权给菜单或 EditorSceneCamera。

export function isEditableContextTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = String(target.tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable === true;
}

export function attachPointerLockAndRmbGuard({
  windowObj = null,
  documentObj = null,
  canvasElement = null,
  inputGuard,
  simulation,
  sceneRenderer,
  audioController = null,
  isTimePaused = () => false,
} = {}) {
  let skipFirstPointerLockDelta = false;
  let rightGuardHeld = false;
  let previousPointerX = 0;
  let previousPointerY = 0;

  const isPointerLocked = () => Boolean(documentObj && canvasElement && documentObj.pointerLockElement === canvasElement);

  const onGlobalContextMenu = (event) => {
    if (!event || isEditableContextTarget(event.target)) return;
    event.preventDefault();
  };

  if (windowObj && typeof windowObj.addEventListener === 'function') {
    windowObj.addEventListener('contextmenu', onGlobalContextMenu, true);
  }

  if (documentObj && typeof documentObj.addEventListener === 'function') {
    documentObj.addEventListener('pointerlockchange', () => {
      if (isPointerLocked()) {
        skipFirstPointerLockDelta = true;
      } else {
        rightGuardHeld = false;
      }
    });
  }

  if (canvasElement) {
    canvasElement.addEventListener('contextmenu', (event) => event.preventDefault());
    canvasElement.addEventListener(
      'wheel',
      (event) => {
        if (isTimePaused()) return;
        event.preventDefault();
        if (simulation.getOpticsSnapshot().isActive) {
          inputGuard.edgePressQueue.opticsZoomPressed = true;
          return;
        }
        // v0.4.3.0（决策 #87）：接入 FTEngine v0.6.3.0 纯线性滚轮缩放（0.65m/格，0 指数缓动）
        const linearStep = Math.sign(Number(event.deltaY) || 0) * 0.65;
        if (linearStep !== 0) sceneRenderer.zoomCameraByDelta(linearStep);
      },
      { passive: false }
    );
    canvasElement.addEventListener('pointerdown', (event) => {
      audioController?.unlock?.();
      if (event.pointerType === 'touch' || isTimePaused()) return;
      const locked = isPointerLocked();
      if (event.button === 0) {
        if (!locked && typeof canvasElement.requestPointerLock === 'function') {
          skipFirstPointerLockDelta = true;
          try {
            const p = canvasElement.requestPointerLock();
            if (p && typeof p.catch === 'function') p.catch(() => null);
          } catch {}
        }
        if (simulation.getOpticsSnapshot().isActive) {
          inputGuard.edgePressQueue.opticsSpotPressed = true;
        } else {
          inputGuard.edgePressQueue.lightAttackPressed = true;
        }
      } else if (event.button === 1) {
        event.preventDefault();
        inputGuard.edgePressQueue.toggleLockPressed = true;
      } else if (event.button === 2) {
        if (locked) {
          rightGuardHeld = true;
        } else {
          inputGuard.isOrbitDragging = true;
          previousPointerX = event.clientX;
          previousPointerY = event.clientY;
        }
      }
    });
  }

  if (windowObj) {
    windowObj.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || isTimePaused()) return;
      if (isPointerLocked()) {
        if (skipFirstPointerLockDelta) {
          skipFirstPointerLockDelta = false;
          return;
        }
        const rawDx = Math.max(-120, Math.min(120, Number(event.movementX || 0)));
        const rawDy = Math.max(-120, Math.min(120, Number(event.movementY || 0)));
        if (Math.abs(rawDx) > 0.01 || Math.abs(rawDy) > 0.01) {
          const optics = simulation.getOpticsSnapshot();
          const sensitivity = optics.isActive ? optics.lookSensitivityScale || 1 : 1;
          // v0.4.3.0（决策 #87）：对齐 FTEngine v0.6.3.0 高响应默认旋速 0.0068 rad/px
          sceneRenderer.adjustCameraOrbit(rawDx * 0.0068 * sensitivity, rawDy * 0.0068 * sensitivity);
        }
        return;
      }
      if (!inputGuard.isOrbitDragging) return;
      const deltaX = event.clientX - previousPointerX;
      const deltaY = event.clientY - previousPointerY;
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      const optics = simulation.getOpticsSnapshot();
      const sensitivity = optics.isActive ? optics.lookSensitivityScale || 1 : 1;
      sceneRenderer.adjustCameraOrbit(deltaX * 0.0068 * sensitivity, deltaY * 0.0068 * sensitivity);
    });
    windowObj.addEventListener('pointerup', (event) => {
      if (event?.button === 2) rightGuardHeld = false;
      inputGuard.isOrbitDragging = false;
    });
  }

  return {
    isPointerLocked,
    isRightGuardHeld: () => rightGuardHeld,
  };
}
