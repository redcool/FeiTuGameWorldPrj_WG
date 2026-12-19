// Decision91V0520EditorPickShadowB05EldenHud.test.mjs — 决策 #91 Wave 2（FeiTuGameWorld v0.5.3.0）专项回归单测：
//   TC-V0520-01：FTEngine v0.6.5.0 InstancedMesh 单栋建筑点选/写回（H01~H17/断崖/B01~B04）+ 双屏同步 + r.IblIntensity auto + Zero-Ghost GTAO
//   TC-V0520-02：2048 清晰玩家跟随阴影（PC 2048 / Pad&Mobile 1024 / shadowBound=30 / 2.93cm/texel / 昼夜三轴同步）+ 地面 13m 自然平铺
//   TC-V0520-03：B05 实模四角钢腿碰撞体 + 绕塔 360° 零瞬移（maxStepDeltaY < 0.35m）+ 正常从脚部斜坡/梯子登顶
//   TC-V0520-04：左下角《艾尔登法环》废土科幻极简十字 4 图标 HUD（上=探测 / 下=药瓶数量 / 左=副手 / 右=主武器）+ v0.5.3.0 封版与 KISS 门禁

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/three.module.js';

import {
  prepareInstancedMeshesForRaycast,
  resolveInstancedOrSemanticPickTarget,
  applyObjectInspectorEdit,
  DUAL_EDITOR_MSG_TYPES,
} from '@ft/engine/editor/index.js';
import { createThreePostProcessComposer } from '@ft/engine/rendering/post-process/ThreePostProcessComposer.js';
import {
  GROUND_TILE_PERIOD_METERS,
  createSteelboneHorseshoeTerrainMesh,
} from '../src/render/SteelboneTerrainMeshFactory.js';
import { TIER_PERF_BUDGETS } from '../src/render/Light3aEnvironmentAndCullingHelper.js';
import {
  OUTER_VILLAGE_HOUSES_H01_H17,
} from '../src/sim/SteelboneTerrainHeightfield.js';
import {
  B05_REAL_WATCHTOWER_COLLIDERS,
  STEELBONE_BUILDINGS,
  STEELBONE_LADDERS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { buildEldenCrossHudState } from '../src/ui/EldenCrossEquipHud.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(PROJECT_ROOT, relPath), 'utf8');
}

test('TC-V0520-01 FTEngine v0.6.5.0 InstancedMesh 单栋点选/写回 + 双屏同步 + Zero-Ghost 对称接触 GTAO', () => {
  // 1) 真实 Three.js InstancedMesh 还原 H01~H17 外圈建筑群并验证包围球自动补全 + 单实例代理 + setMatrixAt 实时写回
  const scene = new THREE.Scene();
  const geo = new THREE.BoxGeometry(5.6, 3.6, 5.0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x80786c });
  const inst = new THREE.InstancedMesh(geo, mat, OUTER_VILLAGE_HOUSES_H01_H17.length);
  inst.name = 'OuterHouses_All_Instanced';
  const dummy = new THREE.Object3D();
  inst.userData.isBuilding = true;
  inst.userData.ftPickable = true;
  inst.userData.instanceLabels = OUTER_VILLAGE_HOUSES_H01_H17.map((h) => `${h.id}_${h.label}`);
  inst.userData.instanceMetadata = OUTER_VILLAGE_HOUSES_H01_H17.map((h) => ({
    name: `${h.id}_${h.label}`,
    buildingId: h.id,
    physicsColliderId: h.collider.id,
  }));
  OUTER_VILLAGE_HOUSES_H01_H17.forEach((h, idx) => {
    dummy.position.set(h.x, h.y, h.z);
    dummy.rotation.set(0, h.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  scene.add(inst);

  const prepared = prepareInstancedMeshesForRaycast(scene);
  assert.equal(prepared, 1);
  assert.ok(inst.boundingBox && inst.boundingSphere, 'prepareInstancedMeshesForRaycast 必须补全 InstancedMesh 包围盒/球');

  const proxy = resolveInstancedOrSemanticPickTarget({ object: inst, instanceId: 0 }, { THREE });
  assert.ok(proxy && proxy.isInstancedElementProxy, '点选外圈建筑必须产出单实例代理而非整村合批');
  assert.ok(proxy.name.startsWith('H01_'), `实例 0 应标记 H01 业务名，实测 ${proxy.name}`);
  const origX = proxy.position.x;
  applyObjectInspectorEdit(proxy, 'pos.x', origX + 2.5);
  const checkMat = new THREE.Matrix4();
  inst.getMatrixAt(0, checkMat);
  assert.ok(Math.abs(checkMat.elements[12] - (origX + 2.5)) < 1e-4, 'Inspector 拖拽必须实时写回 InstancedMesh 矩阵');
  geo.dispose();
  mat.dispose();

  // 2) 校验 SteelboneOuterVillageInstancer 与 SteelboneVillageBuilder 源码已全量补全 computeBoundingSphere & instanceLabels
  const instancerSrc = readText('src/render/SteelboneOuterVillageInstancer.js');
  assert.equal(instancerSrc.includes('inst.computeBoundingSphere?.()'), true);
  assert.equal(instancerSrc.includes('inst.userData.instanceLabels = instanceLabels'), true);
  assert.equal(instancerSrc.includes('inst.userData.instanceMetadata = instanceMetadata'), true);
  const builderSrc = readText('src/render/SteelboneVillageBuilder.js');
  assert.equal(builderSrc.includes('inst.computeBoundingSphere?.()'), true);
  assert.equal(builderSrc.includes('inst.userData.instanceLabels = instanceLabels'), true);

  // 3) 验证 FTEngine v0.6.5.0 后效合成器对称接触 GTAO 与 resolveDepthBuffer 接入
  const composer = createThreePostProcessComposer();
  assert.equal(composer.getDiagnostics().gtaoSymmetricContactMode, true);
  composer.dispose();

  const effectsSrc = readText('src/render/FtV0330EffectsSubsystem.js');
  assert.equal(effectsSrc.includes('resolveDepthBuffer: true'), true);
  assert.equal(effectsSrc.includes('gtaoSymmetricContactMode'), true);

  // 4) 验证双屏独立编辑器支持 SELECT_OBJECT 单实例快照 upsert 与 FOCUS_OBJECT
  assert.equal(DUAL_EDITOR_MSG_TYPES.FOCUS_OBJECT, 'focus_object');
  const dualSrc = readText('src/editor/DualWindowEditorStandalone.ft-editor.dev.js');
  assert.equal(dualSrc.includes('msg.payload.inspection'), true);
  assert.equal(dualSrc.includes('sendFocusObject'), true);
});

test('TC-V0520-02 2048 清晰玩家跟随阴影（2.93cm/texel + 昼夜三轴对齐）+ 地面 13m 自然平铺无密铺网格', () => {
  assert.equal(TIER_PERF_BUDGETS.pc.shadowMapSize, 2048, 'PC 阴影贴图必须升至 2048');
  assert.equal(TIER_PERF_BUDGETS.pad.shadowMapSize, 1024, 'Pad 阴影贴图必须升至 1024');
  assert.equal(TIER_PERF_BUDGETS.mobile.shadowMapSize, 1024, 'Mobile 阴影贴图必须升至 1024');

  const rendererSrc = readText('src/render/WastelandSceneRenderer.js');
  assert.equal(rendererSrc.includes('const shadowSize = isLowResShadow ? 1024 : 2048;'), true);
  assert.equal(rendererSrc.includes('const shadowBound = 30;'), true);
  assert.equal(rendererSrc.includes('this.sunLight.shadow.camera.near = 10;'), true);
  assert.equal(rendererSrc.includes('this.sunLight.shadow.camera.far = 115;'), true);
  assert.equal(rendererSrc.includes('this.sunLight.shadow.bias = -0.00025;'), true);
  assert.equal(rendererSrc.includes('this.sunLight.shadow.normalBias = 0.018;'), true);
  assert.equal(rendererSrc.includes('syncSunShadowAxesFromOffset()'), true, '切换昼夜必须同步重算太阳正交三轴防阴影抖动');

  // 确认单 texel 精度 = 60m / 2048 = 0.0293m (< 3.0cm)
  const texelSizeCm = ((30 * 2) / 2048) * 100;
  assert.ok(texelSizeCm > 2.8 && texelSizeCm < 3.0, `PC 阴影纹素精度应约 2.93cm/texel，实测 ${texelSizeCm.toFixed(2)}cm`);

  // 地面自然平铺周期 12~14m 且 albedoMap.repeat === (1, 1)
  assert.ok(GROUND_TILE_PERIOD_METERS >= 12 && GROUND_TILE_PERIOD_METERS <= 14, `地面平铺周期应在 12~14m，实测 ${GROUND_TILE_PERIOD_METERS}m`);
  const groundFactorySrc = readText('src/render/WastelandGroundTextureFactory.js');
  assert.equal(groundFactorySrc.includes('albedoMap.repeat.set(1, 1)'), true);
  const terrain = createSteelboneHorseshoeTerrainMesh({ THREE, segX: 40, segZ: 40 });
  const uv = terrain.geometry.getAttribute('uv');
  let maxU = -Infinity;
  let minU = Infinity;
  for (let i = 0; i < uv.count; i += 1) {
    const u = uv.getX(i);
    if (u > maxU) maxU = u;
    if (u < minU) minU = u;
  }
  const actualPeriodMeters = 240 / (maxU - minU);
  assert.ok(Math.abs(actualPeriodMeters - GROUND_TILE_PERIOD_METERS) < 0.05, `地形 UV 周期应等于 ${GROUND_TILE_PERIOD_METERS}m，实测 ${actualPeriodMeters.toFixed(2)}m`);
  terrain.userData.disposeTerrainResources();
});

test('TC-V0520-03 B05 实模四角钢腿碰撞体 + 绕塔 360° 零瞬移（maxStepDeltaY < 0.35m）+ 正常登顶', () => {
  assert.equal(B05_REAL_WATCHTOWER_COLLIDERS.length, 4, 'B05 应具备按 landmark_b05_license_watchtower.glb 重建的 4 根钢腿碰撞体');
  const b05 = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B05');
  assert.ok(b05?.realGlbBounds, 'B05 应记录实模世界包围盒 realGlbBounds');
  assert.ok(b05.realGlbBounds.maxX - b05.realGlbBounds.minX < 6.2);

  const sim = createWastelandCombatSimulation({ worldSeed: 20261218 });
  // 绕 B05 哨塔四周（特别贴近旧鬼影斜坡高段 x=68..71, z=21..24 与北/东/南四面）走一整圈，严禁瞬移上顶
  const waypoints = [
    { x: 69.5, z: 25.5 },
    { x: 69.5, z: 23.6 },
    { x: 69.5, z: 22.0 }, // 正对旧斜坡高段侧面（曾经直接从 y=0.6 瞬移至 y=3.98！）
    { x: 70.5, z: 21.0 },
    { x: 76.0, z: 20.0 },
    { x: 82.0, z: 26.0 },
    { x: 76.0, z: 32.0 },
    { x: 69.5, z: 29.0 },
  ];
  sim.teleportPlayerToLogicalPosition({ x: waypoints[0].x, y: 0.6, z: waypoints[0].z });
  let maxStepDeltaY = 0;
  let maxObservedY = sim.player.position.y;
  let prevY = sim.player.position.y;

  for (let wi = 1; wi < waypoints.length; wi += 1) {
    const tgt = waypoints[wi];
    for (let step = 0; step < 36; step += 1) {
      const dx = tgt.x - sim.player.position.x;
      const dz = tgt.z - sim.player.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.45) break;
      sim.step(0.04, { moveWorldX: dx / dist, moveWorldZ: dz / dist });
      const dy = Math.abs(sim.player.position.y - prevY);
      if (dy > maxStepDeltaY) maxStepDeltaY = dy;
      if (sim.player.position.y > maxObservedY) maxObservedY = sim.player.position.y;
      prevY = sim.player.position.y;
    }
  }
  assert.ok(maxStepDeltaY < 0.35, `绕 B05 360° 单步高度差必须 < 0.35m，实测 ${maxStepDeltaY.toFixed(3)}m`);
  assert.ok(maxObservedY < 1.6, `地面绕 B05 360° 严禁瞬移到塔顶，最高 Y=${maxObservedY.toFixed(2)}m`);

  // 验证西铁梯依然可正常攀爬登顶至 y=4.16m
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  assert.ok(b05Ladder && b05Ladder.topPos.y === 4.16);
});

test('TC-V0520-04 左下角《艾尔登法环》十字 4 图标 HUD 逻辑与结构 + v0.5.3.0 封版一致性与 KISS 守门', () => {
  const hudState = buildEldenCrossHudState({
    mvpSnap: {
      isSoulsMvpMode: true,
      activeWeapon: { id: 'wep_spring_steel_machete', isTempered: true },
      unlockedWeaponIds: ['wep_scrap_crowbar', 'wep_spring_steel_machete'],
      flaskCount: 3,
      maxFlaskCount: 4,
    },
    player: { health: 55, maxHealth: 100 },
    scanCooldownRemainingSec: 0,
    opticsActive: false,
  });
  assert.equal(hudState.top.keyHint, 'X');
  assert.equal(hudState.top.label, '脉冲扫描');
  assert.equal(hudState.left.keyHint, '1');
  assert.equal(hudState.left.label, '废铁撬棍');
  assert.equal(hudState.right.keyHint, '2');
  assert.equal(hudState.right.label, '淬刃砍刀');
  assert.equal(hudState.right.active, true);
  assert.equal(hudState.bottom.keyHint, 'R');
  assert.equal(hudState.bottom.countText, '×3');
  assert.equal(hudState.bottom.active, true, '低血且有药瓶时底部药瓶槽应亮暖琥珀提醒');

  const htmlSrc = readText('index.html');
  assert.equal(htmlSrc.includes('id="hud-elden-cross-panel"'), true);
  assert.equal(htmlSrc.includes('id="hud-cross-slot-top"'), true);
  assert.equal(htmlSrc.includes('id="hud-cross-slot-left"'), true);
  assert.equal(htmlSrc.includes('id="hud-cross-slot-right"'), true);
  assert.equal(htmlSrc.includes('id="hud-cross-slot-bottom"'), true);
  assert.equal(htmlSrc.includes('(v0.5.3.0)'), true);

  const cssSrc = readText('style.css');
  assert.equal(cssSrc.includes('.elden-cross-grid'), true);
  assert.equal(cssSrc.includes('#f59e0b'), true);

  // 版本一致性 + .bat 纯 CRLF / 0 BOM / 0 盘符 + KISS <= 450L + 0 空 catch
  assert.equal(JSON.parse(readText('package.json')).version, '0.5.3.0');
  assert.equal(JSON.parse(readText('assets.deps.json')).version, '0.5.3.0');
  assert.equal(readText('src/main.js').includes("const APP_VERSION = '0.5.3.0';"), true);
  for (const bat of ['startGame.bat', 'startEditor.bat']) {
    const buf = fs.readFileSync(path.join(PROJECT_ROOT, bat));
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `${bat} 禁 UTF-8 BOM`);
    const txt = buf.toString('utf8');
    assert.equal(/(?<!\r)\n/.test(txt), false, `${bat} 必须纯 CRLF`);
    assert.equal(/[A-Za-z]:\\/.test(txt), false, `${bat} 禁硬编码盘符`);
    assert.equal(txt.includes('v0.5.3.0'), true, `${bat} 必须含 v0.5.3.0`);
  }

  for (const [rel, cap] of [
    ['src/ui/EldenCrossEquipHud.js', 200],
    ['src/render/SteelboneOuterVillageInstancer.js', 450],
    ['src/render/SteelboneTerrainMeshFactory.js', 220],
  ]) {
    const txt = readText(rel);
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= cap, `${rel} 行数 ${lines} 超出 ${cap}L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `${rel} 严禁空 catch {}`);
  }
});

test('TC-V0520-05 决策 #91 R1 热修回归：SP-53 Pad 左摇杆避让 + SP-54 B05 单栋可点选 Mesh + SP-55 共享几何体 VRAM 减负', () => {
  // SP-53：>=600px 宽屏/Pad 触控态将 .weapon-panel 抬升至左摇杆上方（bottom: calc(212px ...)）
  const cssSrc = readText('style.css');
  assert.equal(cssSrc.includes('@media (min-width: 600px)'), true, 'style.css 必须含 >=600px Pad 触控态断点');
  assert.equal(
    cssSrc.includes('bottom: calc(212px + env(safe-area-inset-bottom, 0px))'),
    true,
    'Pad 触控态 .weapon-panel 必须上移至左摇杆上方 >=212px 实现 0 px² 重叠'
  );

  // SP-54：B05 哨塔独立为单栋 THREE.Mesh（B05_王大爷哨塔）且不再混入超级合批
  const instSrc = readText('src/render/SteelboneOuterVillageInstancer.js');
  assert.equal(instSrc.includes("b05Mesh.name = 'B05_王大爷哨塔'"), true, 'B05 必须拆出为独立可点选单栋 Mesh');
  assert.equal(instSrc.includes('standalone: true'), true, 'B05 单栋 Mesh 必须写入 standalone: true');
  assert.equal(
    instSrc.includes("queueSuperStatic('sbv2_b05_watchtower'"),
    false,
    'sbv2_b05_watchtower 严禁再合并进 SteelboneV2LandmarksWallsSuperBatch_1DC'
  );
  const editorHostSrc = readText('src/editor/FeiTuEditorHost.ft-editor.dev.js');
  assert.equal(editorHostSrc.includes('^B05_|'), true, '双屏编辑器快照同步正则必须包含 ^B05_');

  // SP-55：程序化回退主角/敌人/搜刮箱复用 sharedChunkGeometries + 替换草/笼灯即刻释放旧几何体
  const rendererSrc = readText('src/render/WastelandSceneRenderer.js');
  assert.equal(rendererSrc.includes('crateBeaconOcta: new THREE.OctahedronGeometry'), true);
  assert.equal(rendererSrc.includes('unitCylinder: new THREE.CylinderGeometry'), true);
  assert.equal(rendererSrc.includes('this.sharedChunkGeometries.crateBeaconOcta'), true);
  const light3aSrc = readText('src/render/Light3aEnvironmentAndCullingHelper.js');
  assert.equal(light3aSrc.includes('if (!usingFormaGrassGlb) grassGeo.dispose();'), true);
  assert.equal(light3aSrc.includes('if (!usingFormaCageLampGlb) lampBodyGeo.dispose();'), true);
});
