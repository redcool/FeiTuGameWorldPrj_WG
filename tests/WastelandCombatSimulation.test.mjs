// WastelandCombatSimulation.test.mjs — 《废土中的正义》OpenGame + Three.js 纯逻辑全链路单元测试。

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEATH_OPTIONS,
  ENEMY_COMBAT_STATES,
  createWastelandCombatSimulation,
  evaluateDeathDecisionOptions,
} from '../src/sim/WastelandCombatSimulation.js';
import { getEnemyDefinitionById, getScavengeDefinitionById } from '../src/data/WastelandDataRepository.js';

test('CSV 数值表与 Unity 标杆版完全一致（天启抹杀者/钢牙猎犬/白河Boss/4 处搜刮箱）', () => {
  assert.equal(getEnemyDefinitionById(1001)?.maxHealth, 60);
  assert.equal(getEnemyDefinitionById(1002)?.maxHealth, 45);
  assert.equal(getEnemyDefinitionById(1002)?.dropHighEntropyAlloy, 10);
  assert.equal(getEnemyDefinitionById(2001)?.maxHealth, 180);
  assert.equal(getEnemyDefinitionById(2001)?.isBoss, true);

  assert.equal(getScavengeDefinitionById(3001)?.highEntropyAlloyReward, 25);
  assert.equal(getScavengeDefinitionById(3004)?.highEntropyAlloyReward, 60);
});

test('翻滚无敌帧免疫伤害、近战击杀发放高熵合金、搜刮箱防重复刷取', () => {
  const sim = createWastelandCombatSimulation();
  assert.equal(sim.getCurrentRegionTitle(), '03 号掩体 · 后勤宿舍外围');

  // 翻滚无敌帧内免疫敌人攻击
  assert.equal(sim.triggerPlayerRoll(1, 0), true);
  sim.step(0.1, {});
  assert.equal(sim.tryApplyEnemyDamageToPlayer(80), false, '翻滚无敌帧期间必须免疫伤害');
  assert.equal(sim.player.health, 100);

  // 搜刮 3001 应急补给箱发放 +25 合金，二次搜刮必须被拒绝
  const alloyBefore = sim.player.highEntropyAlloyBalance;
  assert.equal(sim.tryScavengeNearestNode(3001), true);
  assert.equal(sim.player.highEntropyAlloyBalance, alloyBefore + 25);
  assert.equal(sim.tryScavengeNearestNode(3001), false);
  assert.equal(sim.player.highEntropyAlloyBalance, alloyBefore + 25);

  // 击杀 (0,0) 天启初级抹杀者（ID=1001，HP=60，掉落 15 合金）
  const hunter = sim.activeEnemies.get('hunter_0_0');
  assert.ok(hunter);
  sim.applyDamageToEnemy(hunter, 200);
  assert.equal(hunter.state, ENEMY_COMBAT_STATES.DEAD);
  assert.equal(sim.player.highEntropyAlloyBalance, alloyBefore + 25 + 15);
});

test('跨区块流式加载废墟公路与钢牙猎犬，并触发原点漂移保持逻辑坐标精确', () => {
  const sim = createWastelandCombatSimulation();
  const events = [];
  sim.on('regionChanged', (payload) => events.push(payload.regionTitle));

  // 传送至区块 (1,0) 废墟公路
  sim.teleportPlayerToLogicalPosition({ x: 150, y: 0, z: 50 });
  assert.equal(sim.getCurrentRegionTitle(), '废墟公路 · 废车阵');
  assert.ok(events.includes('废墟公路 · 废车阵'));
  assert.ok(sim.worldStreaming.getSnapshot().totalOriginShiftCount >= 1);

  const hound = sim.activeEnemies.get('hound_1_0');
  assert.ok(hound, '废墟公路区块必须生成钢牙猎犬 (ID=1002)');
  assert.equal(hound.maxHealth, 45);
  assert.equal(hound.isQuadrupedHound, true);
});

test('双模式适中难度死亡策略全分支闭环（野外机甲合金复活 + 白河Boss重来与蛰伏）', () => {
  const sim = createWastelandCombatSimulation();

  // 1. 野外徒步禁用原地复活；切换机甲且合金充足后允许花费 50 原地复活
  const footOptions = evaluateDeathDecisionOptions({
    encounterMode: 'FieldExploration',
    isPilotingMech: false,
    highEntropyAlloyBalance: 100,
  });
  assert.equal(footOptions[0].isAvailable, false);

  sim.setMechPilotMode(true);
  sim.teleportPlayerToLogicalPosition({ x: 75, y: 0, z: 48 });
  const beforePos = sim.getPlayerLogicalPosition();
  assert.equal(sim.tryApplyEnemyDamageToPlayer(500), true);
  assert.equal(sim.getDeathDecisionState().isOpen, true);
  assert.equal(sim.trySelectDeathOption(DEATH_OPTIONS.REVIVE_WITH_ALLOY), true);
  assert.equal(sim.player.highEntropyAlloyBalance, 50);
  assert.equal(sim.player.health, sim.player.maxHealth);
  assert.ok(Math.abs(sim.getPlayerLogicalPosition().x - beforePos.x) < 1.5);

  // 2. 前往区块 (2,1) 白河断桥 Boss 战，验证“重来”重置 Boss 血量与“蛰伏”返回 03 号掩体
  sim.teleportPlayerToLogicalPosition({ x: 250, y: 0, z: 152 });
  sim.step(0.05, {});
  const bossStatus = sim.getActiveBossStatus();
  assert.ok(bossStatus, '进入白河断桥半径内应激活 Boss 遭遇战');
  assert.equal(bossStatus.maxHealth, 180);

  const bossEnemy = sim.activeEnemies.get('boss_baihe_2_1');
  sim.applyDamageToEnemy(bossEnemy, 50);
  assert.ok(bossEnemy.health < 180);

  // 清除无敌保护后触发 Boss 战死亡
  sim.player.postHitInvulnerabilitySeconds = 0;
  assert.equal(sim.tryApplyEnemyDamageToPlayer(500), true);
  assert.equal(sim.getDeathDecisionState().encounterMode, 'BossChallenge');

  // 选“重来”：Boss 满血重置
  assert.equal(sim.trySelectDeathOption(DEATH_OPTIONS.RETRY_BOSS), true);
  assert.equal(bossEnemy.health, 180);
  assert.ok(sim.getActiveBossStatus());

  // 再次死亡选“蛰伏”：和平退出 Boss 战并回到 03 号掩体 (50, 55.8)
  sim.player.postHitInvulnerabilitySeconds = 0;
  assert.equal(sim.tryApplyEnemyDamageToPlayer(500), true);
  assert.equal(sim.trySelectDeathOption(DEATH_OPTIONS.RETREAT_LAY_LOW), true);
  assert.equal(sim.getActiveBossStatus(), null);
  const backAtShelter = sim.getPlayerLogicalPosition();
  assert.ok(Math.abs(backAtShelter.x - 50) < 2.0);
  assert.ok(Math.abs(backAtShelter.z - 55.8) < 2.0);
});
