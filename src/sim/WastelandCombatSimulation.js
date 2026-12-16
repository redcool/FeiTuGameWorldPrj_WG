// WastelandCombatSimulation.js — 《废土中的正义》纯逻辑轻魂类 3C、8 状态敌人 AI、大世界流式与双模式死亡编排器。
// 零 DOM / Three.js 依赖，可在 Node 下毫秒级执行完整战斗与大世界单元测试。

import { createWorldStreamingOrchestrator } from '@ft/common/world-streaming/WorldStreamingOrchestrator.js';
import {
  ACTION_BITS,
  createEntityControlRouter,
  createManualInputSource,
  hasActionBit,
} from '@ft/engine/input/index.js';
import {
  createLadderClimbAndRollController,
  createOpticsSpotterRig,
} from '@ft/engine/animation/traversal-optics-kit/index.js';
import {
  DEFAULT_ROLL_VELOCITY_CURVE,
  DEFAULT_SOULS_CONTROLLER_CONFIG,
  FALL_SEVERITY_LEVELS,
  SOULS_CHARACTER_STATES,
  evaluateRollVelocityMetersPerSec,
  resolveRollWeightPreset,
} from '@ft/engine/animation/character-controller/index.js';
import {
  createStoryRunner,
  createStoryWorldAdapter,
} from '@ft/engine/world/story-runtime/index.js';
import {
  AI_PERCEPTION_STATES,
  AI_SOUND_CATEGORIES,
  COMBAT_TOKEN_POOLS,
  PASSAGE_PRIORITIES,
  createAiPerceptionSystem,
  createCombatTokenCoordinator,
  createLocalAvoidanceRvoLite,
} from '@ft/engine/ai/index.js';
import {
  AI_DEBUG_LOD_BUCKET_CODES,
  createAiDebugSnapshotBuffer,
} from '@ft/engine/core/AiDebugSnapshotContract.js';
import {
  getAllLootRewards,
  getChunkContentDefinition,
  getEnemyDefinitionById,
  getScavengeDefinitionById,
  resolveRegionDisplayName,
} from '../data/WastelandDataRepository.js';
import {
  DEFAULT_ZHANGYUAN_ARRIVAL_STORY,
} from '../data/WorldConfigLoader.js';
import {
  EXTERIOR_WORLD_POIS,
  PLAYER_COLLISION_RADIUS_METERS,
  STEELBONE_CHUNK_KEY,
  STEELBONE_CONTAINERS,
  STEELBONE_LADDERS,
  STEELBONE_LIVING_PROPS,
  STEELBONE_MEMORIAL_POINT,
  STEELBONE_OPTICS_TARGETS,
  STEELBONE_PRACTICE_DUMMY_ANCHOR,
  STEELBONE_PROLOGUE_NPCS,
  STEELBONE_STORY_ANCHORS,
} from './SteelboneVillageBlueprint.js';
import { createBuildingCollisionAndZoneSystem } from './BuildingCollisionAndZoneSystem.js';
import {
  SOULS_MVP_WAKE_POSITION,
  ZHOU_CHIEF_MINIMAL_DIALOGUE,
  createSteelboneSoulsMvpDirector,
} from './SteelboneSoulsMvpDirector.js';
import { classifyBossMoveGuardability } from '../core/TouchAssistOrchestrator.js';
import {
  BASEMENT_ARENA_BOUNDS,
  BOSS_MOVE_IDS,
  createBasementRatBossSystem,
} from './BasementRatBossSystem.js';
import {
  CONTAINER_OPEN_DURATION_SECONDS,
  CONTAINER_STATES,
  createDeterministicLootManager,
  LOOT_RARITY_META,
} from './DeterministicLootSystem.js';
import { createInitialHeroProfile, createInitialWorldSave } from './WorldSaveSchema.js';
import { PROLOGUE_STAGES, createSteelbonePrologueDirector } from './SteelbonePrologueDirector.js';
import { QUEST_MARKER_STATES } from '@ft/engine/ui/world-overhead-ui/index.js';

export const PLAYER_ACTION_STATES = Object.freeze({
  IDLE: 'idle',
  MOVE: 'move',
  ROLL: 'roll',
  JUMP: 'jump',
  CLIMB: 'climb',
  FALL: 'fall',
  LAND: 'land',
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

  // Phase 0 联机防债（GD-GW-NET-001 第六章）：双层存档拆分（世界进度 WorldSave + 角色档案 HeroProfile）
  const worldSave = createInitialWorldSave({
    worldSeed: options.worldSeed ?? 20261206,
    worldName: options.worldName,
  });
  const heroProfile = createInitialHeroProfile({
    playerUid: options.playerUid ?? 'local_host',
  });
  const prologueDirector = createSteelbonePrologueDirector(worldSave);

  // 钢骨村 5 栋可进建筑碰撞/滞回系统 + 确定性 4 档防 SL 随机奖励管理器（预留 playerUid 盐值）
  const buildingSystem = createBuildingCollisionAndZoneSystem();
  // 决策 #57 Phase J-1（Stage R3B AI 三件套）：多感官纯枚举感知 + 魂系双池攻击令牌 + 窄门 RVO-lite 避障
  let worldStreamingRef = null;
  const aiPerception = createAiPerceptionSystem({
    physicsQuery: {
      hasLineOfSight: (from, to) =>
        buildingSystem.hasEnemyWallLineOfSight(
          { x: from[0], y: from[1], z: from[2] },
          { x: to[0], y: to[1], z: to[2] }
        ),
    },
    safeZoneGuard: (rx, rz) => {
      const logical = worldStreamingRef
        ? worldStreamingRef.renderToLogicalPosition({ x: rx, y: 0, z: rz })
        : { x: rx, z: rz };
      // 保护钢骨村出生中心广场 r=15m 与 B01 03 号安全掩体室内，杜绝外院游荡怪越界追杀
      const inBirthPlaza = Math.hypot(logical.x - 50, logical.z - 50) <= 15.0;
      const inB01Shelter =
        logical.x >= 33.0 && logical.x <= 45.0 && logical.z >= 49.5 && logical.z <= 60.5;
      return inBirthPlaza || inB01Shelter;
    },
    defaultSightRangeMeters: 22.0,
    defaultHearingRangeMeters: 26.0,
  });
  const combatTokenCoordinator = createCombatTokenCoordinator({
    maxMeleeTokens: 2,
    maxRangedTokens: 2,
    postHitCooldownSeconds: 0.65,
    maxTokenHoldSeconds: 2.4,
    innerRingRadiusMeters: 2.4,
    outerRingRadiusMeters: 5.2,
  });
  const localAvoidanceRvo = createLocalAvoidanceRvoLite({
    neighborHorizonMeters: 2.6,
    escortMinSpacingMeters: 1.1,
    clipDisplacementByWalls: (agent, dx, dz) => {
      const probe = { x: agent.x + dx, y: agent.y || 0, z: agent.z + dz };
      buildingSystem.resolveEntityMovement(probe, agent.radius || 0.45, { isEnemy: true });
      return { dx: probe.x - agent.x, dz: probe.z - agent.z };
    },
  });
  // v0.2.7.0（决策 #60 Wave 2）：接入 L1 core/AiDebugSnapshotContract 零 GC 预分配快照（默认 debugEnabled=false，严格 0 B 内存 / 0 开销）
  const aiDebugSnapshotBuffer = createAiDebugSnapshotBuffer({
    debugEnabled: Boolean(options.aiDebugEnabled),
  });
  let lastRvoAgentsForDebug = [];
  let lastRvoResultsForDebug = [];
  const lootManager = createDeterministicLootManager({
    worldSeed: worldSave.worldSeed,
    playerUid: heroProfile.playerUid,
    lootRewardRows: getAllLootRewards(),
  });

  // 接入 FTEngine W1：统一输入解耦（单人即 1 人房间）+ 铁梯攀爬/翻滚状态机 + 哨塔望远镜光学标定构件
  const entityControlRouter = createEntityControlRouter();
  const manualInputSource = createManualInputSource({ id: 'local_manual', slotId: 'player_0' });
  let controlledEntityId = 'hero_linchuan';
  let simulationTick = 0;
  let mechTestingArenaUnlocked = false;
  let lastPerfectDodgeCount = 0;

  // 当前已加载区块的运行期实体表（按 chunkKey 分组，便于卸载与原点漂移平移）
  const chunkEntitiesByKey = new Map();
  const activeEnemies = new Map();
  const activeScavengeNodes = new Map();
  const activeVillageContainers = new Map();
  const activeVillageNpcs = new Map();
  const activeLivingProps = new Map();
  const visitedLivingPropIds = new Set();
  const activeExplosiveBarrels = new Map();
  const explodedBarrelIds = new Set();
  const activeShelters = new Map();
  let lastDamagedEnemySpawnId = null;
  let lastDamagedEnemyTimerSeconds = 0;
  let activeMemorialPoint = null;
  let activeBossZone = null;
  let b03AmbushTriggered = false;
  let b02WorkbenchVisited = false;
  let b05TowerOutlookUnlocked = false;
  let activeInteractionPrompt = null;

  const rollPreset = resolveRollWeightPreset('medium');
  const rollVelocityCurve = rollPreset.curve || DEFAULT_ROLL_VELOCITY_CURVE;

  // v0.3.1.0（决策 #73）：钢骨村 10 分钟真 MVP 魂系箱庭与 B01 20m×20m 地下室巨鼠 Boss 子系统
  const soulsMvpDirector = createSteelboneSoulsMvpDirector({ mvpMode: options.mvpMode || 'sandbox' });
  const basementRatBossSystem = createBasementRatBossSystem();
  const initialSpawnPos = soulsMvpDirector.isSoulsMvpMode
    ? { ...SOULS_MVP_WAKE_POSITION }
    : { x: 50, y: 0, z: 50 };

  const player = {
    position: initialSpawnPos, // 渲染空间坐标（随原点漂移自动平移）
    velocity: { x: 0, y: 0, z: 0 },
    facingYawRadians: soulsMvpDirector.isSoulsMvpMode ? Math.PI * 0.5 : 0,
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
    rollPeakSpeedMetersPerSec: rollPreset.peakSpeedMetersPerSec,
    rollDurationSeconds: rollPreset.durationSeconds,
    rollCancelWindowNormalizedTime: rollPreset.cancelWindowNormalizedTime,
    postHitInvulnerabilitySeconds: 0,
    energyRegenDelaySeconds: 0,
    lockedEnemySpawnId: null,
    activeShelterName: '03 号掩体安全点',
    activeShelterLogicalPosition: { x: 50, y: 0, z: 55.8 },
    totalRespawnCount: 0,
    perfectDodgeCreditedInCurrentRoll: false,
    // FTEngine v0.0.1.7 魂系角色控制器垂直物理、梯子动画意图与输入缓冲状态
    isGrounded: true,
    fallPeakY: 0,
    ungroundedElapsedSeconds: 0,
    landingSeverity: null,
    lastFallHeightMeters: 0,
    climbPlaybackRate: 0,
    climbAnimPhase: 0,
    isFastSlidingLadder: false,
    isSprinting: false,
    sprintExhausted: false,
    isStealthCrouching: false,
    autoGuardActive: false,
    guardCounterBonusNextAttack: false,
    plungeStrikeDeliveredInJump: false,
    inputBuffer: null,
  };

  // 注册单人主角实体至统一控制路由器（Phase 0 解耦：v0.3 可零重写挂载四主角/AI/2P 手柄）
  const entitiesById = new Map([['hero_linchuan', player]]);
  entityControlRouter.registerEntity('hero_linchuan');
  entityControlRouter.bindSlotToSource('player_0', manualInputSource);
  entityControlRouter.assignSlotToEntity('player_0', 'hero_linchuan');

  const traversalController = createLadderClimbAndRollController({
    defaultClimbSpeedMetersPerSec: 2.35,
    defaultFastSlideSpeedMetersPerSec: 6.2,
    defaultRollDurationSeconds: 0.48,
    defaultRollSpeedMetersPerSec: 9.4,
    defaultRollStaminaCost: 22,
    defaultInvulnerabilityStartSeconds: 0.0,
    defaultInvulnerabilityEndSeconds: 0.38,
    defaultPerfectDodgeStaminaRefund: 10,
    onPerfectDodge: ({ staminaRefund }) => {
      creditPerfectDodge(staminaRefund);
    },
  });

  const opticsSpotter = createOpticsSpotterRig({
    zoomLevels: [1, 2.5, 5],
    baseFovDegrees: 54,
    chunkSizeMeters,
    onTargetSpotted: (spotRecord) => {
      handleOpticsTargetSpotted(spotRecord);
    },
  });

  function creditPerfectDodge(staminaRefund = 10) {
    if (player.perfectDodgeCreditedInCurrentRoll) {
      return;
    }
    player.perfectDodgeCreditedInCurrentRoll = true;
    lastPerfectDodgeCount += 1;
    player.energy = Math.min(player.maxEnergy, player.energy + staminaRefund);
    prologueDirector.recordPerfectRoll();
    emit('perfectDodge', {
      staminaRefund,
      totalPerfectDodges: lastPerfectDodgeCount,
      position: { ...player.position },
    });
    emit('narrativeToast', {
      title: '精准翻滚！',
      message: `无敌帧极限闪避攻击，金闪返还 +${staminaRefund} 精力！`,
      tone: 'safe',
    });
  }

  function handleOpticsTargetSpotted(spotRecord) {
    const outcome = prologueDirector.recordOpticsSpot(spotRecord);
    const blueprintTarget = STEELBONE_OPTICS_TARGETS.find(
      (entry) => entry.targetId === spotRecord.targetId
    );
    emit('opticsTargetSpotted', { spotRecord, outcome });
    if (blueprintTarget) {
      emit('narrativeToast', {
        title: `光学标定 (${outcome.spottedCount}/${outcome.totalRequiredSpots})`,
        message: blueprintTarget.narrativeHint,
        tone: outcome.zhangYuanTriggered ? 'warning' : 'rare',
      });
    } else {
      emit('narrativeToast', {
        title: '远距光学标定',
        message: `已标定 ${spotRecord.label || spotRecord.targetId}（方位 ${spotRecord.azimuthDeg.toFixed(0)}° / 距离 ${spotRecord.distanceMeters.toFixed(0)}m）`,
        tone: 'info',
      });
    }
    if (outcome.zhangYuanTriggered) {
      emit('zhangYuanArrived', {
        flags: { ...worldSave.flags },
        spotRecord,
      });
    }
  }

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
    traversalController.applyOriginShift(offsetX, offsetZ);
    opticsSpotter.applyOriginShift(offsetX, offsetZ);

    for (const npc of activeVillageNpcs.values()) {
      npc.position.x += offsetX;
      npc.position.z += offsetZ;
      if (npc.patrolWorldStart) {
        npc.patrolWorldStart.x += offsetX;
        npc.patrolWorldStart.z += offsetZ;
      }
      if (npc.patrolWorldEnd) {
        npc.patrolWorldEnd.x += offsetX;
        npc.patrolWorldEnd.z += offsetZ;
      }
    }
    for (const prop of activeLivingProps.values()) {
      prop.position.x += offsetX;
      prop.position.z += offsetZ;
    }
    if (activeMemorialPoint) {
      activeMemorialPoint.position.x += offsetX;
      activeMemorialPoint.position.z += offsetZ;
    }
    for (const barrel of activeExplosiveBarrels.values()) {
      barrel.position.x += offsetX;
      barrel.position.z += offsetZ;
    }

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
      ladderIds: [],
      barrelIds: [],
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
      for (const ladderSpec of STEELBONE_LADDERS) {
        traversalController.registerLadder({
          ...ladderSpec,
          basePos: {
            x: renderOrigin.x + ladderSpec.basePos.x,
            y: ladderSpec.basePos.y,
            z: renderOrigin.z + ladderSpec.basePos.z,
          },
          topPos: {
            x: renderOrigin.x + ladderSpec.topPos.x,
            y: ladderSpec.topPos.y,
            z: renderOrigin.z + ladderSpec.topPos.z,
          },
          topExitPos: {
            x: renderOrigin.x + ladderSpec.topExitPos.x,
            y: ladderSpec.topExitPos.y,
            z: renderOrigin.z + ladderSpec.topExitPos.z,
          },
          bottomExitPos: {
            x: renderOrigin.x + ladderSpec.bottomExitPos.x,
            y: ladderSpec.bottomExitPos.y,
            z: renderOrigin.z + ladderSpec.bottomExitPos.z,
          },
        });
        createdHandle.ladderIds.push(ladderSpec.id);
      }

      activeVillageNpcs.clear();
      for (const npcSpec of STEELBONE_PROLOGUE_NPCS) {
        const patrol = npcSpec.patrolRoute || null;
        activeVillageNpcs.set(npcSpec.npcId, {
          ...npcSpec,
          chunkKey: chunkInfo.key,
          position: {
            x: renderOrigin.x + npcSpec.localPosition.x,
            y: npcSpec.localPosition.y || 0,
            z: renderOrigin.z + npcSpec.localPosition.z,
          },
          yawRadians: npcSpec.rotationY || 0,
          moveSpeed: 0,
          isCarryingBaby: Boolean(npcSpec.hasBabySwaddle),
          isStoryMoving: false,
          patrolWorldStart: patrol
            ? {
                x: renderOrigin.x + patrol.start[0],
                y: patrol.start[1] || 0,
                z: renderOrigin.z + patrol.start[2],
              }
            : null,
          patrolWorldEnd: patrol
            ? {
                x: renderOrigin.x + patrol.end[0],
                y: patrol.end[1] || 0,
                z: renderOrigin.z + patrol.end[2],
              }
            : null,
          patrolTargetIsEnd: true,
          patrolPauseRemainingSeconds: 0,
        });
      }

      activeLivingProps.clear();
      for (const propSpec of STEELBONE_LIVING_PROPS) {
        activeLivingProps.set(propSpec.propId, {
          ...propSpec,
          chunkKey: chunkInfo.key,
          position: {
            x: renderOrigin.x + propSpec.localPosition.x,
            y: propSpec.localPosition.y || 0,
            z: renderOrigin.z + propSpec.localPosition.z,
          },
        });
      }

      activeMemorialPoint = {
        ...STEELBONE_MEMORIAL_POINT,
        chunkKey: chunkInfo.key,
        position: {
          x: renderOrigin.x + STEELBONE_MEMORIAL_POINT.localPosition.x,
          y: 0,
          z: renderOrigin.z + STEELBONE_MEMORIAL_POINT.localPosition.z,
        },
      };

      for (const spotSpec of STEELBONE_OPTICS_TARGETS) {
        opticsSpotter.registerSpottableTarget({
          targetId: spotSpec.targetId,
          label: spotSpec.label,
          threatTag: spotSpec.threatTag,
          position: {
            x: renderOrigin.x + spotSpec.localPosition.x,
            y: spotSpec.localPosition.y,
            z: renderOrigin.z + spotSpec.localPosition.z,
          },
        });
      }
      createdHandle.hasSteelboneVillage = true;
    }

    // 加载村外 4 区块（1,0 / 2,0 / 2,1 / -1,0）L2 可攀爬变电站观测台与 L3 可点爆警示油桶
    const exteriorPoi = EXTERIOR_WORLD_POIS[chunkInfo.key];
    if (exteriorPoi) {
      if (exteriorPoi.l2ClimbableSubstation) {
        const sub = exteriorPoi.l2ClimbableSubstation;
        buildingSystem.registerExteriorPlatform(chunkInfo.key, sub.platformBox, renderOrigin);
        if (sub.ladder) {
          traversalController.registerLadder({
            ...sub.ladder,
            basePos: {
              x: renderOrigin.x + sub.ladder.basePos.x,
              y: sub.ladder.basePos.y,
              z: renderOrigin.z + sub.ladder.basePos.z,
            },
            topPos: {
              x: renderOrigin.x + sub.ladder.topPos.x,
              y: sub.ladder.topPos.y,
              z: renderOrigin.z + sub.ladder.topPos.z,
            },
            topExitPos: {
              x: renderOrigin.x + sub.ladder.topExitPos.x,
              y: sub.ladder.topExitPos.y,
              z: renderOrigin.z + sub.ladder.topExitPos.z,
            },
            bottomExitPos: {
              x: renderOrigin.x + sub.ladder.bottomExitPos.x,
              y: sub.ladder.bottomExitPos.y,
              z: renderOrigin.z + sub.ladder.bottomExitPos.z,
            },
          });
          createdHandle.ladderIds.push(sub.ladder.id);
        }
      }
      if (Array.isArray(exteriorPoi.l3ExplosiveBarrels)) {
        for (const bSpec of exteriorPoi.l3ExplosiveBarrels) {
          if (explodedBarrelIds.has(bSpec.barrelId)) {
            continue;
          }
          activeExplosiveBarrels.set(bSpec.barrelId, {
            barrelId: bSpec.barrelId,
            chunkKey: chunkInfo.key,
            exploded: false,
            position: {
              x: renderOrigin.x + bSpec.localX,
              y: 0,
              z: renderOrigin.z + bSpec.localZ,
            },
          });
          createdHandle.barrelIds.push(bSpec.barrelId);
        }
      }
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

      // SP-35：souls_10min 模式下清退/不刷新 B04 废弃诊所原有 4 只旧辐射蟑螂，让伏击变异鼠 #1 独享 B04 1v1 舞台（sandbox 既有单测零回归）
      if (soulsMvpDirector.isSoulsMvpMode && isRoach && chunkInfo.key === STEELBONE_CHUNK_KEY) {
        const b04Box = buildingSystem.buildingsById.get('B04')?.outerBox;
        if (
          b04Box &&
          worldX >= b04Box.minX - 1.5 &&
          worldX <= b04Box.maxX + 1.5 &&
          worldZ >= b04Box.minZ - 1.5 &&
          worldZ <= b04Box.maxZ + 1.5
        ) {
          continue;
        }
      }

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
      // SP-04：生成瞬间即刻执行一次建筑/货架与 NPC 防叠模推离，彻底消除开局穿货架或贴脸友好村民
      buildingSystem.resolveEntityMovement(enemy.position, enemy.collisionRadiusMeters || 0.45, {
        isEnemy: true,
      });
      separateEnemyFromVillageNpcs(enemy);
      enemy.patrolAnchor.x = enemy.position.x;
      enemy.patrolAnchor.z = enemy.position.z;
      enemy.patrolDestination.x = enemy.position.x;
      enemy.patrolDestination.z = enemy.position.z;

      activeEnemies.set(enemy.spawnId, enemy);
      aiPerception.registerAgent({
        id: enemy.spawnId,
        x: enemy.position.x,
        y: enemy.position.y || 0,
        z: enemy.position.z,
        facingX: Math.sin(enemy.facingYawRadians),
        facingZ: Math.cos(enemy.facingYawRadians),
        sightRangeMeters: enemy.detectionRadiusMeters,
        hearingRangeMeters: enemy.detectionRadiusMeters + 6,
      });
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
        aiPerception.unregisterAgent(enemyId);
        combatTokenCoordinator.releaseToken(enemyId);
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
        activeVillageNpcs.clear();
        activeLivingProps.clear();
        activeMemorialPoint = null;
        for (const spotSpec of STEELBONE_OPTICS_TARGETS) {
          opticsSpotter.unregisterSpottableTarget(spotSpec.targetId);
        }
      }
      for (const ladderId of handle.ladderIds || []) {
        traversalController.unregisterLadder(ladderId);
      }
      for (const barrelId of handle.barrelIds || []) {
        activeExplosiveBarrels.delete(barrelId);
      }
      buildingSystem.unregisterExteriorPlatform(chunkInfo.key);
    }
    chunkEntitiesByKey.delete(chunkInfo.key);
    emit('chunkUnloaded', { chunkInfo });
  }

  const worldStreaming = createWorldStreamingOrchestrator({
    config: {
      chunkSizeMeters,
      loadRadiusChunks: 1,
      // SP-30：返村传送/读档即刻按 loadRadiusChunks=1（3×3 <= 9 块）修剪远端区块，避免滞留 5×5 致钢骨村 DC 偏高
      unloadRadiusChunks: 1,
      // SP-17：将原点漂移滞回阈值由 75m 调至 96m，确保钢骨村内部（含 B05 哨塔与东门 x<=93）不提前触发原点漂移，出村踏上公路即平滑整格漂移
      originShiftThresholdMeters: 96,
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
      aiPerception.applyOriginShift(
        shiftEvent.renderTranslationOffset.x,
        0,
        shiftEvent.renderTranslationOffset.z
      );
      combatTokenCoordinator.applyOriginShift(
        shiftEvent.renderTranslationOffset.x,
        0,
        shiftEvent.renderTranslationOffset.z
      );
      localAvoidanceRvo.applyOriginShift(
        shiftEvent.renderTranslationOffset.x,
        0,
        shiftEvent.renderTranslationOffset.z
      );
      if (aiDebugSnapshotBuffer.debugEnabled) {
        aiDebugSnapshotBuffer.applyOriginShift(
          shiftEvent.renderTranslationOffset.x,
          0,
          shiftEvent.renderTranslationOffset.z
        );
      }
      emit('originShifted', shiftEvent);
    },
    onTrackedChunkChanged(previousChunk, nextChunk) {
      currentRegionTitle = resolveRegionDisplayName(nextChunk.chunkX, nextChunk.chunkZ);
      emit('regionChanged', { previousChunk, nextChunk, regionTitle: currentRegionTitle });
    },
  });

  // 初始化区块 (0,0) 九宫格
  worldStreamingRef = worldStreaming;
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

  function isMechPilotAllowed() {
    if (!soulsMvpDirector.checkMechPilotGate().allowed) {
      return false;
    }
    return Boolean(mechTestingArenaUnlocked || worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED);
  }

  function enterMechTestingArena() {
    mechTestingArenaUnlocked = true;
    setMechPilotMode(true);
    emit('narrativeToast', {
      title: '演武 · 机甲测试场',
      message: '已解锁 71 骨东风-07 外骨骼试驾测试（按 M 可随时切换徒步/机甲）。',
      tone: 'rare',
    });
    soulsMvpDirector.setMechDebugUnlocked(true);
    return true;
  }

  function toggleMechPilotMode() {
    if (!isPlayerAlive()) {
      return false;
    }
    const mvpMechGate = soulsMvpDirector.checkMechPilotGate();
    if (!player.isPilotingMech && !mvpMechGate.allowed) {
      emit('narrativeToast', {
        title: mvpMechGate.title,
        message: mvpMechGate.message,
        tone: 'info',
      });
      return false;
    }
    if (!player.isPilotingMech && !isMechPilotAllowed()) {
      emit('narrativeToast', {
        title: '正典序章 · 徒步求生',
        message: '钢骨村序章为纯徒步阶段；可点击右上「演武测试场」试驾东风-07，或完成哨塔启程后解锁。',
        tone: 'info',
      });
      return false;
    }
    player.isPilotingMech = !player.isPilotingMech;
    emit('mechStateChanged', { isPilotingMech: player.isPilotingMech });
    return player.isPilotingMech;
  }

  function setMechPilotMode(pilotingMech) {
    const nextValue = Boolean(pilotingMech);
    if (nextValue) {
      mechTestingArenaUnlocked = true;
      soulsMvpDirector.setMechDebugUnlocked(true);
    }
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

    // 地下室优先锁定真 3D 巨鼠 Boss（支持 Tab 在 lock_chest / lock_head 间切换）
    if (basementRatBossSystem.isPositionInBasement(player.position)) {
      const boss = basementRatBossSystem.getBossRef();
      if (boss && boss.health > 0) {
        player.lockedEnemySpawnId = boss.id;
        emit('lockTargetChanged', { enemy: boss, lockPoint: basementRatBossSystem.getActiveBossLockPoint() });
        return boss;
      }
    }

    let closestEnemy = null;
    let closestDistanceSquared = 16 * 16;
    for (const rat of basementRatBossSystem.getAmbushRatsRef()) {
      if (rat.health <= 0 || rat.state === 'dead') continue;
      const distSq = horizontalDistanceSquared(player.position, rat.position);
      if (distSq < closestDistanceSquared) {
        closestDistanceSquared = distSq;
        closestEnemy = { ...rat, spawnId: rat.id };
      }
    }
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
      player.actionState === PLAYER_ACTION_STATES.JUMP ||
      player.actionState === PLAYER_ACTION_STATES.STAGGER ||
      player.actionState === PLAYER_ACTION_STATES.FALL ||
      player.actionState === PLAYER_ACTION_STATES.CLIMB
    ) {
      return false;
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.LAND &&
      player.actionDurationSeconds > 0.01 &&
      player.actionElapsedSeconds < player.actionDurationSeconds * 0.6
    ) {
      return false;
    }
    const rollEnergyCost = rollPreset.staminaCost;
    if (player.energy < rollEnergyCost) {
      return false;
    }

    player.energy = Math.max(0, player.energy - rollEnergyCost);
    player.energyRegenDelaySeconds = 0.6;
    player.actionState = PLAYER_ACTION_STATES.ROLL;
    player.actionElapsedSeconds = 0;
    player.actionDurationSeconds = player.rollDurationSeconds;
    player.perfectDodgeCreditedInCurrentRoll = false;
    player.inputBuffer = null;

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

  /**
   * 决策 #67 模块 D：F 键魂系起跳（非望远镜态有效，落地起跳 vy=6.2m/s + 重力 -18m/s² + 滞空微调 + 触地缓冲）。
   */
  function triggerPlayerJump(moveWorldX = 0, moveWorldZ = 0) {
    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      return false;
    }
    if (opticsSpotter.getSnapshot().isActive) {
      return false;
    }
    if (
      !player.isGrounded ||
      player.actionState === PLAYER_ACTION_STATES.JUMP ||
      player.actionState === PLAYER_ACTION_STATES.ROLL ||
      player.actionState === PLAYER_ACTION_STATES.FALL ||
      player.actionState === PLAYER_ACTION_STATES.CLIMB ||
      player.actionState === PLAYER_ACTION_STATES.STAGGER ||
      player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY
    ) {
      return false;
    }
    const jumpEnergyCost = 10;
    if (player.energy < jumpEnergyCost) {
      return false;
    }
    player.energy = Math.max(0, player.energy - jumpEnergyCost);
    player.energyRegenDelaySeconds = 0.5;
    player.actionState = PLAYER_ACTION_STATES.JUMP;
    player.actionElapsedSeconds = 0;
    player.actionDurationSeconds = 0.68;
    player.isGrounded = false;
    player.ungroundedElapsedSeconds = 0;
    player.fallPeakY = player.position.y;
    player.velocity.y = 6.2;
    const len = Math.hypot(moveWorldX, moveWorldZ);
    if (len > 0.05) {
      const carrySpeed = player.isSprinting ? 6.8 : player.isPilotingMech ? 6.5 : 5.2;
      player.velocity.x = (moveWorldX / len) * carrySpeed;
      player.velocity.z = (moveWorldZ / len) * carrySpeed;
      player.facingYawRadians = Math.atan2(moveWorldX / len, moveWorldZ / len);
    }
    player.isSprinting = false;
    player.plungeStrikeDeliveredInJump = false;
    emit('playerJump', { position: { ...player.position } });
    return true;
  }

  function triggerPlayerAttack(isHeavyAttack = false) {
    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      return false;
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.ROLL ||
      player.actionState === PLAYER_ACTION_STATES.JUMP ||
      player.actionState === PLAYER_ACTION_STATES.STAGGER ||
      player.actionState === PLAYER_ACTION_STATES.FALL ||
      player.actionState === PLAYER_ACTION_STATES.CLIMB
    ) {
      return false;
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.LAND &&
      player.actionDurationSeconds > 0.01 &&
      player.actionElapsedSeconds < player.actionDurationSeconds * 0.65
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

  function applyDamageToEnemy(enemy, attackPower, hitMeta = {}) {
    if (!enemy || enemy.state === ENEMY_COMBAT_STATES.DEAD) {
      return false;
    }

    const damageAmount = calculateCombatDamage(attackPower, enemy.defencePower);
    enemy.health = Math.max(0, enemy.health - damageAmount);
    enemy.hitFlashSeconds = 0.16;
    if (!enemy.isBoss) {
      lastDamagedEnemySpawnId = enemy.spawnId;
      lastDamagedEnemyTimerSeconds = 6.0;
    }

    emit('enemyDamaged', {
      enemy,
      damageAmount,
      remainingHealth: enemy.health,
      wasFrontShieldDeflect: Boolean(hitMeta.wasFrontShieldDeflect),
      isWeakBackHit: Boolean(hitMeta.isWeakBackHit),
      isHeavyAttack: Boolean(hitMeta.isHeavyAttack),
      position: { ...enemy.position },
    });

    if (enemy.health <= 0) {
      enemy.state = ENEMY_COMBAT_STATES.DEAD;
      enemy.stateElapsedSeconds = 0;
      // 决策 #38 反馈 #4：阵亡瞬间立即清零受击闪白计时与 A* 路径，避免死亡后全白或残留寻路
      enemy.hitFlashSeconds = 0;
      enemy.navPath = [];
      combatTokenCoordinator.releaseToken(enemy.spawnId);
      aiPerception.unregisterAgent(enemy.spawnId);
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

  function tryApplyEnemyDamageToPlayer(attackerPower, attackEventId = null) {
    if (!isPlayerAlive()) {
      return false;
    }
    if (isPlayerInvulnerable()) {
      // 翻滚无敌帧闪避敌方攻击 -> 触发精准翻滚金闪 + 返还 10 精力并打卡学习关翻滚动作
      if (player.actionState === PLAYER_ACTION_STATES.ROLL && player.actionElapsedSeconds <= 0.38) {
        traversalController.evaluateIncomingAttack({
          attackId: attackEventId || `atk_${simulationTick}`,
          position: player.position,
        });
        creditPerfectDodge(10);
      }
      return false;
    }

    const effectiveDefence =
      player.baseDefencePower + (player.isPilotingMech ? player.mechBonusDefence : 0);
    const damageAmount = calculateCombatDamage(attackerPower, effectiveDefence);
    player.health = Math.max(0, player.health - damageAmount);
    player.postHitInvulnerabilitySeconds = 0.55;
    // Stage R3B：玩家受击瞬间触发全局攻击令牌冷却窗，杜绝外圈敌人 1 帧零间隔补刀
    combatTokenCoordinator.notifyPlayerHitOrRollEnd();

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

    if (!worldSave.openedContainerIds.includes(container.containerId)) {
      worldSave.openedContainerIds.push(container.containerId);
    }
    heroProfile.pityCounter = lootManager.getPityCounter();
    prologueDirector.recordContainerLooted();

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

    // 特殊交互点 2：旧车床修械棚整备台（罗拓磨刃强化 + 10kg 单兵负重整备）
    if (container.interactionKind === 'workbench') {
      visitedSpecialInteractionIds.add(container.containerId);
      b02WorkbenchVisited = true;
      heroProfile.weaponBladeHoned = true;
      heroProfile.carryWeightKg = 6.8;
      player.baseAttackPower = Math.max(player.baseAttackPower, 32);
      prologueDirector.recordLoadoutEquipped();
      emit('workbenchActivated', { container, heroProfile: { ...heroProfile } });
      emit('loadoutUpdated', { heroProfile: { ...heroProfile } });
      emit('narrativeToast', {
        title: container.displayName,
        message: container.narrativeMessage || '已完成半熔砍刀磨刃强化与快捷槽整备。',
        tone: 'safe',
      });
      return { triggered: true, kind: 'workbench', container, heroProfile: { ...heroProfile } };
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
      if (distSq <= bestDistSq && buildingSystem.hasLineOfSightBetweenPoints(player.position, container.position)) {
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

  function isNpcVisible(npc) {
    if (!npc) return false;
    if (!npc.requiresFlag) return true;
    return Boolean(worldSave.flags[npc.requiresFlag]);
  }

  function findNearestInteractableNpc() {
    let bestNpc = null;
    let bestDistSq = 2.8 * 2.8;
    for (const npc of activeVillageNpcs.values()) {
      if (!isNpcVisible(npc)) {
        continue;
      }
      if (Math.abs((player.position.y || 0) - (npc.position.y || 0)) > 1.8) {
        continue;
      }
      const distSq = horizontalDistanceSquared(player.position, npc.position);
      // SP-01：严格校验胸口高度射线无实体墙体/关门遮挡，禁止在 B04 室内隔墙对话墙外陈姐
      if (distSq <= bestDistSq && buildingSystem.hasLineOfSightBetweenPoints(player.position, npc.position)) {
        bestDistSq = distSq;
        bestNpc = npc;
      }
    }
    return bestNpc;
  }

  /**
   * SP-04：敌人与友好村民保持 >= 2.2m 排斥半径，禁止巡逻/追击时钻入王大爷等村民身体叠模。
   */
  function separateEnemyFromVillageNpcs(enemy) {
    const minSep = 2.2;
    for (const npc of activeVillageNpcs.values()) {
      if (!isNpcVisible(npc)) continue;
      const dx = enemy.position.x - npc.position.x;
      const dz = enemy.position.z - npc.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < minSep) {
        if (dist > 1e-4) {
          enemy.position.x = npc.position.x + (dx / dist) * minSep;
          enemy.position.z = npc.position.z + (dz / dist) * minSep;
        } else {
          enemy.position.x = npc.position.x + minSep;
        }
        buildingSystem.resolveEntityMovement(enemy.position, enemy.collisionRadiusMeters || 0.45, {
          isEnemy: true,
        });
      }
    }
  }

  const ESCORT_STORY_NPC_ID_SET = new Set([
    'npc_chenjie',
    'npc_traveler_woman',
    'npc_zhang_yuan',
    'npc_thin_man',
  ]);

  function getEffectiveNpcDisplayName(npc) {
    if (!npc) return '';
    // SP-27：东村口交接婴儿石头至陈姐怀中的瞬间，短发女流民名牌立即切回无“（怀抱石头）”后缀
    if (
      (worldSave.flags.zhangyuan_in_clinic ||
        (npc.npcId === 'npc_traveler_woman' && !npc.isCarryingBaby)) &&
      npc.displayNameInClinic
    ) {
      return npc.displayNameInClinic;
    }
    return npc.displayName;
  }

  function getEffectiveNpcRoleTag(npc) {
    if (!npc) return '';
    if (worldSave.flags.zhangyuan_in_clinic && npc.roleTagInClinic) {
      return npc.roleTagInClinic;
    }
    return npc.roleTag;
  }

  function syncClinicNpcLabelsIfNeeded() {
    if (!worldSave.flags.zhangyuan_in_clinic) return;
    for (const npc of activeVillageNpcs.values()) {
      if (npc.roleTagInClinic) {
        npc.roleTag = npc.roleTagInClinic;
      }
      if (npc.displayNameInClinic) {
        npc.displayName = npc.displayNameInClinic;
      }
    }
    // PM_Ops 放行指引 #2：张远与石头入驻 B04 诊所后自动清退诊所室内探索期辐射蟑螂，增强诊所安全屋沉浸感
    const b04 = buildingSystem.buildingsById.get('B04');
    if (b04) {
      for (const [spawnId, enemy] of Array.from(activeEnemies.entries())) {
        if (!enemy.isRadiationRoach) continue;
        const inB04 =
          enemy.position.x >= b04.outerBox.minX - 1.2 &&
          enemy.position.x <= b04.outerBox.maxX + 1.2 &&
          enemy.position.z >= b04.outerBox.minZ - 1.2 &&
          enemy.position.z <= b04.outerBox.maxZ + 1.2;
        if (inB04) {
          enemy.health = 0;
          enemy.hitFlashSeconds = 0;
          enemy.state = ENEMY_COMBAT_STATES.DEAD;
          defeatedEnemySpawnIds.add(spawnId);
          activeEnemies.delete(spawnId);
          if (player.lockedEnemySpawnId === spawnId) {
            player.lockedEnemySpawnId = null;
          }
        }
      }
    }
  }

  /**
   * v0.2.4.0：推进带有安全巡逻路线的生态村民（如冯老伯 z∈[38.5, 45.5]，1.2m/s 往返+4s 驻留，零干扰陈姐护送通道）。
   */
  function updatePatrollingVillageNpcs(deltaSeconds) {
    if (deltaSeconds <= 0) return;
    for (const npc of activeVillageNpcs.values()) {
      if (!npc.patrolRoute || !npc.patrolWorldStart || !npc.patrolWorldEnd) continue;
      if (npc.isStoryMoving) continue;
      if (npc.patrolPauseRemainingSeconds > 0) {
        npc.patrolPauseRemainingSeconds = Math.max(0, npc.patrolPauseRemainingSeconds - deltaSeconds);
        continue;
      }
      const target = npc.patrolTargetIsEnd ? npc.patrolWorldEnd : npc.patrolWorldStart;
      const dx = target.x - npc.position.x;
      const dz = target.z - npc.position.z;
      const dist = Math.hypot(dx, dz);
      const speed = Number(npc.patrolRoute.speedMetersPerSec || 1.2);
      if (dist <= 0.08) {
        npc.position.x = target.x;
        npc.position.z = target.z;
        npc.patrolTargetIsEnd = !npc.patrolTargetIsEnd;
        npc.patrolPauseRemainingSeconds = Number(npc.patrolRoute.pauseSeconds || 4.0);
        npc.moveSpeed = 0;
      } else {
        const step = Math.min(dist, speed * deltaSeconds);
        npc.position.x += (dx / dist) * step;
        npc.position.z += (dz / dist) * step;
        npc.yawRadians = Math.atan2(dx, dz);
        npc.moveSpeed = step / deltaSeconds;
      }
    }
  }

  /**
   * v0.2.4.0：计算全村可见 NPC 与林烈石碑的头顶名牌与 ?/! 状态描述符（直连 FTEngine/world-overhead-ui，纯逻辑可单测）。
   */
  function getOverheadMarkerDescriptors() {
    const prologueSnap = prologueDirector.getSnapshot();
    const stage = prologueSnap.stage;
    const flags = worldSave.flags;
    const storySnap = storyRunner.getSnapshot();
    const activeStoryId = storySnap.activeStoryId || storySnap.storyId;
    const isArrivalStoryRunning =
      storySnap.state === 'running' && activeStoryId === 'ch0_zhangyuan_arrival';
    const descriptors = [];

    for (const npc of activeVillageNpcs.values()) {
      if (!isNpcVisible(npc)) continue;
      let questState = QUEST_MARKER_STATES.NONE;
      if (stage === PROLOGUE_STAGES.STAGE_1_EXPLORE_LOOT && npc.npcId === 'npc_zhou_village_chief') {
        questState = QUEST_MARKER_STATES.AVAILABLE;
      } else if (stage === PROLOGUE_STAGES.STAGE_2_TALK_LOADOUT && npc.npcId === 'npc_luotuo') {
        questState = QUEST_MARKER_STATES.AVAILABLE;
      } else if (stage === PROLOGUE_STAGES.STAGE_4_CLIMB_OPTICS && npc.npcId === 'npc_wang_guard') {
        questState = QUEST_MARKER_STATES.AVAILABLE;
      } else if (stage === PROLOGUE_STAGES.STAGE_5_ARRIVAL_DEPART) {
        // SP-27：触发张远接应护送剧情瞬间即隐去张远头顶 ?，避免护送行进中仍悬停过时任务图标
        if (!flags.FLAG_SHITOU_RESCUED && !isArrivalStoryRunning && npc.npcId === 'npc_zhang_yuan') {
          questState = QUEST_MARKER_STATES.AVAILABLE;
        } else if (flags.FLAG_SHITOU_RESCUED && !flags.FLAG_OILCLOTH_RECEIVED) {
          if (npc.npcId === 'npc_zhou_village_chief' || (flags.zhangyuan_in_clinic && npc.npcId === 'npc_chenjie')) {
            questState = QUEST_MARKER_STATES.TURNIN;
          }
        }
      }
      const hasQuestIcon = questState !== QUEST_MARKER_STATES.NONE;
      const isAmbient = Boolean(npc.isAmbientVillager);
      descriptors.push({
        id: npc.npcId,
        mode: 'npc',
        name: getEffectiveNpcDisplayName(npc),
        questState,
        isAmbient,
        worldPos: { x: npc.position.x, y: npc.position.y || 0, z: npc.position.z },
        // PMD-07：抬高村民名牌锚点至 2.26m（含王磊等近景站立骨骼），彻底消除名牌贴在额头
        headHeightMeters: 2.26,
        fadeStartMeters: hasQuestIcon ? 26 : 10,
        fadeEndMeters: hasQuestIcon ? 34 : 15,
      });
    }

    if (
      activeMemorialPoint &&
      flags.FLAG_OILCLOTH_RECEIVED &&
      !flags.FLAG_VILLAGE_EXIT_UNLOCKED
    ) {
      descriptors.push({
        id: activeMemorialPoint.id,
        mode: 'npc',
        name: '林烈石碑',
        questState: QUEST_MARKER_STATES.TURNIN,
        isAmbient: false,
        worldPos: {
          x: activeMemorialPoint.position.x,
          y: activeMemorialPoint.position.y || 0,
          z: activeMemorialPoint.position.z,
        },
        headHeightMeters: 2.35,
        fadeStartMeters: 28,
        fadeEndMeters: 42,
      });
    }

    return descriptors;
  }

  /**
   * SP-24：护送行进期及室内落位期的平滑 NPC 软分离排斥（最小中心距 >= 0.94m，且排斥位移严格经建筑墙体/门洞碰撞裁切防推穿墙）。
   */
  function separateVillageNpcsSmoothly() {
    const visibleNpcs = [];
    for (const npc of activeVillageNpcs.values()) {
      if (isNpcVisible(npc) && npc.position) {
        visibleNpcs.push(npc);
      }
    }
    if (visibleNpcs.length < 2) return;

    const minSeparationMeters = 0.94;
    const npcWallRadiusMeters = 0.3;
    const storySnap = storyRunner.getSnapshot();
    const isEscortLeadStep = storySnap.state === 'running' && storySnap.stepId === 'step_escort_to_clinic';

    for (let iter = 0; iter < 4; iter += 1) {
      let anySeparated = false;
      for (let i = 0; i < visibleNpcs.length; i += 1) {
        const a = visibleNpcs[i];
        const aIsEscort = ESCORT_STORY_NPC_ID_SET.has(a.npcId);
        for (let j = i + 1; j < visibleNpcs.length; j += 1) {
          const b = visibleNpcs[j];
          const bIsEscort = ESCORT_STORY_NPC_ID_SET.has(b.npcId);
          // 护送防叠模软分离严格作用于活跃护送成员之间，避免静态生态村民将疾跑中的剧情主角顶卡在路旁障碍物缝隙
          if (!aIsEscort || !bIsEscort) continue;
          if (Math.abs((a.position.y || 0) - (b.position.y || 0)) > 1.2) continue;

          const dx = b.position.x - a.position.x;
          const dz = b.position.z - a.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist >= minSeparationMeters) continue;

          anySeparated = true;
          let nx;
          let nz;
          if (dist > 1e-4) {
            nx = dx / dist;
            nz = dz / dist;
          } else {
            const angle = ((i * 7 + j * 13) % 8) * (Math.PI * 0.25);
            nx = Math.cos(angle);
            nz = Math.sin(angle);
          }

          let weightA = 0.5;
          let weightB = 0.5;
          if (!aIsEscort && bIsEscort) {
            weightA = 0;
            weightB = 1;
          } else if (aIsEscort && !bIsEscort) {
            weightA = 1;
            weightB = 0;
          } else if (isEscortLeadStep) {
            if (a.npcId === 'npc_chenjie') {
              weightA = 0.22;
              weightB = 0.78;
            } else if (b.npcId === 'npc_chenjie') {
              weightA = 0.78;
              weightB = 0.22;
            }
          } else if (!a.isStoryMoving && b.isStoryMoving) {
            weightA = 0.2;
            weightB = 0.8;
          } else if (a.isStoryMoving && !b.isStoryMoving) {
            weightA = 0.8;
            weightB = 0.2;
          }

          const push = minSeparationMeters - dist + 0.015;
          if (weightA > 0) {
            a.position.x -= nx * push * weightA;
            a.position.z -= nz * push * weightA;
            buildingSystem.resolveEntityMovement(a.position, npcWallRadiusMeters, { isEnemy: false });
            a.position.y = 0;
          }
          if (weightB > 0) {
            b.position.x += nx * push * weightB;
            b.position.z += nz * push * weightB;
            buildingSystem.resolveEntityMovement(b.position, npcWallRadiusMeters, { isEnemy: false });
            b.position.y = 0;
          }
        }
      }
      if (!anySeparated) break;
    }
  }

  // v0.2.3.0 & v0.2.10.0：配置化剧情运行器（对齐《06-钢骨村核心NPC正典人物志》标准 slot_id + 兼容旧别称映射）
  const STORY_ACTOR_TO_NPC_ID = Object.freeze({
    npc_chenjie: 'npc_chenjie',
    npc_chen_doc: 'npc_chenjie',
    npc_zhangyuan: 'npc_zhang_yuan',
    npc_zhang_yuan: 'npc_zhang_yuan',
    npc_thin_man: 'npc_thin_man',
    npc_woman_baby: 'npc_traveler_woman',
    npc_traveler_woman: 'npc_traveler_woman',
    npc_zhou_village_chief: 'npc_zhou_village_chief',
    npc_zhou_chief: 'npc_zhou_village_chief',
    npc_luotuo: 'npc_luotuo',
    npc_luo_smith: 'npc_luotuo',
    npc_wanglei: 'npc_wanglei',
    npc_wang_lei: 'npc_wanglei',
    npc_jimo_archivist: 'npc_jimo_archivist',
    npc_ji_mo: 'npc_jimo_archivist',
    npc_suhe_engraver: 'npc_suhe_engraver',
    npc_su_he: 'npc_suhe_engraver',
    npc_liushen: 'npc_liushen',
  });
  let storyAnchorsLocal = { ...STEELBONE_STORY_ANCHORS };

  function resolveStoryNpcByActorId(actorId) {
    const mappedId = STORY_ACTOR_TO_NPC_ID[actorId] || actorId;
    return activeVillageNpcs.get(mappedId) || null;
  }

  function resolveStoryAnchorWorld(anchorName) {
    const localCoord = storyAnchorsLocal[anchorName];
    if (!Array.isArray(localCoord) || localCoord.length < 3) return null;
    const renderOrigin = worldStreaming.logicalToRenderPosition({ x: 0, y: 0, z: 0 });
    return {
      x: renderOrigin.x + Number(localCoord[0] || 0),
      y: Number(localCoord[1] || 0),
      z: renderOrigin.z + Number(localCoord[2] || 0),
    };
  }

  const storyWorldAdapter = createStoryWorldAdapter({
    resolveAnchor: resolveStoryAnchorWorld,
    getActor: resolveStoryNpcByActorId,
    findPath: (startPos, goalPos) => buildingSystem.findNavigationPath(startPos, goalPos),
    onActorMoved({ actorId, speedMetersPerSec }) {
      const npc = resolveStoryNpcByActorId(actorId);
      if (npc) {
        npc.moveSpeed = Math.max(0, Number(speedMetersPerSec) || 0);
        npc.isStoryMoving = npc.moveSpeed > 0.05;
        // 若陈姐与流民已抵达 B04 诊所内部，确保不穿墙且贴地
        npc.position.y = 0;
      }
    },
    onDialogue(dialogueEvt) {
      emit('narrativeToast', {
        title: dialogueEvt.speaker || '剧情对话',
        message: dialogueEvt.text,
        tone: dialogueEvt.actor === 'npc_chenjie' ? 'warning' : 'info',
        durationSeconds: dialogueEvt.durationSec || 2.6,
      });
      emit('storyDialogue', dialogueEvt);
    },
    onCue(cueEvt) {
      if (cueEvt.anim === 'interact_receive' && cueEvt.actor === 'npc_chenjie') {
        const womanNpc = resolveStoryNpcByActorId('npc_woman_baby');
        const chenNpc = resolveStoryNpcByActorId('npc_chenjie');
        if (womanNpc) womanNpc.isCarryingBaby = false;
        if (chenNpc) chenNpc.isCarryingBaby = true;
      }
      emit('storyCue', cueEvt);
    },
    onStateChange(stateEvt) {
      if (stateEvt.setFlags && typeof stateEvt.setFlags === 'object') {
        for (const [k, v] of Object.entries(stateEvt.setFlags)) {
          worldSave.flags[k] = v;
        }
      }
      if (stateEvt.questAdvance === 'go_see_chief_zhou') {
        worldSave.flags.FLAG_SHITOU_RESCUED = true;
      }
      syncClinicNpcLabelsIfNeeded();
      emit('storyStateChanged', stateEvt);
    },
  });

  const storyRunner = createStoryRunner({
    worldAdapter: storyWorldAdapter,
    initialFlags: { ...worldSave.flags },
    onStoryStart(evt) {
      emit('storyStarted', evt);
    },
    onStoryComplete(evt) {
      for (const npc of activeVillageNpcs.values()) {
        npc.moveSpeed = 0;
        npc.isStoryMoving = false;
      }
      emit('storyCompleted', evt);
    },
  });
  storyRunner.registerStory(DEFAULT_ZHANGYUAN_ARRIVAL_STORY);

  function registerStoryScripts(stories = []) {
    if (!Array.isArray(stories)) return;
    for (const story of stories) {
      if (story && story.id) {
        storyRunner.registerStory(story);
      }
    }
  }

  function applySceneAnchors(anchorsMap) {
    if (!anchorsMap || typeof anchorsMap !== 'object') return;
    storyAnchorsLocal = {
      ...STEELBONE_STORY_ANCHORS,
      ...anchorsMap,
    };
  }

  function interactWithNpc(npcId) {
    const resolvedNpcId = STORY_ACTOR_TO_NPC_ID[npcId] || npcId;
    const npc = activeVillageNpcs.get(resolvedNpcId);
    if (!npc || !isNpcVisible(npc)) {
      return { triggered: false, reason: 'npc_unavailable' };
    }
    const isZhouChief = npc.npcId === 'NPC_ZHOU_CHIEF' || npc.npcId === 'npc_zhou_village_chief';
    if (isZhouChief) {
      soulsMvpDirector.recordZhouChiefSpoken();
    }
    const { storyEvent } = prologueDirector.recordNpcDialogue(npc.npcId);
    const isMidProgress =
      Boolean(heroProfile.weaponBladeHoned) ||
      defeatedEnemySpawnIds.size >= 2 ||
      worldSave.openedContainerIds.length >= 2;
    const line =
      isZhouChief && soulsMvpDirector.isSoulsMvpMode
        ? ZHOU_CHIEF_MINIMAL_DIALOGUE
        : worldSave.flags.FLAG_ZHANGYUAN_ARRIVED
          ? npc.dialogueAfterArrival || npc.dialogueBeforeArrival
          : isMidProgress && npc.dialogueMidProgress
            ? npc.dialogueMidProgress
            : npc.dialogueBeforeArrival;
    if (isZhouChief && soulsMvpDirector.isSoulsMvpMode) {
      emit('narrativeToast', {
        title: '周村长（B01 主屋 · 地下室解锁）',
        message: ZHOU_CHIEF_MINIMAL_DIALOGUE,
        tone: 'rare',
      });
    } else if (storyEvent) {
      emit('narrativeToast', storyEvent);
    } else if (line) {
      emit('narrativeToast', {
        title: `${getEffectiveNpcDisplayName(npc)}（${getEffectiveNpcRoleTag(npc)}）`,
        message: line,
        tone: 'info',
      });
    }

    // 同步当前世界旗标并尝试触发配置化剧情（如与张远对话后触发 ch0_zhangyuan_arrival：陈姐从 B04 跑来接走 3 人）
    for (const [fk, fv] of Object.entries(worldSave.flags)) {
      storyRunner.setFlag(fk, fv);
    }
    const triggerActorId = npc.storyActorId || npc.npcId;
    const startedStory = storyRunner.dispatchTrigger({
      type: 'after_dialogue',
      npcId: triggerActorId,
    });

    emit('npcDialogue', { npc, line, storyEvent, startedStoryId: startedStory?.storyId || null });
    return {
      triggered: true,
      kind: 'npc',
      npc,
      line,
      storyEvent,
      startedStoryId: startedStory?.storyId || null,
    };
  }

  function findNearestInteractableLivingProp() {
    let bestProp = null;
    let bestDistSq = 2.6 * 2.6;
    for (const prop of activeLivingProps.values()) {
      if (Math.abs((player.position.y || 0) - (prop.position.y || 0)) > 1.6) {
        continue;
      }
      const maxR = prop.interactRadiusMeters || 2.6;
      const distSq = horizontalDistanceSquared(player.position, prop.position);
      if (
        distSq <= Math.min(bestDistSq, maxR * maxR) &&
        buildingSystem.hasLineOfSightBetweenPoints(player.position, prop.position)
      ) {
        bestDistSq = distSq;
        bestProp = prop;
      }
    }
    return bestProp;
  }

  function interactWithLivingProp(propId) {
    const prop = activeLivingProps.get(propId);
    if (!prop) {
      return { triggered: false, reason: 'prop_not_found' };
    }
    const firstVisit = !visitedLivingPropIds.has(prop.propId);
    visitedLivingPropIds.add(prop.propId);

    if (prop.effectKind === 'gong_chime') {
      player.energy = Math.min(player.maxEnergy, player.energy + (firstVisit ? 25 : 10));
    } else if (prop.effectKind === 'herb_heal') {
      player.health = Math.min(player.maxHealth, player.health + (firstVisit ? 25 : 8));
    } else if (prop.effectKind === 'bread_meal') {
      player.health = Math.min(player.maxHealth, player.health + (firstVisit ? 15 : 5));
      player.energy = Math.min(player.maxEnergy, player.energy + (firstVisit ? 30 : 15));
    } else if (prop.effectKind === 'optics_tripod') {
      if (!opticsSpotter.getSnapshot().isActive) {
        toggleOpticsMode();
      }
    }

    emit('livingPropInteracted', {
      prop,
      firstVisit,
      position: { ...prop.position },
    });
    emit('narrativeToast', {
      title: prop.narrativeTitle || prop.displayName,
      message: prop.narrativeMessage,
      tone: prop.tone || 'info',
    });
    return { triggered: true, kind: 'living_prop', prop, firstVisit };
  }

  function interactWithMemorial() {
    const outcome = prologueDirector.recordMemorialSalute();
    emit('narrativeToast', {
      title: outcome.title,
      message: outcome.message,
      tone: outcome.tone,
    });
    if (outcome.unlockedExit) {
      buildingSystem.setEastExitGateUnlocked(true);
      emit('villageExitUnlocked', { flags: { ...worldSave.flags } });
    }
    return { triggered: true, kind: 'memorial', ...outcome };
  }

  function detonateExplosiveBarrel(barrelId) {
    const barrel = activeExplosiveBarrels.get(barrelId);
    if (!barrel || barrel.exploded) {
      return false;
    }
    barrel.exploded = true;
    explodedBarrelIds.add(barrelId);

    const blastRadius = 6.5;
    let hitEnemyCount = 0;
    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
      const dist = Math.hypot(
        enemy.position.x - barrel.position.x,
        enemy.position.z - barrel.position.z
      );
      if (dist <= blastRadius) {
        applyDamageToEnemy(enemy, 65);
        hitEnemyCount += 1;
      }
    }
    emit('barrelExploded', {
      barrelId,
      position: { ...barrel.position },
      hitEnemyCount,
    });
    return true;
  }

  function toggleOpticsMode() {
    const active = opticsSpotter.toggleActive();
    emit('opticsStateChanged', { snapshot: opticsSpotter.getSnapshot() });
    return active;
  }

  function cycleOpticsZoom() {
    if (!opticsSpotter.getSnapshot().isActive) {
      return 1;
    }
    const zoom = opticsSpotter.cycleZoom();
    emit('opticsStateChanged', { snapshot: opticsSpotter.getSnapshot() });
    return zoom;
  }

  function spotOpticsTargetById(targetId) {
    const observerPos = {
      x: player.position.x,
      y: (player.position.y || 0) + 1.55,
      z: player.position.z,
    };
    const result = opticsSpotter.spotTargetById(targetId, observerPos);
    return result;
  }

  function trySpotOpticsAtForward(observerForwardDir = null) {
    const snap = opticsSpotter.getSnapshot();
    if (!snap.isActive) {
      return null;
    }
    const forward = observerForwardDir || {
      x: Math.sin(player.facingYawRadians),
      y: 0,
      z: Math.cos(player.facingYawRadians),
    };
    const observerPos = {
      x: player.position.x,
      y: (player.position.y || 0) + 1.55,
      z: player.position.z,
    };
    const candidate = opticsSpotter.evaluateReticle({
      observerPos,
      observerForwardDir: forward,
    });
    if (candidate) {
      return opticsSpotter.spotTargetById(candidate.targetId, observerPos);
    }
    // 若玩家在 B05 哨台顶部按 [F] 扫描，贴心按顺序标定下一处未标定的正典远景目标，杜绝微调焦卡关
    if ((player.position.y || 0) >= 2.2) {
      const prologueSnap = prologueDirector.getSnapshot();
      for (const spec of STEELBONE_OPTICS_TARGETS) {
        if (!prologueSnap.spottedIds.includes(spec.targetId)) {
          return opticsSpotter.spotTargetById(spec.targetId, observerPos);
        }
      }
    }
    return null;
  }

  function tryInteractNearest() {
    // 0. B01 20m×20m 宽阔地下室上下井铁梯
    const basementLadder = basementRatBossSystem.findNearestLadderPrompt(
      player.position,
      soulsMvpDirector.isBasementHatchUnlocked()
    );
    if (basementLadder) {
      if (basementLadder.disabled) {
        emit('mvpToast', {
          title: 'B01 地下室入口',
          message: '先与屋内的周村长对话了解钥匙下落，再下地下室。',
          tone: 'info',
        });
        return { triggered: false, kind: 'basement_ladder', reason: 'locked_before_zhou' };
      }
      if (basementLadder.kind === 'basement_descent') {
        const res = basementRatBossSystem.enterBasement(player.position, player);
        emit('basementEntered', { position: { ...player.position }, facingYawRadians: player.facingYawRadians });
        emit('mvpToast', {
          title: '进入 B01 地下室（20m×20m）',
          message: '变异巨鼠正在暗处蛰伏！善用 4 根承重柱诱其撞柱失衡，[Tab] 可切胸/头锁点。',
          tone: 'warning',
        });
        return { triggered: true, kind: 'basement_descent', ...res };
      }
      const res = basementRatBossSystem.exitBasement(player.position, basementLadder.kind === 'basement_return');
      emit('mvpToast', {
        title: '返回 B01 地面',
        message: soulsMvpDirector.hasEastGateKey()
          ? '已携带村口大门钥匙！沿东村口捷径返门开启废土之旅！'
          : '已返回地面安全区。',
        tone: 'safe',
      });
      return { triggered: true, kind: 'basement_return', ...res };
    }

    // 0.5 钢骨村 10 分钟真 MVP 专属交互（仅在 souls_10min 模式优先；sandbox 模式不抢占原有 NPC/箱子交互）
    if (soulsMvpDirector.isSoulsMvpMode) {
      const mvpHit = soulsMvpDirector.tryInteract(player, {
        onToast: (payload) => emit('mvpToast', payload),
        onEastGateUnlocked: () => {
          buildingSystem.setEastExitGateUnlocked(true);
          worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED = true;
          emit('villageExitUnlocked', { flags: { ...worldSave.flags }, byKey: true });
        },
        onShortcutUnlocked: () => {
          emit('doorStateChanged', { action: 'unlock_shortcut', openingId: 'SHORTCUT_EAST_GATE' });
        },
        onLatheTemperUpgrade: ({ position, weapon }) => {
          emit('latheTemperUpgrade', { position, weapon });
        },
      });
      if (mvpHit.triggered || mvpHit.reason === 'locked_from_other_side') {
        return mvpHit;
      }
    }

    // 交互优先级：① 铁梯攀爬 -> ② 附近门扇/破窗 -> ③ 钢骨村核心短对话 NPC -> ④ 林烈石碑致意 -> ⑤ 15 处探索容器/修械台 -> ⑥ 室外旧物资箱
    const travSnap = traversalController.getSnapshot();
    const basementLadderPrompt = basementRatBossSystem.findNearestLadderPrompt(
      player.position,
      soulsMvpDirector.isBasementHatchUnlocked()
    );
    const mvpInteractPrompt = soulsMvpDirector.isSoulsMvpMode
      ? soulsMvpDirector.findNearestInteractable(player.position)
      : null;

    if (basementLadderPrompt) {
      activeInteractionPrompt = {
        kind: basementLadderPrompt.kind,
        id: basementLadderPrompt.id,
        promptText: basementLadderPrompt.promptText,
        disabled: Boolean(basementLadderPrompt.disabled),
        rarityColorHex: basementLadderPrompt.rarityColorHex,
        progress: 0,
      };
    } else if (mvpInteractPrompt) {
      activeInteractionPrompt = {
        kind: mvpInteractPrompt.kind,
        id: mvpInteractPrompt.id,
        promptText: mvpInteractPrompt.promptText,
        disabled: Boolean(mvpInteractPrompt.disabled),
        rarityColorHex: mvpInteractPrompt.rarityColorHex,
        progress: 0,
      };
    } else if (travSnap.isClimbing) {
      return { triggered: false, kind: 'ladder', reason: 'already_climbing' };
    }

    const ladderHit = traversalController.findInteractableLadder(player.position);
    if (ladderHit) {
      const entered = traversalController.tryEnterLadder(player.position, ladderHit.ladder.id);
      if (entered.entered) {
        player.actionState = PLAYER_ACTION_STATES.CLIMB;
        emit('ladderEntered', { ladder: ladderHit.ladder, end: entered.end });
        return { triggered: true, kind: 'ladder', ladder: ladderHit.ladder, end: entered.end };
      }
    }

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

    const nearestNpc = findNearestInteractableNpc();
    const nearestLivingPropEarly = findNearestInteractableLivingProp();
    const preferLivingPropOverAmbientNpc =
      Boolean(nearestNpc?.isAmbientVillager && nearestLivingPropEarly) &&
      horizontalDistanceSquared(player.position, nearestLivingPropEarly.position) + 0.35 <
        horizontalDistanceSquared(player.position, nearestNpc.position);
    if (nearestNpc && !preferLivingPropOverAmbientNpc) {
      return interactWithNpc(nearestNpc.npcId);
    }

    if (
      activeMemorialPoint &&
      !worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED &&
      horizontalDistanceSquared(player.position, activeMemorialPoint.position) <=
        activeMemorialPoint.interactRadiusMeters * activeMemorialPoint.interactRadiusMeters &&
      buildingSystem.hasLineOfSightBetweenPoints(player.position, activeMemorialPoint.position)
    ) {
      return interactWithMemorial();
    }

    const nearestContainer = findNearestInteractableContainer();
    if (nearestContainer) {
      if (nearestContainer.state === CONTAINER_STATES.OPENING) {
        return { triggered: false, kind: 'container', reason: 'opening_in_progress', container: nearestContainer };
      }
      return { kind: 'container', ...tryOpenVillageContainer(nearestContainer.containerId) };
    }

    const nearestLivingProp = findNearestInteractableLivingProp();
    if (nearestLivingProp) {
      return interactWithLivingProp(nearestLivingProp.propId);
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
    player.velocity.x = 0;
    player.velocity.y = 0;
    player.velocity.z = 0;
    player.isGrounded = true;
    player.fallPeakY = player.position.y;
    player.ungroundedElapsedSeconds = 0;
    player.landingSeverity = null;
    player.climbPlaybackRate = 0;
    player.isFastSlidingLadder = false;
    player.inputBuffer = null;
    if (
      player.actionState === PLAYER_ACTION_STATES.FALL ||
      player.actionState === PLAYER_ACTION_STATES.LAND ||
      player.actionState === PLAYER_ACTION_STATES.CLIMB
    ) {
      player.actionState = PLAYER_ACTION_STATES.IDLE;
      player.actionElapsedSeconds = 0;
    }
    if (typeof traversalController.reset === 'function') {
      traversalController.reset();
    } else if (traversalController.getSnapshot().isClimbing && typeof traversalController.exitLadder === 'function') {
      traversalController.exitLadder('teleport');
    }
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
      let wasFrontShieldDeflect = false;
      let isWeakBackHit = false;
      // B05 MK-4 轮式防御机器人：正面钢板减伤 40%（触发冷铁跳弹特效），绕背核心弱点 ×1.8 增伤
      if (enemy.hasFrontArmorShield && distance > 0.05) {
        const enemyForwardX = Math.sin(enemy.facingYawRadians);
        const enemyForwardZ = Math.cos(enemy.facingYawRadians);
        const toPlayerX = (player.position.x - enemy.position.x) / distance;
        const toPlayerZ = (player.position.z - enemy.position.z) / distance;
        const facingDot = toPlayerX * enemyForwardX + toPlayerZ * enemyForwardZ;
        if (facingDot > 0.25) {
          effectiveAttackPower = Math.max(1, Math.round(attackPower * 0.6));
          wasFrontShieldDeflect = true;
        } else if (facingDot < -0.25) {
          effectiveAttackPower = Math.round(attackPower * 1.8);
          isWeakBackHit = true;
        }
      }
      applyDamageToEnemy(enemy, effectiveAttackPower, {
        wasFrontShieldDeflect,
        isWeakBackHit,
        isHeavyAttack: isHeavy,
      });
    }

    // GD-GW-POLISH-063 §1.3：B02 门外战备试刀靶桩（安全区测试砍刀刀光、顿帧、3D SDF 飘字与 BoxDecal）
    const dummyRenderPos = worldStreaming.logicalToRenderPosition(STEELBONE_PRACTICE_DUMMY_ANCHOR.localPosition);
    const dummyDist = Math.hypot(
      dummyRenderPos.x - player.position.x,
      dummyRenderPos.z - player.position.z
    );
    if (dummyDist <= Math.max(reachMeters, 2.8)) {
      emit('practiceDummyHit', {
        dummyId: STEELBONE_PRACTICE_DUMMY_ANCHOR.id,
        position: { x: dummyRenderPos.x, y: 0, z: dummyRenderPos.z },
        damageAmount: attackPower,
        isHeavyAttack: Boolean(isHeavy),
      });
    }

    // 决策 #73：同步命中 B04/B03 伏击变异鼠与 B01 地下室真 3D 巨鼠 Boss（含人类武器数值与磨刀石 +10% 加成）
    const activeWep = soulsMvpDirector.getActiveWeaponSpec();
    const mvpAtkPower = soulsMvpDirector.isSoulsMvpMode
      ? isHeavy
        ? activeWep.heavyDamage
        : activeWep.lightDamage
      : attackPower;
    const ratHits = basementRatBossSystem.applyPlayerAttack({
      playerPos: player.position,
      attackPower: mvpAtkPower,
      staggerPower: Math.round(22 * (activeWep.staggerMultiplier || 1.0)),
      isHeavy,
      bossDamageBonusRatio: soulsMvpDirector.getBossDamageBonusRatio(),
      onBossDefeated: (boss) => {
        soulsMvpDirector.grantEastGateKey();
        emit('enemyDied', {
          enemy: { ...boss, spawnId: boss.id, isBoss: true },
          position: { ...boss.position },
        });
        emit('mvpToast', {
          title: '击败地下室变异巨鼠！',
          message: '获得「村口大门钥匙」！沿东侧铁梯返村，经单向捷径开启东村口大门！',
          tone: 'rare',
        });
      },
    });
    for (const hit of ratHits) {
      emit('enemyDamaged', {
        enemy: { spawnId: hit.targetId, displayName: hit.displayName, isBoss: hit.targetId === 'boss_giant_mutant_rat' },
        damageAmount: hit.damage,
        isHeavyAttack: Boolean(isHeavy || hit.isRiposte),
        position: { ...player.position },
      });
    }

    // L3 战术交互：挥砍命中村外红色警示油桶触发范围爆炸清怪
    for (const barrel of activeExplosiveBarrels.values()) {
      if (barrel.exploded) continue;
      const dist = Math.hypot(
        barrel.position.x - player.position.x,
        barrel.position.z - player.position.z
      );
      if (dist <= Math.max(reachMeters, 3.2)) {
        detonateExplosiveBarrel(barrel.barrelId);
      }
    }
  }

  function resolveEffectiveFloorY(x, z, y) {
    if ((y || 0) <= -3.0) {
      return BASEMENT_ARENA_BOUNDS.floorY;
    }
    return buildingSystem.resolveWalkableFloorY(x, z, y);
  }

  function resolveEffectivePlayerMovement(opts) {
    if ((player.position.y || 0) <= -3.0) {
      basementRatBossSystem.constrainPositionToBasement(player.position, PLAYER_COLLISION_RADIUS_METERS);
      return;
    }
    buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, opts);
  }

  function applyPlayerVerticalGravityPhysics(deltaSeconds, allowEnterFall = true) {
    const floorY = resolveEffectiveFloorY(
      player.position.x,
      player.position.z,
      player.position.y
    );

    if (player.actionState === PLAYER_ACTION_STATES.JUMP) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 0.5;
      return {
        state: 'jump',
        locomotionState: 'jump',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(Math.hypot(horizontalSpeed, player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.FALL) {
      player.velocity.y = Math.max(
        player.velocity.y - DEFAULT_SOULS_CONTROLLER_CONFIG.gravityMetersPerSecSq * deltaSeconds,
        -DEFAULT_SOULS_CONTROLLER_CONFIG.terminalFallSpeedMetersPerSec
      );
      player.position.y += player.velocity.y * deltaSeconds;
      player.fallPeakY = Math.max(player.fallPeakY, player.position.y);

      if (player.position.y <= floorY + 0.02 && player.velocity.y <= 0) {
        const fallHeight = Math.max(0, player.fallPeakY - floorY);
        const impactSpeed = Math.abs(player.velocity.y);
        player.position.y = floorY;
        player.velocity.y = 0;
        player.isGrounded = true;
        player.ungroundedElapsedSeconds = 0;
        player.lastFallHeightMeters = Number(fallHeight.toFixed(3));

        let severity = FALL_SEVERITY_LEVELS.SOFT;
        let landDuration = DEFAULT_SOULS_CONTROLLER_CONFIG.softLandDurationSeconds;
        let damageRatio = 0;
        if (fallHeight >= DEFAULT_SOULS_CONTROLLER_CONFIG.fatalFallHeightMeters) {
          severity = FALL_SEVERITY_LEVELS.FATAL;
          damageRatio = 1.0;
          landDuration = DEFAULT_SOULS_CONTROLLER_CONFIG.heavyLandDurationSeconds;
        } else if (fallHeight >= DEFAULT_SOULS_CONTROLLER_CONFIG.mediumLandMaxHeightMeters) {
          severity = FALL_SEVERITY_LEVELS.HEAVY;
          landDuration = DEFAULT_SOULS_CONTROLLER_CONFIG.heavyLandDurationSeconds;
          damageRatio = 0.25;
        } else if (fallHeight >= DEFAULT_SOULS_CONTROLLER_CONFIG.softLandMaxHeightMeters) {
          severity = FALL_SEVERITY_LEVELS.MEDIUM;
          landDuration = DEFAULT_SOULS_CONTROLLER_CONFIG.mediumLandDurationSeconds;
          damageRatio = 0;
        }

        player.landingSeverity = severity;
        player.actionState = PLAYER_ACTION_STATES.LAND;
        player.actionElapsedSeconds = 0;
        player.actionDurationSeconds = landDuration;
        emit('playerLanded', {
          fallHeightMeters: player.lastFallHeightMeters,
          impactSpeedMetersPerSec: Number(impactSpeed.toFixed(3)),
          severity,
          damageRatio,
          position: { ...player.position },
        });
        if (damageRatio > 0 && isPlayerAlive()) {
          const fallDamage = Math.max(1, Math.round(player.maxHealth * damageRatio));
          player.health = Math.max(0, player.health - fallDamage);
          emit('playerDamaged', {
            damageAmount: fallDamage,
            remainingHealth: player.health,
            position: { ...player.position },
          });
          if (player.health <= 0) {
            player.actionState = PLAYER_ACTION_STATES.DEAD;
            player.actionElapsedSeconds = 0;
            openDeathDecisionModal();
            emit('playerDied', { position: { ...player.position } });
          }
        }
      }
      return;
    }

    const gapToFloor = player.position.y - floorY;
    if (gapToFloor > DEFAULT_SOULS_CONTROLLER_CONFIG.airborneHeightThresholdMeters) {
      player.ungroundedElapsedSeconds += deltaSeconds;
      if (allowEnterFall && player.ungroundedElapsedSeconds >= DEFAULT_SOULS_CONTROLLER_CONFIG.coyoteTimeSeconds) {
        player.isGrounded = false;
        player.fallPeakY = Math.max(player.fallPeakY, player.position.y);
        player.velocity.y = Math.min(player.velocity.y, 0);
        player.actionState = PLAYER_ACTION_STATES.FALL;
        player.actionElapsedSeconds = 0;
        player.actionDurationSeconds = 0;
        player.inputBuffer = null;
        // 立刻推进首帧重力步长，消除高台边缘单帧悬停感
        player.velocity.y = Math.max(
          player.velocity.y - DEFAULT_SOULS_CONTROLLER_CONFIG.gravityMetersPerSecSq * deltaSeconds,
          -DEFAULT_SOULS_CONTROLLER_CONFIG.terminalFallSpeedMetersPerSec
        );
        player.position.y = Math.max(floorY, player.position.y + player.velocity.y * deltaSeconds);
        emit('playerFallStarted', {
          startHeightMeters: Number(player.fallPeakY.toFixed(3)),
          position: { ...player.position },
        });
      }
    } else {
      player.position.y = floorY;
      player.velocity.y = 0;
      player.isGrounded = true;
      player.ungroundedElapsedSeconds = 0;
      player.fallPeakY = floorY;
    }
  }

  function updatePlayer(deltaSeconds, input) {
    if (player.postHitInvulnerabilitySeconds > 0) {
      player.postHitInvulnerabilitySeconds = Math.max(0, player.postHitInvulnerabilitySeconds - deltaSeconds);
    }
    if (player.comboWindowRemainingSeconds > 0) {
      player.comboWindowRemainingSeconds = Math.max(0, player.comboWindowRemainingSeconds - deltaSeconds);
    }
    if (player.inputBuffer) {
      player.inputBuffer.remainingSeconds -= deltaSeconds;
      if (player.inputBuffer.remainingSeconds <= 0) {
        player.inputBuffer = null;
      }
    }
    if (player.energyRegenDelaySeconds > 0) {
      player.energyRegenDelaySeconds = Math.max(0, player.energyRegenDelaySeconds - deltaSeconds);
    } else if (isPlayerAlive()) {
      player.energy = Math.min(player.maxEnergy, player.energy + 26 * deltaSeconds);
    }

    if (!isPlayerAlive() || deathDecisionState.isOpen) {
      player.velocity.x = 0;
      player.velocity.y = 0;
      player.velocity.z = 0;
      return;
    }

    const moveWorldX = Number(input.moveWorldX || 0);
    const moveWorldZ = Number(input.moveWorldZ || 0);

    // Phase 0 统一输入解耦（IControlInput）：将帧输入路由至 EntityControlRouter
    manualInputSource.setMoveAxis(moveWorldX, moveWorldZ);
    manualInputSource.setAimAngles(player.facingYawRadians, 0);
    manualInputSource.setActionHeld(ACTION_BITS.FAST_SLIDE, Boolean(input.fastSlideHeld));
    if (input.rollPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.ROLL);
    if (input.interactPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.INTERACT_CLIMB);
    if (input.opticsTogglePressed) manualInputSource.triggerOneShotAction(ACTION_BITS.OPTICS_TOGGLE);
    if (input.opticsZoomPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.OPTICS_ZOOM);
    if (input.opticsSpotPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.SPOT_MARK);
    if (input.lightAttackPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.ATTACK_LIGHT);
    if (input.heavyAttackPressed) manualInputSource.triggerOneShotAction(ACTION_BITS.ATTACK_HEAVY);

    const unifiedCommand = entityControlRouter.sampleEntityCommand(controlledEntityId, {
      tick: simulationTick,
      deltaSeconds,
    });

    if (hasActionBit(unifiedCommand, ACTION_BITS.OPTICS_TOGGLE)) {
      toggleOpticsMode();
    }
    if (hasActionBit(unifiedCommand, ACTION_BITS.OPTICS_ZOOM)) {
      cycleOpticsZoom();
    }
    if (hasActionBit(unifiedCommand, ACTION_BITS.SPOT_MARK) && opticsSpotter.getSnapshot().isActive) {
      trySpotOpticsAtForward(input.opticsForwardDir || null);
    }

    // 梯子攀爬/速降态（由 FTEngine LadderClimbAndRollController 接管 Y 轴纵深移动并输出精准攀爬动画意图）
    const currentTraversal = traversalController.getSnapshot();
    if (currentTraversal.isClimbing) {
      const prevY = player.position.y;
      const climbAxis =
        typeof input.climbAxis === 'number'
          ? input.climbAxis
          : Math.abs(moveWorldZ) > 0.05
            ? moveWorldZ
            : Math.abs(moveWorldX) > 0.05
              ? moveWorldX
              : 0;
      const fastSlideActive = Boolean(input.fastSlideHeld && climbAxis <= 0.05);
      const nextTrav = traversalController.update(
        deltaSeconds,
        {
          position: player.position,
          yawRadians: player.facingYawRadians,
          staminaBalance: player.energy,
        },
        {
          ...unifiedCommand,
          climbAxis,
          fastSlide: Boolean(input.fastSlideHeld),
        }
      );
      player.position.x = nextTrav.position.x;
      player.position.y = nextTrav.position.y;
      player.position.z = nextTrav.position.z;
      player.facingYawRadians = nextTrav.yawRadians;
      player.velocity.x = 0;
      player.velocity.y = deltaSeconds > 1e-5 ? (player.position.y - prevY) / deltaSeconds : 0;
      player.velocity.z = 0;
      player.isGrounded = false;
      player.isFastSlidingLadder = fastSlideActive;

      // 计算与 FTEngine SoulsCharacterController 一致的 1D 攀爬播放速率（上爬 +1 / 下爬 -1 / 悬停 0 定格）
      const refClimbSpeed = DEFAULT_SOULS_CONTROLLER_CONFIG.ladderReferenceClimbSpeedMetersPerSec;
      if (fastSlideActive) {
        player.climbPlaybackRate = 1.0;
      } else if (Math.abs(climbAxis) <= 0.05 || Math.abs(player.velocity.y) < 0.05) {
        player.climbPlaybackRate = 0;
      } else {
        player.climbPlaybackRate = Math.max(
          -1.6,
          Math.min(1.6, player.velocity.y / Math.max(0.5, refClimbSpeed))
        );
      }
      player.climbAnimPhase =
        ((player.climbAnimPhase + player.climbPlaybackRate * deltaSeconds) % 1 + 1) % 1;

      if (nextTrav.isClimbing) {
        player.actionState = PLAYER_ACTION_STATES.CLIMB;
      } else {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.velocity.y = 0;
        player.climbPlaybackRate = 0;
        player.isFastSlidingLadder = false;
        player.isGrounded = true;
        player.fallPeakY = player.position.y;
        if (nextTrav.dismountedEnd === 'top' && currentTraversal.activeLadderId === 'B05_WEST_LADDER') {
          prologueDirector.recordTowerClimbed();
          emit('narrativeToast', {
            title: '登顶 B05 哨塔（3.56m）',
            message: '按 [V] 举起旧军用望远镜，[Z] 切换 1×/2.5×/5× 变焦，[F] 标定东侧与东北远景！',
            tone: 'rare',
          });
        }
      }
      return;
    }

    player.isStealthCrouching = Boolean(input.stealthCrouching);
    player.autoGuardActive = Boolean(input.autoGuardActive);
    if (input.toggleMechPressed) {
      toggleMechPilotMode();
    }
    if (input.toggleLockPressed) {
      toggleTargetLockOn();
    }
    if (input.cycleConsumablePressed) {
      const cyc = soulsMvpDirector.cycleActiveConsumable(1);
      if (cyc?.toastMessage) {
        emit('mvpToast', {
          title: cyc.toastTitle || '切换快捷道具',
          message: cyc.toastMessage,
          tone: 'info',
        });
      }
    }
    if (input.useFlaskPressed) {
      const flaskRes = soulsMvpDirector.tryUseSalineFlask(player);
      if (flaskRes.toastMessage) {
        emit('mvpToast', {
          title: flaskRes.toastTitle || '盐水止血瓶',
          message: flaskRes.toastMessage,
          tone: flaskRes.used ? 'safe' : 'warning',
        });
      }
    }
    if (input.weaponCycleDelta === -1 || input.weaponCycleDelta === 1) {
      const sw = soulsMvpDirector.cycleHumanWeapon(input.weaponCycleDelta);
      if (sw.switched) {
        emit('mvpToast', {
          title: '切换武器',
          message: `已装备「${sw.weapon.displayName}」（轻 ${sw.weapon.lightDamage} / 重 ${sw.weapon.heavyDamage}）`,
          tone: 'info',
        });
      }
    }
    if (input.weaponSlotIndex === 1 || input.weaponSlotIndex === 2) {
      const sw = soulsMvpDirector.switchWeaponSlot(input.weaponSlotIndex);
      if (sw.switched) {
        emit('mvpToast', {
          title: '切换武器',
          message: `已装备「${sw.weapon.displayName}」（轻 ${sw.weapon.lightDamage} / 重 ${sw.weapon.heavyDamage}）`,
          tone: 'info',
        });
      }
    }
    if (input.cycleLockPointPressed && basementRatBossSystem.isPositionInBasement(player.position)) {
      const lp = basementRatBossSystem.cycleBossLockPoint();
      emit('mvpToast', {
        title: '切换 Boss 锁定部位',
        message: `当前锁点：${lp.label}（${lp.id}）`,
        tone: 'info',
      });
    }
    if (hasActionBit(unifiedCommand, ACTION_BITS.INTERACT_CLIMB)) {
      tryInteractNearest();
    }

    // 魂系 0.18s 输入缓冲（Input Buffer）：在翻滚/攻击/落地尾段预存高优动作，进入取消窗立即消费
    if (hasActionBit(unifiedCommand, ACTION_BITS.ROLL)) {
      if (!triggerPlayerRoll(moveWorldX, moveWorldZ)) {
        player.inputBuffer = {
          type: 'roll',
          moveWorldX,
          moveWorldZ,
          remainingSeconds: DEFAULT_SOULS_CONTROLLER_CONFIG.inputBufferSeconds,
        };
      }
    } else if ((input.jumpPressed || input.autoJumpTriggered) && !opticsSpotter.getSnapshot().isActive) {
      triggerPlayerJump(moveWorldX, moveWorldZ);
    } else if (
      input.autoPlungeHeavyAttack &&
      !player.plungeStrikeDeliveredInJump &&
      (player.actionState === PLAYER_ACTION_STATES.JUMP || player.actionState === PLAYER_ACTION_STATES.FALL)
    ) {
      player.plungeStrikeDeliveredInJump = true;
      const wepSpec = soulsMvpDirector.getActiveWeaponSpec();
      const plungeDamage = Math.round((wepSpec?.heavyDamage || player.baseAttackPower) * 1.35);
      const bossHits = basementRatBossSystem.applyPlayerAttack({
        playerPos: player.position,
        attackPower: plungeDamage,
        staggerPower: 34,
        isHeavy: true,
        bossDamageBonusRatio: soulsMvpDirector.getBossDamageBonusRatio(),
        onBossDefeated: () => {
          soulsMvpDirector.grantEastGateKey();
          emit('mvpToast', {
            title: '击败地下室变异巨鼠！',
            message: '获得「村口大门钥匙」· 沿东侧铁梯返回地面开启东大门！',
            tone: 'rare',
          });
        },
      });
      for (const enemy of activeEnemies.values()) {
        if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
        if (Math.hypot(enemy.position.x - player.position.x, enemy.position.z - player.position.z) <= 3.2) {
          applyDamageToEnemy(enemy, plungeDamage, { isHeavyAttack: true, isPlungeAttack: true });
        }
      }
      if (bossHits.length > 0) {
        emit('weaponSwing', {
          isHeavyAttack: true,
          isPlungeAttack: true,
          comboStep: 0,
          position: { ...player.position },
          facingYawRadians: player.facingYawRadians,
        });
      }
    } else if (hasActionBit(unifiedCommand, ACTION_BITS.ATTACK_HEAVY)) {
      if (input.guardCounterWindowActive) player.guardCounterBonusNextAttack = true;
      if (!triggerPlayerAttack(true)) {
        player.inputBuffer = {
          type: 'attackHeavy',
          remainingSeconds: DEFAULT_SOULS_CONTROLLER_CONFIG.inputBufferSeconds,
        };
      }
    } else if (hasActionBit(unifiedCommand, ACTION_BITS.ATTACK_LIGHT)) {
      if (input.guardCounterWindowActive) player.guardCounterBonusNextAttack = true;
      if (!triggerPlayerAttack(false)) {
        player.inputBuffer = {
          type: 'attackLight',
          remainingSeconds: DEFAULT_SOULS_CONTROLLER_CONFIG.inputBufferSeconds,
        };
      }
    }

    // 决策 #67 模块 D：F 键跳跃完整抛物线物理（初速 6.2m/s + 重力 -18m/s² + 滞空水平微调 + 跨越低矮台阶与触地缓冲）
    if (player.actionState === PLAYER_ACTION_STATES.JUMP) {
      player.actionElapsedSeconds += deltaSeconds;
      const moveMagnitude = Math.hypot(moveWorldX, moveWorldZ);
      const maxJumpAirSpeed = player.isPilotingMech ? 6.8 : 5.6;
      if (moveMagnitude > 0.05) {
        const dirX = moveWorldX / moveMagnitude;
        const dirZ = moveWorldZ / moveMagnitude;
        player.velocity.x += (dirX * maxJumpAirSpeed - player.velocity.x) * Math.min(1, deltaSeconds * 4.5);
        player.velocity.z += (dirZ * maxJumpAirSpeed - player.velocity.z) * Math.min(1, deltaSeconds * 4.5);
      } else {
        player.velocity.x *= Math.max(0, 1 - deltaSeconds * 1.4);
        player.velocity.z *= Math.max(0, 1 - deltaSeconds * 1.4);
      }
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      resolveEffectivePlayerMovement({
        isRolling: false,
        allowFreeFall: true,
      });

      player.velocity.y = Math.max(
        player.velocity.y - 18.0 * deltaSeconds,
        -DEFAULT_SOULS_CONTROLLER_CONFIG.terminalFallSpeedMetersPerSec
      );
      player.position.y += player.velocity.y * deltaSeconds;
      player.fallPeakY = Math.max(player.fallPeakY, player.position.y);

      const floorY = resolveEffectiveFloorY(
        player.position.x,
        player.position.z,
        player.position.y
      );
      if (player.velocity.y <= 0 && player.position.y <= floorY + 0.03) {
        const fallHeight = Math.max(0, player.fallPeakY - floorY);
        const impactSpeed = Math.abs(player.velocity.y);
        player.position.y = floorY;
        player.velocity.y = 0;
        player.isGrounded = true;
        player.ungroundedElapsedSeconds = 0;
        player.lastFallHeightMeters = Number(fallHeight.toFixed(3));
        player.landingSeverity = FALL_SEVERITY_LEVELS.SOFT;
        player.actionState = PLAYER_ACTION_STATES.LAND;
        player.actionElapsedSeconds = 0;
        player.actionDurationSeconds = DEFAULT_SOULS_CONTROLLER_CONFIG.softLandDurationSeconds;
        emit('playerLanded', {
          fallHeightMeters: player.lastFallHeightMeters,
          impactSpeedMetersPerSec: Number(impactSpeed.toFixed(3)),
          severity: FALL_SEVERITY_LEVELS.SOFT,
          damageRatio: 0,
          position: { ...player.position },
        });
      } else if (player.velocity.y < -2.2 && player.position.y - floorY > 1.35) {
        // 从高处跳下进入自由落体（保留高空坠落伤害判定）
        player.actionState = PLAYER_ACTION_STATES.FALL;
        player.actionElapsedSeconds = 0;
        player.actionDurationSeconds = 0;
      }
      return;
    }

    // 空中下落态：重力积分 + 轻量 20% 空中方向微调，触地自动切 LAND
    if (player.actionState === PLAYER_ACTION_STATES.JUMP) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 0.5;
      return {
        state: 'jump',
        locomotionState: 'jump',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(Math.hypot(horizontalSpeed, player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.FALL) {
      player.actionElapsedSeconds += deltaSeconds;
      const moveMagnitude = Math.hypot(moveWorldX, moveWorldZ);
      const airControl = DEFAULT_SOULS_CONTROLLER_CONFIG.airControlFactor;
      const maxAirSpeed = (player.isPilotingMech ? 7.2 : 6.0) * airControl;
      if (moveMagnitude > 0.05) {
        const dirX = moveWorldX / moveMagnitude;
        const dirZ = moveWorldZ / moveMagnitude;
        player.velocity.x += (dirX * maxAirSpeed - player.velocity.x) * Math.min(1, deltaSeconds * 4);
        player.velocity.z += (dirZ * maxAirSpeed - player.velocity.z) * Math.min(1, deltaSeconds * 4);
      } else {
        player.velocity.x *= Math.max(0, 1 - deltaSeconds * 1.5);
        player.velocity.z *= Math.max(0, 1 - deltaSeconds * 1.5);
      }
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: false,
        allowFreeFall: true,
      });
      applyPlayerVerticalGravityPhysics(deltaSeconds, true);
      return;
    }

    // 触地缓冲硬直态（LAND）：落地瞬间严格贴地滞回，绝不因微小高度差复入 FALL 播空中悬浮，短缓冲后平滑归入 IDLE/WALK
    if (player.actionState === PLAYER_ACTION_STATES.LAND) {
      player.actionElapsedSeconds += deltaSeconds;
      player.velocity.x *= Math.max(0, 1 - deltaSeconds * 12);
      player.velocity.z *= Math.max(0, 1 - deltaSeconds * 12);
      player.velocity.y = 0;
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: false,
        allowFreeFall: false,
      });
      // LAND 期间仅当主动跨下陡崖 (>0.65m) 才允许再次进入下落，彻底根治落地反弹复播悬浮
      const landFloorY = buildingSystem.resolveWalkableFloorY(
        player.position.x,
        player.position.z,
        player.position.y
      );
      if (player.position.y - landFloorY <= 0.65) {
        player.position.y = landFloorY;
        player.velocity.y = 0;
        player.isGrounded = true;
        player.ungroundedElapsedSeconds = 0;
        player.fallPeakY = landFloorY;
      } else {
        applyPlayerVerticalGravityPhysics(deltaSeconds, true);
      }

      const landNormT =
        player.actionDurationSeconds > 1e-4
          ? player.actionElapsedSeconds / player.actionDurationSeconds
          : 1;
      if (landNormT >= 0.65 && player.inputBuffer && player.landingSeverity !== FALL_SEVERITY_LEVELS.HEAVY) {
        const buf = player.inputBuffer;
        player.inputBuffer = null;
        if (buf.type === 'roll' && triggerPlayerRoll(buf.moveWorldX, buf.moveWorldZ)) {
          return;
        }
      }
      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
        player.landingSeverity = null;
      }
      return;
    }

    if (player.actionState === PLAYER_ACTION_STATES.ROLL) {
      player.actionElapsedSeconds += deltaSeconds;
      // 接入 FTEngine v0.0.1.7 RollVelocityCurve：前 0~52% 满速翻滚+无敌帧，后 52~86% 迅速刹停，86~100% 速度严格归 0 彻底消除起身滑步
      const rollNormT = Math.min(
        1,
        Math.max(0, player.actionElapsedSeconds / Math.max(0.1, player.actionDurationSeconds))
      );
      const rollSpeed = evaluateRollVelocityMetersPerSec(
        rollNormT,
        player.rollPeakSpeedMetersPerSec,
        rollVelocityCurve
      );
      player.velocity.x = player.rollDirectionX * rollSpeed;
      player.velocity.z = player.rollDirectionZ * rollSpeed;
      player.position.x += player.velocity.x * deltaSeconds;
      player.position.z += player.velocity.z * deltaSeconds;
      buildingSystem.resolveEntityMovement(player.position, PLAYER_COLLISION_RADIUS_METERS, {
        isRolling: true,
        allowFreeFall: true,
      });
      applyPlayerVerticalGravityPhysics(deltaSeconds, true);
      if (player.actionState === PLAYER_ACTION_STATES.JUMP) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 0.5;
      return {
        state: 'jump',
        locomotionState: 'jump',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(Math.hypot(horizontalSpeed, player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.FALL) {
        return;
      }
      if (rollNormT >= player.rollCancelWindowNormalizedTime && player.inputBuffer) {
        const buf = player.inputBuffer;
        player.inputBuffer = null;
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
        if (buf.type === 'roll') {
          triggerPlayerRoll(buf.moveWorldX, buf.moveWorldZ);
          return;
        }
        if (buf.type === 'attackHeavy') {
          triggerPlayerAttack(true);
          return;
        }
        if (buf.type === 'attackLight') {
          triggerPlayerAttack(false);
          return;
        }
      }
      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
        player.velocity.x = 0;
        player.velocity.z = 0;
        combatTokenCoordinator.notifyPlayerHitOrRollEnd(0.35);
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
        allowFreeFall: true,
      });
      applyPlayerVerticalGravityPhysics(deltaSeconds, true);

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
        allowFreeFall: true,
      });
      applyPlayerVerticalGravityPhysics(deltaSeconds, true);
      if (player.actionElapsedSeconds >= player.actionDurationSeconds) {
        player.actionState = PLAYER_ACTION_STATES.IDLE;
        player.actionElapsedSeconds = 0;
      }
      return;
    }

    // 消费地面态待执行缓冲指令
    if (player.inputBuffer) {
      const buf = player.inputBuffer;
      player.inputBuffer = null;
      if (buf.type === 'roll' && triggerPlayerRoll(buf.moveWorldX, buf.moveWorldZ)) {
        return;
      }
      if (buf.type === 'attackHeavy' && triggerPlayerAttack(true)) {
        return;
      }
      if (buf.type === 'attackLight' && triggerPlayerAttack(false)) {
        return;
      }
    }

    // 自由移动（含决策 #67 模块 D：长按 Space + 方向冲刺，精力归零自动退回正常跑）
    const moveMagnitude = Math.hypot(moveWorldX, moveWorldZ);
    if (player.sprintExhausted && player.energy >= 16) {
      player.sprintExhausted = false;
    }
    const wantsSprint =
      Boolean(input.sprintHeld) &&
      moveMagnitude > 0.05 &&
      !player.sprintExhausted &&
      player.energy > 0.5;
    player.isSprinting = wantsSprint;
    if (wantsSprint) {
      player.energy = Math.max(0, player.energy - 14 * deltaSeconds);
      player.energyRegenDelaySeconds = Math.max(player.energyRegenDelaySeconds, 0.45);
      if (player.energy <= 0.1) {
        player.sprintExhausted = true;
        player.isSprinting = false;
      }
    }
    const moveSpeedMetersPerSecond = player.isSprinting
      ? player.isPilotingMech
        ? 8.8
        : 7.4
      : player.isPilotingMech
        ? 7.2
        : 5.8;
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
      player.isSprinting = false;
      player.actionState = PLAYER_ACTION_STATES.IDLE;
    }

    // 建筑墙体、关闭门扇、室内障碍与 B05 哨台斜坡统一 2.5D 碰撞求解 + 真实离地重力判定（含 B01 地下室 4 柱）
    resolveEffectivePlayerMovement({
      isRolling: false,
      allowFreeFall: true,
    });
    applyPlayerVerticalGravityPhysics(deltaSeconds, true);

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

  function updateEnemies(deltaSeconds, visibilityMultiplier = 1.0) {
    const alivePlayer = isPlayerAlive();
    const effectiveVisibility = Math.max(0.2, Math.min(1.0, Number(visibilityMultiplier || 1.0)));
    const playerLogical = worldStreaming.renderToLogicalPosition(player.position);
    // Stage R3B：每帧推进双池攻击令牌过期回收与受击后冷却，并更新多感官纯枚举感知状态机
    combatTokenCoordinator.update(deltaSeconds);
    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
      if (!aiPerception.getAgentPerception(enemy.spawnId)) {
        aiPerception.registerAgent({
          id: enemy.spawnId,
          x: enemy.position.x,
          y: enemy.position.y || 0,
          z: enemy.position.z,
          facingX: Math.sin(enemy.facingYawRadians),
          facingZ: Math.cos(enemy.facingYawRadians),
          sightRangeMeters: enemy.detectionRadiusMeters,
          hearingRangeMeters: enemy.detectionRadiusMeters + 6,
        });
      } else {
        aiPerception.updateAgentPose(enemy.spawnId, {
          x: enemy.position.x,
          y: enemy.position.y || 0,
          z: enemy.position.z,
          facingX: Math.sin(enemy.facingYawRadians),
          facingZ: Math.cos(enemy.facingYawRadians),
        });
      }
    }
    aiPerception.update(deltaSeconds, {
      targets: alivePlayer
        ? [{ x: player.position.x, y: (player.position.y || 0) + 1.2, z: player.position.z }]
        : [],
    });

    // 钢骨村出生广场安全区保护（半径 15m 内不主动索敌追杀）+ 东村口剧情演出期保护（防止外院游荡探测犬打断陈姐接应演出）
    const playerInBirthSafePlaza =
      Math.hypot(playerLogical.x - 50, playerLogical.z - 50) <= 15.0;
    const isVillageStoryRunning =
      storyRunner.getSnapshot().state === 'running' &&
      playerLogical.x >= 0 &&
      playerLogical.x <= 100 &&
      playerLogical.z >= 0 &&
      playerLogical.z <= 100;

    // 收集本帧需要 RVO-lite 窄门礼让 + 墙体裁切求解的移动敌方单位
    const rvoMoveRequests = [];

    for (const enemy of activeEnemies.values()) {
      if (enemy.hitFlashSeconds > 0) {
        enemy.hitFlashSeconds = Math.max(0, enemy.hitFlashSeconds - deltaSeconds);
      }
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        enemy.hitFlashSeconds = 0;
        combatTokenCoordinator.releaseToken(enemy.spawnId);
        continue;
      }

      const perceptionSnap = aiPerception.getAgentPerception(enemy.spawnId);
      enemy.perceptionState = perceptionSnap?.state || AI_PERCEPTION_STATES.UNAWARE;

      enemy.stateElapsedSeconds += deltaSeconds;
      const deltaX = player.position.x - enemy.position.x;
      const deltaZ = player.position.z - enemy.position.z;
      const verticalDelta = Math.abs((player.position.y || 0) - (enemy.position.y || 0));
      const distanceToPlayer = Math.hypot(deltaX, deltaZ);
      const blockedBySafePlaza =
        (playerInBirthSafePlaza || isVillageStoryRunning) &&
        enemy.spawnId !== 'hound_b03_ambush' &&
        enemy.health >= enemy.maxHealth;
      const canReachVertically = verticalDelta <= 2.4 && !blockedBySafePlaza;
      // 决策 #38 反馈 #4：接入 FTEngine physics 墙体视线阻断（LOS），隔实心墙/闭门严禁出刀或造成伤害
      const hasWallLos =
        distanceToPlayer <= enemy.loseTargetRadiusMeters + 2
          ? buildingSystem.hasEnemyWallLineOfSight(enemy.position, player.position)
          : false;

      switch (enemy.state) {
        case ENEMY_COMBAT_STATES.STAGGERED:
          combatTokenCoordinator.releaseToken(enemy.spawnId);
          if (enemy.stateElapsedSeconds >= enemy.staggerDurationSeconds) {
            enemy.state = alivePlayer ? ENEMY_COMBAT_STATES.CHASE : ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
          }
          break;

        case ENEMY_COMBAT_STATES.ATTACK_WINDUP:
          // 隔墙立刻中止蓄力转入 A* 绕墙追击（绝不隔墙空挥或隔墙命中）
          if (!alivePlayer || !canReachVertically || !hasWallLos) {
            combatTokenCoordinator.releaseToken(enemy.spawnId);
            enemy.state = alivePlayer && canReachVertically ? ENEMY_COMBAT_STATES.CHASE : ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
            break;
          }
          enemy.facingYawRadians = Math.atan2(deltaX, deltaZ);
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
            hasWallLos &&
            distanceToPlayer <= enemy.attackHitRadiusMeters
          ) {
            enemy.hasDealtDamageInCurrentSwing = true;
            tryApplyEnemyDamageToPlayer(enemy.attackPower);
          }
          if (enemy.stateElapsedSeconds >= enemy.attackActiveSeconds) {
            combatTokenCoordinator.releaseToken(enemy.spawnId);
            enemy.state = ENEMY_COMBAT_STATES.ATTACK_RECOVERY;
            enemy.stateElapsedSeconds = 0;
          }
          break;

        case ENEMY_COMBAT_STATES.ATTACK_RECOVERY:
          combatTokenCoordinator.releaseToken(enemy.spawnId);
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
            combatTokenCoordinator.releaseToken(enemy.spawnId);
            enemy.state = ENEMY_COMBAT_STATES.IDLE;
            enemy.stateElapsedSeconds = 0;
            enemy.navPath = [];
          } else if (hasWallLos && distanceToPlayer <= enemy.attackRangeMeters) {
            // Stage R3B：出刀前必须申请近战令牌（最多 2 怪并发，受击后冷却窗内严禁零间隔补刀）
            const tokenRes = combatTokenCoordinator.requestToken(
              enemy.spawnId,
              COMBAT_TOKEN_POOLS.MELEE,
              { holdSeconds: enemy.attackWindupSeconds + enemy.attackActiveSeconds + 0.6 }
            );
            if (tokenRes.granted) {
              enemy.state = ENEMY_COMBAT_STATES.ATTACK_WINDUP;
              enemy.stateElapsedSeconds = 0;
              enemy.navPath = [];
            } else if (distanceToPlayer > 0.01) {
              // 未获令牌者外环横移威慑待命，严禁原地挤死或硬穿玩家
              const tangX = -deltaZ / distanceToPlayer;
              const tangZ = deltaX / distanceToPlayer;
              const strafeSpeed = enemy.patrolSpeedMetersPerSecond * 0.72;
              rvoMoveRequests.push({
                enemy,
                agent: {
                  id: enemy.spawnId,
                  x: enemy.position.x,
                  y: enemy.position.y || 0,
                  z: enemy.position.z,
                  radius: enemy.collisionRadiusMeters || 0.45,
                  maxSpeed: enemy.chaseSpeedMetersPerSecond,
                  prefVx: tangX * strafeSpeed,
                  prefVz: tangZ * strafeSpeed,
                  passagePriority: PASSAGE_PRIORITIES.MELEE,
                },
                faceX: deltaX,
                faceZ: deltaZ,
              });
            }
          } else if (distanceToPlayer > 0.01) {
            let moveDirX = deltaX / distanceToPlayer;
            let moveDirZ = deltaZ / distanceToPlayer;

            if (!hasWallLos) {
              // 视线被建筑墙体阻断：调用 FTEngine ai GridAStarAndFlowField 8 方向 A* 绕门洞寻路（每 0.35s 或玩家位移 >1m 重算）
              enemy.navReplanCooldown = Math.max(0, (enemy.navReplanCooldown || 0) - deltaSeconds);
              const lastGoal = enemy.navLastGoal;
              const goalShifted =
                !lastGoal ||
                Math.hypot(player.position.x - lastGoal.x, player.position.z - lastGoal.z) > 1.0;
              if (!Array.isArray(enemy.navPath) || enemy.navPath.length === 0 || enemy.navReplanCooldown <= 0 || goalShifted) {
                enemy.navPath = buildingSystem.findNavigationPath(enemy.position, player.position);
                enemy.navLastGoal = { x: player.position.x, z: player.position.z };
                enemy.navReplanCooldown = 0.35;
              }
              while (
                Array.isArray(enemy.navPath) &&
                enemy.navPath.length > 0 &&
                Math.hypot(enemy.navPath[0].x - enemy.position.x, enemy.navPath[0].z - enemy.position.z) <= 0.45
              ) {
                enemy.navPath.shift();
              }
              if (Array.isArray(enemy.navPath) && enemy.navPath.length > 0) {
                const wp = enemy.navPath[0];
                const wdx = wp.x - enemy.position.x;
                const wdz = wp.z - enemy.position.z;
                const wDist = Math.hypot(wdx, wdz);
                if (wDist > 0.02) {
                  moveDirX = wdx / wDist;
                  moveDirZ = wdz / wDist;
                }
              } else {
                moveDirX = 0;
                moveDirZ = 0;
              }
            } else {
              enemy.navPath = [];
            }

            if (Math.hypot(moveDirX, moveDirZ) > 0.01) {
              rvoMoveRequests.push({
                enemy,
                agent: {
                  id: enemy.spawnId,
                  x: enemy.position.x,
                  y: enemy.position.y || 0,
                  z: enemy.position.z,
                  radius: enemy.collisionRadiusMeters || 0.45,
                  maxSpeed: enemy.chaseSpeedMetersPerSecond,
                  prefVx: moveDirX * enemy.chaseSpeedMetersPerSecond,
                  prefVz: moveDirZ * enemy.chaseSpeedMetersPerSecond,
                  passagePriority: PASSAGE_PRIORITIES.MELEE,
                },
                faceX: moveDirX,
                faceZ: moveDirZ,
              });
            }
          }
          break;

        case ENEMY_COMBAT_STATES.PATROL: {
          combatTokenCoordinator.releaseToken(enemy.spawnId);
          if (alivePlayer && canReachVertically && distanceToPlayer <= enemy.detectionRadiusMeters * effectiveVisibility) {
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
            const patrolSpeed = Math.min(patrolDistance / Math.max(0.016, deltaSeconds), enemy.patrolSpeedMetersPerSecond);
            rvoMoveRequests.push({
              enemy,
              agent: {
                id: enemy.spawnId,
                x: enemy.position.x,
                y: enemy.position.y || 0,
                z: enemy.position.z,
                radius: enemy.collisionRadiusMeters || 0.45,
                maxSpeed: enemy.patrolSpeedMetersPerSecond,
                prefVx: (toPatrolX / patrolDistance) * patrolSpeed,
                prefVz: (toPatrolZ / patrolDistance) * patrolSpeed,
                passagePriority: PASSAGE_PRIORITIES.MELEE,
              },
              faceX: toPatrolX,
              faceZ: toPatrolZ,
            });
          }
          break;
        }

        default:
          // Idle
          combatTokenCoordinator.releaseToken(enemy.spawnId);
          if (alivePlayer && canReachVertically && distanceToPlayer <= enemy.detectionRadiusMeters * effectiveVisibility) {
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

    if (rvoMoveRequests.length > 0) {
      const rvoAgents = rvoMoveRequests.map((req) => req.agent);
      const rvoResults = localAvoidanceRvo.stepAgents(rvoAgents, deltaSeconds);
      if (aiDebugSnapshotBuffer.debugEnabled) {
        lastRvoAgentsForDebug = rvoAgents;
        lastRvoResultsForDebug = rvoResults;
      }
      for (let i = 0; i < rvoMoveRequests.length; i += 1) {
        const req = rvoMoveRequests[i];
        const res = rvoResults[i];
        if (!res) continue;
        req.enemy.position.x = res.nextX;
        req.enemy.position.z = res.nextZ;
        if (Math.hypot(req.faceX, req.faceZ) > 0.01) {
          req.enemy.facingYawRadians = Math.atan2(req.faceX, req.faceZ);
        }
        buildingSystem.resolveEntityMovement(req.enemy.position, req.enemy.collisionRadiusMeters || 0.45, {
          isEnemy: true,
        });
        separateEnemyFromVillageNpcs(req.enemy);
      }
    } else if (aiDebugSnapshotBuffer.debugEnabled) {
      lastRvoAgentsForDebug = [];
      lastRvoResultsForDebug = [];
    }

    if (aiDebugSnapshotBuffer.debugEnabled) {
      populateAiDebugSnapshot();
    }
  }

  /**
   * v0.2.7.0（GW-R4b）：仅在 debugEnabled === true 时向 L1 AiDebugSnapshotContract 预分配 Float32Array 写入 6 通道调试快照。
   * 常规游玩态 debugEnabled === false，严格零调用、零分配、零内存开销。
   */
  function populateAiDebugSnapshot() {
    if (!aiDebugSnapshotBuffer.debugEnabled) return;
    aiDebugSnapshotBuffer.beginFrame();

    const plazaCenterRender = worldStreaming.logicalToRenderPosition({ x: 50, y: 0, z: 50 });
    const shelterCenterRender = worldStreaming.logicalToRenderPosition({ x: 50, y: 0, z: 68 });
    const safeZoneDescriptors = [
      { centerX: plazaCenterRender.x, centerZ: plazaCenterRender.z, radius: 15.0, minY: 0, maxY: 4.0 },
      { centerX: shelterCenterRender.x, centerZ: shelterCenterRender.z, radius: 7.5, minY: 0, maxY: 3.8 },
    ];
    // 1. L1 感知视野锥 / LKP / 听觉波纹 / 安全区边界
    aiPerception.exportDebugSnapshot(aiDebugSnapshotBuffer, { safeZoneDescriptors });

    // 2. L2 攻防双环站位槽与 Attack Token 令牌连线 + L4 AI LOD 三环分桶
    const combatants = [];
    const agentPositionsById = new Map();
    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
      if (!aiPerception.getAgentPerception(enemy.spawnId)) {
        aiPerception.registerAgent({
          id: enemy.spawnId,
          x: enemy.position.x,
          y: enemy.position.y || 0,
          z: enemy.position.z,
          facingX: Math.sin(enemy.facingYawRadians),
          facingZ: Math.cos(enemy.facingYawRadians),
          sightRangeMeters: enemy.detectionRadiusMeters,
          hearingRangeMeters: enemy.detectionRadiusMeters + 6,
        });
      }
      const dist = Math.hypot(enemy.position.x - player.position.x, enemy.position.z - player.position.z);
      combatants.push({
        id: enemy.spawnId,
        x: enemy.position.x,
        z: enemy.position.z,
        pool: COMBAT_TOKEN_POOLS.MELEE,
        preferRanged: false,
      });
      agentPositionsById.set(enemy.spawnId, enemy.position);

      const bucketCode =
        dist <= 25
          ? AI_DEBUG_LOD_BUCKET_CODES.near
          : dist <= 65
            ? AI_DEBUG_LOD_BUCKET_CODES.mid
            : AI_DEBUG_LOD_BUCKET_CODES.far;
      const tickRateHz = bucketCode === 0 ? 60 : bucketCode === 1 ? 20 : 5;
      aiDebugSnapshotBuffer.pushLodState(enemy.position.x, enemy.position.z, bucketCode, false, tickRateHz, dist);
    }
    // 若开启首帧此前尚未注册感知体，补齐一次感知导出保证首帧即有数据
    if (aiDebugSnapshotBuffer.getReadOnlyView().counts.perception === 0 && combatants.length > 0) {
      aiPerception.exportDebugSnapshot(aiDebugSnapshotBuffer, { safeZoneDescriptors: null });
    }
    if (combatants.length > 0) {
      const assignedSlots = combatTokenCoordinator.assignRingSlots(player.position, combatants);
      combatTokenCoordinator.exportDebugSnapshot(
        aiDebugSnapshotBuffer,
        assignedSlots,
        player.position,
        agentPositionsById
      );
    }

    // 3. L3 RVO-lite 速度矢量与窄门通行优先级
    if (lastRvoAgentsForDebug.length > 0) {
      localAvoidanceRvo.exportDebugSnapshot(
        aiDebugSnapshotBuffer,
        lastRvoAgentsForDebug,
        lastRvoResultsForDebug
      );
    } else {
      for (const enemy of activeEnemies.values()) {
        if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
        aiDebugSnapshotBuffer.pushRvoVector(
          enemy.position.x,
          enemy.position.z,
          Math.sin(enemy.facingYawRadians) * 0.4,
          Math.cos(enemy.facingYawRadians) * 0.4,
          0,
          0,
          enemy.collisionRadiusMeters || 0.45,
          PASSAGE_PRIORITIES.MELEE,
          false,
          false
        );
      }
    }
  }

  function setAiDebugEnabled(enabled) {
    const applied = aiDebugSnapshotBuffer.setDebugEnabled(Boolean(enabled));
    if (applied) {
      populateAiDebugSnapshot();
    } else {
      lastRvoAgentsForDebug = [];
      lastRvoResultsForDebug = [];
    }
    return applied;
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

    // 2. 计算统一交互提示（梯子 > 门扇 > 短对话 NPC > 林烈石碑 > 钢骨村 15 处探索点 > 东门拦截 > 室外物资箱）
    const atmoSnap = buildingSystem.getAtmosphereSnapshot();
    if (atmoSnap?.activeBuildingId) {
      prologueDirector.recordRoomEntered(atmoSnap.activeBuildingId);
    }
    if ((player.position.y || 0) >= 3.2 && buildingSystem.buildingsById.has('B05')) {
      const b05 = buildingSystem.buildingsById.get('B05');
      if (
        player.position.x >= b05.outerBox.minX - 1 &&
        player.position.x <= b05.outerBox.maxX + 1 &&
        player.position.z >= b05.outerBox.minZ - 1 &&
        player.position.z <= b05.outerBox.maxZ + 1
      ) {
        prologueDirector.recordTowerClimbed();
      }
    }

    const travSnap = traversalController.getSnapshot();
    const ladderHit = !travSnap.isClimbing
      ? traversalController.findInteractableLadder(player.position)
      : null;
    const doorPrompt = buildingSystem.findNearestInteractableDoor(player.position);
    const nearestNpc = findNearestInteractableNpc();
    const nearestLivingPropCandidate = findNearestInteractableLivingProp();
    const preferLivingPropPrompt =
      Boolean(nearestNpc?.isAmbientVillager && nearestLivingPropCandidate) &&
      horizontalDistanceSquared(player.position, nearestLivingPropCandidate.position) + 0.35 <
        horizontalDistanceSquared(player.position, nearestNpc.position);
    // SP-12：林烈石碑致意并解锁东门后自动收敛提示，不再永久驻留「开启东村口大门」
    const nearMemorial =
      activeMemorialPoint &&
      !worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED &&
      horizontalDistanceSquared(player.position, activeMemorialPoint.position) <=
        activeMemorialPoint.interactRadiusMeters * activeMemorialPoint.interactRadiusMeters &&
      buildingSystem.hasLineOfSightBetweenPoints(player.position, activeMemorialPoint.position);
    const eastGate = buildingSystem.getEastExitGate();
    const nearLockedEastGate =
      eastGate &&
      !buildingSystem.isEastExitGateUnlocked() &&
      horizontalDistanceSquared(player.position, eastGate.interactPoint) <= 3.6 * 3.6;

    const basementLadderPrompt = basementRatBossSystem.findNearestLadderPrompt(
      player.position,
      soulsMvpDirector.isBasementHatchUnlocked()
    );
    const mvpInteractPrompt = soulsMvpDirector.isSoulsMvpMode
      ? soulsMvpDirector.findNearestInteractable(player.position)
      : null;

    if (basementLadderPrompt) {
      activeInteractionPrompt = {
        kind: basementLadderPrompt.kind,
        id: basementLadderPrompt.id,
        promptText: basementLadderPrompt.promptText,
        disabled: Boolean(basementLadderPrompt.disabled),
        rarityColorHex: basementLadderPrompt.rarityColorHex,
        progress: 0,
      };
    } else if (mvpInteractPrompt) {
      activeInteractionPrompt = {
        kind: mvpInteractPrompt.kind,
        id: mvpInteractPrompt.id,
        promptText: mvpInteractPrompt.promptText,
        disabled: Boolean(mvpInteractPrompt.disabled),
        rarityColorHex: mvpInteractPrompt.rarityColorHex,
        progress: 0,
      };
    } else if (travSnap.isClimbing) {
      activeInteractionPrompt = {
        kind: 'ladder_climbing',
        id: travSnap.activeLadderId || 'ladder',
        promptText: `[W/S] 攀爬铁梯 (${Math.round(travSnap.climbProgress * 100)}%) · [Shift] 速降`,
        disabled: false,
        rarityColorHex: '#38BDF8',
        progress: travSnap.climbProgress,
      };
    } else if (ladderHit) {
      activeInteractionPrompt = {
        kind: 'ladder',
        id: ladderHit.ladder.id,
        promptText: `[E] 攀爬 ${ladderHit.ladder.displayName || '锈蚀铁梯'}`,
        disabled: false,
        rarityColorHex: '#38BDF8',
        progress: 0,
      };
    } else if (doorPrompt) {
      activeInteractionPrompt = {
        kind: 'door',
        id: doorPrompt.door.openingId,
        promptText: doorPrompt.promptText,
        disabled: Boolean(doorPrompt.disabled),
        rarityColorHex: '#D8A24A',
        progress: doorPrompt.door.openRatio || 0,
      };
    } else if (nearestNpc && !preferLivingPropPrompt) {
      activeInteractionPrompt = {
        kind: 'npc',
        id: nearestNpc.npcId,
        promptText: `[E] 对话 ${getEffectiveNpcDisplayName(nearestNpc)}（${getEffectiveNpcRoleTag(nearestNpc)}）`,
        disabled: false,
        rarityColorHex: '#67B26F',
        progress: 0,
      };
    } else if (nearMemorial) {
      activeInteractionPrompt = {
        kind: 'memorial',
        id: activeMemorialPoint.id,
        promptText: worldSave.flags.FLAG_ZHANGYUAN_ARRIVED
          ? '[E] 向林烈石碑沉默致意并开启东村口大门'
          : '[E] 瞻仰林烈石碑（村后 17 座石坟）',
        disabled: false,
        rarityColorHex: '#D8A24A',
        progress: 0,
      };
    } else if (nearLockedEastGate) {
      activeInteractionPrompt = {
        kind: 'east_gate_locked',
        id: eastGate.id,
        promptText: '东村口钢筋栅栏已锁闭（请登 B05 哨塔望远镜远眺发现旅行者后辞坟启程）',
        disabled: true,
        rarityColorHex: '#C74136',
        progress: 0,
      };
    } else {
      const container = findNearestInteractableContainer();
      const nearestLivingProp = findNearestInteractableLivingProp();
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
      } else if (nearestLivingProp) {
        activeInteractionPrompt = {
          kind: 'living_prop',
          id: nearestLivingProp.propId,
          promptText: nearestLivingProp.interactPrompt || `[E] 检查 ${nearestLivingProp.displayName}`,
          disabled: false,
          rarityColorHex: '#D8A24A',
          progress: 0,
        };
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
    simulationTick += 1;
    if (lastDamagedEnemyTimerSeconds > 0) {
      lastDamagedEnemyTimerSeconds = Math.max(0, lastDamagedEnemyTimerSeconds - safeDelta);
      if (lastDamagedEnemyTimerSeconds <= 0) {
        lastDamagedEnemySpawnId = null;
      }
    }
    updatePlayer(safeDelta, input);
    worldStreaming.updateTrackedRenderPosition(player.position);
    buildingSystem.update(safeDelta, player.position);
    opticsSpotter.update(safeDelta, {
      observerPos: {
        x: player.position.x,
        y: (player.position.y || 0) + 1.55,
        z: player.position.z,
      },
      observerForwardDir: input.opticsForwardDir || {
        x: Math.sin(player.facingYawRadians),
        y: 0,
        z: Math.cos(player.facingYawRadians),
      },
      spotTriggered: false,
    });
    updateVillageContainers(safeDelta);
    // 推进配置化剧情运行器（边走边演，不锁死玩家操作），同步计算真实步速并执行护送防叠模软分离
    const prevNpcPosById = new Map();
    for (const npc of activeVillageNpcs.values()) {
      prevNpcPosById.set(npc.npcId, { x: npc.position.x, z: npc.position.z });
      npc.moveSpeed = 0;
      npc.isStoryMoving = false;
    }
    storyRunner.step(safeDelta);
    for (const npc of activeVillageNpcs.values()) {
      const prev = prevNpcPosById.get(npc.npcId);
      if (prev && safeDelta > 1e-4) {
        const movedDist = Math.hypot(npc.position.x - prev.x, npc.position.z - prev.z);
        if (movedDist > 1e-4) {
          npc.moveSpeed = movedDist / safeDelta;
          npc.isStoryMoving = npc.moveSpeed > 0.08;
        }
      }
    }
    separateVillageNpcsSmoothly();
    updatePatrollingVillageNpcs(safeDelta);
    syncClinicNpcLabelsIfNeeded();
    const stealthVis = input.stealthVisibilityMultiplier ?? 1.0;
    updateEnemies(safeDelta, stealthVis);
    soulsMvpDirector.step(safeDelta);
    basementRatBossSystem.step(
      safeDelta,
      player,
      ({ damage, sourceName, moveId }) => {
        if (!isPlayerAlive() || player.actionState === PLAYER_ACTION_STATES.ROLL || player.postHitInvulnerabilitySeconds > 0) {
          return;
        }
        const guardability = classifyBossMoveGuardability(moveId);
        const canAutoGuard = Boolean(input.autoGuardActive) && !guardability.unblockable;
        const canManualGuard = Boolean(input.guardHeld) && !guardability.unblockable;
        let guardScale = 1.0;
        let guardBreak = false;
        if (canAutoGuard || canManualGuard) {
          const staminaCost = Math.max(12, Math.round(damage * 0.85));
          player.energy = Math.max(0, player.energy - staminaCost);
          player.energyRegenDelaySeconds = 0.75;
          if (player.energy <= 0) {
            guardBreak = true;
            guardScale = 1.0;
            player.actionState = PLAYER_ACTION_STATES.STAGGER;
            player.actionElapsedSeconds = 0;
            player.actionDurationSeconds = 0.52;
          } else {
            guardScale = canAutoGuard ? 0.25 : 0.45;
            emit('playerGuardClang', { position: { ...player.position }, moveId, sourceName, auto: canAutoGuard });
          }
          if (canAutoGuard) {
            input.onAutoGuardBlocked?.({
              staminaAfter: player.energy,
              guardBreak,
              moveId,
              sourceName,
            });
          }
        }
        const finalDamage = Math.max(1, Math.round((damage - soulsMvpDirector.getBonusDefense()) * guardScale));
        player.health = Math.max(0, player.health - finalDamage);
        player.postHitInvulnerabilitySeconds = 0.45;
        emit('playerDamaged', {
          damageAmount: finalDamage,
          remainingHealth: player.health,
          sourceName,
          moveId,
          autoGuarded: canAutoGuard && !guardBreak,
          guardBreak,
          unblockable: guardability.unblockable,
          position: { ...player.position },
        });
        if (player.health <= 0) {
          openDeathDecisionModal();
        }
      },
      {
        visibilityMultiplier: stealthVis,
        onBossPillarCrash: (payload) => emit('bossPillarCrashed', payload),
        onBossRoar: (payload) => emit('bossRoar', payload),
      }
    );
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

  function getTargetEnemyHudStatus() {
    const targetId = player.lockedEnemySpawnId || lastDamagedEnemySpawnId;
    if (!targetId) return null;
    const enemy = activeEnemies.get(targetId);
    if (!enemy || enemy.state === ENEMY_COMBAT_STATES.DEAD || enemy.isBoss) {
      return null;
    }
    const distanceMeters = Math.hypot(
      enemy.position.x - player.position.x,
      enemy.position.z - player.position.z
    );
    if (distanceMeters > 26 && player.lockedEnemySpawnId !== targetId) {
      return null;
    }
    return {
      spawnId: enemy.spawnId,
      displayName: enemy.displayName,
      health: enemy.health,
      maxHealth: enemy.maxHealth,
      hasFrontArmorShield: Boolean(enemy.hasFrontArmorShield),
      isLocked: player.lockedEnemySpawnId === enemy.spawnId,
      state: enemy.state,
    };
  }

  function getActiveObjectiveWaypoint() {
    if (soulsMvpDirector.isSoulsMvpMode) {
      const mvpObj = soulsMvpDirector.getCurrentObjective();
      if (mvpObj?.logicalPosition) {
        const playerLogical = worldStreaming.renderToLogicalPosition(player.position);
        const dx = mvpObj.logicalPosition.x - playerLogical.x;
        const dz = mvpObj.logicalPosition.z - playerLogical.z;
        return {
          stageId: mvpObj.stageId,
          label: mvpObj.label,
          title: mvpObj.title,
          logicalPosition: mvpObj.logicalPosition,
          distanceMeters: Number(Math.hypot(dx, dz).toFixed(1)),
          bearingRadians: Math.atan2(dx, dz),
        };
      }
    }
    const wp = prologueDirector.getActiveObjectiveWaypoint();
    if (!wp || !wp.logicalPosition) return null;
    const playerLogical = worldStreaming.renderToLogicalPosition(player.position);
    const dx = wp.logicalPosition.x - playerLogical.x;
    const dz = wp.logicalPosition.z - playerLogical.z;
    const distanceMeters = Math.hypot(dx, dz);
    const bearingRadians = Math.atan2(dx, dz);
    return {
      ...wp,
      distanceMeters: Number(distanceMeters.toFixed(1)),
      bearingRadians,
    };
  }

  function getActiveBossStatus() {
    const ratBoss = basementRatBossSystem.getBossRef();
    if (ratBoss && ratBoss.isEncounterActive && ratBoss.moveState !== BOSS_MOVE_IDS.DEAD) {
      return {
        id: ratBoss.id,
        displayName: ratBoss.phase === 2 ? `${ratBoss.displayName} · 狂暴二阶段` : ratBoss.displayName,
        health: ratBoss.health,
        maxHealth: ratBoss.maxHealth,
        poise: Math.round(ratBoss.poise),
        maxPoise: ratBoss.maxPoise,
        phase: ratBoss.phase,
        moveState: ratBoss.moveState,
        activeLockPoint: basementRatBossSystem.getActiveBossLockPoint(),
      };
    }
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

  /**
   * 产出与 FTEngine v0.0.1.7 SoulsCharacterController 严格同契约的标准化 animationIntent，
   * 统一驱动渲染层播放 Idle / Walk / Run / Roll / Climb / Fall / Land / Attack / HitReact / Death。
   */
  function getPlayerAnimationIntent() {
    const horizontalSpeed = Math.hypot(player.velocity.x, player.velocity.z);
    if (player.actionState === PLAYER_ACTION_STATES.CLIMB) {
      return {
        state: player.isFastSlidingLadder ? 'ladder_slide' : SOULS_CHARACTER_STATES.LADDER_CLIMB,
        locomotionState: 'idle',
        normalizedTime: Number(player.climbAnimPhase.toFixed(4)),
        playbackRate: Number(player.climbPlaybackRate.toFixed(4)),
        blendSeconds: 0.12,
        loop: true,
        moveSpeed: Number(Math.abs(player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.JUMP) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 0.5;
      return {
        state: 'jump',
        locomotionState: 'jump',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(Math.hypot(horizontalSpeed, player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.FALL) {
      return {
        state: SOULS_CHARACTER_STATES.FALL,
        locomotionState: 'fall',
        normalizedTime: Number(((player.actionElapsedSeconds * 1.4) % 1).toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.1,
        loop: true,
        moveSpeed: Number(Math.abs(player.velocity.y).toFixed(4)),
        landingSeverity: null,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.LAND) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 1;
      return {
        state: SOULS_CHARACTER_STATES.LAND,
        locomotionState: 'idle',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(horizontalSpeed.toFixed(4)),
        landingSeverity: player.landingSeverity,
      };
    }
    if (player.actionState === PLAYER_ACTION_STATES.ROLL) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 1;
      return {
        state: SOULS_CHARACTER_STATES.ROLL,
        locomotionState: 'roll',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(horizontalSpeed.toFixed(4)),
        landingSeverity: null,
      };
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY
    ) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 1;
      return {
        state: SOULS_CHARACTER_STATES.ATTACK,
        locomotionState: 'combatIdle',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: Number(horizontalSpeed.toFixed(4)),
        landingSeverity: null,
      };
    }
    if (
      player.actionState === PLAYER_ACTION_STATES.STAGGER ||
      player.actionState === PLAYER_ACTION_STATES.DEAD
    ) {
      const normT =
        player.actionDurationSeconds > 1e-4
          ? Math.min(1, Math.max(0, player.actionElapsedSeconds / player.actionDurationSeconds))
          : 1;
      return {
        state:
          player.actionState === PLAYER_ACTION_STATES.DEAD
            ? SOULS_CHARACTER_STATES.DEAD
            : SOULS_CHARACTER_STATES.STAGGER,
        locomotionState: 'idle',
        normalizedTime: Number(normT.toFixed(4)),
        playbackRate: 1.0,
        blendSeconds: 0.08,
        loop: false,
        moveSpeed: 0,
        landingSeverity: null,
      };
    }
    if (horizontalSpeed > 4.5) {
      return {
        state: SOULS_CHARACTER_STATES.RUN,
        locomotionState: 'run',
        normalizedTime: 0,
        playbackRate: 1.0,
        blendSeconds: 0.16,
        loop: true,
        moveSpeed: Number(horizontalSpeed.toFixed(4)),
        landingSeverity: null,
      };
    }
    if (horizontalSpeed > 0.25) {
      return {
        state: SOULS_CHARACTER_STATES.WALK,
        locomotionState: 'walk',
        normalizedTime: 0,
        playbackRate: 1.0,
        blendSeconds: 0.16,
        loop: true,
        moveSpeed: Number(horizontalSpeed.toFixed(4)),
        landingSeverity: null,
      };
    }
    return {
      state: SOULS_CHARACTER_STATES.IDLE,
      locomotionState: 'idle',
      normalizedTime: 0,
      playbackRate: 1.0,
      blendSeconds: 0.18,
      loop: true,
      moveSpeed: 0,
      landingSeverity: null,
    };
  }

  function getAiDiagnostics() {
    const perceptionDiag = aiPerception.getDiagnostics();
    const tokenDiag = combatTokenCoordinator.getDiagnostics();
    const rvoDiag = localAvoidanceRvo.getDiagnostics();
    return {
      activeAgents: perceptionDiag.agentCount,
      activeTokens: tokenDiag.activeTokenHolders,
      maxTokens: tokenDiag.maxTokens,
      activeMeleeHolders: tokenDiag.activeMeleeHolders,
      activeRangedHolders: tokenDiag.activeRangedHolders,
      postHitCooldownRemaining: tokenDiag.postHitCooldownRemaining,
      safeZoneBlockedCount: perceptionDiag.safeZoneBlockedCount,
      stuckRecoveries: rvoDiag.stuckRecoveries,
      wallClipCount: rvoDiag.wallClipCount,
      yieldEventsCount: rvoDiag.yieldEventsCount,
      alertCount: perceptionDiag.alertCount,
      suspiciousCount: perceptionDiag.suspiciousCount,
      searchingCount: perceptionDiag.searchingCount,
    };
  }

  function scanNearbyTargets(radiusMeters = 32) {
    const rSq = Math.max(1, Number(radiusMeters) || 32) ** 2;
    const crates = [];
    const enemies = [];
    for (const c of activeVillageContainers.values()) {
      if (c.claimed || c.isOpened) continue;
      if (horizontalDistanceSquared(player.position, c.position) <= rSq) {
        crates.push({ id: c.nodeId, displayName: c.displayName || c.nodeId });
      }
    }
    for (const node of activeScavengeNodes.values()) {
      if (node.claimed) continue;
      if (horizontalDistanceSquared(player.position, node.position) <= rSq) {
        crates.push({ id: node.nodeId, displayName: node.displayName || node.nodeId });
      }
    }
    for (const enemy of activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
      if (horizontalDistanceSquared(player.position, enemy.position) <= rSq) {
        enemies.push({ spawnId: enemy.spawnId, name: enemy.displayName || enemy.spawnId });
      }
    }
    return { radiusMeters, crates, enemies };
  }

  function restoreFromSavePayload(payload) {
    if (!payload || typeof payload !== 'object') return false;
    if (payload.logicalPosition) {
      teleportPlayerToLogicalPosition({
        x: Number(payload.logicalPosition.x) || 50,
        y: Number(payload.logicalPosition.y) || 0,
        z: Number(payload.logicalPosition.z) || 50,
      });
    }
    if (Number.isFinite(Number(payload.playerHealth))) {
      player.health = Math.max(1, Math.min(player.maxHealth, Number(payload.playerHealth)));
    }
    if (Number.isFinite(Number(payload.playerEnergy))) {
      player.energy = Math.max(0, Math.min(player.maxEnergy, Number(payload.playerEnergy)));
    }
    if (Number.isFinite(Number(payload.alloyBalance))) {
      player.highEntropyAlloyBalance = Math.max(0, Math.round(Number(payload.alloyBalance)));
    }
    if (typeof payload.weaponBladeHoned === 'boolean') {
      heroProfile.weaponBladeHoned = payload.weaponBladeHoned;
    }
    if (Number.isFinite(Number(payload.weaponEnhancementLevel))) {
      heroProfile.weaponEnhancementLevel = Number(payload.weaponEnhancementLevel);
    }
    if (payload.worldFlags && typeof payload.worldFlags === 'object') {
      Object.assign(worldSave.flags, payload.worldFlags);
      syncClinicNpcLabelsIfNeeded();
    }
    if (Array.isArray(payload.openedContainerIds)) {
      worldSave.openedContainerIds = [...payload.openedContainerIds];
    }
    if (Array.isArray(payload.unlockedDoorIds)) {
      worldSave.unlockedDoorIds = [...payload.unlockedDoorIds];
    }
    if (Array.isArray(payload.spottedTargetIds)) {
      worldSave.spottedTargetIds = [...payload.spottedTargetIds];
    }
    return true;
  }

  return {
    player,
    worldSave,
    heroProfile,
    entitiesById,
    scanNearbyTargets,
    restoreFromSavePayload,
    getControlledEntityId: () => controlledEntityId,
    entityControlRouter,
    manualInputSource,
    traversalController,
    opticsSpotter,
    prologueDirector,
    storyRunner,
    aiPerception,
    combatTokenCoordinator,
    localAvoidanceRvo,
    setAiDebugEnabled,
    isAiDebugEnabled: () => aiDebugSnapshotBuffer.debugEnabled,
    getAiDebugSnapshot: () => aiDebugSnapshotBuffer.getReadOnlyView(),
    getAiDiagnostics,
    registerStoryScripts,
    applySceneAnchors,
    applySceneConfigObjects: (sceneObjects) => buildingSystem.applyScenePerimeterObjects(sceneObjects),
    getOverheadMarkerDescriptors,
    getStoryRunnerSnapshot: () => storyRunner.getSnapshot(),
    worldStreaming,
    buildingSystem,
    lootManager,
    activeEnemies,
    activeScavengeNodes,
    activeVillageContainers,
    activeVillageNpcs,
    activeLivingProps,
    visitedLivingPropIds,
    activeExplosiveBarrels,
    getActiveMemorialPoint: () => activeMemorialPoint,
    activeShelters,
    on,
    step,
    triggerPlayerAttack,
    triggerPlayerRoll,
    toggleMechPilotMode,
    setMechPilotMode,
    enterMechTestingArena,
    isMechPilotAllowed,
    toggleTargetLockOn,
    toggleOpticsMode,
    cycleOpticsZoom,
    trySpotOpticsAtForward,
    spotOpticsTargetById,
    interactWithNpc,
    interactWithLivingProp,
    interactWithMemorial,
    detonateExplosiveBarrel,
    tryInteractNearest,
    tryInteractDoor,
    tryOpenVillageContainer,
    tryScavengeNearestNode,
    tryApplyEnemyDamageToPlayer,
    applyDamageToEnemy,
    trySelectDeathOption,
    teleportPlayerToLogicalPosition,
    getActiveBossStatus,
    getTargetEnemyHudStatus,
    getActiveObjectiveWaypoint,
    getActiveInteractionPrompt: () => activeInteractionPrompt,
    getAtmosphereSnapshot: () => buildingSystem.getAtmosphereSnapshot(),
    getPrologueSnapshot: () => prologueDirector.getSnapshot(),
    getOpticsSnapshot: () => opticsSpotter.getSnapshot(),
    getTraversalSnapshot: () => traversalController.getSnapshot(),
    getPlayerAnimationIntent,
    getInventorySnapshot: () => lootManager.getInventoryList(),
    getExplorationProgress,
    getNearestScavengePromptNode: () => nearestScavengePromptNode,
    getDeathDecisionState: () => deathDecisionState,
    getCurrentRegionTitle: () => currentRegionTitle,
    getLoadedChunkHandles: () => Array.from(chunkEntitiesByKey.values()),
    getPlayerLogicalPosition: () => worldStreaming.renderToLogicalPosition(player.position),
    soulsMvpDirector,
    basementRatBossSystem,
    getSoulsMvpSnapshot: () => soulsMvpDirector.getSnapshot(),
    getBasementBossSnapshot: () => basementRatBossSystem.getSnapshot(),
    enterB01Basement: () => {
      const res = basementRatBossSystem.enterBasement(player.position, player);
      emit('basementEntered', { position: { ...player.position }, facingYawRadians: player.facingYawRadians });
      return res;
    },
    exitB01Basement: (useReturnShaft = true) => basementRatBossSystem.exitBasement(player.position, useReturnShaft),
    useSalineFlask: () => soulsMvpDirector.tryUseSalineFlask(player),
    switchHumanWeaponSlot: (slotIndex) => soulsMvpDirector.switchWeaponSlot(slotIndex),
    cycleHumanWeapon: (direction = 1) => soulsMvpDirector.cycleHumanWeapon(direction),
    cycleActiveConsumable: (direction = 1) => soulsMvpDirector.cycleActiveConsumable(direction),
    cycleBossLockPoint: () => basementRatBossSystem.cycleBossLockPoint(),
  };
}

function horizontalDistanceSquared(firstPosition, secondPosition) {
  const deltaX = firstPosition.x - secondPosition.x;
  const deltaZ = firstPosition.z - secondPosition.z;
  return deltaX * deltaX + deltaZ * deltaZ;
}
