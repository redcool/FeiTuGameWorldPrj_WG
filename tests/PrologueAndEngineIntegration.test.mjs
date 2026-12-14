// PrologueAndEngineIntegration.test.mjs — v0.2.0.0 钢骨村 7 动作学习关、哨塔攀爬望远镜标定（TC-PROLOGUE-01~04）、
// 村外 L3 爆桶、Phase 0 防债解耦与 FTEngine 离线同步全链路单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_LADDERS,
  STEELBONE_MEMORIAL_POINT,
  STEELBONE_OPTICS_TARGETS,
  EXTERIOR_WORLD_POIS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import {
  COMPLIANT_WORLD_NAME_ROOTS,
  generateDefaultWorldName,
} from '../src/sim/WorldSaveSchema.js';
import {
  createDeterministicLootManager,
  resolveDeterministicContainerLoot,
} from '../src/sim/DeterministicLootSystem.js';
import { getAllLootRewards } from '../src/data/WastelandDataRepository.js';
import { PROLOGUE_STAGES } from '../src/sim/SteelbonePrologueDirector.js';
import {
  createThirdPersonFollowCamera,
  cloneSkinnedHierarchy,
  diagnoseSkinnedRig,
  createBipedalMechAnimator,
} from '../vendor/FTEngine/animation/character-camera-rig/index.js';
import {
  createLadderClimbAndRollController,
  createOpticsSpotterRig,
} from '../vendor/FTEngine/animation/traversal-optics-kit/index.js';
import {
  ACTION_BITS,
  createManualInputSource,
  createEntityControlRouter,
} from '../vendor/FTEngine/input/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-PROLOGUE-01 钢骨村 7 动作快节奏学习关全链路：张远望远镜标定后现身、17 座石坟致意后东门大开', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261207 });

  // 1. 建筑正典命名与初始隐藏张远铁律
  const b01 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B01');
  const b02 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B02');
  assert.ok(b01.displayName.includes('周村长棚屋'));
  assert.ok(b02.displayName.includes('旧车床修械棚'));

  const zhangYuanBefore = sim.activeVillageNpcs.get('npc_zhang_yuan');
  const travelerWomanBefore = sim.activeVillageNpcs.get('npc_traveler_woman');
  assert.ok(zhangYuanBefore, '张远实体已注册');
  assert.ok(travelerWomanBefore, '随行幸存者（怀抱灰瞳婴儿石头）实体已注册');
  assert.equal(
    sim.interactWithNpc('npc_zhang_yuan').triggered,
    false,
    '望远镜标定前张远不可见且不可交互'
  );
  assert.equal(
    sim.interactWithNpc('npc_traveler_woman').triggered,
    false,
    '望远镜标定前怀抱灰瞳婴儿石头的女流民不可见且不可交互'
  );
  assert.equal(sim.worldSave.flags.FLAG_ZHANGYUAN_ARRIVED, false);
  assert.equal(sim.worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED, false);

  // 2. 动作①②：推开 B01 防爆门进屋并搜刮 B01 储物柜
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 61.8 });
  sim.step(0.05, { interactPressed: true });
  for (let i = 0; i < 28; i += 1) {
    sim.step(0.05, {});
  }
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 67.5 });
  for (let i = 0; i < 10; i += 1) {
    sim.step(0.05, {});
  }
  sim.tryOpenVillageContainer('L_B01_LOCKER', { immediate: true });
  let prologue = sim.getPrologueSnapshot();
  assert.equal(prologue.completedActions.roomExplore, true, '动作① 房间探索已打卡');
  assert.equal(prologue.completedActions.scavenge, true, '动作② 搜刮已打卡');

  // 3. 动作③④：B02 与罗拓对话并整备砍刀（MIL-06 10kg 负重上限）
  sim.interactWithNpc('npc_luotuo');
  sim.tryOpenVillageContainer('L_B02_MECH_BENCH', { immediate: true });
  prologue = sim.getPrologueSnapshot();
  assert.equal(prologue.completedActions.dialogue, true, '动作③ 对话已打卡');
  assert.equal(prologue.completedActions.loadout, true, '动作④ 整备已打卡');
  assert.equal(sim.heroProfile.maxCarryWeightKg, 10);

  // 4. 动作⑤：翻滚无敌帧内闪避攻击 -> 精准翻滚返还 +10 精力并打卡
  sim.player.energy = 60;
  sim.triggerPlayerRoll(1, 0);
  const energyAfterRollStart = sim.player.energy;
  const hitResult = sim.tryApplyEnemyDamageToPlayer(18, 'hound_bite_1');
  assert.equal(hitResult, false, '翻滚无敌帧内免疫伤害');
  assert.ok(sim.player.energy >= energyAfterRollStart + 9.5, '精准翻滚返还 +10 精力');
  assert.equal(sim.getPrologueSnapshot().completedActions.perfectRoll, true, '动作⑤ 精准翻滚已打卡');

  // 5. 动作⑥：攀爬 B05 东村口哨塔垂直锈蚀铁梯登顶（y: 0 -> 3.56m）
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  assert.ok(b05Ladder, '存在 B05 垂直锈蚀铁梯配置');
  sim.teleportPlayerToLogicalPosition({
    x: b05Ladder.basePos.x - 0.5,
    y: 0,
    z: b05Ladder.basePos.z,
  });
  const climbInteract = sim.tryInteractNearest();
  assert.equal(climbInteract.kind, 'ladder', '贴近 B05 铁梯按 [E] 进入攀爬态');
  assert.equal(sim.getTraversalSnapshot().isClimbing, true);

  for (let i = 0; i < 60; i += 1) {
    sim.step(0.05, { climbAxis: 1 });
    if (!sim.getTraversalSnapshot().isClimbing) {
      break;
    }
  }
  assert.equal(sim.getTraversalSnapshot().isClimbing, false, '攀爬抵达顶端自动脱离梯子');
  assert.ok(sim.player.position.y >= 3.4, `登顶哨台高度应接近 3.56m，实际 ${sim.player.position.y}`);
  assert.equal(sim.getPrologueSnapshot().completedActions.climbTower, true, '动作⑥ 哨塔攀爬已打卡');

  // 6. 动作⑦：举起 1x/2.5x/5x 望远镜标定 3 个远景目标 -> 标定张远一行后张远与灰瞳婴儿石头现身
  assert.equal(sim.toggleOpticsMode(), true);
  assert.equal(sim.cycleOpticsZoom(), 2.5);
  assert.equal(sim.cycleOpticsZoom(), 5);
  assert.equal(sim.cycleOpticsZoom(), 1);

  for (const target of STEELBONE_OPTICS_TARGETS) {
    const spotted = sim.spotOpticsTargetById(target.targetId);
    assert.ok(spotted, `成功标定远景目标 ${target.targetId}`);
  }
  assert.equal(sim.worldSave.flags.FLAG_ZHANGYUAN_ARRIVED, true, '标定后置位 FLAG_ZHANGYUAN_ARRIVED');
  assert.equal(sim.getPrologueSnapshot().completedActionCount, 7, '7 大基础动作全部打卡完成');

  // 7. 东门抢救（配置化剧情：陈姐跑来接走 3 人进诊所） -> B01 周村长交托油布包 -> 村后 17 座石坟林烈碑前沉默致意 -> 东门大开
  assert.equal(sim.interactWithNpc('npc_zhang_yuan').triggered, true, '张远现身并可交互');
  assert.equal(sim.interactWithNpc('npc_thin_man').triggered, true, '干瘦男同伴现身并可交互');
  assert.equal(sim.interactWithNpc('npc_traveler_woman').triggered, true, '怀抱灰瞳婴儿石头的女流民现身并可交互');
  sim.storyRunner.skip();
  assert.equal(sim.worldSave.flags.FLAG_SHITOU_RESCUED, true);
  assert.equal(sim.worldSave.flags.zhangyuan_in_clinic, true);
  assert.equal(sim.worldSave.flags.stone_in_clinic_care, true);
  sim.interactWithNpc('npc_zhou_village_chief');
  assert.equal(sim.worldSave.flags.FLAG_OILCLOTH_RECEIVED, true);

  sim.teleportPlayerToLogicalPosition({
    x: STEELBONE_MEMORIAL_POINT.localPosition.x,
    y: 0,
    z: STEELBONE_MEMORIAL_POINT.localPosition.z + 1.2,
  });
  const salute = sim.interactWithMemorial();
  assert.equal(salute.unlockedExit, true, '林烈碑前沉默致意后解锁东村口大门');
  assert.equal(sim.worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED, true);
  assert.equal(sim.buildingSystem.isEastExitGateUnlocked(), true);
  assert.equal(sim.getPrologueSnapshot().stage, PROLOGUE_STAGES.STAGE_COMPLETE);
});

test('TC-PROLOGUE-02 浮动原点整格漂移后：B05 梯子锚点、望远镜标定目标与东村口隔离门零漂移误差', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100, worldSeed: 20261207 });
  const initialGateX = sim.buildingSystem.getEastExitGate().position.x;

  // 远行触发整格浮动原点漂移（>= 100m）
  sim.teleportPlayerToLogicalPosition({ x: 145, y: 0, z: 50 });
  for (let i = 0; i < 4; i += 1) {
    sim.step(0.05, {});
  }
  const shiftAfterOut = sim.worldStreaming.getSnapshot().totalOriginShiftCount;
  assert.ok(shiftAfterOut >= 1, '已触发至少 1 次整格原点漂移');

  // 回到钢骨村 B05 梯子旁并确认梯子、望远镜目标与隔离门全部同步偏移零错位
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  sim.teleportPlayerToLogicalPosition({
    x: b05Ladder.basePos.x - 0.5,
    y: 0,
    z: b05Ladder.basePos.z,
  });
  sim.step(0.05, {});
  const logicalBack = sim.getPlayerLogicalPosition();
  assert.ok(
    Math.abs(logicalBack.x - (b05Ladder.basePos.x - 0.5)) < 0.25 &&
      Math.abs(logicalBack.z - b05Ladder.basePos.z) < 0.25
  );

  const nearLadder = sim.traversalController.findInteractableLadder(sim.player.position);
  assert.ok(nearLadder && nearLadder.ladder.id === 'B05_WEST_LADDER', '漂移后 B05 梯子仍可精确交互');

  const spotRecord = sim.spotOpticsTargetById('spot_zhangyuan_party');
  assert.ok(spotRecord, '漂移后望远镜仍可精确标定张远一行');
  assert.ok(spotRecord.distanceMeters > 10 && spotRecord.distanceMeters < 150, '漂移后标定测距保持物理合理');

  // 验证逻辑坐标还原一致性
  const gateLogical = sim.worldStreaming.renderToLogicalPosition(sim.buildingSystem.getEastExitGate().position);
  assert.ok(
    Math.abs(gateLogical.x - STEELBONE_EAST_EXIT_GATE.position.x) < 0.05,
    `隔离门漂移后逻辑 X 应保持 ${STEELBONE_EAST_EXIT_GATE.position.x}，实际 ${gateLogical.x}（初始渲染 X=${initialGateX}）`
  );
});

test('TC-PROLOGUE-03 MIL-05 望远镜标定数据包协议校验 + 村外 4 区块 POI 与 L3 爆桶连锁破甲伤害', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261207 });
  sim.teleportPlayerToLogicalPosition({ x: 72, y: 3.56, z: 24 });
  sim.step(0.05, {});

  const record = sim.spotOpticsTargetById('spot_ne_smoke_recon');
  assert.ok(record, '返回 MIL-05 标定记录');
  assert.equal(record.targetId, 'spot_ne_smoke_recon');
  assert.equal(typeof record.azimuthDeg, 'number');
  assert.equal(typeof record.distanceMeters, 'number');
  assert.equal(typeof record.elevationMeters, 'number');
  assert.equal(typeof record.threatTag, 'string');
  assert.equal(typeof record.worldChunk.x, 'number');
  assert.equal(typeof record.worldChunk.z, 'number');
  assert.equal(typeof record.localPos.x, 'number');
  assert.equal(typeof record.estimatedBallisticFlightSeconds, 'number');
  assert.ok(record.estimatedBallisticFlightSeconds > 0);

  // 验证村外 4 区块首波 POI 配置覆盖 1,0 / 2,0 / 2,1 / -1,0
  for (const chunkKey of ['1,0', '2,0', '2,1', '-1,0']) {
    assert.ok(EXTERIOR_WORLD_POIS[chunkKey], `村外区块 ${chunkKey} 已配置 L1/L2/L3 POI`);
  }

  // 前往 1,0 废墟公路测试 L3 红色警示油桶引爆范围伤害
  sim.teleportPlayerToLogicalPosition({ x: 148, y: 0, z: 50 });
  sim.step(0.05, {});
  const highwayBarrel = sim.activeExplosiveBarrels.get('barrel_1_0_a');
  assert.ok(highwayBarrel && !highwayBarrel.exploded, '1,0 区块已生成未引爆红色警示油桶');

  const nearbyEnemy = Array.from(sim.activeEnemies.values()).find((e) => e.chunkKey === '1,0');
  assert.ok(nearbyEnemy, '1,0 区块存在巡逻敌方单位');
  const hpBefore = nearbyEnemy.health;
  nearbyEnemy.position.x = highwayBarrel.position.x + 1.5;
  nearbyEnemy.position.z = highwayBarrel.position.z;

  let explodedEvent = null;
  sim.on('barrelExploded', (payload) => {
    explodedEvent = payload;
  });
  const detonated = sim.detonateExplosiveBarrel('barrel_1_0_a');
  assert.equal(detonated, true);
  assert.ok(explodedEvent && explodedEvent.hitEnemyCount >= 1, '爆桶对范围内敌人造成破甲范围伤害');
  assert.ok(nearbyEnemy.health < hpBefore, '受波及敌人生命值下降');
});

test('TC-PROLOGUE-04 东村口隔离门阻挡/通行、序章纯徒步锁与演武场入口、Phase 0 防债解耦及 FTEngine/startGame.bat 门禁', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261207 });

  // 1. 序章期间东村口隔离门阻挡玩家穿越 x >= 91.8（z=26.0 门道）
  sim.teleportPlayerToLogicalPosition({ x: 90.2, y: 0, z: 26.0 });
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.05, { moveWorldX: 1, moveWorldZ: 0 });
  }
  const blockedX = sim.getPlayerLogicalPosition().x;
  assert.ok(
    blockedX < STEELBONE_EAST_EXIT_GATE.position.x,
    `启程前东村口隔离门应阻挡穿越，实际 x=${blockedX}`
  );

  // 2. 序章锁定纯徒步：直接按 M 无法在钢骨村开出 71 骨机甲；点击「演武场」可进入试驾
  assert.equal(sim.isMechPilotAllowed(), false);
  assert.equal(sim.toggleMechPilotMode(), false);
  assert.equal(sim.player.isPilotingMech, false);

  const arenaEntered = sim.enterMechTestingArena();
  assert.equal(arenaEntered, true);
  assert.equal(sim.player.isPilotingMech, true, '独立演武测试场成功进入东风-07 试驾');

  // 3. 解除隔离门后（林烈碑致意）可顺畅穿越东门进入 1,0 废墟公路
  sim.worldSave.flags.FLAG_ZHANGYUAN_ARRIVED = true;
  sim.interactWithMemorial();
  assert.equal(sim.buildingSystem.isEastExitGateUnlocked(), true);
  sim.teleportPlayerToLogicalPosition({ x: 90.2, y: 0, z: 26.0 });
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.05, { moveWorldX: 1, moveWorldZ: 0 });
  }
  assert.ok(
    sim.getPlayerLogicalPosition().x > STEELBONE_EAST_EXIT_GATE.position.x + 1.0,
    '解锁后玩家可顺畅穿越东村口大门'
  );

  // 4. Phase 0 防债校验：WorldSave 合规随机世界名、IControlInput、playerUid 独立随机盐
  const generatedName = generateDefaultWorldName(20261207);
  assert.ok(
    COMPLIANT_WORLD_NAME_ROOTS.some((root) => generatedName.startsWith(root)),
    `自动生成的默认世界名应命中合规地名词根，实际：${generatedName}`
  );
  assert.ok(sim.entitiesById.has(sim.getControlledEntityId()), 'entitiesById 已注册受控实体');
  assert.equal(typeof sim.entityControlRouter.sampleEntityCommand, 'function');

  const lootRows = getAllLootRewards();
  let differedForGuest = false;
  for (let idx = 1; idx <= 8; idx += 1) {
    const hostLoot = resolveDeterministicContainerLoot({
      worldSeed: 20261207,
      chunkKey: '0,0',
      containerId: `TEST_C0${idx}`,
      poolId: 'POOL_VILLAGE_MID',
      playerUid: 'local_host',
      lootRewardRows: lootRows,
    });
    const guestLoot = resolveDeterministicContainerLoot({
      worldSeed: 20261207,
      chunkKey: '0,0',
      containerId: `TEST_C0${idx}`,
      poolId: 'POOL_VILLAGE_MID',
      playerUid: 'guest_player_02',
      lootRewardRows: lootRows,
    });
    if (
      hostLoot.baseRarityTier !== guestLoot.baseRarityTier ||
      hostLoot.alloyReward !== guestLoot.alloyReward ||
      hostLoot.items[0]?.itemCode !== guestLoot.items[0]?.itemCode
    ) {
      differedForGuest = true;
      break;
    }
  }
  assert.equal(differedForGuest, true, '不同 playerUid 拥有独立防 SL 掉落盐');
  const lootMgr = createDeterministicLootManager({
    worldSeed: 20261207,
    playerUid: 'guest_player_02',
    lootRewardRows: lootRows,
  });
  assert.equal(typeof lootMgr.claimContainer, 'function');

  // 5. FTEngine 离线同步模块导出完整性与 startGame.bat 纯 CRLF 无 BOM 校验
  assert.equal(typeof createThirdPersonFollowCamera, 'function');
  assert.equal(typeof cloneSkinnedHierarchy, 'function');
  assert.equal(typeof diagnoseSkinnedRig, 'function');
  assert.equal(typeof createBipedalMechAnimator, 'function');
  assert.equal(typeof createLadderClimbAndRollController, 'function');
  assert.equal(typeof createOpticsSpotterRig, 'function');
  assert.equal(typeof createManualInputSource, 'function');
  assert.equal(typeof createEntityControlRouter, 'function');
  assert.ok(ACTION_BITS.OPTICS_TOGGLE > 0);

  const batBuffer = fs.readFileSync(path.join(PROJECT_ROOT, 'startGame.bat'));
  const hasBom = batBuffer[0] === 0xef && batBuffer[1] === 0xbb && batBuffer[2] === 0xbf;
  const batText = batBuffer.toString('utf8');
  assert.equal(hasBom, false, 'startGame.bat 严禁含 UTF-8 BOM');
  assert.equal(/(?<!\r)\n/.test(batText), false, 'startGame.bat 必须为纯 CRLF 换行');
  assert.ok(batText.includes('5171') && batText.includes('v0.2.10.0'));
});

test('TC-PROLOGUE-05 浮动原点连续漂移回归：ThirdPersonFollowCamera 三参平移零 NaN 灰屏且渲染器调用点合规', () => {
  const followCam = createThirdPersonFollowCamera({
    initialYawRadians: Math.PI,
    initialPitchRadians: 0.32,
  });

  // 1. 初始钢骨村 (50, 0, 50) 稳定跟随若干帧
  const targetPos = { x: 50, y: 0, z: 50 };
  let snap = null;
  for (let i = 0; i < 12; i += 1) {
    snap = followCam.update(0.016, { position: targetPos });
  }
  assert.ok(Number.isFinite(snap.cameraPosition.x));
  assert.ok(Number.isFinite(snap.cameraPosition.y));
  assert.ok(Number.isFinite(snap.cameraPosition.z));

  // 2. 模拟连续跨区块整格原点漂移（钢骨村 -> 废墟公路 -100m X -> 白河断桥 -100m X / -100m Z）
  const shifts = [
    { x: -100, y: 0, z: 0 },
    { x: -100, y: 0, z: -100 },
    { x: 100, y: 0, z: 100 },
  ];

  for (const offset of shifts) {
    const beforeCam = { ...snap.cameraPosition };
    const beforeLook = { ...snap.lookAtPosition };
    targetPos.x += offset.x;
    targetPos.y += offset.y;
    targetPos.z += offset.z;

    followCam.applyOriginShift(offset.x, offset.y, offset.z);
    const shiftedSnap = followCam.getSnapshot();
    assert.ok(
      Number.isFinite(shiftedSnap.cameraPosition.x) &&
        Number.isFinite(shiftedSnap.cameraPosition.y) &&
        Number.isFinite(shiftedSnap.cameraPosition.z),
      '漂移瞬间 cameraPosition 三轴严格有限（杜绝 Z=NaN 灰屏）'
    );
    assert.ok(
      Math.abs(shiftedSnap.cameraPosition.x - (beforeCam.x + offset.x)) < 1e-6 &&
        Math.abs(shiftedSnap.cameraPosition.y - (beforeCam.y + offset.y)) < 1e-6 &&
        Math.abs(shiftedSnap.cameraPosition.z - (beforeCam.z + offset.z)) < 1e-6,
      '漂移后 cameraPosition 平移量与三参严格吻合'
    );
    assert.ok(
      Math.abs(shiftedSnap.lookAtPosition.z - (beforeLook.z + offset.z)) < 1e-6,
      '漂移后 lookAtPosition.z 平移量严格吻合'
    );

    snap = followCam.update(0.016, { position: targetPos });
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(snap.cameraPosition[axis]), `update 后 cameraPosition.${axis} 有限`);
      assert.ok(Number.isFinite(snap.lookAtPosition[axis]), `update 后 lookAtPosition.${axis} 有限`);
    }
  }

  // 3. 静态回归守门：确保 WastelandSceneRenderer.js 中 soulsCameraRig.applyOriginShift 严格传满 3 参
  const rendererSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'render', 'WastelandSceneRenderer.js'),
    'utf8'
  );
  const callMatch = rendererSrc.match(/this\.soulsCameraRig\?\.applyOriginShift\(([^)]+)\)/);
  assert.ok(callMatch, 'WastelandSceneRenderer.js 存在 soulsCameraRig?.applyOriginShift 调用');
  const argCount = callMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean).length;
  assert.equal(argCount, 3, `soulsCameraRig.applyOriginShift 必须传 3 参 (x, y, z)，当前仅 ${argCount} 参`);
});
