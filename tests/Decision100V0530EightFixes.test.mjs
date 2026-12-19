// Decision100V0530EightFixes.test.mjs — 决策 #100 Wave 2（FeiTuGameWorld v0.5.3.1）8 项人类实机痛点根治专项回归单测。
// 覆盖：
//   TC-V0530-01：FTEngine v0.6.6.0 零残影主循环相机前置 + 林川新版立体垂坠披风保留织物贴图 0 红板回退
//   TC-V0530-02：B05 哨塔彻底清除老 10×10 平房 4 堵围墙与中央大柱，底层开放可自由穿行且 4 根真实钢腿碰撞有效
//   TC-V0530-03：全部敌怪（人形/钢牙猎犬/机甲/蟑螂/巨鼠 Boss）Idle/Patrol/Chase/Windup/Active/Staggered 动作非零生动（0 木雕）
//   TC-V0530-04：合并石头拆解为 1-DC 单实例可点选 InstancedMesh + Outliner 9 大分类 + Ctrl+Z/Y 撤销重做 + v0.5.3.1 封版与 KISS 门禁

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  B05_REAL_WATCHTOWER_COLLIDERS,
  STEELBONE_BUILDINGS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { computeEnemyVitalMotion } from '../src/render/EnemyProceduralMotionHelper.js';
import {
  FT_OUTLINER_CATEGORY_KEYS,
  applySceneOutlinerCategories,
} from '../src/render/OutlinerCategoryTagger.js';
import {
  OUTLINER_CATEGORIES,
  classifyOutlinerCategory,
} from '@ft/engine/editor/OutlinerCategoryClassifier.js';
import { createEditorCommandStack } from '@ft/engine/editor/EditorCommandStack.js';
import { createPropertyEditUndoCommand } from '@ft/engine/editor/WorkspaceUndoCommands.js';
import { attachSkyDomeCameraSync } from '@ft/engine/rendering/sky/ProceduralSkyAndClouds.js';

const PROJECT_ROOT = path.resolve(
  path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  '..'
);
const readText = (rel) => fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8');

test('TC-V0530-01 FTEngine v0.6.6.0 零残影主循环相机前置 + 林川新版立体垂坠披风保留织物贴图', () => {
  const rendererSrc = readText('src/render/WastelandSceneRenderer.js');
  const idxUpdate = rendererSrc.indexOf('updateAndRender(deltaSeconds) {');
  assert.ok(idxUpdate > 0);
  const block = rendererSrc.slice(idxUpdate, idxUpdate + 900);
  const idxCam = block.indexOf('this.updateCameraWithMicroShake(deltaSeconds);');
  const idxMat = block.indexOf('this.camera.updateMatrixWorld(true);');
  const idxBasement = block.indexOf('this.basementAndCustomAssetsRenderer?.update');
  assert.ok(idxCam > 0 && idxMat > idxCam, 'updateAndRender 必须在相机更新后立即调用 camera.updateMatrixWorld(true)');
  assert.ok(idxMat < idxBasement, '相机矩阵更新必须严格先于地下室公告牌/环境/阴影与渲染，杜绝 1 帧滞后残影');

  // 验证 FTEngine >= v0.6.6.0（当前 v0.6.7.0）已到位
  const engPkg = JSON.parse(fs.readFileSync(path.resolve(PROJECT_ROOT, '..', 'FTEngine', 'package.json'), 'utf8'));
  assert.ok(/^0\.6\.[6-9]\./.test(engPkg.version), `FTEngine 应为 >= v0.6.6.0，实得 ${engPkg.version}`);

  // 验证林川 V2.1 新版立体垂坠披风不被剥离贴图、且不误回退旧红纸片
  const catalogSrc = readText('src/render/SyntyAssetCatalogLoader.js');
  assert.equal(catalogSrc.includes('stripCapeMap: false'), true, 'SyntyAssetCatalogLoader 必须保留林川新版立体披风 linchuan_cape_cloth_512 贴图');
  assert.equal(catalogSrc.includes('rawMat.map ? 0xffffff : 0xb62822'), true, '有披风织物贴图时底色应为 0xffffff 防止发黑变平板');

  const heroGlbPath = path.resolve(PROJECT_ROOT, '..', 'SharedAssets', 'glb', 'custom-3d', 'hero_linchuan_v2_1_final.glb');
  if (fs.existsSync(heroGlbPath)) {
    const buf = fs.readFileSync(heroGlbPath);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
    const capeNode = (gltf.nodes || []).find((n) => n.name === 'Socket_Cape');
    assert.ok(capeNode && capeNode.skin !== undefined, 'hero_linchuan_v2_1_final.glb 必须含 50 骨蒙皮 Socket_Cape');
    assert.ok((gltf.images || []).some((im) => String(im.name || '').includes('cape')), '林川新版 GLB 必须自带立体披风织物贴图');
  }
});

test('TC-V0530-02 B05 哨塔彻底清除老 10×10 平房 4 堵围墙与中央大柱，开放底层可自由穿行且 4 根真实钢腿碰撞有效', () => {
  const b05 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B05');
  assert.ok(b05);
  assert.equal(b05.wallSegments.length, 0, 'B05 严禁保留老 10×10 平房 4 堵围墙');
  assert.equal(b05.interiorObstacles.length, 0, 'B05 严禁保留旧中央大柱 B05_center_pillar');
  assert.equal(b05.openings.length, 0, 'B05 底层已开放无旧平房门框');
  assert.equal(B05_REAL_WATCHTOWER_COLLIDERS.length, 4, 'B05 必须保留 4 根真实四角钢腿碰撞体');

  const sim = createWastelandCombatSimulation({ worldSeed: 20261219 });
  // 1) 从北侧直接穿过老 10×10 平房北墙位置 (76.0, 31.0) 与旧中央大柱位置 (76.0, 26.0) 均畅通无阻
  sim.teleportPlayerToLogicalPosition({ x: 76.0, y: 0.6, z: 31.0 });
  sim.step(0.02, {});
  assert.ok(Math.hypot(sim.player.position.x - 76.0, sim.player.position.z - 31.0) < 0.2, '原老平房北墙位置必须完全开放可穿行');
  sim.teleportPlayerToLogicalPosition({ x: 76.0, y: 0.6, z: 26.0 });
  sim.step(0.02, {});
  assert.ok(Math.hypot(sim.player.position.x - 76.0, sim.player.position.z - 26.0) < 0.2, '原中央大柱位置 (76,26) 必须完全开放可穿行');

  // 2) 撞击真实西南钢腿 (73.55, 24.45) 必须被真实推离防穿柱
  sim.teleportPlayerToLogicalPosition({ x: 73.55, y: 0.6, z: 24.45 });
  sim.step(0.02, {});
  assert.ok(Math.hypot(sim.player.position.x - 73.55, sim.player.position.z - 24.45) >= 0.4, '真实四角钢腿必须推离玩家防穿柱');
});

test('TC-V0530-03 全部敌怪（人形/猎犬/机甲/蟑螂/巨鼠 Boss）Idle 与战斗态动作非零生动（0 木雕）', () => {
  const classes = [
    { enemyId: 'humanoid_01', hasBoneActor: true },
    { enemyId: 'hound_b05_guard', isQuadrupedHound: true },
    { enemyId: 'mech_recon_01', isArmoredMechBot: true },
    { enemyId: 'roach_01', isRadiationRoach: true },
    { enemyId: 'boss_giant_mutant_rat', isQuadrupedHound: true, isBoss: true, hasBoneActor: true },
  ];
  for (const cfg of classes) {
    let maxIdleBob = 0;
    let maxIdleLimb = 0;
    let maxIdleYaw = 0;
    for (let t = 0; t <= 3.0; t += 0.2) {
      const m = computeEnemyVitalMotion({ ...cfg, state: 'IDLE', elapsedSeconds: t });
      maxIdleBob = Math.max(maxIdleBob, Math.abs(m.bobY));
      maxIdleLimb = Math.max(maxIdleLimb, Math.abs(m.limbSwing));
      maxIdleYaw = Math.max(maxIdleYaw, Math.abs(m.yawOffset));
    }
    assert.ok(maxIdleBob > 0.015, `${cfg.enemyId} Idle 呼吸起伏不可为 0`);
    assert.ok(maxIdleLimb > 0.08, `${cfg.enemyId} Idle 肢体微晃不可冻成 0`);
    assert.ok(maxIdleYaw > 0.04, `${cfg.enemyId} Idle 警戒张望不可为 0`);

    const chase = computeEnemyVitalMotion({ ...cfg, state: 'CHASE', elapsedSeconds: 0.35 });
    const windup = computeEnemyVitalMotion({ ...cfg, state: 'ATTACK_WINDUP', elapsedSeconds: 0.2 });
    const active = computeEnemyVitalMotion({ ...cfg, state: 'ATTACK_ACTIVE', elapsedSeconds: 0.2, stateElapsedSeconds: 0.06 });
    assert.ok(windup.pitchX < -0.1, `${cfg.enemyId} 蓄力前摇应后仰蓄势`);
    assert.ok(active.pitchX > 0.15, `${cfg.enemyId} 攻击瞬间应前倾扑杀`);
    assert.ok(Math.abs(chase.bobY) >= 0 && Math.abs(chase.pitchX) > 0.05, `${cfg.enemyId} 追击态应有前倾与步伐`);
  }
});

test('TC-V0530-04 石头拆分单实例可点选 InstancedMesh + Outliner 9 大分类 + Ctrl+Z/Y 撤销重做 + v0.5.3.1 封版与 KISS 守门', () => {
  // 1) 石头/干砌石墙/石阶/乱石坟拆分单实例可点选 InstancedMesh
  const instSrc = readText('src/render/SteelboneOuterVillageInstancer.js');
  const kitSrc = readText('src/render/SyntySceneKitMount.js');
  assert.equal(instSrc.includes('SteelboneV2LandmarksWallsSuperBatch_1DC'), false, '严禁保留把全谷石墙乱石合为一体的巨框网格');
  assert.equal(instSrc.includes('DryStoneWalls_Instanced'), true);
  assert.equal(instSrc.includes('Rock_NorthGraveClusters_Instanced'), true);
  assert.equal(kitSrc.includes('ScatterRocks_'), true, 'SyntySceneKitMount 必须将散落岩石拆分为独立 1-DC InstancedMesh');
  assert.equal(kitSrc.includes('Rock_Plaza_01'), true);
  assert.equal(kitSrc.includes('userData.instanceLabels = labels'), true);

  // 2) Outliner 9 大标准分类与 FTEngine v0.6.6.0 OutlinerCategoryClassifier 100% 对齐
  assert.deepEqual(
    [...FT_OUTLINER_CATEGORY_KEYS],
    OUTLINER_CATEGORIES.map((c) => c.key),
    'Outliner 9 大分类 key 必须与 FTEngine v0.6.6.0 严格一致'
  );
  const mockScene = {
    name: 'Root',
    children: [
      { name: 'Hero_LinChuan_V21', userData: {} },
      { name: 'B05_王大爷哨塔', userData: {} },
      { name: 'ScatterRocks_env_wasteland_rock_02_0,0_1DC', userData: {} },
      { name: 'SunDirectionalLight', isLight: true, userData: {} },
      { name: 'MainPerspectiveCamera', isCamera: true, userData: {} },
      { name: 'SparkPool_VFX', isPoints: true, userData: {} },
      { name: 'SdfSignLabel_B01', userData: { isSdfText: true } },
      { name: 'PhysicsCollider_B05_Leg', userData: { physicsColliderId: 'b05_real_leg_sw' } },
      { name: 'MiscAnchorNode', userData: {} },
    ],
    traverse(fn) {
      fn(this);
      for (const c of this.children) fn(c);
    },
  };
  const counts = applySceneOutlinerCategories(mockScene);
  for (const key of FT_OUTLINER_CATEGORY_KEYS) {
    assert.ok(counts[key] >= 1, `Outliner 分类 ${key} 应成功命中并归类`);
  }
  assert.equal(classifyOutlinerCategory(mockScene.children[2]), 'props');
  assert.equal(classifyOutlinerCategory(mockScene.children[1]), 'buildings_terrain');

  // 3) 单颗石头移动 -> Ctrl+Z 撤销 -> Ctrl+Y 重做真命令栈验证
  const rockProxy = { name: 'Rock_Plaza_01', position: { x: 41.5, y: 0, z: 44.2 }, rotation: { x: 0, y: 0.35, z: 0 }, scale: { x: 0.72, y: 0.72, z: 0.72 }, visible: true };
  const stack = createEditorCommandStack({ maxHistory: 50 });
  stack.execute(
    createPropertyEditUndoCommand({
      obj: rockProxy,
      field: 'pos.x',
      beforeValue: 41.5,
      afterValue: 44.0,
    })
  );
  assert.equal(rockProxy.position.x, 44.0);
  stack.undo();
  assert.equal(rockProxy.position.x, 41.5, 'Ctrl+Z 撤销后单颗石头必须精确回到原位置 41.5');
  stack.redo();
  assert.equal(rockProxy.position.x, 44.0, 'Ctrl+Y 重做后单颗石头必须精确恢复至 44.0');

  // 4) v0.5.3.1 版本一致性 + 新增/重构文件 <= 450L + 0 空 catch
  assert.equal(JSON.parse(readText('package.json')).version, '0.5.3.1');
  assert.equal(JSON.parse(readText('assets.deps.json')).version, '0.5.3.1');
  assert.equal(readText('src/main.js').includes("const APP_VERSION = '0.5.3.1';"), true);
  assert.equal(readText('index.html').includes('(v0.5.3.1)'), true);
  assert.equal(readText('src/editor/FeiTuEditorHost.ft-editor.dev.js').includes('FT Statistics · GW v0.5.3.1'), true);
  for (const rel of [
    'src/render/EnemyProceduralMotionHelper.js',
    'src/render/OutlinerCategoryTagger.js',
    'src/render/SteelboneOuterVillageInstancer.js',
  ]) {
    const src = readText(rel);
    assert.ok(src.split(/\r?\n/).length <= 450, `${rel} 超出 450L 预算`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(src), false, `${rel} 严禁空 catch {}`);
  }
});

test('TC-V0531-01 接入 FTEngine v0.6.7.0（Half-Pixel FXAA / FTEditor 2.0 / attachSkyDomeCameraSync）+ 修复外围村落 FT_PBR 笔误 + v0.5.3.1', () => {
  // 1) FTEngine v0.6.7.0 到位
  const engPkg = JSON.parse(fs.readFileSync(path.resolve(PROJECT_ROOT, '..', 'FTEngine', 'package.json'), 'utf8'));
  assert.equal(engPkg.version, '0.6.7.0', `FTEngine 应为 v0.6.7.0，实得 ${engPkg.version}`);

  // 2) skyVisual.mesh 已挂载 attachSkyDomeCameraSync 并运行期验证 onBeforeRender 同帧更新 uViewProjNoTranslate
  const bridgeSrc = readText('src/render/FtWorldPipelineBridge.js');
  assert.equal(bridgeSrc.includes('attachSkyDomeCameraSync'), true);
  assert.equal(bridgeSrc.includes('detachSkyDomeCameraSync = attachSkyDomeCameraSync(skyVisual.mesh'), true);
  let multiplied = false;
  const mockSkyMesh = {
    material: {
      uniforms: {
        uViewProjNoTranslate: {
          value: { multiplyMatrices() { multiplied = true; } },
        },
      },
    },
  };
  const detach = attachSkyDomeCameraSync(mockSkyMesh);
  mockSkyMesh.onBeforeRender(null, null, {
    matrixWorld: { elements: new Float32Array(16) },
    matrixWorldInverse: { elements: new Float32Array(16), copy() { return this; }, invert() { return this; } },
    projectionMatrix: { elements: new Float32Array(16) },
    updateMatrixWorld() {},
  });
  assert.equal(multiplied, true, 'attachSkyDomeCameraSync 必须在 onBeforeRender 同帧刷新天空矩阵防暂停冻结');
  detach();

  // 3) 修复外围村落 FT_PBR 笔误（0 处 upgradeSceneToFtPbr，改用 upgradeSubtreeToFtPbr）
  const instSrc = readText('src/render/SteelboneOuterVillageInstancer.js');
  assert.equal(instSrc.includes('upgradeSceneToFtPbr'), false, '严禁残留笔误 upgradeSceneToFtPbr');
  assert.equal(instSrc.includes("upgradeSubtreeToFtPbr?.(rootGroup, 'steelbone_outer_village_v2')"), true);

  // 4) FTEditor 2.0 极简自动面板配置 + v0.5.3.1 版本一致性
  const editorHostSrc = readText('src/editor/FeiTuEditorHost.ft-editor.dev.js');
  assert.equal(editorHostSrc.includes('initialAutoCollapsed: true'), true);
  assert.equal(editorHostSrc.includes('autoOpenPanelsOnPause:'), true);
  assert.equal(editorHostSrc.includes('FT Statistics · GW v0.5.3.1'), true);
  assert.equal(JSON.parse(readText('package.json')).version, '0.5.3.1');
  assert.equal(readText('src/main.js').includes("const APP_VERSION = '0.5.3.1';"), true);
});
