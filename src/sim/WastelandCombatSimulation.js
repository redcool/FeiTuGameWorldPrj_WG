// WastelandCombatSimulation.js — 《废土中的正义》纯逻辑轻魂类 3C、8 状态敌人 AI、大世界流式与双模式死亡编排器。
// 零 DOM / Three.js 依赖，可在 Node 下毫秒级执行完整战斗与大世界单元测试。

import { createWorldStreamingOrchestrator } from '../../vendor/FTCommonTools/world-streaming/WorldStreamingOrchestrator.js';
import {
  getAllLootRewards,
  getChunkContentDefinition,
  getEnemyDefinitionById,
  getScavengeDefinitionById,
  resolveRegionDisplayName,
} from '../data/WastelandDataRepository.js';
import {
  PLAYER_COLLISION_RADIUS_METERS,
  STEELBONE_CHUNK_KEY,
  STEELBONE_CONTAINERS,
} from './SteelboneVillageBlueprint.js';
import { createBuildingCollisionAndZoneSystem } from './BuildingCollisionAndZoneSystem.js';
import {
  CONTAINER_OPEN_DURATION_SECONDS,
  CONTAINER_STATES,
  createDeterministicLootManager,
  LOOT_RARITY_META,
} from './DeterministicLootSystem.js';

export const PLAYER_ACTION_STATES = Object.freeze({
  IDLE: 'idle',
  MOVE: 'move',
  ROLL: 'roll',
  ATTACK_LIGHT: 'attackLight',
  ATTACK_HEAVY: 'attackHeavy',
  STAGGER: 'stagger',
  DEAD: 'dead',
});

export const ENEMY_COMBAT_STATES = Object.freeze({
  IDLE: 'Idle',
  PATROL: 'Patrol',
  CHASE: 'Chase',
  ATTACK_WINDUP: 'AttackWindup',
  ATTACK_ACTIVE: 'AttackActive',
  ATTACK_RECOVERY: 'AttackRecovery',
  STAGGERED: 'Staggered',
  DEAD: 'Dead',
});

export const DEATH_OPTIONS = Object.freeze({
  RETRY_BOSS: 'RetryBossChallenge',
  RETREAT_LAY_LOW: 'RetreatAndLayLow',
  REVIVE_WITH_ALLOY: 'ReviveOnSpotWithAlloy',
  RETURN_TO_BASE: 'ReturnToBaseRescue',
});

export const FIELD_MECH_REVIVE_ALLOY_COST = 50;

/**
 * 统一轻魂伤害公式：保底 1 点伤害，穿甲与防御线性减伤。
 */
export function calculateCombatDamage(attackPower, defencePower) {
  return Math.max(1, Math.round(Number(attackPower || 0) - Number(defencePower || 0)));
}

/**
 * 双模式适中难度死亡策略纯函数（与 Unity 端 DeathDecisionPolicy 完全对齐）。
 */
export function evaluateDeathDecisionOptions({
  encounterMode,
  isPilotingMech,
  highEntropyAlloyBalance,
  reviveCost = FIELD_MECH_REVIVE_ALLOY_COST,
}) {
  if (encounterMode === 'BossChallenge') {
    return [
      {
        option: DEATH_OPTIONS.RETRY_BOSS,
        displayTitle: '立即重来',
        description: '满状态回到 Boss 挑战区入口，立即再战（Boss 同步重置满血）。',
        isAvailable: true,
        unavailableReason: '',
      },
      {
        option: DEATH_OPTIONS.RETREAT_LAY_LOW,
        displayTitle: '蛰伏发育',
        description: '平和撤离 Boss 战并返回 03 号掩体安全点，继续搜刮高熵合金提升实力。',
        isAvailable: true,
        unavailableReason: '',
      },
    ];
  }

  const canAfford = highEntropyAlloyBalance >= reviveCost;
  const canReviveOnSpot = Boolean(isPilotingMech) && canAfford;
  let unavailableReason = '';
  if (!isPilotingMech) {
    unavailableReason = '需处于机甲驾驶状态才可启动原地应急复活';
  } else if (!canAfford) {
    unavailableReason = `高熵合金不足（需 ${reviveCost}，当前 ${highEntropyAlloyBalance}）`;
  }

  return [
    {
      option: DEATH_OPTIONS.REVIVE_WITH_ALLOY,
      displayTitle: `消耗 ${reviveCost} 高熵合金原地复活`,
      description: '启动机甲应急修复回路，在当前位置满血恢复继续战斗。',
      isAvailable: canReviveOnSpot,
      unavailableReason,
    },
    {
      option: DEATH_OPTIONS.RETURN_TO_BASE,
      displayTitle: '回基地复活',
      description: '野外昏迷后由过路幸存者运回安全掩体休整（不消耗高熵合金）。',
      isAvailable: true,
      unavailableReason: '',
    },
  ];
}

/**
 * 创建《废土中的正义》完整游戏世界模拟编排器。
 */
export function createWastelandCombatSimulation(options = {}) {
  const listeners = new Map();
  const chunkSizeMeters = Number(options.chunkSizeMeters ?? 100);

  // 持久记录已被搜刮的物资点与已击杀的普通敌人，防止区块重加载反复刷取
  const lootedNodeIds = new Set();
  const defeatedEnemySpawnIds = new Set();
  const visitedSpecialInteractionIds = new Set();

  // 钢骨村 5 栋可进建筑碰撞/滞回系统 + 确定性 4 档防 SL 随机奖励管理器
  const buildingSystem = createBuildingCollisionAndZoneSystem();
  const lootManager = createDeterministicLootManager({
    worldSeed: options.worldSeed ?? 20261206,
    lootRewardRows: getAllLootRewards(),
  });

  // 当前已加载区块的运行期实体表（按 chunkKey 分组，便于卸载与原点漂移平移）
  const chunkEntitiesByKey = new Map();
  const activeEnemies = new Map();
  const activeScavengeNodes = new Map();
  const activeVillageContainers = new Map();
  const activeShelters = new Map();
  let activeBossZone = null;
  let b03AmbushTriggered = false;
  let b02WorkbenchVisited = false;
  let b05TowerOutlookUnlocked = false;
  let activeInteractionPrompt = null;

  const player = {
    position: { x: 50, y: 0, z: 50 }, // 渲染空间坐标（随原点漂移自动平移）
    velocity: { x: 0, y: 0, z: 0 },
    facingYawRadians: 0,
    maxHealth: 100,
    health: 100,
    maxEnergy: 100,
    energy: 100,
    baseAttackPower: 26,
    baseDefencePower: 4,
    mechBonusDefence: 6,
    highEntropyAlloyBalance: 100,
    isPilotingMech: false,
    actionState: PLAYER_ACTION_STATES.IDLE,
    actionElapsedSeconds: 0,
    actionDurationSeconds: 0,
    attackComboStep: 0,
    comboWindowRemainingSeconds: 0,
    attackHitDelivered: false,
    rollDirectionX: 0,
    rollDirectionZ: 1,
    postHitInvulnerabilitySeconds: 0,
    energyRegenDelaySeconds: 0,
    lockedEnemySpawnId: null,
    activeShelterName: '03 号掩体安全点',
    activeShelterLogicalPosition: { x: 50, y: 0, z: 55.8 },
    totalRespawnCount: 0,
  };

  let deathDecisionState = {
    isOpen: false,
    encounterMode: 'FieldExploration',
    bossDisplayName: '',
    options: [],
  };

  let currentRegionTitle = resolveRegionDisplayName(0, 0);
  let nearestScavengePromptNode = null;

  function emit(eventName, payload) {
    const callbacks = listeners.get(eventName);
    if (!callbacks) {
      return;
    }
    for (const callback of callbacks) {
      callback(payload);
    }
  }

  function on(eventName, callback) {
    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }
    listeners.get(eventName).add(callback);
    return () => listeners.get(eventName)?.delete(callback);
  }

  function translateAllEntitiesByOffset(offsetX, offsetZ) {
    player.position.x += offsetX;
    player.position.z += offsetZ;

    for (const enemy of activeEnemies.values()) {
      enemy.position.x += offsetX;
      enemy.position.z += offsetZ;
      enemy.patrolAnchor.x += offsetX;
      enemy.patrolAnchor.z += offsetZ;
      enemy.patrolDestination.x += offsetX;
      enemy.patrolDestination.z += offsetZ;
    }

    for (const node of activeScavengeNodes.values()) {
      node.position.x += offsetX;
      node.position.z += offsetZ;
    }

    for (const container of activeVillageContainers.values()) {
      container.position.x += offsetX;
      container.position.z += offsetZ;
    }

    buildingSystem.translateAllByOffset(offsetX, offsetZ);

    for (const shelter of activeShelters.values()) {
      shelter.position.x += offsetX;
      shelter.position.z += offsetZ;
    }

    if (activeBossZone) {
      activeBossZone.centerPosition.x += offsetX;
      activeBossZone.centerPosition.z += offsetZ;
    }
  }

  function spawnEntitiesForChunk(chunkInfo, renderOrigin) {
    const content = getChunkContentDefinition(chunkInfo.chunkX, chunkInfo.chunkZ);
    const createdHandle = {
      key: chunkInfo.key,
      chunkX: chunkInfo.chunkX,
      chunkZ: chunkInfo.chunkZ,
      theme: content.theme,
      enemyIds: [],
      scavengeIds: [],
      shelterIds: [],
      hasBossZone: false,
      hasSteelboneVillage: false,
    };

    if (chunkInfo.key === STEELBONE_CHUNK_KEY) {
      buildingSystem.loadSteelboneChunk(renderOrigin);
      activeVillageContainers.clear();
      for (const spec of STEELBONE_CONTAINERS) {
        const isClaimed = lootManager.isContainerClaimed(spec.containerId);
        activeVillageContainers.set(spec.containerId, {
          ...spec,
          chunkKey: chunkInfo.key,
          position: {
            x: renderOrigin.x + spec.localPosition.x,
            y: Number(spec.localPosition.y || 0),
            z: renderOrigin.z + spec.localPosition.z,
          },
          state: isClaimed ? CONTAINER_STATES.OPENED_CLAIMED : CONTAINER_STATES.UNOPENED,
          openElapsedSeconds: isClaimed ? CONTAINER_OPEN_DURATION_SECONDS : 0,
          lidOpenRatio: isClaimed ? 1 : 0,
          claimedResult: null,
        });
      }
      createdHandle.hasSteelboneVillage = true;
    }

    for (const shelterSpec of content.shelters) {
      const shelter = {
        id: shelterSpec.id,
        chunkKey: chunkInfo.key,
        displayName: shelterSpec.displayName,
        position: {
          x: renderOrigin.x + shelterSpec.localX,
          y: 0,
          z: renderOrigin.z + shelterSpec.localZ,
        },
        logicalPosition: {
          x: chunkInfo.chunkX * chunkSizeMeters + shelterSpec.localX,
          y: 0,
          z: chunkInfo.chunkZ * chunkSizeMeters + shelterSpec.localZ - 2.2,
        },
      };
      activeShelters.set(shelter.id, shelter);
      createdHandle.shelterIds.push(shelter.id);
    }

    for (const nodeSpec of content.scavengeNodes) {
      const row = getScavengeDefinitionById(nodeSpec.lootTableId);
      const node = {
        lootTableId: nodeSpec.lootTableId,
        chunkKey: chunkInfo.key,
        lootDisplayName: row ? row.lootDisplayName : '废土物资箱',
        highEntropyAlloyReward: row ? row.highEntropyAlloyReward : 25,
        flavorNote: row ? row.flavorNote : '',
        isLooted: lootedNodeIds.has(nodeSpec.lootTableId),
        position: {
          x: renderOrigin.x + nodeSpec.localX,
          y: 0,
          z: renderOrigin.z + nodeSpec.localZ,
        },
      };
      activeScavengeNodes.set(node.lootTableId, node);
      createdHandle.scavengeIds.push(node.lootTableId);
    }

    for (const enemySpec of content.enemies) {
      if (defeatedEnemySpawnIds.has(enemySpec.spawnId)) {
        continue;
      }
      const row = getEnemyDefinitionById(enemySpec.enemyTableId);
      const isHound = enemySpec.enemyTableId === 1002;
      const isRoach = enemySpec.enemyTableId === 1003;
      const isMk4Bot = enemySpec.enemyTableId === 1004;
      const isBoss = Boolean(row?.isBoss);
      const worldX = renderOrigin.x + enemySpec.localX;
      const worldZ = renderOrigin.z + enemySpec.localZ;

      const enemy = {
        spawnId: enemySpec.spawnId,
        chunkKey: chunkInfo.key,
        enemyTableId: enemySpec.enemyTableId,
        displayName: row ? row.enemyDisplayName : '废土敌方单位',
        isBoss,
        isQuadrupedHound: isHound,
        isRadiationRoach: isRoach,
        isArmoredMechBot: isMk4Bot,
        hasFrontArmorShield: isMk4Bot,
        collisionRadiusMeters: isBoss ? 0.8 : isMk4Bot ? 0.65 : isRoach ? 0.32 : 0.45,
        maxHealth: row ? row.maxHealth : 60,
        health: row ? row.maxHealth : 60,
        attackPower: row ? row.attackPower : 18,
        defencePower: row ? row.defencePower : 2,
        detectionRadiusMeters: row ? row.detectionRadiusMeters : 14,
        loseTargetRadiusMeters: Math.max(16, (row ? row.detectionRadiusMeters : 14) + 6),
        attackRangeMeters: isBoss ? 3.4 : isRoach ? 1.65 : isHound ? 2.1 : isMk4Bot ? 2.6 : 2.5,
        attackHitRadiusMeters: isBoss ? 4.2 : isRoach ? 2.0 : isHound ? 2.6 : isMk4Bot ? 3.1 : 3.0,
        patrolSpeedMetersPerSecond: isRoach ? 2.6 : isHound ? 3.2 : isBoss ? 1.8 : isMk4Bot ? 1.9 : 2.1,
        chaseSpeedMetersPerSecond: isRoach ? 4.5 : isHound ? 5.6 : isBoss ? 3.4 : isMk4Bot ? 3.2 : 3.8,
        attackWindupSeconds: row ? row.attackWindupSeconds : 0.65,
        attackActiveSeconds: 0.22,
        attackRecoverySeconds: isRoach ? 0.55 : isHound ? 0.65 : 0.9,
        staggerDurationSeconds: isBoss ? 0.28 : isMk4Bot ? 0.32 : 0.45,
        dropHighEntropyAlloy: row ? row.dropHighEntropyAlloy : 15,
        position: { x: worldX, y: 0, z: worldZ },
        patrolAnchor: { x: worldX, y: 0, z: worldZ },
        patrolDestination: { x: worldX, y: 0, z: worldZ },
        facingYawRadians: Math.PI,
        state: ENEMY_COMBAT_STATES.IDLE,
        stateElapsedSeconds: 0,
        hasDealtDamageInCurrentSwing: false,
        hitFlashSeconds: 0,
      };
      activeEnemies.set(enemy.spawnId, enemy);
      createdHandle.enemyIds.push(enemy.spawnId);
    }

    if (content.bossEncounter) {
      const bossSpec = content.bossEncounter;
      activeBossZone = {
        chunkKey: chunkInfo.key,
        spawnId: bossSpec.spawnId,
        displayName: bossSpec.displayName,
        radiusMeters: bossSpec.radiusMeters,
        centerPosition: {
          x: renderOrigin.x + bossSpec.localX,
          y: 0,
          z: renderOrigin.z + bossSpec.localZ,
        },
        retryEntryLogicalPosition: {
          x: chunkInfo.chunkX * chunkSizeMeters + bossSpec.retryEntryLocalX,
          y: 0,
          z: chunkInfo.chunkZ * chunkSizeMeters + bossSpec.retryEntryLocalZ,
        },
        isEncounterActive: false,
      };
      createdHandle.hasBossZone = true;
    }

    chunkEntitiesByKey.set(chunkInfo.key, createdHandle);
    emit('chunkLoaded', { chunkInfo, renderOrigin, handle: createdHandle });
    return createdHandle;
  }

  function unloadEntitiesForChunk(chunkInfo, handle) {
    if (handle) {
      for (const enemyId of handle.enemyIds) {
        if (player.lockedEnemySpawnId === enemyId) {
          player.lockedEnemySpawnId = null;
        }
        activeEnemies.delete(enemyId);
      }
      for (const nodeId of handle.scavengeIds) {
        activeScavengeNodes.delete(nodeId);
      }
      for (const shelterId of handle.shelterIds) {
        activeShelters.delete(shelterId);
      }
      if (handle.hasBossZone && activeBossZone && activeBossZone.chunkKey === chunkInfo.key) {
        activeBossZone = null;
      }
      if (handle.hasSteelboneVillage && chunkInfo.key === STEELBONE_CHUNK_KEY) {
        buildingSystem.unloadSteelboneChunk();
        activeVillageContainers.clear();
      }
    }
    chunkEntitiesByKey.delete(chunkInfo.key);
    emit('chunkUnloaded', { chunkInfo });
  }

  const worldStreaming = createWorldStreamingOrchestrator({
    config: {
      chunkSizeMeters,
      loadRadiusChunks: 1,
      unloadRadiusChunks: 2,
      originShiftThresholdMeters: 75,
      minChunkX: -2,
      maxChunkX: 2,
      minChunkZ: -2,
      maxChunkZ: 2,
    },
    onLoadChunk(chunkInfo, renderOrigin) {
      return spawnEntitiesForChunk(chunkInfo, renderOrigin);
    },
    onUnloadChunk(chunkInfo, handle) {
      unloadEntitiesForChunk(chunkInfo, handle);
    },
    onOriginShifted(shiftEvent) {
      translateAllEntitiesByOffset(
        shiftEvent.renderTranslationOffset.x,
        shiftEvent.renderTranslationOffset.z
      );
      emit('originShifted', shiftEvent);
    },
    onTrackedChunkChanged(previousChunk, nextChunk) {
      currentRegionTitle = resolveRegionDisplayName(nextChunk.chunkX, nextChunk.chunkZ);
      emit('regionChanged', { previousChunk, nextChunk, regionTitle: currentRegionTitle });
    },
  });

  // 初始化区块 (0,0) 九宫格
  worldStreaming.updateTrackedRenderPosition(player.position);

  function isPlayerAlive() {
    return player.health > 0 && player.actionState !== PLAYER_ACTION_STATES.DEAD;
  }

  function isPlayerInvulnerable() {
    if (player.postHitInvulnerabilitySeconds > 0) {
      return true;
    }
    if (player.actionState === PLAYER_ACTION_STATES.ROLL && player.actionElapsedSeconds <= 0.38) {
      return true;
    }
    return false;
  }

  function toggleMechPilotMode() {
    if (!isPlayerAlive()) {
      return false;
    }
    player.isPilotingMech = !player.isPilotingMech;
    emit('mechStateChanged', { isPilotingMech: player.isPilotingMech });
    return player.isPilotingMech;
  }

  function setMechPilotMode(pilotingMech) {
    const nextValue = Boolean(pilotingMech);
    if (player.isPilotingMech === nextValue) {
      return;
    }
    player.isPilotingMech = nextValue;
    emit('mechStateChanged', { isPilotingMech: player.isPilotingMech });
  }

  function toggleTargetLockOn() {
    if (!isPlayerAlive()) {
      player.lockedEnemySpawnId = null;
      return null;
    }
    if (player.lockedEnemySpawnId) {
      player.lockedEnemySpawnId = null;
      emit('lockTargetChanged', { enemy: null });
      return null;
    }

    let closestEnemy = null;
    let closestDistanceSquared = 16 * 16;
    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        continue;
      }
      const distSq = horizontalDistanceSquared(player.position, enemy.position);
      if (distSq < closestDistanceSquared) {
        closestDistanceSquared = distSq;
        closestEnemy = enemy;
      }
    }

    player.lockedEnemySpawnId = closestEnemy ? closestEnemy.spawnId : null;
    emit('lockTargetChanged', { enemy: closestEnemy });
    return closestEnemy;
  }

  function triggerPlayerRoll(moveWorldX, moveWorldZ) {
    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      return false;
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.ROLL ||
      player.actionState === PLAYER_ACTION_STATES.STAGGER
    ) {
      return false;
    }
    const rollEnergyCost = 22;
    if (player.energy < rollEnergyCost) {
      return false;
    }

    player.energy = Math.max(0, player.energy - rollEnergyCost);
    player.energyRegenDelaySeconds = 0.6;
    player.actionState = PLAYER_ACTION_STATES.ROLL;
    player.actionElapsedSeconds = 0;
    player.actionDurationSeconds = 0.48;

    const length = Math.hypot(moveWorldX, moveWorldZ);
    if (length > 0.05) {
      player.rollDirectionX = moveWorldX / length;
      player.rollDirectionZ = moveWorldZ / length;
      player.facingYawRadians = Math.atan2(player.rollDirectionX, player.rollDirectionZ);
    } else {
      player.rollDirectionX = Math.sin(player.facingYawRadians);
      player.rollDirectionZ = Math.cos(player.facingYawRadians);
    }

    emit('playerRoll', { position: { ...player.position } });
    return true;
  }

  function triggerPlayerAttack(isHeavyAttack = false) {
    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      return false;
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.ROLL ||
      player.actionState === PLAYER_ACTION_STATES.STAGGER
    ) {
      return false;
    }
    if (
      (player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
        player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY) &&
      player.actionElapsedSeconds < player.actionDurationSeconds * 0.65
    ) {
      return false;
    }

    const energyCost = isHeavyAttack ? 28 : 14;
    if (player.energy < energyCost) {
      return false;
    }

    player.energy = Math.max(0, player.energy - energyCost);
    player.energyRegenDelaySeconds = 0.65;
    player.actionState = isHeavyAttack
      ? PLAYER_ACTION_STATES.ATTACK_HEAVY
      : PLAYER_ACTION_STATES.ATTACK_LIGHT;
    player.actionElapsedSeconds = 0;
    player.actionDurationSeconds = isHeavyAttack ? 0.56 : 0.38;
    player.attackHitDelivered = false;
    player.attackComboStep = isHeavyAttack
      ? 0
      : player.comboWindowRemainingSeconds > 0
        ? (player.attackComboStep % 3) + 1
        : 1;
    player.comboWindowRemainingSeconds = 0.9;

    // 锁定目标时自动面向敌人挥刀，提升轻魂近战跟手度
    const lockedEnemy = player.lockedEnemySpawnId ? activeEnemies.get(player.lockedEnemySpawnId) : null;
    if (lockedEnemy && lockedEnemy.state !== ENEMY_COMBAT_STATES.DEAD) {
      player.facingYawRadians = Math.atan2(
        lockedEnemy.position.x - player.position.x,
        lockedEnemy.position.z - player.position.z
      );
    }

    emit('weaponSwing', {
      isHeavyAttack,
      comboStep: player.attackComboStep,
      position: { ...player.position },
      facingYawRadians: player.facingYawRadians,
    });
    return true;
  }

  function applyDamageToEnemy(enemy, attackPower) {
    if (!enemy || enemy.state === ENEMY_COMBAT_STATES.DEAD) {
      return false;
    }

    const damageAmount = calculateCombatDamage(attackPower, enemy.defencePower);
    enemy.health = Math.max(0, enemy.health - damageAmount);
    enemy.hitFlashSeconds = 0.16;

    emit('enemyDamaged', {
      enemy,
      damageAmount,
      remainingHealth: enemy.health,
      position: { ...enemy.position },
    });

    if (enemy.health <= 0) {
      enemy.state = ENEMY_COMBAT_STATES.DEAD;
      enemy.stateElapsedSeconds = 0;
      if (!enemy.isBoss) {
        defeatedEnemySpawnIds.add(enemy.spawnId);
      }
      if (player.lockedEnemySpawnId === enemy.spawnId) {
        player.lockedEnemySpawnId = null;
        emit('lockTargetChanged', { enemy: null });
      }
      if (enemy.dropHighEntropyAlloy > 0) {
        player.highEntropyAlloyBalance += enemy.dropHighEntropyAlloy;
        emit('alloyChanged', {
          balance: player.highEntropyAlloyBalance,
          delta: enemy.dropHighEntropyAlloy,
        });
      }
      if (activeBossZone && activeBossZone.spawnId === enemy.spawnId) {
        activeBossZone.isEncounterActive = false;
      }
      emit('enemyDied', {
        enemy,
        dropAlloy: enemy.dropHighEntropyAlloy,
        position: { ...enemy.position },
      });
      return true;
    }

    enemy.state = ENEMY_COMBAT_STATES.STAGGERED;
    enemy.stateElapsedSeconds = 0;
    return true;
  }

  function tryApplyEnemyDamageToPlayer(attackerPower) {
    if (!isPlayerAlive() || isPlayerInvulnerable()) {
      return false;
    }

    const effectiveDefence =
      player.baseDefencePower + (player.isPilotingMech ? player.mechBonusDefence : 0);
    const damageAmount = calculateCombatDamage(attackerPower, effectiveDefence);
    player.health = Math.max(0, player.health - damageAmount);
    player.postHitInvulnerabilitySeconds = 0.55;

    emit('playerDamaged', {
      damageAmount,
      remainingHealth: player.health,
      position: { ...player.position },
    });

    if (player.health <= 0) {
      player.actionState = PLAYER_ACTION_STATES.DEAD;
      player.actionElapsedSeconds = 0;
      openDeathDecisionModal();
      emit('playerDied', { position: { ...player.position } });
    } else {
      player.actionState = PLAYER_ACTION_STATES.STAGGER;
      player.actionElapsedSeconds = 0;
      player.actionDurationSeconds = 0.24;
    }

    return true;
  }

  function spawnB03AmbushHound(sourceContainer) {
    if (b03AmbushTriggered) {
      return;
    }
    b03AmbushTriggered = true;
    const spawnId = 'hound_b03_ambush';
    if (defeatedEnemySpawnIds.has(spawnId) || activeEnemies.has(spawnId)) {
      return;
    }
    const row = getEnemyDefinitionById(1002);
    // 伏击猎犬刷新在 B03 西侧正门外（相对中排箱 x-7.4, z+0.5，对应逻辑坐标约 66.6, 54.0）
    const spawnX = sourceContainer.position.x - 7.4;
    const spawnZ = sourceContainer.position.z + 0.5;
    const hound = {
      spawnId,
      chunkKey: sourceContainer.chunkKey,
      enemyTableId: 1002,
      displayName: row ? row.enemyDisplayName : '机械猎犬',
      isBoss: false,
      isQuadrupedHound: true,
      isRadiationRoach: false,
      isArmoredMechBot: false,
      hasFrontArmorShield: false,
      collisionRadiusMeters: 0.45,
      maxHealth: row ? row.maxHealth : 45,
      health: row ? row.maxHealth : 45,
      attackPower: row ? row.attackPower : 16,
      defencePower: row ? row.defencePower : 1,
      detectionRadiusMeters: 18,
      loseTargetRadiusMeters: 24,
      attackRangeMeters: 2.1,
      attackHitRadiusMeters: 2.6,
      patrolSpeedMetersPerSecond: 3.2,
      chaseSpeedMetersPerSecond: 5.6,
      attackWindupSeconds: row ? row.attackWindupSeconds : 0.45,
      attackActiveSeconds: 0.22,
      attackRecoverySeconds: 0.65,
      staggerDurationSeconds: 0.45,
      dropHighEntropyAlloy: row ? row.dropHighEntropyAlloy : 15,
      position: { x: spawnX, y: 0, z: spawnZ },
      patrolAnchor: { x: spawnX, y: 0, z: spawnZ },
      patrolDestination: { x: spawnX, y: 0, z: spawnZ },
      facingYawRadians: Math.PI * 0.5,
      state: ENEMY_COMBAT_STATES.CHASE,
      stateElapsedSeconds: 0,
      hasDealtDamageInCurrentSwing: false,
      hitFlashSeconds: 0,
    };
    activeEnemies.set(spawnId, hound);
    const chunkHandle = chunkEntitiesByKey.get(sourceContainer.chunkKey);
    if (chunkHandle) {
      chunkHandle.enemyIds.push(spawnId);
    }
    emit('ambushTriggered', {
      triggerId: 'b03_hound_ambush',
      enemy: hound,
      position: { ...hound.position },
    });
    emit('narrativeToast', {
      title: '警报 · 猎犬伏击',
      message: '废品库西门外窜出一只巡逻机械猎犬！可由北侧破窗翻越突围或就地迎战。',
      tone: 'warning',
    });
  }

  function finalizeContainerClaim(container) {
    if (!container || container.state === CONTAINER_STATES.OPENED_CLAIMED) {
      return null;
    }

    const result = lootManager.claimContainer(container, container.chunkKey);
    container.state = CONTAINER_STATES.OPENED_CLAIMED;
    container.openElapsedSeconds = CONTAINER_OPEN_DURATION_SECONDS;
    container.lidOpenRatio = 1;
    container.claimedResult = result;

    if (!result) {
      return null;
    }

    if (container.legacyLootTableId) {
      lootedNodeIds.add(container.legacyLootTableId);
    }

    if (result.alloyReward > 0) {
      player.highEntropyAlloyBalance += result.alloyReward;
      emit('alloyChanged', {
        balance: player.highEntropyAlloyBalance,
        delta: result.alloyReward,
      });
    }

    emit('containerClaimed', {
      container,
      result,
      position: { ...container.position },
    });

    if (container.legacyLootTableId) {
      emit('scavengeLooted', {
        node: {
          lootTableId: container.legacyLootTableId,
          lootDisplayName: container.displayName,
          highEntropyAlloyReward: result.alloyReward,
        },
        reward: result.alloyReward,
        position: { ...container.position },
      });
    }

    if (container.narrativeMessage) {
      emit('narrativeToast', {
        title: container.displayName,
        message: container.narrativeMessage,
        tone: 'info',
      });
    }

    if (container.onClaimTrigger === 'b03_hound_ambush') {
      spawnB03AmbushHound(container);
    } else if (container.onClaimTrigger === 'b05_tower_outlook') {
      b05TowerOutlookUnlocked = true;
      emit('narrativeToast', {
        title: '哨台视野解锁',
        message: '已登顶东村口车牌瞭望岗哨，标定村东旧国道残骸与北侧平川废墟方向！',
        tone: 'rare',
      });
    }

    return result;
  }

  function tryOpenVillageContainer(containerId, { immediate = false } = {}) {
    const container = activeVillageContainers.get(containerId);
    if (!container) {
      return { triggered: false, reason: 'not_found' };
    }

    // 特殊交互点 1：03 号掩体安全终端（休整回满生命/精力 + 刷新安全复活点 + 播放日志）
    if (container.interactionKind === 'terminal') {
      visitedSpecialInteractionIds.add(container.containerId);
      player.health = player.maxHealth;
      player.energy = player.maxEnergy;
      player.activeShelterName = '03 号掩体安全点';
      emit('shelterActivated', { container });
      emit('narrativeToast', {
        title: container.displayName,
        message: container.narrativeMessage || '已同步 03 号掩体安全点，生命与精力已恢复。',
        tone: 'safe',
      });
      return { triggered: true, kind: 'terminal', container };
    }

    // 特殊交互点 2：东风-07 停机工坊整备台
    if (container.interactionKind === 'workbench') {
      visitedSpecialInteractionIds.add(container.containerId);
      b02WorkbenchVisited = true;
      emit('workbenchActivated', { container });
      emit('narrativeToast', {
        title: container.displayName,
        message: container.narrativeMessage || '东风-07 整备回路诊断就绪。',
        tone: 'info',
      });
      return { triggered: true, kind: 'workbench', container };
    }

    // 常规随机奖励容器（严格状态机：UNOPENED -> OPENING(0.45s) -> OPENED_CLAIMED 防重复拾取）
    if (container.state !== CONTAINER_STATES.UNOPENED) {
      return { triggered: false, reason: 'already_opening_or_claimed', container };
    }

    if (immediate) {
      const result = finalizeContainerClaim(container);
      return { triggered: true, kind: 'loot', claimed: true, container, result };
    }

    container.state = CONTAINER_STATES.OPENING;
    container.openElapsedSeconds = 0;
    container.lidOpenRatio = 0;
    emit('containerOpeningStarted', { container, position: { ...container.position } });
    return { triggered: true, kind: 'loot', opening: true, container };
  }

  function findNearestInteractableContainer() {
    let bestContainer = null;
    let bestDistSq = 2.85 * 2.85;

    for (const container of activeVillageContainers.values()) {
      if (container.interactionKind === 'loot' && container.state === CONTAINER_STATES.OPENED_CLAIMED) {
        continue;
      }
      if (Math.abs((player.position.y || 0) - (container.position.y || 0)) > 1.8) {
        continue;
      }
      const distSq = horizontalDistanceSquared(player.position, container.position);
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        bestContainer = container;
      }
    }
    return bestContainer;
  }

  function tryInteractDoor(explicitOpeningId = null) {
    const result = buildingSystem.tryInteractDoor(player.position, explicitOpeningId);
    if (result.triggered) {
      emit('doorStateChanged', result);
      if (result.action === 'unlock_one_way') {
        emit('narrativeToast', {
          title: '快捷通路已开启',
          message: '已从诊所内部拔闩解锁东侧暗门，现可双向直通村东土路！',
          tone: 'safe',
        });
      } else if (result.action === 'window_vault') {
        emit('narrativeToast', {
          title: '翻越破窗',
          message: '已穿过废品库北侧破窗。',
          tone: 'info',
        });
      }
    } else if (result.reason === 'locked_from_outside') {
      emit('narrativeToast', {
        title: '门闩反锁',
        message: '诊所东侧暗门从内部反锁，需绕行北门进入后拔闩解锁。',
        tone: 'warning',
      });
    }
    return result;
  }

  function tryInteractNearest() {
    // 交互优先级：① 附近门扇/破窗 -> ② 钢骨村 15 处探索容器/终端/工坊台 -> ③ 室外旧版物资箱
    const doorPrompt = buildingSystem.findNearestInteractableDoor(player.position);
    if (doorPrompt) {
      if (doorPrompt.disabled) {
        if (doorPrompt.door?.doorType === 'one_way_inside_east') {
          emit('narrativeToast', {
            title: '门闩反锁',
            message: '诊所东侧暗门从内部反锁，需绕行北门进入后拔闩解锁。',
            tone: 'warning',
          });
        }
        return { triggered: false, kind: 'door', reason: 'locked_or_busy', door: doorPrompt.door };
      }
      return { kind: 'door', ...tryInteractDoor(doorPrompt.door.openingId) };
    }

    const nearestContainer = findNearestInteractableContainer();
    if (nearestContainer) {
      if (nearestContainer.state === CONTAINER_STATES.OPENING) {
        return { triggered: false, kind: 'container', reason: 'opening_in_progress', container: nearestContainer };
      }
      return { kind: 'container', ...tryOpenVillageContainer(nearestContainer.containerId) };
    }

    if (nearestScavengePromptNode && !nearestScavengePromptNode.isLooted) {
      const ok = tryScavengeNearestNode(nearestScavengePromptNode.lootTableId);
      return { triggered: ok, kind: 'legacy_scavenge' };
    }

    return { triggered: false, kind: 'none' };
  }

  function tryScavengeNearestNode(explicitLootTableId = null) {
    if (explicitLootTableId !== null) {
      const targetNode = activeScavengeNodes.get(explicitLootTableId);
      if (targetNode) {
        if (targetNode.isLooted) {
          return false;
        }
        targetNode.isLooted = true;
        lootedNodeIds.add(targetNode.lootTableId);
        player.highEntropyAlloyBalance += targetNode.highEntropyAlloyReward;
        if (nearestScavengePromptNode === targetNode) {
          nearestScavengePromptNode = null;
        }
        emit('alloyChanged', {
          balance: player.highEntropyAlloyBalance,
          delta: targetNode.highEntropyAlloyReward,
        });
        emit('scavengeLooted', {
          node: targetNode,
          reward: targetNode.highEntropyAlloyReward,
          position: { ...targetNode.position },
        });
        return true;
      }

      // 兼容旧版单测调用 tryScavengeNearestNode(3001)：映射到 B01 应急补给箱立即领取
      for (const container of activeVillageContainers.values()) {
        if (container.legacyLootTableId === explicitLootTableId) {
          const outcome = tryOpenVillageContainer(container.containerId, { immediate: true });
          return Boolean(outcome.triggered);
        }
      }
      return false;
    }

    return Boolean(tryInteractNearest().triggered);
  }

  function openDeathDecisionModal() {
    const isBossBattle = Boolean(activeBossZone && activeBossZone.isEncounterActive);
    const encounterMode = isBossBattle ? 'BossChallenge' : 'FieldExploration';
    deathDecisionState = {
      isOpen: true,
      encounterMode,
      bossDisplayName: isBossBattle ? activeBossZone.displayName : '',
      options: evaluateDeathDecisionOptions({
        encounterMode,
        isPilotingMech: player.isPilotingMech,
        highEntropyAlloyBalance: player.highEntropyAlloyBalance,
      }),
    };
    emit('deathDecisionOpened', { ...deathDecisionState });
  }

  function trySelectDeathOption(selectedOption) {
    if (!deathDecisionState.isOpen) {
      return false;
    }
    const matched = deathDecisionState.options.find((entry) => entry.option === selectedOption);
    if (!matched || !matched.isAvailable) {
      return false;
    }

    if (selectedOption === DEATH_OPTIONS.RETRY_BOSS && activeBossZone) {
      const bossEnemy = activeEnemies.get(activeBossZone.spawnId);
      if (bossEnemy) {
        bossEnemy.health = bossEnemy.maxHealth;
        bossEnemy.state = ENEMY_COMBAT_STATES.IDLE;
        bossEnemy.stateElapsedSeconds = 0;
        bossEnemy.position.x = bossEnemy.patrolAnchor.x;
        bossEnemy.position.z = bossEnemy.patrolAnchor.z;
      }
      teleportPlayerToLogicalPosition(activeBossZone.retryEntryLogicalPosition);
      activeBossZone.isEncounterActive = true;
    } else if (selectedOption === DEATH_OPTIONS.RETREAT_LAY_LOW) {
      if (activeBossZone) {
        activeBossZone.isEncounterActive = false;
        const bossEnemy = activeEnemies.get(activeBossZone.spawnId);
        if (bossEnemy) {
          bossEnemy.health = bossEnemy.maxHealth;
          bossEnemy.state = ENEMY_COMBAT_STATES.IDLE;
          bossEnemy.position.x = bossEnemy.patrolAnchor.x;
          bossEnemy.position.z = bossEnemy.patrolAnchor.z;
        }
      }
      teleportPlayerToLogicalPosition(player.activeShelterLogicalPosition);
    } else if (selectedOption === DEATH_OPTIONS.REVIVE_WITH_ALLOY) {
      if (!player.isPilotingMech || player.highEntropyAlloyBalance < FIELD_MECH_REVIVE_ALLOY_COST) {
        return false;
      }
      player.highEntropyAlloyBalance -= FIELD_MECH_REVIVE_ALLOY_COST;
      emit('alloyChanged', {
        balance: player.highEntropyAlloyBalance,
        delta: -FIELD_MECH_REVIVE_ALLOY_COST,
      });
    } else if (selectedOption === DEATH_OPTIONS.RETURN_TO_BASE) {
      teleportPlayerToLogicalPosition(player.activeShelterLogicalPosition);
    } else {
      return false;
    }

    player.health = player.maxHealth;
    player.energy = player.maxEnergy;
    player.actionState = PLAYER_ACTION_STATES.IDLE;
    player.actionElapsedSeconds = 0;
    player.postHitInvulnerabilitySeconds = 0.8;
    player.totalRespawnCount += 1;

    deathDecisionState = {
      isOpen: false,
      encounterMode: 'FieldExploration',
      bossDisplayName: '',
      options: [],
    };
    emit('deathDecisionResolved', { selectedOption });
    emit('playerRevived', { selectedOption, position: { ...player.position } });
    return true;
  }

  function teleportPlayerToLogicalPosition(logicalPosition) {
    const result = worldStreaming.teleportToLogicalPosition(logicalPosition);
    player.position.x = result.adjustedRenderPosition.x;
    player.position.y = result.adjustedRenderPosition.y;
    player.position.z = result.adjustedRenderPosition.z;
    emit('playerTeleported', {
      logicalPosition: result.logicalPosition,
      renderPosition: { ...player.position },
    });
    return result;
  }

  function deliverPlayerMeleeArcHit() {
    const isHeavy = player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
    const reachMeters = isHeavy ? 3.5 : 2.9;
    const attackPower = isHeavy
      ? Math.round(player.baseAttackPower * 1.65)
      : player.baseAttackPower + (player.attackComboStep === 3 ? 8 : 0);

    const forwardX = Math.sin(player.facingYawRadians);
    const forwardZ = Math.cos(player.facingYawRadians);

    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        continue;
      }
      const deltaX = enemy.position.x - player.position.x;
      const deltaZ = enemy.position.z - player.position.z;
      const distance = Math.hypot(deltaX, deltaZ);
      if (distance > reachMeters) {
        continue;
      }
      if (distance > 0.35) {
        const dot = (deltaX / distance) * forwardX + (deltaZ / distance) * forwardZ;
        if (dot < 0.15) {
          continue;
        }
      }
      let effectiveAttackPower = attackPower;
      // B05 MK-4 轮式防御机器人：正面钢板减伤 40%，绕背核心弱点 ×1.8 增伤
      if (enemy.hasFrontArmorShield && distance > 0.05) {
        const enemyForwardX = Math.sin(enemy.facingYawRadians);
        const enemyForwardZ = Math.cos(enemy.facingYawRadians);
        const toPlayerX = (player.position.x - enemy.position.x) / distance;
        const toPlayerZ = (player.position.z - enemy.position.z) / distance;
        const facingDot = toPlayerX * enemyForwardX + toPlayerZ * enemyForwardZ;
        if (facingDot > 0.25) {
          effectiveAttackPower = Math.max(1, Math.round(attackPower * 0.6));
        } else if (facingDot < -0.25) {
          effectiveAttackPower = Math.round(attackPower * 1.8);
        }
      }
      applyDamageToEnemy(enemy, effectiveAttackPower);
    }
  }

  function updatePlayer(deltaSeconds, input) {
    if (player.postHitInvulnerabilitySeconds > 0) {
      player.postHitInvulnerabilitySeconds = Math.max(0, player.postHitInvulnerabilitySeconds - deltaSeconds);
    }
    if (player.comboWindowRemainingSeconds > 0) {
      player.comboWindowRemainingSeconds = Math.max(0, player.comboWindowRemainingSeconds - deltaSeconds);
    }
    if (player.energyRegenDelaySeconds > 0) {
      player.energyRegenDelaySeconds = Math.max(0, player.energyRegenDelaySeconds - deltaSeconds);
    } else if (isPlayerAlive()) {
      player.energy = Math.min(player.maxEnergy, player.energy + 26 * deltaSeconds);
    }

    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      player.velocity.x = 0;
      player.velocity.z = 0;
      return;
    }

    const moveWorldX = Number(input.moveWorldX || 0);
    const moveWorldZ = Number(input.moveWorldZ || 0);

    if (input.toggleMechPressed) {
      toggleMechPilotMode();
    }
    if (input.toggleLockPressed) {
      toggleTargetLockOn();
    }
    if (input.interactPressed) {
      tryInteractNearest();
    }
    if (input.rollPressed) {
      triggerPlayerRoll(moveWorldX, moveWorldZ);
    } else if (input.heavyAttackPressed) {
      triggerPlayerAttack(true);
    } else if (input.lightAttackPressed) {
      triggerPlayerAttack(false);
    }

    if (player.actionState === PLAYER_ACTION_STATES.ROLL) {
      player.actionElapsedSeconds += deltaSeconds;
      const rollSpeed = 9.4;
      player.velocity.x = player.rollDirectionX * rollSpeed;
      player.velocity.z = player.rollDirectionZ * rollSpeed;
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: true,
      });
      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
      }
      return;
    }

    if (
      player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY
    ) {
      player.actionElapsedSeconds += deltaSeconds;
      // 攻击前冲小步，增加轻魂挥刀打击惯性
      const lungeSpeed = player.actionElapsedSeconds < 0.14 ? 2.8 : 0;
      player.velocity.x = Math.sin(player.facingYawRadians) * lungeSpeed;
      player.velocity.z = Math.cos(player.facingYawRadians) * lungeSpeed;
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: false,
      });

      const hitWindowStart = player.actionDurationSeconds * 0.36;
      if (!player.attackHitDelivered && player.actionElapsedSeconds >= hitWindowStart) {
        player.attackHitDelivered = true;
        deliverPlayerMeleeArcHit();
      }

      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
      }
      return;
    }

    if (player.actionState === PLAYER_ACTION_STATES.STAGGER) {
      player.actionElapsedSeconds += deltaSeconds;
      player.velocity.x = 0;
      player.velocity.z = 0;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: false,
      });
      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
      }
      return;
    }

    // 自由移动
    const moveMagnitude = Math.hypot(moveWorldX, moveWorldZ);
    const moveSpeedMetersPerSecond = player.isPilotingMech ? 7.2 : 6.0;
    if (moveMagnitude > 0.05) {
      const clampedMag = Math.min(1, moveMagnitude);
      const dirX = moveWorldX / moveMagnitude;
      const dirZ = moveWorldZ / moveMagnitude;
      player.velocity.x = dirX * moveSpeedMetersPerSecond * clampedMag;
      player.velocity.z = dirZ * moveSpeedMetersPerSecond * clampedMag;
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      player.facingYawRadians = Math.atan2(dirX, dirZ);
      player.actionState = PLAYER_ACTION_STATES.MOVE;
    } else {
      player.velocity.x = 0;
      player.velocity.z = 0;
      player.actionState = PLAYER_ACTION_STATES.IDLE;
    }

    // 建筑墙体、关闭门扇、室内障碍与 B05 哨台斜坡统一 2.5D 碰撞求解
    buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
      isRolling: false,
    });

    // 若已锁定目标且目标存活，移动时始终面向锁定敌人
    const lockedEnemy = player.lockedEnemySpawnId ? activeEnemies.get(player.lockedEnemySpawnId) : null;
    if (lockedEnemy && lockedEnemy.state !== ENEMY_COMBAT_STATES.DEAD) {
      const dist = Math.hypot(
        lockedEnemy.position.x - player.position.x,
        lockedEnemy.position.z - player.position.z
      );
      if (dist > 22) {
        player.lockedEnemySpawnId = null;
        emit('lockTargetChanged', { enemy: null });
      } else {
        player.facingYawRadians = Math.atan2(
          lockedEnemy.position.x - player.position.x,
          lockedEnemy.position.z - player.position.z
        );
      }
    }
  }

  function updateEnemies(deltaSeconds) {
    const alivePlayer = isPlayerAlive();

    for (const enemy of activeEnemies.values()) {
      if (enemy.hitFlashSeconds > 0) {
        enemy.hitFlashSeconds = Math.max(0, enemy.hitFlashSeconds - deltaSeconds);
      }
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        continue;
      }

      enemy.stateElapsedSeconds += deltaSeconds;
      const deltaX = player.position.x - enemy.position.x;
      const deltaZ = player.position.z - enemy.position.z;
      const verticalDelta = Math.abs((player.position.y || 0) - (enemy.position.y || 0));
      const distanceToPlayer = Math.hypot(deltaX, deltaZ);
      const canReachVertically = verticalDelta <= 2.4;

      switch (enemy.state) {
        case ENEMY_COMBAT_STATES.STAGGERED:
          if (enemy.stateElapsedSeconds >= enemy.staggerDurationSeconds) {
            enemy.state = alivePlayer ? ENEMY_COMBAT_STATES.CHASE : ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
          }
          break;

        case ENEMY_COMBAT_STATES.ATTACK_WINDUP:
          if (alivePlayer) {
            enemy.facingYawRadians = Math.atan2(deltaX, deltaZ);
          }
          if (enemy.stateElapsedSeconds >= enemy.attackWindupSeconds) {
            enemy.state = ENEMY_COMBAT_STATES.ATTACK_ACTIVE;
            enemy.stateElapsedSeconds = 0;
            enemy.hasDealtDamageInCurrentSwing = false;
          }
          break;

        case ENEMY_COMBAT_STATES.ATTACK_ACTIVE:
          if (
            !enemy.hasDealtDamageInCurrentSwing &&
            alivePlayer &&
            canReachVertically &&
            distanceToPlayer <= enemy.attackHitRadiusMeters
          ) {
            enemy.hasDealtDamageInCurrentSwing = true;
            tryApplyEnemyDamageToPlayer(enemy.attackPower);
          }
          if (enemy.stateElapsedSeconds >= enemy.attackActiveSeconds) {
            enemy.state = ENEMY_COMBAT_STATES.ATTACK_RECOVERY;
            enemy.stateElapsedSeconds = 0;
          }
          break;

        case ENEMY_COMBAT_STATES.ATTACK_RECOVERY:
          if (enemy.stateElapsedSeconds >= enemy.attackRecoverySeconds) {
            enemy.state =
              alivePlayer && canReachVertically && distanceToPlayer <= enemy.loseTargetRadiusMeters
                ? ENEMY_COMBAT_STATES.CHASE
                : ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
          }
          break;

        case ENEMY_COMBAT_STATES.CHASE:
          if (!alivePlayer || !canReachVertically || distanceToPlayer > enemy.loseTargetRadiusMeters) {
            enemy.state = ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
          } else if (distanceToPlayer <= enemy.attackRangeMeters) {
            enemy.state = ENEMY_COMBAT_STATES.ATTACK_WINDUP;
            enemy.stateElapsedSeconds = 0;
          } else if (distanceToPlayer > 0.01) {
            const step = enemy.chaseSpeedMetersPerSecond * deltaSeconds;
            enemy.position.x += (deltaX / distanceToPlayer) * step;
            enemy.position.z += (deltaZ / distanceToPlayer) * step;
            enemy.facingYawRadians = Math.atan2(deltaX, deltaZ);
            buildingSystem.resolveEntityMovement(enemy.position, enemy.collisionRadiusMeters || 0.45, {
              isEnemy: true,
            });
          }
          break;

        case ENEMY_COMBAT_STATES.PATROL: {
          if (alivePlayer && canReachVertically && distanceToPlayer <= enemy.detectionRadiusMeters) {
            enemy.state = ENEMY_COMBAT_STATES.CHASE;
            enemy.stateElapsedSeconds = 0;
            break;
          }
          const toPatrolX = enemy.patrolDestination.x - enemy.position.x;
          const toPatrolZ = enemy.patrolDestination.z - enemy.position.z;
          const patrolDistance = Math.hypot(toPatrolX, toPatrolZ);
          if (patrolDistance <= 0.45) {
            enemy.state = ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
          } else {
            const step = Math.min(patrolDistance, enemy.patrolSpeedMetersPerSecond * deltaSeconds);
            enemy.position.x += (toPatrolX / patrolDistance) * step;
            enemy.position.z += (toPatrolZ / patrolDistance) * step;
            enemy.facingYawRadians = Math.atan2(toPatrolX, toPatrolZ);
            buildingSystem.resolveEntityMovement(enemy.position, enemy.collisionRadiusMeters || 0.45, {
              isEnemy: true,
            });
          }
          break;
        }

        default:
          // Idle
          if (alivePlayer && canReachVertically && distanceToPlayer <= enemy.detectionRadiusMeters) {
            enemy.state = ENEMY_COMBAT_STATES.CHASE;
            enemy.stateElapsedSeconds = 0;
          } else if (enemy.stateElapsedSeconds >= 2.2) {
            const patrolAngle = (enemy.position.x * 0.37 + enemy.stateElapsedSeconds) % (Math.PI * 2);
            const patrolRadius = enemy.isBoss ? 3.5 : enemy.isRadiationRoach ? 2.4 : 5.0;
            enemy.patrolDestination = {
              x: enemy.patrolAnchor.x + Math.cos(patrolAngle) * patrolRadius,
              y: 0,
              z: enemy.patrolAnchor.z + Math.sin(patrolAngle) * patrolRadius,
            };
            enemy.state = ENEMY_COMBAT_STATES.PATROL;
            enemy.stateElapsedSeconds = 0;
          }
          break;
      }
    }
  }

  function updateVillageContainers(deltaSeconds) {
    for (const container of activeVillageContainers.values()) {
      if (container.state !== CONTAINER_STATES.OPENING) {
        continue;
      }
      container.openElapsedSeconds += deltaSeconds;
      container.lidOpenRatio = Math.min(
        1,
        container.openElapsedSeconds / CONTAINER_OPEN_DURATION_SECONDS
      );
      if (container.openElapsedSeconds >= CONTAINER_OPEN_DURATION_SECONDS) {
        finalizeContainerClaim(container);
      }
    }
  }

  function updateExplorationAndBossZone() {
    // 1. 查找 3.5m 内最近的室外未搜刮物资箱
    let closestNode = null;
    let closestDistSq = 3.5 * 3.5;
    for (const node of activeScavengeNodes.values()) {
      if (node.isLooted) {
        continue;
      }
      const distSq = horizontalDistanceSquared(player.position, node.position);
      if (distSq <= closestDistSq) {
        closestDistSq = distSq;
        closestNode = node;
      }
    }
    nearestScavengePromptNode = closestNode;

    // 2. 计算统一交互提示（门扇 > 钢骨村 15 处探索点 > 室外物资箱）
    const doorPrompt = buildingSystem.findNearestInteractableDoor(player.position);
    if (doorPrompt) {
      activeInteractionPrompt = {
        kind: 'door',
        id: doorPrompt.door.openingId,
        promptText: doorPrompt.promptText,
        disabled: Boolean(doorPrompt.disabled),
        rarityColorHex: '#D8A24A',
        progress: doorPrompt.door.openRatio || 0,
      };
    } else {
      const container = findNearestInteractableContainer();
      if (container) {
        const rarityMeta =
          LOOT_RARITY_META[container.visualTierHint] || LOOT_RARITY_META.COMMON;
        if (container.state === CONTAINER_STATES.OPENING) {
          activeInteractionPrompt = {
            kind: 'container',
            id: container.containerId,
            promptText: `正在撬开 ${container.displayName}...`,
            disabled: true,
            rarityColorHex: rarityMeta.colorHex,
            progress: container.lidOpenRatio,
          };
        } else if (container.interactionKind === 'terminal') {
          activeInteractionPrompt = {
            kind: 'terminal',
            id: container.containerId,
            promptText: `[E] 接入 ${container.displayName}（休整与读取日志）`,
            disabled: false,
            rarityColorHex: '#38BDF8',
            progress: 0,
          };
        } else if (container.interactionKind === 'workbench') {
          activeInteractionPrompt = {
            kind: 'workbench',
            id: container.containerId,
            promptText: `[E] 检查 ${container.displayName}`,
            disabled: false,
            rarityColorHex: '#38BDF8',
            progress: 0,
          };
        } else {
          activeInteractionPrompt = {
            kind: 'container',
            id: container.containerId,
            promptText: `[E] 搜刮 ${container.displayName}`,
            disabled: false,
            rarityColorHex: rarityMeta.colorHex,
            progress: 0,
          };
        }
      } else if (nearestScavengePromptNode) {
        activeInteractionPrompt = {
          kind: 'legacy_scavenge',
          id: String(nearestScavengePromptNode.lootTableId),
          promptText: `[E] 搜刮 ${nearestScavengePromptNode.lootDisplayName} (+${nearestScavengePromptNode.highEntropyAlloyReward} 合金)`,
          disabled: false,
          rarityColorHex: '#D8A24A',
          progress: 0,
        };
      } else {
        activeInteractionPrompt = null;
      }
    }

    // 3. 更新 Boss 遭遇战状态
    if (activeBossZone) {
      const bossEnemy = activeEnemies.get(activeBossZone.spawnId);
      if (!bossEnemy || bossEnemy.state === ENEMY_COMBAT_STATES.DEAD) {
        activeBossZone.isEncounterActive = false;
      } else {
        const distToBossZone = Math.hypot(
          player.position.x - activeBossZone.centerPosition.x,
          player.position.z - activeBossZone.centerPosition.z
        );
        if (!activeBossZone.isEncounterActive && distToBossZone <= activeBossZone.radiusMeters) {
          activeBossZone.isEncounterActive = true;
          emit('bossEncounterStarted', { bossZone: activeBossZone, bossEnemy });
        } else if (activeBossZone.isEncounterActive && distToBossZone > activeBossZone.radiusMeters + 6) {
          activeBossZone.isEncounterActive = false;
        }
      }
    }
  }

  function step(deltaSeconds, input = {}) {
    // 严格钳制单帧步长 <= 0.05s（TC-IO-03：防主线程卡顿大 dt 穿透 0.45m 建筑墙体）
    const safeDelta = Math.min(0.05, Math.max(0, Number(deltaSeconds || 0)));
    updatePlayer(safeDelta, input);
    worldStreaming.updateTrackedRenderPosition(player.position);
    buildingSystem.update(safeDelta, player.position);
    updateVillageContainers(safeDelta);
    updateEnemies(safeDelta);
    updateExplorationAndBossZone();
  }

  function getExplorationProgress() {
    let totalLootContainers = 0;
    for (const spec of STEELBONE_CONTAINERS) {
      if (spec.interactionKind === 'loot') {
        totalLootContainers += 1;
      }
    }
    return {
      claimedLootCount: lootManager.openedContainerIds.size,
      totalLootCount: totalLootContainers,
      visitedSpecialCount: visitedSpecialInteractionIds.size,
      totalContainers: STEELBONE_CONTAINERS.length,
      pityCounter: lootManager.getPityCounter(),
      b03AmbushTriggered,
      b02WorkbenchVisited,
      b05TowerOutlookUnlocked,
    };
  }

  function getActiveBossStatus() {
    if (!activeBossZone || !activeBossZone.isEncounterActive) {
      return null;
    }
    const bossEnemy = activeEnemies.get(activeBossZone.spawnId);
    if (!bossEnemy || bossEnemy.state === ENEMY_COMBAT_STATES.DEAD) {
      return null;
    }
    return {
      displayName: activeBossZone.displayName,
      health: bossEnemy.health,
      maxHealth: bossEnemy.maxHealth,
    };
  }

  return {
    player,
    worldStreaming,
    buildingSystem,
    lootManager,
    activeEnemies,
    activeScavengeNodes,
    activeVillageContainers,
    activeShelters,
    on,
    step,
    triggerPlayerAttack,
    triggerPlayerRoll,
    toggleMechPilotMode,
    setMechPilotMode,
    toggleTargetLockOn,
    tryInteractNearest,
    tryInteractDoor,
    tryOpenVillageContainer,
    tryScavengeNearestNode,
    tryApplyEnemyDamageToPlayer,
    applyDamageToEnemy,
    trySelectDeathOption,
    teleportPlayerToLogicalPosition,
    getActiveBossStatus,
    getActiveInteractionPrompt: () => activeInteractionPrompt,
    getAtmosphereSnapshot: () => buildingSystem.getAtmosphereSnapshot(),
    getInventorySnapshot: () => lootManager.getInventoryList(),
    getExplorationProgress,
    getNearestScavengePromptNode: () => nearestScavengePromptNode,
    getDeathDecisionState: () => deathDecisionState,
    getCurrentRegionTitle: () => currentRegionTitle,
    getLoadedChunkHandles: () => Array.from(chunkEntitiesByKey.values()),
    getPlayerLogicalPosition: () => worldStreaming.renderToLogicalPosition(player.position),
  };
}

function horizontalDistanceSquared(firstPosition, secondPosition) {
  const deltaX = firstPosition.x - secondPosition.x;
  const deltaZ = firstPosition.z - secondPosition.z;
  return deltaX * deltaX + deltaZ * deltaZ;
}
