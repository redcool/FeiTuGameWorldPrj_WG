// Decision70V0300ZeroCopyAndEngine3.test.mjs — 决策 #70 Phase M5（v0.3.0.0）R1~R8 专项回归测试。
// 覆盖：
//   TC-V0300-01：R1 三层零拷贝硬校验（vendor/FTEngine & vendor/FTCommonTools 软归档退役、0 vendor 导入、importmap/FtWorkspaceLoader、SourceCopyGuard 0 违规）
//   TC-V0300-02：R2 FT_PBR 真上屏集成（convertSceneToFtPbr 保活 DoubleSide/InstancedMesh/vertexColors/GPU VAT、<=16 纹理槽、r.PbrMode 热切与 4 轮 dispose 清零）
//   TC-V0300-03：R4/R6 SoulsCameraRig v2.1 物理球体与围墙分流（修复 seg.position 漏洞、4.1 CAMERA_COLLISION vs 4.2 CAMERA_DITHER、锁敌与 debugVisualizer）
//   TC-V0300-04：R6 GPU AnimTexture 默认化（50 骨人形 + 71 骨机甲 auto->float32 + rigid_procedural 免黄警 + SharedBoneTexturePool）
//   TC-V0300-05：R7/R8 mountFtDevToolsDefault + FT Statistics 0 '--' 空壳 + UE 指令台 + WebBundlePackager/ReleaseBundleAuditor 0 KB 剥离与 SPEC-ENG-KISS-001 <=600L

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createFtPbrAndAnimIntegration } from '../src/render/FtPbrAndAnimIntegration.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { mountFtDevToolsDefault } from '@ft/engine/editor/mountFtDevToolsDefault.js';
import { FT_PBR_DIAGNOSTIC_MODES } from '@ft/engine/rendering/pbr/FtPbrMaterialAdapter.js';
import { ANIMATION_MODES, CPU_FALLBACK_REASONS } from '@ft/engine/animation/CharacterAnimationComponent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0300-01 R1 三层零拷贝硬校验：vendor/ 副本已软归档、全仓 0 vendor 引用、双 HTML importmap 与 SourceCopyGuard 0 违规', () => {
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'vendor', 'FTEngine')), false);
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'vendor', 'FTCommonTools')), false);
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'vendor', 'three', 'three.module.js')), true);
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'vendor', 'jsm')), true);
  assert.equal(
    fs.existsSync(path.join(PROJECT_ROOT, '.trash', '2026-12-15_v0300_retired_vendor_copies', 'vendor', 'FTEngine')),
    true,
    '退役的 vendor/FTEngine 必须软归档在 .trash/（严禁物理删除）'
  );

  // package.json 零拷贝配置校验
  const pkg = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '0.5.1.0');
  assert.equal(pkg.type, 'module');
  assert.ok(pkg.scripts.test.includes('FtWorkspaceLoader.mjs'));
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'node_modules')), false, '严禁生成 node_modules 副本');

  // 双 HTML importmap 同步校验
  for (const relHtml of ['index.html', 'tools/anim-blend-editor.html']) {
    const html = fs.readFileSync(path.join(PROJECT_ROOT, relHtml), 'utf8');
    assert.ok(html.includes('"@ft/engine/": "/@ft-engine/"'), `${relHtml} 必须声明 @ft/engine/ 映射`);
    assert.ok(html.includes('"@ft/common/": "/@ft-common/"'), `${relHtml} 必须声明 @ft/common/ 映射`);
  }

  // 全仓 src/ 与 tests/ 严禁任何相对 vendor/FTEngine 或 vendor/FTCommonTools 导入
  const badImports = [];
  const vendorImportRe = /from\s+['"][^'"]*vendor\/(?:FTEngine|FTCommonTools)\//;
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(js|mjs)$/.test(ent.name)) {
        const txt = fs.readFileSync(full, 'utf8');
        if (vendorImportRe.test(txt)) badImports.push(path.relative(PROJECT_ROOT, full));
      }
    }
  };
  walk(path.join(PROJECT_ROOT, 'src'));
  walk(path.join(PROJECT_ROOT, 'tests'));
  assert.deepEqual(badImports, [], `发现残留 vendor 副本导入：${badImports.join(', ')}`);

  // 官方 QA 工具箱 SourceCopyGuard --forbid-vendor-copy --check-legacy-shims 严格 0 违规
  const qaCli = path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'qa-automation-toolkit', 'run-qa-toolkit.mjs');
  const gateOut = execFileSync(
    process.execPath,
    [qaCli, 'gate', '--target', PROJECT_ROOT, '--forbid-vendor-copy', '--check-legacy-shims'],
    { encoding: 'utf8' }
  );
  assert.ok(gateOut.includes('✅ PASS') && gateOut.includes('0 违规'), gateOut);
});

test('TC-V0300-02 R2 FT_PBR 真上屏集成：保活 DoubleSide/InstancedMesh/vertexColors/GPU VAT、<=16 纹理槽、r.PbrMode 热切与 4 轮清零', () => {
  const mockThree = { DoubleSide: 2, FrontSide: 0 };
  const makeMat = (opts = {}) => ({
    type: 'MeshStandardMaterial',
    side: opts.doubleSided ? 2 : 0,
    vertexColors: Boolean(opts.vertexColors),
    map: { id: 'albedo' },
    normalMap: { id: 'normal' },
    roughnessMap: { id: 'rough' },
    transparent: false,
    depthWrite: true,
    userData: opts.userData || {},
    customProgramCacheKey: opts.cacheKey ? () => opts.cacheKey : undefined,
    onBeforeCompile: opts.onBeforeCompile || undefined,
    disposed: false,
    clone() {
      return { ...this, userData: { ...(this.userData || {}) }, disposed: false };
    },
    dispose() {
      this.disposed = true;
    },
  });

  const bodyMat = makeMat({
    doubleSided: true,
    userData: { ftAnimTexture: true, ftAnimTextureKind: 'multi_clip_vat' },
    cacheKey: 'ft_multi_clip_bone_tex_8_flash',
    onBeforeCompile: () => {},
  });
  const socketMat = makeMat({
    userData: { ftAnimTexture: true, ftAnimTextureKind: 'gpu_socket' },
    cacheKey: 'ft_gpu_socket_8',
    onBeforeCompile: () => {},
  });
  const instMat = makeMat({ vertexColors: true });

  const mockRoot = {
    children: [
      { isMesh: true, isSkinnedMesh: true, material: bodyMat, geometry: { attributes: {} } },
      { isMesh: true, material: socketMat, geometry: { attributes: {} } },
      { isMesh: true, isInstancedMesh: true, material: instMat, geometry: { attributes: { color: {} } } },
    ],
    traverse(fn) {
      fn(this);
      for (const c of this.children) fn(c);
    },
  };

  for (let round = 0; round < 4; round += 1) {
    const integ = createFtPbrAndAnimIntegration({ THREE: mockThree });
    const h = integ.upgradeSubtreeToFtPbr(mockRoot, 'steelbone_0_0');
    assert.ok(h && h.convertedCount === 3, `应转换全部 3 个材质，实测 ${h?.convertedCount}`);
    assert.ok(integ.pbrAdapter.maxTextureSlotsUsed <= 16, '纹理槽必须 <= 16');
    assert.equal(mockRoot.children[0].material.side, 2, 'DoubleSide 必须严格保活');
    assert.equal(mockRoot.children[2].material.vertexColors, true, 'InstancedMesh vertexColors 必须保活');

    // 验证 GPU VAT 主体与 GPU Socket 挂件拥有不同 programCacheKey，杜绝 shader 误复用
    const keyBody = mockRoot.children[0].material.customProgramCacheKey();
    const keySocket = mockRoot.children[1].material.customProgramCacheKey();
    assert.notEqual(keyBody, keySocket, `VAT 与 Socket 着色器缓存键不可冲突：${keyBody} vs ${keySocket}`);

    // 验证 r.PbrMode 热切与全局滑杆
    const abRes = integ.pbrAdapter.setPbrDiagnosticMode(FT_PBR_DIAGNOSTIC_MODES.STANDARD_AB_DIAGNOSTIC);
    assert.equal(abRes.mode, FT_PBR_DIAGNOSTIC_MODES.STANDARD_AB_DIAGNOSTIC);
    assert.equal(abRes.isDiagnosticFallback, true);
    const pbrRes = integ.pbrAdapter.setPbrDiagnosticMode(FT_PBR_DIAGNOSTIC_MODES.FT_PBR);
    assert.equal(pbrRes.mode, FT_PBR_DIAGNOSTIC_MODES.FT_PBR);
    assert.equal(pbrRes.isDiagnosticFallback, false);
    const params = integ.pbrAdapter.setGlobalParams({ rainWetness: 0.45, interiorFloor: 0.26 });
    assert.equal(params.rainWetness, 0.45);

    integ.dispose();
    assert.equal(integ.pbrAdapter.convertedCount, 0, 'dispose 后句柄数与转换计数必须归零');
    // 复位材质以便下一轮 4 轮压测
    mockRoot.children[0].material = bodyMat;
    mockRoot.children[1].material = socketMat;
    mockRoot.children[2].material = instMat;
  }
});

test('TC-V0300-03 R4/R6 钢骨村围墙 BLAS 坐标修复与 4.1 COLLISION / 4.2 DITHER 分流 + SoulsCameraRig v2.1', () => {
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null, camera: null });
  const diag = bridge.getDiagnostics();
  const blasIds = diag.physicsSpringArm?.registeredBlasIds || [];
  assert.ok(
    blasIds.includes('blas_steelbone_perimeter') &&
      blasIds.includes('blas_steelbone_perimeter_dither') &&
      blasIds.includes('blas_steelbone_scenekit_collision') &&
      blasIds.includes('blas_steelbone_slim_dither'),
    `围墙与场景套件必须完成 4.1 COLLISION / 4.2 DITHER 分流注册：${JSON.stringify(blasIds)}`
  );

  // 确认东防线实墙 x≈92.5, z≈82.25 不再错注册在 (0,0,0) 而是真正在东围墙位置阻挡相机球扫
  const hit = bridge.pipeline.physics.world.raycast(
    { x: 88, y: 1.5, z: 82 },
    { x: 1, y: 0, z: 0 },
    10
  );
  assert.ok(hit && hit.point && Math.abs(hit.point.x - 91.9) < 0.8, `东防线实墙应在 x≈91.9 命中，实际 ${JSON.stringify(hit)}`);

  const rig = bridge.createBoundSoulsCameraRig({ near: 0.15, far: 320, aspect: 16 / 10 });
  const dbg = rig.executeDebugCommand('cam.DebugSphere 1');
  assert.equal(dbg.debugSphere ?? dbg.enabled ?? dbg.ok, true, `SoulsCameraRig v2.1 必须支持 cam.DebugSphere 1: ${JSON.stringify(dbg)}`);
  bridge.dispose();
});

test('TC-V0300-04 R6 GPU AnimTexture 默认化：50 骨人形 + 71 骨机甲自动升格 float32 + rigid_procedural 零黄警', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const integ = createFtPbrAndAnimIntegration({ THREE: null, simulation: sim });
  const heroComp = integ.registerHeroGpuVat();
  const mechComp = integ.registerReconMech71Bone({ boneCount: 71, maxSpanMeters: 3.35 });

  assert.equal(heroComp.mode, ANIMATION_MODES.GPU_ANIM_TEXTURE);
  assert.equal(mechComp.mode, ANIMATION_MODES.GPU_ANIM_TEXTURE);
  assert.equal(mechComp.precisionDecision.precision, 'float32', '71 骨 3.35m 机甲 precision=auto 必须自动升格 float32 防抖');

  integ.syncLiveAnimCounters({
    npcGpuVat: 11,
    npcCpuSkinned: 0,
    humanoidEnemyGpuVat: 0,
    rigidProceduralEnemies: 4,
    animMs: 0.08,
  });
  const stats = integ.getAnimStats();
  assert.equal(stats.gpuVatInstances, 13, '1 主角 + 1 机甲 + 11 钢骨村 GPU VAT 村民 = 13');
  assert.equal(stats.cpuSkinnedCount, 0);
  assert.equal(stats.rigidProceduralCount, 4);
  assert.equal(stats.cpuFallbackWarning, false, 'rigid_procedural 严禁触发误报黄警');
  assert.equal(CPU_FALLBACK_REASONS.RIGID_PROCEDURAL, 'rigid_procedural');
  integ.dispose();
});

test('TC-V0300-05 R7/R8 mountFtDevToolsDefault 零空壳 + WebBundlePackager 0 B 剥离 + SPEC-ENG-KISS-001 <=600L', async () => {
  // 1) mountFtDevToolsDefault 无 DOM 态下安全工作、UE 指令台可执行 20 条内置指令、release 模式自动禁用
  const releaseStub = mountFtDevToolsDefault({ isRelease: true });
  assert.equal(releaseStub.mounted, false);
  assert.equal(releaseStub.isRelease, true);

  const integ = createFtPbrAndAnimIntegration({ THREE: null });
  integ.registerHeroGpuVat();
  integ.registerReconMech71Bone();
  const devTools = mountFtDevToolsDefault({
    isDev: true,
    autoMount: false,
    sceneGraphWorld: integ.sceneGraphWorld,
    pbrAdapter: integ.pbrAdapter,
    animController: integ.animController,
  });
  devTools.statisticsOverlay.bindRenderer(
    {
      info: { render: { calls: 98, triangles: 42000 }, memory: { geometries: 45, textures: 12 } },
      domElement: { clientWidth: 1280, clientHeight: 800 },
    },
    null,
    {
      getTextureSlots: () => 8,
      getAnimStats: () => integ.getAnimStats(),
      getPhysicsStats: () => ({ cpuQueryMs: 0.14, gpuParticleCount: 180 }),
    }
  );
  const snap = devTools.statisticsOverlay.sampleAndUpdate(16.6);
  assert.ok(snap.drawCalls === 98 && snap.activeTextureUnits === 8 && snap.anim.gpuVatInstances >= 2);
  const rhiCmd = devTools.execCommand('stat rhi');
  assert.equal(rhiCmd.ok, true);
  devTools.dispose();
  integ.dispose();

  // 2) 新增模块严格遵守 SPEC-ENG-KISS-001 <= 600L
  for (const rel of [
    'src/main.js',
    'src/render/SharedVillageAssetLoader.js',
    'src/render/FtPbrAndAnimIntegration.js',
    'src/render/NpcGpuVatFactory.js',
    'tools/dev-server.mjs',
    'tools/build-release.mjs',
  ]) {
    const lineCount = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lineCount <= 600, `${rel} 行数 ${lineCount} 超出 SPEC-ENG-KISS-001 600L 限制`);
  }

  // 3) 真实执行 WebBundlePackager + ReleaseBundleAuditor 核验 dist-web 闭环（editor/ === 0 B、0 未解析裸说明符）
  const packagerUrl = pathToFileURL(
    path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'cross-platform-shell', 'WebBundlePackager.js')
  ).href;
  const auditorUrl = pathToFileURL(
    path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'qa-automation-toolkit', 'ReleaseBundleAuditor.js')
  ).href;
  const { packageReleaseWebBundle } = await import(packagerUrl);
  const { auditReleaseBundle } = await import(auditorUrl);

  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'ftgw-v0300-final-'));
  try {
    const packReport = await packageReleaseWebBundle({
      projectRootDirectory: PROJECT_ROOT,
      outputDirectory: tmpDist,
      shellConfig: {
        projectId: 'feitu-game-world',
        productName: '废土中的正义',
        appIdentifier: 'com.feitu.gameworld',
        version: '0.5.1.0',
        semverVersion: '0.3.0',
        commercialMode: 'procedural-only',
        webRoot: '.',
        entryHtml: 'index.html',
        runtimeEntries: ['index.html', 'style.css', 'src', 'content', 'vendor'],
        enabledPlugins: [],
      },
    });
    assert.ok(packReport.zeroCopyClosure.engineFiles.length > 0, 'dist-web 必须自动闭合打包 _ft_engine 依赖');
    assert.ok(packReport.zeroCopyClosure.commonFiles.length > 0, 'dist-web 必须自动闭合打包 _ft_common 依赖');
    const audit = auditReleaseBundle({ bundleDirectory: tmpDist, targetPlatform: 'web' });
    assert.equal(audit.passed, true, `ReleaseBundleAuditor 必须 0 违规：${JSON.stringify(audit.issues)}`);
    assert.equal(fs.existsSync(path.join(tmpDist, '_ft_engine', 'editor')), false);
    assert.equal(fs.existsSync(path.join(tmpDist, 'src', 'editor')), false);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});

test('TC-V0300-06 SP-32（F1 防双重翻转）& SP-33（离线包发布标记 0-404）& 旧 vendor 注释清零回归', async () => {
  // 1) src/main.js 严守 <=600L、识别 __FT_RELEASE_BUNDLE__ 与 ./_ft_engine/ 跳过 dev editor，且 dev-resident 态不重复 toggle F1
  const mainSrc =
    fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'main.js'), 'utf8') +
    '\n' +
    fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'core', 'PlayerInputBootstrap.js'), 'utf8') +
    '\n' +
    fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'core', 'DevEditorLazyLoader.js'), 'utf8');
  const mainLines = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'main.js'), 'utf8').split(/\r?\n/).length;
  assert.ok(mainLines <= 600, `src/main.js 行数 ${mainLines} 超出 600L 红线`);
  assert.ok(mainSrc.includes('__FT_RELEASE_BUNDLE__'), 'src/main.js 必须识别 window.__FT_RELEASE_BUNDLE__');
  assert.ok(mainSrc.includes('./_ft_engine/'), 'src/main.js 必须识别离线包 ./_ft_engine/ importmap 特征');
  assert.ok(
    mainSrc.includes('if (!devEditorHandle)') &&
      mainSrc.includes('event.preventDefault()') &&
      !mainSrc.includes('devEditorHandle.toggle()'),
    'SP-32：src/main.js 已挂载态必须彻底去重 F1 重复 toggle（仅保留 preventDefault 与未挂载时按需拉起），由引擎侧唯一接管 F1'
  );

  // 2) FeiTuEditorHost.ft-editor.dev.js 无旧 vendor/FTEngine 注释残留
  const hostSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'editor', 'FeiTuEditorHost.ft-editor.dev.js'),
    'utf8'
  );
  assert.equal(hostSrc.includes('vendor/FTEngine/'), false, 'FeiTuEditorHost.ft-editor.dev.js 严禁残留旧 vendor/FTEngine/ 注释');

  // 3) tools/build-release.mjs 产出离线包必须注入 window.__FT_RELEASE_BUNDLE__ = true 且过 ReleaseBundleAuditor
  const auditorUrl = pathToFileURL(
    path.resolve(PROJECT_ROOT, '..', 'FTCommonTools', 'qa-automation-toolkit', 'ReleaseBundleAuditor.js')
  ).href;
  const { auditReleaseBundle } = await import(auditorUrl);
  const tmpDist = path.join(os.tmpdir(), `ftgw-sp33-check-${Date.now()}`);
  try {
    execFileSync(
      process.execPath,
      [path.join(PROJECT_ROOT, 'tools', 'build-release.mjs'), '--out', tmpDist],
      { cwd: PROJECT_ROOT, encoding: 'utf8' }
    );
    const bundledHtml = fs.readFileSync(path.join(tmpDist, 'index.html'), 'utf8');
    assert.ok(
      bundledHtml.includes('window.__FT_RELEASE_BUNDLE__ = true;'),
      'SP-33：build-release.mjs 产出的离线包 index.html 必须注入 window.__FT_RELEASE_BUNDLE__ = true;'
    );
    const audit = auditReleaseBundle({ bundleDirectory: tmpDist, targetPlatform: 'web' });
    assert.equal(audit.passed, true, `SP-33 离线包 ReleaseBundleAuditor 必须 0 违规：${JSON.stringify(audit.issues)}`);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});
