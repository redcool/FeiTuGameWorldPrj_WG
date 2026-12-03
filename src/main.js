// main.js — 《废土中的正义》OpenGame + Three.js 轻魂大世界主组合编排器。

import { StructuredLogger } from '../vendor/FTCommonTools/structured-logger/StructuredLogger.js';
import { createViewportListener } from '../vendor/FTCommonTools/responsive-viewport/ViewportListener.js';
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
const hudController = new ApocalypseHudController(simulation, audioController);

// 视口自适应监听（支持横竖屏与高 DPI 限制）
createViewportListener({
  element: rootElement,
  designWidth: 1280,
  designHeight: 720,
  mode: 'fill',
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

// 轻量输入采集与边缘按键缓冲
const heldKeyCodes = new Set();
const edgePressQueue = {
  rollPressed: false,
  lightAttackPressed: false,
  heavyAttackPressed: false,
  interactPressed: false,
  toggleMechPressed: false,
  toggleLockPressed: false,
};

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

  if (!heldKeyCodes.has(code)) {
    if (code === 'Space') edgePressQueue.rollPressed = true;
    if (code === 'KeyJ') edgePressQueue.lightAttackPressed = true;
    if (code === 'KeyK') edgePressQueue.heavyAttackPressed = true;
    if (code === 'KeyE') edgePressQueue.interactPressed = true;
    if (code === 'KeyM') edgePressQueue.toggleMechPressed = true;
    if (code === 'KeyQ') edgePressQueue.toggleLockPressed = true;
  }
  heldKeyCodes.add(code);
});

window.addEventListener('keyup', (event) => {
  heldKeyCodes.delete(event.code);
});

// 鼠标攻击与右键拖拽旋转视角
let isOrbitDragging = false;
let previousPointerX = 0;
let previousPointerY = 0;

canvasElement.addEventListener('contextmenu', (event) => event.preventDefault());
canvasElement.addEventListener('pointerdown', (event) => {
  audioController.unlock();
  if (event.button === 0) {
    edgePressQueue.lightAttackPressed = true;
  } else if (event.button === 2) {
    isOrbitDragging = true;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
  }
});

window.addEventListener('pointermove', (event) => {
  if (!isOrbitDragging) {
    return;
  }
  const deltaX = event.clientX - previousPointerX;
  const deltaY = event.clientY - previousPointerY;
  previousPointerX = event.clientX;
  previousPointerY = event.clientY;
  sceneRenderer.adjustCameraOrbit(deltaX * 0.006, deltaY * 0.004);
});

window.addEventListener('pointerup', () => {
  isOrbitDragging = false;
});

function readDirectionalWorldInput() {
  const localRight =
    (heldKeyCodes.has('KeyD') || heldKeyCodes.has('ArrowRight') ? 1 : 0) -
    (heldKeyCodes.has('KeyA') || heldKeyCodes.has('ArrowLeft') ? 1 : 0);
  const localForward =
    (heldKeyCodes.has('KeyW') || heldKeyCodes.has('ArrowUp') ? 1 : 0) -
    (heldKeyCodes.has('KeyS') || heldKeyCodes.has('ArrowDown') ? 1 : 0);

  if (localRight === 0 && localForward === 0) {
    return { moveWorldX: 0, moveWorldZ: 0 };
  }

  const cameraYaw = sceneRenderer.getCameraOrbitYawRadians();
  const forwardX = Math.sin(cameraYaw);
  const forwardZ = Math.cos(cameraYaw);
  const rightX = -Math.cos(cameraYaw);
  const rightZ = Math.sin(cameraYaw);

  return {
    moveWorldX: forwardX * localForward + rightX * localRight,
    moveWorldZ: forwardZ * localForward + rightZ * localRight,
  };
}

let lastFrameMilliseconds = performance.now();

function animationLoop(nowMilliseconds) {
  const deltaSeconds = Math.min(0.05, Math.max(0.001, (nowMilliseconds - lastFrameMilliseconds) / 1000));
  lastFrameMilliseconds = nowMilliseconds;

  const directional = readDirectionalWorldInput();
  const frameInput = {
    moveWorldX: directional.moveWorldX,
    moveWorldZ: directional.moveWorldZ,
    rollPressed: edgePressQueue.rollPressed,
    lightAttackPressed: edgePressQueue.lightAttackPressed,
    heavyAttackPressed: edgePressQueue.heavyAttackPressed,
    interactPressed: edgePressQueue.interactPressed,
    toggleMechPressed: edgePressQueue.toggleMechPressed,
    toggleLockPressed: edgePressQueue.toggleLockPressed,
  };

  edgePressQueue.rollPressed = false;
  edgePressQueue.lightAttackPressed = false;
  edgePressQueue.heavyAttackPressed = false;
  edgePressQueue.interactPressed = false;
  edgePressQueue.toggleMechPressed = false;
  edgePressQueue.toggleLockPressed = false;

  simulation.step(deltaSeconds, frameInput);
  sceneRenderer.updateAndRender(deltaSeconds);
  hudController.update(deltaSeconds, sceneRenderer.getRenderMetrics());

  requestAnimationFrame(animationLoop);
}

logger.info('game_booted', {
  version: '0.1.0.0',
  region: simulation.getCurrentRegionTitle(),
  loadedChunks: simulation.worldStreaming.getSnapshot().loadedChunkKeys.length,
});

// 暴露只读与受控测试探针，供浏览器无头验收与自动化截图复用
window.__FEITU_DEBUG__ = {
  simulation,
  sceneRenderer,
  audioController,
  logger,
  getStateSummary() {
    return {
      regionTitle: simulation.getCurrentRegionTitle(),
      logicalPosition: simulation.getPlayerLogicalPosition(),
      playerHealth: simulation.player.health,
      playerEnergy: simulation.player.energy,
      alloyBalance: simulation.player.highEntropyAlloyBalance,
      isPilotingMech: simulation.player.isPilotingMech,
      activeEnemyCount: simulation.activeEnemies.size,
      bossStatus: simulation.getActiveBossStatus(),
      deathModalOpen: simulation.getDeathDecisionState().isOpen,
      streaming: simulation.worldStreaming.getSnapshot(),
      renderMetrics: sceneRenderer.getRenderMetrics(),
      audioPlayedCount: audioController.totalPlayedCount,
      lastAudioCue: audioController.lastPlayedCue,
    };
  },
};

requestAnimationFrame(animationLoop);
