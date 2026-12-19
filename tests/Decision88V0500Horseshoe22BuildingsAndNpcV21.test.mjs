// Decision88V0500Horseshoe22BuildingsAndNpcV21.test.mjs — 决策 #88 Wave 2（FeiTuGameWorld v0.5.0.0）22 栋马蹄山坳大聚落 + 6 核心 NPC V2.1 金标准专项回归单测。
// 覆盖 5 大验收支柱：
//   TC-V0500-01：四端同源 0-GC 高程函数 sampleSteelboneTerrainY 关键点（B01 +1.6 / B02 +1.0 / B05 +0.6 / 排洪沟 -0.55 / 双木桥 +0.08 / 三坡台地 / 地下室 -6.0 / 马蹄崖）
//   TC-V0500-02：22 栋建筑布局（5 内圈 + 17 外圈 H01~H17）0 重叠且两两净距 >= 1.5m + 彻底撤除 0,0 高架水塔 + B05 梯子/斜坡 100% 畅通
//   TC-V0500-03：6 核心正典 NPC + 林川共 7 人 V2.1 金标准终极定版路径与资产落盘 + 13 件 steelbone-v2-kit 套件完整映射 + 新高程站位
//   TC-V0500-04：进 B01 地下室（y < -2.2m）整组隐藏地上层（地上 0 DC）+ 新模块行预算 <= 450L + 零空 catch + 零 AdditiveBlending
//   TC-V0500-05：v0.5.0.0 封版一致性 + assets.deps.json 完整性 + startGame.bat / startEditor.bat 纯 CRLF 无 BOM 无盘符

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/three.module.js';

import {
  CLIFF_BOUNDARY_COLLIDERS,
  DRY_STONE_STAIRS_PLACEMENTS,
  DRY_STONE_WALL_PLACEMENTS,
  HORSESHOE_CLIFF_PLACEMENTS,
  NORTH_GRAVE_CLUSTERS,
  OUTER_VILLAGE_HOUSES_H01_H17,
  VILLAGE_SOUL_LANDMARKS,
  sampleSteelboneTerrainY,
  sampleSteelboneWalkableY,
  validateSteelbone22BuildingLayout,
} from '../src/sim/SteelboneTerrainHeightfield.js';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_LADDERS,
  STEELBONE_PROLOGUE_NPCS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import {
  CANONICAL_CHARACTER_SLOTS,
  STEELBONE_V2_KIT_SLOTS,
} from '../src/config/assetSlotManifest.js';
import { CHUNK_SCENE_KIT_PLACEMENTS } from '../src/render/SyntySceneKitMount.js';
import { createLight3aEnvironmentHelper } from '../src/render/Light3aEnvironmentAndCullingHelper.js';
import { createSteelboneHorseshoeTerrainMesh } from '../src/render/SteelboneTerrainMeshFactory.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import { createBuildingCollisionAndZoneSystem } from '../src/sim/BuildingCollisionAndZoneSystem.js';
import { resolvePlayerCapeVisibility } from '../src/render/FtWorldPipelineBridge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SHARED_ASSETS_ROOT = path.resolve(PROJECT_ROOT, '..', 'SharedAssets');

test('TC-V0500-01 四端同源 0-GC 高程函数 sampleSteelboneTerrainY 全关键点精度校验', () => {
  assert.equal(sampleSteelboneTerrainY(50, 72, -6.0), -6.0, 'B01 地下室必须稳守 -6.0m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(50, 68, 0) - 1.6) < 0.01, 'B01 西台地平顶应为 +1.60m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(26, 52, 0) - 1.0) < 0.01, 'B02 修械台平顶应为 +1.00m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(76, 26, 0) - 0.6) < 0.01, 'B05 东微坡应为 +0.60m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(92.5, 26, 0) - 0.6) < 0.05, '东大门 (92.5,26) 应贴合东微坡 +0.60m');
  assert.equal(sampleSteelboneTerrainY(38.8, 25.5, 0), 0.08, '排洪沟南木板桥面应覆写为 +0.08m');
  assert.equal(sampleSteelboneTerrainY(42.6, 42.7, 0), 0.08, '排洪沟中木板桥面应覆写为 +0.08m');
  assert.ok(sampleSteelboneTerrainY(40.9, 35.0, 0) <= -0.45, '排洪沟沟底应下沉至约 -0.55m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(2, 64, 0) - 2.6) < 0.05, '西坡下台 H01 应为 +2.60m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(-21, 50, 0) - 4.8) < 0.05, '西坡上台 H05 应为 +4.80m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(26, 88, 0) - 2.2) < 0.05, '北坡下台 H07 应为 +2.20m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(48, 105, 0) - 4.2) < 0.05, '北坡上台 H11 应为 +4.20m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(50, 118, 0) - 5.4) < 0.05, '北坡林烈坟台应为 +5.40m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(22, 4, 0) - 1.4) < 0.05, '南坡低台 H13 应为 +1.40m');
  assert.ok(Math.abs(sampleSteelboneTerrainY(44, -13, 0) - 3.0) < 0.05, '南坡上台 H16 应为 +3.00m');
  assert.ok(sampleSteelboneTerrainY(-54, 50, 0) >= 18.0, '马蹄西断崖应高于 +18m 压制全村屋脊');
  assert.ok(sampleSteelboneTerrainY(50, 146, 0) >= 18.0, '马蹄北断崖应高于 +18m');
  assert.ok(Math.abs(sampleSteelboneWalkableY(73.5, 22.2, 0.6) - 4.16) < 0.05, 'B05 登塔斜坡顶应顺接 +4.16m');

  const terrainMesh = createSteelboneHorseshoeTerrainMesh({ THREE, segX: 60, segZ: 50 });
  assert.equal(terrainMesh.userData.ftEditorIgnorePick, true);
  assert.equal(terrainMesh.userData.isSteelboneTerrainHeightfield, true);
  assert.ok(terrainMesh.geometry.getAttribute('color'), '240×200m 立体地形必须含 4-Splat 顶点色');
  terrainMesh.userData.disposeTerrainResources();
});

test('TC-V0500-02 22 栋马蹄山坳精确布局 0 重叠 + 彻底撤高架水塔 + 14 断崖/26 挡土墙/7 石阶/17 乱石坟 + B05 梯子无路障', () => {
  const layout = validateSteelbone22BuildingLayout(STEELBONE_BUILDINGS);
  assert.equal(layout.valid, true, `22 栋建筑布局校验失败: ${layout.errors.join('; ')}`);
  assert.equal(layout.totalBuildings, 22, '内圈 5 栋 + 外圈 17 栋必须精确等于 22 栋');
  assert.equal(layout.innerCount, 5);
  assert.equal(layout.outerCount, 17);
  assert.ok(layout.minPairClearanceMeters >= 1.5, `任意两栋净距必须 >= 1.5m，实测 ${layout.minPairClearanceMeters}m`);

  assert.equal(HORSESHOE_CLIFF_PLACEMENTS.length, 14, '马蹄断崖必须为 14 段');
  assert.equal(CLIFF_BOUNDARY_COLLIDERS.length, 3, '外圈必须有西/北/南 3 道防穿崖边界');
  assert.equal(DRY_STONE_WALL_PLACEMENTS.length, 26, '干砌石挡土墙应为 26 段');
  assert.equal(DRY_STONE_STAIRS_PLACEMENTS.length, 7, '干砌石阶应为 7 处');
  const totalGraves = NORTH_GRAVE_CLUSTERS.reduce((sum, c) => sum + c.count, 0);
  assert.equal(totalGraves, 17, '北坡 5 组乱石坟合计必须精确为 17 座');
  assert.ok(NORTH_GRAVE_CLUSTERS.some((c) => c.x === 50 && c.y === 5.4 && c.z === 118 && c.isLinLieCluster));

  // 彻底撤除钢骨村 (0,0) 高架水塔
  const hasWaterTowerInVillage = CHUNK_SCENE_KIT_PLACEMENTS['0,0'].some((p) => p.slotId === 'bldg_steelbone_watertower');
  assert.equal(hasWaterTowerInVillage, false, '钢骨村 (0,0) 必须彻底撤除暴露高架水塔');
  assert.equal(VILLAGE_SOUL_LANDMARKS.oldStoneWell.x, 53.0);
  assert.equal(VILLAGE_SOUL_LANDMARKS.communalStove.x, 49.0);
  assert.equal(VILLAGE_SOUL_LANDMARKS.woodBridges.length, 2);

  // 东门稳守 (92.5, 0.60, 26.0)，B05 西铁梯四周无路障
  assert.deepEqual(STEELBONE_EAST_EXIT_GATE.position, { x: 92.5, y: 0.6, z: 26.0 });
  const b05Ladder = STEELBONE_LADDERS.find((l) => l.id === 'B05_WEST_LADDER');
  assert.ok(b05Ladder && b05Ladder.basePos.y === 0.6 && b05Ladder.topPos.y === 4.16);
  for (const h of OUTER_VILLAGE_HOUSES_H01_H17) {
    assert.ok(Math.hypot(h.x - b05Ladder.basePos.x, h.z - b05Ladder.basePos.z) > 15, `${h.id} 严禁侵入 B05 铁梯区`);
  }
});

test('TC-V0500-03 7 人 V2.1 金标准终极定版 + 13 件 steelbone-v2-kit 套件映射 + 核心 NPC 新高程落位', () => {
  const v21SlotIds = [
    'hero_linchuan',
    'npc_zhou_village_chief',
    'npc_jimo_archivist',
    'npc_suhe_engraver',
    'npc_chenjie',
    'npc_feng_hunter',
    'npc_luotuo',
  ];
  for (const id of v21SlotIds) {
    const slot = CANONICAL_CHARACTER_SLOTS[id];
    assert.ok(slot?.url?.endsWith('_v2_1_final.glb'), `${id} 必须指向 *_v2_1_final.glb，实测 ${slot?.url}`);
    assert.ok(slot?.lod1Url?.endsWith('_v2_1_final.lod1.glb'), `${id} 必须声明 lod1Url`);
    if (fs.existsSync(SHARED_ASSETS_ROOT)) {
      const rel = slot.url.replace(/^\.\/shared-assets\//, '');
      assert.equal(fs.existsSync(path.join(SHARED_ASSETS_ROOT, rel)), true, `SharedAssets 缺少 ${rel}`);
    }
  }

  const kitEntries = Object.values(STEELBONE_V2_KIT_SLOTS);
  assert.equal(kitEntries.length, 13, 'steelbone-v2-kit 必须完整映射全部 13 件套件');
  if (fs.existsSync(SHARED_ASSETS_ROOT)) {
    for (const k of kitEntries) {
      const rel = k.url.replace(/^\.\/shared-assets\//, '');
      assert.equal(fs.existsSync(path.join(SHARED_ASSETS_ROOT, rel)), true, `SharedAssets 缺少套件 ${rel}`);
    }
  }

  const expectNpcPos = {
    npc_zhou_village_chief: [52.8, 1.6, 59.4],
    npc_jimo_archivist: [42.4, 1.6, 61.2],
    npc_suhe_engraver: [33.2, 1.0, 54.6],
    npc_feng_hunter: [26.0, 2.2, 84.5],
    npc_chenjie: [34.4, 0.0, 34.0],
    npc_luotuo: [26.8, 1.0, 53.2],
    npc_wang_guard: [69.2, 0.5, 25.4],
  };
  for (const [npcId, [ex, ey, ez]] of Object.entries(expectNpcPos)) {
    const spec = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === npcId);
    assert.ok(spec, `缺少核心 NPC ${npcId}`);
    assert.deepEqual([spec.localPosition.x, spec.localPosition.y, spec.localPosition.z], [ex, ey, ez]);
  }
});

test('TC-V0500-04 进 B01 地下室隐藏地上层（地上 0 DC）+ 新模块行预算 <= 450L + 0 空 catch + 0 AdditiveBlending', () => {
  const scene = new THREE.Scene();
  const worldRoot = new THREE.Group();
  const chunk00 = new THREE.Group();
  const chunk10 = new THREE.Group();
  const basementGroup = new THREE.Group();
  const chunkGroups = new Map([['0,0', chunk00], ['1,0', chunk10]]);
  const helper = createLight3aEnvironmentHelper({ THREE, scene, worldRoot, viewportWidth: 1280, viewportHeight: 800 });

  // 地上广场：显示 0,0，隐藏地下室与村外 1,0
  helper.update({ deltaSeconds: 0.016, playerPos: { x: 50, y: 0, z: 48 }, chunkGroups, basementGroup });
  assert.equal(chunk00.visible, true);
  assert.equal(chunk10.visible, false);
  assert.equal(basementGroup.visible, false);

  // 进 B01 地下室 (y = -6.0 < -2.2)：整组隐藏 0,0（含 22 栋地上建筑与断崖），地上 0 DC，仅显地下室
  helper.update({ deltaSeconds: 0.016, playerPos: { x: 50, y: -6.0, z: 70 }, chunkGroups, basementGroup });
  assert.equal(chunk00.visible, false, '进地下室必须整组隐藏 0,0 地上层保证地上 0 DC');
  assert.equal(helper.outdoorEnvGroup.visible, false);
  assert.equal(basementGroup.visible, true);
  helper.dispose();

  // 新模块严守 <= 450L、零空 catch、零 AdditiveBlending
  const newFiles = [
    'src/sim/SteelboneTerrainHeightfield.js',
    'src/render/SteelboneTerrainMeshFactory.js',
    'src/render/SteelboneKitGeometryAndSmokeHelper.js',
    'src/render/SteelboneOuterVillageInstancer.js',
  ];
  for (const rel of newFiles) {
    const src = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8');
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 450, `${rel} 行数 ${lines} 超出决策 #88 模块红线 450L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(src), false, `${rel} 严禁空 catch`);
    assert.equal(src.includes('AdditiveBlending'), false, `${rel} 严禁硬件 AdditiveBlending`);
  }

  // 仿真验证外圈民居简化 AABB 实体防穿屋
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  sim.teleportPlayerToLogicalPosition({ x: 8, y: 2.6, z: 64 });
  for (let i = 0; i < 35; i += 1) {
    sim.step(0.05, { moveWorldX: -1 });
  }
  const pAfter = sim.getPlayerLogicalPosition();
  assert.ok(pAfter.x >= 4.0, `H01 简化 AABB 碰撞盒应挡住向西穿屋，实测 x=${pAfter.x.toFixed(2)}`);
});

test('TC-V0500-05 v0.5.0.0 封版一致性 + assets.deps.json 完整声明 + bat 纯 CRLF 零盘符', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  const deps = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'assets.deps.json'), 'utf8'));
  assert.equal(pkg.version, '0.5.3.0');
  assert.equal(deps.version, '0.5.3.0');
  assert.equal((deps.steelboneV2Kit || []).length, 17, 'assets.deps.json 必须列出 manifest + 13 GLB + 3 共享图集');
  assert.equal((deps.canonicalNpcs || []).length, 12, 'assets.deps.json 必须列出 6 核心 NPC V2.1 原模 + LOD1');

  for (const batName of ['startGame.bat', 'startEditor.bat']) {
    const buf = fs.readFileSync(path.join(PROJECT_ROOT, batName));
    const txt = buf.toString('utf8');
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `${batName} 禁 BOM`);
    assert.equal(/(?<!\r)\n/.test(txt), false, `${batName} 必须纯 CRLF`);
    assert.equal(/[A-Za-z]:\\/.test(txt), false, `${batName} 严禁硬编码盘符`);
    assert.ok(txt.includes('v0.5.3.0'), `${batName} 必须标注 v0.5.0.0`);
  }
});

test('TC-V0500-06 R1 极速热修回归：SP-51 近墙披风隐去 / SP-52 地下室Y高差防串门 + B01门牌正名 / SP-50 零纹理粒子与图集去重', () => {
  // 1) SP-51：近墙拉近 (<1.15m) 或触发 Dither (<0.55) 隐藏 Socket_Cape，拉远恢复可见
  assert.equal(resolvePlayerCapeVisibility({ cameraDistanceMeters: 0.75, ditherOpacity: 0.85 }), false);
  assert.equal(resolvePlayerCapeVisibility({ cameraDistanceMeters: 1.5, ditherOpacity: 0.42 }), false);
  assert.equal(resolvePlayerCapeVisibility({ cameraDistanceMeters: 0.48, ditherOpacity: 0.18 }), false);
  assert.equal(resolvePlayerCapeVisibility({ cameraDistanceMeters: 2.8, ditherOpacity: 1.0 }), true);
  assert.equal(resolvePlayerCapeVisibility({ cameraDistanceMeters: 1.2, ditherOpacity: 0.8 }), true);

  // 2) SP-52：地下室 y=-6.0m 严禁串出地上防爆门交互提示；地上 B01 门廊 y=+1.6m 正常命中正名「B01 村长室重门」
  const zoneSys = createBuildingCollisionAndZoneSystem();
  zoneSys.loadSteelboneChunk({ x: 0, z: 0 });
  const basementPrompt = zoneSys.findNearestInteractableDoor({ x: 50, y: -6.0, z: 60.5 });
  assert.equal(basementPrompt, null, '地下室 y=-6.0m 严禁串出地上 B01 防爆门交互提示');
  const basementBossSpot = zoneSys.findNearestInteractableDoor({ x: 50, y: -6.0, z: 62.5 });
  assert.equal(basementBossSpot, null, '地下室 Boss 战斗区严禁串出任何地上门提示');

  const porchPrompt = zoneSys.findNearestInteractableDoor({ x: 50, y: 1.6, z: 59.4 });
  assert.ok(porchPrompt, '地上 B01 +1.6m 门廊应正常命中防爆门提示');
  assert.equal(porchPrompt.door.displayName, 'B01 村长室重门');
  assert.equal(porchPrompt.promptText.includes('03 号掩体'), false, 'B01 门提示严禁残留旧文案「03 号掩体」');

  // 3) B01 可见门牌/招牌/区名正名校验
  const b01Spec = STEELBONE_BUILDINGS.find((b) => b.buildingId === 'B01');
  assert.equal(b01Spec?.openings?.[0]?.displayName, 'B01 村长室重门');
  const builderSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SteelboneVillageBuilder.js'), 'utf8');
  assert.equal(builderSrc.includes("title: 'B01 · 周村长棚屋'"), true);
  assert.equal(builderSrc.includes('03号掩体 · 周村长棚屋'), false);
  const sysBridgeSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/core/WastelandSystemsBridge.js'), 'utf8');
  assert.equal(sysBridgeSrc.includes("b01: 'B01 · 周村长棚屋安全区'"), true);

  // 4) SP-50：图集去重缓存 + 调色板无损烘顶点色 + 零纹理微尘/炊烟/程序化格栅
  const vramHelperSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/TextureVramBudgetHelper.js'), 'utf8');
  assert.equal(vramHelperSrc.includes('bakeSmallPaletteMapToVertexColors'), true);
  const smokeSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SteelboneKitGeometryAndSmokeHelper.js'), 'utf8');
  assert.equal(smokeSrc.includes('CanvasTexture'), false, '大灶炊烟应使用零纹理程序化着色器');
  const dustSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/AmbientWastelandDustSystem.js'), 'utf8');
  assert.equal(dustSrc.includes('gl_PointCoord'), true, '微尘粒子应使用零纹理 gl_PointCoord 着色器');
});
