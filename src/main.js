// main.js — 《废土中的正义》OpenGame + Three.js 轻魂大世界主组合编排器。

import { StructuredLogger } from '@ft/common/structured-logger/StructuredLogger.js';
import { createViewportListener } from '@ft/common/responsive-viewport/ViewportListener.js';
import { createFloatingJoystickListener } from '@ft/common/floating-joystick/FloatingJoystickListener.js';
import {
  INPUT_DEVICE_CHANGED_EVENT,
  INPUT_DEVICE_TYPES,
  createInputManager,
} from '@ft/engine/input/index.js';
import { createWindowInputGuard } from './core/WindowInputGuard.js';
import { createWastelandSystemsBridge } from './core/WastelandSystemsBridge.js';
import { createWastelandCombatSimulation } from './sim/WastelandCombatSimulation.js';
import { loadDeclarativeWorldConfigs } from './data/WorldConfigLoader.js';
import { WastelandAudioController } from './audio/WastelandAudioController.js';
import { WastelandSceneRenderer } from './render/WastelandSceneRenderer.js';
import { ApocalypseHudController } from './ui/ApocalypseHudController.js';
import {
  createUnityStatsProfilerPanel,
  createUnityStatsTelemetryScratch,
  fillUnityStatsTelemetryInto,
} from './ui/UnityStatsProfilerPanel.js';

const logger = new StructuredLogger('FeiTuGameWorldMain');

const canvasElement = document.getElementById('gl-canvas');
const rootElement = document.getElementById('game-root');

const simulation = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
const audioController = new WastelandAudioController();
audioController.bindSimulationEvents(simulation);

const sceneRenderer = new WastelandSceneRenderer(canvasElement, simulation);
const hudController = new ApocalypseHudController(simulation, audioController, sceneRenderer);

// v0.2.8.0（决策 #64 Round 1 Step C）：挂载 FTEngine v0.3.3.0 SaveSystem / LocalizationManager+SDF预热 / AnimationStateMachine
const systemsBridge = createWastelandSystemsBridge({
  simulation,
  sdfTextRenderer: sceneRenderer.ftWorldPipelineBridge?.sdfTextRenderer || null,
  eventBus: sceneRenderer.ftWorldPipelineBridge?.pipeline?.eventBus || null,
  storageMode: 'auto',
});

function triggerWastelandBoxScan() {
  const fx = sceneRenderer.ftWorldPipelineBridge?.effectsV0330;
  const res = fx?.triggerBoxScan(simulation.player.position, 6.0);
  if (!res?.triggered) {
    if (res?.reason === 'cooldown') {
      hudController.showNarrativeToast?.({
        title: '废土探测扫描',
        message: systemsBridge.i18n.t('hud.scan_cooldown', { sec: res.remainingSeconds }),
        tone: 'info',
      });
    }
    return res;
  }
  const scanReport = simulation.scanNearbyTargets(32);
  hudController.showNarrativeToast?.({
    title: '废土探测扫描 [X]',
    message: systemsBridge.i18n.t('hud.scan_hit', {
      crates: scanReport.crates.length,
      enemies: scanReport.enemies.length,
    }),
    tone: 'rare',
  });
  return { ...res, scanReport };
}

simulation.on('doorStateChanged', ({ action }) => {
  if (action === 'unlock_shortcut') {
    systemsBridge.saveGameSlot('autosave', '打通 B04 暗门捷径').catch(() => null);
  }
});
simulation.on('enemyDied', ({ enemy }) => {
  if (enemy?.isBoss) {
    systemsBridge.saveGameSlot('autosave', '击败白河断桥重型巡逻机').catch(() => null);
  }
});

// 视口自适应监听（采用 expand 铺满模式 + 视野补偿，避免竖屏或 SteamDeck 1280x800 画面拉伸）
createViewportListener({
  element: rootElement,
  designWidth: 1280,
  designHeight: 720,
  mode: 'expand',
  maximumPixelRatio: 2,
  designVerticalFieldOfView: 54,
  onLayoutChange(layout) {
    sceneRenderer.resize(
      layout.canvasWidth,
      layout.canvasHeight,
      layout.pixelRatio,
      layout.suggestedVerticalFieldOfView || 54
    );
  },
});

// 轻量输入采集、切屏失焦防卡键守卫与 FTEngine v0.1.9.1 多端统一 InputManager（last-input-wins 设备提示 + 失焦归零）
const inputGuard = createWindowInputGuard();
inputGuard.bindWindowFocusGuards(window, document);

const engineEventBus = sceneRenderer.ftWorldPipelineBridge?.pipeline?.eventBus || null;
const inputManager = createInputManager({
  eventBus: engineEventBus,
  targetWindow: window,
  targetDocument: document,
  slotId: 'player_0',
});
let latestDevicePromptState = {
  device: inputManager.getActiveDevice(),
  prompts: inputManager.getActivePrompts(),
};
if (engineEventBus && typeof engineEventBus.on === 'function') {
  engineEventBus.on(INPUT_DEVICE_CHANGED_EVENT, (payload) => {
    latestDevicePromptState = {
      device: payload.device,
      prompts: payload.prompts,
    };
    if (rootElement) {
      rootElement.dataset.inputDevice = payload.device;
    }
  });
}
if (rootElement) {
  rootElement.dataset.inputDevice = latestDevicePromptState.device;
}

// SP-02：挂载 FTCommonTools 浮动虚拟摇杆 + 手机端触屏动作簇与可点按交互提示胶囊
const mobileJoystickZone = document.getElementById('mobile-joystick-zone');
const mobileJoystickKnob = document.getElementById('mobile-joystick-knob');
const floatingJoystick = mobileJoystickZone
  ? createFloatingJoystickListener({
      element: mobileJoystickZone,
      maximumRadiusPixels: 44,
      deadZonePixels: 6,
      onInteractionStart() {
        audioController.unlock();
      },
      onChange(state) {
        mobileJoystickZone.classList.toggle('is-active', Boolean(state.active));
        if (state.active) {
          inputManager.setTouchVirtualStick(state.horizontal || 0, -(state.vertical || 0));
        } else {
          inputManager.setTouchVirtualStick(0, 0);
        }
        if (mobileJoystickKnob) {
          const ox = Number(state.knobOffsetX || 0).toFixed(1);
          const oy = Number(state.knobOffsetY || 0).toFixed(1);
          mobileJoystickKnob.style.transform = `translate(${ox}px, ${oy}px)`;
        }
      },
    })
  : null;

function bindTouchEdgeButton(buttonId, queueField) {
  const buttonEl = document.getElementById(buttonId);
  if (!buttonEl) return;
  const trigger = (event) => {
    event.preventDefault();
    event.stopPropagation();
    audioController.unlock();
    if (event.pointerType === 'touch') {
      inputManager.setActiveDevice(INPUT_DEVICE_TYPES.TOUCH, 'touch_button');
    }
    buttonEl.blur?.();
    inputGuard.edgePressQueue[queueField] = true;
  };
  buttonEl.addEventListener('pointerdown', trigger);
}

bindTouchEdgeButton('btn-touch-attack-light', 'lightAttackPressed');
bindTouchEdgeButton('btn-touch-attack-heavy', 'heavyAttackPressed');
bindTouchEdgeButton('btn-touch-roll', 'rollPressed');
bindTouchEdgeButton('btn-touch-lock', 'toggleLockPressed');
bindTouchEdgeButton('btn-touch-optics', 'opticsTogglePressed');
bindTouchEdgeButton('btn-touch-scan', 'boxScanPressed');

const scavengePromptButton = document.getElementById('hud-scavenge-prompt');
if (scavengePromptButton) {
  const triggerInteract = (event) => {
    if (scavengePromptButton.classList.contains('is-disabled')) return;
    event.preventDefault();
    event.stopPropagation();
    audioController.unlock();
    scavengePromptButton.blur?.();
    inputGuard.edgePressQueue.interactPressed = true;
  };
  scavengePromptButton.addEventListener('pointerdown', triggerInteract);
}

window.addEventListener('keydown', (event) => {
  audioController.unlock();
  const code = event.code;

  // SP-20：游戏动作键（尤其 Space 翻滚 / Enter）禁止触发处于聚焦态的非输入型 HUD 按钮，防误弹调试抽屉或切态
  const activeEl = document.activeElement;
  const activeTag = activeEl?.tagName || '';
  const isTextInput =
    activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || Boolean(activeEl?.isContentEditable);
  if (!isTextInput && (code === 'Space' || code === 'Enter')) {
    if (activeTag === 'BUTTON' || activeTag === 'A') {
      activeEl.blur?.();
    }
    event.preventDefault();
  }

  // 死亡弹窗打开时支持 1 / 2 快捷选定方案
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
  }

  if (code === 'Escape' && simulation.getOpticsSnapshot().isActive) {
    simulation.toggleOpticsMode();
    return;
  }
  if (code === 'F5') {
    event.preventDefault();
    systemsBridge.saveGameSlot('slot_0', '手动快速存档').then((res) => {
      hudController.showNarrativeToast?.({ title: '存档系统', message: res.message, tone: 'safe' });
    }).catch(() => null);
    return;
  }
  if (code === 'F9') {
    event.preventDefault();
    systemsBridge.loadGameSlot('slot_0').then((res) => {
      hudController.showNarrativeToast?.({ title: '存档系统', message: res.message, tone: 'safe' });
    }).catch(() => null);
    return;
  }

  if (code === 'F3' && unityStatsPanel) {
    event.preventDefault();
    unityStatsPanel.toggleVisible();
    return;
  }

  inputGuard.handleKeyDown(code);
});

window.addEventListener('keyup', (event) => {
  inputGuard.handleKeyUp(event.code);
});

// 鼠标攻击/望远镜标定与右键拖拽旋转视角
let previousPointerX = 0;
let previousPointerY = 0;

canvasElement.addEventListener('contextmenu', (event) => event.preventDefault());
// 鼠标滚轮拉近拉远第三人称视距（2.4m ~ 11.5m，passive: false 阻断页面滚动）
canvasElement.addEventListener(
  'wheel',
  (event) => {
    event.preventDefault();
    if (simulation.getOpticsSnapshot().isActive) {
      return;
    }
    sceneRenderer.zoomCameraByDelta(event.deltaY * 0.006);
  },
  { passive: false }
);
canvasElement.addEventListener('pointerdown', (event) => {
  audioController.unlock();
  // 手机单指滑动空白画布旋转视角，PC 左键攻击 / 右键拖拽旋转视角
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
      inputGuard.edgePressQueue.lightAttackPressed = true;
    }
  } else if (event.button === 2) {
    inputGuard.isOrbitDragging = true;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
  }
});

window.addEventListener('pointermove', (event) => {
  if (!inputGuard.isOrbitDragging) {
    return;
  }
  const deltaX = event.clientX - previousPointerX;
  const deltaY = event.clientY - previousPointerY;
  previousPointerX = event.clientX;
  previousPointerY = event.clientY;
  const optics = simulation.getOpticsSnapshot();
  const sensitivity = optics.isActive ? optics.lookSensitivityScale || 1 : 1;
  sceneRenderer.adjustCameraOrbit(deltaX * 0.006 * sensitivity, deltaY * 0.004 * sensitivity);
});

window.addEventListener('pointerup', () => {
  inputGuard.isOrbitDragging = false;
});

function readDirectionalWorldInput() {
  let { localRight, localForward } = inputGuard.readLocalDirectionalAxes();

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

let lastFrameMilliseconds = performance.now();
const statsTelemetryScratch = createUnityStatsTelemetryScratch();

function animationLoop(nowMilliseconds) {
  const rawFrameMs = Math.max(0.1, nowMilliseconds - lastFrameMilliseconds);
  const deltaSeconds = Math.min(0.05, Math.max(0.001, rawFrameMs / 1000));
  lastFrameMilliseconds = nowMilliseconds;

  const directional = readDirectionalWorldInput();
  const edgePresses = inputGuard.consumeFrameEdgePresses();
  const frameInput = {
    moveWorldX: directional.moveWorldX,
    moveWorldZ: directional.moveWorldZ,
    climbAxis: directional.localForward,
    sprintHeld: inputGuard.isSprintHeld(nowMilliseconds),
    fastSlideHeld: inputGuard.isFastSlideHeld(),
    rollPressed: edgePresses.rollPressed,
    jumpPressed: edgePresses.jumpPressed,
    lightAttackPressed: edgePresses.lightAttackPressed,
    heavyAttackPressed: edgePresses.heavyAttackPressed,
    interactPressed: edgePresses.interactPressed,
    toggleMechPressed: edgePresses.toggleMechPressed,
    toggleLockPressed: edgePresses.toggleLockPressed,
    opticsTogglePressed: edgePresses.opticsTogglePressed,
    opticsZoomPressed: edgePresses.opticsZoomPressed,
    opticsSpotPressed: edgePresses.opticsSpotPressed,
    opticsForwardDir: sceneRenderer.getCameraForwardDirection(),
  };

  if (edgePresses.boxScanPressed) {
    triggerWastelandBoxScan();
  }

  // v0.2.8.0 + v0.2.9.0：精确计时 Sim / Physics / AI / Audio / Render Submit 供 Unity Statistics 面板展示
  const hitstopStep = sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.stepHitstop(deltaSeconds);
  const simDeltaSeconds = hitstopStep ? hitstopStep.scaledDt : deltaSeconds;
  const tSimStart = performance.now();
  simulation.step(simDeltaSeconds, frameInput);
  systemsBridge.stepAnimationStateMachine(simDeltaSeconds, simulation.player);
  const totalSimMs = performance.now() - tSimStart;

  const tAudioStart = performance.now();
  const audioAtmo = simulation.getAtmosphereSnapshot();
  const storyRunSnap = simulation.getStoryRunnerSnapshot();
  audioController.update(deltaSeconds, {
    listenerPosition: simulation.player.position,
    listenerYawRadians: simulation.player.facingYawRadians,
    activeBuildingId: audioAtmo?.activeBuildingId || null,
    playerY: simulation.player.position?.y || 0,
    isDialogueActive: Boolean(storyRunSnap?.isRunning || simulation.getActiveNpcDialogue?.()?.isOpen),
  });
  const audioMs = performance.now() - tAudioStart;

  const tRenderStart = performance.now();
  sceneRenderer.updateAndRender(deltaSeconds);
  const renderSubmitMs = performance.now() - tRenderStart;

  const renderMetrics = sceneRenderer.getRenderMetrics();
  hudController.update(deltaSeconds, renderMetrics);

  if (devEditorHandle?.sampleStatistics) {
    devEditorHandle.sampleStatistics(rawFrameMs);
  } else if (unityStatsPanel) {
    fillUnityStatsTelemetryInto(statsTelemetryScratch, {
      totalSimMs,
      audioMs,
      renderSubmitMs,
      renderMetrics,
      aiDiag: simulation.getAiDiagnostics?.() || null,
      ftProfiler: sceneRenderer.ftWorldPipelineBridge?.pipeline?.profiler || null,
    });
    unityStatsPanel.update(rawFrameMs, statsTelemetryScratch);
  }

  requestAnimationFrame(animationLoop);
}

logger.info('game_booted', {
  version: '0.3.0.0',
  worldName: simulation.worldSave.worldName,
  region: simulation.getCurrentRegionTitle(),
  loadedChunks: simulation.worldStreaming.getSnapshot().loadedChunkKeys.length,
});

// v0.2.3.0：异步加载声明式配置文件（weapons.prefab.json / steelbone_village.scene.json / ch0_zhangyuan_arrival.story.json）
let loadedDeclarativeConfigs = null;
const configsReadyPromise = loadDeclarativeWorldConfigs()
  .then((configs) => {
    loadedDeclarativeConfigs = configs;
    sceneRenderer.applyWeaponPrefabConfig(configs.weaponsConfig);
    sceneRenderer.applySceneConfig(configs.sceneConfig);
    simulation.applySceneAnchors(configs.sceneConfig?.storyAnchors);
    simulation.registerStoryScripts(configs.stories);
    return configs;
  })
  .catch(() => null);

// 严格开发态动态按需挂载 FTEditor（零静态导入，发包 ReleaseBundleAuditor 严守 0 KB 剥离）：
//   - PC 本地试玩默认以轻量 Playtest Dock 悬浮展示（保留 >= 85% 可玩视口 + 10 项渲染调试开关，?editor=0 / ?clean=1 / ?noEditor=1 可关）；
//   - 显式携带 ?ftEditor=1 / ?editor=1 则直接进入完整 3D FTEditor 工作台（兼容所有既有 QA 探针与 --editor-check）；
//   - PC 本地试玩默认开启 Unity Statistics 风格性能面板（F3 切换显隐，?stats=0 / ?clean=1 可关）。
const isReleaseBundle =
  typeof window !== 'undefined' &&
  (window.__FT_RELEASE_BUNDLE__ === true ||
    Boolean(document?.querySelector?.('script[type="importmap"]')?.textContent?.includes('./_ft_engine/')));
const isLocalDevHost =
  !isReleaseBundle &&
  typeof window !== 'undefined' &&
  ['127.0.0.1', 'localhost', '::1'].includes(String(window.location?.hostname || '').toLowerCase());
const bootUrlParams =
  typeof window !== 'undefined'
    ? (() => { try { return new URLSearchParams(window.location?.search || ''); } catch { return null; } })()
    : null;
const isNarrowMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 860;
const hasExplicitEditorUrlFlag = Boolean(bootUrlParams && (bootUrlParams.get('ftEditor') === '1' || bootUrlParams.get('editor') === '1'));
const hasNoEditorFlag = Boolean(
  bootUrlParams &&
    ['editor', 'ftEditor'].some((k) => bootUrlParams.get(k) === '0') ||
    bootUrlParams?.get('clean') === '1' ||
    bootUrlParams?.get('noEditor') === '1'
);
const hasNoStatsFlag = Boolean(bootUrlParams && (bootUrlParams.get('stats') === '0' || bootUrlParams.get('clean') === '1'));

const unityStatsPanel = null;

let devEditorHandle = null;
let devEditorLoadingPromise = null;
async function ensureDevEditorMounted(autoOpen = true, mode = 'workbench') {
  if (!isLocalDevHost) return null;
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
      const configs = loadedDeclarativeConfigs || (await configsReadyPromise);
      const mod = await import('./editor/FeiTuEditorHost.ft-editor.dev.js');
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

if (isLocalDevHost) {
  const animEditorBtn = document.getElementById('btn-open-anim-editor');
  if (animEditorBtn) {
    animEditorBtn.addEventListener('click', () => {
      window.open(['.', 'tools', 'anim-blend-editor.html'].join('/'), '_blank', 'noopener');
    });
  }
  if (hasExplicitEditorUrlFlag) {
    ensureDevEditorMounted(true, 'workbench');
  } else if (!isNarrowMobileViewport && !hasNoEditorFlag) {
    ensureDevEditorMounted(true, 'dev-resident');
  }
  window.addEventListener('keydown', (event) => {
    if (event.key === 'F1') {
      event.preventDefault();
      // SP-32：已挂载 dev-resident(mountFtDevToolsDefault) 或 workbench(mountFtEditorIfDev) 时引擎侧已唯一监听 F1，
      // 此处仅在尚未挂载（如 ?editor=0）时按需拉起，彻底根治同帧双重 toggle 抵消
      if (!devEditorHandle) {
        ensureDevEditorMounted(true, 'dev-resident');
      }
    }
  });
}

// 暴露只读与受控测试探针，供浏览器无头验收与自动化截图复用
window.__FEITU_DEBUG__ = {
  simulation,
  sceneRenderer,
  hudController,
  audioController,
  inputGuard,
  inputManager,
  systemsBridge,
  floatingJoystick,
  logger,
  saveGameSlot: (slotId, label) => systemsBridge.saveGameSlot(slotId, label),
  loadGameSlot: (slotId) => systemsBridge.loadGameSlot(slotId),
  listSaveSlots: () => systemsBridge.listSaveSlots(),
  triggerBoxScan: () => triggerWastelandBoxScan(),
  getDeclarativeConfigs: () => loadedDeclarativeConfigs,
  unityStatsPanel,
  getRenderDebugState: () => sceneRenderer.getRenderDebugState(),
  setRenderDebugFlag: (key, value) => sceneRenderer.setRenderDebugFlag(key, value),
  getEditorDockDiagnostics: () => devEditorHandle?.getDockDiagnostics?.() || null,
  isDevEditorMounted: () => Boolean(devEditorHandle?.isMounted?.()),
  getInputDevicePrompt: () => ({ ...latestDevicePromptState, diagnostics: inputManager.getDiagnostics() }),
  setDrsScale: (scale) => sceneRenderer.setDrsScale(scale),
  setQualityTier: (tier) => sceneRenderer.setQualityTier(tier),
  getStateSummary() {
    return {
      version: '0.3.0.0',
      v0280Systems: systemsBridge.getDiagnostics(),
      audioDiagnostics: audioController.getDiagnostics(),
      sharedAssetsSummary: sceneRenderer.sharedVillageAssets?.getSummary?.() || null,
      syntySceneKit: sceneRenderer.syntySceneKitMount?.getDiagnostics?.() || null,
      overheadPoolStats: hudController.overheadOverlay?.getPoolStats?.() || null,
      worldName: simulation.worldSave.worldName,
      worldSave: simulation.worldSave,
      heroProfile: simulation.heroProfile,
      controlledEntityId: simulation.getControlledEntityId(),
      regionTitle: simulation.getCurrentRegionTitle(),
      logicalPosition: simulation.getPlayerLogicalPosition(),
      playerHealth: simulation.player.health,
      playerEnergy: simulation.player.energy,
      playerActionState: simulation.player.actionState,
      animationIntent: simulation.getPlayerAnimationIntent(),
      alloyBalance: simulation.player.highEntropyAlloyBalance,
      isPilotingMech: simulation.player.isPilotingMech,
      activeEnemyCount: simulation.activeEnemies.size,
      villageContainerCount: simulation.activeVillageContainers.size,
      inventoryCount: simulation.getInventorySnapshot().length,
      explorationProgress: simulation.getExplorationProgress(),
      prologue: simulation.getPrologueSnapshot(),
      story: simulation.getStoryRunnerSnapshot(),
      optics: simulation.getOpticsSnapshot(),
      traversal: simulation.getTraversalSnapshot(),
      atmosphere: simulation.getAtmosphereSnapshot(),
      activeInteractionPrompt: simulation.getActiveInteractionPrompt(),
      bossStatus: simulation.getActiveBossStatus(),
      deathModalOpen: simulation.getDeathDecisionState().isOpen,
      heldKeyCount: inputGuard.heldKeyCodes.size,
      focusClearCount: inputGuard.totalFocusClearCount,
      inputDevice: inputManager.getActiveDevice(),
      inputPrompts: inputManager.getActivePrompts(),
      aiDiagnostics: simulation.getAiDiagnostics(),
      aiDebugEnabled: simulation.isAiDebugEnabled(),
      aiDebugMemoryBytes: simulation.getAiDebugSnapshot().memoryBytes,
      streaming: simulation.worldStreaming.getSnapshot(),
      renderMetrics: sceneRenderer.getRenderMetrics(),
      profilerSnapshot: typeof window !== 'undefined' ? window.__ftProfiler?.getSnapshot?.() || null : null,
      audioPlayedCount: audioController.totalPlayedCount,
      lastAudioCue: audioController.lastPlayedCue,
      devEditorMounted: Boolean(devEditorHandle?.isMounted?.()),
    };
  },
};

requestAnimationFrame(animationLoop);
