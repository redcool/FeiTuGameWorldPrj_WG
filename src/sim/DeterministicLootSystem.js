// DeterministicLootSystem.js — 钢骨村 4 档确定性随机奖励系统、防 SL 种子派生与 3 连保底状态机。
// 严格零 Math.random()，统一调用 FTCommonTools/core-math/DeterministicRandomGenerator.js 派生独立容器子流。

import { createDeterministicRandomGenerator } from '../../vendor/FTCommonTools/core-math/DeterministicRandomGenerator.js';

export const CONTAINER_STATES = Object.freeze({
  UNOPENED: 'UNOPENED',
  OPENING: 'OPENING',
  OPENED_CLAIMED: 'OPENED_CLAIMED',
});

export const CONTAINER_OPEN_DURATION_SECONDS = 0.45;
export const PITY_THRESHOLD_STREAK = 3;
export const PITY_BONUS_ALLOY = 25;

/**
 * 品质档位语义与视觉色板（严格对齐 ArtDirector 低饱和规范）。
 */
export const LOOT_RARITY_META = Object.freeze({
  EMPTY: Object.freeze({
    tier: 'EMPTY',
    displayName: '残渣空箱',
    colorHex: '#525860',
    colorInt: 0x525860,
    rank: 0,
  }),
  COMMON: Object.freeze({
    tier: 'COMMON',
    displayName: '白 · 基础废料',
    colorHex: '#9CA3AF',
    colorInt: 0x9ca3af,
    rank: 1,
  }),
  UNCOMMON: Object.freeze({
    tier: 'UNCOMMON',
    displayName: '绿 · 实用军需',
    colorHex: '#67B26F',
    colorInt: 0x67b26f,
    rank: 2,
  }),
  RARE: Object.freeze({
    tier: 'RARE',
    displayName: '蓝 · 精工高熵',
    colorHex: '#38BDF8',
    colorInt: 0x38bdf8,
    rank: 3,
  }),
  EPIC: Object.freeze({
    tier: 'EPIC',
    displayName: '紫 · 稀缺遗珍',
    colorHex: '#C084FC',
    colorInt: 0xc084fc,
    rank: 4,
  }),
});

/**
 * 建筑风险梯度品质权重表（每行总权重严格等于 100）。
 */
export const LOOT_RISK_POOL_WEIGHTS = Object.freeze({
  POOL_SAFE_FIXED: Object.freeze({
    EMPTY: 0,
    COMMON: 0,
    UNCOMMON: 0,
    RARE: 100,
    EPIC: 0,
    triggersPity: false,
  }),
  POOL_VILLAGE_LOW: Object.freeze({
    EMPTY: 15,
    COMMON: 55,
    UNCOMMON: 22,
    RARE: 8,
    EPIC: 0,
    triggersPity: true,
  }),
  POOL_RUIN_MID: Object.freeze({
    EMPTY: 0,
    COMMON: 30,
    UNCOMMON: 42,
    RARE: 22,
    EPIC: 6,
    triggersPity: true,
  }),
  POOL_OUTPOST_HIGH: Object.freeze({
    EMPTY: 0,
    COMMON: 10,
    UNCOMMON: 30,
    RARE: 42,
    EPIC: 18,
    triggersPity: true,
  }),
});

const TIER_ORDER = Object.freeze(['EMPTY', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC']);

/**
 * 校验全部风险池与奖励表权重和是否严格等于 100（供构建校验与单元测试使用）。
 */
export function validateLootWeightTables(lootRewardRows) {
  const errors = [];

  for (const [poolId, weights] of Object.entries(LOOT_RISK_POOL_WEIGHTS)) {
    const sum =
      weights.EMPTY + weights.COMMON + weights.UNCOMMON + weights.RARE + weights.EPIC;
    if (sum !== 100) {
      errors.push(`风险池 ${poolId} 权重和必须为 100，当前为 ${sum}`);
    }
  }

  const tierSums = { COMMON: 0, UNCOMMON: 0, RARE: 0, EPIC: 0 };
  for (const row of lootRewardRows || []) {
    if (row.rarityTier in tierSums) {
      tierSums[row.rarityTier] += Number(row.weight || 0);
    }
  }
  for (const [tier, sum] of Object.entries(tierSums)) {
    if (sum !== 100) {
      errors.push(`LootRewardTable 品质档位 ${tier} 权重和必须为 100，当前为 ${sum}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

function rollWeightedTier(poolWeights, rollZeroToHundred) {
  let cumulative = 0;
  for (const tier of TIER_ORDER) {
    cumulative += poolWeights[tier] || 0;
    if (rollZeroToHundred < cumulative) {
      return tier;
    }
  }
  return 'COMMON';
}

function pickWeightedItemFromTier(tierRows, rollZeroToHundred, preferredCategory = null) {
  if (!tierRows || tierRows.length === 0) {
    return null;
  }

  // 若容器有类别倾斜（如 B04 应急药柜倾向医药），对同品类权重温和加权 1.5x 并按总权重归一
  const weightedList = tierRows.map((row) => ({
    row,
    effectiveWeight:
      preferredCategory && row.rewardCategory === preferredCategory
        ? row.weight * 1.5
        : row.weight,
  }));
  const totalWeight = weightedList.reduce((acc, entry) => acc + entry.effectiveWeight, 0);
  const scaledTarget = (rollZeroToHundred / 100) * totalWeight;

  let cumulative = 0;
  for (const entry of weightedList) {
    cumulative += entry.effectiveWeight;
    if (scaledTarget < cumulative) {
      return entry.row;
    }
  }
  return tierRows[tierRows.length - 1];
}

/**
 * 纯函数：按存档种子、区块键、容器 ID 与当前保底计数，确定性结算一次开箱奖励。
 * 无论玩家如何 SL 或更换开启顺序，同一容器的基础掷骰子流恒定不变。
 */
export function resolveDeterministicContainerLoot({
  worldSeed,
  chunkKey,
  containerId,
  playerUid = 'local_host',
  poolId,
  lootRewardRows,
  pityCounter = 0,
  fixedRewardSpec = null,
  preferredCategory = null,
}) {
  if (poolId === 'POOL_SAFE_FIXED' && fixedRewardSpec) {
    return {
      containerId,
      poolId,
      baseRarityTier: fixedRewardSpec.rarityTier || 'RARE',
      finalRarityTier: fixedRewardSpec.rarityTier || 'RARE',
      rarityMeta: LOOT_RARITY_META[fixedRewardSpec.rarityTier || 'RARE'] || LOOT_RARITY_META.RARE,
      pityTriggered: false,
      nextPityCounter: pityCounter,
      alloyReward: Number(fixedRewardSpec.alloyReward || 0),
      items: (fixedRewardSpec.items || []).map((item) => ({ ...item })),
      flavorNote: fixedRewardSpec.flavorNote || '',
    };
  }

  const poolWeights = LOOT_RISK_POOL_WEIGHTS[poolId] || LOOT_RISK_POOL_WEIGHTS.POOL_VILLAGE_LOW;
  // Phase 0 联机防债（GD-GW-NET-001 §2.2）：单人默认 local_host 向下兼容既有盐值；多人客机按 playerUid 独立派生防 SL 子流
  const normalizedPlayerUid = String(playerUid || 'local_host').trim() || 'local_host';
  const forkSalt =
    normalizedPlayerUid === 'local_host'
      ? `loot:${chunkKey}:${containerId}`
      : `loot:${chunkKey}:${containerId}:${normalizedPlayerUid}`;
  const containerRng = createDeterministicRandomGenerator(worldSeed).fork(forkSalt);

  const tierRoll = containerRng.nextFloat() * 100;
  const itemRoll = containerRng.nextFloat() * 100;
  const baseRarityTier = rollWeightedTier(poolWeights, tierRoll);

  let finalRarityTier = baseRarityTier;
  let pityTriggered = false;
  let bonusAlloyFromPity = 0;

  // 判定前检查 3 连保底：连开 3 个空/白箱后，下次非固定箱若未出紫则强制升档至 RARE 并附加 +25 合金
  if (
    poolWeights.triggersPity &&
    pityCounter >= PITY_THRESHOLD_STREAK &&
    (baseRarityTier === 'EMPTY' || baseRarityTier === 'COMMON' || baseRarityTier === 'UNCOMMON')
  ) {
    finalRarityTier = 'RARE';
    pityTriggered = true;
    bonusAlloyFromPity = PITY_BONUS_ALLOY;
  }

  // 结算后更新保底计数：EMPTY/COMMON +1，RARE/EPIC 归零，UNCOMMON 保持不变
  let nextPityCounter = pityCounter;
  if (poolWeights.triggersPity) {
    if (finalRarityTier === 'EMPTY' || finalRarityTier === 'COMMON') {
      nextPityCounter = pityCounter + 1;
    } else if (finalRarityTier === 'RARE' || finalRarityTier === 'EPIC') {
      nextPityCounter = 0;
    }
  }

  const rarityMeta = LOOT_RARITY_META[finalRarityTier] || LOOT_RARITY_META.COMMON;
  if (finalRarityTier === 'EMPTY') {
    return {
      containerId,
      poolId,
      baseRarityTier,
      finalRarityTier,
      rarityMeta,
      pityTriggered,
      nextPityCounter,
      alloyReward: 0,
      items: [],
      flavorNote: '箱内只剩氧化铁屑与风化碎布（已推进保底计数）',
    };
  }

  const tierRows = (lootRewardRows || []).filter((row) => row.rarityTier === finalRarityTier);
  const pickedRow = pickWeightedItemFromTier(tierRows, itemRoll, preferredCategory);
  if (!pickedRow) {
    return {
      containerId,
      poolId,
      baseRarityTier,
      finalRarityTier,
      rarityMeta,
      pityTriggered,
      nextPityCounter,
      alloyReward: bonusAlloyFromPity,
      items: [],
      flavorNote: '',
    };
  }

  const minQty = Math.max(1, Math.floor(Number(pickedRow.minQty || 1)));
  const maxQty = Math.max(minQty, Math.floor(Number(pickedRow.maxQty || minQty)));
  const quantity =
    maxQty > minQty ? containerRng.nextIntegerRange(minQty, maxQty) : minQty;

  // ALLOY 品类直接按掷出数量发高熵合金；其余品类发道具并附加表内 alloyBonus
  const directAlloy =
    pickedRow.rewardCategory === 'ALLOY' ? quantity : Number(pickedRow.alloyBonus || 0);
  const alloyReward = directAlloy + bonusAlloyFromPity;

  return {
    containerId,
    poolId,
    baseRarityTier,
    finalRarityTier,
    rarityMeta,
    pityTriggered,
    nextPityCounter,
    alloyReward,
    items: [
      {
        itemCode: pickedRow.itemCode,
        displayName: pickedRow.displayName,
        rewardCategory: pickedRow.rewardCategory,
        rarityTier: finalRarityTier,
        quantity,
        flavorNote: pickedRow.flavorNote || '',
      },
    ],
    flavorNote: pickedRow.flavorNote || '',
  };
}

/**
 * 创建钢骨村持久化奖励与容器状态管理器（支持跨原点漂移与区块重加载持久状态）。
 */
export function createDeterministicLootManager({
  worldSeed = 20261206,
  playerUid = 'local_host',
  lootRewardRows = [],
} = {}) {
  const openedContainerIds = new Set();
  const inventoryByCode = new Map();
  const claimedHistory = [];
  let pityCounter = 0;

  function addItemToInventory(item) {
    if (!item || !item.itemCode) {
      return;
    }
    const existing = inventoryByCode.get(item.itemCode);
    if (existing) {
      existing.quantity += Number(item.quantity || 1);
    } else {
      inventoryByCode.set(item.itemCode, {
        itemCode: item.itemCode,
        displayName: item.displayName,
        rewardCategory: item.rewardCategory,
        rarityTier: item.rarityTier,
        quantity: Number(item.quantity || 1),
        flavorNote: item.flavorNote || '',
      });
    }
  }

  function claimContainer(containerSpec, chunkKey, overridePlayerUid = null) {
    if (!containerSpec || openedContainerIds.has(containerSpec.containerId)) {
      return null;
    }

    const result = resolveDeterministicContainerLoot({
      worldSeed,
      chunkKey,
      containerId: containerSpec.containerId,
      playerUid: overridePlayerUid || playerUid,
      poolId: containerSpec.poolId,
      lootRewardRows,
      pityCounter,
      fixedRewardSpec: containerSpec.fixedRewardSpec || null,
      preferredCategory: containerSpec.preferredCategory || null,
    });

    openedContainerIds.add(containerSpec.containerId);
    pityCounter = result.nextPityCounter;
    for (const item of result.items) {
      addItemToInventory(item);
    }
    claimedHistory.push(result);
    return result;
  }

  return {
    worldSeed,
    openedContainerIds,

    getPityCounter: () => pityCounter,
    setPityCounterForTesting(nextValue) {
      pityCounter = Math.max(0, Math.floor(Number(nextValue || 0)));
    },
    isContainerClaimed: (containerId) => openedContainerIds.has(containerId),
    claimContainer,
    getInventoryList: () => Array.from(inventoryByCode.values()),
    getClaimedHistory: () => [...claimedHistory],
  };
}
