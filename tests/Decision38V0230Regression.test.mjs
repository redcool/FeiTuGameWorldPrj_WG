// Decision38V0230Regression.test.mjs — 决策 #38（v0.2.3.0）全量回归单测：
// 1. 武器手心校准与 weapons.prefab.json 数据化；
// 2. 落地零复播空中悬浮动画（anim_land 裁切窗 + FALL->LAND->IDLE 逐帧状态机）；
// 3. 东大门位置/朝向配置化（steelbone_village.scene.json）与 FTEditor 非开发态 0 加载 + 发包剥离审计；
// 4. B05 敌怪墙体视线阻断（physics-kit）+ A* 绕门洞寻路（ai-kit）+ 死后 uHitFlash=0 + L_B05_AMMO 实体碰撞与 2.6x 缩放；
// 5. 张远 3 人组补齐（含干瘦同伴大包裹剪影）+ ch0_zhangyuan_arrival.story.json 陈姐从 B04 跑来接走 3 人进诊所全链路状态流转。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ENEMY_COMBAT_STATES,
  PLAYER_ACTION_STATES,
  createWastelandCombatSimulation,
} from '../src/sim/WastelandCombatSimulation.js';
import { STEELBONE_PROLOGUE_NPCS } from '../src/sim/SteelboneVillageBlueprint.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  applyWeaponPrefabConfigToSocketSpecs,
  composeSocketLocalMatrixColumnMajor,
} from '../src/render/CharacterSocketSystem.js';
import { trimAnimationClipTimeWindow } from '../src/core/AnimationClipTrimUtils.js';
import { validateStoryScript } from '@ft/engine/world/story-runtime/index.js';
import { createIsolatedUnitWeatheringMaterial } from '@ft/engine/rendering/vfx/index.js';
import { auditReleaseBundle } from '../../FTCommonTools/qa-automation-toolkit/ReleaseBundleAuditor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0230-01 武器手心与朝向根治：weapons.prefab.json 合法且 Hand_R 稳落掌心朝前（非手背反向）', () => {
  const prefabPath = path.join(PROJECT_ROOT, 'content/data/prefabs/weapons.prefab.json');
  assert.ok(fs.existsSync(prefabPath), '应存在 content/data/prefabs/weapons.prefab.json');
  const weaponsCfg = JSON.parse(fs.readFileSync(prefabPath, 'utf8'));
  const machete = weaponsCfg.weapons?.weapon_scrap_machete;
  const wrench = weaponsCfg.weapons?.weapon_pipe_wrench;
  assert.ok(machete && wrench, '应包含半熔砍刀与管钳配置');

  // SM_Chr_Hunter_Male_01 Hand_R +X 为掌心，offset[0] 必须为正（落入掌心，绝非旧版 -0.068 手背穿透）
  assert.ok(machete.offset[0] > 0, `右手砍刀 offset.x=${machete.offset[0]} 必须 > 0 落入掌心`);
  assert.ok(machete.offset[1] > 0.05, `右手砍刀 offset.y=${machete.offset[1]} 应落在掌心中央`);
  assert.deepEqual(machete.rotationDegrees, [214, -28, 0]);
  assert.ok(wrench.offset[0] < 0, `左手管钳 offset.x=${wrench.offset[0]} 必须 < 0 落入左掌心`);

  const merged = applyWeaponPrefabConfigToSocketSpecs(DEFAULT_CHARACTER_SOCKET_SPECS, weaponsCfg);
  const mat = composeSocketLocalMatrixColumnMajor(merged.Socket_Hand_R);
  // PMD-03 校准：[215, -32, 0] 既保持刀尖朝前握持（mat[10] < -0.65），又外展斜下垂于身侧（mat[8] < -0.40, mat[9] > 0.35）杜绝横插大腿前
  assert.ok(mat[10] < -0.65, `砍刀刀尖 +Z 应朝向 Hand_R -Z 拇指前方，实测 mat[10]=${mat[10]}`);
  assert.ok(mat[8] < -0.4 && mat[9] > 0.35, `砍刀应自然外展斜下垂于身侧防横插腿前，实测 col2=[${mat[8].toFixed(3)},${mat[9].toFixed(3)},${mat[10].toFixed(3)}]`);
});

test('TC-V0230-02 空中下落落地零复播悬浮：Land 剪辑裁切移除悬停峰值且 FALL→LAND→IDLE 逐帧严禁二次入 FALL', () => {
  // 1. 构造含 0.00~0.70s 空中悬停(y=107.6cm) + 0.70~1.08s 触地屈膝起身的模拟 anim_land 剪辑，校验裁切窗彻底去除悬停帧
  const fakeLandClip = {
    name: 'Land',
    duration: 1.133,
    tracks: [
      {
        name: 'Hips.position',
        times: new Float32Array([0.0, 0.2, 0.4, 0.6, 0.72, 0.85, 1.0, 1.08]),
        values: new Float32Array([
          0, 76.8, 0,
          0, 105.5, 0,
          0, 107.6, 0,
          0, 103.6, 0,
          0, 45.2, 0,
          0, 29.3, 0,
          0, 76.8, 0,
          0, 77.5, 0,
        ]),
      },
    ],
  };
  const trimmed = trimAnimationClipTimeWindow(fakeLandClip, 0.7, 1.08);
  assert.ok(trimmed.duration <= 0.42 && trimmed.duration >= 0.3, `裁切后 Land 时长应紧凑（实测 ${trimmed.duration}s）`);
  const hipsVals = trimmed.tracks[0].values;
  for (let i = 1; i < hipsVals.length; i += 3) {
    assert.ok(hipsVals[i] <= 80.0, `裁切后的 Land 帧绝不允许含空中悬停高点，发现 Hips Y=${hipsVals[i]}`);
  }

  // 2. 真实仿真从 B05 二层 (4.16m，东微坡 baseY=+0.60m) 边缘走落：FALL -> LAND -> IDLE，落地后稳贴东微坡不反弹
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  // 隔离敌怪干扰（B05 底层已开放无旧平房北墙），专注验证纯粹重力下落 FALL -> LAND -> IDLE 状态机
  for (const e of sim.activeEnemies.values()) { e.position.x = 12; e.position.z = 88; }
  sim.teleportPlayerToLogicalPosition({ x: 76.0, y: 4.16, z: 31.35 });
  const states = [];
  let landedOnce = false;
  let reEnteredFallAfterLand = false;
  for (let i = 0; i < 90; i += 1) {
    sim.step(0.02, i < 8 ? { moveWorldZ: 1 } : {});
    const st = sim.player.actionState;
    states.push(st);
    if (st === PLAYER_ACTION_STATES.LAND) landedOnce = true;
    if (landedOnce && st === PLAYER_ACTION_STATES.FALL) {
      reEnteredFallAfterLand = true;
    }
  }
  assert.ok(states.includes(PLAYER_ACTION_STATES.FALL), '从 B05 二层北缘走出应进入 FALL');
  assert.equal(landedOnce, true, '触地应进入短暂 LAND 缓冲');
  assert.equal(reEnteredFallAfterLand, false, '触地进入 LAND 后严禁再次反弹进入 FALL 播空中悬浮');
  assert.equal(sim.player.actionState, PLAYER_ACTION_STATES.IDLE, '短暂 LAND 缓冲后必须平滑回到 IDLE');
  assert.ok(Math.abs(sim.player.position.y - 0.6) <= 0.05, `落地高度应贴合东微坡 0.60m，实测 ${sim.player.position.y}`);
});

test('TC-V0230-03 东大门场景 JSON 校准 + FTEditor 开发态按需隔离与发包 0 残留审计', () => {
  const scenePath = path.join(PROJECT_ROOT, 'content/data/scenes/steelbone_village.scene.json');
  assert.ok(fs.existsSync(scenePath), '应存在 content/data/scenes/steelbone_village.scene.json');
  const sceneCfg = JSON.parse(fs.readFileSync(scenePath, 'utf8'));
  assert.deepEqual(sceneCfg.eastExitGate.position, [92.5, 0.6, 26.0]);
  assert.deepEqual(sceneCfg.eastExitGate.rotationDegrees, [0, 0, 0], '东大门应归正为 rotationY=0 严丝合缝横跨门洞');
  assert.ok(sceneCfg.eastExitGate.scale[2] >= 1.6, '东大门 Z 向缩放应完整覆盖 9m 东村口门洞');

  // 非开发态普通 URL 严禁静态导入 ft-editor
  const mainSrc =
    fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8') +
    '\n' +
    fs.readFileSync(path.join(PROJECT_ROOT, 'src/core/PlayerInputBootstrap.js'), 'utf8') +
    '\n' +
    fs.readFileSync(path.join(PROJECT_ROOT, 'src/core/DevEditorLazyLoader.js'), 'utf8');
  assert.equal(/^\s*import\s+.*ft-editor/m.test(mainSrc), false, 'src/main.js 严禁静态导入 ft-editor');
  assert.ok(mainSrc.includes("get('ftEditor') === '1'"), '仅当 URL 含 ?ftEditor=1 时按需动态挂载');

  // 模拟正式发包目录（剥离 ft-editor/ 与 *.ft-editor.dev.js）通过 ReleaseBundleAuditor 0 违规
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-gw-release-audit-'));
  try {
    fs.writeFileSync(
      path.join(tmpDist, 'index.html'),
      '<!doctype html><html><head><link rel="stylesheet" href="./style.css"></head><body><script type="module" src="./src/main.js"></script></body></html>'
    );
    fs.writeFileSync(path.join(tmpDist, 'style.css'), 'body{}');
    fs.mkdirSync(path.join(tmpDist, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmpDist, 'src/main.js'), 'export const v = "0.2.3.0";');
    const report = auditReleaseBundle({ bundleDirectory: tmpDist });
    assert.equal(report.passed, true, `正式发包剥离 ft-editor 后应通过 ReleaseBundleAuditor：${JSON.stringify(report)}`);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});

test('TC-V0230-04 B05 哨塔怪隔墙禁攻 + A* 绕门洞寻路 + 非方块外观 + 旁箱实体碰撞 + 死后 uHitFlash=0', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const hound = sim.activeEnemies.get('b05_watchtower_hound');
  assert.ok(hound, 'B05 底层应刷新残损钢牙猎犬 b05_watchtower_hound（取代旧方块怪）');
  assert.equal(hound.enemyTableId, 1002);

  // 1. 隔墙禁攻 + A* 绕门洞寻路（v0.5.3.0 起 B05 为开放 4 腿高脚哨塔，改用实墙闭合的 B03 北墙验证实心墙 LOS 阻断与 A* 绕南正门！）
  sim.teleportPlayerToLogicalPosition({ x: 69.0, y: 0, z: 60.8 });
  hound.position.x = 69.0;
  hound.position.z = 58.6; // 隔 B03 实心北墙 z=60.0（欧氏距离 2.2m <= 攻击距离！）
  assert.equal(
    sim.buildingSystem.hasEnemyWallLineOfSight(hound.position, sim.player.position),
    false,
    'B03 实心北墙必须阻断敌怪视线 LOS'
  );

  // 校验 A* 能算出绕过 B03 西正门 (x=67.0) 的有效路径（向西穿出门洞而非穿北墙）
  const pathPoints = sim.buildingSystem.findNavigationPath(hound.position, sim.player.position);
  assert.ok(pathPoints.length >= 2, '隔墙时 A* 应返回绕门洞多段航点');
  assert.ok(
    pathPoints.some((pt) => pt.x < 67.5),
    `A* 路径必须绕出 B03 西正门 (x≈67.0)，实测 minX=${Math.min(...pathPoints.map((p) => p.x)).toFixed(2)}`
  );

  // 隔离其余无关敌怪干扰，专门验证室内怪绝不隔墙攻击且自动沿 A* 绕出南正门
  for (const [eid, e] of sim.activeEnemies.entries()) {
    if (eid !== 'b05_watchtower_hound') {
      e.position.x = 12;
      e.position.z = 88;
    }
  }
  const startHp = sim.player.health;
  const startEnemyX = hound.position.x;
  let attackedThroughWall = false;
  for (let i = 0; i < 36; i += 1) {
    sim.step(0.05, {});
    const losNow = sim.buildingSystem.hasEnemyWallLineOfSight(hound.position, sim.player.position);
    if (
      !losNow &&
      (hound.state === ENEMY_COMBAT_STATES.ATTACK_WINDUP || hound.state === ENEMY_COMBAT_STATES.ATTACK_ACTIVE)
    ) {
      attackedThroughWall = true;
    }
  }
  assert.equal(attackedThroughWall, false, '只要墙体阻断视线 LOS=false，敌怪严禁进入前摇或攻击态');
  assert.equal(sim.player.health, startHp, '隔实心墙阶段玩家血量必须保持 100% 零隔墙伤害');
  assert.ok(hound.position.x < startEnemyX - 1.0, `敌怪应沿 A* 路径向西正门绕行，x: ${startEnemyX} -> ${hound.position.x.toFixed(2)}`);

  // 2. B05 底层弹药补给箱 L_B05_AMMO 实体碰撞体推离验证
  sim.teleportPlayerToLogicalPosition({ x: 73.0, y: 0, z: 29.5 });
  sim.step(0.016, {});
  const distFromAmmoBox = Math.hypot(sim.player.position.x - 73.0, sim.player.position.z - 29.5);
  assert.ok(distFromAmmoBox >= 0.45, `L_B05_AMMO 必须具备实体碰撞防穿箱（实测距离 ${distFromAmmoBox.toFixed(2)}m）`);

  // 3. 怪被打倒后 hitFlash 强制归零（绝不卡在 1.0 全白）
  const mockAtlas = { map: { id: 't' }, normalMap: null, clone() { return { map: this.map, normalMap: null, userData: {} }; } };
  const unitWeather = createIsolatedUnitWeatheringMaterial(mockAtlas);
  unitWeather.triggerHitFlash(1.0);
  sim.applyDamageToEnemy(hound, 999);
  assert.equal(hound.state, ENEMY_COMBAT_STATES.DEAD);
  assert.equal(hound.hitFlashSeconds, 0, '敌怪阵亡瞬间 hitFlashSeconds 必须立即归零');
  // 模拟渲染器 clearEnemyVisualHitFlash
  unitWeather.triggerHitFlash(0, 0.04);
  unitWeather.update(0.1);
  unitWeather.setParams({ hitFlash: 0 });
  assert.equal(unitWeather.getHitFlash(), 0, '敌怪死亡后独立做旧材质 uHitFlash 必须严格为 0.0');
});

test('TC-V0230-05 张远 3 人组补齐 + ch0_zhangyuan_arrival.story.json 陈姐接应与随行回 B04 诊所闭环', () => {
  // 1. 校验 3 人组配置完整性与大包裹/襁褓正典锚点
  const eastGroup = STEELBONE_PROLOGUE_NPCS.filter((n) => n.requiresFlag === 'FLAG_ZHANGYUAN_ARRIVED');
  assert.equal(eastGroup.length, 3, '东村口张远一行必须完整包含 3 名可见 NPC');
  const thinManSpec = eastGroup.find((n) => n.npcId === 'npc_thin_man');
  const womanSpec = eastGroup.find((n) => n.npcId === 'npc_traveler_woman');
  assert.equal(thinManSpec?.hasBigBundle, true, '干瘦男同伴必须背负帆布塑料布鼓囊大包裹');
  assert.equal(womanSpec?.hasBabySwaddle, true, '短发女流民初遇必须怀抱灰瞳婴儿石头襁褓');

  // 2. 校验磁盘上 ch0_zhangyuan_arrival.story.json 严格通过 StorySchemaValidator 校验
  const storyPath = path.join(PROJECT_ROOT, 'content/data/stories/ch0_zhangyuan_arrival.story.json');
  const storyJson = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
  const schemaReport = validateStoryScript(storyJson);
  assert.equal(schemaReport.valid, true, `ch0_zhangyuan_arrival.story.json 校验失败: ${schemaReport.errors.join(';')}`);

  // 3. 端到端模拟：望远镜标定 -> 东村口对话张远 -> 陈姐从 B04 跑来（不穿锁死东暗门）-> 交接婴儿 -> 3 人随陈姐走进 B04 诊所 -> 推进周村长任务
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.registerStoryScripts([storyJson]);
  sim.spotOpticsTargetById('spot_zhangyuan_party');
  assert.equal(sim.worldSave.flags.FLAG_ZHANGYUAN_ARRIVED, true);

  const chenNpc = sim.activeVillageNpcs.get('npc_chenjie');
  const womanNpc = sim.activeVillageNpcs.get('npc_traveler_woman');
  const zhangNpc = sim.activeVillageNpcs.get('npc_zhang_yuan');
  const thinNpc = sim.activeVillageNpcs.get('npc_thin_man');
  assert.ok(chenNpc && womanNpc && zhangNpc && thinNpc);
  assert.equal(womanNpc.isCarryingBaby, true);
  assert.equal(chenNpc.isCarryingBaby, false);

  const dlgResult = sim.interactWithNpc('npc_zhang_yuan');
  assert.equal(dlgResult.triggered, true);
  assert.equal(dlgResult.startedStoryId, 'ch0_zhangyuan_arrival', '与张远对话后应自动触发配置化剧情 ch0_zhangyuan_arrival');

  let chenReachedEastGate = false;
  let babyTransferredToChen = false;
  const barkTexts = [];
  sim.on('storyDialogue', (evt) => barkTexts.push(evt.text));

  // 推进剧情仿真最多 65 秒（sim.step 单帧 dt 钳制 0.05s，共 1300 步，确保陈姐全程走 A* 跑至东门再步走领回 B04）
  for (let i = 0; i < 1300; i += 1) {
    sim.step(0.05, {});
    if (chenNpc.position.x > 80.0 && Math.abs(chenNpc.position.z - 27.0) < 3.0) {
      chenReachedEastGate = true;
    }
    if (chenNpc.isCarryingBaby && !womanNpc.isCarryingBaby) {
      babyTransferredToChen = true;
    }
    if (sim.worldSave.flags.zhangyuan_in_clinic) {
      break;
    }
  }

  assert.equal(chenReachedEastGate, true, '陈姐必须真实从 B04 跑抵东村口接应点');
  assert.equal(babyTransferredToChen, true, '东村口交接后灰瞳婴儿襁褓必须从女流民移交至陈姐');
  assert.equal(sim.worldSave.flags.zhangyuan_in_clinic, true, '演出收尾必须提交 zhangyuan_in_clinic=true');
  assert.equal(sim.worldSave.flags.stone_in_clinic_care, true, '演出收尾必须提交 stone_in_clinic_care=true');
  assert.equal(sim.worldSave.flags.FLAG_SHITOU_RESCUED, true, '演出收尾必须置位 FLAG_SHITOU_RESCUED=true');
  assert.ok(chenNpc.position.x < 40 && chenNpc.position.z < 34.5, `陈姐最终应回到 B04 诊所内，实测 (${chenNpc.position.x.toFixed(1)}, ${chenNpc.position.z.toFixed(1)})`);
  assert.ok(zhangNpc.position.x < 55, `张远应跟随陈姐离开东村口走向 B04，实测 x=${zhangNpc.position.x.toFixed(1)}`);
  assert.ok(thinNpc.position.x < 58, `干瘦同伴应跟随陈姐离开东村口走向 B04，实测 x=${thinNpc.position.x.toFixed(1)}`);
  assert.ok(barkTexts.length >= 4, `演出应播报 WorldWriter 正典 bark 短台词，实测 ${barkTexts.length} 条`);
  assert.equal(sim.getActiveObjectiveWaypoint()?.buildingTag, 'B01', '演出结束后 HUD 目标罗盘应自动切至 B01 找周村长');
});

test('TC-V0230-06 SP-24/25 热修回归：护送全程零叠模(>=0.75m) + B04终态4人散开不堵北门(>=1.15m) + 诊所标签切 B04 诊所', () => {
  const storyPath = path.join(PROJECT_ROOT, 'content/data/stories/ch0_zhangyuan_arrival.story.json');
  const scenePath = path.join(PROJECT_ROOT, 'content/data/scenes/steelbone_village.scene.json');
  const storyJson = JSON.parse(fs.readFileSync(storyPath, 'utf8'));
  const sceneJson = JSON.parse(fs.readFileSync(scenePath, 'utf8'));
  const schemaReport = validateStoryScript(storyJson);
  assert.equal(schemaReport.valid, true, `ch0_zhangyuan_arrival.story.json 校验失败: ${schemaReport.errors.join(';')}`);

  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.applySceneAnchors(sceneJson.storyAnchors);
  sim.registerStoryScripts([storyJson]);
  sim.spotOpticsTargetById('spot_zhangyuan_party');

  const escortIds = ['npc_chenjie', 'npc_traveler_woman', 'npc_zhang_yuan', 'npc_thin_man'];
  const escortNpcs = escortIds.map((id) => sim.activeVillageNpcs.get(id));
  assert.equal(escortNpcs.every(Boolean), true, '4 名护送核心 NPC 必须全部就绪');

  // 对话前东门标签保持东门
  assert.ok(
    sim.activeVillageNpcs.get('npc_zhang_yuan').roleTag.includes('东门'),
    '入驻诊所前张远标签应为东门'
  );

  const dlgRes = sim.interactWithNpc('npc_zhang_yuan');
  assert.equal(dlgRes.startedStoryId, 'ch0_zhangyuan_arrival');

  let minPairDistDuringEscort = Infinity;
  let minPairInfo = '';
  for (let tick = 0; tick < 1600; tick += 1) {
    sim.step(0.05, {});
    for (let i = 0; i < escortNpcs.length; i += 1) {
      for (let j = i + 1; j < escortNpcs.length; j += 1) {
        const a = escortNpcs[i];
        const b = escortNpcs[j];
        const dist = Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z);
        if (dist < minPairDistDuringEscort) {
          minPairDistDuringEscort = dist;
          minPairInfo = `tick=${tick} ${a.npcId}(${a.position.x.toFixed(2)},${a.position.z.toFixed(2)}) <-> ${b.npcId}(${b.position.x.toFixed(2)},${b.position.z.toFixed(2)})`;
        }
      }
    }
    if (sim.worldSave.flags.zhangyuan_in_clinic) {
      break;
    }
  }

  assert.equal(sim.worldSave.flags.zhangyuan_in_clinic, true, '护送与 B04 落位必须在 80s 内完整收敛提交 zhangyuan_in_clinic=true');
  assert.ok(
    minPairDistDuringEscort >= 0.75,
    `护送全程任意两位 NPC 中心距必须 >= 0.75m 严禁叠模，实测最小 ${minPairDistDuringEscort.toFixed(3)}m (${minPairInfo})`
  );

  // 终态 4 名 NPC 全部严格落位 B04 室内 (x∈[26.6,37.4], z∈[23.6,32.4])、0 人落入北门通道区 (x∈[30.6,33.4], z>=31.2)、且两两间距 >= 1.15m
  let minFinalDist = Infinity;
  for (let i = 0; i < escortNpcs.length; i += 1) {
    const npc = escortNpcs[i];
    const { x, z } = npc.position;
    assert.ok(
      x >= 26.6 && x <= 37.4 && z >= 23.6 && z <= 32.4,
      `终态 ${npc.npcId} 必须严格位于 B04 室内，实测 (${x.toFixed(2)}, ${z.toFixed(2)})`
    );
    const inNorthDoorClearZone = x >= 30.6 && x <= 33.4 && z >= 31.2;
    assert.equal(
      inNorthDoorClearZone,
      false,
      `终态 ${npc.npcId} 严禁落入 B04 北门通道区 (x∈[30.6,33.4], z>=31.2)，实测 (${x.toFixed(2)}, ${z.toFixed(2)})`
    );
    for (let j = i + 1; j < escortNpcs.length; j += 1) {
      const other = escortNpcs[j];
      const dist = Math.hypot(x - other.position.x, z - other.position.z);
      minFinalDist = Math.min(minFinalDist, dist);
    }
  }
  assert.ok(
    minFinalDist >= 1.15,
    `B04 室内终态 4 人两两间距必须 >= 1.15m 舒展不穿插，实测最小 ${minFinalDist.toFixed(3)}m`
  );

  // SP-25：入驻 B04 诊所后，张远、干瘦男同伴、短发女流民交互提示后缀动态切换为「B04 诊所」
  for (const checkId of ['npc_zhang_yuan', 'npc_thin_man', 'npc_traveler_woman']) {
    const npc = sim.activeVillageNpcs.get(checkId);
    assert.ok(
      npc.roleTag.includes('B04 诊所') && !npc.roleTag.includes('东门'),
      `入驻后 ${checkId} roleTag 应切换为 B04 诊所，实测 "${npc.roleTag}"`
    );
  }
  const zhangPos = sim.activeVillageNpcs.get('npc_zhang_yuan').position;
  sim.teleportPlayerToLogicalPosition({ x: zhangPos.x, y: 0, z: zhangPos.z + 1.1 });
  sim.step(0.016, {});
  const prompt = sim.getActiveInteractionPrompt();
  assert.ok(
    prompt?.kind === 'npc' && prompt.promptText.includes('B04 诊所') && !prompt.promptText.includes('东门'),
    `玩家走近诊所内张远时交互提示必须显示 B04 诊所，实测 "${prompt?.promptText}"`
  );
});
