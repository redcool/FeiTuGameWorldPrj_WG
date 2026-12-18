// SelfPlayV0211Regression.test.mjs — v0.2.1.1 自玩挑毛病全量消杀（SP-01 ~ SP-12）纯逻辑与源码契约回归单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_EAST_GATE_WINGS,
  STEELBONE_LADDERS,
  STEELBONE_MEMORIAL_POINT,
  STEELBONE_PROLOGUE_NPCS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { createThirdPersonFollowCamera } from '@ft/engine/animation/character-camera-rig/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-SP-01 B04 室内隔墙交互阻断：站在 B04 室内 (34.4, 32.0) 严禁弹出墙外陈姐交互提示，走出门外后恢复可交互', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 1. 站到 B04 诊所北墙内侧 (34.4, 0, 32.0)，距墙外陈姐 (34.4, 34.0) 仅 2.0m 但隔着实心北墙 (z∈[32.4, 33.0])
  sim.teleportPlayerToLogicalPosition({ x: 34.4, y: 0, z: 32.0 });
  sim.step(0.016, {});

  const insidePrompt = sim.getActiveInteractionPrompt();
  assert.notEqual(
    insidePrompt?.id,
    'npc_chenjie',
    'B04 室内隔着实心北墙时严禁触发墙外陈姐交互提示'
  );
  const insideTry = sim.tryInteractNearest();
  assert.notEqual(
    insideTry?.npc?.npcId,
    'npc_chenjie',
    'B04 室内隔墙按 E 严禁触发墙外陈姐对话'
  );

  // 2. 走出 B04 北门来到墙外 (34.4, 0, 34.8)（与陈姐无墙体遮挡），应正常弹出陈姐交互提示
  sim.teleportPlayerToLogicalPosition({ x: 34.4, y: 0, z: 34.8 });
  sim.step(0.016, {});
  const outsidePrompt = sim.getActiveInteractionPrompt();
  assert.equal(outsidePrompt?.kind, 'npc');
  assert.equal(outsidePrompt?.id, 'npc_chenjie', '墙外无遮挡时应正常交互陈姐');
});

test('TC-SP-03 室内靠门小角度旋转相机回归：B01 (49, 62) 右转 22° 时相机距离 >= 1.15m 且严禁触发主角隐身', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 打开 B01 南侧防爆门并进入室内靠门位置 (49, 62)
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 59.5 });
  sim.tryInteractDoor('B01_SOUTH_BLAST_DOOR');
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.05, {});
  }

  sim.teleportPlayerToLogicalPosition({ x: 49, y: 0, z: 62.0 });
  for (let i = 0; i < 10; i += 1) {
    sim.step(0.05, {});
  }

  // 对齐 WastelandSceneRenderer 的最新相机防穿墙参数（minPullback=1.2m, nearHide=0.55m）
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
    collisionProbeRadiusMeters: 0.22,
    collisionMarginMeters: 0.25,
    minPullbackDistanceMeters: 1.2,
    nearFadeStartDistanceMeters: 0.75,
    nearHideDistanceMeters: 0.55,
    initialYawRadians: 0,
    initialPitchRadians: 0.34,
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

  // 右转 22°（约 0.384 rad）并步进 10 帧，断言视距保底 >= 1.15m 且 shouldHideCharacter === false
  followCam.setOrbitAngles((22 * Math.PI) / 180, 0.34);
  let snap = null;
  for (let i = 0; i < 10; i += 1) {
    snap = followCam.update(0.016, { position: sim.player.position });
  }
  assert.ok(snap.currentDistance >= 1.15, `室内靠门转镜头视距不应压进 1.15m 内，实测 ${snap.currentDistance}`);
  assert.equal(snap.shouldHideCharacter, false, '室内靠门转镜头严禁隐藏主角变空景第一人称');
});

test('TC-SP-04 B03 蟑螂不嵌货架 & 探测犬远离王大爷零叠模（含巡逻 5 秒防穿透）', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const b03 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B03');
  const shelves = b03.interiorObstacles.filter((obs) => obs.id.includes('shelf'));
  const wangGuard = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_wang_guard');

  // 1. 出生即校验 B03 三只辐射蟑螂完全位于货架 AABB 外
  for (const roachId of ['roach_b03_1', 'roach_b03_2', 'roach_b03_3']) {
    const roach = sim.activeEnemies.get(roachId);
    assert.ok(roach, `缺少 ${roachId}`);
    for (const shelf of shelves) {
      const insideShelf =
        roach.position.x >= shelf.minX - roach.collisionRadiusMeters + 0.02 &&
        roach.position.x <= shelf.maxX + roach.collisionRadiusMeters - 0.02 &&
        roach.position.z >= shelf.minZ - roach.collisionRadiusMeters + 0.02 &&
        roach.position.z <= shelf.maxZ + roach.collisionRadiusMeters - 0.02;
      assert.equal(insideShelf, false, `${roachId} 不得嵌入货架 ${shelf.id}`);
    }
  }

  // 2. 探测犬出生点及巡逻 5 秒后始终与王大爷保持 >= 6m 安全距离
  const hound = sim.activeEnemies.get('hound_b05_guard');
  assert.ok(hound, '缺少 hound_b05_guard');
  const initialDist = Math.hypot(
    hound.position.x - wangGuard.localPosition.x,
    hound.position.z - wangGuard.localPosition.z
  );
  assert.ok(initialDist >= 6.0, `hound_b05_guard 初始距王大爷应 >= 6m，实测 ${initialDist.toFixed(2)}m`);

  for (let i = 0; i < 100; i += 1) {
    sim.step(0.05, {});
  }
  const afterPatrolDist = Math.hypot(
    hound.position.x - wangGuard.localPosition.x,
    hound.position.z - wangGuard.localPosition.z
  );
  assert.ok(afterPatrolDist >= 6.0, `hound_b05_guard 巡逻后仍应远离王大爷 >= 6m，实测 ${afterPatrolDist.toFixed(2)}m`);
});

test('TC-SP-05 & SP-06 东门人物不穿模 + 南北隔离翼墙不可绕行 + B05 铁梯距西斜坡 >= 5m', () => {
  const zhang = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_zhang_yuan');
  const woman = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_traveler_woman');
  assert.ok(STEELBONE_EAST_EXIT_GATE.position.x - zhang.localPosition.x >= 5.0, '张远距东门中心应 >= 5m 防穿模');
  assert.ok(STEELBONE_EAST_EXIT_GATE.position.x - woman.localPosition.x >= 5.0, '女流民距东门中心应 >= 5m 防穿模');
  assert.equal(STEELBONE_EAST_GATE_WINGS.length, 2, '东门南北应具备实体隔离翼墙');

  // 验证锁定态与翼墙阻挡：尝试在南翼 z=16 处强行穿越 x=92.5 会被实体推回
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.teleportPlayerToLogicalPosition({ x: 91.2, y: 0, z: 16.0 });
  for (let i = 0; i < 25; i += 1) {
    sim.step(0.05, { moveWorldX: 1, moveWorldZ: 0 });
  }
  assert.ok(sim.getPlayerLogicalPosition().x < 91.8, '东门南翼围栏应严格阻挡玩家绕行出村');

  // 验证 B05 铁梯已北移避开西斜坡 [21.2..23.2] 与西铁门 [24.7..27.3]
  const b05 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B05');
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  assert.ok(
    b05Ladder.basePos.z - b05.upperPlatform.rampBox.maxZ >= 5.0,
    `B05 铁梯应远离西斜坡 >= 5m，实测 ${(b05Ladder.basePos.z - b05.upperPlatform.rampBox.maxZ).toFixed(2)}m`
  );
});

test('TC-SP-12 林烈石碑解锁东门后提示立即消失且学习进度封口为 7/7', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 推进至张远抵达
  sim.spotOpticsTargetById('spot_east_traps');
  sim.spotOpticsTargetById('spot_ne_smoke_recon');
  sim.spotOpticsTargetById('spot_zhangyuan_party');
  assert.equal(sim.worldSave.flags.FLAG_ZHANGYUAN_ARRIVED, true);

  // 站在林烈石碑前：解锁前应显示致意提示
  sim.teleportPlayerToLogicalPosition({
    x: STEELBONE_MEMORIAL_POINT.localPosition.x,
    y: 0,
    z: STEELBONE_MEMORIAL_POINT.localPosition.z - 1.2,
  });
  sim.step(0.016, {});
  const beforePrompt = sim.getActiveInteractionPrompt();
  assert.equal(beforePrompt?.kind, 'memorial');

  // 按 E 致意解锁东门
  const saluteOutcome = sim.tryInteractNearest();
  assert.equal(saluteOutcome.triggered, true);
  assert.equal(sim.worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED, true);

  // 下一帧：石碑交互提示必须消失，且学习进度封口 7/7
  sim.step(0.016, {});
  const afterPrompt = sim.getActiveInteractionPrompt();
  assert.notEqual(afterPrompt?.kind, 'memorial', '东门解锁后林烈石碑提示必须自动消失');
  const prologueSnap = sim.getPrologueSnapshot();
  assert.equal(prologueSnap.completedActionCount, 7, '启程完成后学习计数应封口为 7/7');
  assert.equal(prologueSnap.totalActionCount, 7);
});

test('TC-SP-02/08/09/10/11 源码契约回归：手机摇杆/按键、光学隐藏奖卡、全池化特效与张远去特警模型', () => {
  const html = fs.readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(PROJECT_ROOT, 'style.css'), 'utf8');
  const mainJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8') + '\n' + fs.readFileSync(path.join(PROJECT_ROOT, 'src/core/PlayerInputBootstrap.js'), 'utf8');
  const rendererJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  const loaderJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SharedVillageAssetLoader.js'), 'utf8');
  const poiJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/ExteriorWorldPoiBuilder.js'), 'utf8');

  // SP-02 -> v0.5.0.0 决策 #77：旧 6 钮壳与 FloatingJoystickListener 已退役，改由 FTEngine TouchSingleButtonOverlay 统一接管
  assert.equal(html.includes('id="mobile-joystick-zone"'), false);
  assert.equal(html.includes('id="btn-touch-attack-light"'), false);
  assert.equal(mainJs.includes('createFloatingJoystickListener'), false);
  assert.ok(mainJs.includes('createTouchSingleButtonOverlay'));
  assert.ok(mainJs.includes("'0.5.2.0'"));

  // SP-09 开镜态强制隐藏 .loot-toast
  assert.ok(css.includes('#game-root.optics-active .loot-toast'), 'optics-active 必须隐藏 .loot-toast');
  assert.equal(/backdrop-filter\s*:/i.test(css), false, '严禁使用高开销 backdrop-filter 属性');

  // SP-08 斩击与冲击波全池化（运行期 spawn 函数体内无 new THREE.RingGeometry）
  assert.ok(rendererJs.includes('createSlashArcPool'));
  assert.ok(rendererJs.includes('createShockwaveRingPool'));
  const slashBody = rendererJs.slice(
    rendererJs.indexOf('spawnSlashArcEffect('),
    rendererJs.indexOf('spawnGroundShockwaveRing(')
  );
  const ringBody = rendererJs.slice(
    rendererJs.indexOf('spawnGroundShockwaveRing('),
    rendererJs.indexOf('addCameraShakeTrauma(')
  );
  assert.equal(slashBody.includes('new THREE.RingGeometry'), false, 'spawnSlashArcEffect 严禁运行期动态 new RingGeometry');
  assert.equal(ringBody.includes('new THREE.RingGeometry'), false, 'spawnGroundShockwaveRing 严禁运行期动态 new RingGeometry');

  // SP-10 张远不再使用蒙面特警模型 + 1,0 远景存在 3 人旅行者剪影
  assert.equal(loaderJs.includes('SM_Chr_Soldier_Male_01.glb'), false, '张远严禁使用蒙面特警模型');
  assert.ok(poiJs.includes('zhangyuan_distant_party'), '1,0 远景应挂载 3 人旅行者剪影');
});
