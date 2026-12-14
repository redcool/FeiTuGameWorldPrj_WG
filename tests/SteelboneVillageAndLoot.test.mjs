// SteelboneVillageAndLoot.test.mjs — 钢骨村 5 栋可进建筑（TC-IO-01~05）、4 档确定性随机奖励与 --no-commercial 零 404 回退单元测试。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STEELBONE_BUILDINGS,
  STEELBONE_CONTAINERS,
  validateSteelboneLayoutGeometry,
} from '../src/sim/SteelboneVillageBlueprint.js';
import {
  CONTAINER_STATES,
  LOOT_RISK_POOL_WEIGHTS,
  PITY_BONUS_ALLOY,
  resolveDeterministicContainerLoot,
  validateLootWeightTables,
} from '../src/sim/DeterministicLootSystem.js';
import { getAllLootRewards } from '../src/data/WastelandDataRepository.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('钢骨村 5 栋建筑严格零重叠、门洞净宽 >= 2.4m、出生点开阔且含 15 处探索点与 17 座石坟', () => {
  const report = validateSteelboneLayoutGeometry();
  assert.strictEqual(report.valid, true, `布局校验失败: ${report.errors.join('; ')}`);
  assert.strictEqual(report.buildingCount, 5);
  assert.strictEqual(report.containerCount, 15);
  assert.strictEqual(report.graveCount, 17);

  const ids = STEELBONE_BUILDINGS.map((b) => b.buildingId);
  assert.deepStrictEqual(ids, ['B01', 'B02', 'B03', 'B04', 'B05']);
});

test('TC-IO-01 门框 10Hz 反复横跳 3 秒不频闪抽搐，稳定进屋后平滑切换室内氛围、屋顶消隐与手电开启', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });
  // 将玩家放到 B03 废品零件库西门口 (68.0, 54.0) 左右反复 10Hz 踩线（每 0.1s 跨越内外边界）
  sim.teleportPlayerToLogicalPosition({ x: 67.8, y: 0, z: 54.0 });
  for (let tick = 0; tick < 30; tick += 1) {
    sim.player.position.x = tick % 2 === 0 ? 67.6 : 68.7;
    sim.player.position.z = 54.0;
    sim.step(0.05);
    sim.step(0.05);
  }
  const jitterSnapshot = sim.getAtmosphereSnapshot();
  assert.strictEqual(jitterSnapshot.activeBuildingId, null, '10Hz 门框横跳不得触发室内状态切换');
  assert.strictEqual(jitterSnapshot.totalFlashlightToggleCount, 0, '10Hz 门框横跳不得引发手电频闪');

  // 稳定步入 B03 废品零件库内部 (74, 54) 并持续 1.2s
  sim.player.position.x = 74.0;
  sim.player.position.z = 54.0;
  for (let i = 0; i < 24; i += 1) {
    sim.step(0.05);
  }
  const indoorSnapshot = sim.getAtmosphereSnapshot();
  assert.strictEqual(indoorSnapshot.activeBuildingId, 'B03');
  assert.ok(indoorSnapshot.blendFactor >= 0.99, `室内 blend 应过渡至 1.0，当前 ${indoorSnapshot.blendFactor}`);
  assert.strictEqual(indoorSnapshot.flashlightActive, true, '暗室 B03 应自动开启手电');
  // 决策 #67 场景 #1：全村 B01~B05 屋顶永久常驻可见，不再自动消隐
  assert.strictEqual(
    indoorSnapshot.roofHiddenBuildingIds.includes('B03'),
    false,
    '进入 B03 后屋顶应常驻可见（不再自动消隐）'
  );
});

test('TC-IO-02 B01 防爆门 1.1s 旋开严格不可重入、未让开前持续阻挡，开门后可进入且保留掩体屋顶', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });
  // 站到 B01 正门外 (50, 59.0)
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 59.0 });
  sim.step(0.05);

  const beforePrompt = sim.getActiveInteractionPrompt();
  assert.ok(beforePrompt && beforePrompt.kind === 'door' && !beforePrompt.disabled);

  // 未开门时全力往北推门，必须被挡在 z < 60 之外
  for (let i = 0; i < 10; i += 1) {
    sim.step(0.05, { moveWorldZ: 1 });
  }
  assert.ok(sim.player.position.z < 60.0, `关门态不得穿入 B01，当前 z=${sim.player.position.z}`);

  // 触发开门并连续狂按 E 5 次，验证仅计 1 次开启且门提示进入禁用态
  const firstOpen = sim.tryInteractNearest();
  assert.strictEqual(firstOpen.triggered, true);
  for (let spam = 0; spam < 5; spam += 1) {
    const again = sim.tryInteractNearest();
    assert.strictEqual(again.triggered, false);
  }
  const door = sim.buildingSystem.doorsByOpeningId.get('B01_SOUTH_BLAST_DOOR');
  assert.strictEqual(door.totalOpenTriggerCount, 1);

  // 推进 0.3s（未到 0.72 阈值）时仍阻挡，推进满 1.15s 后完全打开可顺利进入 B01 室内
  for (let i = 0; i < 6; i += 1) {
    sim.step(0.05, { moveWorldZ: 1 });
  }
  assert.ok(sim.player.position.z < 60.15, '推门前期防爆门仍应阻挡角色');

  for (let i = 0; i < 40; i += 1) {
    sim.step(0.05, { moveWorldZ: 1 });
  }
  assert.strictEqual(door.state, 'OPEN');
  assert.ok(sim.player.position.z > 63.0, `开门后应顺利进入 B01 室内，当前 z=${sim.player.position.z}`);
  const b01Atmo = sim.getAtmosphereSnapshot();
  assert.strictEqual(b01Atmo.activeBuildingId, 'B01');
  assert.strictEqual(b01Atmo.roofHiddenBuildingIds.includes('B01'), false, 'B01 覆土掩体不消隐屋顶');
});

test('TC-IO-03 & TC-IO-04 大帧 dt=0.5s 钳制防穿墙 + B04 东侧单向内锁暗门仅可从内部拔闩解锁', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });
  // 站到 B02 南实墙外侧 (22, 45.2)（避开 26 处南侧门洞）并以超大帧 dt=0.5s 连续撞墙 10 次
  sim.teleportPlayerToLogicalPosition({ x: 22, y: 0, z: 45.2 });
  for (let i = 0; i < 10; i += 1) {
    sim.step(0.5, { moveWorldZ: 1 });
  }
  assert.ok(sim.player.position.z < 46.0, `超大 dt 不得穿透 B02 实墙，当前 z=${sim.player.position.z}`);

  // B04 东侧单向暗门：从外部 (38.8, 28.0) 无法解锁
  sim.teleportPlayerToLogicalPosition({ x: 38.8, y: 0, z: 28.0 });
  sim.step(0.05);
  const outsideTry = sim.tryInteractDoor('B04_EAST_ONEWAY_DOOR');
  assert.strictEqual(outsideTry.triggered, false);
  assert.strictEqual(outsideTry.reason, 'locked_from_outside');

  // 从 B04 内部 (36.8, 28.0) 拔闩解锁成功
  sim.teleportPlayerToLogicalPosition({ x: 36.8, y: 0, z: 28.0 });
  sim.step(0.05);
  const insideTry = sim.tryInteractDoor('B04_EAST_ONEWAY_DOOR');
  assert.strictEqual(insideTry.triggered, true);
  assert.strictEqual(insideTry.action, 'unlock_one_way');
});

test('TC-IO-05 触发 75m 浮动原点漂移后建筑碰撞、门状态与已开宝箱状态零误差保持', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });
  // 先领取 B01 应急箱
  const claimed = sim.tryOpenVillageContainer('L_B01_CRATE', { immediate: true });
  assert.strictEqual(claimed.triggered, true);

  // 移动到触发原点漂移的位置，再返回钢骨村 (50, 50)
  sim.teleportPlayerToLogicalPosition({ x: 240, y: 0, z: 50 });
  sim.step(0.05);
  assert.ok(sim.worldStreaming.getSnapshot().totalOriginShiftCount >= 1);

  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 50 });
  sim.step(0.05);

  const b01Crate = sim.activeVillageContainers.get('L_B01_CRATE');
  assert.ok(b01Crate, '返回 0,0 区块后钢骨村容器应自动重建');
  assert.strictEqual(b01Crate.state, CONTAINER_STATES.OPENED_CLAIMED, '已开宝箱跨漂移与重加载不得重置');

  // 验证 B01 碰撞外框与当前渲染坐标系对齐
  const b01 = sim.buildingSystem.buildingsById.get('B01');
  const expectedOrigin = sim.worldStreaming.logicalToRenderPosition({ x: 0, y: 0, z: 0 });
  assert.ok(Math.abs(b01.outerBox.minX - (expectedOrigin.x + 44)) < 1e-4);
  assert.ok(Math.abs(b01.outerBox.minZ - (expectedOrigin.z + 60)) < 1e-4);
});

test('LootRewardTable.csv 与 4 风险池权重严格 = 100，确定性随机 100 次零漂移防 SL，防重复拾取且 3 连保底升蓝 +25 合金', () => {
  const rows = getAllLootRewards();
  const weightReport = validateLootWeightTables(rows);
  assert.strictEqual(weightReport.valid, true, `权重校验失败: ${weightReport.errors.join('; ')}`);
  assert.strictEqual(Object.keys(LOOT_RISK_POOL_WEIGHTS).length, 4);

  // 100 次同种子同容器确定性校验（天然防 SL）
  const baseline = resolveDeterministicContainerLoot({
    worldSeed: 20261206,
    chunkKey: '0,0',
    containerId: 'L_B03_SHELF_BOX',
    poolId: 'POOL_RUIN_MID',
    lootRewardRows: rows,
    pityCounter: 0,
  });
  for (let i = 0; i < 100; i += 1) {
    const repeat = resolveDeterministicContainerLoot({
      worldSeed: 20261206,
      chunkKey: '0,0',
      containerId: 'L_B03_SHELF_BOX',
      poolId: 'POOL_RUIN_MID',
      lootRewardRows: rows,
      pityCounter: 0,
    });
    assert.deepStrictEqual(repeat, baseline);
  }

  // 3 连空/白箱保底升蓝 +25 高熵合金并归零保底计数
  let forcedLowContainerId = null;
  for (let idx = 0; idx < 60; idx += 1) {
    const probe = resolveDeterministicContainerLoot({
      worldSeed: 20261206,
      chunkKey: '0,0',
      containerId: `PROBE_LOW_${idx}`,
      poolId: 'POOL_VILLAGE_LOW',
      lootRewardRows: rows,
      pityCounter: 0,
    });
    if (probe.baseRarityTier === 'EMPTY' || probe.baseRarityTier === 'COMMON') {
      forcedLowContainerId = `PROBE_LOW_${idx}`;
      break;
    }
  }
  assert.ok(forcedLowContainerId, 'POOL_VILLAGE_LOW 应可掷出 EMPTY 或 COMMON 样本');

  const pityResult = resolveDeterministicContainerLoot({
    worldSeed: 20261206,
    chunkKey: '0,0',
    containerId: forcedLowContainerId,
    poolId: 'POOL_VILLAGE_LOW',
    lootRewardRows: rows,
    pityCounter: 3,
  });
  assert.strictEqual(pityResult.pityTriggered, true);
  assert.strictEqual(pityResult.finalRarityTier, 'RARE');
  assert.strictEqual(pityResult.nextPityCounter, 0);
  assert.ok(pityResult.alloyReward >= PITY_BONUS_ALLOY, '保底升蓝必须附赠至少 +25 高熵合金');

  // 容器状态机（UNOPENED -> OPENING 0.45s -> OPENED_CLAIMED）防重复拾取
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });
  const startOpen = sim.tryOpenVillageContainer('L_B02_PARTS_CRATE');
  assert.strictEqual(startOpen.triggered, true);
  assert.strictEqual(startOpen.opening, true);
  // 开启途中再次触发被拒绝
  const duringOpen = sim.tryOpenVillageContainer('L_B02_PARTS_CRATE');
  assert.strictEqual(duringOpen.triggered, false);

  for (let i = 0; i < 12; i += 1) {
    sim.step(0.05);
  }
  const crate = sim.activeVillageContainers.get('L_B02_PARTS_CRATE');
  assert.strictEqual(crate.state, CONTAINER_STATES.OPENED_CLAIMED);
  const afterClaim = sim.tryOpenVillageContainer('L_B02_PARTS_CRATE');
  assert.strictEqual(afterClaim.triggered, false);
});

test('B03 猎犬伏击触发、B05 西侧斜坡登顶二层哨台解锁视野与 MK-4 正背甲弱点差异', () => {
  const sim = createWastelandCombatSimulation({ worldSeed: 20261206 });

  // 1) B03 中排箱开箱触发机械猎犬伏击
  const ambushClaim = sim.tryOpenVillageContainer('L_B03_SHELF_BOX', { immediate: true });
  assert.strictEqual(ambushClaim.triggered, true);
  assert.strictEqual(sim.getExplorationProgress().b03AmbushTriggered, true);
  assert.ok(sim.activeEnemies.has('hound_b03_ambush'), 'B03 中排箱应刷新伏击机械猎犬');

  // 2) B05 西侧斜坡顺畅攀升至二层哨台 (y=3.56m) 并解锁视野
  sim.teleportPlayerToLogicalPosition({ x: 65.2, y: 0, z: 22.4 });
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.05, { moveWorldX: 1 });
  }
  assert.ok(sim.player.position.y >= 3.4, `沿 B05 斜坡行走应登上 3.56m 二层哨台，当前 y=${sim.player.position.y}`);

  const towerClaim = sim.tryOpenVillageContainer('L_B05_TOWER_BOX', { immediate: true });
  assert.strictEqual(towerClaim.triggered, true);
  assert.strictEqual(sim.getExplorationProgress().b05TowerOutlookUnlocked, true);

  // 3) MK-4 正面减伤 vs 绕背 1.8x 弱点增伤（v0.2.3.0 MK-4 迁至青岩镇 2,0，B05 校准为残损钢牙猎犬）
  sim.teleportPlayerToLogicalPosition({ x: 236, y: 0, z: 52 });
  sim.step(0.016, {});
  const mk4 = sim.activeEnemies.get('mk4_qingyan_guard');
  assert.ok(mk4);
  mk4.facingYawRadians = 0; // 朝向 +Z
  const hpStart = mk4.health;
  // 从正面 (+Z) 攻击
  sim.player.position.x = mk4.position.x;
  sim.player.position.y = 0;
  sim.player.position.z = mk4.position.z + 1.8;
  sim.player.facingYawRadians = Math.PI;
  sim.triggerPlayerAttack(false);
  for (let i = 0; i < 8; i += 1) sim.step(0.05);
  const frontDamage = hpStart - mk4.health;

  // 从背后 (-Z) 攻击
  const hpBeforeBack = mk4.health;
  mk4.facingYawRadians = 0;
  sim.player.position.x = mk4.position.x;
  sim.player.position.z = mk4.position.z - 1.8;
  sim.player.facingYawRadians = 0;
  sim.player.actionState = 'idle';
  sim.player.energy = 100;
  sim.triggerPlayerAttack(false);
  for (let i = 0; i < 8; i += 1) sim.step(0.05);
  const backDamage = hpBeforeBack - mk4.health;

  assert.ok(
    backDamage > frontDamage * 2,
    `MK-4 绕背弱点伤害(${backDamage})应显著高于正面护盾伤害(${frontDamage})`
  );
});

test('正典红线与资产规范自检：严禁引用 06_B 霓虹图集，第一章无激光炮/非法地名，--no-commercial 零 404 门禁完备', () => {
  const loaderSource = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src/render/SharedVillageAssetLoader.js'),
    'utf8'
  );
  assert.ok(loaderSource.includes('__asset-availability.json'));
  assert.ok(loaderSource.includes('flipY = false'));
  assert.ok(loaderSource.includes('SRGBColorSpace'));
  assert.strictEqual(
    loaderSource.includes('PolygonMech_Texture_06_B'),
    false,
    '严禁引用高饱和霓虹图集 PolygonMech_Texture_06_B'
  );

  const lootCsv = fs.readFileSync(
    path.join(PROJECT_ROOT, 'content/data/LootRewardTable.csv'),
    'utf8'
  );
  assert.strictEqual(lootCsv.includes('燧石激光炮'), false, '第一章严禁投放初代燧石激光炮');
  assert.strictEqual(lootCsv.includes('安康'), false, '第一章严禁投放安康试药丧尸内容');
  assert.strictEqual(STEELBONE_CONTAINERS.length, 15);
});
