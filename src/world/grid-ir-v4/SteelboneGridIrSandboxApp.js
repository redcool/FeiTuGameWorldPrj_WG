// SteelboneGridIrSandboxApp.js — 决策 #96 战线3C（钢骨村 v3.4 单 JSON 四路编译沙盒入口：SDF 崖洞 + 防穿墙相机壳 + 林川 V2.1 + 苏禾自主同伴 AI + [N] 寻路掩体层，<= 370L）。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createPhysicsWorld } from '@ft/engine/physics/PhysicsWorld.js';
import { createAabbShape } from '@ft/common/physics-core/CollisionShapes.js';
import { createSoulsCameraRig } from '@ft/engine/world/camera/SoulsCameraRig.js';
import { SH_MODES, projectEnvironmentToDualSh } from '@ft/engine/rendering/sky/SphericalHarmonicsCore.js';
import { buildAnalyticDiurnalSampler } from '@ft/engine/rendering/sky/ShThreeBridgeAndPresets.js';
import { PMREM_PROBE_DEFAULTS, createPmremReflectionProbeBaker } from '@ft/engine/rendering/sky/PmremReflectionProbeBaker.js';
import { compileSteelboneGridIR } from './SteelboneGridIrData.js';
import { createCompanionGuideController } from './CompanionGuideController.js';
import { buildGridIrV4World } from './GridIrV4SceneBuilder.js';

function createGridIrHudDom(doc) {
  const wrap = doc.createElement('div');
  wrap.id = 'grid-ir-v4-hud';
  wrap.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:35;font-family:"Microsoft YaHei",system-ui,sans-serif;color:#f8fafc;';
  const topLeft = doc.createElement('div');
  topLeft.style.cssText = 'position:fixed;top:12px;left:12px;background:rgba(15,20,27,0.86);border:1px solid rgba(245,158,11,0.65);border-radius:8px;padding:8px 12px;font-size:12px;line-height:1.55;max-width:520px;';
  const bubble = doc.createElement('div');
  bubble.id = 'grid-ir-v4-companion-bubble';
  bubble.style.cssText = 'position:fixed;top:14px;right:14px;background:rgba(15,28,24,0.92);border:1px solid #34d399;color:#d1fae5;border-radius:10px;padding:9px 14px;font-size:13px;font-weight:600;max-width:420px;line-height:1.45;';
  const promptEl = doc.createElement('div');
  promptEl.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(15,20,27,0.92);border:1px solid #38bdf8;border-radius:8px;padding:8px 16px;font-size:13px;font-weight:700;display:none;';
  const navLegend = doc.createElement('div');
  navLegend.style.cssText = 'position:fixed;right:14px;bottom:14px;background:rgba(15,20,27,0.9);border:1px solid #38bdf8;border-radius:8px;padding:8px 12px;font-size:12px;line-height:1.6;display:none;';
  navLegend.innerHTML =
    `<div style="font-weight:700;color:#e2e8f0;">[N] 单 JSON 编译 AI 战术层（已开启）</div>` +
    `<div><span style="color:#38bdf8;">■ 青</span> NavGrid 可通行寻路格 (2.5m)</div>` +
    `<div><span style="color:#ef4444;">■ 红</span> L1 全身掩体扣减阻挡格</div>` +
    `<div><span style="color:#facc15;">● 黄</span> coverNodes 战术掩体节点</div>` +
    `<div><span style="color:#22c55e;">━ 绿</span> 苏禾实时 A* 领路航线</div>`;
  wrap.append(topLeft, bubble, promptEl, navLegend);
  doc.body.appendChild(wrap);
  return { wrap, topLeft, bubble, promptEl, navLegend };
}

export async function mountSteelboneGridIrSandbox({ canvasElement, rootElement } = {}) {
  if (rootElement) {
    for (const c of Array.from(rootElement.children)) if (c !== canvasElement) c.style.display = 'none';
    rootElement.dataset.gridIrV4 = 'true';
  }

  // 1. 零 404 检查商业素材可用性并动态加载 synty-boundaries.json
  let hasCommercial = false;
  let boundaries = null;
  try {
    const avail = await fetch('/__asset-availability.json').then((r) => (r.ok ? r.json() : null));
    hasCommercial = Boolean(avail?.hasSharedAssets && !avail?.commercialDisabled);
    if (hasCommercial) {
      const bResp = await fetch('/shared-assets/synty-boundaries.json');
      if (bResp.ok) boundaries = await bResp.json();
    }
  } catch (_err) {
    hasCommercial = false;
  }

  // 2. 单一三层稀疏 JSON 四路编译（@ft/common/scene-grid-ir）
  const { ir, validation, connectivity, compiled } = compileSteelboneGridIR(boundaries, { cameraPaddingMeters: 0.28 });

  const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const perspCam = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.15, 320);
  const orthoCam = new THREE.OrthographicCamera(-44, 44, 25, -25, 0.5, 220);
  let activeCam = perspCam;

  // 3. FTEngine SH16 GI + PMREM IBL 残阳废土氛围光影
  const hemiLight = new THREE.HemisphereLight(0x52739e, 0x3f2d1e, 0.36);
  const sunLight = new THREE.DirectionalLight(0xffaa52, 3.35);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 220;
  sunLight.shadow.bias = -0.0003; sunLight.shadow.normalBias = 0.025;
  Object.assign(sunLight.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46 });
  sunLight.shadow.camera.updateProjectionMatrix();
  scene.add(hemiLight, sunLight, sunLight.target);

  const pmremBaker = createPmremReflectionProbeBaker({ THREE, renderer, scene, resolution: PMREM_PROBE_DEFAULTS.PC_ENV_RESOLUTION, initialIblIntensity: 0.65 });
  pmremBaker.bakeDualProbes(renderer, scene);
  const shProbe = new THREE.LightProbe();
  const duskSh = projectEnvironmentToDualSh({
    sampleDirectionRgb: buildAnalyticDiurnalSampler({
      skyColor: [0.22, 0.29, 0.42], horizonColor: [0.68, 0.46, 0.28], groundColor: [0.22, 0.16, 0.11],
      sunDir: [0.7, 0.4, 0.56], sunColor: [1.15, 0.72, 0.38], sunPower: 6.0,
    }),
  });
  if (shProbe.sh?.coefficients && duskSh?.sh9) {
    for (let i = 0; i < 9; i += 1) shProbe.sh.coefficients[i].set(duskSh.sh9[i * 3], duskSh.sh9[i * 3 + 1], duskSh.sh9[i * 3 + 2]);
  }
  shProbe.intensity = 0.5;
  scene.add(shProbe);

  // 4. 构建 3D 世界（L0 地面 + 3D SDF 崖洞 + Synty 实例 + 林川/苏禾 V2.1 + [N] AI 战术层）
  const world = await buildGridIrV4World({ THREE, GLTFLoader, renderer, compiled, hasCommercial });
  scene.add(world.rootGroup);

  // 5. 直接消费编译产出的 cameraAntiClipShells 注册至 PhysicsWorld + SoulsCameraRig（严格传 {x,y,z} 对象杜绝零体积归零！）
  const physicsWorld = createPhysicsWorld();
  const antiClipShells = compiled.physicsAndCameraColliders.cameraAntiClipShells;
  for (const shell of antiClipShells) {
    physicsWorld.addStaticCollider({
      id: shell.id,
      shape: createAabbShape(
        { x: shell.min[0], y: shell.min[1], z: shell.min[2] },
        { x: shell.max[0], y: shell.max[1], z: shell.max[2] }
      ),
    });
  }

  const state = {
    layerId: 'aboveground_plaza',
    aiDebugVisible: false,
    cameraMode: 'play', // 'play' | 'free' | 'ortho_slice'
    cleanCapture: false,
    lootCollected: 0,
    collectedIds: new Set(),
    player: { x: 25.0, y: 0.0, z: 0.0, yaw: -Math.PI * 0.5 },
    orbitYaw: -Math.PI * 0.5,
    orbitPitch: 0.22,
    freePos: new THREE.Vector3(),
    freeLook: new THREE.Vector3(),
  };

  const sampleGroundY = (wx, wz) => {
    if (state.layerId === 'underground_rat_cave') return -7.5;
    if (state.layerId === 'aboveground_b01_roof') return 3.6;
    return 0.0;
  };

  const soulsCameraRig = createSoulsCameraRig({
    physicsWorld, near: 0.15, far: 320, aspect: window.innerWidth / Math.max(1, window.innerHeight),
    groundHeightSampler: (wx, wz) => sampleGroundY(wx, wz),
    minGroundClearanceMeters: 0.34, enableAutoFollowYaw: false, enableAutoRecenter: false,
    springArmOptions: { minArmLengthMeters: 0.25, wallMarginMeters: 0.02 },
    cameraOptions: { distance: 4.6, minDistance: 0.35, maxDistance: 11.0, pivotHeight: 1.38, initialYawRadians: state.orbitYaw, initialPitchRadians: state.orbitPitch },
  });

  // 6. 苏禾自主同伴 AI 控制器（直接运行在编译出的 NavGrid A* 与 coverNodes 上）
  const companion = createCompanionGuideController({ compiled, startPos: [21.5, 0, 0] });
  const hud = createGridIrHudDom(document);

  const applyLayerAtmosphere = () => {
    world.setLayerMode(state.layerId);
    const isCave = state.layerId === 'underground_rat_cave';
    if (isCave) {
      scene.background = new THREE.Color(0x0a131a);
      scene.fog = new THREE.FogExp2(0x0a131a, 0.022);
      sunLight.intensity = 0.06; hemiLight.intensity = 0.32; shProbe.visible = false;
      if ('environmentIntensity' in scene) scene.environmentIntensity = 0.25;
    } else {
      scene.background = new THREE.Color(0xcf9b6e);
      scene.fog = new THREE.FogExp2(0xc48b60, 0.0046);
      sunLight.intensity = 3.35; hemiLight.intensity = 0.36; shProbe.visible = true;
      if ('environmentIntensity' in scene) scene.environmentIntensity = 0.62;
    }
  };
  applyLayerAtmosphere();

  const isBlockedBySolid = (nx, nz) => {
    if (Math.abs(nx) > 35 || Math.abs(nz) > 25) return true;
    const r = 0.38;
    const py = state.player.y;
    for (const c of compiled.physicsAndCameraColliders.solidColliders) {
      if (c.layerId !== state.layerId) continue;
      if (py + 1.6 < c.min[1] || py > c.max[1] - 0.15) continue;
      if (nx + r > c.min[0] && nx - r < c.max[0] && nz + r > c.min[2] && nz - r < c.max[2]) return true;
    }
    return false;
  };

  const findNearestInteract = () => {
    const p = state.player;
    if (state.layerId === 'aboveground_plaza') {
      if (Math.hypot(p.x - 0.8, p.z - (-15.0)) <= 2.8) return { id: 'climb_b01_roof', label: '[E] 沿货箱阶梯登上 B01 屋顶高台 (+3.6m)' };
      if (Math.hypot(p.x - (-7.5), p.z - (-17.5)) <= 3.0) return { id: 'enter_sdf_cave', label: '[E] 经 B01 铁栅梯井进入 SDF 有机双室鼠巢溶洞 (-7.5m)' };
    } else if (state.layerId === 'aboveground_b01_roof') {
      if (Math.hypot(p.x - (-2.5), p.z - (-15.0)) <= 3.0) return { id: 'down_b01_roof', label: '[E] 沿货箱阶梯返回 B01 东侧地面' };
    } else if (state.layerId === 'underground_rat_cave') {
      if (Math.hypot(p.x - (-7.5), p.z - (-17.5)) <= 3.2) return { id: 'exit_sdf_cave', label: '[E] 沿梯井返回地上钢骨村' };
      if (Math.hypot(p.x - 22.5, p.z - (-15.0)) <= 3.2) return { id: 'exit_cave_shortcut', label: '[E] 经单向捷径返回东门北侧' };
    }
    for (const lt of compiled.gameplayTriggers.lootPoints) {
      if (lt.layerId !== state.layerId || state.collectedIds.has(lt.id)) continue;
      if (Math.hypot(p.x - lt.position[0], p.z - lt.position[2]) <= 2.5) {
        return { id: `loot_${lt.id}`, lootId: lt.id, label: `[E] 拾取 L2 精摆物资 (${lt.id})` };
      }
    }
    return null;
  };

  const triggerInteract = () => {
    const hit = findNearestInteract();
    if (!hit) return null;
    if (hit.id === 'climb_b01_roof') { state.layerId = 'aboveground_b01_roof'; Object.assign(state.player, { x: -5.0, y: 3.6, z: -15.0 }); }
    else if (hit.id === 'down_b01_roof') { state.layerId = 'aboveground_plaza'; Object.assign(state.player, { x: 1.0, y: 0.0, z: -15.0 }); }
    else if (hit.id === 'enter_sdf_cave') { state.layerId = 'underground_rat_cave'; Object.assign(state.player, { x: -7.5, y: -7.5, z: -15.5 }); }
    else if (hit.id === 'exit_sdf_cave') { state.layerId = 'aboveground_plaza'; Object.assign(state.player, { x: -7.5, y: 0.0, z: -15.5 }); }
    else if (hit.id === 'exit_cave_shortcut') { state.layerId = 'aboveground_plaza'; Object.assign(state.player, { x: 22.5, y: 0.0, z: -12.5 }); }
    else if (hit.lootId) { state.collectedIds.add(hit.lootId); state.lootCollected += 1; }
    applyLayerAtmosphere();
    return hit;
  };

  const setAiDebugVisible = (v) => {
    state.aiDebugVisible = Boolean(v);
    world.setAiDebugVisible(state.aiDebugVisible);
    hud.navLegend.style.display = state.aiDebugVisible && !state.cleanCapture ? 'block' : 'none';
  };

  const heldKeys = new Set();
  let dragging = false; let lastX = 0; let lastY = 0;
  window.addEventListener('keydown', (e) => {
    heldKeys.add(e.code);
    if (e.code === 'KeyN') setAiDebugVisible(!state.aiDebugVisible);
    if (e.code === 'KeyE') triggerInteract();
    if (e.code === 'KeyH') { state.cleanCapture = !state.cleanCapture; hud.wrap.style.display = state.cleanCapture ? 'none' : 'block'; }
    if (e.code === 'Digit0') { state.cameraMode = 'play'; activeCam = perspCam; }
  });
  window.addEventListener('keyup', (e) => heldKeys.delete(e.code));
  window.addEventListener('blur', () => heldKeys.clear());
  canvasElement.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging || state.cameraMode !== 'play') return;
    state.orbitYaw -= (e.clientX - lastX) * 0.006;
    state.orbitPitch = Math.max(-0.3, Math.min(1.1, state.orbitPitch + (e.clientY - lastY) * 0.005));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    perspCam.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    perspCam.updateProjectionMatrix();
  });

  const stepAndRender = (dt = 1 / 60) => {
    const cdt = Math.min(0.05, Math.max(0.001, dt));
    const fwd = (heldKeys.has('KeyW') ? 1 : 0) - (heldKeys.has('KeyS') ? 1 : 0);
    const str = (heldKeys.has('KeyD') ? 1 : 0) - (heldKeys.has('KeyA') ? 1 : 0);
    if (state.cameraMode === 'play' && (fwd !== 0 || str !== 0)) {
      const spd = 5.6;
      const mx = -Math.sin(state.orbitYaw) * fwd + Math.cos(state.orbitYaw) * str;
      const mz = -Math.cos(state.orbitYaw) * fwd - Math.sin(state.orbitYaw) * str;
      const len = Math.hypot(mx, mz) || 1;
      const dx = (mx / len) * spd * cdt; const dz = (mz / len) * spd * cdt;
      if (!isBlockedBySolid(state.player.x + dx, state.player.z)) state.player.x += dx;
      if (!isBlockedBySolid(state.player.x, state.player.z + dz)) state.player.z += dz;
      state.player.yaw = Math.atan2(mx, mz);
    }
    state.player.y = sampleGroundY(state.player.x, state.player.z);
    world.heroRoot.position.set(state.player.x, state.player.y, state.player.z);
    world.heroRoot.rotation.y = state.player.yaw;

    // 推进苏禾自主同伴 AI 并同步实体位姿、蹲伏体态、实时 A* 路径线与废土气泡
    const suhe = companion.update({ dt: cdt, playerPos: state.player, playerLayer: state.layerId });
    world.suheRoot.position.set(suhe.position.x, suhe.position.y, suhe.position.z);
    world.suheRoot.rotation.y = suhe.yaw;
    world.suheRoot.scale.set(1, 1 - suhe.crouchFactor * 0.24, 1);
    world.updateCompanionPathLine(suhe.activePathWorld);

    if (state.cameraMode === 'play') {
      activeCam = perspCam;
      soulsCameraRig.setOrbitAngles(state.orbitYaw, state.orbitPitch, true);
      const camSnap = soulsCameraRig.update({ deltaSeconds: cdt, targetPosition: state.player });
      // 极近墙夹角（<0.65m）按魂系惯例淡隐主角自身网格，杜绝镜头贴进衣领造成近景糊屏
      world.heroRoot.visible = camSnap.currentDistance >= 0.65 && camSnap.playerFadeOpacity > 0.25;
      soulsCameraRig.syncToThreeCamera(perspCam);
      sunLight.target.position.set(state.player.x, state.player.y, state.player.z);
      sunLight.position.set(state.player.x + 56, state.player.y + 32, state.player.z + 36);
    } else if (state.cameraMode === 'free') {
      world.heroRoot.visible = true;
      activeCam = perspCam;
      perspCam.position.copy(state.freePos);
      perspCam.lookAt(state.freeLook);
      perspCam.updateMatrixWorld(true);
    }

    renderer.render(scene, activeCam);

    if (!state.cleanCapture) {
      const prompt = findNearestInteract();
      const dc = renderer.info.render.calls;
      hud.topLeft.innerHTML =
        `<b>钢骨村 v3.4 · FTSceneGridIR v1.0 单 JSON 四路编译首秀</b><br>` +
        `层位: <b>${state.layerId}</b> · 坐标: (${state.player.x.toFixed(1)}, ${state.player.y.toFixed(1)}, ${state.player.z.toFixed(1)}) · DC: <b>${dc}</b> · 防穿墙壳: <b>${antiClipShells.length}</b><br>` +
        `WASD漫游 · 拖拽转镜 · [E]攀爬/进洞/拾取 · [N]AI寻路掩体层 · [H]隐藏HUD`;
      hud.bubble.textContent = `[${suhe.state}] ${suhe.bubbleText}`;
      hud.promptEl.style.display = prompt ? 'block' : 'none';
      if (prompt) hud.promptEl.textContent = prompt.label;
    }
  };

  let lastTs = performance.now();
  const raf = (ts) => { stepAndRender((ts - lastTs) / 1000); lastTs = ts; requestAnimationFrame(raf); };
  requestAnimationFrame(raf);

  // 贴近 B01 厚外墙 360° 防穿墙自检探针（严验 PhysicsWorld 真实非零体积命中 + 相机点/主角→相机线段永不穿透东墙！）
  const testB01Wall360AntiClip = () => {
    state.layerId = 'aboveground_plaza'; state.cameraMode = 'play';
    applyLayerAtmosphere();
    Object.assign(state.player, { x: -0.15, y: 0.0, z: -18.5, yaw: -Math.PI * 0.5 });
    const pivot = { x: -0.15, y: 1.38, z: -18.5 };
    const b01EastShell = antiClipShells.find((s) => s.sourceId === 'b01_wall_east');
    const wallRayHit = physicsWorld.raycast(pivot, { x: -1, y: 0, z: 0 }, 3.0);
    let clipCount = 0; const samples = [];
    for (let deg = 0; deg < 360; deg += 30) {
      state.orbitYaw = (deg * Math.PI) / 180; state.orbitPitch = 0.2;
      stepAndRender(1 / 60);
      const cp = perspCam.position;
      const dx = cp.x - pivot.x; const dy = cp.y - pivot.y; const dz = cp.z - pivot.z;
      const segLen = Math.hypot(dx, dy, dz);
      const segHit = segLen > 0.08 ? physicsWorld.raycast(pivot, { x: dx / segLen, y: dy / segLen, z: dz / segLen }, segLen - 0.04) : null;
      const crossedWall = Boolean(b01EastShell && cp.x < b01EastShell.max[0] - 0.02);
      const segmentBlocked = Boolean(segHit && segHit.id === b01EastShell?.id);
      if (crossedWall || segmentBlocked || !wallRayHit || wallRayHit.id !== b01EastShell?.id) clipCount += 1;
      samples.push({ deg, cam: [Number(cp.x.toFixed(2)), Number(cp.y.toFixed(2)), Number(cp.z.toFixed(2))], crossedWall, segmentBlocked });
    }
    return { clipCount, testedAngles: samples.length, wallRayHitId: wallRayHit?.id || null, b01EastShell, samples };
  };

  window.__GRID_IR_V4__ = {
    version: '0.5.2.0',
    sceneId: ir.sceneId,
    validation, connectivity, compiled,
    exportTopDownSliceJson: () => compiled.renderManifest.topDownSliceMeta,
    getCompanionState: () => companion.getSnapshot(),
    setAiDebugVisible(v) { setAiDebugVisible(v); stepAndRender(1 / 60); },
    setCleanCaptureMode(v) { state.cleanCapture = Boolean(v); hud.wrap.style.display = state.cleanCapture ? 'none' : 'block'; },
    teleportPlayer(x, y, z, yaw = state.player.yaw, oy = state.orbitYaw, op = state.orbitPitch, layerId = state.layerId) {
      state.layerId = layerId; state.cameraMode = 'play';
      Object.assign(state.player, { x, y, z, yaw });
      state.orbitYaw = oy; state.orbitPitch = op;
      applyLayerAtmosphere();
      soulsCameraRig.setOrbitAngles(state.orbitYaw, state.orbitPitch, true);
      for (let i = 0; i < 16; i += 1) soulsCameraRig.update({ deltaSeconds: 0.05, targetPosition: state.player });
      stepAndRender(1 / 60);
    },
    setFreeCamera(pos, look, layerId = state.layerId) {
      state.layerId = layerId; state.cameraMode = 'free';
      state.freePos.set(pos[0], pos[1], pos[2]); state.freeLook.set(look[0], look[1], look[2]);
      applyLayerAtmosphere(); stepAndRender(1 / 60);
    },
    setOrthoTopDownSliceView(layerId = 'aboveground_plaza') {
      state.layerId = layerId; state.cameraMode = 'ortho_slice';
      world.heroRoot.visible = true;
      applyLayerAtmosphere();
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const halfH = 31;
      Object.assign(orthoCam, { left: -halfH * aspect, right: halfH * aspect, top: halfH, bottom: -halfH });
      orthoCam.updateProjectionMatrix();
      orthoCam.position.set(0, layerId === 'underground_rat_cave' ? 12 : 70, 0);
      orthoCam.up.set(0, 0, -1);
      orthoCam.lookAt(0, layerId === 'underground_rat_cave' ? -7.5 : 0, 0);
      orthoCam.updateMatrixWorld(true);
      activeCam = orthoCam;
      sunLight.target.position.set(0, 0, 0);
      sunLight.position.set(42, 68, 32);
      stepAndRender(1 / 60);
    },
    stepCompanion(seconds = 1.0) {
      const steps = Math.max(1, Math.round(seconds / 0.05));
      for (let i = 0; i < steps - 1; i += 1) {
        companion.update({ dt: 0.05, playerPos: state.player, playerLayer: state.layerId });
      }
      stepAndRender(0.05);
      return companion.getSnapshot();
    },
    physicsWorld,
    triggerInteract,
    testB01Wall360AntiClip,
    getMetrics: () => ({
      dc: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures,
      vramEstMb: Number((renderer.info.memory.textures * 1.45 + renderer.info.memory.geometries * 0.28).toFixed(2)),
      layerId: state.layerId, aiDebugVisible: state.aiDebugVisible,
      heroV21Loaded: world.heroV21Loaded, suheV21Loaded: world.suheV21Loaded,
      commercialLoadedCount: world.commercialLoadedCount, uniqueGlbCount: world.uniqueGlbCount,
      antiClipShellCount: antiClipShells.length, sdfMeshes: world.sdfMeshSummaries,
      shMode: SH_MODES.SH16_RADIANCE, companion: companion.getSnapshot(),
    }),
  };

  return window.__GRID_IR_V4__;
}
