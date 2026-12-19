// SteelboneV3GreyboxSandboxApp.js — 决策 #93 Step 2（SketchUp 式 1m 棋盘格 3D 白模可漫游沙盒主入口，<= 420L）。
// 复用真实主角模型、真实 SoulsCameraRig 越肩相机、2048 清晰阴影、真实室内穿行碰撞与 [F1] FTEditor 单栋点选；
// 支持 [1~6] L3 机位 / [0] 回第三人称 / [H] 纯净无 HUD 截屏 / [G] 上下层 1:1 透视对比 / [E] 梯井与大门交互。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createPhysicsWorld } from '@ft/engine/physics/PhysicsWorld.js';
import { createAabbShape } from '@ft/common/physics-core/CollisionShapes.js';
import { createSoulsCameraRig } from '@ft/engine/world/camera/SoulsCameraRig.js';
import { createTimeManager } from '@ft/engine/core/TimeManager.js';
import {
  GREYBOX_V3_BUILDINGS, GREYBOX_V3_CAMERA_PRESETS, GREYBOX_V3_VERTICAL_ALIGNMENTS,
  buildRotatedBuildingCameraColliders, createGreyboxV3BuildingColliders, findNearestGreyboxV3Interaction,
  isGreyboxV3PointBlocked, isInsideAnyGreyboxBuilding, planToWorldZ, worldToPlanZ,
} from './SteelboneV3GreyboxSpec.js';
import {
  GREYBOX_V32_LOOT_NODES, findNearestV32ExtraInteraction, isBlockedByV32CombatCover, sampleGreyboxV32WalkableY,
} from './GreyboxV3VerticalAndCoverSpec.js';
import { createSemanticsLegendAndToastUi } from './GreyboxV3LevelSemantics.js';
import { exportGreyboxV3ModuleAnchors, validateGreyboxV3Anchors } from './GreyboxV3AnchorExport.js';
import {
  buildGreyboxLiveStatsSnapshot, createHeroScaleMannequin, createSandboxHudOverlay, tryMountLinChuanHeroIntoSandbox,
} from './GreyboxV3CheckerMaterialFactory.js';
import { buildSteelboneV3GreyboxWorld } from './SteelboneV3GreyboxBuilder.js';

export async function mountSteelboneV3GreyboxSandbox({ canvasElement, rootElement, onInternalReady } = {}) {
  // 彻底隐藏主游戏全部 DOM HUD（零残留健康条/罗盘/十字槽，严守 SketchUp 沙盒纯净视口）
  if (rootElement) {
    for (const child of Array.from(rootElement.children)) {
      if (child !== canvasElement) child.style.display = 'none';
    }
    rootElement.dataset.greyboxV3 = 'true';
  }

  const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const abvBg = new THREE.Color(0xc9d7e4);
  const undBg = new THREE.Color(0x10161e);
  scene.background = abvBg.clone();
  scene.fog = new THREE.Fog(0xc9d7e4, 95, 250);

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.15, 360);
  const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0x877b6a, 0.85);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff4de, 1.95);
  sunLight.position.set(118, 92, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 260;
  sunLight.shadow.bias = -0.0003; sunLight.shadow.normalBias = 0.02;
  const setShadowBound = (b) => { Object.assign(sunLight.shadow.camera, { left: -b, right: b, top: b, bottom: -b }); sunLight.shadow.camera.updateProjectionMatrix(); };
  setShadowBound(36);
  scene.add(sunLight, sunLight.target);

  const world = buildSteelboneV3GreyboxWorld(THREE, { anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  scene.add(world.rootGroup);

  const physicsWorld = createPhysicsWorld();
  let colIdx = 0;
  const registerBox = (box, tag) => {
    colIdx += 1;
    physicsWorld.addStaticCollider({ id: `gb3_${tag}_${colIdx}`, shape: createAabbShape([box.minX, box.minY, box.minZ], [box.maxX, box.maxY, box.maxZ]) });
  };
  for (const b of world.cameraWallBoxes) registerBox(b, 'abv');
  for (const b of world.underCameraBoxes) registerBox(b, 'und');
  for (const b of buildRotatedBuildingCameraColliders()) registerBox(b, `wall_${b.buildingId}`);
  for (const b of GREYBOX_V3_BUILDINGS) {
    const wz = planToWorldZ(b.z);
    registerBox({ minX: b.x - b.w * 0.44, maxX: b.x + b.w * 0.44, minY: b.baseY + b.h + 0.08, maxY: b.baseY + b.h + 0.35, minZ: wz - b.d * 0.44, maxZ: wz + b.d * 0.44 }, `roof_${b.id}`);
  }

  const state = {
    layer: 'aboveground', xray: false, semanticsVisible: false, cleanCapture: false,
    cameraMode: 'play', activePresetId: null, eastGateOpen: false, u5DoorOpen: false,
    collectedLootIds: new Set(), totalAlloy: 0,
    player: { x: 112.0, y: 0.0, z: 53.0, yaw: Math.PI * 0.5 },
    orbitYaw: -Math.PI * 0.5, orbitPitch: 0.24,
    freeCamPos: new THREE.Vector3(), freeCamLook: new THREE.Vector3(),
  };

  const soulsCameraRig = createSoulsCameraRig({
    physicsWorld, near: 0.15, far: 360, aspect: window.innerWidth / Math.max(1, window.innerHeight),
    groundHeightSampler: (wx, wz, refY) => sampleGreyboxV32WalkableY(wx, worldToPlanZ(wz), state.layer, refY),
    minGroundClearanceMeters: 0.32, enableAutoFollowYaw: false, enableAutoRecenter: false,
    cameraOptions: { distance: 4.8, minDistance: 2.0, maxDistance: 12.0, pivotHeight: 1.32, initialYawRadians: state.orbitYaw, initialPitchRadians: state.orbitPitch },
  });

  // 主角容器（优先尝试零拷贝林川 V2.1，缺商资或 --no-commercial 自动无 404 回退 1.72m SketchUp 人偶）
  const mannequin = createHeroScaleMannequin(THREE);
  const playerRoot = new THREE.Group();
  playerRoot.name = 'Player_LinChuan_GreyboxV3';
  playerRoot.add(mannequin.root);
  playerRoot.position.set(state.player.x, state.player.y, planToWorldZ(state.player.z));
  scene.add(playerRoot);

  tryMountLinChuanHeroIntoSandbox({ GLTFLoader, playerRoot, mannequinRoot: mannequin.root });

  const buildingColliders = createGreyboxV3BuildingColliders();
  const isPointBlocked = (nx, nz) => isGreyboxV3PointBlocked(nx, nz, state, buildingColliders) || (state.layer === 'aboveground' && isBlockedByV32CombatCover(nx, nz, state.player.y));

  let postLayerHook = null;
  let postSunHook = null;
  const applyLayerStyle = () => {
    world.setLayerMode(state.layer, state.xray);
    const isUnder = state.layer === 'underground' && !state.xray;
    scene.background = (isUnder ? undBg : abvBg).clone();
    scene.fog.color.copy(scene.background);
    scene.fog.near = isUnder ? 26 : 110;
    scene.fog.far = isUnder ? 95 : 280;
    sunLight.intensity = isUnder ? 0.12 : 1.95;
    hemiLight.intensity = isUnder ? 0.42 : 0.85;
    postLayerHook?.(state.layer, state.xray);
  };
  applyLayerStyle();

  const hud = createSandboxHudOverlay(document);
  const semUi = createSemanticsLegendAndToastUi(document, hud.wrap);
  const setSemanticsVisible = (visible) => {
    state.semanticsVisible = Boolean(visible);
    world.setSemanticsVisible(state.semanticsVisible);
    world.setLabelsVisible(!state.cleanCapture && !state.semanticsVisible && state.cameraMode !== 'preset');
    semUi.setLegendVisible(state.semanticsVisible && !state.cleanCapture);
  };
  const ftTime = createTimeManager({ timeScale: 1.0, maxDeltaSeconds: 0.05 });
  let devToolsHandle = null;
  let devToolsLoading = false;
  let editorPaused = false;
  let currentCamDist = 4.8;

  const syncSandboxHudForEditor = () => {
    if (state.cleanCapture) return;
    if (!devToolsHandle) Object.assign(hud.topLeft.style, { display: 'block', top: '12px', bottom: 'auto' });
    else if (editorPaused) hud.topLeft.style.display = 'none';
    else Object.assign(hud.topLeft.style, { display: 'block', top: 'auto', bottom: '12px' });
  };

  // GB-02 & GB-05：默认完全隐藏 FTEditor/Stats；按 [F1]/[F2] 或 ?ftEditor=1 懒挂载并透传完整 threeScene/threeCamera/enableUnityWorkspace
  const ensureDevEditorMounted = () => {
    if (window.__FT_RELEASE_BUNDLE__ || devToolsHandle || devToolsLoading) return Promise.resolve(devToolsHandle);
    devToolsLoading = true;
    return import('../../editor/GreyboxV3EditorBridge.ft-editor.dev.js')
      .then(({ mountGreyboxV3DevEditor }) => {
        devToolsHandle = mountGreyboxV3DevEditor({
          THREE, scene, camera, renderer, physicsWorld, timeManager: ftTime,
          cameraRig: soulsCameraRig, sunLight, ambientLight: hemiLight,
          onPauseChange: (paused) => { editorPaused = Boolean(paused); syncSandboxHudForEditor(); },
        });
        syncSandboxHudForEditor();
        return devToolsHandle;
      })
      .catch(() => null);
  };
  if (new URLSearchParams(window.location?.search || '').get('ftEditor') === '1') {
    ensureDevEditorMounted();
  }

  const heldKeys = new Set();
  let dragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;

  const setCleanCaptureMode = (enabled) => {
    state.cleanCapture = Boolean(enabled);
    hud.wrap.style.display = state.cleanCapture ? 'none' : 'block';
    semUi.setLegendVisible(state.semanticsVisible && !state.cleanCapture);
    world.setLabelsVisible(!state.cleanCapture);
    for (const child of Array.from(document.body.children)) {
      if (child === rootElement || child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'LINK') continue;
      child.style.display = state.cleanCapture ? 'none' : (child === hud.wrap ? 'block' : '');
    }
    playerRoot.visible = !(state.cleanCapture && state.cameraMode === 'preset');
  };

  const setPresetCamera = (indexOrId) => {
    const preset = typeof indexOrId === 'number'
      ? GREYBOX_V3_CAMERA_PRESETS[indexOrId]
      : GREYBOX_V3_CAMERA_PRESETS.find((p) => p.id === indexOrId);
    if (!preset) return null;
    state.cameraMode = 'preset';
    state.activePresetId = preset.id;
    state.layer = preset.layer;
    state.xray = false;
    applyLayerStyle();
    camera.fov = preset.fov;
    camera.updateProjectionMatrix();
    const camWz = planToWorldZ(preset.pos[2]);
    const lookWz = planToWorldZ(preset.lookAt[2]);
    camera.position.set(preset.pos[0], preset.pos[1], camWz);
    camera.lookAt(preset.lookAt[0], preset.lookAt[1], lookWz);
    camera.updateMatrixWorld(true);
    setShadowBound(preset.id === 'GB_00' ? 86 : 48);
    sunLight.target.position.set(preset.lookAt[0], 0, lookWz);
    sunLight.position.set(preset.lookAt[0] + 46, 94, lookWz + 36);
    postSunHook?.(preset.lookAt[0], 0, lookWz, true);
    world.setLabelsVisible(false);
    playerRoot.visible = false;
    return preset;
  };

  const findActiveInteraction = () => {
    const p = state.player;
    const baseHit = findNearestGreyboxV3Interaction(p.x, p.y, p.z, state.layer, state);
    const extraHit = findNearestV32ExtraInteraction(p.x, p.y, p.z, state.layer, state);
    if (!baseHit) return extraHit;
    if (!extraHit) return baseHit;
    return extraHit.dist < baseHit.dist ? extraHit : baseHit;
  };

  const triggerInteract = () => {
    const p = state.player;
    const hit = findActiveInteraction();
    if (!hit) return null;
    if (hit.lootNode) {
      state.collectedLootIds.add(hit.lootNode.id);
      state.totalAlloy += hit.lootNode.rewardAlloy;
      world.markLootCollected(hit.lootNode.id);
      semUi.showToast(`已拾取 ${hit.lootNode.name} (+${hit.lootNode.rewardAlloy}高熵合金) · 探索 ${state.collectedLootIds.size}/${GREYBOX_V32_LOOT_NODES.length}`);
    } else if (hit.id === 'climb_b01_roof_up') {
      p.x = 58.0; p.z = 72.2; p.y = 6.15;
    } else if (hit.id === 'climb_b01_roof_down') {
      p.x = 65.8; p.z = 73.2; p.y = 1.6;
    } else if (hit.id === 'climb_north_cliff_up') {
      p.x = 63.0; p.z = 91.2; p.y = 5.6;
    } else if (hit.id === 'b05_climb_up') {
      p.x = 109.2; p.z = 62.0; p.y = 5.0;
    } else if (hit.id === 'b05_climb_down') {
      p.x = 105.4; p.z = 60.0; p.y = 0.8;
    } else if (hit.id === 'toggle_east_gate') {
      state.eastGateOpen = !state.eastGateOpen;
      world.setEastGateOpen(state.eastGateOpen);
    } else if (hit.id === 'toggle_u4_u5_door') {
      state.u5DoorOpen = !state.u5DoorOpen;
      world.setU5DoorOpen(state.u5DoorOpen);
    } else if (hit.id.startsWith('enter_') && hit.alignment) {
      state.layer = 'underground';
      p.x = hit.alignment.x; p.z = hit.alignment.z; p.y = hit.alignment.underY;
      applyLayerStyle();
    } else if (hit.id.startsWith('exit_') && hit.alignment) {
      state.layer = 'aboveground';
      p.x = hit.alignment.x; p.z = hit.alignment.z; p.y = hit.alignment.aboveY;
      if (hit.alignment.code === '③') { state.orbitYaw = -Math.PI * 0.5; p.yaw = Math.PI * 0.5; }
      applyLayerStyle();
    }
    return hit;
  };

  window.addEventListener('keydown', (e) => {
    heldKeys.add(e.code);
    if (e.code === 'F1' || e.code === 'F2') { e.preventDefault(); ensureDevEditorMounted(); }
    if (e.code === 'KeyE') triggerInteract();
    if (e.code === 'KeyH') setCleanCaptureMode(!state.cleanCapture);
    if (e.code === 'KeyG') setSemanticsVisible(!state.semanticsVisible);
    if (e.code === 'KeyX') { state.xray = !state.xray; applyLayerStyle(); }
    if (e.code === 'Digit0') { state.cameraMode = 'play'; state.activePresetId = null; setShadowBound(36); playerRoot.visible = true; }
    if (/^Digit[1-6]$/.test(e.code)) setPresetCamera(Number(e.code.slice(5)) - 1);
  });
  window.addEventListener('keyup', (e) => heldKeys.delete(e.code));
  window.addEventListener('blur', () => heldKeys.clear());
  canvasElement.addEventListener('mousedown', (e) => { dragging = true; lastMouseX = e.clientX; lastMouseY = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging || state.cameraMode !== 'play') return;
    state.orbitYaw -= (e.clientX - lastMouseX) * 0.0065;
    state.orbitPitch = Math.max(-0.35, Math.min(1.15, state.orbitPitch + (e.clientY - lastMouseY) * 0.0055));
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });
  canvasElement.addEventListener('wheel', (e) => {
    if (state.cameraMode === 'play') soulsCameraRig.zoomByDelta(Math.sign(e.deltaY) * 0.65);
  }, { passive: true });
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
  });

  let animTime = 0;
  const stepAndRender = (dt = 1 / 60) => {
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    animTime += clampedDt;
    if (state.cameraMode === 'play' && !ftTime.isPaused()) {
      const fwd = (heldKeys.has('KeyW') ? 1 : 0) - (heldKeys.has('KeyS') ? 1 : 0);
      const strafe = (heldKeys.has('KeyD') ? 1 : 0) - (heldKeys.has('KeyA') ? 1 : 0);
      if (fwd !== 0 || strafe !== 0) {
        const speed = heldKeys.has('Space') || heldKeys.has('ShiftLeft') ? 8.8 : 5.4;
        const sinY = Math.sin(state.orbitYaw); const cosY = Math.cos(state.orbitYaw);
        const worldMx = -sinY * fwd + cosY * strafe; const worldMz = -cosY * fwd - sinY * strafe;
        const len = Math.hypot(worldMx, worldMz) || 1;
        const dx = (worldMx / len) * speed * clampedDt; const dPlanZ = (-worldMz / len) * speed * clampedDt;
        if (!isPointBlocked(state.player.x + dx, state.player.z)) state.player.x += dx;
        if (!isPointBlocked(state.player.x, state.player.z + dPlanZ)) state.player.z += dPlanZ;
        state.player.yaw = Math.atan2(worldMx, worldMz);
        mannequin.legL.rotation.x = Math.sin(animTime * 11) * 0.45;
        mannequin.legR.rotation.x = -Math.sin(animTime * 11) * 0.45;
      } else {
        mannequin.legL.rotation.x *= 0.8; mannequin.legR.rotation.x *= 0.8;
      }
      state.player.y = sampleGreyboxV32WalkableY(state.player.x, state.player.z, state.layer, state.player.y);
      const playerWz = planToWorldZ(state.player.z);
      playerRoot.position.set(state.player.x, state.player.y, playerWz);
      playerRoot.rotation.y = state.player.yaw;

      // GB-06：进入 12 栋任意室内时自动平滑收敛臂长至 <=2.4m（屋顶/高台自动放宽至 5.4m，保证 E01(+12°) 360° 零糊墙）
      const indoorBuilding = state.layer === 'aboveground' && state.player.y < 4.5 ? isInsideAnyGreyboxBuilding(state.player.x, state.player.z) : null;
      const targetDist = indoorBuilding ? 2.35 : (state.layer === 'underground' ? 3.4 : (state.player.y >= 4.5 ? 5.6 : 4.8));
      currentCamDist += (targetDist - currentCamDist) * Math.min(1, clampedDt * 10);
      soulsCameraRig.setDesiredDistance?.(currentCamDist);
      soulsCameraRig.setOrbitAngles(state.orbitYaw, state.orbitPitch, true);
      soulsCameraRig.update({ deltaSeconds: clampedDt, targetPosition: { x: state.player.x, y: state.player.y, z: playerWz } });
      soulsCameraRig.syncToThreeCamera(camera);
      sunLight.target.position.set(state.player.x, state.player.y, playerWz);
      sunLight.position.set(state.player.x + 42, state.player.y + 62, playerWz + 28);
      postSunHook?.(state.player.x, state.player.y, playerWz, false);
      world.updateLabelVisibilityByDistance?.(state.player.x, state.player.z, state.layer, state.xray, 28);
    } else if (state.cameraMode === 'free') {
      camera.position.copy(state.freeCamPos); camera.lookAt(state.freeCamLook); camera.updateMatrixWorld(true);
    }

    renderer.render(scene, camera);

    if (devToolsHandle?.statisticsOverlay?.update) {
      devToolsHandle.statisticsOverlay.update(buildGreyboxLiveStatsSnapshot(renderer, clampedDt));
    }

    if (!state.cleanCapture) {
      const prompt = findActiveInteraction();
      const dc = renderer.info.render.calls;
      hud.topLeft.innerHTML =
        `<b>钢骨村 v3.2 永劫/史东薇尔级功能白盒 (L1 v2)</b><br>` +
        `层位: <b>${state.xray ? '上下层透视' : state.layer === 'aboveground' ? '地上 136×104m' : '地下 U1~U5'}</b> · ` +
        `坐标: (${state.player.x.toFixed(1)}, ${state.player.y.toFixed(1)}, ${state.player.z.toFixed(1)}) · DC: <b>${dc}</b> · 探索: <b>${state.collectedLootIds.size}/${GREYBOX_V32_LOOT_NODES.length}</b><br>` +
        `WASD漫游 · 拖拽转镜 · [E]交互/攀爬/拾取 · [G]4类语义区 · [X]上下透视 · [1~6]机位 · [0]回游玩 · [H]隐藏HUD · [F1]编辑器`;
      hud.promptEl.style.display = prompt ? 'block' : 'none';
      if (prompt) hud.promptEl.textContent = prompt.label;
    }
  };

  let lastTs = performance.now();
  const loop = (ts) => {
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    stepAndRender(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  window.__GREYBOX_V3__ = {
    version: '0.5.2.0',
    presets: GREYBOX_V3_CAMERA_PRESETS,
    alignments: GREYBOX_V3_VERTICAL_ALIGNMENTS,
    setPresetCamera,
    setFreeCamera(pos, lookAt, fov = 54) {
      state.cameraMode = 'free'; state.activePresetId = null;
      camera.fov = fov; camera.updateProjectionMatrix();
      state.freeCamPos.set(pos[0], pos[1], planToWorldZ(pos[2]));
      state.freeCamLook.set(lookAt[0], lookAt[1], planToWorldZ(lookAt[2]));
      stepAndRender(1 / 60);
    },
    returnToPlayCamera() {
      state.cameraMode = 'play'; state.activePresetId = null;
      camera.fov = 54; camera.updateProjectionMatrix();
      setShadowBound(36); playerRoot.visible = true;
      world.setLabelsVisible(!state.cleanCapture && !state.semanticsVisible);
      stepAndRender(1 / 60);
    },
    setCleanCaptureMode,
    setSemanticsVisible(v) { setSemanticsVisible(v); stepAndRender(1 / 60); },
    exportModuleAnchors: exportGreyboxV3ModuleAnchors,
    validateModuleAnchors: validateGreyboxV3Anchors,
    setLayerMode(layer, xray = false) { state.layer = layer; state.xray = Boolean(xray); applyLayerStyle(); stepAndRender(1 / 60); },
    teleportPlayer(x, y, z, yaw = state.player.yaw, orbitYaw = state.orbitYaw, orbitPitch = state.orbitPitch) {
      Object.assign(state.player, { x, y, z, yaw });
      state.orbitYaw = orbitYaw; state.orbitPitch = orbitPitch;
      const nextLayer = y < -2.0 ? 'underground' : 'aboveground';
      if (state.layer !== nextLayer) { state.layer = nextLayer; applyLayerStyle(); }
      stepAndRender(1 / 60);
    },
    triggerInteract,
    stepAndRender,
    openDevEditor: ensureDevEditorMounted,
    getUnityEditorWorkspace: () => devToolsHandle?.unityWorkspace || null,
    renderPausedEditorFrame: () => renderer.render(scene, camera),
    getMetrics() {
      return {
        dc: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures,
        layer: state.layer, xray: state.xray, cleanCapture: state.cleanCapture,
        cameraMode: state.cameraMode, activePresetId: state.activePresetId,
        player: { ...state.player }, buildingCount: world.pickableBuildings.length,
        eastGateOpen: state.eastGateOpen, u5DoorOpen: state.u5DoorOpen,
        semanticsVisible: state.semanticsVisible, lootCollected: state.collectedLootIds.size, lootTotal: GREYBOX_V32_LOOT_NODES.length, totalAlloy: state.totalAlloy,
        hasDevTools: Boolean(devToolsHandle), currentCamDist: Number(currentCamDist.toFixed(2)),
      };
    },
  };

  onInternalReady?.({
    renderer, scene, camera, sunLight, hemiLight, world, state, hud,
    setPostLayerHook(fn) { postLayerHook = fn; },
    setPostSunHook(fn) { postSunHook = fn; },
  });
  return window.__GREYBOX_V3__;
}
