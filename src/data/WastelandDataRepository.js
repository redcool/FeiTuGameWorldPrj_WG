// WastelandDataRepository.js — 《废土中的正义》只读数值与大世界区块元数据仓库。

import { WASTELAND_DATA_TABLES } from './generated/WastelandTables.js';

const enemyRowMap = new Map(WASTELAND_DATA_TABLES.enemies.map((row) => [row.id, row]));
const scavengeRowMap = new Map(WASTELAND_DATA_TABLES.scavengeNodes.map((row) => [row.id, row]));
const lootRewardRows = Array.isArray(WASTELAND_DATA_TABLES.lootRewards)
  ? WASTELAND_DATA_TABLES.lootRewards
  : [];

export const REGION_TITLES_BY_CHUNK = Object.freeze({
  '0,0': '钢骨村 · 03 号掩体聚落区',
  '1,0': '废墟公路 · 废车阵',
  '2,0': '青岩镇西入口 · 街区废墟',
  '2,1': '白河断桥前哨 · 试炼场',
  '0,1': '北坡荒原 · 巡逻警戒区',
  '-1,0': '西郊废铁沟 · 拾荒外缘',
  '1,1': '白河干渠 · 断裂高架',
});

export const CHUNK_CONTENT_MANIFEST = Object.freeze({
  '0,0': {
    theme: 'shelter03',
    shelters: [
      { id: 'shelter_03', displayName: '03 号掩体安全点', localX: 50, localZ: 58 },
    ],
    scavengeNodes: [],
    enemies: [
      // 迁离出生广场 (50,50) 至东南外缘 (88,12)（距出生点 53.7m），彻底根治开局 1 秒贴脸砍死（QA G-01）
      { spawnId: 'hunter_0_0', enemyTableId: 1001, localX: 88, localZ: 12 },
      // SP-04：B03 三只辐射蟑螂移入清晰宽阔通道（避开货架 AABB [71.2..72.6, 52..56] 与 [75.4..76.8, 52..56]）
      { spawnId: 'roach_b03_1', enemyTableId: 1003, localX: 70.0, localZ: 57.5 },
      { spawnId: 'roach_b03_2', enemyTableId: 1003, localX: 74.0, localZ: 57.8 },
      { spawnId: 'roach_b03_3', enemyTableId: 1003, localX: 77.9, localZ: 50.2 },
      { spawnId: 'roach_b04_1', enemyTableId: 1003, localX: 29.0, localZ: 25.0 },
      { spawnId: 'roach_b04_2', enemyTableId: 1003, localX: 31.5, localZ: 24.5 },
      { spawnId: 'roach_b04_3', enemyTableId: 1003, localX: 34.0, localZ: 25.2 },
      { spawnId: 'roach_b04_4', enemyTableId: 1003, localX: 35.8, localZ: 27.0 },
      // SP-04：探测犬外移至 B03 外院开阔空地 (82.5, 42.0)（距 B05 塔下王大爷 21.3m，零叠模且契合序章第 3 步教学）
      { spawnId: 'hound_b05_guard', enemyTableId: 1002, localX: 82.5, localZ: 42.0 },
      // 决策 #38 反馈 #4（GD-GW-STORY-001 §3.2）：B05 底层守卫校准为残损钢牙猎犬（1002，告别方块箱子怪）
      { spawnId: 'b05_watchtower_hound', enemyTableId: 1002, localX: 77.8, localZ: 27.8 },
    ],
  },
  '1,0': {
    theme: 'highway',
    shelters: [],
    scavengeNodes: [
      { lootTableId: 3002, localX: 48, localZ: 46 },
    ],
    enemies: [
      { spawnId: 'hunter_1_0_west', enemyTableId: 1001, localX: 40, localZ: 44 },
      { spawnId: 'hound_1_0', enemyTableId: 1002, localX: 60, localZ: 42 },
      { spawnId: 'hunter_1_0_east', enemyTableId: 1001, localX: 76, localZ: 54 },
    ],
  },
  '2,0': {
    theme: 'qingyan',
    shelters: [],
    scavengeNodes: [
      { lootTableId: 3003, localX: 30, localZ: 62 },
    ],
    enemies: [
      { spawnId: 'hound_2_0', enemyTableId: 1002, localX: 40, localZ: 58 },
      { spawnId: 'hunter_2_0', enemyTableId: 1001, localX: 52, localZ: 48 },
      // MK-4 轮式防御机器人迁至青岩镇高危据点并接入 forma/mk4_wheeled_defender.glb（零方块怪）
      { spawnId: 'mk4_qingyan_guard', enemyTableId: 1004, localX: 36, localZ: 52 },
    ],
  },
  '2,1': {
    theme: 'baihe_boss',
    shelters: [],
    scavengeNodes: [
      { lootTableId: 3004, localX: 36, localZ: 34 },
    ],
    enemies: [
      { spawnId: 'boss_baihe_2_1', enemyTableId: 2001, localX: 50, localZ: 58 },
    ],
    bossEncounter: {
      spawnId: 'boss_baihe_2_1',
      displayName: '白河断桥 · 轻机枪猎头',
      localX: 50,
      localZ: 58,
      radiusMeters: 24,
      retryEntryLocalX: 50,
      retryEntryLocalZ: 40,
    },
  },
  '0,1': {
    theme: 'wasteland',
    shelters: [],
    scavengeNodes: [],
    enemies: [
      { spawnId: 'hunter_0_1', enemyTableId: 1001, localX: 50, localZ: 46 },
    ],
  },
  '-1,0': {
    theme: 'wasteland',
    shelters: [],
    scavengeNodes: [],
    enemies: [
      { spawnId: 'hound_neg1_0', enemyTableId: 1002, localX: 55, localZ: 50 },
    ],
  },
});

export function getEnemyDefinitionById(enemyTableId) {
  return enemyRowMap.get(enemyTableId) || null;
}

export function getScavengeDefinitionById(lootTableId) {
  return scavengeRowMap.get(lootTableId) || null;
}

export function getAllLootRewards() {
  return lootRewardRows;
}

export function getLootRewardsByTier(rarityTier) {
  return lootRewardRows.filter((row) => row.rarityTier === rarityTier);
}

export function resolveRegionDisplayName(chunkX, chunkZ) {
  const key = `${chunkX},${chunkZ}`;
  if (REGION_TITLES_BY_CHUNK[key]) {
    return REGION_TITLES_BY_CHUNK[key];
  }
  return `荒原象限 (${chunkX}, ${chunkZ})`;
}

export function getChunkContentDefinition(chunkX, chunkZ) {
  const key = `${chunkX},${chunkZ}`;
  return (
    CHUNK_CONTENT_MANIFEST[key] || {
      theme: 'wasteland',
      shelters: [],
      scavengeNodes: [],
      enemies: [],
    }
  );
}
