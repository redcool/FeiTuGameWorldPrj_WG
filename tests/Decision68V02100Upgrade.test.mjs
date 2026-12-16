// Decision68V02100Upgrade.test.mjs — 决策 #68 Wave 2（FeiTuGameWorld v0.2.10.0）双轨大升级专项回归单测：
//   TC-V02100-01：FTEngine v0.4.3.0 同步锁文件 + v0.2.9.0 临时垫片拆除验证 + ReleaseBundleAuditor 0 KB + KISS<=600L
//   TC-V02100-02：《06-钢骨村核心NPC正典人物志》全村槽位统一（周村长/季墨/苏禾严格独立零串名 + 新增常驻刘婶 + 0挡门）
//   TC-V02100-03：逻辑 slot_id 解耦资产映射表（25 件 Synty 废土套件全覆盖 + 场景挂载器零硬编码商业路径 + 无商资 1 DC 批处理回退）
//   TC-V02100-04：v0.2.10.0 版本封版一致性 + startGame.bat 纯 CRLF 无 BOM + 严禁商业二进制入库

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/three.module.js';
import {
  ASSET_STAGE_STATUS,
  CANONICAL_CHARACTER_SLOTS,
  SCENE_KIT_ATLAS_CONFIG,
  SYNTY_SCENE_KIT_SLOTS,
  getAssetSlotSpec,
  getSceneKitSummary,
  listSceneKitSlotIds,
} from '../src/config/assetSlotManifest.js';
import {
  CHUNK_SCENE_KIT_PLACEMENTS,
  createSyntySceneKitMount,
  getAllPlacedSceneKitSlotIds,
} from '../src/render/SyntySceneKitMount.js';
import {
  LEGACY_NPC_SLOT_ALIASES,
  STEELBONE_BUILDINGS,
  STEELBONE_LADDERS,
  STEELBONE_PROLOGUE_NPCS,
  resolveCanonicalNpcSlotId,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SHARED_ASSETS_ROOT = path.resolve(PROJECT_ROOT, '..', 'SharedAssets');

test('TC-V02100-01 三层零拷贝直引 FTEngine v0.5.3.0 + 拆除旧游戏侧垫片 + SPEC-ENG-KISS-001 <=600L', () => {
  const upstreamEngineRoot = path.resolve(PROJECT_ROOT, '..', 'FTEngine');
  const upstreamPkg = JSON.parse(fs.readFileSync(path.join(upstreamEngineRoot, 'package.json'), 'utf8'));
  assert.ok(upstreamPkg.version >= '0.5.3.0', `唯一真源 ../FTEngine 版本应 >= 0.5.3.0，实测 ${upstreamPkg.version}`);
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, 'vendor/FTEngine')), false, 'Phase M5 必须退役 vendor/FTEngine 副本');
  assert.ok(fs.existsSync(path.join(upstreamEngineRoot, 'profiler/GpuTimerQueryRing.js')));
  assert.ok(fs.existsSync(path.join(upstreamEngineRoot, 'editor/RenderDebugInspectorPanel.js')));

  // 验证 v0.2.9.0 游戏侧手写垫片已拆除并零拷贝直连引擎原生模块
  const statsSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/editor/UnityStatsProfilerPanel.ft-editor.dev.js'), 'utf8');
  assert.ok(
    statsSrc.includes('@ft/engine/profiler/GpuTimerQueryRing.js'),
    'UnityStatsProfilerPanel 必须零拷贝直连 @ft/engine/profiler/GpuTimerQueryRing.js'
  );
  assert.ok(!statsSrc.includes('TIME_ELAPSED_EXT'), '不应保留本地手写 WebGL2 Timer Query 垫片');

  const dockSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/editor/FeiTuPlaytestDock.ft-editor.dev.js'), 'utf8');
  assert.ok(
    dockSrc.includes('@ft/engine/editor/RenderDebugInspectorPanel.js'),
    'FeiTuPlaytestDock 必须零拷贝直连 @ft/engine/editor/RenderDebugInspectorPanel.js'
  );

  const bridgeSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/FtWorldPipelineBridge.js'), 'utf8');
  assert.ok(
    !bridgeSrc.includes('resolveAntiFrontWallPullback('),
    'FtWorldPipelineBridge 必须拆除反侧墙后置垫片，改由 FTEngine v0.4.3.0 原生 CameraSpringArm 求解'
  );

  const rendererSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  assert.ok(
    !rendererSrc.includes('clampCameraBelowBuildingCeiling(') &&
      !rendererSrc.includes('clampCameraAboveGround('),
    'WastelandSceneRenderer 必须拆除室内顶板/地底后置覆写垫片，改由 SoulsCameraRig.update 原生求解'
  );
  assert.ok(
    rendererSrc.includes('ceilingHeightMeters:') && rendererSrc.includes('groundHeightSampler:'),
    'WastelandSceneRenderer 必须向 SoulsCameraRig.update 透传 ceilingHeightMeters 与 groundHeightSampler'
  );

  // SPEC-ENG-KISS-001 <= 600L 守卫（覆盖本次新增与改造全部焦点模块）
  const kissFiles = [
    'src/config/assetSlotManifest.js',
    'src/render/SyntySceneKitMount.js',
    'src/editor/UnityStatsProfilerPanel.ft-editor.dev.js',
    'src/editor/FeiTuPlaytestDock.ft-editor.dev.js',
    'src/render/SharedVillageAssetLoader.js',
    'src/main.js',
  ];
  for (const rel of kissFiles) {
    const lines = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 600, `${rel} 行数 ${lines} 超出 SPEC-ENG-KISS-001 硬上限 600L`);
  }
});

test('TC-V02100-02 《06-钢骨村核心NPC正典人物志》全村槽位统一：周村长/季墨/苏禾严格独立 + 刘婶常驻 + 零旧ID残留', () => {
  const canonicalCoreIds = [
    'npc_zhou_village_chief',
    'npc_jimo_archivist',
    'npc_suhe_engraver',
    'npc_chenjie',
    'npc_feng_hunter',
    'npc_liushen',
    'npc_luotuo',
    'npc_wanglei',
  ];
  const npcIds = STEELBONE_PROLOGUE_NPCS.map((n) => n.npcId);
  assert.equal(new Set(npcIds).size, npcIds.length, '全村 NPC slot_id 必须全局唯一无重复');

  for (const id of canonicalCoreIds) {
    assert.ok(npcIds.includes(id), `STEELBONE_PROLOGUE_NPCS 缺少 06 正典标准槽位 ${id}`);
    assert.ok(CANONICAL_CHARACTER_SLOTS[id], `CANONICAL_CHARACTER_SLOTS 缺少 ${id}`);
  }

  // 严禁旧别名或串名合体 ID 残留在真源清单
  const forbiddenIds = ['npc_zhou_chief', 'npc_luo_smith', 'npc_chen_doc', 'npc_wang_lei', 'npc_ji_mo', 'npc_su_he', 'npc_suhe_jimo'];
  for (const bad of forbiddenIds) {
    assert.ok(!npcIds.includes(bad), `真源清单严禁残留旧 ID 或串名 ID: ${bad}`);
  }
  for (const npc of STEELBONE_PROLOGUE_NPCS) {
    assert.ok(!npc.displayName.includes('季墨·苏禾') && !npc.displayName.includes('719'), `NPC 显示名不得串名或序章剧透: ${npc.displayName}`);
  }

  // 周村长 / 季墨 / 苏禾严格为 3 位独立角色且站位间距 >= 5m
  const zhou = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_zhou_village_chief');
  const jimo = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_jimo_archivist');
  const suhe = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_suhe_engraver');
  const liushen = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_liushen');
  assert.equal(zhou.displayName, '周村长');
  assert.equal(jimo.displayName, '季墨');
  assert.equal(suhe.displayName, '苏禾');
  assert.equal(liushen.displayName, '刘婶');
  assert.equal(liushen.requiresFlag, null, '刘婶必须为序章常驻可见村民');

  const dZhouJimo = Math.hypot(zhou.localPosition.x - jimo.localPosition.x, zhou.localPosition.z - jimo.localPosition.z);
  const dZhouSuhe = Math.hypot(zhou.localPosition.x - suhe.localPosition.x, zhou.localPosition.z - suhe.localPosition.z);
  const dJimoSuhe = Math.hypot(jimo.localPosition.x - suhe.localPosition.x, jimo.localPosition.z - suhe.localPosition.z);
  assert.ok(dZhouJimo >= 5 && dZhouSuhe >= 5 && dJimoSuhe >= 5, '周村长/季墨/苏禾三人站位必须严格独立且间距 >= 5m');

  // 刘婶站位严禁挡门/挡梯（距所有建筑门洞 >= 2.5m）
  for (const b of STEELBONE_BUILDINGS) {
    for (const op of b.openings) {
      const dDoor = Math.hypot(liushen.localPosition.x - op.interactPoint.x, liushen.localPosition.z - op.interactPoint.z);
      assert.ok(dDoor >= 2.5, `刘婶距门洞 ${op.openingId} 仅 ${dDoor.toFixed(2)}m (<2.5m)`);
    }
  }
  for (const ladder of STEELBONE_LADDERS) {
    const dLad = Math.hypot(liushen.localPosition.x - ladder.basePos.x, liushen.localPosition.z - ladder.basePos.z);
    assert.ok(dLad >= 3.0, `刘婶距铁梯过近 (${dLad.toFixed(2)}m)`);
  }

  // 仿真运行期与兼容别称解析验真
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  for (const id of canonicalCoreIds) {
    const runtimeNpc = sim.activeVillageNpcs.get(id);
    assert.ok(runtimeNpc, `仿真运行期缺少正典 NPC ${id}`);
    const talk = sim.interactWithNpc(id);
    assert.equal(talk.triggered, true, `应可与 ${id} 正常交互对话`);
  }
  assert.equal(resolveCanonicalNpcSlotId('npc_zhou_chief'), 'npc_zhou_village_chief');
  assert.equal(resolveCanonicalNpcSlotId('npc_chen_doc'), 'npc_chenjie');
  assert.ok(Object.keys(LEGACY_NPC_SLOT_ALIASES).length >= 6);
});

test('TC-V02100-03 逻辑 slot_id 解耦资产表（25 件 Synty 废土套件全覆盖 + 场景代码零硬编码商业路径 + 无商资 1 DC 批处理）', async () => {
  const slotIds = listSceneKitSlotIds();
  assert.equal(slotIds.length, 25, '必须完整注册 25 件 Synty 废土场景套件槽位');

  const summary = getSceneKitSummary();
  assert.equal(summary.totalSlots, 25);
  assert.equal(summary.byCategory.buildings, 5);
  assert.equal(summary.byCategory.barricades, 5);
  assert.equal(summary.byCategory.industrial, 5);
  assert.equal(summary.byCategory.furniture, 5);
  assert.equal(summary.byCategory.environment, 5);
  assert.equal(SCENE_KIT_ATLAS_CONFIG.flipY, false);
  assert.ok(SCENE_KIT_ATLAS_CONFIG.roughness >= 0.82 && SCENE_KIT_ATLAS_CONFIG.metalness <= 0.1);

  // 校验全部 25 件在世界区块中均有实际摆位，且每条 slotId 均合法
  const placedIds = getAllPlacedSceneKitSlotIds();
  for (const id of slotIds) {
    assert.ok(placedIds.includes(id), `套件槽位 ${id} 必须在 CHUNK_SCENE_KIT_PLACEMENTS 中有真实摆位`);
    const spec = getAssetSlotSpec(id);
    assert.ok(Object.values(ASSET_STAGE_STATUS).includes(spec.stageStatus));
    // 若本地存在 SharedAssets 仓，校验物理文件真实落盘
    if (fs.existsSync(SHARED_ASSETS_ROOT)) {
      const relFromShared = spec.url.replace(/^\.\/shared-assets\//, '');
      assert.ok(
        fs.existsSync(path.join(SHARED_ASSETS_ROOT, relFromShared)),
        `SharedAssets 缺少槽位 ${id} 对应 GLB: ${relFromShared}`
      );
    }
  }
  if (fs.existsSync(SHARED_ASSETS_ROOT)) {
    assert.ok(fs.existsSync(path.join(SHARED_ASSETS_ROOT, SCENE_KIT_ATLAS_CONFIG.pcUrl.replace(/^\.\/shared-assets\//, ''))));
    assert.ok(fs.existsSync(path.join(SHARED_ASSETS_ROOT, SCENE_KIT_ATLAS_CONFIG.mobileUrl.replace(/^\.\/shared-assets\//, ''))));
  }

  // 严守场景挂载代码零硬编码商业 .glb / .webp 路径字符串
  const mountSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SyntySceneKitMount.js'), 'utf8');
  assert.ok(!/['"`][^'"`]*\.glb['"`]/i.test(mountSrc), 'SyntySceneKitMount.js 严禁硬编码 .glb 商业路径');
  assert.ok(!/['"`][^'"`]*\.webp['"`]/i.test(mountSrc), 'SyntySceneKitMount.js 严禁硬编码 .webp 商业路径');

  // --no-commercial 模式零网络请求 + 单 1 DC InstancedMesh 批处理回退 + 完整 dispose()
  const kitMount = createSyntySceneKitMount({ THREE, isMobileTier: false, targetAnisotropy: 8 });
  const loaded = await kitMount.ensureLoaded(false);
  assert.equal(loaded, false, '--no-commercial 模式 ensureLoaded(false) 必须立即返回 false 且零请求');
  const chunkGroup = new THREE.Group();
  const mounted = kitMount.mountForChunk('0,0', chunkGroup);
  assert.ok(mounted && mounted.fallbackCount === CHUNK_SCENE_KIT_PLACEMENTS['0,0'].length);
  assert.equal(mounted.commercialCount, 0);
  assert.ok(mounted.fallbackInstancedMesh instanceof THREE.InstancedMesh, '无商资回退必须合批为单 1 DC InstancedMesh');
  const diag = kitMount.getDiagnostics();
  assert.equal(diag.totalRegisteredSlots, 25);
  assert.equal(diag.mountedChunkCount, 1);
  kitMount.dispose();
  assert.equal(kitMount.getDiagnostics().mountedChunkCount, 0);
});

test('TC-V02100-04 v0.2.10.0 封版一致性 + startGame.bat 纯 CRLF 无 BOM + 零商业二进制入库', () => {
  const mainSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8');
  const htmlSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
  const readmeSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'README.md'), 'utf8');
  const batBuf = fs.readFileSync(path.join(PROJECT_ROOT, 'startGame.bat'));
  const batStr = batBuf.toString('utf8');

  assert.ok(mainSrc.includes("'0.3.2.0'"));
  assert.ok(htmlSrc.includes('(v0.3.2.0)'));
  assert.ok(readmeSrc.includes('v0.3.2.0') && readmeSrc.includes('FTEngine v0.5.7.0'));
  assert.ok(batStr.includes('v0.3.2.0'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGame.bat 严禁含 UTF-8 BOM');
  assert.equal(/(?<!\r)\n/.test(batStr), false, 'startGame.bat 必须纯 CRLF');

  // 校验仓库 src/ 与 content/ 下严禁夹带商业二进制 .glb/.webp/.ktx2
  const scanDirs = [path.join(PROJECT_ROOT, 'src'), path.join(PROJECT_ROOT, 'content')];
  const badBinaries = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(glb|gltf|webp|ktx2|fbx)$/i.test(ent.name)) badBinaries.push(full);
    }
  };
  scanDirs.forEach(walk);
  assert.equal(badBinaries.length, 0, `禁止商业二进制进入业务代码仓: ${badBinaries.join(', ')}`);
});
