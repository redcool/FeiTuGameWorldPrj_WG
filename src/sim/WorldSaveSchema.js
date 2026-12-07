// WorldSaveSchema.js — Phase 0 联机防债双层存档数据结构（对齐 GD-GW-NET-001 第六章）。
// 将「世界进度存档 WorldSave」与「角色个人档案 HeroProfile」在单人期即拆清，
// 为 v0.3 四主角/本地 2P 同屏与 v0.4 命名平行世界联机铺平零重构轨道。

import { createDeterministicRandomGenerator } from '../../vendor/FTCommonTools/core-math/DeterministicRandomGenerator.js';

/**
 * 合法废土地标世界名词根池（严守正典合规地名，禁用保留专有名词）。
 */
export const COMPLIANT_WORLD_NAME_ROOTS = Object.freeze([
  '钢骨',
  '青岩',
  '白河',
  '平川',
  '长安',
  '蓉城',
  '北平',
  '沪江',
  '扶余',
  '番禺',
  '哨塔',
  '灰烬',
  '断桥',
  '铁脊',
  '荒原',
  '冷泉',
]);

export const DEFAULT_LOCAL_PLAYER_UID = 'local_host';

/**
 * 基于 worldSeed 确定性生成符合正典合规地名的默认世界编号名称（如「钢骨-04」「青岩-47」）。
 */
export function generateDefaultWorldName(worldSeed = 20261206) {
  const rng = createDeterministicRandomGenerator(Number(worldSeed) || 20261206).fork('world_name');
  const rootIndex = rng.nextIntegerRange(0, COMPLIANT_WORLD_NAME_ROOTS.length - 1);
  const serialNumber = rng.nextIntegerRange(1, 999);
  const padded = String(serialNumber).padStart(serialNumber < 100 ? 2 : 3, '0');
  return `${COMPLIANT_WORLD_NAME_ROOTS[rootIndex]}-${padded}`;
}

/**
 * 构建确定性世界唯一标识。
 */
export function generateWorldUid(worldSeed = 20261206) {
  const rng = createDeterministicRandomGenerator(Number(worldSeed) || 20261206).fork('world_uid');
  const partA = Math.floor(rng.nextFloat() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  const partB = Math.floor(rng.nextFloat() * 0xffffff)
    .toString(16)
    .padStart(6, '0');
  return `ftw_${partA}_${partB}`;
}

/**
 * 创建初始世界进度存档（房主世界权威数据）。
 */
export function createInitialWorldSave({ worldSeed = 20261206, worldName = '' } = {}) {
  const numericSeed = Number(worldSeed) || 20261206;
  const trimmedName = String(worldName || '').trim();
  const resolvedName =
    trimmedName.length >= 2 && trimmedName.length <= 12
      ? trimmedName
      : generateDefaultWorldName(numericSeed);

  return {
    schemaVersion: '0.2.0',
    worldUid: generateWorldUid(numericSeed),
    worldName: resolvedName,
    worldSeed: numericSeed,
    flags: {
      FLAG_ZHANGYUAN_ARRIVED: false,
      FLAG_SHITOU_RESCUED: false,
      FLAG_OILCLOTH_RECEIVED: false,
      FLAG_MEMORIAL_SALUTED: false,
      FLAG_VILLAGE_EXIT_UNLOCKED: false,
    },
    openedContainerIds: [],
    unlockedDoorIds: [],
    spottedTargetIds: [],
  };
}

/**
 * 创建初始角色个人档案（可跨世界携带的个人成长与 10kg 负重整备状态）。
 */
export function createInitialHeroProfile({
  heroId = 'lin_chuan',
  displayName = '林川',
  playerUid = DEFAULT_LOCAL_PLAYER_UID,
} = {}) {
  return {
    schemaVersion: '0.2.0',
    heroId,
    displayName,
    playerUid: String(playerUid || DEFAULT_LOCAL_PLAYER_UID),
    carryWeightKg: 6.2,
    maxCarryWeightKg: 10.0,
    equippedWeapon: '半熔砍刀',
    weaponBladeHoned: false,
    quickSlots: ['止血包 ×2', '旧时代手枪'],
    pityCounter: 0,
  };
}
