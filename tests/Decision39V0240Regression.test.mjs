// Decision39V0240Regression.test.mjs — 决策 #39（v0.2.4.0）动作版特色钢骨村全量回归单测：
// 1. 四面完整围合边界（9 段 PERIM_* 入 scene.json + 碰撞体阻挡越界 + PERIM_EAST_NORTH_1 严守不挡 B05 5× 望远镜视线）；
// 2. 顶部 180° 滚动军用方位罗盘投影（N/E/S/W 坐标系、左右屏幕一致性、背后边缘吸附与地标避让）；
// 3. 10~13 位正典村民生态（6 位新增原住民 0 挡门/0 挡护送道、冯老伯安全巡逻与漂移、入诊所自动清退 B04 蟑螂）；
// 4. FTEngine/world-overhead-ui 同步复用与 NPC/石碑头顶名牌 + ?/! 状态精准映射；
// 5. B01~B05 10 处室内暖色工业头灯不压暗环境亮度红线 + 空中微尘环绕折返与零静态 ft-editor 守门。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_COMPASS_LANDMARKS,
  STEELBONE_INDOOR_LAMPS,
  STEELBONE_LADDERS,
  STEELBONE_PERIMETER_SEGMENTS,
  STEELBONE_PROLOGUE_NPCS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import { projectMilitaryCompass } from '../src/ui/MilitaryCompassProjector.js';
import {
  QUEST_MARKER_STATES,
  resolveOverheadLayouts,
  resolveQuestMarkerMeta,
} from '../vendor/FTEngine/ui/world-overhead-ui/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0240-01 四面完整围合边界：9段 PERIM_* 入 scene.json、东门未开四向不可越界且绝不遮挡 B05 5× 望远镜', () => {
  const scenePath = path.join(PROJECT_ROOT, 'content/data/scenes/steelbone_village.scene.json');
  const sceneJson = JSON.parse(fs.readFileSync(scenePath, 'utf8'));
  const perimObjs = (sceneJson.objects || []).filter((o) => String(o?.id || '').startsWith('PERIM_'));
  assert.equal(perimObjs.length, 9, 'steelbone_village.scene.json 必须包含全部 9 段 PERIM_* 围合段');

  const eastNorth1 = perimObjs.find((o) => o.id === 'PERIM_EAST_NORTH_1');
  assert.ok(eastNorth1, '必须存在 PERIM_EAST_NORTH_1');
  const en1MinZ = eastNorth1.transform.position[2] - eastNorth1.size[2] * 0.5;
  assert.ok(en1MinZ >= 42.49, `PERIM_EAST_NORTH_1 必须起自 z>=42.5 避开 B05 5× 望远镜视线，实测 ${en1MinZ}`);
  assert.ok(eastNorth1.size[1] <= 3.0, `PERIM_EAST_NORTH_1 高度必须 <= 3.0m，实测 ${eastNorth1.size[1]}`);

  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  assert.equal(sim.buildingSystem.getPerimeterColliders().length, 9);
  sim.applySceneConfigObjects(sceneJson.objects);

  // 分别向南/西/北/东北极限冲刺 + 翻滚，东门未解锁状态下 100% 无法越出四面围合区 [10.6..91.8] × [11.9..94.5]
  const tests = [
    { name: '南防线', start: { x: 50, y: 0, z: 14 }, input: { moveWorldZ: -1 }, check: (p) => p.z >= 11.8 },
    { name: '西防线', start: { x: 13, y: 0, z: 50 }, input: { moveWorldX: -1 }, check: (p) => p.x >= 10.8 },
    { name: '北防线', start: { x: 50, y: 0, z: 92 }, input: { moveWorldZ: 1 }, check: (p) => p.z <= 94.6 },
    { name: '东防线北段', start: { x: 89, y: 0, z: 60 }, input: { moveWorldX: 1 }, check: (p) => p.x <= 92.0 },
    { name: '东大门锁闭', start: { x: 89, y: 0, z: 26 }, input: { moveWorldX: 1 }, check: (p) => p.x <= 92.0 },
  ];
  for (const tc of tests) {
    sim.teleportPlayerToLogicalPosition(tc.start);
    for (let i = 0; i < 40; i += 1) {
      sim.step(0.05, i === 5 ? { ...tc.input, rollPressed: true } : tc.input);
    }
    const logical = sim.getPlayerLogicalPosition();
    assert.ok(
      tc.check(logical),
      `${tc.name} 冲刺/翻滚不得越界，实测 (${logical.x.toFixed(2)}, ${logical.z.toFixed(2)})`
    );
  }

  // 解锁东大门后仅可经东大门 (z=26) 顺畅出村
  sim.buildingSystem.setEastExitGateUnlocked(true);
  sim.teleportPlayerToLogicalPosition({ x: 89, y: 0, z: 26 });
  for (let i = 0; i < 30; i += 1) {
    sim.step(0.05, { moveWorldX: 1 });
  }
  assert.ok(sim.getPlayerLogicalPosition().x > 94.0, '东大门解锁后应可经正门出村');
});

test('TC-V0240-02 顶部 180° 军用方位罗盘投影：N/E/S/W 方位精确、主目标居中/背后边缘吸附与地标避让', () => {
  // 面向正北 (+Z) 看 B01 (50, 66)：主目标 ★ 必须精准居中 (u=0.50)，N 刻度居中
  const northProj = projectMilitaryCompass({
    playerLogicalPos: { x: 50, z: 50 },
    cameraForward: { x: 0, z: 1 },
    objectiveWaypoint: { buildingTag: 'B01', label: 'B01 周村长棚屋', logicalPosition: { x: 50, y: 0, z: 66 } },
    landmarks: STEELBONE_COMPASS_LANDMARKS,
    stripWidthPx: 350,
  });
  assert.ok(Math.abs(northProj.objective.u - 0.5) < 0.01, `正对北目标时 u 应=0.5，实测 ${northProj.objective.u}`);
  assert.equal(northProj.objective.distanceMeters, 16);
  assert.equal(northProj.objective.clampedSide, 'center');
  const nTick = northProj.ticks.find((t) => t.label === 'N');
  assert.ok(nTick && Math.abs(nTick.u - 0.5) < 0.01, '面向 +Z 时 N 刻度必须居中');
  // PMD-04：顶部罗盘已升级上下两行微轨（上轨刻度/方位/★，下轨 B01~B05/东门 地标防碰撞避让）
  const b01Lm = northProj.landmarks.find((l) => l.id === 'B01');
  assert.ok(
    northProj.layoutMode === 'dual_track' &&
      northProj.objective.track === 'upper' &&
      b01Lm &&
      b01Lm.track === 'lower',
    '主目标星标与地标微标必须分离在上下两轨彻底根治压字'
  );
  assert.ok(nTick.labelOpacity <= 0.2, '与主星标同位重叠的方位字母必须自动淡隐避让');

  // 面向正南 (-Z) 背对 B01 (50, 66) 且微偏东：主星标必须吸附到左/右边缘 (u=0.04 或 0.96)
  const behindProj = projectMilitaryCompass({
    playerLogicalPos: { x: 50, z: 50 },
    cameraForward: { x: 0.2, z: -0.98 },
    objectiveWaypoint: { buildingTag: 'B01', label: 'B01 周村长棚屋', logicalPosition: { x: 50, y: 0, z: 66 } },
    landmarks: STEELBONE_COMPASS_LANDMARKS,
  });
  assert.ok(
    behindProj.objective.clampedSide === 'left' || behindProj.objective.clampedSide === 'right',
    `目标在背后时必须吸附边缘提示转身，实测 ${behindProj.objective.clampedSide}`
  );
  assert.ok(behindProj.objective.u <= 0.05 || behindProj.objective.u >= 0.95);
});

test('TC-V0240-03 扩充正典村民生态（含 v0.2.10.0 刘婶）：常驻11位/抵达后14位、0挡门/挡梯/挡护送道、冯老伯安全巡逻、诊所入驻清蟑螂', () => {
  const residentSpecs = STEELBONE_PROLOGUE_NPCS.filter((n) => !n.requiresFlag);
  assert.equal(residentSpecs.length, 11, '常驻可见村民必须包含 11 位（含刘婶 npc_liushen）');
  assert.equal(STEELBONE_PROLOGUE_NPCS.length, 14, '张远一行抵达后全村可见村民总计必须为 14 位');

  const newIds = ['npc_ding_lan', 'npc_wanglei', 'npc_chen_xiaoman', 'npc_liushen', 'npc_feng_hunter', 'npc_jimo_archivist', 'npc_suhe_engraver'];
  for (const id of newIds) {
    const spec = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === id);
    assert.ok(spec, `缺少新增正典村民 ${id}`);
    // 校验距全部建筑门洞与铁梯保持 >= 1.5m 净距，严禁挡门/挡梯
    for (const b of STEELBONE_BUILDINGS) {
      for (const op of b.openings) {
        const dDoor = Math.hypot(spec.localPosition.x - op.interactPoint.x, spec.localPosition.z - op.interactPoint.z);
        assert.ok(dDoor >= 1.5, `${id} 距门洞 ${op.openingId} 仅 ${dDoor.toFixed(2)}m (<1.5m)`);
      }
    }
    for (const ladder of STEELBONE_LADDERS) {
      const dLad = Math.hypot(spec.localPosition.x - ladder.basePos.x, spec.localPosition.z - ladder.basePos.z);
      assert.ok(dLad >= 2.0, `${id} 距铁梯过近 (${dLad.toFixed(2)}m)`);
    }
  }

  // 冯老伯安全巡逻校验（全程 z∈[38.5, 45.5]，零干扰陈姐 z≈35.5 护送路线）
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  const feng = sim.activeVillageNpcs.get('npc_feng_hunter');
  assert.ok(feng);
  let minZ = feng.position.z;
  let maxZ = feng.position.z;
  for (let i = 0; i < 240; i += 1) {
    sim.step(0.05, {});
    minZ = Math.min(minZ, feng.position.z);
    maxZ = Math.max(maxZ, feng.position.z);
  }
  assert.ok(maxZ - minZ >= 5.0, `冯老伯应在 12 秒内沿巡逻道移动 >=5m，实测 ${(maxZ - minZ).toFixed(2)}m`);
  assert.ok(minZ >= 38.4 && maxZ <= 45.6, `冯老伯巡逻必须严守 z∈[38.5, 45.5]，实测 [${minZ.toFixed(2)}, ${maxZ.toFixed(2)}]`);

  // 张远入驻 B04 诊所后自动清退诊所室内辐射蟑螂
  const hasClinicRoachBefore = Array.from(sim.activeEnemies.values()).some(
    (e) => e.isRadiationRoach && e.position.x >= 25 && e.position.x <= 39 && e.position.z >= 22 && e.position.z <= 34
  );
  sim.worldSave.flags.zhangyuan_in_clinic = true;
  sim.step(0.05, {});
  const hasClinicRoachAfter = Array.from(sim.activeEnemies.values()).some(
    (e) => e.isRadiationRoach && e.position.x >= 25 && e.position.x <= 39 && e.position.z >= 22 && e.position.z <= 34
  );
  assert.equal(hasClinicRoachAfter, false, `zhangyuan_in_clinic=true 后 B04 诊所室内不得残留辐射蟑螂（清退前=${hasClinicRoachBefore}）`);
});

test('TC-V0240-04 FTEngine world-overhead-ui 头顶小名字框与 ?/! 状态映射及投影防重叠校验', () => {
  assert.equal(resolveQuestMarkerMeta(QUEST_MARKER_STATES.AVAILABLE)?.symbol, '?');
  assert.equal(resolveQuestMarkerMeta(QUEST_MARKER_STATES.TURNIN)?.symbol, '!');
  assert.equal(resolveQuestMarkerMeta(QUEST_MARKER_STATES.NONE), null);

  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  // 阶段 1：周村长显示 ?，普通生态村民丁兰为 none 且淡隐上限 15m
  const stage1Markers = sim.getOverheadMarkerDescriptors();
  assert.equal(stage1Markers.length, 11, '阶段 1 应输出全部 11 位常驻可见村民名牌描述符（含刘婶）');
  const zhou1 = stage1Markers.find((m) => m.id === 'npc_zhou_village_chief');
  const ding1 = stage1Markers.find((m) => m.id === 'npc_ding_lan');
  assert.equal(zhou1?.questState, QUEST_MARKER_STATES.AVAILABLE, 'STAGE_1 周村长必须显示 ? (available)');
  assert.equal(ding1?.questState, QUEST_MARKER_STATES.NONE, '普通生态村民丁兰无 ?/! 图标');
  assert.equal(ding1?.fadeEndMeters, 15);
  assert.equal(zhou1?.fadeEndMeters, 34);

  // 推进至张远抵达未获救：张远显示 ?
  sim.spotOpticsTargetById('spot_zhangyuan_party');
  const stage5Pre = sim.getOverheadMarkerDescriptors();
  assert.equal(stage5Pre.length, 14, '张远抵达后应输出全部 14 位可见村民名牌');
  assert.equal(
    stage5Pre.find((m) => m.id === 'npc_zhang_yuan')?.questState,
    QUEST_MARKER_STATES.AVAILABLE,
    '张远刚抵达未对话时必须显示 ?'
  );

  // 推进至石头获救未领油布包：周村长显示 ! (turnin)
  sim.worldSave.flags.FLAG_SHITOU_RESCUED = true;
  sim.worldSave.flags.zhangyuan_in_clinic = true;
  const stage5Mid = sim.getOverheadMarkerDescriptors();
  assert.equal(
    stage5Mid.find((m) => m.id === 'npc_zhou_village_chief')?.questState,
    QUEST_MARKER_STATES.TURNIN,
    '石头获救后周村长必须显示 ! (turnin)'
  );

  // 推进至领油布包未辞坟：林烈石碑显示 ! (turnin)
  sim.worldSave.flags.FLAG_OILCLOTH_RECEIVED = true;
  const stage5Post = sim.getOverheadMarkerDescriptors();
  assert.equal(
    stage5Post.find((m) => m.id === 'MEMORIAL_LINLIE_CENOTAPH')?.questState,
    QUEST_MARKER_STATES.TURNIN,
    '领取油布包后村后林烈石碑必须显示 ! 引导辞坟开东门'
  );

  // 验证 FTEngine resolveOverheadLayouts 正常投影并解析 questMarker
  const identityViewProj = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const projected = resolveOverheadLayouts(
    [{ id: 'npc_zhou_village_chief', mode: 'npc', name: '周村长', questState: QUEST_MARKER_STATES.AVAILABLE, worldPos: { x: 0, y: 0, z: 0 }, headHeightMeters: 0 }],
    { viewProjMatrix: identityViewProj, cameraPos: { x: 0, y: 0, z: 5 }, viewportWidth: 1280, viewportHeight: 800 }
  );
  assert.equal(projected.length, 1);
  assert.equal(projected[0].questMarker?.symbol, '?');
});

test('TC-V0240-05 室内 10 处暖色头灯严守进屋不压暗亮度红线 + 空中微尘模块与发包零残留契约', () => {
  assert.equal(STEELBONE_INDOOR_LAMPS.length, 10, 'B01~B05 应配置全部 10 处室内工业笼灯');
  assert.equal(STEELBONE_PERIMETER_SEGMENTS.length, 9, '四面围合应配置 9 段边界');

  // 全部 5 栋建筑室内氛围严禁压暗环境亮度（sun=1.45, hemi=0.88, fog 与室外清透基准一致）
  for (const b of STEELBONE_BUILDINGS) {
    assert.equal(b.zoneVolume.atmosphere.sunIntensity, 1.45, `${b.buildingId} 进屋严禁压暗 sunIntensity`);
    assert.equal(b.zoneVolume.atmosphere.hemiIntensity, 0.88, `${b.buildingId} 进屋严禁压暗 hemiIntensity`);
    assert.equal(b.zoneVolume.atmosphere.fogDensity, 0.0032, `${b.buildingId} 进屋雾效保持清透`);
    assert.ok(Array.isArray(b.ambientLights) && b.ambientLights.length === 2, `${b.buildingId} 应配 2 处室内点光源`);
  }

  // 校验微尘系统与 FTEditor 零静态导入契约
  const dustSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/AmbientWastelandDustSystem.js'), 'utf8');
  assert.ok(dustSrc.includes('dispose()'), '微尘系统必须提供 dispose() 防显存泄漏');
  assert.ok(dustSrc.includes('applyOriginShift'), '微尘系统必须支持 100m 原点漂移');
  const mainSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8');
  assert.equal(/^\s*import\s+.*ft-editor/m.test(mainSrc), false, 'src/main.js 严禁静态导入 ft-editor');
  assert.ok(mainSrc.includes("version: '0.2.10.0'"), 'src/main.js 版本号必须更新至 0.2.10.0');
});
