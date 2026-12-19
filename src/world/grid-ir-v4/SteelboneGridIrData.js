// SteelboneGridIrData.js — 决策 #96 战线3C（钢骨村 v3.4 单一 FTSceneGridIR v1.0 三层稀疏 JSON 真源，<= 320L）。
// 零 DOM / 零 Three.js 依赖：严格符合 L0(2.5m) + L1(0.1m) + L2(0.01m) 规范，一份 JSON 经 @ft/common/scene-grid-ir 四路零分歧编译。

import {
  compileSceneGridIR,
  createSceneGridIRTemplate,
  validateL0Connectivity,
  validateSceneGridIR,
} from '@ft/common/scene-grid-ir/index.js';

function pushCellRect(cells, gx0, gx1, gz0, gz1, type, skipSet = null) {
  for (let gx = gx0; gx <= gx1; gx += 1) {
    for (let gz = gz0; gz <= gz1; gz += 1) {
      const k = `${gx},${gz}`;
      if (skipSet && skipSet.has(k)) continue;
      cells.push([gx, gz, type]);
    }
  }
}

/**
 * 构建钢骨村 v3.4 权威 FTSceneGridIR v1.0 三层稀疏场景 JSON（单位 L0=2.5m，世界覆盖 [-40..40]×[-30..30]m）。
 */
export function buildSteelboneGridIR() {
  const ir = createSceneGridIRTemplate({
    sceneId: 'steelbone_grid_ir_v34',
    unitMeters: 2.5,
    bounds: { minGridX: -16, maxGridX: 16, minGridZ: -12, maxGridZ: 12 },
  });

  // ==================== 1. L0_Macro（2.5m 分层平地切片：地上广场街区 + B01 屋顶高台 + 地下双室溶洞） ====================
  const abvCells = [];
  const usedAbv = new Set();
  const addAbv = (gx0, gx1, gz0, gz1, type) => {
    for (let gx = gx0; gx <= gx1; gx += 1) {
      for (let gz = gz0; gz <= gz1; gz += 1) {
        const k = `${gx},${gz}`;
        if (usedAbv.has(k)) continue;
        usedAbv.add(k);
        abvCells.push([gx, gz, type]);
      }
    }
  };

  // 核心可通行街区：东大门入口 (+14,0) -> 主干道 -> 中心老井广场 (-6..+6, -3..+3) -> 周边院落
  addAbv(6, 14, -1, 1, 'road');             // 东大门主干道
  addAbv(-7, 5, -3, 3, 'plaza');            // 中心老井广场与交火区
  // B01 周村长老宅（北侧 [-5..-1, -8..-5]，南门洞 (-3,-4) 敞通，外墙东侧 gx=0 可贴墙攀爬！）
  addAbv(-3, -3, -4, -4, 'door');
  addAbv(-5, -1, -8, -5, 'room');
  addAbv(0, 2, -8, -4, 'road');             // B01 东侧外墙走道与攀爬箱梯区（用于实测贴墙 360° 0 穿镜！）
  // B04 陈姐诊所（南侧 [1..5, 5..7]，北门洞 (3,4)）
  addAbv(3, 3, 4, 4, 'door');
  addAbv(1, 5, 5, 7, 'room');
  // B02 罗拓修械棚（西侧 [-11..-8, -2..2]，东敞口 (-7,0)）
  addAbv(-11, -8, -2, 2, 'room');
  // B05 哨塔庭院（东北 [7..10, -6..-3]）+ 联通通道
  addAbv(6, 10, -6, -2, 'plaza');
  // 东侧防线外围与南侧排洪沟（gully 不可通行，双桥可通行）
  addAbv(-6, -5, 4, 8, 'road');             // 西木桥联通南岸
  addAbv(-10, -7, 6, 8, 'room');            // 南岸 E06 小院
  addAbv(-12, 12, 8, 9, 'gully');           // 南侧微曲排洪沟
  // 北/西/东外围马蹄断崖墙体标记（供 L0 视野图与 Marching Squares 等高线提取）
  addAbv(-14, 14, -11, -10, 'cliff');
  addAbv(-14, -13, -9, 9, 'cliff');
  addAbv(13, 14, -9, -2, 'cliff');
  addAbv(13, 14, 2, 8, 'cliff');

  // 层 2：B01 屋顶高台 (+3.5m)
  const roofCells = [];
  pushCellRect(roofCells, -5, -1, -8, -5, 'shortcut');

  // 层 3：地下双室巨鼠溶洞 (-7.5m：A 室鼠群外巢 -> 有机弯曲坑道 -> B 室 20m 巨鼠 Boss 溶洞)
  const caveCells = [];
  const usedCave = new Set();
  const addCave = (gx0, gx1, gz0, gz1, type) => {
    for (let gx = gx0; gx <= gx1; gx += 1) {
      for (let gz = gz0; gz <= gz1; gz += 1) {
        const k = `${gx},${gz}`;
        if (usedCave.has(k)) continue;
        usedCave.add(k);
        caveCells.push([gx, gz, type]);
      }
    }
  };
  addCave(-5, -1, -8, -5, 'underground');   // 洞室 A：B01 下方缓冲溶洞
  addCave(0, 4, -6, -5, 'underground');     // 联通弯道
  addCave(4, 10, -5, 1, 'underground');     // 洞室 B：巨鼠母巢溶洞厅
  addCave(9, 10, -7, -6, 'shortcut');       // U5 战后单向回返出口通道

  ir.L0_Macro.layers.push(
    { layerId: 'aboveground_plaza', yMeters: 0.0, cells: abvCells },
    { layerId: 'aboveground_b01_roof', yMeters: 3.6, cells: roofCells },
    { layerId: 'underground_rat_cave', yMeters: -7.5, cells: caveCells }
  );

  ir.L0_Macro.verticalLinks.push(
    { id: 'link_b01_east_climb', type: 'climb', from: { layerId: 'aboveground_plaza', gx: 0, gz: -6 }, to: { layerId: 'aboveground_b01_roof', gx: -1, gz: -6 }, oneWay: false, cost: 1.4 },
    { id: 'link_b01_cave_shaft', type: 'ladder', from: { layerId: 'aboveground_plaza', gx: -3, gz: -7 }, to: { layerId: 'underground_rat_cave', gx: -3, gz: -7 }, oneWay: false, cost: 2.0 },
    { id: 'link_cave_east_exit', type: 'stairs', from: { layerId: 'underground_rat_cave', gx: 9, gz: -6 }, to: { layerId: 'aboveground_plaza', gx: 9, gz: -6 }, oneWay: true, cost: 1.8 }
  );

  ir.L0_Macro.anchors.push(
    { id: 'east_gate_spawn', type: 'spawn', layerId: 'aboveground_plaza', gx: 12, gz: 0, metadata: { label: '东大门入口' } },
    { id: 'main_road_mid', type: 'waypoint', layerId: 'aboveground_plaza', gx: 5, gz: 0, metadata: { label: '主街掩体线' } },
    { id: 'old_well_plaza', type: 'waypoint', layerId: 'aboveground_plaza', gx: -1, gz: 0, metadata: { label: '老井中心广场' } },
    { id: 'b01_climb_entry', type: 'waypoint', layerId: 'aboveground_plaza', gx: 0, gz: -6, metadata: { label: 'B01 东侧攀爬点' } },
    { id: 'b01_rooftop_vantage', type: 'loot', layerId: 'aboveground_b01_roof', gx: -3, gz: -6, metadata: { label: 'B01 屋顶瞭望箱' } },
    { id: 'cave_shaft_entry', type: 'waypoint', layerId: 'aboveground_plaza', gx: -3, gz: -7, metadata: { label: 'B01 地下溶洞梯井' } },
    { id: 'cave_chamber_a', type: 'enemy_spawn', layerId: 'underground_rat_cave', gx: -2, gz: -6, metadata: { label: '鼠巢前洞室' } },
    { id: 'cave_boss_chamber', type: 'boss', layerId: 'underground_rat_cave', gx: 7, gz: -2, metadata: { label: '巨鼠溶洞 Boss 厅' } }
  );

  // ==================== 2. L1_Region（0.1m 局部细化：Synty 模块吸附 + 掩体 + 门洞 + 3D SDF 有机崖洞） ====================
  ir.L1_Region.regions.steelbone_core = {
    layerId: 'aboveground_plaza',
    doorways: [
      { id: 'dw_b01_south', position: [-7.5, 0, -10.2], yawDeg: 0, clearWidthMeters: 2.6, clearHeightMeters: 2.8 },
      { id: 'dw_b04_north', position: [7.5, 0, 10.4], yawDeg: 180, clearWidthMeters: 2.4, clearHeightMeters: 2.6 },
      { id: 'dw_east_gate', position: [30.0, 0, 0.0], yawDeg: 90, clearWidthMeters: 6.4, clearHeightMeters: 4.5 },
    ],
    // 半身 1.15m / 全身 2.30m 交火掩体（全身掩体标记 blockNavCell:true，实证 AI A* 绕行掩体！）
    covers: [
      { id: 'cov_road_half_1', heightClass: 'half', heightMeters: 1.15, widthMeters: 2.6, depthMeters: 0.9, position: [20.0, 0, 3.6], yawDeg: 0, blockNavCell: false },
      { id: 'cov_road_full_1', heightClass: 'full', heightMeters: 2.30, widthMeters: 2.4, depthMeters: 1.4, position: [15.0, 0, -2.5], yawDeg: 8, blockNavCell: true },
      { id: 'cov_road_half_2', heightClass: 'half', heightMeters: 1.15, widthMeters: 2.6, depthMeters: 0.9, position: [10.0, 0, 3.4], yawDeg: -6, blockNavCell: false },
      { id: 'cov_plaza_full_2', heightClass: 'full', heightMeters: 2.30, widthMeters: 2.4, depthMeters: 1.4, position: [2.5, 0, -5.0], yawDeg: -5, blockNavCell: true },
      { id: 'cov_plaza_half_3', heightClass: 'half', heightMeters: 1.15, widthMeters: 2.6, depthMeters: 0.9, position: [-5.0, 0, 4.2], yawDeg: 5, blockNavCell: false },
      { id: 'cov_plaza_full_3', heightClass: 'full', heightMeters: 2.30, widthMeters: 2.4, depthMeters: 1.4, position: [-12.5, 0, -2.5], yawDeg: 10, blockNavCell: true },
    ],
    // Synty 54 件商业模块 1:1 吸附（由编译器按 synty-boundaries.json minY 自动贴地 + 生成 cameraAntiClipShells 防穿墙！）
    syntySnaps: [
      // B01 外墙（由编译器按 synty-boundaries.json 实模 visualAabb 生成紧贴的 cameraAntiClipShells，使用内嵌核心 whiteboxSize 规避中台 double-rotate 悬挑！）
      { id: 'b01_wall_east', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x2_01', position: [-1.2, 0, -11.3], yawDeg: 90, scale: [2.05, 1.25, 1.6], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b01_wall_west', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x2_01', position: [-13.8, 0, -11.3], yawDeg: 90, scale: [2.05, 1.25, 1.6], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b01_wall_north', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x2_01', position: [-13.8, 0, -21.5], yawDeg: 0, scale: [2.52, 1.25, 1.6], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b01_wall_south_l', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x1_02', position: [-13.8, 0, -11.3], yawDeg: 0, scale: [1.9, 1.25, 1.6], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b01_wall_south_r', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Concrete_x1_02', position: [-6.0, 0, -11.3], yawDeg: 0, scale: [1.9, 1.25, 1.6], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b01_climb_crate1', assetId: 'apocalypse/SM_Prop_Crate_Large_02', position: [0.8, 0, -14.0], yawDeg: 0, scale: [1.2, 1.35, 1.8], whiteboxSize: [0.4, 0.8, 0.4] },
      { id: 'b01_climb_crate2', assetId: 'apocalypse/SM_Prop_Crate_Large_02', position: [0.8, 1.1, -16.2], yawDeg: 0, scale: [1.2, 1.5, 1.8], whiteboxSize: [0.4, 0.8, 0.4] },
      // B04 检疫军用帐篷诊所
      { id: 'b04_clinic_tent', assetId: 'apocalypse/SM_Bld_Quarantine_Tent_01', position: [7.5, 0, 15.0], yawDeg: 90, scale: [1.25, 1.25, 1.35], whiteboxSize: [0.4, 3.6, 0.4] },
      // B02 西侧敞开式集装箱修械棚
      { id: 'b02_workshop_back', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Container_x2_01', position: [-28.5, 0, 5.5], yawDeg: 90, scale: [2.2, 1.35, 1.4], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b02_workshop_n', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Container_x2_01', position: [-28.5, 0, -5.5], yawDeg: 0, scale: [2.0, 1.35, 1.4], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b02_workshop_s', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Container_x2_01', position: [-28.5, 0, 5.5], yawDeg: 0, scale: [2.0, 1.35, 1.4], whiteboxSize: [0.3, 3.6, 0.3] },
      // 东大门防线翼墙 + 铁丝网 + 警戒门框
      { id: 'eg_wing_n', assetId: 'apocalypse/SM_Bld_Industrial_Beam_Fence_01', position: [30.5, 0, -7.2], yawDeg: 90, scale: [2.2, 1.05, 1.0], whiteboxSize: [0.3, 4.5, 0.3] },
      { id: 'eg_wing_s', assetId: 'apocalypse/SM_Bld_Industrial_Beam_Fence_01', position: [30.5, 0, 7.2], yawDeg: 90, scale: [2.2, 1.05, 1.0], whiteboxSize: [0.3, 4.5, 0.3] },
      { id: 'eg_wire_n', assetId: 'apocalypse/SM_Prop_Wall_Quarantine_BarbedWire_02', position: [30.6, 5.2, -7.2], yawDeg: 0, scale: [1.0, 1.1, 1.6], solid: false },
      { id: 'eg_wire_s', assetId: 'apocalypse/SM_Prop_Wall_Quarantine_BarbedWire_02', position: [30.6, 5.2, 7.2], yawDeg: 0, scale: [1.0, 1.1, 1.6], solid: false },
      // B05 东北哨塔工业结构 + 废车/沙袋交火掩体实模
      { id: 'b05_watchtower_base', assetId: 'apocalypse/SM_Bld_Bunker_Wall_Metal_Door_x2_01', position: [21.5, 0, -11.5], yawDeg: 0, scale: [1.4, 1.3, 1.2], whiteboxSize: [0.3, 3.6, 0.3] },
      { id: 'b05_tower_house', assetId: 'apocalypse/SM_Bld_House_01', position: [22.0, 0, -17.0], yawDeg: 180, scale: [0.58, 0.72, 0.58], whiteboxSize: [0.4, 4.0, 0.4] },
      { id: 'cov_vis_car1', assetId: 'apocalypse/SM_Prop_Car_Wrecked_Stack_01', position: [15.0, 0, -2.5], yawDeg: 98, scale: [0.95, 1.02, 0.62], whiteboxSize: [2.4, 2.3, 1.4] },
      { id: 'cov_vis_car2', assetId: 'apocalypse/SM_Prop_Car_Wrecked_Rusted_01', position: [2.5, 0, -5.0], yawDeg: 85, scale: [0.95, 1.32, 0.62], whiteboxSize: [2.4, 2.3, 1.4] },
      { id: 'cov_vis_car3', assetId: 'apocalypse/SM_Prop_Car_Wrecked_Stack_01', position: [-12.5, 0, -2.5], yawDeg: 100, scale: [0.95, 1.02, 0.62], whiteboxSize: [2.4, 2.3, 1.4] },
      { id: 'cov_vis_sb1', assetId: 'apocalypse/SM_Prop_Sandbag_Wall_03', position: [20.0, 0, 3.6], yawDeg: 0, scale: [0.52, 0.9, 0.42], whiteboxSize: [2.6, 1.15, 0.9] },
      { id: 'cov_vis_sb2', assetId: 'apocalypse/SM_Prop_Sandbag_Wall_03', position: [10.0, 0, 3.4], yawDeg: -6, scale: [0.52, 0.9, 0.42], whiteboxSize: [2.6, 1.15, 0.9] },
      { id: 'cov_vis_sb3', assetId: 'apocalypse/SM_Prop_Sandbag_Wall_03', position: [-5.0, 0, 4.2], yawDeg: 5, scale: [0.52, 0.9, 0.42], whiteboxSize: [2.6, 1.15, 0.9] },
      // Nature 雕塑感巨岩群 + 枯树（与下方 3D SDF 有机断崖协同构成自然马蹄峡谷）
      { id: 'rock_west_1', assetId: 'nature/SM_Rock_Cluster_Large_01', position: [-34.0, -0.5, -10.0], yawDeg: 25, scale: [1.2, 1.35, 1.1], solid: false },
      { id: 'rock_west_2', assetId: 'nature/SM_Rock_Cluster_Large_03', position: [-34.0, -0.5, 10.0], yawDeg: 140, scale: [1.15, 1.25, 1.1], solid: false },
      { id: 'rock_east_n', assetId: 'nature/SM_Rock_Cluster_Large_01', position: [34.5, -0.5, -16.0], yawDeg: 70, scale: [1.1, 1.3, 1.0], solid: false },
      { id: 'rock_east_s', assetId: 'nature/SM_Rock_Cluster_Large_03', position: [34.5, -0.5, 16.0], yawDeg: 210, scale: [1.1, 1.25, 1.0], solid: false },
      { id: 'rock_south_1', assetId: 'nature/SM_Rock_Cluster_Large_01', position: [-16.0, -0.5, 25.5], yawDeg: 45, scale: [1.2, 1.1, 0.95], solid: false },
      { id: 'rock_south_2', assetId: 'nature/SM_Rock_Cluster_Large_03', position: [14.0, -0.5, 25.5], yawDeg: 175, scale: [1.2, 1.1, 0.95], solid: false },
      { id: 'tree_dead_1', assetId: 'nature/SM_Tree_Dead_01', position: [-18.5, 0, -14.5], yawDeg: 35, scale: [1.5, 1.5, 1.5], solid: false },
      { id: 'tree_dead_2', assetId: 'nature/SM_Tree_Dead_02', position: [16.5, 0, 12.0], yawDeg: 120, scale: [1.6, 1.6, 1.6], solid: false },
    ],
    // 3D 稀疏 SDF Dual Surface Nets 有机北侧马蹄断崖（实时提取流形三角网上传 Three.js！）
    sdfVolumes: [
      {
        id: 'sdf_north_organic_cliff',
        materialTag: 'rock_cliff',
        min: [-32, -1, -30],
        max: [32, 15, -21],
        voxelSize: 1.6,
        operations: [
          { type: 'box', center: [0, 6.5, -26.5], halfExtents: [30.0, 6.8, 3.2], noiseAmp: 0.95, noiseFreq: 0.16 },
          { op: 'smoothUnion', smoothK: 2.2, type: 'ellipsoid', center: [-16, 8.2, -25.0], radii: [11.0, 6.5, 4.2], noiseAmp: 0.85, noiseFreq: 0.18 },
          { op: 'smoothUnion', smoothK: 2.2, type: 'ellipsoid', center: [15, 7.8, -25.5], radii: [12.0, 6.2, 4.0], noiseAmp: 0.85, noiseFreq: 0.18 },
          { op: 'smoothSubtract', smoothK: 1.2, type: 'sphere', center: [0, 3.5, -22.2], radius: 4.2 },
        ],
      },
    ],
  };

  // 地下双室巨鼠溶洞（3D SDF Dual Surface Nets 真正挖空双溶洞 + 有机联通坑道 + 顶面天窗烟囱 + Dungeons 铁栅/柱子！）
  ir.L1_Region.regions.underground_sdf_cavern = {
    layerId: 'underground_rat_cave',
    doorways: [
      { id: 'dw_cave_tunnel', position: [2.5, 0, -13.5], yawDeg: 90, clearWidthMeters: 3.4, clearHeightMeters: 3.2 },
    ],
    covers: [
      { id: 'cov_cave_rock_1', heightClass: 'half', heightMeters: 1.15, widthMeters: 2.0, depthMeters: 1.0, position: [14.0, 0, -5.0], yawDeg: 20, blockNavCell: false },
    ],
    syntySnaps: [
      { id: 'cave_bars_vista', assetId: 'dungeons/SM_Env_Door_Bars_01', position: [25.2, 0, -5.0], yawDeg: 90, scale: [2.4, 1.85, 1.0], solid: true, whiteboxSize: [0.4, 4.0, 3.2] },
      { id: 'cave_grate_center', assetId: 'dungeons/SM_Env_Grate_Ground_01', position: [17.5, 0, -5.0], yawDeg: 0, scale: [2.4, 0.5, 2.4], solid: false },
      { id: 'cave_pillar_nw', assetId: 'dungeons/SM_Env_Pillar_Square_01', position: [13.5, 0, -8.5], yawDeg: 0, scale: [1.6, 2.5, 1.6], whiteboxSize: [1.1, 5.2, 1.1] },
      { id: 'cave_pillar_sw', assetId: 'dungeons/SM_Env_Pillar_Square_01', position: [13.5, 0, -1.5], yawDeg: 0, scale: [1.6, 2.5, 1.6], whiteboxSize: [1.1, 5.2, 1.1] },
      { id: 'cave_barrel_1', assetId: 'apocalypse/SM_Prop_Barrel_Nuke_01', position: [-4.5, 0, -15.5], yawDeg: 15, scale: [1.1, 1.1, 1.1], whiteboxSize: [0.8, 1.1, 0.8] },
    ],
    sdfVolumes: [
      {
        id: 'sdf_dual_rat_cavern',
        materialTag: 'cave_limestone',
        min: [-16, -9.4, -23],
        max: [28, -1.0, 5],
        voxelSize: 1.05,
        operations: [
          // 实心岩层基体（下延至 -9.4m 严密封合溶洞地坪边缘，零漏空！）
          { type: 'box', center: [6.0, -5.1, -9.0], halfExtents: [21.5, 4.2, 13.5], noiseAmp: 0.42, noiseFreq: 0.24 },
          // 挖空洞室 A（B01 下方鼠群前巢）
          { op: 'smoothSubtract', smoothK: 0.9, type: 'ellipsoid', center: [-7.5, -5.0, -15.5], radii: [6.4, 3.1, 5.2], noiseAmp: 0.35, noiseFreq: 0.3 },
          // 挖空有机弯曲联通坑道（胶囊连接 A 室与 B 室）
          { op: 'smoothSubtract', smoothK: 1.0, type: 'capsule', start: [-3.5, -5.5, -14.5], end: [11.5, -5.4, -10.5], radius: 2.95, noiseAmp: 0.28, noiseFreq: 0.32 },
          // 挖空洞室 B（20m 级巨鼠母巢溶洞 Boss 厅）
          { op: 'smoothSubtract', smoothK: 1.1, type: 'ellipsoid', center: [17.5, -4.4, -5.0], radii: [9.0, 3.8, 7.8], noiseAmp: 0.42, noiseFreq: 0.26 },
          // 挖空 Boss 厅顶面自然塌陷天窗烟囱（让冷蓝光束直射溶洞中心！）
          { op: 'smoothSubtract', smoothK: 0.6, type: 'cylinder', center: [17.5, -1.2, -5.0], radius: 2.35, halfHeight: 2.2 },
          // 仅在洞室与坑道内侧平切脚步地面，保持外围岩壁严密封地
          { op: 'smoothSubtract', smoothK: 0.35, type: 'box', center: [17.5, -6.65, -5.0], halfExtents: [8.0, 0.9, 6.8] },
          { op: 'smoothSubtract', smoothK: 0.35, type: 'box', center: [-7.5, -6.65, -15.5], halfExtents: [5.6, 0.9, 4.4] },
        ],
      },
    ],
  };

  // ==================== 3. L2_Micro（0.01m 厘米精度焦点精摆：工作台/探索箱/溶洞入口机关） ====================
  ir.L2_Micro.zones.b01_supply_nook = {
    layerId: 'aboveground_plaza',
    originMeters: [-7.5, 0, -15.0],
    placements: [
      { id: 'micro_b01_crate', assetId: 'apocalypse/SM_Prop_Crate_Large_02', localCm: [-180, 0, 65], yawDeg: 14, interactType: 'loot' },
      { id: 'micro_b01_barrel', assetId: 'apocalypse/SM_Prop_Barrel_Nuke_01', localCm: [195, 0, -110], yawDeg: 42, interactType: 'prop' },
      { id: 'micro_cave_hatch', assetId: 'dungeons/SM_Env_Grate_Ground_01', localCm: [0, 2, -245], yawDeg: 0, interactType: 'hatch' },
    ],
  };
  ir.L2_Micro.zones.plaza_well_focal = {
    layerId: 'aboveground_plaza',
    originMeters: [-2.5, 0, 0.0],
    placements: [
      { id: 'micro_plaza_supply', assetId: 'apocalypse/SM_Prop_BarrelStack_02', localCm: [145, 0, 120], yawDeg: -22, interactType: 'loot' },
    ],
  };

  return ir;
}

/**
 * 一步完成校验 + L0 连通性自检 + 四路编译（供运行期与 Node 单测共享唯一逻辑）。
 */
export function compileSteelboneGridIR(syntyBoundaries = null, options = {}) {
  const ir = buildSteelboneGridIR();
  const validation = validateSceneGridIR(ir);
  const connectivity = validateL0Connectivity(ir);
  // 适配 synty-boundaries.json（assets 字段为字典对象而非数组），确保 54 件模块 100% 命中边界包络
  const normalizedBoundaries = Array.isArray(syntyBoundaries)
    ? syntyBoundaries
    : (Array.isArray(syntyBoundaries?.assets)
      ? syntyBoundaries.assets
      : (syntyBoundaries?.assets && typeof syntyBoundaries.assets === 'object'
        ? Object.values(syntyBoundaries.assets)
        : syntyBoundaries));
  const compiled = compileSceneGridIR(ir, {
    syntyBoundaries: normalizedBoundaries,
    cameraPaddingMeters: options.cameraPaddingMeters ?? 0.28,
    wallHeightMeters: 3.8,
    chunkSizeMeters: 32,
  });
  return { ir, validation, connectivity, compiled };
}
