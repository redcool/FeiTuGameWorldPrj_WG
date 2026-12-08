// main.js — 《废土中的正义》OpenGame + Three.js 轻魂大世界主组合编排器。

import { StructuredLogger } from '../vendor/FTCommonTools/structured-logger/StructuredLogger.js';
import { createViewportListener } from '../vendor/FTCommonTools/responsive-viewport/ViewportListener.js';
import { createWindowInputGuard } from './core/WindowInputGuard.js';
import { createWastelandCombatSimulation } from './sim/WastelandCombatSimulation.js';
import { WastelandAudioController } from './audio/WastelandAudioController.js';
import { WastelandSceneRenderer } from './render/WastelandSceneRenderer.js';
import { ApocalypseHudController } from './ui/ApocalypseHudController.js';

const logger = new StructuredLogger('FeiTuGameWorldMain');

const canvasElement = document.getElementById('gl-canvas');
const rootElement = document.getElementById('game-root');

const simulation = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
const audioController = new WastelandAudioController();
audioController.bindSimulationEvents(simulation);

const sceneRenderer = new WastelandSceneRenderer(canvasElement, simulation);
const hudController = new ApocalypseHudController(simulation, audioController, sceneRenderer);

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

// 轻量输入采集与切屏失焦防卡键守卫
const inputGuard = createWindowInputGuard();
inputGuard.bindWindowFocusGuards(window, document);

window.addEventListener('keydown', (event) => {
  audioController.unlock();
  const code = event.code;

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
  const { localRight, localForward } = inputGuard.readLocalDirectionalAxes();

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

function animationLoop(nowMilliseconds) {
  const deltaSeconds = Math.min(0.05, Math.max(0.001, (nowMilliseconds - lastFrameMilliseconds) / 1000));
  lastFrameMilliseconds = nowMilliseconds;

  const directional = readDirectionalWorldInput();
  const edgePresses = inputGuard.consumeFrameEdgePresses();
  const frameInput = {
    moveWorldX: directional.moveWorldX,
    moveWorldZ: directional.moveWorldZ,
    climbAxis: directional.localForward,
    fastSlideHeld: inputGuard.isFastSlideHeld(),
    rollPressed: edgePresses.rollPressed,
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

  simulation.step(deltaSeconds, frameInput);
  sceneRenderer.updateAndRender(deltaSeconds);
  hudController.update(deltaSeconds, sceneRenderer.getRenderMetrics());

  requestAnimationFrame(animationLoop);
}

logger.info('game_booted', {
  version: '0.2.1.0',
  worldName: simulation.worldSave.worldName,
  region: simulation.getCurrentRegionTitle(),
  loadedChunks: simulation.worldStreaming.getSnapshot().loadedChunkKeys.length,
});

// 暴露只读与受控测试探针，供浏览器无头验收与自动化截图复用
window.__FEITU_DEBUG__ = {
  simulation,
  sceneRenderer,
  audioController,
  inputGuard,
  logger,
  getStateSummary() {
    return {
      version: '0.2.1.0',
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
      optics: simulation.getOpticsSnapshot(),
      traversal: simulation.getTraversalSnapshot(),
      atmosphere: simulation.getAtmosphereSnapshot(),
      activeInteractionPrompt: simulation.getActiveInteractionPrompt(),
      bossStatus: simulation.getActiveBossStatus(),
      deathModalOpen: simulation.getDeathDecisionState().isOpen,
      heldKeyCount: inputGuard.heldKeyCodes.size,
      focusClearCount: inputGuard.totalFocusClearCount,
      streaming: simulation.worldStreaming.getSnapshot(),
      renderMetrics: sceneRenderer.getRenderMetrics(),
      audioPlayedCount: audioController.totalPlayedCount,
      lastAudioCue: audioController.lastPlayedCue,
    };
  },
};

requestAnimationFrame(animationLoop);
