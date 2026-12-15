// PlayerInputBootstrap.js — 《废土中的正义》v0.3.1.0 统一单向输入与魂系四层动作接入编排器（<= 320L）。
// 架构职责：
//   1. 直连 FTEngine v0.5.5.0 PlayerInputComponent（6 层无冲突输入栈：UI_MODAL > RPG_TACTICAL_BATTLE > OPTICS_SCOPE > MECH_PILOT > CAMERA_DRAG_OVERLAY > ON_FOOT_COMBAT）；
//   2. 严格单向喂给 LayeredActionCombatComponent（0ms 轻攻即发转蓄力 PressImmediateWithChargeUpgrade、防御/防反与 FTAT v2 0 新增纹理槽）；
//   3. 触屏浮动摇杆与动作按钮零 GC 注入 injectVirtualAxis('Move', x, y) / injectVirtualButton，并兼容既有 inputGuard / inputManager 探针契约；
//   4. 承载严格受 window.__FT_RELEASE_BUNDLE__ 守卫的开发态 FTEditor 按需加载与单口 F1 防双翻（SP-32 / SP-33）。

import { createFloatingJoystickListener } from '@ft/common/floating-joystick/FloatingJoystickListener.js';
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
import { createWindowInputGuard } from './WindowInputGuard.js';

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

  const engineEventBus = sceneRenderer?.ftWorldPipelineBridge?.pipeline?.eventBus || null;
  const inputManager = createInputManager({
    eventBus: engineEventBus,
    targetWindow: windowObj,
    targetDocument: documentObj,
    slotId: 'player_0',
  });

  // 接入 FTEngine v0.5.5.0 6 层无冲突单向 PlayerInputComponent（PC 拖拽模式自动激活 CAMERA_DRAG_OVERLAY 隔离右键视角）
  const playerInput = createPlayerInputComponent({
    pointerLockMode: false,
    autoAttach: false,
  });
  if (windowObj) {
    playerInput.attach(windowObj, canvasElement || windowObj);
  }
  const stackValidation = playerInput.validateCurrentStack();

  // 接入 FTEngine v0.5.5.0 魂系四层动作混合组件（严格单向只读消费 PlayerInputComponent InputSnapshot）
  const layeredCombat = createLayeredActionCombatComponent({
    profile: createSoulsMeleeMoveSetProfile({ id: 'gw_linchuan_souls_v0310' }),
    inputSnapshotProvider: () => playerInput.getSnapshot(),
  });
  sceneRenderer?.ftPbrAndAnim?.registerLayeredCombatController?.(layeredCombat);

  let latestDevicePromptState = {
    device: inputManager.getActiveDevice(),
    prompts: inputManager.getActivePrompts(),
  };
  if (engineEventBus && typeof engineEventBus.on === 'function') {
    engineEventBus.on(INPUT_DEVICE_CHANGED_EVENT, (payload) => {
      latestDevicePromptState = { device: payload.device, prompts: payload.prompts };
      if (rootElement) rootElement.dataset.inputDevice = payload.device;
    });
  }
  if (rootElement) rootElement.dataset.inputDevice = latestDevicePromptState.device;

  // 浮动虚拟摇杆（零 GC 注入 PlayerInputComponent.injectVirtualAxis('Move', x, y)）
  const mobileJoystickZone = documentObj?.getElementById?.('mobile-joystick-zone') || null;
  const mobileJoystickKnob = documentObj?.getElementById?.('mobile-joystick-knob') || null;
  const floatingJoystick = mobileJoystickZone
    ? createFloatingJoystickListener({
        element: mobileJoystickZone,
        maximumRadiusPixels: 44,
        deadZonePixels: 6,
        onInteractionStart() {
          audioController?.unlock?.();
        },
        onChange(state) {
          mobileJoystickZone.classList.toggle('is-active', Boolean(state.active));
          const sx = state.active ? state.horizontal || 0 : 0;
          const sy = state.active ? -(state.vertical || 0) : 0;
          inputManager.setTouchVirtualStick(sx, sy);
          playerInput.injectVirtualAxis('Move', sx, sy);
          if (mobileJoystickKnob) {
            const ox = Number(state.knobOffsetX || 0).toFixed(1);
            const oy = Number(state.knobOffsetY || 0).toFixed(1);
            mobileJoystickKnob.style.transform = `translate(${ox}px, ${oy}px)`;
          }
        },
      })
    : null;

  const extraEdgePresses = {
    useFlaskPressed: false,
    weaponSlotIndex: 0,
    cycleLockPointPressed: false,
  };

  function bindTouchEdgeButton(buttonId, queueField, virtualActionId = null) {
    const buttonEl = documentObj?.getElementById?.(buttonId);
    if (!buttonEl) return;
    buttonEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      audioController?.unlock?.();
      if (event.pointerType === 'touch') {
        inputManager.setActiveDevice(INPUT_DEVICE_TYPES.TOUCH, 'touch_button');
      }
      buttonEl.blur?.();
      if (queueField === 'useFlaskPressed') {
        extraEdgePresses.useFlaskPressed = true;
      } else {
        inputGuard.edgePressQueue[queueField] = true;
      }
      if (virtualActionId) playerInput.injectVirtualButton(virtualActionId, true, 1);
    });
    buttonEl.addEventListener('pointerup', () => {
      if (virtualActionId) playerInput.injectVirtualButton(virtualActionId, false, 0);
    });
  }

  bindTouchEdgeButton('btn-touch-attack-light', 'lightAttackPressed', 'PrimaryAttack');
  bindTouchEdgeButton('btn-touch-attack-heavy', 'heavyAttackPressed', 'HeavyAttack');
  bindTouchEdgeButton('btn-touch-roll', 'rollPressed', 'DodgeOrSprint');
  bindTouchEdgeButton('btn-touch-lock', 'toggleLockPressed', 'LockOnOrRecenter');
  bindTouchEdgeButton('btn-touch-optics', 'opticsTogglePressed');
  bindTouchEdgeButton('btn-touch-scan', 'boxScanPressed');
  bindTouchEdgeButton('btn-touch-flask', 'useFlaskPressed', 'UseItem');

  const scavengePromptButton = documentObj?.getElementById?.('hud-scavenge-prompt');
  if (scavengePromptButton) {
    scavengePromptButton.addEventListener('pointerdown', (event) => {
      if (scavengePromptButton.classList.contains('is-disabled')) return;
      event.preventDefault();
      event.stopPropagation();
      audioController?.unlock?.();
      scavengePromptButton.blur?.();
      inputGuard.edgePressQueue.interactPressed = true;
      playerInput.injectVirtualButton('Interact', true, 1);
      setTimeout(() => playerInput.injectVirtualButton('Interact', false, 0), 32);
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
        if (code === 'KeyR') extraEdgePresses.useFlaskPressed = true;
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
        if (simulation.getOpticsSnapshot().isActive) return;
        sceneRenderer.zoomCameraByDelta(event.deltaY * 0.006);
      },
      { passive: false }
    );
    canvasElement.addEventListener('pointerdown', (event) => {
      audioController?.unlock?.();
      if (event.pointerType === 'touch') {
        inputManager.setActiveDevice(INPUT_DEVICE_TYPES.TOUCH, 'touch_orbit');
        inputGuard.isOrbitDragging = true;
        previousPointerX = event.clientX;
        previousPointerY = event.clientY;
        return;
      }
      if (event.button === 0) {
        if (simulation.getOpticsSnapshot().isActive) {
          inputGuard.edgePressQueue.opticsSpotPressed = true;
        } else {
          // 0ms 轻攻即发：不等待长按判定，立即触发起手并在按住超阈时由 LayeredActionCombatComponent 丝滑转重击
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
      if (!inputGuard.isOrbitDragging) return;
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
    if (localRight === 0 && localForward === 0 && floatingJoystick) {
      const joy = floatingJoystick.getState();
      if (joy.active && joy.magnitude > 0.01) {
        localRight = joy.horizontal;
        localForward = -joy.vertical;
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
  function stepFrameInput(deltaSeconds, nowMilliseconds) {
    // 同步 6 层上下文栈激活状态（零同键冲突）
    playerInput.setContextActive('UI_MODAL', Boolean(simulation.getDeathDecisionState()?.isOpen));
    playerInput.setContextActive('OPTICS_SCOPE', Boolean(simulation.getOpticsSnapshot()?.isActive));
    playerInput.setContextActive('MECH_PILOT', Boolean(simulation.player?.isPilotingMech));

    const inputSnap = playerInput.step(deltaSeconds);
    layeredCombat.setAirborne(Boolean((simulation.player?.position?.y || 0) > 0.12 && (simulation.player?.verticalVelocity || 0) !== 0));
    const combatOut = layeredCombat.stepWithInput(inputSnap, deltaSeconds);

    const directional = readDirectionalWorldInput(inputSnap);
    const edgePresses = inputGuard.consumeFrameEdgePresses();

    // 若按住轻攻超过蓄力阈值（PressImmediateWithChargeUpgrade），在升级帧顺带向模拟层派发重击增量
    const chargeUpgradedNow = Boolean(inputSnap.primaryAttack?.chargeUpgraded);
    const chargeUpgradeEdge = chargeUpgradedNow && !prevChargeUpgraded;
    prevChargeUpgraded = chargeUpgradedNow;

    const useFlaskPressed = extraEdgePresses.useFlaskPressed;
    const weaponSlotIndex = extraEdgePresses.weaponSlotIndex;
    const cycleLockPointPressed = extraEdgePresses.cycleLockPointPressed;
    extraEdgePresses.useFlaskPressed = false;
    extraEdgePresses.weaponSlotIndex = 0;
    extraEdgePresses.cycleLockPointPressed = false;

    if (edgePresses.boxScanPressed) onBoxScan();

    return {
      moveWorldX: directional.moveWorldX,
      moveWorldZ: directional.moveWorldZ,
      climbAxis: directional.localForward,
      sprintHeld: inputGuard.isSprintHeld(nowMilliseconds) || Boolean(inputSnap.sprintActive),
      fastSlideHeld: inputGuard.isFastSlideHeld(),
      guardHeld: Boolean(combatOut.guardActive || inputGuard.heldKeyCodes.has('KeyL')),
      rollPressed: edgePresses.rollPressed || Boolean(inputSnap.dodgeRollTriggered),
      jumpPressed: edgePresses.jumpPressed,
      lightAttackPressed: edgePresses.lightAttackPressed,
      heavyAttackPressed: edgePresses.heavyAttackPressed || chargeUpgradeEdge,
      interactPressed: edgePresses.interactPressed,
      toggleMechPressed: edgePresses.toggleMechPressed,
      toggleLockPressed: edgePresses.toggleLockPressed,
      opticsTogglePressed: edgePresses.opticsTogglePressed,
      opticsZoomPressed: edgePresses.opticsZoomPressed,
      opticsSpotPressed: edgePresses.opticsSpotPressed,
      opticsForwardDir: sceneRenderer.getCameraForwardDirection(),
      useFlaskPressed,
      weaponSlotIndex,
      cycleLockPointPressed,
    };
  }

  // 严格受 window.__FT_RELEASE_BUNDLE__ 守卫的开发态 FTEditor 按需加载器（SP-32 单口 F1 + SP-33 离线包 0-404）
  const isReleaseBundle =
    Boolean(windowObj?.__FT_RELEASE_BUNDLE__ === true) ||
    Boolean(documentObj?.querySelector?.('script[type="importmap"]')?.textContent?.includes('./_ft_engine/'));
  const isLocalDevHost =
    !isReleaseBundle &&
    Boolean(windowObj) &&
    ['127.0.0.1', 'localhost', '::1'].includes(String(windowObj.location?.hostname || '').toLowerCase());
  const bootUrlParams = windowObj
    ? (() => { try { return new URLSearchParams(windowObj.location?.search || ''); } catch { return null; } })()
    : null;
  const isNarrowMobileViewport = Boolean(windowObj && windowObj.innerWidth <= 860);
  const hasExplicitEditorUrlFlag = Boolean(bootUrlParams && (bootUrlParams.get('ftEditor') === '1' || bootUrlParams.get('editor') === '1'));
  const hasNoEditorFlag = Boolean(
    (bootUrlParams && ['editor', 'ftEditor'].some((k) => bootUrlParams.get(k) === '0')) ||
      bootUrlParams?.get('clean') === '1' ||
      bootUrlParams?.get('noEditor') === '1'
  );
  const hasNoStatsFlag = Boolean(bootUrlParams && (bootUrlParams.get('stats') === '0' || bootUrlParams.get('clean') === '1'));

  let devEditorHandle = null;
  let devEditorLoadingPromise = null;
  async function ensureDevEditorMounted(autoOpen = true, mode = 'workbench') {
    if (windowObj?.__FT_RELEASE_BUNDLE__ === true || !isLocalDevHost) return null;
    if (devEditorHandle) {
      if (mode === 'workbench' && (devEditorHandle.mode === 'playtest-dock' || devEditorHandle.mode === 'dev-resident')) {
        await devEditorHandle.mountFullWorkbench?.();
        return devEditorHandle;
      }
      if (autoOpen) await devEditorHandle.mountNow();
      return devEditorHandle;
    }
    if (!devEditorLoadingPromise) {
      devEditorLoadingPromise = (async () => {
        if (windowObj?.__FT_RELEASE_BUNDLE__ === true) return null;
        const configs = getDeclarativeConfigs() || (await waitForDeclarativeConfigs());
        const mod = await import('../editor/FeiTuEditorHost.ft-editor.dev.js');
        devEditorHandle = await mod.bootstrapFeiTuEditorDevHost({
          simulation,
          sceneRenderer,
          configs,
          autoOpen,
          mode,
        });
        if (hasNoStatsFlag && devEditorHandle?.statisticsOverlay?.setVisible) {
          devEditorHandle.statisticsOverlay.setVisible(false);
        }
        return devEditorHandle;
      })().catch(() => {
        devEditorLoadingPromise = null;
        return null;
      });
    }
    return devEditorLoadingPromise;
  }

  if (isLocalDevHost && windowObj) {
    const animEditorBtn = documentObj?.getElementById?.('btn-open-anim-editor');
    if (animEditorBtn) {
      animEditorBtn.addEventListener('click', () => {
        windowObj.open(['.', 'tools', 'anim-blend-editor.html'].join('/'), '_blank', 'noopener');
      });
    }
    if (hasExplicitEditorUrlFlag) {
      ensureDevEditorMounted(true, 'workbench');
    } else if (!isNarrowMobileViewport && !hasNoEditorFlag) {
      ensureDevEditorMounted(true, 'dev-resident');
    }
    windowObj.addEventListener('keydown', (event) => {
      if (event.key === 'F1') {
        event.preventDefault();
        if (!devEditorHandle) ensureDevEditorMounted(true, 'dev-resident');
      }
    });
  }

  return {
    inputGuard,
    inputManager,
    playerInput,
    layeredCombat,
    floatingJoystick,
    stepFrameInput,
    getDevEditorHandle: () => devEditorHandle,
    getInputDevicePrompt: () => ({
      ...latestDevicePromptState,
      diagnostics: inputManager.getDiagnostics(),
      inputStackTelemetry: playerInput.getTelemetry(),
      stackValidation,
      layeredCombatTelemetry: layeredCombat.getTelemetry(),
    }),
  };
}
