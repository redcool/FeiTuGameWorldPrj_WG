// main.js — 《废土中的正义》v0.5.2.0 OpenGame + Three.js 轻3A魂系大世界主组合编排器（<= 380L）。

import { StructuredLogger } from '@ft/common/structured-logger/StructuredLogger.js';
import { createViewportListener } from '@ft/common/responsive-viewport/ViewportListener.js';
import { createTimeManager } from '@ft/engine/core/TimeManager.js';
import { createPlayerInputBootstrap } from './core/PlayerInputBootstrap.js';
import { createWastelandSystemsBridge } from './core/WastelandSystemsBridge.js';
import { createWastelandCombatSimulation } from './sim/WastelandCombatSimulation.js';
import { loadDeclarativeWorldConfigs } from './data/WorldConfigLoader.js';
import { WastelandAudioController } from './audio/WastelandAudioController.js';
import { WastelandSceneRenderer } from './render/WastelandSceneRenderer.js';
import { ApocalypseHudController } from './ui/ApocalypseHudController.js';
import { createEscPauseMenuOverlay } from './ui/EscPauseMenuOverlay.js';

const APP_VERSION = '0.5.2.0';
const logger = new StructuredLogger('FeiTuGameWorldMain');

const urlParams = (() => {
  try {
    return new URLSearchParams(window.location?.search || '');
  } catch {
    return null;
  }
})();

function isLocalLoopbackHost() {
  const host = String(window.location?.hostname || '').toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
}

// 决策 #86 支柱 #3：双屏副屏独立编辑器入口（?editorWindow=1，严禁在 --release 离线包触发，0 重复 3D 渲染画布）
const isStandaloneEditorWindow =
  !window.__FT_RELEASE_BUNDLE__ &&
  isLocalLoopbackHost() &&
  (urlParams?.get('editorWindow') === '1' || urlParams?.get('editorWindow') === 'true');

// 决策 #93/#95/#96：白模 (?scene=steelbone_v3_greybox) / Synty (?scene=steelbone_v3_synty) / GridIR (?scene=steelbone_grid_ir)，零侵入默认 v0.5.2.0
const isGreyboxV3Sandbox =
  !window.__FT_RELEASE_BUNDLE__ && urlParams?.get('scene') === 'steelbone_v3_greybox';
const isSyntyV3Sandbox =
  !window.__FT_RELEASE_BUNDLE__ && urlParams?.get('scene') === 'steelbone_v3_synty';
const isGridIrV4Sandbox =
  !window.__FT_RELEASE_BUNDLE__ && urlParams?.get('scene') === 'steelbone_grid_ir';

if (isStandaloneEditorWindow) {
  import('./editor/DualWindowEditorStandalone.ft-editor.dev.js')
    .then(({ mountStandaloneDualEditorWindow }) => {
      const handle = mountStandaloneDualEditorWindow({
        windowObj: window,
        documentObj: document,
        channelName: 'ft-gw-dual-editor-v1',
      });
      window.__FT_DUAL_EDITOR_WINDOW__ = handle;
      logger.info('dual_editor_window_booted', { version: APP_VERSION });
    })
    .catch((error) => {
      logger.warn('dual_editor_window_failed', { error: String(error?.message || error) });
    });
} else if (isGridIrV4Sandbox) {
  import('./world/grid-ir-v4/SteelboneGridIrSandboxApp.js')
    .then(({ mountSteelboneGridIrSandbox }) =>
      mountSteelboneGridIrSandbox({
        canvasElement: document.getElementById('gl-canvas'),
        rootElement: document.getElementById('game-root'),
      })
    )
    .then(() => {
      logger.info('grid_ir_v4_sandbox_booted', { version: APP_VERSION });
    })
    .catch((error) => {
      logger.warn('grid_ir_v4_sandbox_failed', { error: String(error?.message || error) });
    });
} else if (isSyntyV3Sandbox) {
  import('./world/synty-v3/SteelboneV3SyntySandboxApp.js')
    .then(({ mountSteelboneV3SyntySandbox }) =>
      mountSteelboneV3SyntySandbox({
        canvasElement: document.getElementById('gl-canvas'),
        rootElement: document.getElementById('game-root'),
      })
    )
    .then(() => {
      logger.info('synty_v3_sandbox_booted', { version: APP_VERSION });
    })
    .catch((error) => {
      logger.warn('synty_v3_sandbox_failed', { error: String(error?.message || error) });
    });
} else if (isGreyboxV3Sandbox) {
  import('./world/greybox-v3/SteelboneV3GreyboxSandboxApp.js')
    .then(({ mountSteelboneV3GreyboxSandbox }) =>
      mountSteelboneV3GreyboxSandbox({
        canvasElement: document.getElementById('gl-canvas'),
        rootElement: document.getElementById('game-root'),
      })
    )
    .then(() => {
      logger.info('greybox_v3_sandbox_booted', { version: APP_VERSION });
    })
    .catch((error) => {
      logger.warn('greybox_v3_sandbox_failed', { error: String(error?.message || error) });
    });
} else {
  const canvasElement = document.getElementById('gl-canvas');
  const rootElement = document.getElementById('game-root');
  const mvpMode = urlParams?.get('mode') === 'sandbox' ? 'sandbox' : 'souls_10min';

  const simulation = createWastelandCombatSimulation({
    chunkSizeMeters: 100,
    mvpMode,
  });
  const audioController = new WastelandAudioController();
  audioController.bindSimulationEvents(simulation);

  const sceneRenderer = new WastelandSceneRenderer(canvasElement, simulation);
  const hudController = new ApocalypseHudController(simulation, audioController, sceneRenderer);

  // 决策 #86 支柱 #1：全局 FtTime 多源暂停栈（ESC 菜单 / Editor 暂停 / 失焦 / 模态）+ 统一时间源
  const ftTime = createTimeManager({
    timeScale: 1.0,
    maxDeltaSeconds: 0.05,
    fixedDeltaTime: 1 / 60,
  });
  window.__ftTime = ftTime;

  // 挂载 FTEngine SaveSystem / LocalizationManager+SDF预热 / AnimationStateMachine（含 UE5 手感预设持久化回填）
  const systemsBridge = createWastelandSystemsBridge({
    simulation,
    sdfTextRenderer: sceneRenderer.ftWorldPipelineBridge?.sdfTextRenderer || null,
    eventBus: sceneRenderer.ftWorldPipelineBridge?.pipeline?.eventBus || null,
    storageMode: 'auto',
    onFeelPresetRestored: (presetId) => sceneRenderer.ue5Feel?.setPreset?.(presetId),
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
      systemsBridge.saveGameSlot('autosave', '打通钢骨村单向捷径门').catch(() => null);
    }
  });
  simulation.on('enemyDied', ({ enemy }) => {
    if (enemy?.isBoss) {
      systemsBridge.saveGameSlot('autosave', `击败 ${enemy.displayName || 'Boss'}`).catch(() => null);
    }
  });
  simulation.on('mvpToast', ({ title, message, tone }) => {
    hudController.showNarrativeToast?.({
      title: title || '钢骨村',
      message: message || '',
      tone: tone || 'info',
    });
  });

  let inputBootstrap = null;

  // 视口自适应监听（expand 铺满模式 + 视野补偿，避免竖屏或 SteamDeck 1280x800 画面拉伸）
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
      inputBootstrap?.setViewportSize?.(window.innerWidth || layout.canvasWidth, window.innerHeight || layout.canvasHeight);
    },
  });

  // 异步加载声明式配置文件（weapons.prefab.json / steelbone_village.scene.json / ch0_zhangyuan_arrival.story.json）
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

  // 统一单向输入（PC 默认 PointerLock 直控 + 全局禁右键 + FTEngine PlayerInputComponent 7 层栈 + TouchSingleButtonOverlay + 按需 FTEditor）
  inputBootstrap = createPlayerInputBootstrap({
    windowObj: window,
    documentObj: document,
    canvasElement,
    rootElement,
    simulation,
    sceneRenderer,
    audioController,
    hudController,
    systemsBridge,
    timeManager: ftTime,
    getDeclarativeConfigs: () => loadedDeclarativeConfigs,
    waitForDeclarativeConfigs: () => configsReadyPromise,
    onBoxScan: triggerWastelandBoxScan,
  });

  // 绑定 ESC / PointerLock 退出 / 页面失焦自动暂停触发器（与 Editor 暂停源天然互斥零模糊）
  ftTime.attachPauseTriggers({
    windowObj: window,
    documentObj: document,
    canvas: canvasElement,
    allowEscapePause: true,
    pauseOnPointerLockExit: true,
    pauseOnTabBlur: true,
    isTouchDevice: Boolean(inputBootstrap.touchOverlay?.getState?.()?.visible),
  });

  // 挂载 ESC 废土风暂停菜单（Editor 暂停态自动隐藏且 0 模糊，严禁 backdrop-filter）
  const escPauseMenu = createEscPauseMenuOverlay({
    documentObj: document,
    timeManager: ftTime,
    onQuickSave: () => {
      systemsBridge.saveGameSlot('manual_f5', '暂停菜单手动存档').then(() => {
        hudController.showNarrativeToast?.({ title: '战地终端存档', message: '已保存至手存档位', tone: 'info' });
      }).catch(() => null);
    },
    onQuickLoad: () => {
      systemsBridge.loadGameSlot('manual_f5').then((res) => {
        if (res?.loaded) ftTime.resumeFromEscPause();
      }).catch(() => null);
    },
    onToggleFeelPreset: () => {
      const next = sceneRenderer.ue5Feel?.togglePreset?.();
      if (next?.label) {
        hudController.showNarrativeToast?.({ title: '操控手感切换', message: `已切换：${next.label}`, tone: 'info' });
      }
      return next;
    },
  });
  escPauseMenu.mount(document.body);

  let lastFrameMilliseconds = performance.now();

  function animationLoop(nowMilliseconds) {
    const rawFrameMs = Math.max(0.1, nowMilliseconds - lastFrameMilliseconds);
    lastFrameMilliseconds = nowMilliseconds;

    const timeSnap = ftTime.beginFrame(rawFrameMs / 1000);
    const devEditorHandle = inputBootstrap.getDevEditorHandle();
    const isPointerLocked = Boolean(inputBootstrap.isPointerLocked?.());
    const isTouchDevice = Boolean(inputBootstrap.touchOverlay?.getState?.()?.visible);

    // 始终按 unscaledDeltaTime 推进 PauseBoxBlurPass：ESC 菜单平滑 220ms 淡入 BoxBlur+Vignette，Editor 暂停强制 blurSize=0
    sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.updatePauseBlur?.({
      unscaledDeltaSeconds: Math.min(0.1, rawFrameMs / 1000),
      timeManager: ftTime,
      isPointerLocked,
      isTouchDevice,
    });

    const simDt = timeSnap.deltaTime;
    if (simDt > 0) {
      const frameInput = inputBootstrap.stepFrameInput(simDt, nowMilliseconds);
      const hitstopStep = sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.stepHitstop(simDt);
      const simDeltaSeconds = hitstopStep ? hitstopStep.scaledDt : simDt;
      simulation.step(simDeltaSeconds, frameInput);
      systemsBridge.stepAnimationStateMachine(simDeltaSeconds, simulation.player);

      const audioAtmo = simulation.getAtmosphereSnapshot();
      const storyRunSnap = simulation.getStoryRunnerSnapshot();
      const playerHorizSpeed = Math.hypot(simulation.player.velocity?.x || 0, simulation.player.velocity?.z || 0);
      audioController.update(simDt, {
        listenerPosition: simulation.player.position,
        listenerYawRadians: simulation.player.facingYawRadians,
        activeBuildingId: audioAtmo?.activeBuildingId || null,
        playerY: simulation.player.position?.y || 0,
        playerSpeedMetersPerSec: playerHorizSpeed,
        isGrounded: simulation.player.actionState !== 'JUMP' && simulation.player.actionState !== 'FALL',
        isDialogueActive: Boolean(storyRunSnap?.isRunning || simulation.getActiveNpcDialogue?.()?.isOpen),
      });

      devEditorHandle?.updateEditorVisuals?.(timeSnap.unscaledDeltaTime);
      sceneRenderer.updateAndRender(simDt);
      const renderMetrics = sceneRenderer.getRenderMetrics();
      hudController.update(simDt, renderMetrics);
    } else {
      // 暂停态（ESC 菜单或 Unity FTEditor 暂停）：严格冻结业务 simulation.step，持续驱动 EditorSceneCamera 与重绘（ESC 呈现 BoxBlur，Editor 呈现 0 模糊高清场景）
      devEditorHandle?.updateEditorVisuals?.(timeSnap.unscaledDeltaTime);
      sceneRenderer.renderPausedEditorFrame();
    }

    if (devEditorHandle?.sampleStatistics) {
      devEditorHandle.sampleStatistics(rawFrameMs);
    }

    requestAnimationFrame(animationLoop);
  }

  logger.info('game_booted', {
    version: APP_VERSION,
    mvpMode,
    worldName: simulation.worldSave.worldName,
    region: simulation.getCurrentRegionTitle(),
    loadedChunks: simulation.worldStreaming.getSnapshot().loadedChunkKeys.length,
  });

  // 暴露只读与受控测试探针，供浏览器无头验收与自动化截图复用
  window.__FEITU_DEBUG__ = {
    simulation,
    sceneRenderer,
    hudController,
    audioController,
    ftTime,
    escPauseMenu,
    inputGuard: inputBootstrap.inputGuard,
    inputManager: inputBootstrap.inputManager,
    playerInput: inputBootstrap.playerInput,
    layeredCombat: inputBootstrap.layeredCombat,
    touchOverlay: inputBootstrap.touchOverlay,
    touchAssist: inputBootstrap.touchAssist,
    systemsBridge,
    logger,
    saveGameSlot: (slotId, label) => systemsBridge.saveGameSlot(slotId, label),
    loadGameSlot: (slotId) => systemsBridge.loadGameSlot(slotId),
    listSaveSlots: () => systemsBridge.listSaveSlots(),
    triggerBoxScan: () => triggerWastelandBoxScan(),
    getDeclarativeConfigs: () => loadedDeclarativeConfigs,
    getRenderDebugState: () => sceneRenderer.getRenderDebugState(),
    setRenderDebugFlag: (key, value) => sceneRenderer.setRenderDebugFlag(key, value),
    getEditorDockDiagnostics: () => inputBootstrap.getDevEditorHandle()?.getDockDiagnostics?.() || null,
    getUnityEditorWorkspace: () => inputBootstrap.getDevEditorHandle()?.unityWorkspace || null,
    isDevEditorMounted: () => Boolean(inputBootstrap.getDevEditorHandle()?.isMounted?.()),
    getInputDevicePrompt: () => inputBootstrap.getInputDevicePrompt(),
    setDrsScale: (scale) => sceneRenderer.setDrsScale(scale),
    setQualityTier: (tier) => sceneRenderer.setQualityTier(tier),
    setFeelPreset: (presetId) => sceneRenderer.ue5Feel?.setPreset?.(presetId) || null,
    toggleFeelPreset: () => sceneRenderer.ue5Feel?.togglePreset?.() || null,
    setTimeOfDayHour: (hour) => sceneRenderer.setTimeOfDayHour?.(hour) || null,
    getDayNightLightingState: () => sceneRenderer.getDayNightLightingState?.() || null,
    getStateSummary() {
      const devEditorHandle = inputBootstrap.getDevEditorHandle();
      return {
        version: APP_VERSION,
        mvpMode,
        dayNightLighting: sceneRenderer.getDayNightLightingState?.() || null,
        timeSnapshot: ftTime.getDiagnostics(),
        pauseBoxBlur: sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.pauseBoxBlurPass?.getDiagnostics?.() || null,
        escPauseMenuVisible: escPauseMenu.isVisible(),
        pointerLocked: Boolean(inputBootstrap.isPointerLocked?.()),
        ue5Feel: sceneRenderer.ue5Feel?.getDiagnostics?.() || null,
        light3aEnv: sceneRenderer.light3aEnv?.getDiagnostics?.() || null,
        soulsMvp: simulation.getSoulsMvpSnapshot?.() || null,
        basementBoss: simulation.getBasementBossSnapshot?.() || null,
        layeredCombat: inputBootstrap.layeredCombat.getTelemetry(),
        inputStack: inputBootstrap.playerInput.getTelemetry(),
        touchOverlay: { ...inputBootstrap.touchOverlay.getState() },
        assistDiagnostics: inputBootstrap.touchAssist.getDiagnostics(),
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
        heldKeyCount: inputBootstrap.inputGuard.heldKeyCodes.size,
        focusClearCount: inputBootstrap.inputGuard.totalFocusClearCount,
        inputDevice: inputBootstrap.inputManager.getActiveDevice(),
        inputPrompts: inputBootstrap.inputManager.getActivePrompts(),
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
}
