// PlayerInputBootstrap.js — 《废土中的正义》v0.3.2.0 统一单向输入、废土科幻单主钮触屏 UI 与 v1.2 终极键位编排器（<= 410L）。
// 架构职责（决策 #77 Wave 3）：
//   1. 彻底退役旧 6 钮触屏壳、旧虚拟摇杆监听与定时释放垫片，直连 FTEngine v0.5.7.0 TouchSingleButtonOverlay；
//   2. 严格单向数据流：PlayerInputComponent（7 层无冲突输入栈）-> TouchContextIntentResolver + EnvironmentMobilityAssist + LayeredActionCombatComponent；
//   3. 落实 v1.2 键位：Z/C & ←/→ 切武器、R / 药钮短按 <0.35s 弹起喝药 / 长按 >=0.35s 切药、AIM_ZOOM 滚轮缩放；
//   4. 通过 DevEditorLazyLoader 挂载开发态 FTEditor（透传 inputController/touchOverlay 至 UE 指令台）。

import {
  INPUT_DEVICE_CHANGED_EVENT,
  INPUT_DEVICE_TYPES,
  createInputManager,
  createPlayerInputComponent,
} from '@ft/engine/input/index.js';
import {
  createLayeredActionCombatComponent,
  createSoulsMeleeMoveSetProfile,
} from '@ft/engine/animation/index.js';
import { createTouchSingleButtonOverlay } from '@ft/engine/ui/TouchSingleButtonOverlay.js';
import { createWindowInputGuard } from './WindowInputGuard.js';
import { createTouchAssistOrchestrator } from './TouchAssistOrchestrator.js';
import { createDevEditorLazyLoader } from './DevEditorLazyLoader.js';

export function createPlayerInputBootstrap({
  windowObj = typeof window !== 'undefined' ? window : null,
  documentObj = typeof document !== 'undefined' ? document : null,
  canvasElement = null,
  rootElement = null,
  simulation,
  sceneRenderer,
  audioController,
  hudController,
  systemsBridge,
  getDeclarativeConfigs = () => null,
  waitForDeclarativeConfigs = async () => null,
  onBoxScan = () => null,
} = {}) {
  const inputGuard = createWindowInputGuard();
  if (windowObj) inputGuard.bindWindowFocusGuards(windowObj, documentObj);

  const bootUrlParams = windowObj
    ? (() => { try { return new URLSearchParams(windowObj.location?.search || ''); } catch { return null; } })()
    : null;
  const initialTouchSimulated = Boolean(bootUrlParams?.get('touchSim') === '1');

  const engineEventBus = sceneRenderer?.ftWorldPipelineBridge?.pipeline?.eventBus || null;
  const inputManager = createInputManager({
    eventBus: engineEventBus,
    targetWindow: windowObj,
    targetDocument: documentObj,
    slotId: 'player_0',
  });

  // 接入 FTEngine v0.5.7.0 7 层无冲突单向 PlayerInputComponent（PC 默认隐藏触屏浮层，0 误弹）
  const playerInput = createPlayerInputComponent({
    pointerLockMode: false,
    autoAttach: false,
    touchSimulated: initialTouchSimulated,
    viewportWidth: windowObj?.innerWidth || 1280,
    viewportHeight: windowObj?.innerHeight || 800,
  });
  if (windowObj) {
    playerInput.attach(windowObj, canvasElement || windowObj);
  }
  const stackValidation = playerInput.validateCurrentStack();

  // 接入 FTEngine v0.5.7.0 魂系四层动作混合 + 情境仲裁 + 环境辅助（零 GC）
  const layeredCombat = createLayeredActionCombatComponent({
    profile: createSoulsMeleeMoveSetProfile({ id: 'gw_linchuan_souls_v0320' }),
    inputSnapshotProvider: () => playerInput.getSnapshot(),
  });
  sceneRenderer?.ftPbrAndAnim?.registerLayeredCombatController?.(layeredCombat);
  const touchAssist = createTouchAssistOrchestrator();

  let holdTargetFireActive = false;
  let pendingPassThroughInteract = false;
  const pendingVirtualReleases = [];

  function queueVirtualPulse(actionId) {
    playerInput.injectVirtualButton(actionId, true, 1);
    pendingVirtualReleases.push(actionId);
  }

  // 接入 FTEngine v0.5.7.0 废土科幻极简单主钮触屏 UI（PC 1280x800 默认隐藏；UI_MODAL/OPTICS_SCOPE 自动隐让）
  const touchOverlay = createTouchSingleButtonOverlay({
    inputComponent: playerInput,
    documentObj,
    windowObj,
    container: rootElement || documentObj?.body || null,
    viewportWidth: windowObj?.innerWidth || 1280,
    viewportHeight: windowObj?.innerHeight || 800,
    touchSimulated: initialTouchSimulated,
    showPotionSlot: true,
    onCameraTakeover(dx, dy) {
      const optics = simulation.getOpticsSnapshot();
      const sens = optics.isActive ? optics.lookSensitivityScale || 1 : 1;
      sceneRenderer.adjustCameraOrbit(dx * 0.006 * sens, dy * 0.004 * sens);
    },
    onWorldTap() {
      audioController?.unlock?.();
      if (simulation.getOpticsSnapshot().isActive) {
        inputGuard.edgePressQueue.opticsSpotPressed = true;
      } else {
        inputGuard.edgePressQueue.toggleLockPressed = true;
      }
    },
    onHoldTargetFire(_x, _y, active) {
      holdTargetFireActive = Boolean(active);
    },
    onWorldPassThroughPick() {
      pendingPassThroughInteract = true;
    },
  });
  touchOverlay.mount();

  let latestDevicePromptState = {
    device: initialTouchSimulated ? INPUT_DEVICE_TYPES.TOUCH : inputManager.getActiveDevice(),
    prompts: inputManager.getActivePrompts(),
  };
  if (engineEventBus && typeof engineEventBus.on === 'function') {
    engineEventBus.on(INPUT_DEVICE_CHANGED_EVENT, (payload) => {
      latestDevicePromptState = { device: payload.device, prompts: payload.prompts };
      if (rootElement) rootElement.dataset.inputDevice = payload.device;
    });
  }
  if (rootElement) {
    rootElement.dataset.inputDevice = latestDevicePromptState.device;
    rootElement.dataset.touchOverlayVisible = String(Boolean(touchOverlay.getState().visible));
  }

  // 真机触屏首次触碰唤醒单主钮浮层；PC 鼠标/键盘绝不触发
  if (windowObj) {
    windowObj.addEventListener(
      'pointerdown',
      (ev) => {
        if (ev?.pointerType === 'touch') {
          audioController?.unlock?.();
          inputManager.setActiveDevice(INPUT_DEVICE_TYPES.TOUCH, 'real_touch_wake');
          if (!touchOverlay.getState().visible && !touchOverlay.getState().hiddenByContext) {
            touchOverlay.setTouchSimulated(true);
          }
        }
      },
      { passive: true }
    );
  }

  const extraEdgePresses = {
    weaponSlotIndex: 0,
    weaponCycleDelta: 0,
    cycleLockPointPressed: false,
  };

  // 移动端顶缘精简工具条（切武器 / 望远镜 / 探测扫描，仅触屏可见，零 setTimeout 垫片）
  function bindUtilityButton(buttonId, handler) {
    const el = documentObj?.getElementById?.(buttonId);
    if (!el) return;
    el.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      audioController?.unlock?.();
      el.blur?.();
      handler();
    });
  }
  bindUtilityButton('btn-util-weapon-next', () => {
    extraEdgePresses.weaponCycleDelta = 1;
    queueVirtualPulse('WeaponCycleRight');
  });
  bindUtilityButton('btn-util-optics', () => {
    inputGuard.edgePressQueue.opticsTogglePressed = true;
  });
  bindUtilityButton('btn-util-scan', () => {
    inputGuard.edgePressQueue.boxScanPressed = true;
  });

  const scavengePromptButton = documentObj?.getElementById?.('hud-scavenge-prompt');
  if (scavengePromptButton) {
    scavengePromptButton.addEventListener('pointerdown', (event) => {
      if (scavengePromptButton.classList.contains('is-disabled')) return;
      event.preventDefault();
      event.stopPropagation();
      audioController?.unlock?.();
      scavengePromptButton.blur?.();
      inputGuard.edgePressQueue.interactPressed = true;
      queueVirtualPulse('Interact');
    });
  }

  let previousPointerX = 0;
  let previousPointerY = 0;

  if (windowObj) {
    windowObj.addEventListener('keydown', (event) => {
      audioController?.unlock?.();
      const code = event.code;
      const activeEl = documentObj?.activeElement;
      const activeTag = activeEl?.tagName || '';
      const isTextInput =
        activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || Boolean(activeEl?.isContentEditable);
      if (!isTextInput && (code === 'Space' || code === 'Enter' || code === 'Tab')) {
        if (activeTag === 'BUTTON' || activeTag === 'A') activeEl.blur?.();
        event.preventDefault();
      }

      const deathState = simulation.getDeathDecisionState();
      if (deathState.isOpen) {
        if (code === 'Digit1' && deathState.options[0]?.isAvailable) {
          simulation.trySelectDeathOption(deathState.options[0].option);
          return;
        }
        if (code === 'Digit2' && deathState.options[1]?.isAvailable) {
          simulation.trySelectDeathOption(deathState.options[1].option);
          return;
        }
      } else {
        if (code === 'Digit1') extraEdgePresses.weaponSlotIndex = 1;
        if (code === 'Digit2') extraEdgePresses.weaponSlotIndex = 2;
        if (code === 'Tab') extraEdgePresses.cycleLockPointPressed = true;
      }

      if (code === 'Escape' && simulation.getOpticsSnapshot().isActive) {
        simulation.toggleOpticsMode();
        return;
      }
      if (code === 'F5') {
        event.preventDefault();
        systemsBridge?.saveGameSlot?.('slot_0', '手动快速存档')?.then?.((res) => {
          hudController?.showNarrativeToast?.({ title: '存档系统', message: res.message, tone: 'safe' });
        })?.catch?.(() => null);
        return;
      }
      if (code === 'F9') {
        event.preventDefault();
        systemsBridge?.loadGameSlot?.('slot_0')?.then?.((res) => {
          hudController?.showNarrativeToast?.({ title: '存档系统', message: res.message, tone: 'safe' });
        })?.catch?.(() => null);
        return;
      }
      inputGuard.handleKeyDown(code);
    });

    windowObj.addEventListener('keyup', (event) => {
      inputGuard.handleKeyUp(event.code);
    });
  }

  if (canvasElement) {
    canvasElement.addEventListener('contextmenu', (event) => event.preventDefault());
    canvasElement.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        if (simulation.getOpticsSnapshot().isActive) {
          // v1.2 AIM_ZOOM：望远镜开镜态滚轮平滑切换倍率
          inputGuard.edgePressQueue.opticsZoomPressed = true;
          return;
        }
        sceneRenderer.zoomCameraByDelta(event.deltaY * 0.006);
      },
      { passive: false }
    );
    canvasElement.addEventListener('pointerdown', (event) => {
      audioController?.unlock?.();
      if (event.pointerType === 'touch') return;
      if (event.button === 0) {
        if (simulation.getOpticsSnapshot().isActive) {
          inputGuard.edgePressQueue.opticsSpotPressed = true;
        } else {
          inputGuard.edgePressQueue.lightAttackPressed = true;
        }
      } else if (event.button === 1) {
        event.preventDefault();
        inputGuard.edgePressQueue.toggleLockPressed = true;
      } else if (event.button === 2) {
        inputGuard.isOrbitDragging = true;
        previousPointerX = event.clientX;
        previousPointerY = event.clientY;
      }
    });
  }

  if (windowObj) {
    windowObj.addEventListener('pointermove', (event) => {
      if (!inputGuard.isOrbitDragging || event.pointerType === 'touch') return;
      const deltaX = event.clientX - previousPointerX;
      const deltaY = event.clientY - previousPointerY;
      previousPointerX = event.clientX;
      previousPointerY = event.clientY;
      const optics = simulation.getOpticsSnapshot();
      const sensitivity = optics.isActive ? optics.lookSensitivityScale || 1 : 1;
      sceneRenderer.adjustCameraOrbit(deltaX * 0.006 * sensitivity, deltaY * 0.004 * sensitivity);
    });
    windowObj.addEventListener('pointerup', () => {
      inputGuard.isOrbitDragging = false;
    });
  }

  function readDirectionalWorldInput(inputSnap) {
    let { localRight, localForward } = inputGuard.readLocalDirectionalAxes();
    if (localRight === 0 && localForward === 0 && inputSnap?.move) {
      if (Math.hypot(inputSnap.move.x, inputSnap.move.y) > 0.05) {
        localRight = inputSnap.move.x;
        localForward = inputSnap.move.y;
      }
    }
    if (localRight === 0 && localForward === 0) {
      return { moveWorldX: 0, moveWorldZ: 0, localForward: 0 };
    }
    const cameraYaw = sceneRenderer.getCameraOrbitYawRadians();
    const forwardX = Math.sin(cameraYaw);
    const forwardZ = Math.cos(cameraYaw);
    const rightX = -Math.cos(cameraYaw);
    const rightZ = Math.sin(cameraYaw);
    return {
      moveWorldX: forwardX * localForward + rightX * localRight,
      moveWorldZ: forwardZ * localForward + rightZ * localRight,
      localForward,
    };
  }

  let prevChargeUpgraded = false;
  let prevWeaponLeft = false;
  let prevWeaponRight = false;
  let prevVirtualDodgeRoll = false;
  let prevVirtualPrimaryTouch = false;

  function stepFrameInput(deltaSeconds, nowMilliseconds) {
    const deathOpen = Boolean(simulation.getDeathDecisionState()?.isOpen);
    const opticsActive = Boolean(simulation.getOpticsSnapshot()?.isActive);
    playerInput.setContextActive('UI_MODAL', deathOpen);
    playerInput.setContextActive('OPTICS_SCOPE', opticsActive);
    playerInput.setContextActive('AIM_ZOOM', opticsActive);
    playerInput.setContextActive('MECH_PILOT', Boolean(simulation.player?.isPilotingMech));

    // 先步进触屏浮层再采样 InputSnapshot，保证同帧零延迟与 UI_MODAL/OPTICS_SCOPE 自动隐让
    const overlayState = touchOverlay.update(deltaSeconds);
    if (rootElement) {
      rootElement.dataset.touchOverlayVisible = String(Boolean(overlayState.visible));
    }

    const inputSnap = playerInput.step(deltaSeconds);

    // 零 setTimeout 释放单帧脉冲虚拟键
    while (pendingVirtualReleases.length > 0) {
      playerInput.injectVirtualButton(pendingVirtualReleases.pop(), false, 0);
    }

    layeredCombat.setAirborne(Boolean((simulation.player?.position?.y || 0) > 0.12 && (simulation.player?.verticalVelocity || 0) !== 0));
    const combatOut = layeredCombat.stepWithInput(inputSnap, deltaSeconds);

    const { resolverOut, mobilityOut } = touchAssist.evaluateFrame({
      inputSnapshot: inputSnap,
      simulation,
      combatOut,
      holdTargetFire: holdTargetFireActive,
      dtSeconds: deltaSeconds,
    });
    touchOverlay.setContextHint(resolverOut.contextHint);

    const directional = readDirectionalWorldInput(inputSnap);
    const edgePresses = inputGuard.consumeFrameEdgePresses();

    const chargeUpgradedNow = Boolean(inputSnap.primaryAttack?.chargeUpgraded);
    const chargeUpgradeEdge = chargeUpgradedNow && !prevChargeUpgraded;
    prevChargeUpgraded = chargeUpgradedNow;

    // v1.2 武器轮换（Z/C、←/→、手柄十字左右；OPTICS_SCOPE 激活时 Z 已被高优上下文消费，零冲突）
    const wLeftNow = Boolean(inputSnap.actions.WeaponCycleLeft);
    const wRightNow = Boolean(inputSnap.actions.WeaponCycleRight);
    let weaponCycleDelta = extraEdgePresses.weaponCycleDelta;
    if (!weaponCycleDelta && wLeftNow && !prevWeaponLeft) weaponCycleDelta = -1;
    if (!weaponCycleDelta && wRightNow && !prevWeaponRight) weaponCycleDelta = 1;
    prevWeaponLeft = wLeftNow;
    prevWeaponRight = wRightNow;

    const dodgeRollNow = Boolean(inputSnap.actions.DodgeRoll);
    const virtualDodgeRollEdge = dodgeRollNow && !prevVirtualDodgeRoll;
    prevVirtualDodgeRoll = dodgeRollNow;

    // 触屏单主钮点击路由：由 TouchContextIntentResolver 4 级优先级统一裁决处决/战斗防误触/交互/普攻
    const isTouchDev = inputSnap.activeDevice === 'touch';
    const touchPrimaryNow = isTouchDev && Boolean(inputSnap.actions.PrimaryAttack);
    const touchPrimaryEdge = touchPrimaryNow && !prevVirtualPrimaryTouch;
    prevVirtualPrimaryTouch = touchPrimaryNow;

    let smartLightAttack = false;
    let smartHeavyAttack = false;
    let smartInteract = pendingPassThroughInteract && resolverOut.allowPassThroughInteract;
    pendingPassThroughInteract = false;

    if (touchPrimaryEdge || (isTouchDev && resolverOut.triggered)) {
      if (resolverOut.intent === 'execute') smartHeavyAttack = true;
      else if (resolverOut.intent === 'interact') smartInteract = true;
      else if (
        resolverOut.intent === 'primary_attack' ||
        resolverOut.intent === 'ranged_fire' ||
        resolverOut.intent === 'dual_wield_followup'
      ) {
        smartLightAttack = true;
      }
    }

    const weaponSlotIndex = extraEdgePresses.weaponSlotIndex;
    const cycleLockPointPressed = extraEdgePresses.cycleLockPointPressed;
    extraEdgePresses.weaponSlotIndex = 0;
    extraEdgePresses.weaponCycleDelta = 0;
    extraEdgePresses.cycleLockPointPressed = false;

    if (edgePresses.boxScanPressed) onBoxScan();

    return {
      moveWorldX: directional.moveWorldX,
      moveWorldZ: directional.moveWorldZ,
      climbAxis: directional.localForward,
      sprintHeld: inputGuard.isSprintHeld(nowMilliseconds) || Boolean(inputSnap.sprintActive),
      fastSlideHeld: inputGuard.isFastSlideHeld(),
      guardHeld: Boolean(combatOut.guardActive || inputGuard.heldKeyCodes.has('KeyL')),
      autoGuardActive: Boolean(resolverOut.autoGuardActive),
      guardCounterWindowActive: Boolean(resolverOut.guardCounterWindowActive),
      onAutoGuardBlocked: (info) => touchAssist.notifyAutoGuardBlockImpact(info),
      autoJumpTriggered: Boolean(mobilityOut.autoJumpTriggered),
      autoPlungeHeavyAttack: Boolean(mobilityOut.autoPlungeHeavyAttack),
      stealthCrouching: Boolean(mobilityOut.stealthCrouching),
      stealthVisibilityMultiplier: Number(mobilityOut.visibilityMultiplier ?? 1.0),
      rollPressed: edgePresses.rollPressed || Boolean(inputSnap.dodgeRollTriggered) || virtualDodgeRollEdge,
      jumpPressed: edgePresses.jumpPressed,
      lightAttackPressed: edgePresses.lightAttackPressed || smartLightAttack,
      heavyAttackPressed: edgePresses.heavyAttackPressed || chargeUpgradeEdge || smartHeavyAttack,
      interactPressed: edgePresses.interactPressed || smartInteract,
      toggleMechPressed: edgePresses.toggleMechPressed,
      toggleLockPressed: edgePresses.toggleLockPressed,
      opticsTogglePressed: edgePresses.opticsTogglePressed,
      opticsZoomPressed: edgePresses.opticsZoomPressed,
      opticsSpotPressed: edgePresses.opticsSpotPressed,
      opticsForwardDir: sceneRenderer.getCameraForwardDirection(),
      // v1.2 UseItemOrCycle：<0.35s 弹起喝药 / >=0.35s 长按切药
      useFlaskPressed: Boolean(inputSnap.useItemTriggered),
      cycleConsumablePressed: Boolean(inputSnap.itemCycleNextTriggered),
      weaponSlotIndex,
      weaponCycleDelta,
      cycleLockPointPressed,
    };
  }

  const devEditorLoader = createDevEditorLazyLoader({
    windowObj,
    documentObj,
    bootUrlParams,
    simulation,
    sceneRenderer,
    playerInput,
    touchOverlay,
    getDeclarativeConfigs,
    waitForDeclarativeConfigs,
  });

  function setViewportSize(width, height) {
    playerInput.setViewportSize(width, height);
    touchOverlay.setViewportSize(width, height);
  }

  return {
    inputGuard,
    inputManager,
    playerInput,
    layeredCombat,
    touchOverlay,
    touchAssist,
    setViewportSize,
    stepFrameInput,
    getDevEditorHandle: () => devEditorLoader.getDevEditorHandle(),
    getInputDevicePrompt: () => ({
      ...latestDevicePromptState,
      diagnostics: inputManager.getDiagnostics(),
      inputStackTelemetry: playerInput.getTelemetry(),
      stackValidation,
      layeredCombatTelemetry: layeredCombat.getTelemetry(),
      touchOverlayState: { ...touchOverlay.getState() },
      assistDiagnostics: touchAssist.getDiagnostics(),
    }),
  };
}
