// Decision77V0320TouchAndV12Input.test.mjs — 决策 #77 Wave 3（FeiTuGameWorld v0.5.0.0）废土科幻触屏 UI、情境仲裁、Boss 5 招自动防御白名单、自动跳跃/草丛潜行与 v1.2 键位回归单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createPlayerInputComponent, TOUCH_LAYOUT_MODE } from '@ft/engine/input/index.js';
import { createTouchSingleButtonOverlay } from '@ft/engine/ui/TouchSingleButtonOverlay.js';
import { createFtConsoleCommandRouter } from '@ft/engine/profiler/FtConsoleCommandRouter.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { BOSS_MOVE_IDS } from '../src/sim/BasementRatBossSystem.js';
import {
  BOSS_BLOCKABLE_MOVE_IDS,
  BOSS_UNBLOCKABLE_MOVE_IDS,
  STEELBONE_AUTO_JUMP_LEDGES,
  STEELBONE_STEALTH_GRASS_ZONES,
  classifyBossMoveGuardability,
  createTouchAssistOrchestrator,
} from '../src/core/TouchAssistOrchestrator.js';
import { createWindowInputGuard } from '../src/core/WindowInputGuard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

test('TC-V0320-01 退役旧 6 钮壳与 setTimeout 垫片 + TouchSingleButtonOverlay 三视口/自动隐让契约', () => {
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(projectRoot, 'style.css'), 'utf8');
  const bootJs = fs.readFileSync(path.join(projectRoot, 'src/core/PlayerInputBootstrap.js'), 'utf8');

  // 1) 旧 6 钮壳、FloatingJoystickListener 与 setTimeout 垫片彻底清零
  for (const legacy of [
    'id="mobile-joystick-zone"',
    'id="mobile-action-cluster"',
    'id="btn-touch-attack-light"',
    'id="btn-touch-roll"',
  ]) {
    assert.equal(html.includes(legacy), false, `index.html 不得残留旧触屏壳 ${legacy}`);
  }
  assert.equal(css.includes('.mobile-action-cluster'), false, 'style.css 不得残留旧 .mobile-action-cluster');
  assert.equal(bootJs.includes('FloatingJoystickListener'), false, 'PlayerInputBootstrap 不得再引用 FloatingJoystickListener');
  assert.equal(bootJs.includes('bindTouchEdgeButton'), false, 'PlayerInputBootstrap 不得残留 bindTouchEdgeButton');
  assert.equal(bootJs.includes('setTimeout('), false, 'PlayerInputBootstrap 不得残留 setTimeout 虚拟键垫片');
  assert.ok(bootJs.includes('createTouchSingleButtonOverlay'), '必须接入 FTEngine TouchSingleButtonOverlay');

  // 2) PC 1280x800 默认隐藏 0 误弹；390x844 竖屏单主钮；768x1024 Pad 强制 tablet_dual_hand；UI_MODAL/OPTICS_SCOPE 自动隐让
  const playerInput = createPlayerInputComponent({
    pointerLockMode: false,
    autoAttach: false,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  const overlay = createTouchSingleButtonOverlay({
    inputComponent: playerInput,
    documentObj: null,
    windowObj: null,
    viewportWidth: 1280,
    viewportHeight: 800,
    showPotionSlot: true,
  });
  overlay.mount();
  overlay.update(0.016);
  assert.equal(overlay.getState().visible, false, 'PC 1280x800 默认必须 0 误弹触屏浮层');

  // 模拟触屏开启 + 390x844 竖屏
  overlay.setTouchSimulated(true);
  overlay.setViewportSize(390, 844);
  overlay.update(0.016);
  assert.equal(overlay.getState().visible, true, 'touchSim 开启后 390x844 应显示单主钮浮层');
  assert.equal(overlay.getState().layoutMode, TOUCH_LAYOUT_MODE.PORTRAIT_SINGLE_BTN);

  // 768x1024 Pad 强制双控
  overlay.setViewportSize(768, 1024);
  overlay.update(0.016);
  assert.equal(overlay.getState().layoutMode, TOUCH_LAYOUT_MODE.TABLET_DUAL_HAND, '768x1024 Pad 必须强制切换 tablet_dual_hand');

  // OPTICS_SCOPE 与 UI_MODAL 自动隐让
  playerInput.setContextActive('OPTICS_SCOPE', true);
  overlay.update(0.016);
  assert.equal(overlay.getState().visible, false, 'OPTICS_SCOPE 激活时必须自动隐藏触屏浮层');
  assert.equal(overlay.getState().hiddenByContext, true);

  playerInput.setContextActive('OPTICS_SCOPE', false);
  playerInput.setContextActive('UI_MODAL', true);
  overlay.update(0.016);
  assert.equal(overlay.getState().visible, false, 'UI_MODAL 激活时必须自动隐藏触屏浮层');

  playerInput.setContextActive('UI_MODAL', false);
  overlay.update(0.016);
  assert.equal(overlay.getState().visible, true, '退出模态与望远镜后触屏浮层应恢复');

  // UE 指令台 input.TouchOverlay / input.AutoGuard / input.AutoJump 直连
  const router = createFtConsoleCommandRouter({ inputController: playerInput, touchOverlay: overlay });
  assert.equal(router.exec('input.TouchOverlay off').ok, true);
  assert.equal(overlay.getState().visible, false);
  assert.equal(router.exec('input.AutoGuard on').ok, true);
  assert.equal(router.exec('input.AutoJump on').ok, true);
  playerInput.step(0.016);
  assert.equal(playerInput.getSnapshot().assist.autoGuardOnIdle, true);
  assert.equal(playerInput.getSnapshot().assist.autoJumpOnLedge, true);

  overlay.dispose();
});

test('TC-V0320-02 TouchContextIntentResolver + 地下室巨鼠 Boss 5 招可防/不可防自动防御公平白名单 + 破防与手动防反', () => {
  // 白名单核验
  assert.deepEqual(BOSS_BLOCKABLE_MOVE_IDS, [BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE, BOSS_MOVE_IDS.TAIL_SWEEP_270]);
  assert.deepEqual(BOSS_UNBLOCKABLE_MOVE_IDS, [
    BOSS_MOVE_IDS.RED_EYE_LUNGE,
    BOSS_MOVE_IDS.LEAP_GROUND_SLAM,
    BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE,
  ]);
  assert.equal(classifyBossMoveGuardability(BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE).unblockable, false);
  assert.equal(classifyBossMoveGuardability(BOSS_MOVE_IDS.RED_EYE_LUNGE).unblockable, true);
  assert.equal(classifyBossMoveGuardability(BOSS_MOVE_IDS.LEAP_GROUND_SLAM).unblockable, true);
  assert.equal(classifyBossMoveGuardability(BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE).unblockable, true);

  const sim = createWastelandCombatSimulation({ mvpMode: 'souls_10min' });
  const playerInput = createPlayerInputComponent({ pointerLockMode: false, autoAttach: false, touchSimulated: true });
  const assistOrch = createTouchAssistOrchestrator();

  // 下至 B01 地下室正面面对巨鼠 Boss
  sim.enterB01Basement();
  const boss = sim.basementRatBossSystem.getBossRef();
  boss.position.x = 50.0;
  boss.position.z = 68.5;
  sim.player.position.x = 50.0;
  sim.player.position.z = 65.8;
  sim.player.facingYawRadians = 0; // 正面朝向 +Z 巨鼠

  // 1) 可防招式 DOUBLE_CLAW_SWIPE：触屏静止正面触发 autoGuardActive=true，命中扣精力并开启手动防反窗
  boss.moveState = BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE;
  boss.moveElapsed = 0.54;
  boss.moveDuration = 1.45;
  boss.hitDelivered = false;

  const snap = playerInput.step(0.016);
  const { resolverOut } = assistOrch.evaluateFrame({ inputSnapshot: snap, simulation: sim, dtSeconds: 0.016 });
  assert.equal(resolverOut.autoGuardActive, true, '静止面对可防双爪攻击应激活 autoGuardActive');
  assert.equal(resolverOut.contextHint.mode, 'guard');

  const hpBeforeBlock = sim.player.health;
  const energyBeforeBlock = sim.player.energy;
  let blockedPayload = null;
  sim.step(0.02, {
    autoGuardActive: resolverOut.autoGuardActive,
    onAutoGuardBlocked: (info) => {
      blockedPayload = info;
      assistOrch.notifyAutoGuardBlockImpact(info);
    },
  });
  assert.ok(blockedPayload !== null, '可防招式命中时必须回调 onAutoGuardBlocked');
  assert.ok(sim.player.energy < energyBeforeBlock, '自动防御格挡必须真实扣除精力');
  assert.ok(hpBeforeBlock - sim.player.health <= 5, '自动防御应大幅减免双爪伤害');

  // 格挡后应打开手动防反窗
  const snapAfterBlock = playerInput.step(0.016);
  const afterBlock = assistOrch.evaluateFrame({ inputSnapshot: snapAfterBlock, simulation: sim, dtSeconds: 0.016 });
  assert.equal(afterBlock.resolverOut.guardCounterWindowActive, true, '自动格挡成功后必须打开手动 GuardCounter 窗口');

  // 2) 不可防大招 RED_EYE_LUNGE：严格拒防（autoGuardActive=false, reason='unblockable'），命中全额掉血不逃课
  sim.player.postHitInvulnerabilitySeconds = 0;
  boss.moveState = BOSS_MOVE_IDS.RED_EYE_LUNGE;
  boss.moveElapsed = 0.85;
  boss.moveDuration = 1.65;
  boss.hitDelivered = false;
  boss.position.x = 50.0;
  boss.position.z = 67.2;

  const snapUnblock = playerInput.step(0.016);
  const unblockRes = assistOrch.evaluateFrame({ inputSnapshot: snapUnblock, simulation: sim, dtSeconds: 0.016 });
  assert.equal(unblockRes.resolverOut.autoGuardActive, false, '红眼突刺严禁自动防御逃课');
  assert.equal(unblockRes.resolverOut.autoGuardBlockedReason, 'unblockable_attack');

  const hpBeforeRedEye = sim.player.health;
  sim.step(0.02, { autoGuardActive: false });
  assert.ok(hpBeforeRedEye - sim.player.health >= 20, '不可防红眼突刺未翻滚时应造成全额重创');
});

test('TC-V0320-03 EnvironmentMobilityAssist 自动跳跃/滞空下落重击/钢骨村草丛潜行降侦测与 0ms 退出', () => {
  const sim = createWastelandCombatSimulation({ mvpMode: 'souls_10min' });
  const playerInput = createPlayerInputComponent({ pointerLockMode: false, autoAttach: false, touchSimulated: true });
  playerInput.setAssistOverride('autoJumpOnLedge', true);
  const assistOrch = createTouchAssistOrchestrator();

  // 1) 草丛潜行：步入 B04 院落草丛区，未暴露时自动俯身且可见度降至 0.30x，伏击鼠侦测半径大幅收缩
  const grass = STEELBONE_STEALTH_GRASS_ZONES[1]; // grass_b04_courtyard
  sim.player.position.x = grass.x;
  sim.player.position.z = grass.z;
  const snapGrass = playerInput.step(0.016);
  const grassRes = assistOrch.evaluateFrame({ inputSnapshot: snapGrass, simulation: sim, dtSeconds: 0.016 });
  assert.equal(grassRes.mobilityOut.stealthCrouching, true, '进入草丛且未暴露应自动进入俯身潜行');
  assert.equal(grassRes.mobilityOut.visibilityMultiplier, 0.3);
  assert.equal(grassRes.mobilityOut.noiseMultiplier, 0.35);

  // 攻击瞬间 0ms 退出潜行
  sim.player.actionState = 'attack_light';
  const grassExit = assistOrch.evaluateFrame({ inputSnapshot: snapGrass, simulation: sim, dtSeconds: 0.016 });
  assert.equal(grassExit.mobilityOut.stealthCrouching, false, '玩家挥刀攻击必须 0ms 退出草丛潜行');
  sim.player.actionState = 'idle';

  // 2) 自动跳跃：贴近 B02 低矮跳台持续向前推摇杆过防误触窗 -> 触发 autoJumpTriggered，且绝不赠摔伤免疫/翻滚无敌帧
  const ledge = STEELBONE_AUTO_JUMP_LEDGES[0]; // ledge_b02_workbench_step
  sim.player.position.x = ledge.x;
  sim.player.position.z = ledge.z;
  playerInput.injectVirtualAxis('Move', 0, 0.9);
  let ledgeRes = null;
  for (let i = 0; i < 6; i += 1) {
    const snapLedge = playerInput.step(0.03);
    ledgeRes = assistOrch.evaluateFrame({ inputSnapshot: snapLedge, simulation: sim, dtSeconds: 0.03 });
    if (ledgeRes.mobilityOut.autoJumpTriggered) break;
  }
  assert.equal(ledgeRes.mobilityOut.autoJumpTriggered, true, '贴近低矮跳台前进应触发自动跳跃');
  assert.equal(ledgeRes.mobilityOut.fallDamageImmune, false);
  assert.equal(ledgeRes.mobilityOut.grantsDodgeIFrames, false);

  // 3) 滞空下落重击：起跳悬空在伏击鼠正上方 -> 触发 autoPlungeHeavyAttack
  const ratB04 = sim.basementRatBossSystem.getAmbushRatsRef()[0];
  sim.player.position.x = ratB04.position.x;
  sim.player.position.z = ratB04.position.z;
  sim.player.position.y = 1.6;
  sim.player.actionState = 'jump';
  sim.player.isGrounded = false;
  const snapAir = playerInput.step(0.016);
  const plungeRes = assistOrch.evaluateFrame({ inputSnapshot: snapAir, simulation: sim, dtSeconds: 0.016 });
  assert.equal(plungeRes.mobilityOut.autoPlungeHeavyAttack, true, '滞空敌方锥体内应触发自动下落重击');
});

test('TC-V0320-04 v1.2 键位（R 短按喝药/长按>=0.35s切药、Z/C 切武器不串移动）+ KISS <= 500L + v0.5.0.0 封版一致性', () => {
  // 1) R / UseItemOrCycle：<0.35s 弹起触发 useItemTriggered；>=0.35s 长按触发 itemCycleNextTriggered
  const playerInput = createPlayerInputComponent({ pointerLockMode: false, autoAttach: false });
  playerInput.injectVirtualButton('UseItemOrCycle', true);
  let snap = playerInput.step(0.12);
  assert.equal(snap.useItemTriggered, false, '按住 0.12s 未松开前不应提前喝药');
  playerInput.injectVirtualButton('UseItemOrCycle', false);
  snap = playerInput.step(0.016);
  assert.equal(snap.useItemTriggered, true, '短按 <0.35s 松开必须触发 useItemTriggered 喝药');

  playerInput.injectVirtualButton('UseItemOrCycle', true);
  snap = playerInput.step(0.016);
  assert.equal(snap.itemCycleNextTriggered, false);
  snap = playerInput.step(0.2);
  assert.equal(snap.itemCycleNextTriggered, false);
  snap = playerInput.step(0.2);
  assert.equal(snap.itemCycleNextTriggered, true, '长按 >=0.35s 必须触发 itemCycleNextTriggered 切药');
  playerInput.injectVirtualButton('UseItemOrCycle', false);
  playerInput.step(0.016);

  // 2) WindowInputGuard 方向键不再驱动移动（避免与 v1.2 ←/→ 切武器和 ↑/↓ 切道具串扰）
  const guard = createWindowInputGuard();
  guard.handleKeyDown('ArrowLeft');
  guard.handleKeyDown('ArrowRight');
  const axes = guard.readLocalDirectionalAxes();
  assert.equal(axes.localRight, 0, 'ArrowLeft/ArrowRight 不得驱动移动轴');
  assert.equal(axes.localForward, 0);

  // 3) 模拟层武器轮换与消耗品轮换闭环
  const sim = createWastelandCombatSimulation({ mvpMode: 'sandbox' });
  const beforeWep = sim.getSoulsMvpSnapshot().activeWeapon.id;
  const cycWep = sim.cycleHumanWeapon(1);
  assert.equal(cycWep.switched, true);
  assert.notEqual(cycWep.weapon.id, beforeWep);
  const beforeItem = sim.getSoulsMvpSnapshot().activeConsumable.id;
  const cycItem = sim.cycleActiveConsumable(1);
  assert.equal(cycItem.cycled, true);
  assert.notEqual(cycItem.slot.id, beforeItem);

  // 4) KISS <= 500L & v0.5.0.0 封版与 startGame.bat 纯 CRLF 无 BOM 校验
  const kissTargets = [
    'src/main.js',
    'src/core/PlayerInputBootstrap.js',
    'src/core/DevEditorLazyLoader.js',
    'src/core/TouchAssistOrchestrator.js',
    'src/core/WindowInputGuard.js',
  ];
  for (const rel of kissTargets) {
    const lines = fs.readFileSync(path.join(projectRoot, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 500, `KISS 红线违规：${rel} 实际 ${lines} 行 > 500 行`);
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
  const batBuf = fs.readFileSync(path.join(projectRoot, 'startGame.bat'));
  const batText = batBuf.toString('utf8');
  assert.equal(pkg.version, '0.5.0.0');
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGame.bat 严禁含 UTF-8 BOM');
  assert.equal(/(^|[^\r])\n/.test(batText), false, 'startGame.bat 必须严格纯 CRLF');
  assert.ok(batText.includes('v0.5.0.0'));
});

test('TC-V0320-05 SP-41（Pad 罗盘 top:214px 零叠任务卡）与 SP-42（宽屏触屏状态卡让位 + Boss 血条 bottom:74px）纯 CSS 回归', () => {
  const css = fs.readFileSync(path.join(projectRoot, 'style.css'), 'utf8');
  assert.ok(css.includes('top: calc(214px + env(safe-area-inset-top, 0px));'), 'SP-41：Pad 媒体查询必须将罗盘下移至 214px');
  assert.ok(css.includes('top: calc(280px + env(safe-area-inset-top, 0px));'), 'SP-41：Pad 区域横幅必须顺移至 280px');
  assert.ok(
    css.includes('body.ft-devtools-active #game-root[data-touch-overlay-visible="true"] .economy-panel'),
    'SP-42：宽屏开发态+触屏激活态必须为 .economy-panel 提供让位规则'
  );
  assert.ok(
    css.includes('#game-root[data-touch-overlay-visible="true"] .boss-panel') &&
      css.includes('bottom: calc(74px + env(safe-area-inset-bottom, 0px));'),
    'SP-42：触屏激活态必须将 Boss 血条抬升至 bottom: 74px 避让底缘 EVADE 轨'
  );
});
