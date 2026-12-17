// assetSlotManifest.js — 《废土中的正义》v0.2.10.0（决策 #68 Wave 2）逻辑资产槽位解耦映射真源（零 DOM、零 Three.js、SPEC-ENG-KISS-001 <= 350L）。
// 设计原则：
//   1. 场景构建器与玩法代码严禁硬编码商业 .glb/.webp 路径，一律仅引用逻辑 slot_id；
//   2. 每条槽位标明 stageStatus（SYNTY_ACTIVE / CUSTOM_PILOT_PLANNED / CUSTOM_REPLACED），后续美术自研替换仅改本表 URL 即可无缝热切；
//   3. 100% 对齐 SharedAssets/glb/synty-scene-kit/synty-scene-kit-manifest.json（25 件废土场景套件）与《06-钢骨村核心NPC正典人物志》标准槽位。

export const ASSET_STAGE_STATUS = Object.freeze({
  SYNTY_ACTIVE: 'SYNTY_ACTIVE',
  CUSTOM_PILOT_PLANNED: 'CUSTOM_PILOT_PLANNED',
  CUSTOM_REPLACED: 'CUSTOM_REPLACED',
});

export const SCENE_KIT_ATLAS_CONFIG = Object.freeze({
  // SP-44：统一采用 1024 压缩图集（5.3MB 替代 2048 21.3MB），净省 16MB GPU 显存且保持 8x AF 清晰度
  pcUrl: './shared-assets/textures/synty-scene-kit/wasteland_scene_kit_atlas_1024.webp',
  mobileUrl: './shared-assets/textures/synty-scene-kit/wasteland_scene_kit_atlas_1024.webp',
  flipY: false,
  colorSpace: 'srgb',
  roughness: 0.84,
  metalness: 0.08,
  pcAnisotropy: 8,
  mobileAnisotropy: 4,
});

/**
 * 25 件 Synty 废土试用场景套件逻辑槽位映射表（严守单一共享校色图集 + 底部归零 minY=0）。
 */
export const SYNTY_SCENE_KIT_SLOTS = Object.freeze({
  // 1) 废土建筑与地标结构（5 件）
  bldg_scavenger_shack_01: Object.freeze({
    slotId: 'bldg_scavenger_shack_01',
    category: 'buildings',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_Junk_Shelter_01.glb',
    dimensionsMeters: Object.freeze({ x: 3.16, y: 2.83, z: 3.63 }),
    fallbackColorHex: 0x6c655c,
  }),
  bldg_scavenger_shack_02: Object.freeze({
    slotId: 'bldg_scavenger_shack_02',
    category: 'buildings',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_Junk_Shelter_02.glb',
    dimensionsMeters: Object.freeze({ x: 3.87, y: 2.91, z: 3.45 }),
    fallbackColorHex: 0x675e53,
  }),
  bldg_outskirts_burnt_house_01: Object.freeze({
    slotId: 'bldg_outskirts_burnt_house_01',
    category: 'buildings',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_House_Burnt_01.glb',
    dimensionsMeters: Object.freeze({ x: 9.75, y: 8.63, z: 12.14 }),
    fallbackColorHex: 0x56524e,
  }),
  bldg_steelbone_watertower: Object.freeze({
    slotId: 'bldg_steelbone_watertower',
    category: 'buildings',
    stageStatus: ASSET_STAGE_STATUS.CUSTOM_PILOT_PLANNED,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_WaterTower_01.glb',
    dimensionsMeters: Object.freeze({ x: 9.15, y: 15.84, z: 8.81 }),
    fallbackColorHex: 0x6e5b4a,
  }),
  bldg_outpost_tent_01: Object.freeze({
    slotId: 'bldg_outpost_tent_01',
    category: 'buildings',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_Military_Tent_01.glb',
    dimensionsMeters: Object.freeze({ x: 4.5, y: 2.46, z: 5.56 }),
    fallbackColorHex: 0x626756,
  }),

  // 2) 村口防线、路障与战术掩体（5 件）
  prop_barricade_metal_01: Object.freeze({
    slotId: 'prop_barricade_metal_01',
    category: 'barricades',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Barricade_Metal_01.glb',
    dimensionsMeters: Object.freeze({ x: 2.5, y: 2.7, z: 1.56 }),
    fallbackColorHex: 0x5c534c,
  }),
  prop_barricade_wired_02: Object.freeze({
    slotId: 'prop_barricade_wired_02',
    category: 'barricades',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Barricade_Wired_02.glb',
    dimensionsMeters: Object.freeze({ x: 2.91, y: 2.38, z: 2.28 }),
    fallbackColorHex: 0x63584f,
  }),
  prop_barrier_broken_01: Object.freeze({
    slotId: 'prop_barrier_broken_01',
    category: 'barricades',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Barrier_Concrete_Broken_01.glb',
    dimensionsMeters: Object.freeze({ x: 2.48, y: 0.99, z: 0.65 }),
    fallbackColorHex: 0x7c7b78,
  }),
  prop_sandbag_wall_02: Object.freeze({
    slotId: 'prop_sandbag_wall_02',
    category: 'barricades',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Sandbag_Wall_02.glb',
    dimensionsMeters: Object.freeze({ x: 4.02, y: 1.07, z: 1.15 }),
    fallbackColorHex: 0x867b67,
  }),
  prop_east_roadblock_01: Object.freeze({
    slotId: 'prop_east_roadblock_01',
    category: 'barricades',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Roadblock_01.glb',
    dimensionsMeters: Object.freeze({ x: 3.16, y: 1.48, z: 1.88 }),
    fallbackColorHex: 0x725949,
  }),

  // 3) 工业设施、废车残骸与资源点（5 件）
  prop_village_generator_01: Object.freeze({
    slotId: 'prop_village_generator_01',
    category: 'industrial',
    stageStatus: ASSET_STAGE_STATUS.CUSTOM_PILOT_PLANNED,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Generator_01.glb',
    dimensionsMeters: Object.freeze({ x: 2.99, y: 1.98, z: 2.13 }),
    fallbackColorHex: 0x5c6864,
  }),
  prop_wrecked_van_01: Object.freeze({
    slotId: 'prop_wrecked_van_01',
    category: 'industrial',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Car_Wrecked_Van_01.lod1.glb',
    dimensionsMeters: Object.freeze({ x: 2.55, y: 1.81, z: 4.21 }),
    fallbackColorHex: 0x6a5c52,
  }),
  prop_wrecked_bus_01: Object.freeze({
    slotId: 'prop_wrecked_bus_01',
    category: 'industrial',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Car_Wrecked_Bus_01.lod1.glb',
    dimensionsMeters: Object.freeze({ x: 4.38, y: 3.63, z: 10.67 }),
    fallbackColorHex: 0x7c6848,
  }),
  prop_barrel_stack_tarp_01: Object.freeze({
    slotId: 'prop_barrel_stack_tarp_01',
    category: 'industrial',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_BarrelStack_01_Tarp.glb',
    dimensionsMeters: Object.freeze({ x: 1.79, y: 1.65, z: 1.62 }),
    fallbackColorHex: 0x626b5c,
  }),
  prop_industrial_watertank_01: Object.freeze({
    slotId: 'prop_industrial_watertank_01',
    category: 'industrial',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Bld_WaterTank_01.glb',
    dimensionsMeters: Object.freeze({ x: 2.47, y: 3.01, z: 2.47 }),
    fallbackColorHex: 0x666d72,
  }),

  // 4) 室内生活与叙事道具（5 件）
  prop_indoor_table_01: Object.freeze({
    slotId: 'prop_indoor_table_01',
    category: 'furniture',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Table_01.glb',
    dimensionsMeters: Object.freeze({ x: 1.2, y: 0.73, z: 1.2 }),
    fallbackColorHex: 0x78624d,
  }),
  prop_indoor_chair_01: Object.freeze({
    slotId: 'prop_indoor_chair_01',
    category: 'furniture',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Chair_Metal_01.glb',
    dimensionsMeters: Object.freeze({ x: 0.54, y: 1.02, z: 0.69 }),
    fallbackColorHex: 0x5c6066,
  }),
  prop_indoor_cabinet_01: Object.freeze({
    slotId: 'prop_indoor_cabinet_01',
    category: 'furniture',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_KitchenCabinet_01.glb',
    dimensionsMeters: Object.freeze({ x: 1.05, y: 1.06, z: 0.9 }),
    fallbackColorHex: 0x6a6e6a,
  }),
  prop_industrial_wall_lamp_01: Object.freeze({
    slotId: 'prop_industrial_wall_lamp_01',
    category: 'furniture',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Light_Industrial_Wall_01.glb',
    dimensionsMeters: Object.freeze({ x: 0.17, y: 0.3, z: 0.13 }),
    fallbackColorHex: 0x9c8256,
  }),
  prop_shortwave_radio_01: Object.freeze({
    slotId: 'prop_shortwave_radio_01',
    category: 'furniture',
    stageStatus: ASSET_STAGE_STATUS.CUSTOM_PILOT_PLANNED,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Radio_01.glb',
    dimensionsMeters: Object.freeze({ x: 0.39, y: 0.41, z: 0.14 }),
    fallbackColorHex: 0x525d56,
  }),

  // 5) 废土植被、地貌与路标（5 件）
  env_dead_tree_02: Object.freeze({
    slotId: 'env_dead_tree_02',
    category: 'environment',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Env_Tree_Dead_02.glb',
    dimensionsMeters: Object.freeze({ x: 2.88, y: 6.57, z: 2.51 }),
    fallbackColorHex: 0x5e5245,
  }),
  env_dead_tree_03: Object.freeze({
    slotId: 'env_dead_tree_03',
    category: 'environment',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Env_Tree_Dead_03.glb',
    dimensionsMeters: Object.freeze({ x: 1.93, y: 5.32, z: 1.22 }),
    fallbackColorHex: 0x5c4f41,
  }),
  env_wasteland_rock_02: Object.freeze({
    slotId: 'env_wasteland_rock_02',
    category: 'environment',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Env_Rock_02.glb',
    dimensionsMeters: Object.freeze({ x: 4.11, y: 2.45, z: 4.19 }),
    fallbackColorHex: 0x766e63,
  }),
  env_wasteland_rock_03: Object.freeze({
    slotId: 'env_wasteland_rock_03',
    category: 'environment',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Env_Rock_03.glb',
    dimensionsMeters: Object.freeze({ x: 8.67, y: 5.52, z: 9.27 }),
    fallbackColorHex: 0x73695e,
  }),
  env_danger_sign_01: Object.freeze({
    slotId: 'env_danger_sign_01',
    category: 'environment',
    stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE,
    url: './shared-assets/glb/synty-scene-kit/SM_Prop_Sign_NotSafe_01.glb',
    dimensionsMeters: Object.freeze({ x: 1.07, y: 0.38, z: 0.08 }),
    fallbackColorHex: 0x8e4b3a,
  }),
});

/**
 * 决策 #88 Wave 1A 商业级 13 件钢骨村 22 栋模块化硬切面 Lowpoly 套件逻辑槽位真源（对齐 SharedAssets/glb/steelbone-v2-kit/manifest.json）。
 */
export const STEELBONE_V2_KIT_SLOTS = Object.freeze({
  sbv2_house_m1: Object.freeze({ slotId: 'sbv2_house_m1', url: './shared-assets/glb/steelbone-v2-kit/house_m1_semidugout_stone.glb', category: 'house' }),
  sbv2_house_m2: Object.freeze({ slotId: 'sbv2_house_m2', url: './shared-assets/glb/steelbone-v2-kit/house_m2_corrugated_gable.glb', category: 'house' }),
  sbv2_house_m3: Object.freeze({ slotId: 'sbv2_house_m3', url: './shared-assets/glb/steelbone-v2-kit/house_m3_lean_to_shack.glb', category: 'house' }),
  sbv2_house_m4: Object.freeze({ slotId: 'sbv2_house_m4', url: './shared-assets/glb/steelbone-v2-kit/house_m4_corner_duplex.glb', category: 'house' }),
  sbv2_old_stone_well: Object.freeze({ slotId: 'sbv2_old_stone_well', url: './shared-assets/glb/steelbone-v2-kit/landmark_old_stone_well.glb', category: 'landmark' }),
  sbv2_communal_stove: Object.freeze({ slotId: 'sbv2_communal_stove', url: './shared-assets/glb/steelbone-v2-kit/landmark_communal_stove.glb', category: 'landmark' }),
  sbv2_stone_grave_cluster: Object.freeze({ slotId: 'sbv2_stone_grave_cluster', url: './shared-assets/glb/steelbone-v2-kit/landmark_stone_grave_cluster.glb', category: 'landmark' }),
  sbv2_dry_stone_wall: Object.freeze({ slotId: 'sbv2_dry_stone_wall', url: './shared-assets/glb/steelbone-v2-kit/landmark_dry_stone_wall_stairs.glb', category: 'landmark' }),
  sbv2_dry_stone_stairs: Object.freeze({ slotId: 'sbv2_dry_stone_stairs', url: './shared-assets/glb/steelbone-v2-kit/landmark_dry_stone_stairs.glb', category: 'landmark' }),
  sbv2_wood_plank_bridge: Object.freeze({ slotId: 'sbv2_wood_plank_bridge', url: './shared-assets/glb/steelbone-v2-kit/landmark_wood_plank_bridge.glb', category: 'landmark' }),
  sbv2_cliff_wall_a: Object.freeze({ slotId: 'sbv2_cliff_wall_a', url: './shared-assets/glb/steelbone-v2-kit/cliff_horseshoe_wall_a.glb', category: 'cliff' }),
  sbv2_cliff_wall_b: Object.freeze({ slotId: 'sbv2_cliff_wall_b', url: './shared-assets/glb/steelbone-v2-kit/cliff_horseshoe_wall_b.glb', category: 'cliff' }),
  sbv2_b05_watchtower: Object.freeze({ slotId: 'sbv2_b05_watchtower', url: './shared-assets/glb/steelbone-v2-kit/landmark_b05_license_watchtower.glb', category: 'landmark' }),
});

/**
 * 正典核心人物与主武器槽位注册表（100% 对齐《06-钢骨村核心NPC正典人物志》+ 决策 #88 7 人 V2.1 金标准终极定版）。
 */
export const CANONICAL_CHARACTER_SLOTS = Object.freeze({
  hero_linchuan: Object.freeze({
    slotId: 'hero_linchuan', displayName: '林川', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.lod1.glb',
    targetHeightMeters: 1.76,
  }),
  weapon_linchuan_machete: Object.freeze({
    slotId: 'weapon_linchuan_machete', displayName: '半熔弹簧钢砍刀', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/weapon_linchuan_machete.glb',
  }),
  npc_zhou_village_chief: Object.freeze({
    slotId: 'npc_zhou_village_chief', displayName: '周村长', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_zhou_village_chief_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_zhou_village_chief_v2_1_final.lod1.glb',
    targetHeightMeters: 1.74,
  }),
  npc_jimo_archivist: Object.freeze({
    slotId: 'npc_jimo_archivist', displayName: '季墨', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_jimo_archivist_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_jimo_archivist_v2_1_final.lod1.glb',
    targetHeightMeters: 1.72,
  }),
  npc_suhe_engraver: Object.freeze({
    slotId: 'npc_suhe_engraver', displayName: '苏禾', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_suhe_engraver_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_suhe_engraver_v2_1_final.lod1.glb',
    targetHeightMeters: 1.66,
  }),
  npc_chenjie: Object.freeze({
    slotId: 'npc_chenjie', displayName: '陈姐', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_chenjie_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_chenjie_v2_1_final.lod1.glb',
    targetHeightMeters: 1.65,
  }),
  npc_feng_hunter: Object.freeze({
    slotId: 'npc_feng_hunter', displayName: '冯老伯', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_feng_hunter_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_feng_hunter_v2_1_final.lod1.glb',
    targetHeightMeters: 1.70,
  }),
  npc_liushen: Object.freeze({ slotId: 'npc_liushen', displayName: '刘婶', stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE }),
  npc_luotuo: Object.freeze({
    slotId: 'npc_luotuo', displayName: '罗拓', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/custom-3d/npc_luotuo_v2_1_final.glb',
    lod1Url: './shared-assets/glb/custom-3d/npc_luotuo_v2_1_final.lod1.glb',
    targetHeightMeters: 1.77,
  }),
  npc_wanglei: Object.freeze({ slotId: 'npc_wanglei', displayName: '王磊', stageStatus: ASSET_STAGE_STATUS.SYNTY_ACTIVE }),
  env_dry_grass_tuft: Object.freeze({
    slotId: 'env_dry_grass_tuft', displayName: '荒原枯草丛', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/forma/wasteland_dry_grass_tuft.glb',
  }),
  prop_cage_lamp: Object.freeze({
    slotId: 'prop_cage_lamp', displayName: '钢骨村暖笼灯', stageStatus: ASSET_STAGE_STATUS.CUSTOM_REPLACED,
    url: './shared-assets/glb/forma/steelbone_cage_lamp.glb',
  }),
});

export function getAssetSlotSpec(slotId) {
  return (
    SYNTY_SCENE_KIT_SLOTS[slotId] ||
    STEELBONE_V2_KIT_SLOTS[slotId] ||
    CANONICAL_CHARACTER_SLOTS[slotId] ||
    null
  );
}

export function listSceneKitSlotIds() {
  return Object.keys(SYNTY_SCENE_KIT_SLOTS);
}

export function getSceneKitSlotsByCategory(category) {
  return Object.values(SYNTY_SCENE_KIT_SLOTS).filter((s) => s.category === category);
}

export function getSceneKitSummary() {
  const slots = Object.values(SYNTY_SCENE_KIT_SLOTS);
  const byCategory = {};
  for (const s of slots) {
    byCategory[s.category] = (byCategory[s.category] || 0) + 1;
  }
  return {
    totalSlots: slots.length,
    canonicalCharacterSlots: Object.keys(CANONICAL_CHARACTER_SLOTS).length,
    byCategory,
    atlasConfig: SCENE_KIT_ATLAS_CONFIG,
  };
}
