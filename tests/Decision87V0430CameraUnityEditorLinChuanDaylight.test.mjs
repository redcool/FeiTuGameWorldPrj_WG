// Decision87V0430CameraUnityEditorLinChuanDaylight.test.mjs — 决策 #87 Wave 2（FeiTuGameWorld v0.5.0.0）五大根治回归单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DAYLIGHT_DEFAULT } from '@ft/engine/rendering/sky/DaylightLightingPreset.js';
import { CAMERA_INPUT_DEFAULTS } from '@ft/engine/world/camera/CameraInputFeelComponent.js';
import { createSoulsCameraRig } from '@ft/engine/world/camera/SoulsCameraRig.js';
import { createFtWorldPipelineBridge } from '../src/render/FtWorldPipelineBridge.js';
import { isNonSelectableEnvironmentNode, resolveSemanticPickTarget } from '@ft/engine/editor/ViewportPickFilterAndColliderRay.js';
import { CANONICAL_CHARACTER_SLOTS } from '../src/config/assetSlotManifest.js';
import {
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_LADDERS,
  STEELBONE_LIVING_PROPS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { SOULS_MVP_EAST_GATE_POS, SOULS_MVP_SHORTCUT_DOOR_POS } from '../src/sim/SteelboneSoulsMvpDirector.js';
import { CHUNK_SCENE_KIT_PLACEMENTS } from '../src/render/SyntySceneKitMount.js';
import { REGION_TITLES_BY_CHUNK } from '../src/data/WastelandDataRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), 'utf8');
}

test('TC-V0430-01 FTEngine v0.6.3.0 相机 3 项硬修：线性缩放、0.0068 高旋速与 B01 室内上下俯仰 0° 不突变旋转', () => {
  assert.equal(CAMERA_INPUT_DEFAULTS.mouseSensitivityRadPerPx, 0.0068);
  assert.equal(CAMERA_INPUT_DEFAULTS.wheelZoomStepMeters, 0.65);

  const guardSrc = readText('src/core/PointerLockAndRmbGuard.js');
  assert.equal(guardSrc.includes('0.0068'), true, 'PointerLock 旋速须对齐 0.0068 rad/px');
  assert.equal(guardSrc.includes('0.65'), true, '滚轮缩放须走纯线性 0.65m/格');

  // 使用真实钢骨村 FtWorldPipelineBridge B01 物理碰撞体（含屋顶与四墙），大幅上下扫动俯仰角 120 帧，断言方位角 yaw 严格 0° 突变
  const bridge = createFtWorldPipelineBridge({ attachProfilerToWindow: false });
  const rig = createSoulsCameraRig({
    physicsWorld: bridge.pipeline.physics.world,
    initialYawRad: 0.42,
    initialPitchRad: 0.2,
    distance: 4.2,
  });
  const target = { x: 50, y: 0, z: 65 };
  rig.setOrbitAngles(0.42, 0.2, true);
  rig.update({ deltaSeconds: 0.016, targetPosition: target, isInterior: true, ceilingHeightMeters: 3.62, instant: true });

  const readArmYaw = () => {
    const p = rig.getPoseSnapshot();
    const dx = p.position.x - target.x;
    const dz = p.position.z - target.z;
    return Math.hypot(dx, dz) > 0.15 ? Math.atan2(dx, dz) : null;
  };
  const baseYaw = readArmYaw();
  assert.notEqual(baseYaw, null);

  let maxFrameYawDeltaDeg = 0;
  let prevYaw = baseYaw;
  for (let i = 0; i < 120; i += 1) {
    const pitch = -0.35 + (i / 119) * 1.45;
    rig.setOrbitAngles(0.42, pitch, true);
    rig.update({ deltaSeconds: 1 / 60, targetPosition: target, isInterior: true, ceilingHeightMeters: 3.62 });
    const curYaw = readArmYaw();
    if (curYaw !== null && prevYaw !== null) {
      let diff = Math.abs(curYaw - prevYaw);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      const deg = (diff * 180) / Math.PI;
      if (deg > maxFrameYawDeltaDeg) maxFrameYawDeltaDeg = deg;
      prevYaw = curYaw;
    }
  }
  bridge.dispose();
  assert.ok(maxFrameYawDeltaDeg < 0.1, `室内大幅俯仰扫动时相机 yaw 严禁突变旋转，实测 maxFrameYawDelta=${maxFrameYawDeltaDeg.toFixed(4)}°`);
});

test('TC-V0430-02 Unity 默认模式单窗口 FTEditor 7 项升级 + 天空/雾盒/地面 Pick 过滤与精准选中建筑', () => {
  const editorHostSrc = readText('src/editor/FeiTuEditorHost.ft-editor.dev.js');
  const bridgeSrc = readText('src/render/FtWorldPipelineBridge.js');
  const rendererSrc = readText('src/render/WastelandSceneRenderer.js');
  const builderSrc = readText('src/render/SteelboneVillageBuilder.js');

  assert.equal(editorHostSrc.includes("initialCameraControlMode: 'unity'"), true);
  assert.equal(editorHostSrc.includes('inspectorTopOffsetPx: 74'), true);
  assert.equal(editorHostSrc.includes("syncNonOverlappingDock?.('inspector', 'statistics'"), true);
  assert.equal(bridgeSrc.includes('skyVisual.mesh.userData.ftEditorIgnorePick = true'), true);
  assert.equal(bridgeSrc.includes('fogBoxVisual.mesh.userData.ftEditorIgnorePick = true'), true);
  assert.equal(rendererSrc.includes('ground.userData.ftEditorIgnorePick = true'), true);
  assert.equal(builderSrc.includes('buildingGroup.userData.isBuilding = true'), true);

  // 环境辅助节点必须被 Picker 过滤跳过，建筑语义节点精准保留
  assert.equal(isNonSelectableEnvironmentNode({ name: 'FtProceduralSkyAnd1TapCloudsDome', userData: { ftEditorIgnorePick: true } }), true);
  assert.equal(isNonSelectableEnvironmentNode({ name: 'FtBoxSceneFog_east', userData: { ftEditorIgnorePick: true } }), true);
  assert.equal(isNonSelectableEnvironmentNode({ name: 'ChunkGround_0,0', userData: { ftEditorIgnorePick: true } }), true);
  const b01 = { name: 'Building_B01_周村长棚屋', userData: { isBuilding: true, ftPickable: true } };
  assert.equal(isNonSelectableEnvironmentNode(b01), false);
  assert.equal(resolveSemanticPickTarget({ name: 'wall_mesh', parent: b01 }), b01);
});

test('TC-V0430-03 主角热换装林川 V2.1 终极定版 (hero_linchuan_v2_1_final.glb) 与 SharedAssets 真源核查', () => {
  assert.equal(CANONICAL_CHARACTER_SLOTS.hero_linchuan.url, './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.glb');
  assert.equal(CANONICAL_CHARACTER_SLOTS.hero_linchuan.lod1Url, './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.lod1.glb');
  const catalogSrc = readText('src/render/SyntyAssetCatalogLoader.js');
  assert.equal(catalogSrc.includes('hero_linchuan_v2_1_final.glb'), true);
  const deps = JSON.parse(readText('assets.deps.json'));
  assert.equal(deps.heroAndWeapons.includes('glb/custom-3d/hero_linchuan_v2_1_final.glb'), true);

  const sharedGlbPath = path.resolve(projectRoot, '../SharedAssets/glb/custom-3d/hero_linchuan_v2_1_final.glb');
  assert.equal(fs.existsSync(sharedGlbPath), true, 'SharedAssets 必须存在 hero_linchuan_v2_1_final.glb');
});

test('TC-V0430-04 默认白天 11:00 DAYLIGHT_DEFAULT 同步 + 东门归位正东边界 + B05 梯子零路障 + 避风谷聚落正名', () => {
  // 1) DAYLIGHT_DEFAULT 11:00 接入与昼夜同步
  assert.equal(DAYLIGHT_DEFAULT.hour, 11.0);
  const rendererSrc = readText('src/render/WastelandSceneRenderer.js');
  const bridgeSrc = readText('src/render/FtWorldPipelineBridge.js');
  assert.equal(rendererSrc.includes('applyDaylightDefaultToThree'), true);
  assert.equal(rendererSrc.includes('setTimeOfDayHour('), true);
  assert.equal(bridgeSrc.includes('uSkyBrightnessScale'), true);
  assert.equal(bridgeSrc.includes('syncDaytimeSky'), true);

  // 2) 东边大门归位至正东围墙边界 x=92.5，彻底清除村子中间 (62, 34) 浮空东向铁门
  assert.equal(STEELBONE_EAST_EXIT_GATE.position.x, 92.5);
  assert.equal(SOULS_MVP_EAST_GATE_POS.x, 92.5);
  assert.ok(SOULS_MVP_SHORTCUT_DOOR_POS.x >= 90.0, `单向东向铁门须贴靠最东侧围墙边界，不应悬在村中 (实测 x=${SOULS_MVP_SHORTCUT_DOOR_POS.x})`);

  // 3) 清除王大爷 B05 梯子与西斜坡周边无碰撞路障，并保证警戒锣距梯子 >= 4.0m
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  assert.ok(b05Ladder);
  for (const item of CHUNK_SCENE_KIT_PLACEMENTS['0,0']) {
    const isRoadblock = /sandbag|barricade|barrier|roadblock/i.test(item.slotId);
    if (!isRoadblock) continue;
    const dLadder = Math.hypot(item.pos[0] - b05Ladder.basePos.x, item.pos[2] - b05Ladder.basePos.z);
    const onB05Ramp = item.pos[0] >= 63.0 && item.pos[0] <= 72.0 && item.pos[2] >= 19.5 && item.pos[2] <= 24.5;
    assert.ok(dLadder >= 6.0 && !onB05Ramp, `B05 梯子/斜坡周边严禁存在无碰撞路障：${item.slotId} @ [${item.pos}]`);
  }
  const gong = STEELBONE_LIVING_PROPS.find((p) => p.propId === 'PROP_WARNING_GONG');
  const dGongToLadder = Math.hypot(gong.localPosition.x - b05Ladder.basePos.x, gong.localPosition.z - b05Ladder.basePos.z);
  assert.ok(dGongToLadder >= 4.0, `警戒锣须与 B05 梯子入口留足安全通道 (>=4m)，实测 ${dGongToLadder.toFixed(2)}m`);

  // 4) 村区顶牌正名「钢骨村 · 避风谷聚落」（0 残留「03 号掩体聚落区」）
  assert.equal(REGION_TITLES_BY_CHUNK['0,0'], '钢骨村 · 避风谷聚落');
  const html = readText('index.html');
  const sceneJson = JSON.parse(readText('content/data/scenes/steelbone_village.scene.json'));
  assert.equal(html.includes('钢骨村 · 避风谷聚落'), true);
  assert.equal(html.includes('03 号掩体聚落区'), false);
  assert.equal(sceneJson.displayName, '钢骨村 · 避风谷聚落');
});

test('TC-V0430-05 版本号 v0.5.0.0 一致性 + bat 纯 CRLF 零盘符校验', () => {
  const pkg = JSON.parse(readText('package.json'));
  assert.equal(pkg.version, '0.5.0.0');
  assert.equal(readText('src/main.js').includes("const APP_VERSION = '0.5.0.0';"), true);
  assert.equal(readText('index.html').includes('(v0.5.0.0)'), true);
  for (const bat of ['startGame.bat', 'startEditor.bat']) {
    const buf = fs.readFileSync(path.join(projectRoot, bat));
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false);
    const txt = buf.toString('utf8');
    assert.equal(txt.replace(/\r\n/g, '').includes('\n'), false);
    assert.equal(/[A-Za-z]:\\/.test(txt), false);
    assert.equal(txt.includes('v0.5.0.0'), true);
  }
});
