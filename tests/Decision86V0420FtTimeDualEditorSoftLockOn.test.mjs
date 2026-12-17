// Decision86V0420FtTimeDualEditorSoftLockOn.test.mjs — 决策 #86 Wave 2（FeiTuGameWorld v0.5.0.0）纯工程回归单测（零改场景美术）。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createTimeManager, PAUSE_REASONS } from '@ft/engine/core/TimeManager.js';
import { createPauseBoxBlurPass } from '@ft/engine/rendering/post-process/PauseBoxBlurPass.js';
import { createSoulsCameraRig } from '@ft/engine/world/camera/SoulsCameraRig.js';
import { createTransformSoAStore } from '@ft/common/scene-graph/index.js';
import { extractGameObjectComponents } from '@ft/engine/editor/ComponentInspectionHelper.js';
import { createDualWindowEditorBridge } from '@ft/engine/editor/DualWindowEditorBridge.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), 'utf8');
}

test('TC-V0420-01 FtTime 多源暂停栈 + ESC PauseBoxBlurPass 模糊淡入与 Editor 暂停 0 模糊豁免', () => {
  const ftTime = createTimeManager({ timeScale: 1.0, maxDeltaSeconds: 0.05 });
  const blurPass = createPauseBoxBlurPass({
    enabled: true,
    maxBlurSize: 2.35,
    maxVignetteIntensity: 0.44,
    blurOnPointerUnlocked: false,
  });

  // 正常游玩态：不模糊、deltaTime > 0
  const runningSnap = ftTime.beginFrame(0.016);
  assert.equal(runningSnap.paused, false);
  assert.ok(runningSnap.deltaTime > 0);
  blurPass.update({ unscaledDeltaSeconds: 0.016, timeManager: ftTime, isPointerLocked: true, isTouchDevice: false });
  assert.equal(blurPass.getDiagnostics().blurSize, 0);

  // ESC 暂停态：deltaTime === 0，且 BoxBlur + Vignette 平滑淡入
  ftTime.triggerEscPause();
  const escSnap = ftTime.beginFrame(0.016);
  assert.equal(escSnap.paused, true);
  assert.equal(escSnap.deltaTime, 0);
  assert.equal(ftTime.isEditorPaused(), false);
  for (let i = 0; i < 25; i += 1) {
    blurPass.update({ unscaledDeltaSeconds: 0.02, timeManager: ftTime, isPointerLocked: false, isTouchDevice: false });
  }
  const escBlur = blurPass.getDiagnostics();
  assert.equal(escBlur.editorExempt, false);
  assert.ok(escBlur.blurSize > 1.8, `ESC 暂停应触发 GPU BoxBlur，实测 ${escBlur.blurSize}`);
  assert.ok(escBlur.vignetteIntensity > 0.3, `ESC 暂停应触发 Vignette，实测 ${escBlur.vignetteIntensity}`);

  // Editor 暂停源叠加/独占：严格 0 模糊豁免（绝不模糊编辑画布）
  ftTime.pushPause(PAUSE_REASONS.EDITOR_PAUSE);
  for (let i = 0; i < 20; i += 1) {
    blurPass.update({ unscaledDeltaSeconds: 0.02, timeManager: ftTime, isPointerLocked: false, isTouchDevice: false });
  }
  const edBlur = blurPass.getDiagnostics();
  assert.equal(edBlur.editorExempt, true, 'Editor 暂停必须豁免 PauseBoxBlurPass');
  assert.equal(edBlur.blurSize, 0, 'Editor 暂停 blurSize 必须严格归零');
  assert.equal(edBlur.vignetteIntensity, 0, 'Editor 暂停 vignetteIntensity 必须严格归零');

  // Step 单帧步进仅放行 1 帧，随后继续冻结（TimeManager 采用零 GC 复用快照，逐帧采样字段）
  ftTime.popPause(PAUSE_REASONS.ESC_MENU);
  ftTime.stepOneFrame(1 / 60);
  const step1 = ftTime.beginFrame(0.016);
  const step1Dt = step1.deltaTime;
  const step1Stepped = step1.steppedThisFrame;
  const step2 = ftTime.beginFrame(0.016);
  assert.ok(step1Dt > 0 && step1Stepped === true, `单帧步进应放行 1 帧，实测 dt=${step1Dt} stepped=${step1Stepped}`);
  assert.equal(step2.deltaTime, 0, '单帧步进后下一帧必须恢复冻结');

  // 源码接线与 0 backdrop-filter 核查
  const mainSrc = readText('src/main.js');
  const fxSrc = readText('src/render/FtV0330EffectsSubsystem.js');
  const escSrc = readText('src/ui/EscPauseMenuOverlay.js');
  const cssSrc = readText('style.css');
  assert.equal(mainSrc.includes('createTimeManager'), true);
  assert.equal(mainSrc.includes('createEscPauseMenuOverlay'), true);
  assert.equal(fxSrc.includes('createPauseBoxBlurPass'), true);
  assert.equal(escSrc.includes('data-esc-pause-menu'), true);
  assert.equal(/^\s*(?:-webkit-)?backdrop-filter\s*:/m.test(cssSrc), false, '全局 style.css 严禁声明 backdrop-filter 属性');
});

test('TC-V0420-02 PC 默认 PointerLock 鼠标直控 + window 捕获层全局禁右键 + Editor 自定义右键菜单', () => {
  const bootstrapSrc = readText('src/core/PlayerInputBootstrap.js');
  const guardSrc = readText('src/core/PointerLockAndRmbGuard.js');
  assert.equal(guardSrc.includes("windowObj.addEventListener('contextmenu', onGlobalContextMenu, true)"), true);
  assert.equal(bootstrapSrc.includes('pointerLockMode: !initialTouchSimulated'), true);
  assert.equal(guardSrc.includes('requestPointerLock'), true);
  assert.equal(guardSrc.includes('isEditableContextTarget'), true);
  assert.equal(bootstrapSrc.includes('timeManager?.isPaused?.()'), true);
});

test('TC-V0420-03 单双屏 FTEditor / startEditor.bat 纯CRLF零盘符 / EditorSyncRouter / GameObject.components / AB 顶条避让', () => {
  // 1) startEditor.bat & startGame.bat 纯 CRLF、0 BOM、0 绝对盘符
  for (const batName of ['startGame.bat', 'startEditor.bat']) {
    const buf = fs.readFileSync(path.join(projectRoot, batName));
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `${batName} 严禁 UTF-8 BOM`);
    const text = buf.toString('utf8');
    assert.equal(text.includes('\r\n'), true, `${batName} 必须使用 CRLF 换行`);
    assert.equal(text.replace(/\r\n/g, '').includes('\n'), false, `${batName} 严禁残留裸 LF`);
    assert.equal(/[A-Za-z]:\\/.test(text), false, `${batName} 严禁硬编码绝对盘符`);
    assert.equal(text.includes('v0.5.0.0'), true, `${batName} 必须包含 v0.5.0.0`);
  }

  // 2) dev-server.mjs 挂载 EditorSyncRouter 与 --open-editor 双开
  const devSrvSrc = readText('tools/dev-server.mjs');
  assert.equal(devSrvSrc.includes('createEditorSyncRouter'), true);
  assert.equal(devSrvSrc.includes('--enable-editor-sync'), true);
  assert.equal(devSrvSrc.includes('?editorWindow=1'), true);
  assert.equal(devSrvSrc.includes('?dualRole=game'), true);

  // 3) DualWindowEditorStandalone.ft-editor.dev.js 与 DualWindowEditorBridge 零崩溃校验
  const dualSrc = readText('src/editor/DualWindowEditorStandalone.ft-editor.dev.js');
  assert.equal(dualSrc.includes('createDualWindowEditorBridge'), true);
  assert.equal(dualSrc.includes('/api/editor/save-json'), true);
  const bridge = createDualWindowEditorBridge({ role: 'editor', channelName: 'test-d86-ch', autoConnect: false });
  assert.equal(bridge.getDiagnostics().role, 'editor');
  bridge.dispose();

  // 4) userData.gameObject.components 挂载与 ComponentInspectionHelper 解析
  const mockObj = {
    name: 'Hero_LinChuan_Body_GpuVat',
    userData: {
      gameObject: {
        components: [
          { name: 'GpuVatAnimatorComponent', enabled: true, boneCount: 50, activeClip: 'idle' },
          { name: 'PlayerInputComponent', enabled: true, activeLayer: 'ON_FOOT_COMBAT' },
        ],
      },
    },
  };
  const extracted = extractGameObjectComponents(mockObj);
  assert.equal(extracted.length, 2);
  assert.equal(extracted[0].name, 'GpuVatAnimatorComponent');

  // 5) r.PbrMode standard 橙色提示条避让 EditorTransportBar (top: 44px)
  const cssSrc = readText('style.css');
  assert.equal(cssSrc.includes('[data-ft-ab-warning="1"]'), true);
  assert.equal(cssSrc.includes('top: 44px !important'), true);
});

test('TC-V0420-04 软视野走廊 (±15° 内区 Δyaw=0.000°) 老头环锁怪 + 自由态 0° 零自动旋 + TransformSoAStore 兼容', () => {
  const rig = createSoulsCameraRig({
    initialYawRad: 0,
    initialPitchRad: 0.28,
    distance: 4.5,
  });

  const readResolvedArmYawRad = () => rig.components.targetPipeline._outState.resolvedYawRad;

  // 自由态走动 60 帧，相机偏航角必须严格 0 漂移
  rig.update({ deltaSeconds: 0.016, targetPosition: { x: 0, y: 0, z: 0 }, instant: true });
  const yawFreeBefore = readResolvedArmYawRad();
  for (let i = 0; i < 60; i += 1) {
    rig.update({ deltaSeconds: 1 / 60, targetPosition: { x: i * 0.08, y: 0, z: i * 0.05 } });
  }
  const yawFreeAfter = readResolvedArmYawRad();
  assert.ok(Math.abs(yawFreeAfter - yawFreeBefore) < 1e-6, `自由态行走相机严禁自动旋转，实测 Δ=${Math.abs(yawFreeAfter - yawFreeBefore)}`);

  // 锁定前方 10m 处的 3.2m 巨鼠 Boss，在 ±15° 软视野走廊内横向走位时，相机臂水平旋转角必须严格 0.000°
  const boss = { id: 'boss_rat', position: { x: 0, y: 0, z: 10 }, radius: 1.35, height: 3.2, isBoss: true };
  assert.equal(rig.acquireLockOn([boss])?.id, 'boss_rat');
  rig.update({ deltaSeconds: 0.016, targetPosition: { x: 0, y: 0, z: 0 }, lockOnCandidates: [boss], instant: true });
  const yawLockInitial = readResolvedArmYawRad();

  // 横移至 x = 1.2m（夹角 atan2(-1.2, 10) ≈ -6.8° < 15° 走廊内区）
  for (let i = 0; i < 40; i += 1) {
    const px = (i / 40) * 1.2;
    rig.update({ deltaSeconds: 1 / 60, targetPosition: { x: px, y: 0, z: 0 }, lockOnCandidates: [boss] });
  }
  const tpDiag = rig.components.targetPipeline.getDiagnostics();
  assert.equal(tpDiag.softCorridorHoldActive, true, '±15° 内区 softCorridorHoldActive 必须为 true');
  assert.equal(tpDiag.softCorridorHalfYawDeg, 15, '软视野走廊半角必须为 15°');
  const yawLockInner = readResolvedArmYawRad();
  const innerDeltaDeg = (Math.abs(yawLockInner - yawLockInitial) * 180) / Math.PI;
  assert.ok(innerDeltaDeg < 1e-5, `±15° 软视野走廊内区应严格 0.000° 旋转，实测 Δyaw=${innerDeltaDeg.toFixed(6)}°`);

  // 越出 ±15° 走廊（横移至 x = 6.5m，夹角 ≈ 33°）时温和纠偏追踪
  for (let i = 0; i < 45; i += 1) {
    rig.update({ deltaSeconds: 1 / 60, targetPosition: { x: 6.5, y: 0, z: 0 }, lockOnCandidates: [boss] });
  }
  const yawLockOuter = readResolvedArmYawRad();
  const outerDeltaDeg = (Math.abs(yawLockOuter - yawLockInitial) * 180) / Math.PI;
  assert.ok(outerDeltaDeg > 5.0, `越出 ±15° 软视野走廊应温和回中，实测 Δyaw=${outerDeltaDeg.toFixed(2)}°`);

  // TransformSoAStore 零拷贝兼容校验
  const soa = createTransformSoAStore({ initialCapacity: 16 });
  const { entityId, denseIndex } = soa.allocate();
  soa.setLocalPosition(entityId, 50, -6, 68);
  soa.updateWorldMatrices();
  const wp = soa.getFieldArray('worldPosition');
  assert.equal(wp[denseIndex * 3 + 0], 50);
  assert.equal(wp[denseIndex * 3 + 1], -6);
  assert.equal(wp[denseIndex * 3 + 2], 68);
});

test('TC-V0420-05 版本号 v0.5.0.0 一致性与核心文件 KISS 行数门禁', () => {
  const pkg = JSON.parse(readText('package.json'));
  const deps = JSON.parse(readText('assets.deps.json'));
  assert.equal(pkg.version, '0.5.0.0');
  assert.equal(deps.version, '0.5.0.0');
  assert.equal(readText('src/main.js').includes("const APP_VERSION = '0.5.0.0';"), true);
  assert.equal(readText('index.html').includes('(v0.5.0.0)'), true);
  assert.equal(readText('src/editor/FeiTuEditorHost.ft-editor.dev.js').includes('FT Statistics · GW v0.5.0.0'), true);

  // KISS 行数与零 AdditiveBlending 核查
  const lineChecks = [
    ['src/main.js', 500],
    ['src/ui/EscPauseMenuOverlay.js', 200],
    ['src/render/BasementArenaAndCustomAssetsRenderer.js', 500],
    ['src/render/NpcGpuVatFactory.js', 220],
  ];
  for (const [rel, maxLines] of lineChecks) {
    const lines = readText(rel).split(/\r?\n/).length;
    assert.ok(lines <= maxLines, `${rel} 行数 ${lines} 超出上限 ${maxLines}`);
  }
  assert.equal(readText('src/render/BasementArenaAndCustomAssetsRenderer.js').includes('THREE.AdditiveBlending'), false);
});
