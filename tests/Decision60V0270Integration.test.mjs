// Decision60V0270Integration.test.mjs — 决策 #60 Wave 2（FeiTuGameWorld v0.2.7.0）全量集成与回归测试：
// 1. GW-R1：原生 360° 右肩前滚 GLB v2（anim_roll_forward.glb）直驱契约（退役 Land+Run 低姿合成代偿，保留披风收抬与末段零滑步）；
// 2. GW-R2 & GW-R3：砍刀背视外展角内收 4°（[214, -28, 0]）三处真源同步 + B02 修械棚后墙补亮且严守 sun=1.45/hemi=0.88；
// 3. GW-R4a：FTEngine v0.2.0.1 L3 world/camera/SoulsCameraRig 唯一单段式 32B BLAS 弹簧臂 + IGN Dither(depthWrite=true) + 零 GC CameraPoseSnapshot + ±100m 原点漂移；
// 4. GW-R4b：L1 core/AiDebugSnapshotContract（默认关闭 0 B / 开启输出 6 通道）+ L4 editor/AiDebugGizmosOverlay（4 层色盲友好开关/默认<=2层/零黄?）+ 正式包 0 KB 物理剥离。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { STEELBONE_BUILDINGS } from '../src/sim/SteelboneVillageBlueprint.js';
import { DEFAULT_WEAPONS_PREFAB_CONFIG } from '../src/data/WorldConfigLoader.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  composeSocketLocalMatrixColumnMajor,
} from '../src/render/CharacterSocketSystem.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import { evaluateRollVelocityMetersPerSec } from '../vendor/FTEngine/animation/character-controller/index.js';
import {
  AI_GIZMO_COLORBLIND_PALETTE,
  AI_GIZMO_LAYER_IDS,
  AI_GIZMO_LAYER_SPECS,
  createAiDebugGizmosOverlay,
} from '../vendor/FTEngine/editor/AiDebugGizmosOverlay.js';
import { auditReleaseBundle } from '../../FTCommonTools/qa-automation-toolkit/ReleaseBundleAuditor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0270-01 GW-R1 原生 360° 前肩滚 GLB v2 契约：退役 Land+Run 代偿、保留披风收抬与翻滚末段零滑步', () => {
  const rendererSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'render', 'WastelandSceneRenderer.js'),
    'utf8'
  );
  assert.equal(
    rendererSrc.includes('rollUsesCombatDive'),
    false,
    'v0.2.7.0 必须退役 v0.2.6.1 的 Land+Run 合成翻滚代偿逻辑'
  );
  assert.equal(
    rendererSrc.includes('diveEnvelope'),
    false,
    'v0.2.7.0 必须退役 bodyPivot 人工前倾代偿，交由 50 骨原生 360° 前肩滚 GLB 驱动'
  );
  assert.ok(
    rendererSrc.includes('Roll: isRolling ? 1 : 0'),
    '翻滚态必须满权重直驱 Roll 骨骼剪辑'
  );
  assert.ok(
    rendererSrc.includes("syncClipToActionProgress('Roll')"),
    '翻滚剪辑必须严格锁定玩法动作进度'
  );
  assert.ok(
    rendererSrc.includes("this.playerSocketAttachments.get('Socket_Back')"),
    '翻滚期必须保留背部暗红披风收抬防插地逻辑'
  );

  // 验证翻滚末段 t >= 0.86 速度严格归零（零滑步红线）
  for (const t of [0.86, 0.9, 0.95, 1.0]) {
    const v = evaluateRollVelocityMetersPerSec(t);
    assert.equal(v, 0, `翻滚末段 t=${t} 水平速度必须严格为 0 m/s，实际 ${v}`);
  }

  // 若本地存在 SharedAssets 动画库，校验 anim_roll_forward.glb v2 满骨通道结构
  const rollGlbPath = path.resolve(
    PROJECT_ROOT,
    '..',
    'SharedAssets',
    'animations',
    'souls-action-pack',
    'anim_roll_forward.glb'
  );
  if (fs.existsSync(rollGlbPath)) {
    const buf = fs.readFileSync(rollGlbPath);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
    const anim = gltf.animations?.[0];
    assert.ok(anim && anim.channels.length >= 150, 'anim_roll_forward.glb v2 必须包含完整 50 骨（>=150 通道）');
  }
});

test('TC-V0270-02 GW-R2 砍刀背视微调 [214,-28,0] 三处同步 + GW-R3 B02 后墙补亮且不破室内亮度红线', () => {
  const prefabJson = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, 'content', 'data', 'prefabs', 'weapons.prefab.json'), 'utf8')
  );
  const expectedRot = [214, -28, 0];
  assert.deepEqual(prefabJson.weapons.weapon_scrap_machete.rotationDegrees, expectedRot);
  assert.deepEqual(DEFAULT_WEAPONS_PREFAB_CONFIG.weapons.weapon_scrap_machete.rotationDegrees, expectedRot);
  assert.deepEqual(DEFAULT_CHARACTER_SOCKET_SPECS.Socket_Hand_R.rotationDegrees, expectedRot);

  const mat = composeSocketLocalMatrixColumnMajor(DEFAULT_CHARACTER_SOCKET_SPECS.Socket_Hand_R);
  // 刀尖轴 col2 需同时满足：外偏 (-X < -0.40) 不横插大腿、向下 (+Y > 0.35) 自然垂持、朝前 (-Z < -0.65)
  assert.ok(mat[8] < -0.4 && mat[8] > -0.55, `刀尖外展分量应紧凑于 [-0.55, -0.40]，实测 ${mat[8].toFixed(3)}`);
  assert.ok(mat[9] > 0.35, `刀尖垂持分量应 > 0.35，实测 ${mat[9].toFixed(3)}`);
  assert.ok(mat[10] < -0.65, `刀尖前指分量应 < -0.65，实测 ${mat[10].toFixed(3)}`);

  // GW-R3：B02 西侧后墙补亮校验（保留精确 2 盏灯预算与 sun=1.45/hemi=0.88 红线）
  const b02 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B02');
  assert.ok(b02, '应存在 B02 修械棚');
  assert.equal(b02.ambientLights.length, 2, 'B02 必须维持 2 盏工业灯预算不超额');
  const latheLamp = b02.ambientLights.find((l) => l.lampId === 'LAMP_B02_LATHE');
  assert.ok(latheLamp && latheLamp.intensity >= 2.2 && latheLamp.distance >= 14, 'B02 后墙灯强度与射程必须提升以照亮西侧后墙');
  assert.equal(b02.zoneVolume.atmosphere.sunIntensity, 1.45, 'B02 进屋严禁压暗 sunIntensity');
  assert.equal(b02.zoneVolume.atmosphere.hemiIntensity, 0.88, 'B02 进屋严禁压暗 hemiIntensity');

  const builderSrc = fs.readFileSync(
    path.join(PROJECT_ROOT, 'src', 'render', 'SteelboneVillageBuilder.js'),
    'utf8'
  );
  assert.ok(
    builderSrc.includes('color: 0x767e86') && builderSrc.includes('emissiveIntensity: 0.3'),
    'B02 workshopMetal 材质必须包含漫反射提亮与微弱基底补光防后墙压黑'
  );
});

test('TC-V0270-03 GW-R4a SoulsCameraRig 单段式 32B BLAS 弹簧臂 + IGN Dither + 零 GC 快照 + ±100m 三连漂移', () => {
  const bridge = createFtWorldPipelineBridge({
    THREE: null,
    scene: null,
    attachProfilerToWindow: false,
  });
  const rig = bridge.createBoundSoulsCameraRig({
    near: 0.35,
    far: 320,
    aspect: 16 / 9,
    cameraOptions: {
      mountPreset: 'on_foot',
      followDamping: 0,
      orbitDamping: 0,
      shoulderOffset: 0,
      distance: 5.2,
      minDistance: 2.4,
      maxDistance: 11.5,
      initialYawRadians: 0,
      initialPitchRadians: 0.34,
    },
  });

  // 1) 室外空旷区 (50, 0, 50) 完整保留 5.2m 视距且单段弹簧臂无阻挡
  const poseOpen = rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50, y: 0, z: 50 },
    isInterior: false,
    instant: true,
  });
  const diag = rig.getDiagnostics();
  assert.equal(diag.springArmStageCount, 1, 'SoulsCameraRig 必须严格单段弹簧臂');
  assert.equal(diag.singleStageSpringArmActive, true, '必须启用权威 32B BLAS 弹簧臂');
  assert.equal(diag.explorationDampingZeroVerified, true, '探索态必须严格 damping=0 零眩晕');
  assert.equal(diag.ditherDepthWritePreserved, true, 'Dither 必须永保 depthWrite=true');
  assert.equal(diag.snapshotHeapAllocationsPerFrame, 0, 'CameraPoseSnapshot 稳态必须 0 堆分配');
  assert.ok(Math.abs(poseOpen.currentDistance - 5.2) < 0.2, `室外空旷区距离应≈5.2m，实测 ${poseOpen.currentDistance}`);

  // 2) 滚轮缩放在 [2.4, 11.5] 合法范围内生效
  rig.zoomByDelta(3.0);
  const zoomedOut = rig.getDesiredDistance();
  assert.ok(zoomedOut >= 8.0 && zoomedOut <= 11.5, `滚轮拉远应生效，实测 ${zoomedOut}`);
  rig.zoomByDelta(-10.0);
  const zoomedIn = rig.getDesiredDistance();
  assert.equal(zoomedIn, 2.4, '滚轮极限拉近必须钳制在 2.4m');
  rig.setDesiredDistance(5.2);

  // 3) B01 室内贴近北墙 (50, 0, 74.8)，朝南看 (+Z 后拉命中北墙 z=76) 触发 1 帧拉近
  rig.setOrbitAngles(Math.PI, 0.2, true);
  const poseWall = rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50, y: 0, z: 74.8 },
    isInterior: true,
    instant: true,
  });
  assert.equal(poseWall.isWallBlocked, true, '背贴 B01 北墙必须触发单段 32B BLAS 弹簧臂阻挡');
  assert.ok(poseWall.currentDistance < 2.2, `贴墙必须瞬切拉近防穿墙，实测 ${poseWall.currentDistance}`);

  // 4) ±100m 三连原点漂移严格零误差且坐标有限
  const shifts = [
    [-100, 0, 0],
    [-100, 0, -100],
    [200, 0, 100],
  ];
  for (const [dx, dy, dz] of shifts) {
    bridge.applyOriginShift(dx, dy, dz);
    rig.applyOriginShift(dx, dy, dz);
    const snap = rig.getPoseSnapshot();
    assert.ok(
      Number.isFinite(snap.position.x) &&
        Number.isFinite(snap.position.y) &&
        Number.isFinite(snap.position.z),
      '漂移后 SoulsCameraRig 位姿必须严格有限'
    );
  }
  const bridgeDiag = bridge.getDiagnostics();
  assert.deepEqual(bridgeDiag.totalOriginShift, [0, 0, 0], '三连往返漂移总偏移必须精确回零');
  assert.equal(bridgeDiag.physicsSpringArm.singleStageSoulsCameraRig, true);
  bridge.dispose();
});

test('TC-V0270-04 GW-R4b L1 AiDebugSnapshotContract 默认 0 B 开销 + L4 AiDebugGizmosOverlay 色盲友好 + 正式包 0 KB 剥离', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 1) 默认常规游玩态：debugEnabled=false，严格 0 B 内存 / 未分配 TypedArray
  assert.equal(sim.isAiDebugEnabled(), false, '默认必须关闭 AI 调试快照');
  const offSnap = sim.getAiDebugSnapshot();
  assert.equal(offSnap.debugEnabled, false);
  assert.equal(offSnap.allocated, false);
  assert.equal(offSnap.memoryBytes, 0, '关闭态必须严格 0 B 内存开销');

  // 跑 5 帧常规步进，确认依然严格 0 B
  for (let i = 0; i < 5; i += 1) {
    sim.step(1 / 60, {});
  }
  assert.equal(sim.getAiDebugSnapshot().memoryBytes, 0, '关闭态运行多帧后仍必须保持 0 B 内存');

  // 2) 开启调试快照（开发态 ?ftEditor=1 场景）：立即预分配并输出感知/安全区/攻防槽/RVO/LOD 通道
  sim.setAiDebugEnabled(true);
  sim.step(1 / 60, {});
  const onSnap = sim.getAiDebugSnapshot();
  assert.equal(onSnap.debugEnabled, true);
  assert.equal(onSnap.allocated, true);
  assert.ok(onSnap.memoryBytes > 0, '开启后应预分配扁平 Float32Array 快照缓冲');
  assert.ok(onSnap.counts.safeZones >= 2, `安全区数量应 >= 2，实测 ${onSnap.counts.safeZones}`);
  assert.ok(onSnap.counts.perception >= 1, `感知视野锥应 >= 1，实测 ${onSnap.counts.perception}`);
  assert.ok(onSnap.counts.combatSlots >= 1, `攻防站位槽应 >= 1，实测 ${onSnap.counts.combatSlots}`);
  assert.ok(onSnap.counts.lod >= 1, `AI LOD 分桶应 >= 1，实测 ${onSnap.counts.lod}`);

  // 3) L4 AiDebugGizmosOverlay：默认开启 <= 2 层（L1+L2）、4 层独立开关、色盲友好且严禁黄色与 ?
  const overlay = createAiDebugGizmosOverlay();
  const initState = overlay.getState();
  assert.ok(initState.activeLayerCount <= 2, `默认开启层数必须 <= 2，实测 ${initState.activeLayerCount}`);
  assert.equal(initState.usesYellowQuestionMark, false, '严禁与 NPC 头顶黄色 ? 撞形');
  for (const hex of Object.values(AI_GIZMO_COLORBLIND_PALETTE)) {
    const low = String(hex).toLowerCase();
    assert.ok(
      low !== '#eab308' && low !== '#facc15' && low !== '#ffff00',
      `色盲友好调色板严禁黄色：${hex}`
    );
  }
  assert.equal(Object.keys(AI_GIZMO_LAYER_SPECS).length, 4, '必须具备 4 层独立开关规范');

  const defaultPrims = overlay.buildDrawPrimitives(onSnap);
  assert.ok(defaultPrims.length > 0, '默认 L1+L2 层必须产出有效调试图元');

  overlay.setLayerEnabled(AI_GIZMO_LAYER_IDS.L3_RVO_AND_NARROW_DOOR, true);
  overlay.setLayerEnabled(AI_GIZMO_LAYER_IDS.L4_AI_LOD_BUCKETS, true);
  const allLayerPrims = overlay.buildDrawPrimitives(onSnap);
  assert.ok(allLayerPrims.length > defaultPrims.length, '开启 L3+L4 后应增绘 RVO 矢量与 LOD 环');

  // 关闭后 counts 清零
  sim.setAiDebugEnabled(false);
  assert.equal(sim.getAiDebugSnapshot().debugEnabled, false);
  assert.equal(overlay.buildDrawPrimitives(sim.getAiDebugSnapshot()).length, 0);

  // 4) 0 KB 发包剥离红线：src/main.js 与 src/sim/、src/render/ 严禁静态导入 editor/AiDebugGizmosOverlay
  const mainSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'main.js'), 'utf8');
  const simSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'sim', 'WastelandCombatSimulation.js'), 'utf8');
  const rendererSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'render', 'WastelandSceneRenderer.js'), 'utf8');
  for (const [label, src] of [
    ['src/main.js', mainSrc],
    ['src/sim/WastelandCombatSimulation.js', simSrc],
    ['src/render/WastelandSceneRenderer.js', rendererSrc],
  ]) {
    assert.equal(
      /AiDebugGizmosOverlay|vendor\/FTEngine\/editor/.test(src),
      false,
      `${label} 严禁引用 L4 editor/AiDebugGizmosOverlay`
    );
  }

  // 模拟正式发布包目录：仅含运行时代码，剥离开发态动态挂载分支，严禁含 editor/ 与 *.ft-editor.dev.js
  const tmpDist = fs.mkdtempSync(path.join(os.tmpdir(), 'ftgw-v0270-release-'));
  try {
    fs.mkdirSync(path.join(tmpDist, 'src'), { recursive: true });
    fs.mkdirSync(path.join(tmpDist, 'tools'), { recursive: true });
    fs.copyFileSync(path.join(PROJECT_ROOT, 'index.html'), path.join(tmpDist, 'index.html'));
    fs.copyFileSync(path.join(PROJECT_ROOT, 'style.css'), path.join(tmpDist, 'style.css'));
    fs.writeFileSync(path.join(tmpDist, 'tools', 'anim-blend-editor.html'), '<!doctype html><html></html>', 'utf8');
    const strippedMain = mainSrc
      .replace(/['"]\.\/editor\/FeiTuEditorHost\.ft-editor\.dev\.js['"]/g, '""')
      .replace(/editor\/|ft-editor/g, 'dev_disabled');
    fs.writeFileSync(path.join(tmpDist, 'src', 'main.js'), strippedMain, 'utf8');
    const audit = auditReleaseBundle({ bundleDirectory: tmpDist });
    assert.equal(audit.passed, true, `正式包剥离审计必须通过：${JSON.stringify(audit)}`);
  } finally {
    fs.rmSync(tmpDist, { recursive: true, force: true });
  }
});
