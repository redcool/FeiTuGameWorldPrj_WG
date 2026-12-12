// SoulsCameraAndNineFixes.test.mjs — v0.2.1.0 决策 #29 九项实机体验根治与 QA P0 止血专项单元测试。
// 覆盖：
//   1. 魂系摄影机：followDamping=0 / orbitDamping=0 / shoulderOffset=0、滚轮缩放 [2.4m, 11.5m]、遇墙/柱 1 帧即时切至碰撞点；
//   2. 角色与 NPC：武器手心毫米级偏移、DoubleSide 防破面、NPC LOD0 与 groundObjectToFloorY 幂等贴地；
//   3. 翻滚防滑步（RollVelocityCurve 末尾速度归零）、篝火 Prefab 碰撞体防穿火；
//   4. 梯子攀爬双向动画意图（上爬 +1 / 下爬 -1 / 悬停 0 / 速降 ladder_slide）；
//   5. 空中离地 FALL 重力下落与触地 LAND 缓冲（斜坡正常贴地不误切）；
//   6. 室内承重柱零重叠与进屋亮度完全恒定；
//   7. QA P0 回归：出生点驻留 3 秒满血安全、望远镜锁定 candidate.preview 无未捕获异常。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PLAYER_ACTION_STATES,
  createWastelandCombatSimulation,
} from '../src/sim/WastelandCombatSimulation.js';
import {
  OUTDOOR_STEELBONE_ATMOSPHERE,
  STEELBONE_BUILDINGS,
  STEELBONE_LADDERS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { DEFAULT_CHARACTER_SOCKET_SPECS } from '../src/render/CharacterSocketSystem.js';
import { createThirdPersonFollowCamera } from '../vendor/FTEngine/animation/character-camera-rig/index.js';
import {
  DEFAULT_ROLL_VELOCITY_CURVE,
  evaluateRollSpeedMultiplier,
  groundObjectToFloorY,
} from '../vendor/FTEngine/animation/character-controller/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('九项根治 #1~#3：魂系摄影机零缓动直随、滚轮缩放 [2.4m, 11.5m] 与进屋墙柱 1 帧瞬切防穿墙', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261208 });
  const followCam = createThirdPersonFollowCamera({
    mountPreset: 'on_foot',
    followDamping: 0,
    orbitDamping: 0,
    shoulderOffset: 0,
    pullInDamping: 0,
    pullOutDamping: 6.0,
    distance: 5.2,
    minDistance: 2.4,
    maxDistance: 11.5,
    initialYawRadians: 0,
    initialPitchRadians: 0.25,
    wallCollisionResolver: (pivot, desired, desiredDist) => {
      const dx = desired.x - pivot.x;
      const dy = desired.y - pivot.y;
      const dz = desired.z - pivot.z;
      const len = Math.hypot(dx, dy, dz);
      if (len < 1e-4) return null;
      return sim.buildingSystem.raycastCameraObstruction(
        pivot,
        { x: dx / len, y: dy / len, z: dz / len },
        desiredDist
      );
    },
  });

  // 1) 零缓动直随校验：角色瞬移 8m，相机仅需 1 帧即精确跟随无拖尾滞后
  let snap = followCam.update(0.016, { position: { x: 50, y: 0, z: 50 } });
  const snapAfterMove = followCam.update(0.016, { position: { x: 58, y: 0, z: 50 } });
  assert.ok(
    Math.abs(snapAfterMove.lookAtPosition.x - 58) < 1e-4,
    `followDamping=0 时注视点应 1 帧精确紧盯主角 X=58，实际 ${snapAfterMove.lookAtPosition.x}`
  );
  assert.equal(snapAfterMove.currentShoulderOffset, 0, '探索态肩偏移必须为 0 防止偏心眩晕');

  // 2) 滚轮缩放校验：拉近下限 2.4m，拉远上限 11.5m
  followCam.zoomByDelta(-10);
  assert.equal(followCam.getDesiredDistance(), 2.4, '滚轮拉近应钳制至 2.4m');
  followCam.zoomByDelta(20);
  assert.equal(followCam.getDesiredDistance(), 11.5, '滚轮拉远应钳制至 11.5m');
  followCam.setDesiredDistance(6.5);
  snap = followCam.update(0.016, { position: { x: 50, y: 0, z: 50 } });
  assert.ok(snap.desiredDistance >= 6.4 && snap.desiredDistance <= 6.6);

  // 3) 进屋遇墙/承重柱遮挡 1 帧瞬切碰撞点校验（站在 B01 室内紧靠南墙内侧 z=61.6，相机望向 +Z 位于 -Z 侧即穿过南墙 z=60.8）
  followCam.setOrbitAngles(0, 0.22);
  const indoorSnap = followCam.update(0.016, { position: { x: 50, y: 0, z: 62.2 } });
  assert.equal(indoorSnap.isWallPullbackActive, true, '主角位于 B01 室内靠近南墙时必须命中防穿墙检测');
  assert.ok(
    indoorSnap.currentDistance < indoorSnap.desiredDistance - 1.0,
    `命中南墙后 1 帧内视距 (${indoorSnap.currentDistance}) 必须立刻切至碰撞点角色侧（远小于期望 ${indoorSnap.desiredDistance}）`
  );
});

test('九项根治 #4~#6：武器手心毫米级校准、DoubleSide 防破面、NPC LOD0 与 groundObjectToFloorY 幂等贴地', () => {
  // 1) 武器手心校准对齐 SM_Chr_Hunter_Male_01 50骨实测局部轴（+X 掌心、+Y 指尖、-Z 拇指前方，告别手背反向）
  assert.deepEqual(DEFAULT_CHARACTER_SOCKET_SPECS.Socket_Hand_R.offset, [0.032, 0.075, -0.015]);
  assert.deepEqual(DEFAULT_CHARACTER_SOCKET_SPECS.Socket_Hand_L.offset, [-0.032, 0.075, -0.015]);

  // 2) 静态守门：DoubleSide、souls-action-pack 13 动作、NPC 全员 LOD0（严禁 .lod1.glb）及 HumanoidAnimationClipPlayer
  const syntyLoaderSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'render', 'SyntyAssetCatalogLoader.js'),
    'utf8'
  );
  assert.ok(syntyLoaderSrc.includes('THREE.DoubleSide'), 'SyntyAssetCatalogLoader 必须启用 DoubleSide');
  assert.ok(syntyLoaderSrc.includes('anim_ladder_climb.glb'), '必须接入 souls-action-pack 爬梯动作');
  assert.ok(syntyLoaderSrc.includes('anim_fall_loop.glb'), '必须接入 souls-action-pack 下落动作');
  assert.ok(syntyLoaderSrc.includes('anim_land.glb'), '必须接入 souls-action-pack 落地动作');

  const villageLoaderSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'render', 'SharedVillageAssetLoader.js'),
    'utf8'
  );
  assert.ok(villageLoaderSrc.includes('THREE.DoubleSide'), 'SharedVillageAssetLoader 必须启用 DoubleSide');
  assert.ok(villageLoaderSrc.includes('createHumanoidAnimationClipPlayer'), 'NPC 必须接入 HumanoidAnimationClipPlayer 告别 A 姿');
  assert.equal(
    /SM_Chr_[^'"]+\.lod1\.glb/.test(villageLoaderSrc),
    false,
    '近景村民 NPC 严禁使用 .lod1.glb（必须用 LOD0 防镂空破面）'
  );
  assert.equal(
    villageLoaderSrc.includes('SM_Chr_Sheriff_Male_01'),
    false,
    '王大爷不应穿现代蓝警服（应换废土漫游者大衣）'
  );

  // 3) groundObjectToFloorY 幂等贴地验证（消除 NPC 漂浮悬空）
  const mockNpc = {
    position: { x: 10, y: 0.32, z: 20 },
    scale: { x: 1, y: 1, z: 1 },
    localMinY: 0.12,
    children: [],
  };
  const firstGround = groundObjectToFloorY(mockNpc, 0);
  assert.ok(Math.abs(firstGround.groundedMinY) < 1e-6);
  const secondGround = groundObjectToFloorY(mockNpc, 0);
  assert.equal(secondGround.appliedDeltaY, 0, '重复贴地必须严格幂等（appliedDeltaY === 0）');
});

test('九项根治 #7：翻滚速度曲线前快后停零滑步（t >= 0.86 速度严格归零）+ 广场篝火 Prefab 碰撞体防穿火', () => {
  // 1) RollVelocityCurve 数学校验
  assert.ok(evaluateRollSpeedMultiplier(0.25, DEFAULT_ROLL_VELOCITY_CURVE) > 0.95);
  assert.ok(evaluateRollSpeedMultiplier(0.75, DEFAULT_ROLL_VELOCITY_CURVE) < 0.15);
  assert.equal(evaluateRollSpeedMultiplier(0.9, DEFAULT_ROLL_VELOCITY_CURVE), 0);

  // 2) 实机模拟整段翻滚速度采样：前半段有强爆发位移，后 15% 起身段速度严格归 0
  const sim = createWastelandCombatSimulation({ worldSeed: 20261208 });
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 45 });
  assert.equal(sim.triggerPlayerRoll(1, 0), true);

  let earlyPeakSpeed = 0;
  let lateRecoverySpeed = Infinity;
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.02, {});
    if (sim.player.actionState !== PLAYER_ACTION_STATES.ROLL) break;
    const normT = sim.player.actionElapsedSeconds / Math.max(0.01, sim.player.actionDurationSeconds);
    const speed = Math.hypot(sim.player.velocity.x, sim.player.velocity.z);
    if (normT >= 0.15 && normT <= 0.45) {
      earlyPeakSpeed = Math.max(earlyPeakSpeed, speed);
    }
    if (normT >= 0.88) {
      lateRecoverySpeed = Math.min(lateRecoverySpeed, speed);
    }
  }
  assert.ok(earlyPeakSpeed >= 7.5, `翻滚前段应有强劲爆发速度，实际 ${earlyPeakSpeed}`);
  assert.ok(lateRecoverySpeed <= 0.01, `翻滚起身尾段 (t>=0.88) 速度必须归零无滑步，实际 ${lateRecoverySpeed}`);

  // 3) 篝火石圈 (46.8, 52.8) 碰撞体拦截翻滚穿火
  sim.teleportPlayerToLogicalPosition({ x: 44.8, y: 0, z: 52.8 });
  sim.player.energy = 100;
  sim.triggerPlayerRoll(1, 0);
  for (let i = 0; i < 20; i += 1) {
    sim.step(0.02, {});
  }
  const distToBonfire = Math.hypot(sim.player.position.x - 46.8, sim.player.position.z - 52.8);
  assert.ok(distToBonfire >= 0.95, `篝火 Prefab 碰撞体应阻挡角色穿入火堆中心，实际距火心 ${distToBonfire.toFixed(2)}m`);
});

test('九项根治 #8~#9：梯子攀爬双向动画意图（正播/倒播/静止定帧）与 B05 高台真实重力下落/触地状态机', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261208 });
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  sim.teleportPlayerToLogicalPosition({
    x: b05Ladder.basePos.x - 0.5,
    y: 0,
    z: b05Ladder.basePos.z,
  });

  // 1) 上梯：上爬 playbackRate > 0、悬停 playbackRate === 0、下爬 playbackRate < 0
  const enterRes = sim.tryInteractNearest();
  assert.equal(enterRes.kind, 'ladder');

  sim.step(0.05, { climbAxis: 1 });
  const upIntent = sim.getPlayerAnimationIntent();
  assert.equal(upIntent.state, 'ladder_climb');
  assert.ok(upIntent.playbackRate > 0.5, `上爬时 playbackRate 应 > 0，实际 ${upIntent.playbackRate}`);

  sim.step(0.05, { climbAxis: 0 });
  const holdIntent = sim.getPlayerAnimationIntent();
  assert.equal(holdIntent.state, 'ladder_climb');
  assert.equal(holdIntent.playbackRate, 0, '梯上静止时必须定帧 (playbackRate === 0)');

  sim.step(0.05, { climbAxis: -1 });
  const downIntent = sim.getPlayerAnimationIntent();
  assert.ok(downIntent.playbackRate < -0.5, `下爬时 playbackRate 应 < 0 倒播，实际 ${downIntent.playbackRate}`);

  // 继续爬至 B05 哨塔顶层 (y = 3.56m)
  for (let i = 0; i < 60; i += 1) {
    sim.step(0.05, { climbAxis: 1 });
    if (!sim.getTraversalSnapshot().isClimbing) break;
  }
  assert.ok(sim.player.position.y >= 3.4);

  // 2) 从 B05 二层开放北缘 (z > 31.1) 走落触发真实重力 FALL -> 触地 LAND
  sim.teleportPlayerToLogicalPosition({ x: 75.5, y: 3.56, z: 30.6 });
  let sawFallState = false;
  let landedPayload = null;
  sim.on('playerLanded', (payload) => {
    landedPayload = payload;
  });

  for (let i = 0; i < 45; i += 1) {
    sim.step(0.03, { moveWorldZ: 1 });
    if (sim.player.actionState === PLAYER_ACTION_STATES.FALL) {
      sawFallState = true;
      assert.equal(sim.getPlayerAnimationIntent().state, 'fall');
    }
    if (landedPayload) break;
  }
  assert.equal(sawFallState, true, '从 3.56m 哨台边缘走落必须进入空中 FALL 状态');
  assert.ok(landedPayload, '触地必须触发 playerLanded 事件');
  assert.ok(landedPayload.fallHeightMeters >= 3.2, `跌落高度应接近 3.56m，实际 ${landedPayload.fallHeightMeters}`);
  assert.equal(sim.player.actionState, PLAYER_ACTION_STATES.LAND, '触地瞬间应切入 LAND 落地缓冲态');
  assert.equal(sim.getPlayerAnimationIntent().state, 'land');
});

test('九项根治 #10~#11 & QA P0 回归：室内柱零重叠、进屋亮度恒定、出生点 3 秒安全满血、望远镜锁标零崩溃', () => {
  // 1) 室内柱子严格位于 (floor=0.08, roof=heightY-0.04) 区间内，绝不与顶板/地板共面重叠
  const b01 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B01');
  const b05 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B05');
  for (const pillar of [...b01.interiorObstacles, ...b05.interiorObstacles].filter((o) =>
    o.id.includes('pillar')
  )) {
    const parent = pillar.id.startsWith('B01') ? b01 : b05;
    assert.ok(pillar.minY >= 0.08, `${pillar.id} 底面必须 >= 0.08m`);
    assert.ok(pillar.maxY <= parent.heightMeters - 0.04, `${pillar.id} 顶面必须低于屋顶板防 Z-fighting`);
  }

  // 2) 进屋亮度恒定校验：全部 5 栋建筑室内 sunIntensity / hemiIntensity / fogDensity 严格等于室外亮度
  for (const building of STEELBONE_BUILDINGS) {
    const atmo = building.zoneVolume.atmosphere;
    assert.equal(atmo.sunIntensity, OUTDOOR_STEELBONE_ATMOSPHERE.sunIntensity, `${building.buildingId} 进屋不得压暗日光`);
    assert.equal(atmo.hemiIntensity, OUTDOOR_STEELBONE_ATMOSPHERE.hemiIntensity, `${building.buildingId} 进屋不得压暗半球光`);
    assert.equal(atmo.fogDensity, OUTDOOR_STEELBONE_ATMOSPHERE.fogDensity, `${building.buildingId} 进屋不得加重暗雾`);
  }

  // 3) QA G-01 回归：开场在出生点 (50, 50) 挂机驻留 3 秒，血量必须保持 100/100（绝不被贴脸秒杀）
  const sim = createWastelandCombatSimulation({ worldSeed: 20261208 });
  for (let i = 0; i < 60; i += 1) {
    sim.step(0.05, {});
  }
  assert.equal(sim.player.health, 100, '开场出生点自然驻留 3 秒必须 100% 满血安全');
  assert.equal(sim.getDeathDecisionState().isOpen, false);

  // 4) QA G-02 回归：登顶开望远镜并直视张远一行目标，reticleCandidate.preview 完整且 HUD 已兼容读取
  sim.teleportPlayerToLogicalPosition({ x: 75.0, y: 3.56, z: 26.0 });
  sim.toggleOpticsMode();
  const dx = 168 - 75;
  const dy = 1.4 - (3.56 + 1.55);
  const dz = 30 - 26;
  const len = Math.hypot(dx, dy, dz);
  sim.step(0.05, {
    opticsForwardDir: { x: dx / len, y: dy / len, z: dz / len },
  });
  const opticsSnap = sim.getOpticsSnapshot();
  assert.ok(opticsSnap.reticleCandidate, '望远镜对准张远一行应命中 reticleCandidate');
  assert.ok(Number.isFinite(opticsSnap.reticleCandidate.preview.distanceMeters));

  const hudSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'ui', 'ApocalypseHudController.js'),
    'utf8'
  );
  assert.ok(
    hudSrc.includes('candidate.preview || candidate'),
    'ApocalypseHudController 必须安全解包 candidate.preview 防止 G-02 Uncaught 死锁'
  );
});
