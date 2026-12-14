// Decision53V0250Regression.test.mjs — 决策 #53（v0.2.5.0）全量回归单测：
//   TC-V0250-01：官方 ft-engine.sync.json + .ft-engine-sync-lock.json + sync-ft-engine --check 0 漂移
//   TC-V0250-02：FtWorldPipelineBridge（Sky1+1-Tap 云 / 6 探针 Phase E 亮度底线 / DualTiling BoxSceneFog / <=16 纹理单元 / dispose）
//   TC-V0250-03：真 32B BLAS TriangleFlatBvh 零穿面弹簧臂 + IGN 零纹理槽屏门 Dither（depthWrite=true / <0.90m 平滑淡出）
//   TC-V0250-04：±100m 三连原点漂移 0.000000m 误差验证（BLAS 弹簧臂 + 探针 + BoxSceneFog 同源漂移）
//   TC-V0250-05：FTEditor v2.0 双布局（Agent >= 80%）、UE 虚拟目录零 Transform、9 类 JSON 写回与正式包 0 KB 审计
//   TC-V0250-06：SP-27 回归（东村口交接婴儿瞬间短发女名牌切回 + 护送启动瞬间隐去张远过时 ?）

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_EAST_RUIN_FOG_VOLUME,
  STEELBONE_PROBE_VOLUME_SPECS,
  attachIgnScreenDoorDitherToMaterial,
  createFtWorldPipelineBridge,
} from '../src/render/FtWorldPipelineBridge.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { DEFAULT_ZHANGYUAN_ARRIVAL_STORY } from '../src/data/WorldConfigLoader.js';
import {
  AGENT_VIEWPORT_MIN_RATIO,
  EDITOR_LAYOUT_PRESETS,
  computeLayoutMetrics,
  createEditorLayoutManager,
} from '../vendor/FTEngine/editor/EditorLayoutManager.js';
import { createFolderOutlinerState } from '../vendor/FTEngine/editor/FolderOutlinerState.js';
import { DEFAULT_RUNTIME_JSON_SAVE_PREFIXES } from '../../FTCommonTools/static-dev-server/EditorSaveEndpoint.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

test('TC-V0250-01 官方 ft-engine.sync.json 递归同步锁存在且 --check 严格 0 漂移', () => {
  const manifestPath = path.join(projectRoot, 'ft-engine.sync.json');
  const lockPath = path.join(projectRoot, 'vendor', 'FTEngine', '.ft-engine-sync-lock.json');
  assert.ok(fs.existsSync(manifestPath), '缺少 ft-engine.sync.json');
  assert.ok(fs.existsSync(lockPath), '缺少 vendor/FTEngine/.ft-engine-sync-lock.json');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  assert.equal(manifest.enginePath, '../FTEngine');
  assert.equal(manifest.targetDir, 'vendor/FTEngine');
  assert.equal(manifest.includeDevEditor, true);
  assert.ok(lock.syncedModules.includes('rendering/pipeline'), '锁文件必须包含 rendering/pipeline');
  assert.ok(lock.syncedModules.includes('rendering/sky'), '锁文件必须包含 rendering/sky');
  assert.ok(lock.syncedModules.includes('physics'), '锁文件必须包含 physics');
  assert.ok(lock.syncedModules.includes('rendering/box-render'), '锁文件必须包含 rendering/box-render');
  assert.ok(lock.syncedModules.includes('editor'), '锁文件必须包含 editor');

  const officialCli = path.resolve(
    projectRoot,
    '..',
    'FTCommonTools',
    'sync-ft-engine',
    'sync-ft-engine.mjs'
  );
  const upstreamPkgPath = path.resolve(projectRoot, '..', 'FTEngine', 'package.json');
  const upstreamVersion = fs.existsSync(upstreamPkgPath)
    ? JSON.parse(fs.readFileSync(upstreamPkgPath, 'utf8')).version
    : lock.engineVersion;
  if (fs.existsSync(officialCli) && upstreamVersion === lock.engineVersion) {
    const check = spawnSync(process.execPath, [officialCli, '--project', projectRoot, '--check'], {
      encoding: 'utf8',
    });
    assert.equal(
      check.status,
      0,
      `官方 sync-ft-engine --check 失败:\n${check.stdout}\n${check.stderr}`
    );
  } else {
    const vendorCheck = spawnSync('git', ['-C', projectRoot, 'status', '--short', 'vendor/FTEngine'], {
      encoding: 'utf8',
    });
    assert.equal(
      (vendorCheck.stdout || '').trim(),
      '',
      `上游 FTEngine 已并行演进至 ${upstreamVersion}，本地 vendor/FTEngine/ 必须严格 0 漂移未改动`
    );
  }
});

test('TC-V0250-02 FtWorldPipelineBridge：Sky/Probe 室内亮度保护 + DualTiling 尘雾避开室内与望远镜 + <=16 纹理槽', () => {
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null });

  try {
    // 1) WebGL2 <= 16 活跃纹理单元硬上限
    const activeUnits = bridge.getActiveTextureUnits();
    assert.ok(activeUnits > 0 && activeUnits <= 16, `活跃纹理单元应 <= 16，实测 ${activeUnits}`);

    // 2) 钢骨村 6 组环境探针注册（B01 室内探针激活 Phase E 亮度保护底线）
    assert.equal(STEELBONE_PROBE_VOLUME_SPECS.length, 6);
    const indoorRes = bridge.updateEnvironment(1 / 60, {
      playerPosition: { x: 46, y: 0, z: 68 }, // B01 周村长棚屋内部
      isInterior: true,
      opticsActive: false,
    });
    assert.ok(indoorRes.probeBlend, '必须返回探针混合结果');
    assert.ok(
      indoorRes.probeBlend.interiorMinAmbientFloor >= 0.2,
      `B01 室内探针必须保持 Phase E 亮度底线 >= 0.2，实测 ${indoorRes.probeBlend.interiorMinAmbientFloor}`
    );
    assert.ok(indoorRes.lantern.isActive && indoorRes.lantern.intensity > 0, '室内随身柔光灯应自动激活');

    // 3) 室外广场随身提灯衰减关闭
    for (let i = 0; i < 60; i += 1) {
      bridge.updateEnvironment(1 / 30, {
        playerPosition: { x: 50, y: 0, z: 50 },
        isInterior: false,
      });
    }
    const diagOutdoor = bridge.getDiagnostics();
    assert.equal(diagOutdoor.lantern.zoneMode, 'outdoor');
    assert.equal(diagOutdoor.lantern.isActive, false, '室外强日光下随身提灯应关闭');

    // 4) DualTiling BoxSceneFog：东北废墟洼地 (126, 64) 有轻雾，室内 B01(46,68) 与 B05 望远镜视线 (125,32) 严格为 0
    const fogInBasin = bridge.sampleFogDensity(
      DEFAULT_EAST_RUIN_FOG_VOLUME.center[0],
      DEFAULT_EAST_RUIN_FOG_VOLUME.center[2]
    );
    const fogInB01 = bridge.sampleFogDensity(46, 68);
    const fogOnOpticsLine = bridge.sampleFogDensity(125, 32);
    assert.ok(fogInBasin > 0.1, `东北废墟尘雾盒中心应有雾密度 > 0.1，实测 ${fogInBasin}`);
    assert.equal(fogInB01, 0, 'B01 室内严禁落入室外尘雾盒');
    assert.equal(fogOnOpticsLine, 0, 'B05 5× 望远镜看东侧张远走廊严禁被尘雾盒遮挡');
  } finally {
    bridge.dispose();
  }
  assert.equal(bridge.getDiagnostics().disposed, true);
});

test('TC-V0250-03 真 32B BLAS 零穿面弹簧臂 + IGN 零纹理槽屏门 Dither（depthWrite=true）', () => {
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null });
  try {
    const diag0 = bridge.getDiagnostics();
    assert.ok(diag0.physicsSpringArm.blasMeshCount >= 6, '应至少为 5 栋建筑 + 围合边界构建 6 个 32B BLAS');
    assert.ok(diag0.physicsSpringArm.blasTriangleCount >= 200, 'BLAS 三角形数应覆盖全部实体墙体');
    assert.equal(diag0.physicsSpringArm.ditherExtraTextureSlots, 0, 'IGN 屏门 Dither 必须严格 0 额外纹理槽');

    // 模拟在 B01 西墙内侧 (x=46.2, z=68；B01 西墙位于 x∈[43.8, 44.6])，相机期望退到墙外 (x=40.5, z=68)：弹簧臂必须 0 帧瞬切挡在墙内侧
    const fakePlayerMat = { depthWrite: true, userData: {}, onBeforeCompile: null };
    attachIgnScreenDoorDitherToMaterial(fakePlayerMat);
    bridge.registerPlayerDitherMaterial(fakePlayerMat);

    const solveBlocked = bridge.solveCameraSpringArmAndDither({
      torsoAnchor: { x: 46.2, y: 1.3, z: 68.0 },
      pivotPosition: { x: 46.2, y: 1.5, z: 68.0 },
      desiredCameraPosition: { x: 40.5, y: 1.8, z: 68.0 },
      deltaSeconds: 1 / 60,
      instant: true,
    });
    assert.equal(solveBlocked.springArm.blocked, true, '穿越 B01 西墙时 32B BLAS 弹簧臂必须拦截');
    assert.ok(
      solveBlocked.springArm.cameraPosition.x >= 44.6,
      `相机必须留在 B01 西墙内侧防穿面，实测 x=${solveBlocked.springArm.cameraPosition.x}`
    );

    // 极近距 (<0.90m) 连续推进帧，验证 IGN 屏门 Dither 平滑淡出且严格保持 depthWrite=true
    let lastDither = null;
    for (let i = 0; i < 20; i += 1) {
      lastDither = bridge.solveCameraSpringArmAndDither({
        torsoAnchor: { x: 45.2, y: 1.3, z: 68.0 },
        pivotPosition: { x: 45.2, y: 1.5, z: 68.0 },
        desiredCameraPosition: { x: 44.65, y: 1.5, z: 68.0 },
        deltaSeconds: 1 / 60,
        instant: true,
      }).dither;
    }
    assert.ok(
      lastDither.playerOpacity < 0.85 && lastDither.playerOpacity >= 0.15,
      `近距 (<0.90m) IGN 屏门 Dither 应平滑淡出，实测 ${lastDither.playerOpacity}`
    );
    assert.equal(fakePlayerMat.depthWrite, true, '屏门 Dither 必须严格保持 depthWrite=true');
  } finally {
    bridge.dispose();
  }
});

test('TC-V0250-04 ±100m 三连原点漂移严格保持 0.000000m 零误差', () => {
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null });
  try {
    const baseFog = bridge.sampleFogDensity(126, 64);
    const baseArm = bridge.solveCameraSpringArmAndDither({
      torsoAnchor: { x: 46.2, y: 1.3, z: 68.0 },
      pivotPosition: { x: 46.2, y: 1.5, z: 68.0 },
      desiredCameraPosition: { x: 40.5, y: 1.8, z: 68.0 },
      deltaSeconds: 1 / 60,
      instant: true,
    });

    // 三连 ±100m 漂移：+100, -100, +100（净位移 +100m X, -100m Z）
    bridge.applyOriginShift(100, 0, -100);
    bridge.applyOriginShift(-100, 0, 100);
    bridge.applyOriginShift(100, 0, -100);

    const shiftedFog = bridge.sampleFogDensity(126 + 100, 64 - 100);
    assert.ok(
      Math.abs(shiftedFog - baseFog) <= 1e-6,
      `漂移后 BoxSceneFog 采样误差应为 0.000000，实测 ${Math.abs(shiftedFog - baseFog)}`
    );

    const shiftedArm = bridge.solveCameraSpringArmAndDither({
      torsoAnchor: { x: 46.2 + 100, y: 1.3, z: 68.0 - 100 },
      pivotPosition: { x: 46.2 + 100, y: 1.5, z: 68.0 - 100 },
      desiredCameraPosition: { x: 40.5 + 100, y: 1.8, z: 68.0 - 100 },
      deltaSeconds: 1 / 60,
      instant: true,
    });
    assert.equal(shiftedArm.springArm.blocked, true, '漂移后 BLAS 弹簧臂必须保持同等碰撞拦截');
    const distDrift = Math.abs(
      shiftedArm.springArm.currentDistance - baseArm.springArm.currentDistance
    );
    assert.ok(distDrift <= 1e-5, `漂移后弹簧臂距离误差应 <= 1e-5，实测 ${distDrift}`);
  } finally {
    bridge.dispose();
  }
});

test('TC-V0250-05 FTEditor v2.0 双布局（Agent>=80%）/ UE 虚拟目录零 Transform / 9 类 JSON 白名单 / 普通 URL 零加载', () => {
  // 1) Agent 布局视口占比严格 >= 80%
  const layoutMgr = createEditorLayoutManager({ initialPreset: EDITOR_LAYOUT_PRESETS.AGENT });
  const metrics = computeLayoutMetrics(layoutMgr.getState(), 1280, 800);
  assert.ok(
    metrics.viewportAreaRatio >= AGENT_VIEWPORT_MIN_RATIO,
    `Agent 模式视口占比必须 >= 80%，实测 ${(metrics.viewportAreaRatio * 100).toFixed(1)}%`
  );

  // 2) UE 虚拟目录零 Transform 契约
  const outliner = createFolderOutlinerState();
  outliner.createFolder({ id: 'folder_perimeter', name: 'Perimeter' });
  const ent = outliner.registerEntity({
    id: 'VILLAGE_EAST_GATE',
    name: '东村口钢筋隔离大门',
    folderId: 'folder_buildings',
    transform: { position: [92.5, 0, 26], rotation: [0, 0, 0], scale: [1, 0.88, 1.8] },
  });
  const beforePos = [...ent.transform.position];
  outliner.moveEntityToFolder('VILLAGE_EAST_GATE', 'folder_perimeter');
  const afterEnt = outliner.entities.get('VILLAGE_EAST_GATE');
  assert.deepEqual(afterEnt.transform.position, beforePos, '移动虚拟目录绝不能改变实体 3D Transform');

  // 3) 9 类运行期 JSON 白名单完整就绪
  assert.equal(DEFAULT_RUNTIME_JSON_SAVE_PREFIXES.length, 9, '官方保存端点必须覆盖全部 9 类运行期 JSON');

  // 4) 普通运行入口严禁静态导入 editor/、ft-editor/ 或 rapier3d，且版本号升至 0.2.7.0
  const mainSrc = fs.readFileSync(path.join(projectRoot, 'src', 'main.js'), 'utf8');
  assert.ok(mainSrc.includes("version: '0.2.10.0'"), 'src/main.js 版本号必须为 0.2.10.0');
  assert.ok(!/from\s+['"][^'"]*(?:FTEngine\/(?:editor|ft-editor)|ft-editor)/.test(mainSrc), 'src/main.js 严禁静态导入 editor/ft-editor');
  assert.ok(!/rapier3d/.test(mainSrc), 'src/main.js 严禁静态导入 rapier3d');
  assert.ok(!fs.existsSync(path.join(projectRoot, 'vendor', 'FTEngine', 'Plugins')), 'vendor/FTEngine 严禁残留 Plugins/rapier3d');
});

test('TC-V0250-06 SP-27 回归：婴儿交接瞬间短发女名牌去后缀 + 护送启动与行进中张远 ? 立即消失', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.registerStoryScripts([structuredClone(DEFAULT_ZHANGYUAN_ARRIVAL_STORY)]);

  // 推进至 Stage 5（望远镜标定后张远三人组现身东村口）
  sim.spotOpticsTargetById('spot_zhangyuan_party');

  const zhang = sim.activeVillageNpcs.get('npc_zhang_yuan');
  const woman = sim.activeVillageNpcs.get('npc_traveler_woman');
  assert.ok(zhang && woman, '张远与短发女流民应存在');
  assert.equal(woman.isCarryingBaby, true, '交接前短发女怀抱婴儿石头');

  const beforeDescriptors = sim.getOverheadMarkerDescriptors();
  const zhangBefore = beforeDescriptors.find((d) => d.id === 'npc_zhang_yuan');
  const womanBefore = beforeDescriptors.find((d) => d.id === 'npc_traveler_woman');
  assert.equal(zhangBefore?.questState, 'available', '触发接应剧情前张远应显示可接任务 ?');
  assert.ok(womanBefore?.name.includes('怀抱石头'), '交接前名牌应显示怀抱石头');

  // 真实触发对话启动 ch0_zhangyuan_arrival 护送剧情（覆盖 StoryRunner activeStoryId 契约）
  sim.player.position.x = zhang.position.x - 1.2;
  sim.player.position.z = zhang.position.z;
  sim.interactWithNpc('npc_zhang_yuan');
  const storySnap = sim.getStoryRunnerSnapshot();
  assert.equal(storySnap.state, 'running', '对话张远后 ch0_zhangyuan_arrival 必须进入 running 态');
  assert.equal(storySnap.activeStoryId, 'ch0_zhangyuan_arrival', 'StoryRunner 快照字段为 activeStoryId');

  const rightAfterTalk = sim.getOverheadMarkerDescriptors();
  const zhangAfterTalk = rightAfterTalk.find((d) => d.id === 'npc_zhang_yuan');
  assert.equal(
    zhangAfterTalk?.questState,
    'none',
    'SP-27：触发张远接应护送瞬间，张远头顶 ? 必须立即消失（questState === none）'
  );

  // 推进剧情至交接婴儿与护送行进阶段，验证短发女名牌去后缀且张远全程无 ?
  for (let i = 0; i < 600; i += 1) {
    sim.step(0.05);
    if (!woman.isCarryingBaby) break;
  }
  assert.equal(woman.isCarryingBaby, false, '推进至交接 cue 后短发女应已完成婴儿移交');
  const duringEscortDescriptors = sim.getOverheadMarkerDescriptors();
  const womanMidway = duringEscortDescriptors.find((d) => d.id === 'npc_traveler_woman');
  const zhangMidway = duringEscortDescriptors.find((d) => d.id === 'npc_zhang_yuan');
  assert.equal(womanMidway?.name, '短发女流民', '交接婴儿瞬间短发女名牌必须立即去除（怀抱石头）后缀');
  assert.equal(zhangMidway?.questState, 'none', '护送行进中张远头顶必须保持无 ?');
});

test('TC-V0250-07 SP-28 回归：FTEditor v2.0 切回原生 editor/FtEditorWorkbench 布局引擎（零 0px 塌缩 + 原生 toggle-layout + 视口 resize）', () => {
  const hostSrc = fs.readFileSync(
    path.join(projectRoot, 'src', 'editor', 'FeiTuEditorHost.ft-editor.dev.js'),
    'utf8'
  );
  const nativeWorkbenchSrc = [
    path.join(projectRoot, 'vendor', 'FTEngine', 'editor', 'FtEditorWorkbench.js'),
    path.join(projectRoot, 'vendor', 'FTEngine', 'editor', 'workbench', 'FtEditorWorkbenchStylesAndDefaults.js'),
    path.join(projectRoot, 'vendor', 'FTEngine', 'editor', 'workbench', 'FtEditorWorkbenchPanelsRenderer.js'),
  ]
    .filter((p) => fs.existsSync(p))
    .map((p) => fs.readFileSync(p, 'utf8'))
    .join('\n');
  assert.ok(
    !hostSrc.includes("'0px 1fr 0px'") && !hostSrc.includes('"0px 1fr 0px"'),
    'SP-28：禁止使用 0px 1fr 0px 导致隐藏左栏后 .ft-ed-center-col 掉入 0px 轨道全黑'
  );
  assert.ok(
    !hostSrc.includes('vendor/FTEngine/ft-editor/'),
    'v0.2.6.0：FeiTuEditorHost 必须全面切换至 vendor/FTEngine/editor/* 原生路径'
  );
  assert.ok(
    nativeWorkbenchSrc.includes('.ft-ed-root.ft-ed-layout-agent .ft-ed-center-col') &&
      nativeWorkbenchSrc.includes('grid-column: 1 / -1') &&
      nativeWorkbenchSrc.includes('data-act="toggle-layout"'),
    'SP-28：原生 FtEditorWorkbench 必须内置 .ft-ed-layout-agent 1 / -1 全宽视口与原生 toggle-layout 按钮'
  );
  assert.ok(
    hostSrc.includes("dispatchEvent(new Event('resize'))") &&
      hostSrc.includes('domCanvasRatio') &&
      hostSrc.includes('domCanvasRect'),
    'SP-28：切布局必须同步触发 resize 与 stepAndRender，并在 getLayoutMetrics 中上报真实 DOM 画布占比'
  );
});
