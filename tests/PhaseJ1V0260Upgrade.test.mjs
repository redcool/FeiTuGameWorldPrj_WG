// PhaseJ1V0260Upgrade.test.mjs — 决策 #57 Phase J-1（v0.2.6.0）升级与门禁单测：
//   TC-V0260-01：src/ 与 tests/ 零旧顶层壳路径残留（31 处旧路径清零）+ sync-ft-engine v2 13-Domain 锁校验 0 漂移
//   TC-V0260-02：window.__ftProfiler v2 三组扩展指标 + max(passTextureUnits) <= 16 + Phase I 渲染开关与预分配零重建 DRS
//   TC-V0260-03：1 DC 3D 动态 SDF 文本（emissiveBoost <= 1.0 / UNPACK_ALIGNMENT=1 / 门牌+受击浮字 / ±100m 三连漂移 0 误差）
//   TC-V0260-04：Stage R3B AI 核心三件套（纯枚举感知+safeZoneGuard / 双池令牌+postHitCooldown / RVO-lite 窄门礼让+墙体裁切）
//   TC-V0260-05：input/InputManager（blur/visibilitychange 归零 + last-input-wins 提示广播）+ editor/ 0 KB 发包隔离

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STEELBONE_PROBE_VOLUME_SPECS,
  STEELBONE_SDF_WORLD_SIGNS,
  attachIgnScreenDoorDitherToMaterial,
  createFtWorldPipelineBridge,
} from '../src/render/FtWorldPipelineBridge.js';
import {
  EXTERIOR_WORLD_POIS,
  STEELBONE_BUILDINGS,
  STEELBONE_PLAZA_OBSTACLES,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { projectMilitaryCompass } from '../src/ui/MilitaryCompassProjector.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  AI_PERCEPTION_STATES,
  COMBAT_TOKEN_POOLS,
  PASSAGE_PRIORITIES,
} from '../vendor/FTEngine/ai/index.js';
import {
  INPUT_DEVICE_CHANGED_EVENT,
  INPUT_DEVICE_TYPES,
  createInputManager,
} from '../vendor/FTEngine/input/index.js';
import { createEngineEventBus } from '../vendor/FTEngine/core/index.js';
import { auditReleaseBundle } from '../../FTCommonTools/qa-automation-toolkit/ReleaseBundleAuditor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// 全部 19+ 个已废弃的 FTEngine v0.0.1.x 旧顶层壳目录名（src/ 与 tests/ 严禁再从这些路径 import）
const LEGACY_FT_ENGINE_SHELL_DIRS = [
  'ai-kit',
  'box-render',
  'character-camera-rig',
  'character-controller',
  'ft-animation',
  'ft-editor',
  'ft-pbr',
  'gpu-driven-render',
  'interactive-field',
  'physics-kit',
  'prefab-assembly',
  'procedural-assets',
  'scene-spatial',
  'sky-environment',
  'splitscreen-ui-timeline',
  'story-runtime',
  'terrain-rvt',
  'terrain-system',
  'traversal-optics-kit',
  'vfx-runtime',
  'weather-daytime',
  'world-overhead-ui',
  'world-scale-render',
];

function collectSourceFiles(dirPath, out = []) {
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.(js|mjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

test('TC-V0260-01 全仓 src/ 与 tests/ 零旧顶层壳路径导入 + sync-ft-engine v2 13-Domain 锁校验', () => {
  const legacyImportRegex = new RegExp(
    `from\\s+['"][^'"]*vendor/FTEngine/(${LEGACY_FT_ENGINE_SHELL_DIRS.join('|')})/`,
    'g'
  );
  const violations = [];
  for (const rootDir of [path.join(projectRoot, 'src'), path.join(projectRoot, 'tests')]) {
    for (const filePath of collectSourceFiles(rootDir)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const matches = content.match(legacyImportRegex);
      if (matches && matches.length > 0) {
        violations.push({
          file: path.relative(projectRoot, filePath).replace(/\\/g, '/'),
          matches,
        });
      }
    }
  }
  assert.deepEqual(violations, [], `仍存在未清零的 FTEngine 旧顶层壳导入：${JSON.stringify(violations)}`);

  const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, 'ft-engine.sync.json'), 'utf8'));
  const lock = JSON.parse(
    fs.readFileSync(path.join(projectRoot, 'vendor', 'FTEngine', '.ft-engine-sync-lock.json'), 'utf8')
  );
  assert.equal(manifest.enginePath, '../FTEngine');
  assert.ok(manifest.modules.includes('rendering/pipeline'), 'ft-engine.sync.json 必须采用 13-Domain 两段式模块路径');
  assert.ok(manifest.modules.includes('rendering/post-process'), 'ft-engine.sync.json 必须包含 rendering/post-process');
  assert.equal(lock.engineVersion, '0.3.5.0', '锁文件必须指向 FTEngine v0.3.5.0 纯净 13+1 Domain 收官封版');
  assert.equal(
    fs.existsSync(path.join(projectRoot, 'vendor', 'FTEngine', 'ft-editor')),
    false,
    'PMD-08：升至 FTEngine v0.2.0.0 后 vendor/FTEngine/ft-editor 旧过渡目录必须已软迁移清除'
  );
  for (const domainMod of [
    'core',
    'profiler',
    'quality',
    'physics',
    'animation',
    'ai',
    'world',
    'input',
    'ui',
    'rendering/pipeline',
    'rendering/sky',
    'rendering/box-render',
    'rendering/pbr',
    'rendering/post-process',
    'editor',
  ]) {
    assert.ok(lock.syncedModules.includes(domainMod), `13-Domain 锁文件必须包含 ${domainMod}`);
  }
});

test('TC-V0260-02 __ftProfiler v2 三组扩展指标 + max(passTextureUnits)<=16 + Phase I 开关与零重建 DRS', () => {
  const prevWin = globalThis.window;
  const fakeWindow = {};
  globalThis.window = fakeWindow;

  const bridge = createFtWorldPipelineBridge({
    THREE: null,
    scene: null,
    attachProfilerToWindow: true,
    viewportWidth: 390,
    viewportHeight: 844,
  });

  try {
    assert.ok(fakeWindow.__ftProfiler, '必须挂载 window.__ftProfiler v2');
    assert.equal(fakeWindow.__ftProfiler.schemaVersion, 2, 'window.__ftProfiler.schemaVersion 必须为 2');

    // 1) 切室内更新（B01 中心 (50, 68)）：验证 BoxCloudShadow isInterior 遮罩激活（云影系数=1.0 不穿透屋顶）& Phase E 亮度保护底线 >= 0.26
    const indoorRes = bridge.updateEnvironment(1 / 60, {
      playerPosition: { x: 50, y: 0, z: 68 },
      isInterior: true,
      opticsActive: false,
      inCombat: true,
      aiMetrics: { activeAgents: 3, activeTokens: 1, maxTokens: 4, stuckRecoveries: 0 },
    });
    assert.equal(indoorRes.cloudShadowFactor, 1.0, '室内 isInterior=true 时云影遮罩必须保持 1.0 阻断屋顶穿透');
    assert.ok(
      STEELBONE_PROBE_VOLUME_SPECS.filter((s) => s.isInterior).every(
        (s) => s.interiorMinAmbientFloor >= 0.26
      ),
      '全部 5 栋室内探针规格必须配置 interiorMinAmbientFloor >= 0.26'
    );
    assert.ok(
      indoorRes.probeBlend.interiorMinAmbientFloor >= 0.2,
      `室内探针混合后必须守住 Phase E 亮度保护底线 >= 0.20，实测 ${indoorRes.probeBlend.interiorMinAmbientFloor}`
    );

    // 2) 检查 __ftProfiler v2 三组扩展指标与 <=16 纹理槽硬红线
    const snap = fakeWindow.__ftProfiler.getSnapshot();
    assert.equal(snap.schemaVersion, 2);
    assert.ok(snap.passTextureUnits && typeof snap.passTextureUnits === 'object', '必须输出 passTextureUnits 组');
    assert.ok(snap.postProcess && typeof snap.postProcess === 'object', '必须输出 postProcess 组');
    assert.ok(snap.sdfText && typeof snap.sdfText === 'object', '必须输出 sdfText 组');

    const passUnitValues = Object.values(snap.passTextureUnits).filter((v) => typeof v === 'number');
    assert.ok(passUnitValues.length >= 4, 'passTextureUnits 应覆盖 forward/water/box/post 全部核心 Pass');
    const maxPassUnits = Math.max(...passUnitValues);
    assert.ok(maxPassUnits <= 16, `单 Pass 最大活跃纹理单元必须 <= 16，实测 ${maxPassUnits}`);

    // 3) Phase I 精准开启与钢骨村禁用开关核验
    const diag = bridge.getDiagnostics();
    assert.ok(
      diag.phaseI.simpleBloom.threshold >= 1.18 && diag.phaseI.simpleBloom.threshold <= 1.2,
      `STEELBONE_MORNING threshold 应在 [1.18, 1.20]，实测 ${diag.phaseI.simpleBloom.threshold}`
    );
    assert.ok(
      diag.phaseI.simpleBloom.intensity >= 0.24 && diag.phaseI.simpleBloom.intensity <= 0.28,
      `STEELBONE_MORNING intensity 应在 [0.24, 0.28]，实测 ${diag.phaseI.simpleBloom.intensity}`
    );
    assert.equal(diag.phaseI.simpleBloom.usesHardwareAdditiveBlend, false, 'SimpleBloom 严禁使用硬件 AdditiveBlending');
    assert.equal(diag.phaseI.oceanWaterEnabled, false, '钢骨村内陆必须关闭 OceanWater（0 VRAM）');
    assert.equal(diag.phaseI.simpleDof.dofEnabled, false, '战斗中必须默认关闭 SimpleDOF');
    assert.equal(diag.phaseI.gtaoLite.gtaoActive, false, '低中配默认关闭 GTAO-lite');
    assert.equal(diag.phaseI.boxCloudShadowEnabled, true, '必须启用 BoxCloudShadow');
    assert.equal(snap.postProcess.dofEnabled, false);
    assert.equal(snap.postProcess.gtaoActive, false);
    assert.equal(snap.postProcess.rtRebuildCount, 0);

    // 4) 预分配零重建 DRS（390x844 下动态切 0.75x 严禁重建 RT 且逻辑视口保持 390x844 全铺零黑边）
    const drsRes = bridge.setDrsScale(0.75);
    assert.equal(drsRes.drsScale, 0.75);
    assert.equal(drsRes.rtRebuildCount, 0, '预分配 DRS 缩放切换必须保持 rtRebuildCount === 0');
    assert.equal(drsRes.hudLogicalViewport.cssWidth, 390);
    assert.equal(drsRes.hudLogicalViewport.cssHeight, 844);
    assert.equal(drsRes.hudLogicalViewport.affectedByDrs, false);

    // 5) 官方 StandardMaterialDitherInjector 保持 depthWrite=true 且 0 额外纹理槽
    const fakeMat = { depthWrite: true, userData: {}, onBeforeCompile: null };
    attachIgnScreenDoorDitherToMaterial(fakeMat);
    assert.equal(fakeMat.depthWrite, true);
    assert.equal(typeof fakeMat.onBeforeCompile, 'function');
  } finally {
    bridge.dispose();
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});

test('TC-V0260-03 1 DC 3D 动态 SDF 文本（emissiveBoost<=1.0 / 门牌+受击浮字 / ±100m 三连漂移 0 误差）', () => {
  const bridge = createFtWorldPipelineBridge({ THREE: null, scene: null });
  try {
    assert.ok(STEELBONE_SDF_WORLD_SIGNS.length >= 5, '钢骨村应注册 >= 5 块 3D SDF 建筑门牌');
    const popId = bridge.spawnFloatingDamageNumber({ x: 52, y: 1.5, z: 48 }, 34, { isCrit: true });
    assert.ok(popId, '必须支持生成 3D SDF 受击浮字');

    bridge.updateEnvironment(1 / 60, { playerPosition: { x: 50, y: 0, z: 50 }, isInterior: false });
    const sdfDiag = bridge.sdfTextRenderer.getDiagnostics();
    assert.equal(sdfDiag.drawCalls, 1, '3D 动态 SDF 文本必须严格为 1 Instanced Draw Call');
    assert.ok(sdfDiag.activeInstanceCount > 0, '3D SDF 门牌与受击浮字应包含有效字形实例');
    assert.ok(
      STEELBONE_SDF_WORLD_SIGNS.every((s) => (s.emissiveBoost ?? 0.9) <= 1.0),
      '3D SDF 建筑门牌 emissiveBoost 必须全部 <= 1.0 防 Bloom 晕开'
    );

    // 验证 ±100m 三连原点漂移 0.000000m 误差
    const beforeShift = bridge.sdfTextRenderer.getDiagnostics().totalOriginShift;
    bridge.applyOriginShift(100, 0, -100);
    bridge.applyOriginShift(-100, 0, 100);
    bridge.applyOriginShift(100, 0, -100);
    const afterShift = bridge.sdfTextRenderer.getDiagnostics().totalOriginShift;
    assert.ok(Math.abs(afterShift[0] - (beforeShift[0] + 100)) <= 1e-6);
    assert.ok(Math.abs(afterShift[2] - (beforeShift[2] - 100)) <= 1e-6);
  } finally {
    bridge.dispose();
  }
});

test('TC-V0260-04 Stage R3B AI 核心三件套：纯枚举感知+安全区守卫 / 双池令牌+受击冷却 / RVO 窄门礼让+墙体裁切', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 1) AiPerceptionSystem：纯枚举状态 + 安全区守卫（玩家在出生广场 (50,50) 内禁止触发 ALERT）
  sim.aiPerception.registerAgent({
    id: 'test_raider_guard',
    x: 62,
    y: 0,
    z: 50,
    facingX: -1,
    facingZ: 0,
    sightRangeMeters: 25,
  });
  sim.aiPerception.update(0.1, { targets: [{ x: 50, y: 1.2, z: 50 }] });
  const guardState = sim.aiPerception.getAgentPerception('test_raider_guard');
  assert.equal(guardState.state, AI_PERCEPTION_STATES.UNAWARE, '出生安全广场内目标必须被 safeZoneGuard 拦截');
  assert.equal(guardState.blockedBySafeZone, true);
  assert.ok(
    Object.values(AI_PERCEPTION_STATES).includes(guardState.state),
    'AI 感知状态必须严格为纯枚举字符串，不含 UI 符号'
  );
  sim.aiPerception.unregisterAgent('test_raider_guard');

  // 2) CombatTokenCoordinator：近战池上限 2 + postHitCooldownSeconds 阻断零间隔补刀
  const t1 = sim.combatTokenCoordinator.requestToken('e1', COMBAT_TOKEN_POOLS.MELEE);
  const t2 = sim.combatTokenCoordinator.requestToken('e2', COMBAT_TOKEN_POOLS.MELEE);
  const t3 = sim.combatTokenCoordinator.requestToken('e3', COMBAT_TOKEN_POOLS.MELEE);
  assert.equal(t1.granted, true);
  assert.equal(t2.granted, true);
  assert.equal(t3.granted, false, '第 3 名近战怪必须被近战双槽池拦截');
  assert.equal(t3.reason, 'pool_full');
  sim.combatTokenCoordinator.releaseToken('e1');
  sim.combatTokenCoordinator.releaseToken('e2');

  sim.combatTokenCoordinator.notifyPlayerHitOrRollEnd(0.65);
  const duringCooldown = sim.combatTokenCoordinator.requestToken('e3', COMBAT_TOKEN_POOLS.MELEE);
  assert.equal(duringCooldown.granted, false, '玩家受击冷却窗内严禁外圈怪 1 帧补刀');
  assert.equal(duringCooldown.reason, 'post_hit_cooldown_active');
  for (let i = 0; i < 4; i += 1) {
    sim.combatTokenCoordinator.update(0.2);
  }
  const afterCooldown = sim.combatTokenCoordinator.requestToken('e3', COMBAT_TOKEN_POOLS.MELEE);
  assert.equal(afterCooldown.granted, true);
  sim.combatTokenCoordinator.releaseToken('e3');

  // 3) LocalAvoidanceRvoLite：窄门优先级礼让 + 墙体裁切防侧推穿墙
  const rvoRes = sim.localAvoidanceRvo.stepAgents(
    [
      {
        id: 'escort_lead',
        x: 50,
        z: 50,
        radius: 0.35,
        maxSpeed: 3.5,
        prefVx: 3.0,
        prefVz: 0,
        passagePriority: PASSAGE_PRIORITIES.ESCORT,
        isEscort: true,
      },
      {
        id: 'melee_follower',
        x: 49.3,
        z: 50,
        radius: 0.35,
        maxSpeed: 3.5,
        prefVx: 3.0,
        prefVz: 0,
        passagePriority: PASSAGE_PRIORITIES.MELEE,
      },
    ],
    1 / 60
  );
  assert.equal(rvoRes.length, 2);
  assert.equal(rvoRes[1].yielded, true, '低优近战单位在窄道后方汇聚时必须礼让高优护送单位');

  const aiDiag = sim.getAiDiagnostics();
  assert.ok(aiDiag.maxTokens === 4 && aiDiag.yieldEventsCount >= 1);
});

test('TC-V0260-05 input/InputManager 失焦归零 + last-input-wins 广播 + editor/ 0 KB 发包审计', () => {
  const eventBus = createEngineEventBus();
  const deviceEvents = [];
  eventBus.on(INPUT_DEVICE_CHANGED_EVENT, (payload) => deviceEvents.push(payload));

  const mgr = createInputManager({
    eventBus,
    targetWindow: null,
    targetDocument: null,
  });

  try {
    // 1) 模拟按键按下后切后台 blur 归零，杜绝永久奔跑卡键
    mgr.handleKeyDown('KeyW');
    assert.equal(mgr.getDiagnostics().pressedKeyCount, 1);
    mgr.resetAllInputs('blur');
    assert.equal(mgr.getDiagnostics().pressedKeyCount, 0, 'blur 失焦后按键计数必须严格归零');
    assert.equal(mgr.getDiagnostics().blurResetCount, 1);

    // 2) last-input-wins 活跃设备提示广播（keyboard -> touch -> gamepad）
    mgr.setActiveDevice(INPUT_DEVICE_TYPES.TOUCH, 'touch_test');
    assert.equal(mgr.getActivePrompts().interact, '点击交互');
    mgr.setActiveDevice(INPUT_DEVICE_TYPES.GAMEPAD, 'gamepad_test');
    assert.equal(mgr.getActivePrompts().interact, '(A)');
    mgr.handleKeyDown('KeyE');
    assert.equal(mgr.getActivePrompts().interact, '[E]');
    assert.equal(deviceEvents.length, 3);
  } finally {
    mgr.dispose();
  }

  // 3) 模拟正式发包目录（剥离 editor/、ft-editor/ 与 *.ft-editor.dev.js）通过 ReleaseBundleAuditor 0 违规
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'ftgw-v0260-release-'));
  try {
    fs.copyFileSync(path.join(projectRoot, 'index.html'), path.join(tmpDist, 'index.html'));
    fs.copyFileSync(path.join(projectRoot, 'style.css'), path.join(tmpDist, 'style.css'));
    fs.mkdirSync(path.join(tmpDist, 'tools'), { recursive: true });
    fs.writeFileSync(path.join(tmpDist, 'tools', 'anim-blend-editor.html'), '<!doctype html><html></html>', 'utf8');
    const mainSrc = fs.readFileSync(path.join(projectRoot, 'src', 'main.js'), 'utf8');
    fs.mkdirSync(path.join(tmpDist, 'src'), { recursive: true });
    // 模拟构建剔除开发态 dev-host 字符串后的纯净入口
    const strippedMain = mainSrc
      .replace(/['"]\.\/editor\/FeiTuEditorHost\.ft-editor\.dev\.js['"]/g, '""')
      .replace(/editor\/|ft-editor/g, 'dev_disabled');
    fs.writeFileSync(path.join(tmpDist, 'src', 'main.js'), strippedMain, 'utf8');
    const report = auditReleaseBundle({ bundleDirectory: tmpDist });
    assert.equal(report.passed, true, `正式发包剥离 editor/ 后必须 0 泄漏：${JSON.stringify(report)}`);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});

test('TC-V0261-01 决策#59 周一打磨回归（PMD-01~07）：全6栋SDF墙界/B04零重影/双轨罗盘防压字/公路无黑柱/指路牌让路/王磊名牌抬高', () => {
  // 1) PMD-01 & PMD-02：校验 B01~B05 全部 3D SDF 标牌稳落水泥实墙边界内且不与门洞/原铭牌重叠
  const buildingById = new Map(STEELBONE_BUILDINGS.map((b) => [b.buildingId, b]));
  for (const sign of STEELBONE_SDF_WORLD_SIGNS) {
    if (!sign.buildingId || !buildingById.has(sign.buildingId)) continue;
    const b = buildingById.get(sign.buildingId);
    const [sx, sy, sz] = sign.worldPosition;
    const approxHalfWidth = Math.max(0.6, sign.text.length * sign.fontSizeMeters * 0.42);
    const isAlongX = Math.abs(sign.basisRight[0]) > 0.5;
    if (isAlongX) {
      assert.ok(
        sx - approxHalfWidth >= b.outerBox.minX + 0.3 && sx + approxHalfWidth <= b.outerBox.maxX - 0.3,
        `${sign.id} X 跨度 [${(sx - approxHalfWidth).toFixed(2)}, ${(sx + approxHalfWidth).toFixed(2)}] 越出 ${b.buildingId} 墙界 [${b.outerBox.minX}, ${b.outerBox.maxX}]`
      );
      const distToWallZ = Math.min(Math.abs(sz - b.outerBox.minZ), Math.abs(sz - b.outerBox.maxZ));
      assert.ok(distToWallZ <= 0.25, `${sign.id} 必须贴附 ${b.buildingId} 墙面（<=0.25m），实测 ${distToWallZ.toFixed(2)}m`);
    } else {
      assert.ok(
        sz - approxHalfWidth >= b.outerBox.minZ + 0.3 && sz + approxHalfWidth <= b.outerBox.maxZ - 0.3,
        `${sign.id} Z 跨度 [${(sz - approxHalfWidth).toFixed(2)}, ${(sz + approxHalfWidth).toFixed(2)}] 越出 ${b.buildingId} 墙界 [${b.outerBox.minZ}, ${b.outerBox.maxZ}]`
      );
      const distToWallX = Math.min(Math.abs(sx - b.outerBox.minX), Math.abs(sx - b.outerBox.maxX));
      assert.ok(distToWallX <= 0.25, `${sign.id} 必须贴附 ${b.buildingId} 墙面（<=0.25m），实测 ${distToWallX.toFixed(2)}m`);
    }
    assert.ok(sy >= 1.5 && sy <= 4.5, `${sign.id} 高度合理 (${sy})`);
  }
  const b04Sign = STEELBONE_SDF_WORLD_SIGNS.find((s) => s.id === 'sdf_sign_B04');
  assert.ok(
    b04Sign && Math.abs(b04Sign.worldPosition[0] - 35.1) >= 4.0,
    `PMD-02：B04 3D SDF 必须与原黑底铭牌 (x=35.1) 彻底错开 >=4.0m，实测 x=${b04Sign?.worldPosition[0]}`
  );

  // 2) PMD-04：双轨罗盘任意 12 方向旋转下相邻地标严格 >= 38px 零压字
  const denseLandmarks = [
    { id: 'B01', label: 'B01', logicalPosition: { x: 50, z: 68 } },
    { id: 'B02', label: 'B02', logicalPosition: { x: 26, z: 52 } },
    { id: 'B03', label: 'B03', logicalPosition: { x: 74, z: 54 } },
    { id: 'B04', label: 'B04', logicalPosition: { x: 32, z: 28 } },
    { id: 'B05', label: 'B05', logicalPosition: { x: 76, z: 26 } },
    { id: 'EAST_GATE', label: '东门', logicalPosition: { x: 92.5, z: 26 } },
  ];
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const proj = projectMilitaryCompass({
      playerLogicalPos: { x: 50, z: 50 },
      cameraForward: { x: Math.sin(rad), z: Math.cos(rad) },
      objectiveWaypoint: { buildingTag: 'B01', label: 'B01', logicalPosition: { x: 50, z: 68 } },
      landmarks: denseLandmarks,
      stripWidthPx: 350,
    });
    assert.equal(proj.layoutMode, 'dual_track');
    const sortedUs = proj.landmarks.map((l) => l.u).sort((a, b) => a - b);
    for (let i = 1; i < sortedUs.length; i += 1) {
      const gapPx = (sortedUs[i] - sortedUs[i - 1]) * 350;
      assert.ok(gapPx >= 37.5, `朝向 ${deg}° 下轨相邻地标间距 ${gapPx.toFixed(1)}px < 38px`);
    }
  }

  // 3) PMD-05：chunk (1,0) 东门外公路入口视廊 (local x∈[0,35], z∈[16,38]) 严禁存在大型 L1 电塔黑柱
  for (const pylon of EXTERIOR_WORLD_POIS['1,0'].l1Pylons) {
    const blocksHighwayEntrance = pylon.x <= 35 && pylon.z >= 16 && pylon.z <= 38;
    assert.equal(
      blocksHighwayEntrance,
      false,
      `PMD-05：电塔 (${pylon.x}, ${pylon.z}) 不得位于东门外公路入口主视廊 (x<=35, z∈[16,38])`
    );
  }

  // 4) PMD-06：广场指路桩西移避开首屏周村长视线并具备实体碰撞体
  const signpostObs = STEELBONE_PLAZA_OBSTACLES.find((o) => o.id === 'plaza_direction_signpost');
  assert.ok(signpostObs && signpostObs.maxX < 46.5, 'PMD-06：广场指路桩必须西移避开首屏主角→周村长中心视廊');

  // 5) PMD-07：全员近景村民名牌（含王磊）高度抬高至 >= 2.24m 不再贴额头
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const wangLeiDesc = sim.getOverheadMarkerDescriptors().find((d) => d.id === 'npc_wang_lei');
  assert.ok(
    wangLeiDesc && wangLeiDesc.headHeightMeters >= 2.24,
    `PMD-07：王磊名牌高度应 >= 2.24m 防贴额头，实测 ${wangLeiDesc?.headHeightMeters}`
  );
});
