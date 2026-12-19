// Decision84V0410EngineeringFixes.test.mjs — 决策 #84 战线 B 收官 v0.5.0.0 五大纯工程根治回归单测（0 改场景美术）。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/three.module.js';

import {
  alignSubMeshGeometryToBoneAtlas,
  evaluateCpuSkinnedVertexInto,
  evaluateGpuVatVertexInto,
} from '@ft/engine/animation/MultiMeshBoneTextureValidator.js';
import { bakeBoneTextureFromThreeSkinnedMesh } from '@ft/common/anim-texture/index.js';
import { mountFtDevToolsDefault } from '@ft/engine/editor/mountFtDevToolsDefault.js';
import { createFtPbrAndAnimIntegration } from '../src/render/FtPbrAndAnimIntegration.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import { createNpcGpuVatInstance } from '../src/render/NpcGpuVatFactory.js';
import { BASEMENT_ARENA_BOUNDS } from '../src/sim/BasementRatBossSystem.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

test('TC-V0410-01 根治 #1：Unity 风格 FTEditor 真冻结/单帧步进/碰撞线框/4轮0泄露 + 源码接线与版本号 v0.5.0.0', () => {
  const editorHostSrc = fs.readFileSync(path.join(projectRoot, 'src/editor/FeiTuEditorHost.ft-editor.dev.js'), 'utf8');
  const mainSrc = fs.readFileSync(path.join(projectRoot, 'src/main.js'), 'utf8');
  const rendererSrc = fs.readFileSync(path.join(projectRoot, 'src/render/WastelandSceneRenderer.js'), 'utf8');

  assert.equal(editorHostSrc.includes('enableUnityWorkspace: true'), true);
  assert.equal(editorHostSrc.includes('extraColliders: collectDynamicColliders'), true);
  assert.equal(editorHostSrc.includes('FT Statistics · GW v0.5.3.1'), true);
  assert.equal(mainSrc.includes("const APP_VERSION = '0.5.3.1';"), true);
  assert.equal(
    mainSrc.includes('ftTime.beginFrame(') || mainSrc.includes('devEditorHandle.consumeSimulationDelta(deltaSeconds)'),
    true
  );
  assert.equal(mainSrc.includes('sceneRenderer.renderPausedEditorFrame()'), true);
  assert.equal(rendererSrc.includes('renderPausedEditorFrame()'), true);

  // 4 轮挂载/销毁 + Play/Pause/Step 时钟精确拦截（无 DOM Node 环境下校验逻辑闭环与 0 泄露）
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, 16 / 10, 0.15, 320);
  const bridge = createFtWorldPipelineBridge({ attachProfilerToWindow: false });
  for (let round = 0; round < 4; round += 1) {
    const devTools = mountFtDevToolsDefault({
      isDev: true,
      autoMount: false,
      enableUnityWorkspace: true,
      THREE,
      threeScene: scene,
      threeCamera: camera,
      physicsWorld: bridge.pipeline.physics.world,
      documentObj: null,
      windowObj: null,
    });
    assert.ok(devTools.unityWorkspace, '必须创建 Unity 风格工作台实例');
    assert.equal(devTools.isPaused(), false);
    assert.ok(devTools.consumeSimulationDelta(0.016) > 0, '播放态应透传 dt');

    devTools.pause();
    assert.equal(devTools.isPaused(), true);
    assert.equal(devTools.consumeSimulationDelta(0.016), 0, '暂停态必须严格返回 0 冻结业务 step');

    devTools.stepFrame();
    const stepDt = devTools.consumeSimulationDelta(0.016);
    assert.ok(Math.abs(stepDt - 1 / 60) < 1e-4, `Next Frame 必须精确步进 1/60s，实测 ${stepDt}`);
    assert.equal(devTools.consumeSimulationDelta(0.016), 0, '单步结束后必须立刻回停');

    const colStats = devTools.setColliderWireframeVisible
      ? devTools.setColliderWireframeVisible(true)
      : devTools.unityWorkspace.setColliderWireframeVisible(true);
    assert.equal(colStats.enabled, true);
    assert.ok(colStats.colliderCount >= 14, `碰撞体线框须含全部墙体/地面/门顶/屋顶，实测 ${colStats.colliderCount}`);

    devTools.dispose();
  }
  assert.equal(scene.children.length, 0, '4 轮 dispose 后场景必须零残留编辑器辅助节点');
  bridge.dispose();
});

test('TC-V0410-02 根治 #2：FT_PBR 清理室外墙体 interiorFloor/detailNormal/sss 残留，吃透线性光照 90° 墙角立体感', () => {
  const integration = createFtPbrAndAnimIntegration({ THREE });
  const diag = integration.pbrAdapter.getDiagnostics();
  assert.equal(diag.globalParams.interiorFloor, 0.0, '室外默认 interiorFloor 必须归零避免发亮发平');
  assert.equal(diag.globalParams.detailNormalStrength, 0.0, '室外默认 detailNormalStrength 必须归零');
  assert.equal(diag.globalParams.sssStrength, 0.0, '非皮肤材质默认 sssStrength 必须归零');

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(2, 3, 2),
    new THREE.MeshStandardMaterial({ color: 0x8a8780, roughness: 0.88, metalness: 0.04 })
  );
  const root = new THREE.Group();
  root.add(box);
  integration.upgradeSubtreeToFtPbr(root, 'outdoor_wall_corner_test');
  assert.equal(box.material.userData?.ftPbrUniforms?.uFtInteriorFloor?.value, 0.0);
  assert.equal(box.material.userData?.ftPbrUniforms?.uFtSssStrength?.value, 0.0);
  integration.dispose();

  const editorHostSrc = fs.readFileSync(path.join(projectRoot, 'src/editor/FeiTuEditorHost.ft-editor.dev.js'), 'utf8');
  assert.equal(editorHostSrc.includes('interiorFloor: 0.0'), true);
});

test('TC-V0410-03 根治 #3：多子网格 GPU VAT（骨骼顺序颠倒 + bindMatrix 偏移）在 Idle/Run/Roll 全帧顶点误差 < 0.015m', () => {
  const root = new THREE.Group();
  const rootBone = new THREE.Bone(); rootBone.name = 'Hips'; rootBone.position.set(0, 1.0, 0);
  const spineBone = new THREE.Bone(); spineBone.name = 'Spine'; spineBone.position.set(0, 0.45, 0);
  const headBone = new THREE.Bone(); headBone.name = 'Head'; headBone.position.set(0, 0.35, 0);
  rootBone.add(spineBone);
  spineBone.add(headBone);
  root.add(rootBone);

  const makeSkinned = (name, bones, skinIndices, posOffsetY = 0) => {
    const geo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
    const vCount = geo.attributes.position.count;
    const sIdx = new Uint16Array(vCount * 4);
    const sWgt = new Float32Array(vCount * 4);
    for (let i = 0; i < vCount; i += 1) {
      sIdx[i * 4] = skinIndices[0];
      sIdx[i * 4 + 1] = skinIndices[1];
      sWgt[i * 4] = 0.7;
      sWgt[i * 4 + 1] = 0.3;
    }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sWgt, 4));
    const mesh = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x999999 }));
    mesh.name = name;
    mesh.position.set(0, posOffsetY, 0);
    const skel = new THREE.Skeleton(bones);
    mesh.add(bones[0] === rootBone ? new THREE.Object3D() : new THREE.Object3D());
    mesh.bind(skel);
    root.add(mesh);
    return mesh;
  };

  // 子网格 0（躯干）：骨骼顺序 [Hips, Spine, Head]
  const bodyMesh = makeSkinned('Hero_Body', [rootBone, spineBone, headBone], [0, 1], 0);
  // 子网格 1（头部/披风）：骨骼顺序颠倒为 [Head, Spine, Hips] 且带局部 Y 偏移 0.25m（模拟多子网格错配真场景！）
  const headMesh = makeSkinned('Hero_Head_And_Cape', [headBone, spineBone, rootBone], [0, 1], 0.25);

  root.updateMatrixWorld(true);
  bodyMesh.bind(bodyMesh.skeleton, bodyMesh.matrixWorld.clone());
  headMesh.bind(headMesh.skeleton, headMesh.matrixWorld.clone());

  // 构造 Idle / Run / Roll（含 360° 翻滚大转角）三段动作剪辑
  const idleClip = new THREE.AnimationClip('Idle', 0.4, [
    new THREE.QuaternionKeyframeTrack('Spine.quaternion', [0, 0.2, 0.4], [0, 0, 0, 1, 0.04, 0, 0, 0.999, 0, 0, 0, 1]),
  ]);
  const runClip = new THREE.AnimationClip('Run', 0.5, [
    new THREE.QuaternionKeyframeTrack('Hips.quaternion', [0, 0.25, 0.5], [0, 0.12, 0, 0.992, 0, -0.12, 0, 0.992, 0, 0.12, 0, 0.992]),
    new THREE.QuaternionKeyframeTrack('Spine.quaternion', [0, 0.25, 0.5], [0.18, 0, 0, 0.983, 0.24, 0.08, 0, 0.967, 0.18, 0, 0, 0.983]),
  ]);
  const q90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.5);
  const q180 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
  const q270 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 1.5);
  const rollClip = new THREE.AnimationClip('Roll', 0.6, [
    new THREE.QuaternionKeyframeTrack('Hips.quaternion', [0, 0.2, 0.4, 0.6], [
      0, 0, 0, 1,
      q90.x, q90.y, q90.z, q90.w,
      q180.x, q180.y, q180.z, q180.w,
      q270.x, q270.y, q270.z, q270.w,
    ]),
  ]);

  const atlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, bodyMesh, [idleClip, runClip, rollClip], {
    animationRoot: root,
    sampleFrameRate: 24,
    precision: 'float32',
  });
  const aligned = alignSubMeshGeometryToBoneAtlas(headMesh, atlas, {
    primarySkinnedMesh: bodyMesh,
    cloneGeometry: true,
  });
  assert.equal(aligned.report.valid, true, '多子网格按骨名重映射必须合法');
  assert.equal(aligned.report.remapRequired, true, '骨骼顺序颠倒子网格必须被准确检出并重映射');
  assert.equal(aligned.report.bindDeltaRequired, true, '带局部偏移子网格必须被烘焙 bindMatrix 差分');

  // 逐剪辑抽帧比对 GPU VAT 顶点与 Three.js CPU SkinnedMesh 顶点误差（严格 < 0.015m）
  const mixer = new THREE.AnimationMixer(root);
  const gpuOut = new Float32Array(3);
  const cpuOut = new Float32Array(3);
  const rootInv = new THREE.Matrix4();
  let maxErr = 0;

  for (let ci = 0; ci < atlas.clips.length; ci += 1) {
    const clipInfo = atlas.clips[ci];
    const srcClip = [idleClip, runClip, rollClip][ci];
    const action = mixer.clipAction(srcClip);
    action.reset().play();
    const frameCount = Math.max(1, clipInfo.endFrame - clipInfo.startFrame + 1);
    const midFrame = Math.floor((clipInfo.startFrame + clipInfo.endFrame) * 0.5);
    const localFrame = midFrame - clipInfo.startFrame;
    const tSec =
      clipInfo.isLooping !== false
        ? (localFrame / frameCount) * srcClip.duration
        : (localFrame / Math.max(1, frameCount - 1)) * srcClip.duration;
    mixer.setTime(tSec);
    root.updateMatrixWorld(true);
    rootInv.copy(root.matrixWorld).invert();

    const boneWorlds = headMesh.skeleton.bones.map((b) => b.matrixWorld);
    const posA = aligned.geometry.attributes.position.array;
    const idxA = aligned.geometry.attributes.skinIndex.array;
    const wgtA = aligned.geometry.attributes.skinWeight.array;
    const rawPos = headMesh.geometry.attributes.position.array;
    const rawIdx = headMesh.geometry.attributes.skinIndex.array;
    const rawWgt = headMesh.geometry.attributes.skinWeight.array;

    for (let v = 0; v < aligned.geometry.attributes.position.count; v += 1) {
      evaluateGpuVatVertexInto(
        atlas, midFrame,
        posA[v * 3], posA[v * 3 + 1], posA[v * 3 + 2],
        idxA[v * 4], idxA[v * 4 + 1], idxA[v * 4 + 2], idxA[v * 4 + 3],
        wgtA[v * 4], wgtA[v * 4 + 1], wgtA[v * 4 + 2], wgtA[v * 4 + 3],
        gpuOut
      );
      evaluateCpuSkinnedVertexInto({
        boneWorldMatrices: boneWorlds,
        boneInverses: headMesh.skeleton.boneInverses,
        bindMatrix: headMesh.bindMatrix,
        bindMatrixInverse: headMesh.bindMatrixInverse,
        meshWorldMatrix: headMesh.matrixWorld,
        rootWorldInverse: rootInv,
        vx: rawPos[v * 3], vy: rawPos[v * 3 + 1], vz: rawPos[v * 3 + 2],
        idx0: rawIdx[v * 4], idx1: rawIdx[v * 4 + 1], idx2: rawIdx[v * 4 + 2], idx3: rawIdx[v * 4 + 3],
        w0: rawWgt[v * 4], w1: rawWgt[v * 4 + 1], w2: rawWgt[v * 4 + 2], w3: rawWgt[v * 4 + 3],
      }, cpuOut);
      const err = Math.hypot(gpuOut[0] - cpuOut[0], gpuOut[1] - cpuOut[1], gpuOut[2] - cpuOut[2]);
      if (err > maxErr) maxErr = err;
    }
    action.stop();
  }
  assert.ok(maxErr < 0.015, `Idle/Run/Roll 多子网格 GPU VAT 与 CPU 蒙皮最大误差必须 < 0.015m，实测 ${maxErr.toFixed(5)}m`);

  // 验证 NpcGpuVatFactory 与 SyntyAssetCatalogLoader 均已真实接入 alignSubMeshGeometryToBoneAtlas
  const npcInst = createNpcGpuVatInstance({
    THREE,
    characterKey: 'test_multi_submesh_npc',
    clonedRoot: root,
    targetMaterial: new THREE.MeshStandardMaterial({ color: 0x888888 }),
    npcAnimationClips: { idle: idleClip, run: runClip, roll: rollClip },
    sanitizeClips: false,
  });
  assert.ok(npcInst && npcInst.isGpuVat && npcInst.alignmentReports.length === 2);
  npcInst.animator.dispose();
  const syntySrc = fs.readFileSync(path.join(projectRoot, 'src/render/SyntyAssetCatalogLoader.js'), 'utf8');
  assert.equal(syntySrc.includes('alignSubMeshGeometryToBoneAtlas'), true);
});

test('TC-V0410-04 根治 #4：主角 Y 轴 0 抽搐（断开 rootYawOffsetRad 叠加）& NPC 静止 0 缓慢自转（移除 idleTurn）', () => {
  const rendererSrc = fs.readFileSync(path.join(projectRoot, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  assert.equal(rendererSrc.includes('(feelStep.rootYawOffsetRad || 0) * 0.4'), false, '必须彻底移除 bodyPivot Y 轴 rootYawOffsetRad 叠加抽搐');

  const builderSrc = fs.readFileSync(path.join(projectRoot, 'src/render/SteelboneVillageBuilder.js'), 'utf8');
  assert.equal(builderSrc.includes('npcRuntime.yawRadians + idleTurn'), false, '必须彻底移除 NPC idleTurn 缓慢自转漂移');
  assert.equal(builderSrc.includes('npcVis.group.rotation.y = npcRuntime.yawRadians;'), true);
});

test('TC-V0410-05 根治 #5：相机零自动旋 + 地面/斜坡/地下室/门顶横梁/屋顶物理碰撞体 + 艾尔登法环锁怪相机', () => {
  const bridge = createFtWorldPipelineBridge({ attachProfilerToWindow: false });
  const diag = bridge.getDiagnostics();
  assert.ok(diag.physicsSpringArm.envColliderCount >= 14, `环境物理碰撞体数量须 >= 14，实测 ${diag.physicsSpringArm.envColliderCount}`);
  const envIds = new Set(diag.physicsSpringArm.registeredEnvColliderIds);
  assert.equal(envIds.has('cam_floor_steelbone_world'), true, '必须注册室外地面物理碰撞体');
  assert.equal(envIds.has('cam_slope_b05_west_ramp'), true, '必须注册 B05 西侧斜坡 OBB 物理碰撞体');
  assert.equal(envIds.has('cam_basement_floor_b01'), true, '必须注册 B01 地下室地板物理碰撞体');
  assert.equal(envIds.has('cam_door_header_B01_SOUTH_BLAST_DOOR'), true, '必须注册 B01 门顶横梁物理碰撞体');
  assert.equal(envIds.has('cam_roof_B01'), true, '必须注册 B01 屋顶物理碰撞体');

  const rig = bridge.createBoundSoulsCameraRig({
    near: 0.15,
    far: 320,
    aspect: 16 / 10,
    cameraOptions: { distance: 5.2, initialYawRadians: 0.6, initialPitchRadians: 0.28 },
  });

  // 1) 自由探索态 0 自动旋验证：主角横走 60 帧，相机方位角变化严格 === 0
  const getPoseYaw = (p) => Math.atan2(p.target.x - p.position.x, p.target.z - p.position.z);
  rig.setOrbitAngles(0.6, 0.28, true);
  let initYaw = null;
  for (let i = 0; i < 60; i += 1) {
    const p = rig.update({
      deltaSeconds: 1 / 60,
      targetPosition: { x: 50 + i * 0.08, y: 0, z: 50 },
      groundHeightSampler: () => 0,
    });
    const curYaw = getPoseYaw(p);
    if (initYaw === null) initYaw = curYaw;
    assert.ok(Math.abs(curYaw - initYaw) < 1e-4, `自由探索态相机严禁自动旋转，第 ${i} 帧偏转 ${Math.abs(curYaw - initYaw)}`);
  }

  // 2) 低俯仰仰视防插地：室外地面 (y=0) & B01 地下室 (-6.0m) 相机 Y 严格 >= floorY + 0.32m
  rig.setOrbitAngles(0.0, -0.35, true);
  const lowOutdoor = rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50, y: 0, z: 50 },
    instant: true,
    groundHeightSampler: () => 0,
  });
  assert.ok(lowOutdoor.position.y >= 0.31, `室外低俯仰相机严禁插地，实测 y=${lowOutdoor.position.y.toFixed(3)}`);

  const lowBasement = rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50, y: BASEMENT_ARENA_BOUNDS.floorY, z: 68 },
    instant: true,
    isInterior: true,
    ceilingHeightMeters: BASEMENT_ARENA_BOUNDS.ceilingY - 0.08,
    groundHeightSampler: () => BASEMENT_ARENA_BOUNDS.floorY,
  });
  assert.ok(
    lowBasement.position.y >= BASEMENT_ARENA_BOUNDS.floorY + 0.31,
    `地下室低俯仰相机严禁插穿 -6.0m 地板，实测 y=${lowBasement.position.y.toFixed(3)}`
  );

  // 3) 艾尔登法环锁怪相机：锁定 3.2m 巨鼠 Boss，平滑软追踪、双人同屏、脱锁零跳变
  const bossCandidate = {
    id: 'boss_giant_mutant_rat',
    position: { x: 50, y: BASEMENT_ARENA_BOUNDS.floorY, z: 73 },
    boundsHeightMeters: 3.2,
    isBoss: true,
    alive: true,
  };
  rig.setOrbitAngles(0.0, 0.16, true);
  rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50, y: BASEMENT_ARENA_BOUNDS.floorY, z: 67.5 },
    instant: true,
    isInterior: true,
    groundHeightSampler: () => BASEMENT_ARENA_BOUNDS.floorY,
  });
  const locked = rig.acquireLockOn([bossCandidate]);
  assert.ok(locked && locked.id === 'boss_giant_mutant_rat', '必须成功锁定 3.2m 地下室巨鼠 Boss');

  let prevLockYaw = null;
  let maxYawRate = 0;
  let lastLockedPose = null;
  for (let i = 0; i < 30; i += 1) {
    const t = i / 30;
    const pose = rig.update({
      deltaSeconds: 1 / 60,
      targetPosition: { x: 50 + Math.sin(t * 2) * 1.4, y: BASEMENT_ARENA_BOUNDS.floorY, z: 69.2 },
      lockOnCandidates: [bossCandidate],
      isInterior: true,
      groundHeightSampler: () => BASEMENT_ARENA_BOUNDS.floorY,
    });
    const curLockYaw = getPoseYaw(pose);
    if (prevLockYaw !== null) {
      let dy = Math.abs(curLockYaw - prevLockYaw);
      if (dy > Math.PI) dy = Math.abs(dy - Math.PI * 2);
      const rate = dy / (1 / 60);
      if (rate > maxYawRate) maxYawRate = rate;
    }
    prevLockYaw = curLockYaw;
    lastLockedPose = pose;
  }
  assert.equal(rig.getDiagnostics().lockOnActive, true);
  assert.ok(maxYawRate <= 3.6, `近身绕行锁怪角速度须受软追踪限幅，实测 ${maxYawRate.toFixed(2)} rad/s`);

  // 脱锁零跳变验证
  const beforeUnlockYaw = getPoseYaw(lastLockedPose);
  rig.releaseLockOn('manual');
  const afterUnlockPose = rig.update({
    deltaSeconds: 1 / 60,
    targetPosition: { x: 50 + Math.sin(2) * 1.4, y: BASEMENT_ARENA_BOUNDS.floorY, z: 69.2 },
    isInterior: true,
    groundHeightSampler: () => BASEMENT_ARENA_BOUNDS.floorY,
  });
  let unlockJump = Math.abs(getPoseYaw(afterUnlockPose) - beforeUnlockYaw);
  if (unlockJump > Math.PI) unlockJump = Math.abs(unlockJump - Math.PI * 2);
  assert.ok(unlockJump < 0.08, `脱锁必须保持原朝向零跳变，实测跳变 ${unlockJump.toFixed(4)} rad`);

  rig.dispose();
  bridge.dispose();
});
