import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { evaluateSdfOperations } from '@ft/common/scene-grid-ir/index.js';
import { createAabbShape } from '@ft/common/physics-core/CollisionShapes.js';
import { createPhysicsWorld } from '@ft/engine/physics/PhysicsWorld.js';
import { createSoulsCameraRig } from '@ft/engine/world/camera/SoulsCameraRig.js';
import { buildSteelboneGridIR, compileSteelboneGridIR } from '../src/world/grid-ir-v4/SteelboneGridIrData.js';
import { COMPANION_STATES, createCompanionGuideController } from '../src/world/grid-ir-v4/CompanionGuideController.js';

const PROJECT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const BOUNDARIES_PATH = path.resolve(PROJECT_ROOT, '..', 'SharedAssets', 'synty-boundaries.json');

test('TC-GRID-IR-01 决策#96 战线3C：FTSceneGridIR 单JSON四路编译 / L0连通 / SDF双室溶洞流形 / 相机壳严包Synty / 苏禾A*绕掩体寻路 / <=400L', () => {
  // 1) 行数纪律（src/world/grid-ir-v4 全部 <= 400L，CompanionGuideController <= 320L，0 空 catch）+ startGridIrV4.bat 纯 CRLF
  const dir = path.join(PROJECT_ROOT, 'src/world/grid-ir-v4');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 4);
  for (const f of files) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= 400, `src/world/grid-ir-v4/${f} 行数 ${lines} 超出 400L`);
    if (f === 'CompanionGuideController.js') assert.ok(lines <= 320, `${f} 行数 ${lines} 超出 320L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `${f} 严禁空 catch {}`);
  }
  const batBuf = fs.readFileSync(path.join(PROJECT_ROOT, 'startGridIrV4.bat'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGridIrV4.bat 禁 BOM');
  const batTxt = batBuf.toString('utf8');
  assert.equal(/(?<!\r)\n/.test(batTxt), false, 'startGridIrV4.bat 必须纯 CRLF');
  assert.equal(/[A-Za-z]:\\/.test(batTxt), false, 'startGridIrV4.bat 禁硬编码盘符');
  assert.equal(batTxt.includes('scene=steelbone_grid_ir'), true);

  // 2) 单一三层 JSON (L0 2.5m / L1 0.1m / L2 0.01m) 校验 + 跨层 BFS 连通性 100% PASS
  const boundaries = fs.existsSync(BOUNDARIES_PATH) ? JSON.parse(fs.readFileSync(BOUNDARIES_PATH, 'utf8')) : null;
  const { ir, validation, connectivity, compiled } = compileSteelboneGridIR(boundaries);
  assert.equal(validation.valid, true, `IR 校验失败: ${validation.errors.join('; ')}`);
  assert.equal(connectivity.connected, true, `L0 存在孤立死区: ${JSON.stringify(connectivity.unreachableKeys)}`);
  assert.equal(ir.L0_Macro.unitMeters, 2.5);
  assert.equal(ir.L1_Region.unitMeters, 0.1);
  assert.equal(ir.L2_Micro.unitMeters, 0.01);

  // 3) SDF Dual Surface Nets 有机崖壁与联通双室溶洞非空流形验证（洞内空气 sdf>0、外岩体 sdf<0）
  assert.equal(compiled.renderManifest.sdfMeshes.length, 2);
  const cliffMesh = compiled.renderManifest.sdfMeshes.find((m) => m.id === 'sdf_north_organic_cliff');
  const caveMesh = compiled.renderManifest.sdfMeshes.find((m) => m.id === 'sdf_dual_rat_cavern');
  assert.ok(cliffMesh && cliffMesh.triangleCount > 200, `SDF 有机崖壁网格三角形过少: ${cliffMesh?.triangleCount}`);
  assert.ok(caveMesh && caveMesh.triangleCount > 600, `SDF 双室溶洞网格三角形过少: ${caveMesh?.triangleCount}`);
  const caveOps = ir.L1_Region.regions.underground_sdf_cavern.sdfVolumes[0].operations;
  assert.ok(evaluateSdfOperations(caveOps, -7.5, -5.0, -15.5) > 0, '溶洞 A 室中心必须为挖空空气 (>0)');
  assert.ok(evaluateSdfOperations(caveOps, 17.5, -4.4, -5.0) > 0, '溶洞 B 室 Boss 厅中心必须为挖空空气 (>0)');
  assert.ok(evaluateSdfOperations(caveOps, 4.0, -5.4, -12.5) > 0, 'A→B 有机联通坑道中段必须贯通空气 (>0)');
  assert.ok(evaluateSdfOperations(caveOps, -13.5, -4.5, -2.0) < 0, '溶洞外围岩层必须为实心实体 (<0)');

  // 4) cameraAntiClipShells 严格包络每一件固墙 Synty 模块的 visualAabb（含 >=0.22m 外扩，彻底防穿墙！）
  const shellBySource = new Map(compiled.physicsAndCameraColliders.cameraAntiClipShells.map((s) => [s.sourceId, s]));
  for (const inst of compiled.renderManifest.moduleInstances) {
    const shell = shellBySource.get(inst.id);
    if (!shell) continue;
    assert.ok(shell.min[0] <= inst.visualAabb.min[0] - 0.21, `${inst.id} 相机壳 minX 未充分外扩`);
    assert.ok(shell.max[0] >= inst.visualAabb.max[0] + 0.21, `${inst.id} 相机壳 maxX 未充分外扩`);
    assert.ok(shell.min[2] <= inst.visualAabb.min[2] - 0.21, `${inst.id} 相机壳 minZ 未充分外扩`);
    assert.ok(shell.max[2] >= inst.visualAabb.max[2] + 0.21, `${inst.id} 相机壳 maxZ 未充分外扩`);
  }
  assert.ok(shellBySource.has('b01_wall_east'), '必须包含 B01 东厚墙防穿墙相机壳');
  assert.ok(compiled.renderManifest.topDownSliceMeta.length >= 20, '必须导出正交俯视切片建筑元数据');

  // 4.5) GRID-01 回归硬门禁：真实注册全部 cameraAntiClipShells 至 PhysicsWorld（必须为 {x,y,z} 非零体积 AABB！）+ raycast 命中 + SoulsCameraRig 360° 线段防穿墙
  const physicsWorld = createPhysicsWorld();
  for (const shell of compiled.physicsAndCameraColliders.cameraAntiClipShells) {
    const rec = physicsWorld.addStaticCollider({
      id: shell.id,
      shape: createAabbShape(
        { x: shell.min[0], y: shell.min[1], z: shell.min[2] },
        { x: shell.max[0], y: shell.max[1], z: shell.max[2] }
      ),
    });
    assert.ok(rec.aabb.max.x > rec.aabb.min.x && rec.aabb.max.y > rec.aabb.min.y && rec.aabb.max.z > rec.aabb.min.z, `${shell.id} 严禁归零为原点零体积壳`);
  }
  const b01Shell = shellBySource.get('b01_wall_east');
  const wallHit = physicsWorld.raycast({ x: -0.15, y: 1.38, z: -18.5 }, { x: -1, y: 0, z: 0 }, 3.0);
  assert.ok(wallHit && wallHit.id === b01Shell.id, `PhysicsWorld.raycast 必须真实命中 ${b01Shell.id}，实得 ${wallHit?.id}`);
  assert.ok(wallHit.distance > 0.2 && wallHit.distance < 1.0, `命中 B01 东厚墙距离异常: ${wallHit.distance}`);
  const rig = createSoulsCameraRig({
    physicsWorld, near: 0.15, far: 320, aspect: 16 / 9,
    groundHeightSampler: () => 0.0, minGroundClearanceMeters: 0.34,
    enableAutoFollowYaw: false, enableAutoRecenter: false,
    springArmOptions: { minArmLengthMeters: 0.25, wallMarginMeters: 0.02 },
    cameraOptions: { distance: 4.6, minDistance: 0.35, maxDistance: 11.0, pivotHeight: 1.38 },
  });
  const wallPlayer = { x: -0.15, y: 0.0, z: -18.5 };
  const wallPivot = { x: -0.15, y: 1.38, z: -18.5 };
  for (let deg = 0; deg < 360; deg += 30) {
    rig.setOrbitAngles((deg * Math.PI) / 180, 0.2, true);
    const snap = rig.update({ deltaSeconds: 1 / 60, targetPosition: wallPlayer });
    const cp = snap.position;
    assert.ok(cp.x >= b01Shell.max[0] - 0.02, `deg=${deg}° 相机穿入/越过 B01 东厚墙: cam.x=${cp.x.toFixed(3)} < ${b01Shell.max[0]}`);
    const dx = cp.x - wallPivot.x; const dy = cp.y - wallPivot.y; const dz = cp.z - wallPivot.z;
    const len = Math.hypot(dx, dy, dz);
    if (len > 0.08) {
      const segHit = physicsWorld.raycast(wallPivot, { x: dx / len, y: dy / len, z: dz / len }, len - 0.04);
      assert.equal(segHit?.id === b01Shell.id, false, `deg=${deg}° 主角→相机线段穿透 B01 东厚墙`);
    }
  }
  rig.dispose?.();
  physicsWorld.dispose?.();

  // 5) 苏禾自主同伴 AI：在编译出的 NavGrid A* 上绕开 blockedByL1Keys 全身掩体通达全部领路节点并触发掩体蹲伏与等待态
  const blockedSet = new Set(compiled.aiNavigationAndTactics.navGrid.blockedByL1Keys);
  assert.ok(blockedSet.size >= 3, 'L1 全身掩体必须扣减 NavGrid 阻挡格');
  const suhe = createCompanionGuideController({ compiled, startPos: [27.5, 0, 0] });
  const initSnap = suhe.getSnapshot();
  assert.ok(initSnap.activePathKeys.length >= 4, '苏禾初始必须解出有效 A* 路径');
  for (const k of initSnap.activePathKeys) {
    assert.equal(blockedSet.has(k), false, `苏禾 A* 路径严禁穿过被掩体阻挡格 ${k}`);
  }
  // 模拟主角跟随移动，验证触发 TAKE_COVER_GUARD 蹲伏与到达最终 B01/溶洞引导点
  let sawCoverGuard = false;
  let sawWait = false;
  for (let i = 0; i < 45; i += 1) {
    const s = suhe.update({ dt: 0.05, playerPos: { x: 30.0, y: 0, z: 0 }, playerLayer: 'aboveground_plaza' });
    if (s.state === COMPANION_STATES.WAIT_FOR_PLAYER) sawWait = true;
  }
  assert.equal(sawWait, true, '主角落后时苏禾必须进入 WAIT_FOR_PLAYER 回头等待态');
  for (let i = 0; i < 400; i += 1) {
    const cur = suhe.getSnapshot();
    const s = suhe.update({ dt: 0.05, playerPos: { x: cur.position.x + 1.2, y: 0, z: cur.position.z }, playerLayer: 'aboveground_plaza' });
    if (s.state === COMPANION_STATES.TAKE_COVER_GUARD) sawCoverGuard = true;
  }
  assert.equal(sawCoverGuard, true, '苏禾经过掩体时必须触发 TAKE_COVER_GUARD 掩体蹲伏警戒态');
  assert.ok(suhe.getSnapshot().milestoneIndex >= 2, '苏禾应在主角跟随下推进至 B01/溶洞引导里程碑');
});
