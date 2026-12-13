// Decision64V0280Integration.test.mjs — 决策 #64 夜班 Round 1 Step C（FeiTuGameWorld v0.2.8.0）回归单测：
//   TC-V0280-01：FTEngine v0.3.3.0 + FTCommonTools v0.0.1.41 双底座 0 漂移 + dist-web 0 KB 剥离 editor/* & static-dev-server
//   TC-V0280-02：FtV0330EffectsSubsystem（ThreePostProcessComposer 视口解耦/LUT/uInteriorBlend + ThreeTerrainAndWaterAdapter
//                钢骨村0显存休眠/白河多人涉水/弹坑 + TrailRenderer #RRGGBB/breakStrip + Hitstop 32/52/65/90ms 与 0伤0ms + SoulsCameraRig内聚屏震）
//   TC-V0280-03：WastelandSystemsBridge（SaveSystem 3槽+autosave+迁移+坏档自愈 + LocalizationManager+SdfTextRenderer.prewarm() + AnimationStateMachine）
//   TC-V0280-04：GD-GW-POLISH-063 & ART-GW-PROD-001 钢骨村 13 村民三层对话 + B02 试刀靶桩 + [X] BoxScan + startGame.bat CRLF + v0.2.8.0
//   TC-V0280-05：SPEC-ENG-KISS-001 新增模块行预算守卫（<= 600L）

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  EXTERIOR_WORLD_POIS,
  STEELBONE_PRACTICE_DUMMY_ANCHOR,
  STEELBONE_PROLOGUE_NPCS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import { resolveAtmosphereStageForLogicalPos, STAGE_ATMOSPHERE_IDS } from '../src/render/FtV0330EffectsSubsystem.js';
import { createWastelandSystemsBridge } from '../src/core/WastelandSystemsBridge.js';
import { createWindowInputGuard } from '../src/core/WindowInputGuard.js';
import { createMemoryStorageAdapter } from '../vendor/FTEngine/world/save-system/SaveChecksumAndStorage.js';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(testDir, '..');

test('TC-V0280-01 双底座同步 0 漂移（FTEngine v0.3.3.0 + FTCommonTools v0.0.1.41）+ WebBundlePackager & ReleaseBundleAuditor 0 KB 剥离', async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, 'ft-engine.sync.json'), 'utf8'));
  const lock = JSON.parse(
    fs.readFileSync(path.join(projectRoot, 'vendor', 'FTEngine', '.ft-engine-sync-lock.json'), 'utf8')
  );
  assert.equal(lock.engineVersion, '0.3.3.0');
  for (const mod of ['audio', 'rendering/terrain', 'rendering/water', 'rendering/foliage', 'rendering/interactive-field']) {
    assert.ok(manifest.modules.includes(mod), `ft-engine.sync.json 必须声明 ${mod}`);
  }
  assert.equal(
    fs.existsSync(path.join(projectRoot, 'vendor', 'FTCommonTools', 'static-dev-server')),
    false,
    'vendor/FTCommonTools/static-dev-server 必须已软迁移清除，确保正式包 0 KB 剥离'
  );

  // 真实执行 sync-ft-engine --check
  const syncScript = path.resolve(projectRoot, '..', 'FTCommonTools', 'sync-ft-engine', 'sync-ft-engine.mjs');
  const syncOut = execFileSync(process.execPath, [syncScript, '--project', projectRoot, '--check'], {
    encoding: 'utf8',
  });
  assert.ok(syncOut.includes('ok=true') && syncOut.includes('engineVersion=0.3.3.0'), syncOut);

  // 真实执行 WebBundlePackager + ReleaseBundleAuditor 审计 dist-web 严格 0 KB editor/* & static-dev-server
  const packagerUrl = pathToFileURL(
    path.resolve(projectRoot, '..', 'FTCommonTools', 'cross-platform-shell', 'WebBundlePackager.js')
  ).href;
  const auditorUrl = pathToFileURL(
    path.resolve(projectRoot, '..', 'FTCommonTools', 'qa-automation-toolkit', 'ReleaseBundleAuditor.js')
  ).href;
  const { packageReleaseWebBundle } = await import(packagerUrl);
  const { auditReleaseBundle } = await import(auditorUrl);

  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ftgw-v0280-dist-'));
  try {
    await packageReleaseWebBundle({
      projectRootDirectory: projectRoot,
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
      fs.existsSync(path.join(tmpOutDir, 'vendor', 'FTEngine', 'editor')),
      false,
      'dist-web 严禁包含 vendor/FTEngine/editor'
    );
    assert.equal(
      fs.existsSync(path.join(tmpOutDir, 'vendor', 'FTCommonTools', 'static-dev-server')),
      false,
      'dist-web 严禁包含 vendor/FTCommonTools/static-dev-server'
    );
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
});

test('TC-V0280-02 FtV0330EffectsSubsystem：后效视口解耦/室内不压暗 + 白河水体按需激活 + TrailRenderer + Hitstop 0伤0ms + SoulsCameraRig内聚屏震', () => {
  const bridge = createFtWorldPipelineBridge({
    THREE: null,
    scene: null,
    viewportWidth: 1280,
    viewportHeight: 800,
    attachProfilerToWindow: false,
  });

  try {
    const fx = bridge.effectsV0330;
    assert.ok(fx, 'bridge 必须挂载 effectsV0330 子系统');

    // 1) ThreePostProcessComposer 视口解耦（390×844 与 1920×1080 均零裁切、rtRebuildCount===0）
    bridge.setViewportSize(390, 844);
    bridge.setDrsScale(0.75);
    const postDiag = fx.postComposer.getDiagnostics();
    assert.equal(postDiag.viewportWidth, 390);
    assert.equal(postDiag.viewportHeight, 844);
    assert.equal(postDiag.rtRebuildCount, 0);
    assert.equal(postDiag.usesHardwareAdditiveBlending, false);

    // 2) 钢骨村 0 显存水体休眠 vs 白河 (250, 140) 自动激活 + 多人涉水 + 爆桶弹坑
    assert.equal(resolveAtmosphereStageForLogicalPos(50, 50), STAGE_ATMOSPHERE_IDS.STEELBONE_MORNING);
    assert.equal(resolveAtmosphereStageForLogicalPos(148, 46), STAGE_ATMOSPHERE_IDS.WASTELAND_DUSK);
    assert.equal(resolveAtmosphereStageForLogicalPos(250, 148), STAGE_ATMOSPHERE_IDS.BAIHE_ACID_MIST);

    bridge.updateEnvironment(1 / 60, {
      playerPosition: { x: 50, y: 0, z: 50 },
      playerLogicalPosition: { x: 50, y: 0, z: 50 },
      isInterior: true,
    });
    assert.equal(fx.postComposer.getDiagnostics().interiorBlend, 1.0, '进屋必须激活 uInteriorBlend=1.0');
    assert.equal(fx.baiheTerrainWater.getDiagnostics().waterEnabled, false, '钢骨村内白河水体必须休眠');
    assert.equal(bridge.getPassTextureUnits().water, 0);

    bridge.updateEnvironment(1 / 60, {
      playerPosition: { x: 250, y: 0, z: 140 },
      playerLogicalPosition: { x: 250, y: 0, z: 140 },
      playerVelocity: { x: 2.2, z: 0 },
      isInterior: false,
      wadingActors: [{ position: [252, 0, 142], speed: 2.0, isWading: true }],
    });
    assert.equal(fx.baiheTerrainWater.getDiagnostics().waterEnabled, true, '白河浅滩必须自动激活水体');
    assert.ok(fx.baiheTerrainWater.getDiagnostics().totalWadingActorsInjected >= 2, '应支持多角色涉水波纹');
    const craterRes = fx.stampExplosionCrater(250, 140, 2.8, 0.38);
    assert.ok(craterRes, '爆桶弹坑压印必须返回结果');

    // 3) TrailRenderer 砍刀拖尾（#RRGGBB + breakStrip 断带）
    fx.beginBladeSwing(true);
    fx.sampleBladeTrail([50, 1.2, 50], [51, 1.3, 50.2], true);
    fx.sampleBladeTrail([50.2, 1.2, 50.4], [51.2, 1.3, 50.9], true);
    fx.bladeTrail.update(1 / 60, { x: 50, y: 3, z: 55 });
    assert.ok(fx.bladeTrail.getDiagnostics().activeSampleCount >= 2);
    assert.ok(fx.bladeTrail.getColors().coreColorRgb[0] > 0.95, '应正确解析 #FFF3D6 字符串色值');
    fx.endBladeSwing();

    // 4) HitstopController（32/52/65/90ms + 决策 #N1 硬红线：0 伤冷铁严格 0ms！）
    const deflectRes = fx.triggerCombatHitstop('ZERO_DAMAGE_DEFLECT', { isZeroDamageDeflect: true });
    assert.equal(deflectRes.triggered, false);
    assert.equal(deflectRes.appliedMs, 0, '决策 #N1 硬红线：0 伤冷铁弹开顿帧必须严格 === 0ms');
    const lightRes = fx.triggerCombatHitstop('LIGHT_HIT', { priority: 1 });
    assert.equal(lightRes.triggered, true);
    assert.equal(lightRes.appliedMs, 32);
    const heavyRes = fx.triggerCombatHitstop('HEAVY_HIT', { priority: 2 });
    assert.equal(heavyRes.appliedMs, 52);
    const stepFrozen = fx.stepHitstop(0.016);
    assert.equal(stepFrozen.isFrozen, true);
    assert.ok(stepFrozen.scaledDt < 0.016);
    fx.hitstopController.reset();

    // 5) SoulsCameraRig 内聚绑定 CameraImpulseRig（移除旧 v0.2.0.1 SoulsCameraRig.js:229 偏置守卫）
    const rig = bridge.createBoundSoulsCameraRig({ cameraOptions: { distance: 5.2 } });
    assert.equal(rig.impulseRig, fx.cameraImpulseRig, 'SoulsCameraRig 必须内聚绑定 CameraImpulseRig');
    fx.addCombatImpulse({ linear: [0.1, -0.05, 0.12], angular: [0.02, 0, 0.03] });
    const pose = rig.update({ deltaSeconds: 1 / 60, targetPosition: { x: 50, y: 0, z: 50 }, instant: true });
    assert.ok(Math.hypot(pose.target.x - 50, pose.target.z - 50) < 0.25, 'v0.3.3.0 SoulsCameraRig 原生双参不再偏移');
  } finally {
    bridge.dispose();
  }
});

test('TC-V0280-03 WastelandSystemsBridge：SaveSystem 多槽/迁移/坏档自愈 + LocalizationManager+SdfTextRenderer.prewarm + AnimationStateMachine', async () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null, attachProfilerToWindow: false });
  const memStorage = createMemoryStorageAdapter();
  const sys = createWastelandSystemsBridge({
    simulation: sim,
    sdfTextRenderer: bridge.sdfTextRenderer,
    storageAdapter: memStorage,
    namespace: 'test_gw_v0280',
  });

  try {
    // 1) LocalizationManager + SdfTextRenderer.prewarm() 首帧零缺字预热
    const prewarmRes = sys.prewarmSdfTarget(bridge.sdfTextRenderer);
    assert.ok(prewarmRes && prewarmRes.glyphCount > 20, '必须提取出钢骨村标牌与战斗字符集');
    assert.equal(sys.i18n.t('signs.b01'), '03号掩体 · 安全区');
    assert.equal(sys.i18n.t('signs.b01', null, { locale: 'en-US' }), 'B01 Shelter 03');

    // 2) SaveSystem 写入 slot_0、修改运行态、读档精确恢复
    sim.player.highEntropyAlloyBalance = 88;
    sim.teleportPlayerToLogicalPosition({ x: 62, y: 0, z: 44 });
    const saveRes = await sys.saveGameSlot('slot_0', '测试档');
    assert.equal(saveRes.ok, true);
    assert.equal((await sys.listSaveSlots()).length, 1);

    // 越界槽位受 maxManualSlots=3 约束
    await assert.rejects(() => sys.saveGameSlot('slot_3'), /越界|maxManualSlots/);

    sim.player.highEntropyAlloyBalance = 0;
    sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 50 });
    const loadRes = await sys.loadGameSlot('slot_0');
    assert.equal(loadRes.ok, true);
    assert.equal(sim.player.highEntropyAlloyBalance, 88);
    const restoredPos = sim.getPlayerLogicalPosition();
    assert.ok(Math.abs(restoredPos.x - 62) < 0.2 && Math.abs(restoredPos.z - 44) < 0.2);

    // 坏档隔离自愈：人为破坏 slot_0 JSON 后读档绝不崩溃
    await memStorage.setItem('test_gw_v0280:slot:slot_0', '{corrupted_json');
    const recoverRes = await sys.loadGameSlot('slot_0');
    assert.equal(recoverRes.recoveredFromCorruption, true, '坏档必须自动隔离并回退安全快照');

    // 3) AnimationStateMachine：Roll -> AttackLight 取消窗与平滑 fadeWeight
    sys.animStateMachine.setTrigger('roll');
    let st = sys.animStateMachine.evaluate(0.016);
    assert.equal(st.stateId, 'Roll');
    st = sys.animStateMachine.evaluate(0.38); // normalizedTime >= 0.68
    sys.animStateMachine.setTrigger('attackLight');
    st = sys.animStateMachine.evaluate(0.016);
    assert.equal(st.stateId, 'AttackLight', '翻滚末段 >=0.68 必须支持平滑取消接轻砍');
    assert.ok(st.fadeWeight >= 0 && st.fadeWeight <= 1);
  } finally {
    sys.dispose();
    bridge.dispose();
  }
});

test('TC-V0280-04 钢骨村 13 村民三层对话 + B02 试刀靶桩 + [X] BoxScan + startGame.bat 纯 CRLF & v0.2.8.0', () => {
  // 1) 13 位正典村民全部具备三层对话与 ambientBark
  assert.equal(STEELBONE_PROLOGUE_NPCS.length, 13);
  for (const npc of STEELBONE_PROLOGUE_NPCS) {
    assert.ok(typeof npc.dialogueMidProgress === 'string' && npc.dialogueMidProgress.length > 0, `${npc.npcId} 缺二层台词`);
    assert.ok(typeof npc.dialogueAfterArrival === 'string' && npc.dialogueAfterArrival.length > 0, `${npc.npcId} 缺三层台词`);
    assert.ok(typeof npc.ambientBark === 'string' && npc.ambientBark.length > 0, `${npc.npcId} 缺 ambientBark`);
  }

  // 2) 中段进度对话切换 + B02 安全区试刀靶桩触发 + [X] BoxScan
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.heroProfile.weaponBladeHoned = true;
  const talkRes = sim.interactWithNpc('npc_luo_smith');
  assert.equal(talkRes.triggered, true);
  assert.ok(talkRes.line.includes('靶桩'), `磨刀后罗拓应切换二层台词，实际: ${talkRes.line}`);

  let dummyHitPayload = null;
  sim.on('practiceDummyHit', (p) => { dummyHitPayload = p; });
  sim.teleportPlayerToLogicalPosition({
    x: STEELBONE_PRACTICE_DUMMY_ANCHOR.localPosition.x + 1.2,
    y: 0,
    z: STEELBONE_PRACTICE_DUMMY_ANCHOR.localPosition.z,
  });
  sim.triggerPlayerAttack(true);
  for (let i = 0; i < 12 && !dummyHitPayload; i += 1) {
    sim.step(0.05, {});
  }
  assert.ok(dummyHitPayload && dummyHitPayload.damageAmount > 0, '在 B02 门外靶桩挥砍必须触发 practiceDummyHit');

  const scanRes = sim.scanNearbyTargets(32);
  assert.ok(Array.isArray(scanRes.crates) && scanRes.crates.length > 0, '村内 32m BoxScan 应发现可搜刮补给点');

  // 3) [X] 按键绑定 BoxScan
  const guard = createWindowInputGuard();
  guard.handleKeyDown('KeyX');
  assert.equal(guard.consumeFrameEdgePresses().boxScanPressed, true);

  // 4) -1,0 补齐第 2 枚爆桶 + startGame.bat 纯 CRLF 无 BOM + v0.2.8.0
  assert.equal(EXTERIOR_WORLD_POIS['-1,0'].l3ExplosiveBarrels.length, 2);
  const batBuf = fs.readFileSync(path.join(projectRoot, 'startGame.bat'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGame.bat 严禁含 UTF-8 BOM');
  const batStr = batBuf.toString('utf8');
  assert.ok(batStr.includes('v0.2.8.0'), 'startGame.bat 必须标明 v0.2.8.0');
  assert.equal(/(?<!\r)\n/.test(batStr), false, 'startGame.bat 必须为纯 CRLF');
});

test('TC-V0280-05 SPEC-ENG-KISS-001 新增业务模块行数严守 <= 600L', () => {
  for (const relPath of [
    'src/render/FtV0330EffectsSubsystem.js',
    'src/render/BaiheShallowWaterAndCraterPatch.js',
    'src/core/WastelandSystemsBridge.js',
  ]) {
    const lines = fs.readFileSync(path.join(projectRoot, relPath), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 600, `${relPath} 行数 ${lines} 超出 SPEC-ENG-KISS-001 600L 红线`);
  }
});

test('TC-V0280-06 极速热修回归：SP-29 白河水体浮出/弹坑有效 + SP-30 返村修剪<=9块 + SP-31 竖屏扫键/桌面提示/上下文恢复', () => {
  // 1) SP-29：水体参数必须浮出地面（waterY > 0, width >= 80, depth >= 24），钢骨村休眠，白河启用且弹坑返回 applied=true & updatedVertices>0
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null, camera: null });
  const diag0 = bridge.effectsV0330.getDiagnostics().terrainAndWater;
  assert.equal(diag0.waterEnabled, false, '钢骨村初始必须保持 0 VRAM 水体休眠');
  assert.ok(diag0.waterConfig.waterY > 0, `SP-29 水面高度应浮出地面 (>0)，实际 ${diag0.waterConfig.waterY}`);
  assert.ok(diag0.waterConfig.width >= 80, `SP-29 水面宽度应 >= 80m，实际 ${diag0.waterConfig.width}`);
  assert.ok(diag0.waterConfig.depth >= 24, `SP-29 水面纵深应 >= 24m，实际 ${diag0.waterConfig.depth}`);

  bridge.updateEnvironment(0.016, {
    playerPosition: { x: 50, y: 0, z: 40 },
    playerLogicalPosition: { x: 250, y: 0, z: 140 },
    playerVelocity: { x: 2.2, z: 0 },
  });
  const diagBaihe = bridge.effectsV0330.getDiagnostics().terrainAndWater;
  assert.equal(diagBaihe.waterEnabled, true, '进入白河浅滩 (2,1) 后必须启用动态水体');

  const crater = bridge.effectsV0330.stampExplosionCrater(243, 148, 2.8, 0.38);
  assert.equal(crater.applied, true, 'SP-29 引爆 barrel_2_1_a 压印弹坑必须返回 applied===true');
  assert.ok(crater.updatedVertices > 0, `SP-29 弹坑 updatedVertices 必须 > 0，实际 ${crater.updatedVertices}`);

  // 回到钢骨村再次进入 0 VRAM 休眠
  bridge.updateEnvironment(0.016, {
    playerPosition: { x: 50, y: 0, z: 50 },
    playerLogicalPosition: { x: 50, y: 0, z: 50 },
    playerVelocity: { x: 0, z: 0 },
  });
  assert.equal(bridge.effectsV0330.getDiagnostics().terrainAndWater.waterEnabled, false, '离开白河返村应关闭水体休眠');

  // 2) SP-30：远行至 (2,1) 后返村，加载区块立刻按 loadRadiusChunks=1 修剪至 <= 9 块（无 14 块滞留）
  const sim = createWastelandCombatSimulation({ seed: 20261213 });
  sim.teleportPlayerToLogicalPosition({ x: 250, y: 0, z: 140 });
  sim.step(0.016, {});
  assert.ok(sim.getPlayerLogicalPosition().x > 200, '传送后玩家应真实到达 (2,1) 白河区域');
  sim.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 50 });
  sim.step(0.016, {});
  const loadedAfterReturn = sim.worldStreaming.getSnapshot().loadedChunkKeys.length;
  assert.ok(loadedAfterReturn <= 9, `SP-30 返村后加载区块必须 <= 9，实际 ${loadedAfterReturn}`);

  // 3) SP-31：竖屏扫键 DOM/CSS/JS 绑定 + 桌面控制提示 + webglcontextrestored 转发
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(projectRoot, 'style.css'), 'utf8');
  const mainJs = fs.readFileSync(path.join(projectRoot, 'src/main.js'), 'utf8');
  const rendererJs = fs.readFileSync(path.join(projectRoot, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  assert.ok(html.includes('id="btn-touch-scan"'), 'SP-31 index.html 必须包含竖屏扫键 #btn-touch-scan');
  assert.ok(html.includes('X 扫描') && html.includes('F5/F9'), 'SP-31 桌面控制提示须含 X 扫描 与 F5/F9');
  assert.ok(css.includes('#btn-touch-scan'), 'SP-31 style.css 必须声明 #btn-touch-scan 定位样式');
  assert.ok(mainJs.includes("bindTouchEdgeButton('btn-touch-scan', 'boxScanPressed')"), 'SP-31 main.js 必须绑定扫键到 boxScanPressed');
  assert.ok(rendererJs.includes('webglcontextrestored') && rendererJs.includes('onContextRestored'), 'SP-31 渲染器必须转发 webglcontextrestored');

  const beforeRestore = bridge.effectsV0330.postComposer.getDiagnostics().contextRestoreCount || 0;
  bridge.onContextRestored();
  const afterRestore = bridge.effectsV0330.postComposer.getDiagnostics().contextRestoreCount || 0;
  assert.ok(afterRestore >= beforeRestore + 1, 'SP-31 onContextRestored 必须转发至 postComposer.onContextRestored()');

  bridge.dispose();
});
