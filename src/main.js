// main.js — 《废土中的正义》v0.4.0.0 OpenGame + Three.js 轻3A魂系大世界主组合编排器（<= 280L）。

import { StructuredLogger } from '@ft/common/structured-logger/StructuredLogger.js';
import { createViewportListener } from '@ft/common/responsive-viewport/ViewportListener.js';
import { createPlayerInputBootstrap } from './core/PlayerInputBootstrap.js';
import { createWastelandSystemsBridge } from './core/WastelandSystemsBridge.js';
import { createWastelandCombatSimulation } from './sim/WastelandCombatSimulation.js';
import { loadDeclarativeWorldConfigs } from './data/WorldConfigLoader.js';
import { WastelandAudioController } from './audio/WastelandAudioController.js';
import { WastelandSceneRenderer } from './render/WastelandSceneRenderer.js';
import { ApocalypseHudController } from './ui/ApocalypseHudController.js';

const APP_VERSION = '0.4.1.0';
const logger = new StructuredLogger('FeiTuGameWorldMain');

const canvasElement = document.getElementById('gl-canvas');
const rootElement = document.getElementById('game-root');

const urlParams = (() => {
  try {
    return new URLSearchParams(window.location?.search || '');
  } catch {
    return null;
  }
})();
const mvpMode = urlParams?.get('mode') === 'sandbox' ? 'sandbox' : 'souls_10min';

const simulation = createWastelandCombatSimulation({
  chunkSizeMeters: 100,
  mvpMode,
});
const audioController = new WastelandAudioController();
audioController.bindSimulationEvents(simulation);

const sceneRenderer = new WastelandSceneRenderer(canvasElement, simulation);
const hudController = new ApocalypseHudController(simulation, audioController, sceneRenderer);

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

// 统一单向输入（FTEngine v0.5.7.0 PlayerInputComponent 7 层栈 + TouchSingleButtonOverlay + LayeredActionCombatComponent）与开发态按需 FTEditor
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
  getDeclarativeConfigs: () => loadedDeclarativeConfigs,
  waitForDeclarativeConfigs: () => configsReadyPromise,
  onBoxScan: triggerWastelandBoxScan,
});

let lastFrameMilliseconds = performance.now();

function animationLoop(nowMilliseconds) {
  const rawFrameMs = Math.max(0.1, nowMilliseconds - lastFrameMilliseconds);
  const deltaSeconds = Math.min(0.05, Math.max(0.001, rawFrameMs / 1000));
  lastFrameMilliseconds = nowMilliseconds;

  const devEditorHandle = inputBootstrap.getDevEditorHandle();
  const editorSimDt = devEditorHandle?.consumeSimulationDelta
    ? devEditorHandle.consumeSimulationDelta(deltaSeconds)
    : deltaSeconds;

  if (editorSimDt > 0) {
    const frameInput = inputBootstrap.stepFrameInput(editorSimDt, nowMilliseconds);
    const hitstopStep = sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.stepHitstop(editorSimDt);
    const simDeltaSeconds = hitstopStep ? hitstopStep.scaledDt : editorSimDt;
    simulation.step(simDeltaSeconds, frameInput);
    systemsBridge.stepAnimationStateMachine(simDeltaSeconds, simulation.player);

    const audioAtmo = simulation.getAtmosphereSnapshot();
    const storyRunSnap = simulation.getStoryRunnerSnapshot();
    const playerHorizSpeed = Math.hypot(simulation.player.velocity?.x || 0, simulation.player.velocity?.z || 0);
    audioController.update(editorSimDt, {
      listenerPosition: simulation.player.position,
      listenerYawRadians: simulation.player.facingYawRadians,
      activeBuildingId: audioAtmo?.activeBuildingId || null,
      playerY: simulation.player.position?.y || 0,
      playerSpeedMetersPerSec: playerHorizSpeed,
      isGrounded: simulation.player.actionState !== 'JUMP' && simulation.player.actionState !== 'FALL',
      isDialogueActive: Boolean(storyRunSnap?.isRunning || simulation.getActiveNpcDialogue?.()?.isOpen),
    });

    devEditorHandle?.updateEditorVisuals?.();
    sceneRenderer.updateAndRender(editorSimDt);
    const renderMetrics = sceneRenderer.getRenderMetrics();
    hudController.update(editorSimDt, renderMetrics);
  } else {
    // 决策 #84 根治 #1：Unity FTEditor 暂停态严格冻结业务 simulation.step，仅刷新编辑器包围盒/碰撞线框并重绘 3D 视口以支持点选与 Inspector 实时编辑
    devEditorHandle?.updateEditorVisuals?.();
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
  getStateSummary() {
    const devEditorHandle = inputBootstrap.getDevEditorHandle();
    return {
      version: APP_VERSION,
      mvpMode,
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
