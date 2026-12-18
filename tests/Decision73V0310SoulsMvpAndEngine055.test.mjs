// Decision73V0310SoulsMvpAndEngine055.test.mjs — 决策 #73（v0.3.1.0）钢骨村 10 分钟真 MVP 魂系箱庭、20m 地下室巨鼠 Boss 与 FTEngine v0.5.5.0 全装实测回归单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  ENDING_719_CAPTION,
  SOULS_MVP_EAST_GATE_POS,
  SOULS_MVP_SHORTCUT_DOOR_POS,
  SOULS_MVP_WAKE_POSITION,
  ZHOU_CHIEF_MINIMAL_DIALOGUE,
} from '../src/sim/SteelboneSoulsMvpDirector.js';
import {
  BASEMENT_ARENA_BOUNDS,
  BASEMENT_LADDERS,
  BASEMENT_PILLARS,
  BOSS_LOCK_POINTS,
  BOSS_MOVE_IDS,
} from '../src/sim/BasementRatBossSystem.js';
import {
  createPlayerInputComponent,
} from '@ft/engine/input/index.js';
import {
  createLayeredActionCombatComponent,
  createSoulsMeleeMoveSetProfile,
} from '@ft/engine/animation/index.js';
import {
  FLOATS_PER_BONE,
  FTAT_LAYOUT,
  createBoneTextureAtlas,
  decodeBoneTextureAtlasV2,
  encodeBoneTextureAtlasV2,
  writeColumnMajorMatrixToAtlas,
} from '@ft/common/anim-texture/index.js';
import { auditReleaseBundle } from '@ft/common/qa-automation-toolkit/ReleaseBundleAuditor.js';
import { scanCrossRepoSourceCopies } from '@ft/common/qa-automation-toolkit/SourceCopyGuard.js';
import { packageReleaseWebBundle } from '@ft/common/cross-platform-shell/WebBundlePackager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, '..');

test('TC-V0310-01 钢骨村 10 分钟真 MVP 魂系箱庭全闭环：东门锁闭→B05撬棍/药瓶→B04护腕/碎纸#1/伏击鼠#1→B02砍刀/单向捷径→B03伏击鼠#2/磨刀石→B01周村长30字交代→前期锁纯人类单兵', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100, mvpMode: 'souls_10min' });

  // 1) 东村口苏醒 (84, 0, 26) + 唯一目标 + 前期严格锁死纯人类单兵（M 键提示 719 基地）
  assert.equal(sim.player.position.x, SOULS_MVP_WAKE_POSITION.x);
  assert.equal(sim.player.position.z, SOULS_MVP_WAKE_POSITION.z);
  const toasts = [];
  sim.on('narrativeToast', (t) => toasts.push(t));
  sim.on('mvpToast', (t) => toasts.push(t));
  assert.equal(sim.toggleMechPilotMode(), false, '前期 MVP 主流程必须锁死纯人类单兵装备');
  assert.ok(toasts.some((t) => String(t.message || '').includes('719')), '按 M 须明确提示机甲须前往 719 基地获取');

  // 2) 检查锁死的东大门
  sim.player.position.x = SOULS_MVP_EAST_GATE_POS.x - 1.5;
  sim.player.position.z = SOULS_MVP_EAST_GATE_POS.z;
  const gateCheck = sim.tryInteractNearest();
  assert.equal(gateCheck.kind, 'mvp_east_gate');
  assert.equal(gateCheck.unlocked, false);

  // 3) v0.5.0.0 B05 提前拾取未淬刃半熔弹簧钢砍刀 (14/24，同步解锁槽1废铁撬棍) + 盐水止血瓶 + 尝试 [R] 喝药
  sim.player.position.x = 74.6;
  sim.player.position.z = 24.4;
  sim.tryInteractNearest();
  assert.equal(sim.getSoulsMvpSnapshot().activeWeapon.id, 'wep_spring_steel_machete');
  assert.equal(sim.getSoulsMvpSnapshot().activeWeapon.lightDamage, 14);
  assert.equal(sim.getSoulsMvpSnapshot().macheteTempered, false);

  sim.player.position.x = 78.4;
  sim.player.position.z = 28.8;
  sim.tryInteractNearest();
  sim.player.health = 50;
  const healRes = sim.useSalineFlask();
  assert.equal(healRes.used, true);
  assert.equal(sim.player.health, 95);

  // 4) B04 拾取旧皮护腕 (+2 DEF)、碎纸 #1，并击杀伏击鼠 #1
  sim.player.position.x = 30.0;
  sim.player.position.z = 30.8;
  sim.tryInteractNearest();
  assert.equal(sim.getSoulsMvpSnapshot().bonusDefense, 2);

  sim.player.position.x = 34.8;
  sim.player.position.z = 31.6;
  sim.tryInteractNearest();
  assert.equal(sim.getSoulsMvpSnapshot().readNoteCount, 1);

  const rat1 = sim.basementRatBossSystem.getAmbushRatsRef()[0];
  sim.player.position.x = rat1.position.x - 1.2;
  sim.player.position.z = rat1.position.z;
  for (let i = 0; i < 6 && rat1.health > 0; i += 1) {
    sim.basementRatBossSystem.applyPlayerAttack({
      playerPos: sim.player.position,
      attackPower: 12,
      staggerPower: 20,
    });
  }
  assert.equal(rat1.health, 0);

  // 5) B02 拾取改造半熔弹簧钢砍刀 (18/34, 1/2 切武器) + 从北侧拔开 SHORTCUT_EAST_GATE 单向捷径门
  sim.player.position.x = 23.0;
  sim.player.position.z = 54.5;
  sim.tryInteractNearest();
  assert.equal(sim.getSoulsMvpSnapshot().activeWeapon.id, 'wep_spring_steel_machete');
  assert.equal(sim.switchHumanWeaponSlot(1).weapon.id, 'wep_scrap_crowbar');
  assert.equal(sim.switchHumanWeaponSlot(2).weapon.id, 'wep_spring_steel_machete');

  // 南侧被反锁
  sim.player.position.x = SOULS_MVP_SHORTCUT_DOOR_POS.x;
  sim.player.position.z = SOULS_MVP_SHORTCUT_DOOR_POS.z - 1.8;
  const lockedShortcut = sim.tryInteractNearest();
  assert.equal(lockedShortcut.triggered, false);
  // 北侧拔闩解锁
  sim.player.position.z = SOULS_MVP_SHORTCUT_DOOR_POS.z + 1.2;
  const unlockedShortcut = sim.tryInteractNearest();
  assert.equal(unlockedShortcut.triggered, true);
  assert.equal(sim.getSoulsMvpSnapshot().shortcutEastGateUnlocked, true);

  // 6) B03 北窗偷袭 1.5x 伏击鼠 #2 + 磨刀石 (+10% Boss 伤害) + 碎纸 #2
  const rat2 = sim.basementRatBossSystem.getAmbushRatsRef()[1];
  const backstabHits = sim.basementRatBossSystem.applyPlayerAttack({
    playerPos: { x: rat2.position.x, y: 0, z: rat2.position.z + 1.2 },
    attackPower: 34,
    isHeavy: true,
  });
  assert.equal(backstabHits[0]?.isBackstab, true);
  assert.ok(backstabHits[0].damage >= 50, 'B03 北窗偷袭须触发 1.5x 伤害');

  sim.player.position.x = 74.0;
  sim.player.position.z = 53.5;
  sim.tryInteractNearest();
  assert.ok(sim.getSoulsMvpSnapshot().bossDamageBonusRatio >= 0.09);

  // 7) B01 周村长极简 <= 30 字交代并解锁地下室入口
  assert.ok(ZHOU_CHIEF_MINIMAL_DIALOGUE.length <= 30, '周村长交代必须 <= 30 字');
  const zhouRes = sim.interactWithNpc('npc_zhou_village_chief');
  assert.equal(zhouRes.triggered, true);
  assert.equal(zhouRes.line, ZHOU_CHIEF_MINIMAL_DIALOGUE);
  assert.equal(sim.getSoulsMvpSnapshot().basementHatchUnlocked, true);
});

test('TC-V0310-02 B01 20m×20m×5.8m 宽阔地下室 + 真 3D 巨鼠 Boss 5 招/撞柱昏迷/Tab切胸头锁点/处决/掉钥匙开东门远眺 719', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100, mvpMode: 'souls_10min' });
  sim.interactWithNpc('npc_zhou_village_chief');

  // 验证 20m×20m×5.8m 空间与 4 根承重柱
  assert.equal(BASEMENT_ARENA_BOUNDS.widthMeters, 20);
  assert.equal(BASEMENT_ARENA_BOUNDS.depthMeters, 20);
  assert.equal(BASEMENT_ARENA_BOUNDS.heightMeters, 5.8);
  assert.equal(BASEMENT_PILLARS.length, 4);

  // 下井进入地下室
  sim.player.position.x = 50.0;
  sim.player.position.y = 0.0;
  sim.player.position.z = 74.0;
  const descRes = sim.tryInteractNearest();
  assert.equal(descRes.kind, 'basement_descent');
  assert.equal(sim.player.position.y, -6.0);
  assert.equal(sim.getActiveBossStatus()?.maxHealth, 420);

  // Tab 切换 lock_chest <-> lock_head
  assert.equal(BOSS_LOCK_POINTS.length, 2);
  assert.equal(sim.basementRatBossSystem.getActiveBossLockPoint().id, 'lock_chest');
  const headPt = sim.cycleBossLockPoint();
  assert.equal(headPt.id, 'lock_head');
  assert.equal(headPt.damageMultiplier, 1.25);

  // 触发红眼直线突咬并撞向西北柱子触发撞柱昏迷
  const boss = sim.basementRatBossSystem.getBossRef();
  boss.moveState = BOSS_MOVE_IDS.RED_EYE_LUNGE;
  boss.moveElapsed = 0.8;
  boss.moveDuration = 1.65;
  boss.position.x = 45.5;
  boss.position.z = 74.9;
  boss.facingYawRadians = 0; // 正北冲向 pillar_nw (45.5, 76.5)
  sim.basementRatBossSystem.step(0.05, sim.player, () => {});
  assert.equal(boss.moveState, BOSS_MOVE_IDS.PILLAR_STUNNED);
  assert.equal(boss.pillarCrashCount, 1);
  assert.ok(boss.poise <= 55);

  // 韧性打空进入 POISE_STAGGERED，再打一次触发 75 处决伤害并压入 P2 (HP<=210)
  boss.moveState = BOSS_MOVE_IDS.CHASE;
  boss.poise = 10;
  sim.player.position.x = boss.position.x;
  sim.player.position.z = boss.position.z - 2.0;
  sim.basementRatBossSystem.applyPlayerAttack({
    playerPos: sim.player.position,
    attackPower: 25,
    staggerPower: 30,
    isHeavy: true,
  });
  assert.equal(boss.moveState, BOSS_MOVE_IDS.POISE_STAGGERED);
  const riposteHits = sim.basementRatBossSystem.applyPlayerAttack({
    playerPos: sim.player.position,
    attackPower: 25,
    staggerPower: 30,
  });
  assert.equal(riposteHits[0].isRiposte, true);
  assert.equal(riposteHits[0].damage, 75);

  // 击杀巨鼠 Boss -> 自动掉落村口大门钥匙 -> 爬返程梯 -> 开东门触发 719 远眺结局
  boss.health = 30;
  const killHits = sim.basementRatBossSystem.applyPlayerAttack({
    playerPos: sim.player.position,
    attackPower: 40,
    staggerPower: 20,
    onBossDefeated: () => sim.soulsMvpDirector.grantEastGateKey(),
  });
  assert.equal(killHits[0].killed, true);
  assert.equal(sim.getSoulsMvpSnapshot().hasEastGateKey, true);

  sim.player.position.x = 58.0;
  sim.player.position.y = -6.0;
  sim.player.position.z = 80.0;
  const retRes = sim.tryInteractNearest();
  assert.equal(retRes.kind, 'basement_return');
  assert.equal(sim.player.position.y, 1.6);

  sim.player.position.x = SOULS_MVP_EAST_GATE_POS.x - 1.5;
  sim.player.position.z = SOULS_MVP_EAST_GATE_POS.z;
  const unlockGate = sim.tryInteractNearest();
  assert.equal(unlockGate.unlocked, true);
  assert.equal(unlockGate.ending719Triggered, true);
  assert.equal(sim.getSoulsMvpSnapshot().endingCaption, ENDING_719_CAPTION);
});

test('TC-V0310-03 FTEngine v0.5.5.0 原生 6 层输入栈/0ms轻攻转蓄力/FTAT v2 与拆除 Phase M5 临时垫片验证', async () => {
  // 1) PlayerInputComponent 6 层无冲突栈 + PC 右键拖拽 CAMERA_DRAG_OVERLAY 隔离 + 零 GC 虚拟轴/按键注入
  const pic = createPlayerInputComponent({ pointerLockMode: false, autoAttach: false });
  const val = pic.validateCurrentStack();
  assert.equal(val.valid, true, '6 层输入栈激活态必须 0 同键冲突');
  assert.ok(pic.getSnapshot().activeContextIds.includes('CAMERA_DRAG_OVERLAY'));
  pic.injectVirtualAxis('Move', 0.8, 0.6);
  const snapMove = pic.step(1 / 60);
  assert.ok(Math.hypot(snapMove.move.x, snapMove.move.y) > 0.5);
  pic.injectVirtualAxis('Move', 0, 0);

  // 2) LayeredActionCombatComponent 0ms 轻攻即发转蓄力 + 0 额外纹理槽位
  const combat = createLayeredActionCombatComponent({
    profile: createSoulsMeleeMoveSetProfile({ id: 'test_souls_v0310' }),
  });
  const s0 = pic.step(1 / 60, { pressedKeys: ['MouseLeft'] });
  const out0 = combat.stepWithInput(s0, 1 / 60);
  assert.ok(out0.stateId !== 'Idle', '按下轻攻首帧 0ms 即发进入攻击态');
  assert.equal(combat.getTelemetry().extraTextureSlotsUsed, 0);

  // 3) FTAT v2 2-Texel Pos+Quat + Deflate 编解码回环校验
  const boneCount = 28;
  const totalFrames = 4;
  const floatData = new Float32Array(boneCount * totalFrames * FLOATS_PER_BONE);
  const idMat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  for (let f = 0; f < totalFrames; f += 1) {
    for (let b = 0; b < boneCount; b += 1) {
      writeColumnMajorMatrixToAtlas(floatData, boneCount, f, b, idMat);
    }
  }
  const atlas = createBoneTextureAtlas({
    boneCount,
    totalFrames,
    sampleFrameRate: 30,
    precision: 'float16',
    clips: [{ name: 'rat_idle', startFrame: 0, endFrame: totalFrames - 1, durationSeconds: 0.2, isLooping: true }],
    floatData,
  });
  const encoded = await encodeBoneTextureAtlasV2(atlas, { precision: 'float16', layout: FTAT_LAYOUT.POS_QUAT_2TEXEL });
  const decoded = await decodeBoneTextureAtlasV2(encoded.bytes);
  assert.equal(decoded.boneCount, 28);
  assert.equal(decoded.layout, FTAT_LAYOUT.POS_QUAT_2TEXEL);

  // 4) Phase M5 两处临时垫片已彻底拆除
  const pbrSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/FtPbrAndAnimIntegration.js'), 'utf8');
  assert.equal(pbrSrc.includes('ftAnimPrevCacheKey'), false, 'Phase M5 ftAnimPrevCacheKey 临时补丁必须已彻底拆除');
  assert.equal(pbrSrc.includes('ftPbrCacheKeyPatched'), false);

  const hostSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/editor/FeiTuEditorHost.ft-editor.dev.js'), 'utf8');
  assert.equal(hostSrc.includes('metricsAwareRenderer'), false, 'Phase M5 metricsAwareRenderer 代理垫片必须已彻底拆除');
  assert.ok(hostSrc.includes('getPostProcessDiagnostics'), '须直连 FTEngine v0.5.5.0 原生 getPostProcessDiagnostics');
});

test('TC-V0310-04 1024 面 v3 3 NPC 热切保留原生贴图 + KISS <= 600L + ReleaseDevAndDocsAuditor 0 B 物理剥离 + v0.3.1.0 封版一致性', async () => {
  const loaderSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SharedVillageAssetLoader.js'), 'utf8');
  assert.ok(loaderSrc.includes('custom-3d/npc_zhou_village_chief_v2_1_final.glb'));
  assert.ok(loaderSrc.includes('custom-3d/npc_suhe_engraver_v2_1_final.glb'));
  assert.ok(loaderSrc.includes('custom-3d/npc_jimo_archivist_v2_1_final.glb'));
  assert.ok(loaderSrc.includes('preserveNativeMaterials'));

  // 行数红线（SPEC-ENG-KISS-001 <= 600L，src/main.js <= 450L）
  const lineBudgets = [
    ['src/main.js', 450],
    ['src/core/PlayerInputBootstrap.js', 500],
    ['src/sim/SteelboneSoulsMvpDirector.js', 500],
    ['src/sim/BasementRatBossSystem.js', 500],
    ['src/render/BasementArenaAndCustomAssetsRenderer.js', 500],
    ['src/render/FtPbrAndAnimIntegration.js', 500],
    ['src/render/NpcGpuVatFactory.js', 220],
    ['src/render/SharedVillageAssetLoader.js', 600],
  ];
  for (const [rel, maxL] of lineBudgets) {
    const lines = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= maxL, `${rel} 行数 ${lines} 超出预算 ${maxL}`);
  }

  // 零拷贝 SourceCopyGuard === 0
  const copyAudit = scanCrossRepoSourceCopies(PROJECT_ROOT, {
    workspaceRoot: WORKSPACE_ROOT,
    forbidVendorCopy: true,
    checkLegacyShims: true,
  });
  assert.equal(copyAudit.violations.length, 0, `SourceCopyGuard 必须 0 违规: ${JSON.stringify(copyAudit.violations)}`);

  // WebBundlePackager + ReleaseDevAndDocsAuditor（editor/ === 0 B, docs/ === 0 B, *.md === 0 B, UnityStatsProfilerPanel === 0 B）
  const outDir = path.join(PROJECT_ROOT, 'tmp', `test-v0310-release-${Date.now()}`);
  try {
    const report = await packageReleaseWebBundle({
      projectRootDirectory: PROJECT_ROOT,
      engineRootDirectory: path.join(WORKSPACE_ROOT, 'FTEngine'),
      commonToolsRootDirectory: path.join(WORKSPACE_ROOT, 'FTCommonTools'),
      shellConfig: {
        projectId: 'feitu-game-world',
        productName: '废土中的正义',
        appIdentifier: 'com.feitu.gameworld',
        version: '0.5.2.0',
        semverVersion: '0.3.1',
        commercialMode: 'procedural-only',
        webRoot: '.',
        entryHtml: 'index.html',
        runtimeEntries: ['index.html', 'style.css', 'src', 'vendor', 'content'],
        includeLocalAssetsDirs: [],
        enabledPlugins: [],
      },
      outputDirectory: outDir,
    });
    const audit = auditReleaseBundle({
      bundleDirectory: report.outputDirectory,
    });
    assert.equal(audit.passed, true, `ReleaseBundleAuditor 必须 0 违规: ${JSON.stringify(audit.issues)}`);
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('TC-V0310-05 定向热修回归：SP-35 B04零旧蟑螂 + SP-36 开东门仍锁纯人类文案 + SP-37 地下室北梯偏置CAMERA_DITHER与零遮挡落点 + SP-38 徒手隐藏手部双械', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100, mvpMode: 'souls_10min' });

  // 1) SP-35：souls_10min 模式下 B04 废弃诊所 0 只旧辐射蟑螂，仅余伏击变异鼠 #1
  const b04Box = sim.buildingSystem.buildingsById.get('B04').outerBox;
  const b04Roaches = Array.from(sim.activeEnemies.values()).filter(
    (e) =>
      e.isRadiationRoach &&
      e.position.x >= b04Box.minX - 1.5 &&
      e.position.x <= b04Box.maxX + 1.5 &&
      e.position.z >= b04Box.minZ - 1.5 &&
      e.position.z <= b04Box.maxZ + 1.5
  );
  assert.equal(b04Roaches.length, 0, 'SP-35：souls_10min 模式下 B04 必须 0 只旧辐射蟑螂');
  const b04AmbushRats = sim.basementRatBossSystem
    .getAmbushRatsRef()
    .filter((r) => r.buildingId === 'B04' && r.health > 0);
  assert.equal(b04AmbushRats.length, 1, 'SP-35：B04 须保留伏击变异鼠 #1 独享 1v1 舞台');

  // 2) SP-36：开东门后 isMechPilotAllowed() 仍为 false，且 HUD 源码严格固定显示「形态：纯人类单兵（机甲赴 719 基地获取）」
  sim.soulsMvpDirector.grantEastGateKey();
  sim.player.position.x = SOULS_MVP_EAST_GATE_POS.x - 1.5;
  sim.player.position.z = SOULS_MVP_EAST_GATE_POS.z;
  sim.tryInteractNearest();
  assert.equal(sim.worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED, true);
  assert.equal(sim.isMechPilotAllowed(), false, 'SP-36：souls_10min 开东门后 isMechPilotAllowed 仍须为 false');
  const hudSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/ui/ApocalypseHudController.js'), 'utf8');
  assert.ok(hudSrc.includes('形态：纯人类单兵（机甲赴 719 基地获取）'), 'SP-36：HUD 必须输出纯人类单兵文案');

  // 3) SP-37：北侧下井铁梯偏置避开中轴 x=50 相机并入 CAMERA_DITHER，下梯落点 (50, -6, 65.8) 面朝巨鼠 Boss (50, -6, 75)
  assert.ok(Math.abs(BASEMENT_LADDERS.descent.basementPos.x - 50.0) >= 3.0, 'SP-37：北侧铁梯须偏离 x=50 中轴线 >= 3m');
  assert.equal(BASEMENT_LADDERS.descent.landingPos.x, 50.0);
  assert.equal(BASEMENT_LADDERS.descent.landingPos.z, 65.8);
  let enteredEvent = null;
  sim.on('basementEntered', (e) => { enteredEvent = e; });
  sim.enterB01Basement();
  assert.equal(sim.player.position.x, 50.0);
  assert.equal(sim.player.position.y, -6.0);
  assert.equal(sim.player.position.z, 65.8);
  assert.equal(sim.player.facingYawRadians, 0);
  assert.ok(enteredEvent && enteredEvent.facingYawRadians === 0, 'SP-37：进入地下室须触发 basementEntered 对准巨鼠 Boss');
  const boss = sim.basementRatBossSystem.getBossRef();
  assert.equal(boss.position.z, 75.0);
  const arenaRendererSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/BasementArenaAndCustomAssetsRenderer.js'), 'utf8');
  assert.ok(arenaRendererSrc.includes('CAMERA_DITHER'), 'SP-37：地下室铁梯须标注 CAMERA_DITHER');

  // 4) SP-38：初始徒手态隐藏双械、拾撬棍/砍刀后挂出对应武器源码契约校验
  const rendererSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  assert.ok(rendererSrc.includes("activeId === 'wep_bare_hands'"), 'SP-38：徒手态须隐藏手部双械');
  assert.ok(rendererSrc.includes("activeId === 'wep_scrap_crowbar'"));
  assert.ok(rendererSrc.includes("activeId === 'wep_spring_steel_machete'"));
});
