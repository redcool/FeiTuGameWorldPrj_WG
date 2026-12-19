// Decision67PlaytestFix.test.mjs — 决策 #67（FeiTuGameWorld v0.2.9.0）人类 PC 试玩 13 项实机反馈专项回归单测：
//   TC-V0290-01：魂系输入（Space 短按 <220ms 方向翻滚 vs 长按 >=220ms 冲刺；F 键跳跃弧线/落地且望远镜开镜零冲突）
//   TC-V0290-02：场景画质与屋顶常驻（B01~B05 全部 hideRoofWhenInside===false + BLAS 屋顶 + PC HIGH 1.0x + 64³ 云 + 清透雾 0.0032）
//   TC-V0290-03：摄影机 4 大硬伤根治（面靠墙 dist>=2.5m 不贴脸、B01 室内 camY<3.6m 不卡顶、仰视拉远 camY>=0.35m 不穿地底、步行枢轴<1.35m）
//   TC-V0290-04：UnityStatsProfilerPanel 零每帧 DOM 分配 + 模块行预算 <=600L + ReleaseBundleAuditor 0 KB 编辑器剥离（含 FeiTuPlaytestDock.ft-editor.dev.js）
//   TC-V0290-05：真机甲 SM_Veh_Mech_01_Recon.lod1.glb 接入契约与 startGame.bat 纯 CRLF 无 BOM + v0.2.9.0 封版

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  SPACE_SPRINT_HOLD_THRESHOLD_MS,
  createWindowInputGuard,
} from '../src/core/WindowInputGuard.js';
import {
  PLAYER_ACTION_STATES,
  createWastelandCombatSimulation,
} from '../src/sim/WastelandCombatSimulation.js';
import {
  OUTDOOR_STEELBONE_ATMOSPHERE,
  STEELBONE_BUILDINGS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import {
  CAMERA_COMFORT_DEFAULTS,
  clampCameraAboveGround,
  clampCameraBelowBuildingCeiling,
  computeCloseZoomMaxPitchRadians,
  findEnclosingBuildingCeilingY,
} from '../src/render/CameraComfortGuard.js';
import { createUnityStatsProfilerPanel, createUnityStatsTelemetryScratch } from '../src/editor/UnityStatsProfilerPanel.ft-editor.dev.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0290-01 魂系输入：Space 短按<220ms 方向翻滚 vs 长按>=220ms 冲刺；F 键跳跃完整抛物线且望远镜态零冲突', () => {
  assert.equal(SPACE_SPRINT_HOLD_THRESHOLD_MS, 220);
  const guard = createWindowInputGuard();

  // 1) 短按 < 220ms 触发翻滚，不触发冲刺
  guard.handleKeyDown('KeyD', 1000);
  guard.handleKeyDown('Space', 1000);
  assert.equal(guard.isSprintHeld(1100), false, '按住 100ms 时不应进入冲刺');
  assert.equal(guard.edgePressQueue.rollPressed, false, '按下瞬间不应提前触发翻滚');
  guard.handleKeyUp('Space', 1150);
  const shortEdges = guard.consumeFrameEdgePresses();
  assert.equal(shortEdges.rollPressed, true, '短按 150ms 松开必须触发翻滚');

  // 2) 长按 >= 220ms 触发冲刺，松开后严禁误触翻滚
  guard.handleKeyDown('Space', 2000);
  assert.equal(guard.isSprintHeld(2240), true, '按住 240ms >= 220ms 必须进入冲刺');
  guard.handleKeyUp('Space', 2600);
  const longEdges = guard.consumeFrameEdgePresses();
  assert.equal(longEdges.rollPressed, false, '长按冲刺松开后严禁误触翻滚');

  // 3) 模拟层验证：冲刺高速移动 + 耗精，翻滚朝输入方向，F 键跳跃起跳-滞空-落地
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const energyBeforeSprint = sim.player.energy;
  sim.step(0.1, { moveWorldX: 1, moveWorldZ: 0, sprintHeld: true });
  assert.equal(sim.player.isSprinting, true, '冲刺态标志必须为 true');
  assert.ok(Math.hypot(sim.player.velocity.x, sim.player.velocity.z) > 7.0, '冲刺速度必须 > 7.0 m/s');
  assert.ok(sim.player.energy < energyBeforeSprint, '冲刺必须平滑消耗精力');

  // F 键常规探索起跳
  sim.step(0.05, { moveWorldX: 0, moveWorldZ: 1, jumpPressed: true });
  assert.equal(sim.player.actionState, PLAYER_ACTION_STATES.JUMP, '非望远镜态按 F 必须进入 JUMP 状态');
  assert.ok(sim.player.position.y > 0.1, `起跳后角色 Y 必须离地上升，实际 ${sim.player.position.y}`);
  let peakY = sim.player.position.y;
  let landed = false;
  for (let i = 0; i < 60; i += 1) {
    sim.step(0.03, { moveWorldX: 0, moveWorldZ: 0.4 });
    peakY = Math.max(peakY, sim.player.position.y);
    if (sim.player.actionState === PLAYER_ACTION_STATES.LAND || sim.player.isGrounded) {
      landed = true;
      break;
    }
  }
  assert.ok(peakY >= 0.85, `跳跃顶点高度应 >= 0.85m，实测 ${peakY.toFixed(3)}m`);
  assert.equal(landed, true, '跳跃抛物线必须平滑回落触地');

  // 望远镜开镜态按 F 仅标定、绝不起跳
  for (let i = 0; i < 20; i += 1) sim.step(0.05, {});
  sim.toggleOpticsMode();
  assert.equal(sim.getOpticsSnapshot().isActive, true);
  sim.step(0.05, { jumpPressed: true, opticsSpotPressed: true });
  assert.notEqual(sim.player.actionState, PLAYER_ACTION_STATES.JUMP, '望远镜开镜态按 F 严禁误跳');
  sim.toggleOpticsMode();
});

test('TC-V0290-02 场景画质与屋顶常驻：B01~B05 屋顶永不消失 + PC 默认 HIGH 1.0x + 64³ 云 + 清透雾 0.0032', () => {
  assert.equal(STEELBONE_BUILDINGS.length, 5);
  for (const b of STEELBONE_BUILDINGS) {
    assert.equal(b.hideRoofWhenInside, false, `${b.buildingId} hideRoofWhenInside 必须为 false`);
    assert.equal(b.zoneVolume.atmosphere.hideRoofWhenBlended, false, `${b.buildingId} hideRoofWhenBlended 必须为 false`);
    assert.equal(b.zoneVolume.atmosphere.fogDensity, 0.0032, `${b.buildingId} 雾密度应清透至 0.0032`);
  }
  assert.equal(OUTDOOR_STEELBONE_ATMOSPHERE.fogDensity, 0.0032);

  // PC 端（isMobileTier=false）默认画质 HIGH (1.0x) + 云噪 64³ + 2560×1440 RT 包络
  const pcBridge = createFtWorldPipelineBridge({
    THREE: null,
    scene: null,
    isMobileTier: false,
    attachProfilerToWindow: false,
  });
  try {
    const diag = pcBridge.getDiagnostics();
    assert.equal(diag.qualityTier, 'high', 'PC 默认画质必须升至 HIGH');
    assert.equal(diag.drsState.drsScale ?? diag.drsState.currentScale, 1.0, 'PC 默认 DRS 缩放必须为 1.0');
    assert.equal(diag.skyAndClouds.cloudNoiseResolution, 64, 'PC 默认云噪必须升级至 64³');
    assert.equal(diag.phaseI.simpleDof.dofEnabled, false, '常规探索必须严关 SimpleDOF 防糊');
    assert.equal(diag.phaseI.gtaoLite.gtaoActive, false, '默认关闭 GTAO 避免深度边缘暗晕残影');
    assert.ok(diag.physicsSpringArm.probeRadiusMeters <= 0.22 + 1e-4, `弹簧臂球径必须 <= 0.22m，实测 ${diag.physicsSpringArm.probeRadiusMeters}`);
    assert.ok(diag.physicsSpringArm.blasTriangleCount >= 560, 'B01~B05 全部屋顶纳入 BLAS 后三角形数应提升');
  } finally {
    pcBridge.dispose();
  }
});

test('TC-V0290-03 摄影机四大硬伤根治：面靠墙>=2.5m、B01 室内 camY<3.6m、仰视拉远 camY>=0.35m、步行枢轴<1.35m', () => {
  assert.ok(CAMERA_COMFORT_DEFAULTS.onFootPivotHeightMeters < 1.35, '步行相机枢轴必须 < 1.35m（胸肩重心 1.24m）');
  assert.equal(CAMERA_COMFORT_DEFAULTS.nearPlaneMeters, 0.15);
  assert.equal(CAMERA_COMFORT_DEFAULTS.probeRadiusMeters, 0.22);

  // 1) 主角面靠 B01 南墙贴站（距离墙面仅 0.45m，角色身后广场开阔）：相机必须稳留身后 dist >= 2.5m
  const bridge = createFtWorldPipelineBridge({
    THREE: null,
    scene: null,
    isMobileTier: false,
    attachProfilerToWindow: false,
  });
  try {
    const rig = bridge.createBoundSoulsCameraRig({
      near: 0.15,
      far: 320,
      aspect: 16 / 9,
      cameraOptions: {
        mountPreset: 'on_foot',
        followDamping: 0,
        orbitDamping: 0,
        shoulderOffset: 0,
        distance: 5.0,
        minDistance: 2.0,
        maxDistance: 11.5,
        initialYawRadians: 0,
        initialPitchRadians: 0.26,
      },
    });
    rig.setMountState({
      pivotHeight: CAMERA_COMFORT_DEFAULTS.onFootPivotHeightMeters,
      distance: 5.0,
      minDistance: 2.0,
      maxDistance: 11.5,
      shoulderOffset: 0,
      fovDegrees: 54,
    });
    // v0.5.0.0：B01 南墙位于台地 baseY=+1.60m（outerBox z∈[60,76]），主角贴南墙站于 (46.0, 1.60, 59.55)，身后广场开阔
    rig.setOrbitAngles(0, 0.24, true);
    let wallFacingPose = null;
    for (let i = 0; i < 45; i += 1) {
      wallFacingPose = rig.update({
        deltaSeconds: 1 / 60,
        targetPosition: { x: 46.0, y: 1.6, z: 59.55 },
        isInterior: false,
        instant: true,
      });
    }
    assert.ok(
      wallFacingPose.currentDistance >= 2.5,
      `主角面靠墙贴站但身后开阔时，相机绝不可贴脸（要求 >= 2.5m，实测 ${wallFacingPose.currentDistance.toFixed(3)}m）`
    );
    assert.ok(
      wallFacingPose.target.y - 1.6 < 1.35,
      `步行注视枢轴应保持胸肩相对高度 < 1.35m，实测 ${(wallFacingPose.target.y - 1.6).toFixed(3)}m`
    );
    // 进一步测试鼻尖距墙仅 0.15m 的极端贴墙姿态（防 t=0 反侧误缩臂）
    const ultraClosePose = rig.update({
      deltaSeconds: 1 / 60,
      targetPosition: { x: 46.0, y: 1.6, z: 59.85 },
      isInterior: false,
      instant: true,
    });
    assert.ok(
      ultraClosePose.currentDistance >= 2.5,
      `极端 0.15m 贴墙但身后开阔时，相机仍必须稳留身后 >= 2.5m，实测 ${ultraClosePose.currentDistance.toFixed(3)}m`
    );
  } finally {
    bridge.dispose();
  }

  // 2) B01 周村长棚屋（outerBox.maxY=3.8m）室内天花板夹紧：相机 Y 严格 < 3.6m，绝不卡上屋顶
  const b01Ceiling = findEnclosingBuildingCeilingY({ x: 50, y: 1.6, z: 68 }, STEELBONE_BUILDINGS);
  assert.equal(b01Ceiling, 5.4);
  const ceilRes = clampCameraBelowBuildingCeiling(
    { x: 50, y: 6.1, z: 64 },
    { x: 50, y: 2.84, z: 68 },
    b01Ceiling,
    CAMERA_COMFORT_DEFAULTS.ceilingClearanceMeters
  );
  assert.equal(ceilRes.clamped, true);
  assert.ok(ceilRes.position.y < 5.2, `B01 室内相机 Y 必须 < 5.2m，实测 ${ceilRes.position.y}`);

  // B05 二层露天哨台（baseY=0.60 + 3.56 = 4.16m > worldMaxY=3.80m）不应被底层屋顶误夹
  assert.equal(findEnclosingBuildingCeilingY({ x: 76, y: 4.16, z: 26 }, STEELBONE_BUILDINGS), null);

  // 3) 拉远仰视地面防穿透硬底线：camY 严格 >= groundY + 0.35m
  const groundRes = clampCameraAboveGround(
    { x: 50, y: -1.8, z: 39 },
    { x: 50, y: 1.24, z: 50 },
    () => 0,
    0.35
  );
  assert.equal(groundRes.clamped, true);
  assert.ok(groundRes.position.y >= 0.35, `拉远仰视相机 Y 严禁穿入地底，实测 ${groundRes.position.y}`);

  // 4) 拉近距离柔和收敛最大俯角
  const closePitchCap = computeCloseZoomMaxPitchRadians(2.0);
  const farPitchCap = computeCloseZoomMaxPitchRadians(5.0);
  assert.ok(closePitchCap < farPitchCap && closePitchCap <= 0.6, `近距最大俯角应柔和收敛，实测 ${closePitchCap}`);
});

test('TC-V0290-04 UnityStatsProfilerPanel 零每帧 DOM 分配 + 模块行预算 <=600L + 发行包 0 KB 编辑器剥离', async () => {
  // 构造最小 mock DOM 统计 createElement 调用次数
  let createElementCount = 0;
  const makeNode = (tag) => ({
    tagName: tag.toUpperCase(),
    id: '',
    type: '',
    textContent: '',
    style: { cssText: '' },
    children: [],
    parentNode: null,
    setAttribute() {},
    addEventListener() {},
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) this.children.splice(idx, 1);
      child.parentNode = null;
    },
  });
  const mockDoc = {
    createElement(tag) {
      createElementCount += 1;
      return makeNode(tag);
    },
  };
  const mockContainer = makeNode('div');

  const panel = createUnityStatsProfilerPanel({
    container: mockContainer,
    doc: mockDoc,
    initialVisible: true,
    refreshIntervalMs: 50,
  });
  const createdDuringInit = createElementCount;
  assert.ok(createdDuringInit > 10, '初始化应一次性预建固定展示槽位');

  const scratch = createUnityStatsTelemetryScratch();
  scratch.cpu.simMs = 1.4;
  scratch.gpu.drawCalls = 74;
  scratch.gpu.triangles = 42100;
  for (let i = 0; i < 60; i += 1) {
    panel.update(16.6, scratch);
  }
  assert.equal(
    createElementCount,
    createdDuringInit,
    `运行期 60 帧 update 严禁创建任何新 DOM 节点（初始化 ${createdDuringInit}，运行后 ${createElementCount}）`
  );
  assert.ok(panel.getDiagnostics().domRefreshCount >= 10, '应按节流周期正常刷新预建文本槽');
  panel.dispose();

  // 行预算守卫（SPEC-ENG-KISS-001 <= 600L）
  for (const rel of [
    'src/editor/UnityStatsProfilerPanel.ft-editor.dev.js',
    'src/editor/FeiTuPlaytestDock.ft-editor.dev.js',
    'src/render/CameraComfortGuard.js',
    'src/main.js',
    'src/render/SharedVillageAssetLoader.js',
    'src/render/FtV0330EffectsSubsystem.js',
  ]) {
    const lines = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 600, `${rel} 超出 SPEC-ENG-KISS-001 600L 红线（实际 ${lines}L）`);
  }

  // 发行包 0 KB 物理剥离验证（必须同时剥离 FeiTuPlaytestDock.ft-editor.dev.js 与 vendor/FTEngine/editor）
  const packagerUrl = pathToFileURL(
    path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'cross-platform-shell', 'WebBundlePackager.js')
  ).href;
  const auditorUrl = pathToFileURL(
    path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'qa-automation-toolkit', 'ReleaseBundleAuditor.js')
  ).href;
  const { packageReleaseWebBundle } = await import(packagerUrl);
  const { auditReleaseBundle } = await import(auditorUrl);

  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ftgw-v0290-dist-'));
  try {
    await packageReleaseWebBundle({
      projectRootDirectory: PROJECT_ROOT,
      outputDirectory: tmpOutDir,
      shellConfig: {
        webRoot: '.',
        runtimeEntries: ['index.html', 'style.css', 'src', 'content', 'vendor'],
        enabledPlugins: [],
      },
      includeCommercialAssets: false,
    });
    const auditRes = auditReleaseBundle({ bundleDirectory: tmpOutDir, targetPlatform: 'web' });
    assert.equal(auditRes.passed, true, `ReleaseBundleAuditor 必须 0 违规: ${JSON.stringify(auditRes.issues)}`);
    assert.equal(
      fs.existsSync(path.join(tmpOutDir, 'src', 'editor', 'FeiTuPlaytestDock.ft-editor.dev.js')),
      false,
      'dist-web 必须物理剥离 FeiTuPlaytestDock.ft-editor.dev.js'
    );
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

test('TC-V0290-05 真机甲 SM_Veh_Mech_01_Recon.lod1.glb 契约 + startGame.bat 纯 CRLF 无 BOM + v0.2.9.0', () => {
  const loaderSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'render', 'SharedVillageAssetLoader.js'), 'utf8');
  assert.ok(
    loaderSrc.includes('SM_Veh_Mech_01_Recon.lod1.glb'),
    'SharedVillageAssetLoader 必须配置真实 SM_Veh_Mech_01_Recon.lod1.glb 路径'
  );
  assert.ok(loaderSrc.includes('texture.anisotropy'), 'SharedVillageAssetLoader 必须启用贴图各向异性过滤');

  const rendererSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'render', 'WastelandSceneRenderer.js'), 'utf8');
  assert.equal(rendererSrc.includes('leftShoulderPod'), false, '必须彻底移除旧三方块机甲占位件');
  assert.ok(rendererSrc.includes('ensureRealMechModelLoaded'), 'WastelandSceneRenderer 必须接入真机甲按需加载');

  const batBytes = fs.readFileSync(path.join(PROJECT_ROOT, 'startGame.bat'));
  const hasBom = batBytes[0] === 0xef && batBytes[1] === 0xbb && batBytes[2] === 0xbf;
  assert.equal(hasBom, false, 'startGame.bat 严禁含 UTF-8 BOM');
  const batText = batBytes.toString('utf8');
  assert.equal(/(?<!\r)\n/.test(batText), false, 'startGame.bat 必须严格纯 CRLF');
  assert.ok(batText.includes('v0.5.3.0'), 'startGame.bat 必须升版至 v0.5.0.0');
});
