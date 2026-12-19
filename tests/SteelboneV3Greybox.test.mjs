import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  GREYBOX_V3_BOUNDS,
  GREYBOX_V3_BUILDINGS,
  GREYBOX_V3_CAMERA_PRESETS,
  GREYBOX_V3_LANDMARKS,
  GREYBOX_V3_UNDERGROUND_ROOMS,
  GREYBOX_V3_VERTICAL_ALIGNMENTS,
  buildHollowWallSegments,
  buildRotatedBuildingCameraColliders,
  createGreyboxV3BuildingColliders,
  findNearestGreyboxV3Interaction,
  isGreyboxV3PointBlocked,
  isInsideAnyGreyboxBuilding,
  planRotDegToWorldRotY,
  planToWorldZ,
  sampleGreyboxV3GroundY,
  sampleGullyCenterZ,
  worldToPlanZ,
} from '../src/world/greybox-v3/SteelboneV3GreyboxSpec.js';
import {
  GREYBOX_V32_CLIMB_PLATFORMS,
  GREYBOX_V32_CLIMB_ROUTES,
  GREYBOX_V32_COMBAT_COVERS,
  GREYBOX_V32_ENEMY_SPAWNS,
  GREYBOX_V32_LOOT_NODES,
  GREYBOX_V32_SIGHTLINES,
  findNearestV32ExtraInteraction,
  getGreyboxV32InteractHotzones,
  sampleGreyboxV32WalkableY,
} from '../src/world/greybox-v3/GreyboxV3VerticalAndCoverSpec.js';
import {
  exportGreyboxV3ModuleAnchors,
  validateGreyboxV3Anchors,
} from '../src/world/greybox-v3/GreyboxV3AnchorExport.js';

const PROJECT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const readText = (rel) => fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8');

function obbCorners(b) {
  const rad = (b.rotDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const hw = b.w * 0.5;
  const hd = b.d * 0.5;
  return [
    [-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd],
  ].map(([lx, lz]) => [b.x + lx * c - lz * s, b.z + lx * s + lz * c]);
}

function polygonsOverlapSat(pA, pB) {
  for (const poly of [pA, pB]) {
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const nx = -(b[1] - a[1]);
      const nz = b[0] - a[0];
      let minA = Infinity; let maxA = -Infinity;
      let minB = Infinity; let maxB = -Infinity;
      for (const p of pA) { const v = p[0] * nx + p[1] * nz; if (v < minA) minA = v; if (v > maxA) maxA = v; }
      for (const p of pB) { const v = p[0] * nx + p[1] * nz; if (v < minB) minB = v; if (v > maxB) maxB = v; }
      if (maxA <= minB + 1e-4 || maxB <= minA + 1e-4) return false;
    }
  }
  return true;
}

test('TC-GBV3-01 地上 12 栋空心可进白模：L1 v2 精确尺度、净空>=5.5×3.4m、有机偏角与 0 OBB 重叠', () => {
  assert.equal(GREYBOX_V3_BOUNDS.widthX, 136);
  assert.equal(GREYBOX_V3_BOUNDS.depthZ, 104);
  assert.equal(GREYBOX_V3_BUILDINGS.length, 12);

  for (const b of GREYBOX_V3_BUILDINGS) {
    const innerW = b.w - GREYBOX_V3_BOUNDS.wallThickness * 2;
    const innerD = b.d - GREYBOX_V3_BOUNDS.wallThickness * 2;
    assert.ok(innerW >= 5.5, `${b.id} 室内净宽 ${innerW.toFixed(2)}m < 5.5m`);
    assert.ok(innerD >= 5.5, `${b.id} 室内净深 ${innerD.toFixed(2)}m < 5.5m`);
    assert.ok(b.h >= 3.4, `${b.id} 室内净高 ${b.h}m < 3.4m`);
    const doors = b.openings.filter((o) => o.kind !== 'window');
    assert.ok(doors.length >= 1, `${b.id} 必须至少具备 1 个可进门洞`);
    assert.ok(doors.every((d) => d.width >= 1.8 && d.height >= 2.6), `${b.id} 门洞尺寸不满足 >=1.8×2.6m`);
    if (b.id.startsWith('E')) {
      assert.ok(Math.abs(b.rotDeg) >= 5 && Math.abs(b.rotDeg) <= 15, `${b.id} 依山偏角应在 5°~15° 内`);
    }
    const segs = buildHollowWallSegments(b.w, b.d, b.h, GREYBOX_V3_BOUNDS.wallThickness, b.openings);
    assert.ok(segs.length >= 4, `${b.id} 空心墙段应完整生成`);
  }

  for (let i = 0; i < GREYBOX_V3_BUILDINGS.length; i += 1) {
    for (let j = i + 1; j < GREYBOX_V3_BUILDINGS.length; j += 1) {
      const a = GREYBOX_V3_BUILDINGS[i];
      const b = GREYBOX_V3_BUILDINGS[j];
      assert.equal(
        polygonsOverlapSat(obbCorners(a), obbCorners(b)),
        false,
        `地上旋转建筑 ${a.id} 与 ${b.id} 严禁 OBB 重叠`
      );
    }
  }

  // 东大门嵌崖 4m + 主路距微曲排洪沟 >= 24.0m
  assert.equal(GREYBOX_V3_LANDMARKS.eastGate.cliffEmbedMeters, 4.0);
  let minRoadGullyDist = Infinity;
  for (let x = 44; x <= 115; x += 1) {
    const d = Math.abs(GREYBOX_V3_LANDMARKS.mainRoad.centerZ - sampleGullyCenterZ(x));
    if (d < minRoadGullyDist) minRoadGullyDist = d;
  }
  assert.ok(minRoadGullyDist >= 24.0, `主路距微曲排洪沟中心距应 >=24m，实测 ${minRoadGullyDist.toFixed(2)}m`);
});

test('TC-GBV3-02 地下 U1~U5 贯通迷宫 + 4 处 1:1 垂直投影对齐（误差 <= 0.01m）+ 交互闭环', () => {
  assert.equal(GREYBOX_V3_UNDERGROUND_ROOMS.length, 7);
  const u4 = GREYBOX_V3_UNDERGROUND_ROOMS.find((r) => r.id === 'U4');
  assert.deepEqual([u4.w, u4.d, u4.h], [20, 20, 5.8]);
  const corr = GREYBOX_V3_UNDERGROUND_ROOMS.find((r) => r.id === 'U3_U4');
  assert.ok(corr.openings.some((o) => o.side === 'E' && o.kind === 'peek_grate'), 'U3->U4 东墙必须含 U5 窥视格栅');

  // 4 处垂直投影对齐（与规格真源误差 strictly <= 0.01m）
  const expected = [
    ['shaft_1_b01_u1', 58.0, 79.5],
    ['shaft_2_e05_u3', 98.0, 79.0],
    ['shaft_3_northbank_u5', 99.0, 64.0],
    ['skylight_u4_wasteslope', 104.0, 40.0],
  ];
  assert.equal(GREYBOX_V3_VERTICAL_ALIGNMENTS.length, 4);
  for (const [id, ex, ez] of expected) {
    const al = GREYBOX_V3_VERTICAL_ALIGNMENTS.find((a) => a.id === id);
    assert.ok(al, `缺少垂直对齐点 ${id}`);
    assert.ok(Math.hypot(al.x - ex, al.z - ez) <= 0.01, `${id} 投影误差超出 0.01m`);
  }
  assert.ok(Math.hypot(u4.x - 104.0, u4.z - 40.0) <= 0.01, 'U4 Boss 厅中心必须与东南荒坡天窗井 1:1 重合');

  // 交互探针与高度采样验证
  assert.equal(findNearestGreyboxV3Interaction(58, 1.6, 79.5, 'aboveground')?.id, 'enter_shaft_1_b01_u1');
  assert.equal(findNearestGreyboxV3Interaction(99, -7.2, 64, 'underground')?.id, 'exit_shaft_3_northbank_u5');
  assert.equal(
    findNearestGreyboxV3Interaction(GREYBOX_V3_LANDMARKS.b05Ladder.x, 0.8, GREYBOX_V3_LANDMARKS.b05Ladder.z, 'aboveground')?.id,
    'b05_climb_up'
  );
  assert.equal(findNearestGreyboxV3Interaction(103, -8.0, 50, 'underground')?.id, 'toggle_u4_u5_door');
  assert.equal(sampleGreyboxV3GroundY(104, 40, 'underground'), -8.0);
  assert.equal(sampleGreyboxV3GroundY(58, 76, 'aboveground'), 1.6);
});

test('TC-GBV3-03 6 机位预设、startGreyboxV3.bat 规范、KISS <= 420L 与默认 v0.5.3.0 零回归隔离', () => {
  assert.equal(GREYBOX_V3_CAMERA_PRESETS.length, 6);
  const expectedFiles = [
    'GB_00_high_aerial_valley.png',
    'GB_01_main_street_plaza_pov.png',
    'GB_02_east_gate_b05_and_grate.png',
    'GB_03_north_to_south_curved_gully.png',
    'GB_04_underground_u2_u3_ratnest_vista1.png',
    'GB_05_underground_u4_boss_hall_skylight_vista2.png',
  ];
  assert.deepEqual(GREYBOX_V3_CAMERA_PRESETS.map((p) => p.file), expectedFiles);

  // startGreyboxV3.bat 纯 CRLF / 0 BOM / 0 盘符
  const batBuf = fs.readFileSync(path.join(PROJECT_ROOT, 'startGreyboxV3.bat'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGreyboxV3.bat 禁 UTF-8 BOM');
  const batTxt = batBuf.toString('utf8');
  assert.equal(/(?<!\r)\n/.test(batTxt), false, 'startGreyboxV3.bat 必须纯 CRLF');
  assert.equal(/[A-Za-z]:\\/.test(batTxt), false, 'startGreyboxV3.bat 禁硬编码盘符');
  assert.equal(batTxt.includes('scene=steelbone_v3_greybox'), true);

  // src/main.js 零侵入隔离默认 v0.5.3.0
  const mainSrc = readText('src/main.js');
  assert.equal(mainSrc.includes("const APP_VERSION = '0.5.3.0';"), true);
  assert.equal(mainSrc.includes("urlParams?.get('scene') === 'steelbone_v3_greybox'"), true);
  assert.equal(mainSrc.includes('!window.__FT_RELEASE_BUNDLE__'), true);

  // src/world/greybox-v3/ 全部模块严格 <= 420L 且 0 空 catch {}
  for (const rel of [
    'src/world/greybox-v3/SteelboneV3GreyboxSpec.js',
    'src/world/greybox-v3/GreyboxV3CheckerMaterialFactory.js',
    'src/world/greybox-v3/SteelboneV3GreyboxBuilder.js',
    'src/world/greybox-v3/SteelboneV3GreyboxSandboxApp.js',
  ]) {
    const txt = readText(rel);
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= 420, `${rel} 行数 ${lines} 超出 420L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `${rel} 严禁空 catch {}`);
  }
});

test('TC-GBV3-04 热修回归：GB-01 Three.js 右手系手性严格无镜像 + GB-02 默认无编辑器遮挡 + GB-03 B05梯让门洞 + GB-04 天窗开放光柱', () => {
  // GB-01：planToWorldZ(z) = 104 - z 往返无损，rotY = +rotDeg*PI/180
  assert.equal(planToWorldZ(0), 104);
  assert.equal(planToWorldZ(104), 0);
  assert.equal(worldToPlanZ(planToWorldZ(53)), 53);
  assert.ok(Math.abs(planRotDegToWorldRotY(12) - (12 * Math.PI) / 180) < 1e-6);

  // 用 Three.js 右手系相机基向量 right = normalize(cross(forward, up(0,1,0))) 逐机位严验左右手性！
  const camRight = (preset) => {
    const fx = preset.lookAt[0] - preset.pos[0];
    const fz = planToWorldZ(preset.lookAt[2]) - planToWorldZ(preset.pos[2]);
    // forward × (0,1,0) = (-fz, 0, fx)
    const len = Math.hypot(-fz, fx) || 1;
    return { rx: -fz / len, rz: fx / len };
  };
  const sideDot = (preset, targetPlanX, targetPlanZ) => {
    const { rx, rz } = camRight(preset);
    const dx = targetPlanX - preset.lookAt[0];
    const dz = planToWorldZ(targetPlanZ) - planToWorldZ(preset.lookAt[2]);
    return dx * rx + dz * rz;
  };

  // GB_00 俯瞰全谷：北坟在上、红东门(118,53) 严格在画面右侧 (>0)
  const gb00 = GREYBOX_V3_CAMERA_PRESETS.find((p) => p.id === 'GB_00');
  assert.ok(sideDot(gb00, 118, 53) > 30, 'GB_00 东大门必须严格位于画面右侧');
  // GB_02 望东门：B05(110,62) 严格在左 (<0)，东南天窗井(104,40) 严格在右 (>0)
  const gb02 = GREYBOX_V3_CAMERA_PRESETS.find((p) => p.id === 'GB_02');
  assert.ok(sideDot(gb02, 110, 62) < -5, 'GB_02 望东门时 B05 哨塔必须严格在左');
  assert.ok(sideDot(gb02, 104, 40) > 5, 'GB_02 望东门时东南天窗铁栅井必须严格在右');
  // GB_01 西望广场：B01(58,76) 在右 (>0)，B04(78,41) 在左 (<0)
  const gb01 = GREYBOX_V3_CAMERA_PRESETS.find((p) => p.id === 'GB_01');
  assert.ok(sideDot(gb01, 58, 76) > 5, 'GB_01 西望广场时 B01 必须在右侧');
  assert.ok(sideDot(gb01, 78, 41) < -5, 'GB_01 西望广场时 B04 必须在左侧');
  // GB_04 北望 VISTA-1：西高台(87.8,79) 在左 (<0)，②井(98,79) 在右 (>0)
  const gb04 = GREYBOX_V3_CAMERA_PRESETS.find((p) => p.id === 'GB_04');
  assert.ok(sideDot(gb04, 87.8, 79) < -2, 'GB_04 北望 VISTA-1 时西高台必须在左侧');
  assert.ok(sideDot(gb04, 98, 79) > 1, 'GB_04 北望 VISTA-1 时 ② 通风井必须在右侧');

  // GB-02：默认不自动弹出 FTEditor/Stats（需 F1/F2 或 ?ftEditor=1）且地下标签 <= 2.2m
  const appSrc = readText('src/world/greybox-v3/SteelboneV3GreyboxSandboxApp.js');
  assert.equal(appSrc.includes("get('ftEditor') === '1'"), true);
  assert.equal(appSrc.includes("e.code === 'F1' || e.code === 'F2'"), true);
  const builderSrc = readText('src/world/greybox-v3/SteelboneV3GreyboxBuilder.js');
  assert.equal(builderSrc.includes('scaleW: isUnder ? 2.0 : 2.8'), true);

  // GB-03：B05 铁梯移出西门洞 [-1.1,+1.1] 贴实墙
  assert.ok(Math.abs(GREYBOX_V3_LANDMARKS.b05Ladder.localZ) > 1.5, 'B05 铁梯必须完全避开西门洞');

  // GB-04：U4 天窗开放光柱 + 天光背板 + 铁栅条
  assert.equal(builderSrc.includes('new THREE.CylinderGeometry(2.05, 3.05, 5.8, 16, 1, true)'), true);
  assert.equal(builderSrc.includes("skyCapMesh.name = 'GreyboxV3_U4_SkylightGlowPlane'"), true);
});

test('TC-GBV3-05 R1热修回归：GB-05 F1工作台参数 + GB-06 E01(+12°)室内相机零侵入 + GB-07 U1→U2-A 步进 0 阻挡', () => {
  // GB-05：GreyboxV3EditorBridge 必须传 threeScene / threeCamera / canvas / enableUnityWorkspace
  const bridgeSrc = readText('src/editor/GreyboxV3EditorBridge.ft-editor.dev.js');
  assert.equal(bridgeSrc.includes('threeScene: scene'), true);
  assert.equal(bridgeSrc.includes('threeCamera: camera'), true);
  assert.equal(bridgeSrc.includes('enableUnityWorkspace: true'), true);
  assert.equal(bridgeSrc.includes('canvas: renderer?.domElement'), true);
  const appSrc = readText('src/world/greybox-v3/SteelboneV3GreyboxSandboxApp.js');
  assert.equal(appSrc.includes('statisticsOverlay?.update'), true);

  // GB-06：E01(+12°) 及全部 12 栋室内中心与 1.8m 环绕采样点严禁落入任何旋转墙体微 AABB，且室内臂长收敛 <=2.6m
  const wallBoxes = buildRotatedBuildingCameraColliders();
  assert.ok(wallBoxes.length >= 60, '12 栋旋转墙体应细分为紧凑微 AABB');
  const e01 = GREYBOX_V3_BUILDINGS.find((b) => b.id === 'E01');
  assert.equal(isInsideAnyGreyboxBuilding(e01.x, e01.z)?.id, 'E01');
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const px = e01.x + Math.cos(rad) * 1.8;
    const pz = e01.z + Math.sin(rad) * 1.8;
    const wz = planToWorldZ(pz);
    const py = e01.baseY + 1.32;
    const hitBox = wallBoxes.find((box) => px >= box.minX && px <= box.maxX && wz >= box.minZ && wz <= box.maxZ && py >= box.minY && py <= box.maxY);
    assert.equal(hitBox, undefined, `E01 室内 1.8m 采样点 (${px.toFixed(2)}, ${pz.toFixed(2)}) 严禁落入墙体 AABB`);
  }
  assert.equal(appSrc.includes('const targetDist = indoorBuilding ? 2.35'), true);

  // GB-07：U1 (58.5, 79.5) → 南拱门 (62.2, 74.0) → 过渡转角 (62.2, 71.0) → U2-A (75.5, 71.0) 连续步进 blockedCount === 0
  const colliders = createGreyboxV3BuildingColliders();
  const state = { layer: 'underground', eastGateOpen: false, u5DoorOpen: false, player: { x: 58.5, y: -6.0, z: 79.5 } };
  const pathPts = [
    [58.5, 79.5], [60.5, 77.5], [62.2, 75.5], [62.2, 74.0], [62.2, 72.5], [62.2, 71.0],
    [64.0, 71.0], [65.5, 71.0], [68.0, 71.0], [72.0, 71.0], [75.5, 71.0],
  ];
  let blockedCount = 0;
  for (const [px, pz] of pathPts) {
    if (isGreyboxV3PointBlocked(px, pz, state, colliders)) blockedCount += 1;
  }
  assert.equal(blockedCount, 0, `U1→U2-A 主水道管廊直通路径 blockedCount 必须 === 0，实测 ${blockedCount}`);
});

test('TC-GBV3-06 Step 2.1 原画级建筑体块白模升级：全模块 <=420L / 7.2m高脚B05 / 12栋多坡屋顶 / 阶梯斜崖 / 东门防线 / 地下拱肋与U4井字梁', () => {
  // 全目录（含 Step 2.1 拆分模块）严格 <=420L 且 0 空 catch {}
  const dir = path.join(PROJECT_ROOT, 'src/world/greybox-v3');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 7, `src/world/greybox-v3 应完成模块化拆分（>=7 文件），实测 ${files.length}`);
  for (const f of files) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= 420, `src/world/greybox-v3/${f} 行数 ${lines} 超出 420L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `src/world/greybox-v3/${f} 严禁空 catch {}`);
  }

  // 12 栋全部具备明确原画屋顶/结构类型，B05 总高 7.2m 且二层平台 4.2m
  const b05 = GREYBOX_V3_BUILDINGS.find((b) => b.id === 'B05');
  assert.equal(b05.roofType, 'watchtower');
  assert.ok(b05.totalHeight >= 7.2, `B05 哨塔总高应 >=7.2m，实测 ${b05.totalHeight}`);
  assert.equal(sampleGreyboxV3GroundY(b05.x, b05.z, 'aboveground', 4.5), b05.baseY + 4.2);
  assert.equal(GREYBOX_V3_BUILDINGS.find((b) => b.id === 'B01').roofTires, 3);
  assert.equal(GREYBOX_V3_BUILDINGS.find((b) => b.id === 'B02').roofType, 'open_truss');
  assert.equal(GREYBOX_V3_BUILDINGS.find((b) => b.id === 'B04').roofType, 'tent');
  assert.equal(GREYBOX_V3_BUILDINGS.find((b) => b.id === 'E06').hasRamp, true);
  assert.ok(GREYBOX_V3_BUILDINGS.every((b) => Boolean(b.roofType)), '12 栋建筑均须声明 roofType');

  // 山坡台地高差拉开（广场 0m -> B01 1.6m -> 后排民居 3.2~3.4m -> 北坡 17 坟台 >=4.8m）
  assert.ok(GREYBOX_V3_BUILDINGS.find((b) => b.id === 'E01').baseY >= 3.0);
  assert.ok(GREYBOX_V3_LANDMARKS.northCemetery.baseY >= 4.4);
  assert.ok(GREYBOX_V3_LANDMARKS.gullyDepth <= -0.8);
  assert.ok(GREYBOX_V3_LANDMARKS.eastGate.height >= 5.6);

  // 源码级核验阶梯斜崖 / 6m 格栅东门 / 地下拱肋与 U4 井字粗梁
  const envSrc = readText('src/world/greybox-v3/GreyboxV3EnvironmentBuilder.js');
  const underSrc = readText('src/world/greybox-v3/GreyboxV3UndergroundBuilder.js');
  assert.equal(envSrc.includes('pushTieredCliffBand'), true);
  assert.equal(envSrc.includes('GreyboxV3_EastGateSandbags_1DC'), true);
  assert.equal(underSrc.includes('GreyboxV3_UndergroundWallsAndRibs_1DC'), true);
  assert.equal(underSrc.includes('GreyboxV3_UndergroundPipesAndIronBars_1DC'), true);
});

test('TC-GBV3-07 决策#95 战线3A v3.2 功能白盒：3条攀爬制高点可达 / 1.15m&2.3m掩体与主视线 / 4类[G]语义区与16拾取点 / Synty锚点0重叠0堵门', () => {
  // 1) 行数纪律：GreyboxV3LevelSemantics <= 360L，全目录 11 文件全部 <= 420L 且 0 空 catch
  const dir = path.join(PROJECT_ROOT, 'src/world/greybox-v3');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 10, `v3.2 应包含完整功能白盒模块，实测 ${files.length}`);
  for (const f of files) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= 420, `${f} 行数 ${lines} 超出 420L`);
    if (f === 'GreyboxV3LevelSemantics.js') assert.ok(lines <= 360, `${f} 行数 ${lines} 超出 360L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `${f} 严禁空 catch {}`);
  }

  // 2) 3 条立体可攀爬制高点动线：每级落脚宽 >= 1.2m，相邻台距 <= 2.2m，且 B01 货箱阶梯可真步升至 6.15m 屋顶再连通 6.45m E03
  assert.equal(GREYBOX_V32_CLIMB_ROUTES.length, 3);
  for (const p of GREYBOX_V32_CLIMB_PLATFORMS) {
    assert.ok(Math.min(p.w, p.d) >= 1.2, `攀爬台 ${p.id} 落脚宽 ${Math.min(p.w, p.d)}m < 1.2m`);
  }
  const b01Chain = [
    [65.8, 73.2], [65.8, 75.0], [65.8, 76.8], [65.6, 78.6], [64.2, 78.6],
    [63.2, 75.0], [58.0, 72.2], [52.4, 75.2], [47.4, 77.6], [40.6, 77.8],
  ];
  let curY = 1.6;
  for (const [px, pz] of b01Chain) {
    const nextY = sampleGreyboxV32WalkableY(px, pz, 'aboveground', curY);
    assert.ok(nextY - curY <= 0.95, `攀爬单级高差过大 (${curY} -> ${nextY})`);
    curY = nextY;
  }
  assert.ok(curY >= 6.4, `沿 B01 货箱阶梯→屋顶→西栈道应连通 E03 高台 (>=6.4m)，实测 ${curY}`);

  // 3) 交火掩体精准尺寸 (1.15m / 2.30m) + 6~10m 推线间距 + 东门首帧主视线走廊 (z∈[51.3,54.7]) 零全身遮挡
  const halfCovers = GREYBOX_V32_COMBAT_COVERS.filter((c) => c.kind === 'half');
  const fullCovers = GREYBOX_V32_COMBAT_COVERS.filter((c) => c.kind === 'full');
  assert.ok(halfCovers.length >= 8 && halfCovers.every((c) => c.h === 1.15));
  assert.ok(fullCovers.length >= 4 && fullCovers.every((c) => c.h === 2.30));
  const roadCovers = GREYBOX_V32_COMBAT_COVERS.filter((c) => c.zone === 'main_road' || c.zone === 'plaza');
  for (const c of roadCovers) {
    let minDist = Infinity;
    for (const o of roadCovers) {
      if (o.id === c.id) continue;
      const d = Math.hypot(c.x - o.x, c.z - o.z);
      if (d < minDist) minDist = d;
    }
    assert.ok(minDist >= 5.5 && minDist <= 10.5, `主路/广场掩体 ${c.id} 最近邻间距 ${minDist.toFixed(2)}m 超出 6~10m 节奏区间`);
    if (c.kind === 'full' && c.x >= 68 && c.x <= 116) {
      assert.ok(c.z < 51.0 || c.z > 55.0, `全身掩体 ${c.id} 严禁侵入东门→老井首帧主视线走廊`);
    }
  }

  // 4) 4 类关卡语义区完整 + 16 探索点覆盖 12 屋+屋顶+地下且可 [E] 拾取
  assert.ok(getGreyboxV32InteractHotzones().length >= 25);
  assert.ok(GREYBOX_V32_ENEMY_SPAWNS.length >= 7);
  assert.ok(GREYBOX_V32_SIGHTLINES.length >= 5);
  assert.equal(GREYBOX_V32_LOOT_NODES.length, 16);
  assert.equal(GREYBOX_V32_LOOT_NODES.filter((n) => n.category === 'indoor').length, 12);
  assert.ok(GREYBOX_V32_LOOT_NODES.some((n) => n.category === 'rooftop'));
  assert.ok(GREYBOX_V32_LOOT_NODES.some((n) => n.category === 'underground'));
  const roofHit = findNearestV32ExtraInteraction(58.0, 6.15, 72.2, 'aboveground', { collectedLootIds: new Set() });
  assert.equal(roofHit?.lootNode?.id, 'loot_roof_b01');

  // 5) Synty 标准吸附锚点导出与校验（0 重叠 / 0 悬空 / 0 堵门）
  const anchorBundle = exportGreyboxV3ModuleAnchors();
  assert.equal(anchorBundle.schema, 'ft.greybox.module-anchors.v1');
  assert.equal(anchorBundle.anchors.filter((a) => a.role === 'building').length, 12);
  assert.equal(anchorBundle.anchors.filter((a) => a.role === 'underground_room').length, 7);
  const check = validateGreyboxV3Anchors(anchorBundle);
  assert.equal(check.ok, true, `锚点校验失败: ${check.issues.join(', ')}`);
});
