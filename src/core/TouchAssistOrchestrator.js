// TouchAssistOrchestrator.js — 《废土中的正义》v0.3.2.0 触屏情境仲裁 + Boss 5招自动防御白名单 + 自动跳跃/草丛潜行编排器（<= 280L，零每帧 GC）。
// 职责：
//   1. 直连 FTEngine v0.5.7.0 TouchContextIntentResolver：每帧喂入钢骨村与 B01 地下室只读快照，输出 4 级 smartContextAction 与 contextHint；
//   2. 严格落实地下室巨鼠 Boss 5 招可防/不可防公平白名单（双爪/正面尾扫可自动格挡且扣精力/破防/手动防反；红眼突刺/跳砸/P2 三连冲不可防必须翻滚或柱诱）；
//   3. 直连 FTEngine v0.5.7.0 EnvironmentMobilityAssist：全平台可开关边缘自动跳跃、滞空下落重击与草丛潜行（隐匿降侦测半径，攻击/翻滚/冲刺/发现 0ms 退出）。

import { createTouchContextIntentResolver } from '@ft/engine/world/TouchContextIntentResolver.js';
import { createEnvironmentMobilityAssist } from '@ft/engine/world/EnvironmentMobilityAssist.js';
import { BOSS_MOVE_IDS } from '../sim/BasementRatBossSystem.js';

/** 地下室变异巨鼠 Boss 5 招自动防御白名单：可被静止自动防御格挡（扣精力、0 精力破防、手动防反）。 */
export const BOSS_BLOCKABLE_MOVE_IDS = Object.freeze([
  BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE,
  BOSS_MOVE_IDS.TAIL_SWEEP_270,
]);

/** 地下室变异巨鼠 Boss 不可自动防御大招白名单：必须翻滚/跳跃/引撞水泥柱，严禁自动防御逃课。 */
export const BOSS_UNBLOCKABLE_MOVE_IDS = Object.freeze([
  BOSS_MOVE_IDS.RED_EYE_LUNGE,
  BOSS_MOVE_IDS.LEAP_GROUND_SLAM,
  BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE,
]);

/** 钢骨村及村外废土草丛潜行区域（进入且未被发觉时自动俯身隐匿，降低敌人侦测半径至 0.30×）。 */
export const STEELBONE_STEALTH_GRASS_ZONES = Object.freeze([
  Object.freeze({ id: 'grass_b05_verge', x: 76.5, z: 33.5, radius: 4.2 }),
  Object.freeze({ id: 'grass_b04_courtyard', x: 38.5, z: 31.0, radius: 4.5 }),
  Object.freeze({ id: 'grass_b02_west_brush', x: 24.5, z: 44.0, radius: 4.4 }),
  Object.freeze({ id: 'grass_b03_north_weeds', x: 71.5, z: 47.5, radius: 4.2 }),
  Object.freeze({ id: 'grass_highway_ruin_brush', x: 118.0, z: 31.0, radius: 6.0 }),
]);

/** 钢骨村低矮跳台/障碍边缘（开启 autoJumpOnLedge 后前进贴近自动起跳，绝不赠送翻滚无敌帧或免疫摔伤）。 */
export const STEELBONE_AUTO_JUMP_LEDGES = Object.freeze([
  Object.freeze({ id: 'ledge_b02_workbench_step', x: 21.8, z: 54.5, radius: 1.65, heightMeters: 0.72 }),
  Object.freeze({ id: 'ledge_b05_crate_step', x: 77.0, z: 26.2, radius: 1.45, heightMeters: 0.58 }),
  Object.freeze({ id: 'ledge_b04_barricade_step', x: 35.8, z: 25.0, radius: 1.45, heightMeters: 0.55 }),
  Object.freeze({ id: 'ledge_basement_debris_sw', x: 46.8, z: 68.8, radius: 1.35, heightMeters: 0.52, inBasement: true }),
]);

const BOSS_BLOCKABLE_SET = new Set(BOSS_BLOCKABLE_MOVE_IDS);
const BOSS_UNBLOCKABLE_SET = new Set(BOSS_UNBLOCKABLE_MOVE_IDS);

/**
 * 判断 Boss/变异鼠招式是否允许自动防御格挡。
 * @param {string} moveId
 * @returns {{ blockable: boolean, unblockable: boolean }}
 */
export function classifyBossMoveGuardability(moveId) {
  if (BOSS_UNBLOCKABLE_SET.has(moveId)) {
    return { blockable: false, unblockable: true };
  }
  if (BOSS_BLOCKABLE_SET.has(moveId)) {
    return { blockable: true, unblockable: false };
  }
  return { blockable: true, unblockable: false };
}

export function createTouchAssistOrchestrator(options = {}) {
  const contextResolver = createTouchContextIntentResolver(options.contextResolverOptions || {});
  const mobilityAssist = createEnvironmentMobilityAssist(options.mobilityOptions || {});

  // 零每帧 GC 预分配草稿池
  const actorScratch = {
    x: 0, z: 0, facingYawRad: 0, stamina: 100, isIdle: true,
    attackActive: false, dodgeActive: false, jumpActive: false, itemActive: false, staggered: false,
    hasMeleeWeapon: true, hasRangedWeapon: false, mechCannonsReady: false,
    dualWielding: false, rightHandInRecovery: false,
  };
  const threatScratch = { active: false, unblockable: false, x: 0, z: 0, moveId: '', sourceId: '' };
  const lockedScratch = { id: '', x: 0, z: 0, alive: false, executable: false, backstabReady: false };
  const interactScratch = { id: '', x: 0, z: 0, label: '' };
  const enemySlotPool = Array.from({ length: 16 }, () => ({
    id: '', x: 0, z: 0, alive: false, executable: false, backstabReady: false,
  }));
  const enemyViewList = [];
  const holdFireTargetScratch = { id: '', x: 0, z: 0, alive: false };

  const resolverCtx = {
    inputSnapshot: null,
    assist: null,
    actor: actorScratch,
    lockedTarget: null,
    enemies: enemyViewList,
    nearestInteractable: null,
    incomingThreat: threatScratch,
    holdTargetFire: false,
    holdFireTarget: null,
  };

  const mobilityCtx = {
    inputSnapshot: null,
    assist: null,
    moveForwardMag: 0,
    isAirborne: false,
    isRolling: false,
    isReversing: false,
    atJumpableLedge: false,
    lowObstacleHeight: 0,
    enemyInDownwardCone: false,
    inGrassVolume: false,
    isDetectedByEnemy: false,
    isAttacking: false,
    isSprinting: false,
  };

  let lastResolverOut = contextResolver.out;
  let lastMobilityOut = mobilityAssist.out;

  function fillEnemyPoolAndThreat(simulation, playerPos) {
    enemyViewList.length = 0;
    threatScratch.active = false;
    threatScratch.unblockable = false;
    threatScratch.x = 0;
    threatScratch.z = 0;
    threatScratch.moveId = '';
    threatScratch.sourceId = '';

    let slotIdx = 0;
    let bestThreatDistSq = Infinity;
    let anyEnemyDetectedPlayer = false;
    let enemyInDownwardCone = false;

    const pushEnemy = (id, x, z, executable, backstabReady) => {
      if (slotIdx < enemySlotPool.length) {
        const s = enemySlotPool[slotIdx++];
        s.id = id; s.x = x; s.z = z; s.alive = true; s.executable = executable; s.backstabReady = backstabReady;
        enemyViewList.push(s);
      }
      const d = Math.hypot(x - playerPos.x, z - playerPos.z);
      if (d <= 2.9) enemyInDownwardCone = true;
    };

    const considerThreat = (sourceId, moveId, x, z, unblockable, maxDist) => {
      const dx = x - playerPos.x;
      const dz = z - playerPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= maxDist * maxDist && dSq < bestThreatDistSq) {
        bestThreatDistSq = dSq;
        threatScratch.active = true;
        threatScratch.unblockable = Boolean(unblockable);
        threatScratch.x = x;
        threatScratch.z = z;
        threatScratch.moveId = moveId || '';
        threatScratch.sourceId = sourceId || '';
      }
    };

    const bossSnap = simulation?.getBasementBossSnapshot?.() || null;
    const inBasement = Boolean(bossSnap?.playerInBasement || (playerPos.y || 0) <= -3.0);

    if (inBasement && bossSnap?.boss && bossSnap.boss.health > 0 && bossSnap.boss.moveState !== BOSS_MOVE_IDS.DEAD) {
      const b = bossSnap.boss;
      const executable = b.moveState === BOSS_MOVE_IDS.POISE_STAGGERED || b.moveState === BOSS_MOVE_IDS.PILLAR_STUNNED;
      pushEnemy(b.id, b.position.x, b.position.z, executable, false);
      if (b.isEncounterActive) anyEnemyDetectedPlayer = true;

      if (
        b.moveState === BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE ||
        b.moveState === BOSS_MOVE_IDS.TAIL_SWEEP_270 ||
        b.moveState === BOSS_MOVE_IDS.RED_EYE_LUNGE ||
        b.moveState === BOSS_MOVE_IDS.LEAP_GROUND_SLAM ||
        b.moveState === BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE
      ) {
        const cls = classifyBossMoveGuardability(b.moveState);
        considerThreat(b.id, b.moveState, b.position.x, b.position.z, cls.unblockable, 9.5);
      }
    } else if (bossSnap?.ambushRats) {
      for (let i = 0; i < bossSnap.ambushRats.length; i += 1) {
        const rat = bossSnap.ambushRats[i];
        if (!rat || rat.health <= 0 || rat.state === 'dead') continue;
        const backstabReady = rat.id === 'ambush_rat_b03' && rat.state === 'patrol' && playerPos.z > rat.position.z + 0.5;
        pushEnemy(rat.id, rat.position.x, rat.position.z, false, backstabReady);
        if (rat.state === 'chase' || rat.state === 'attack') anyEnemyDetectedPlayer = true;
        if (rat.state === 'attack') {
          considerThreat(rat.id, 'rat_bite', rat.position.x, rat.position.z, false, 3.8);
        }
      }
    }

    if (!inBasement && simulation?.activeEnemies) {
      for (const enemy of simulation.activeEnemies.values()) {
        if (!enemy || enemy.health <= 0 || enemy.state === 'Dead') continue;
        pushEnemy(enemy.spawnId || enemy.id || 'enemy', enemy.position.x, enemy.position.z, false, false);
        if (enemy.state === 'Chase' || enemy.state === 'AttackWindup' || enemy.state === 'AttackRecover') {
          anyEnemyDetectedPlayer = true;
        }
        if (enemy.state === 'AttackWindup') {
          considerThreat(enemy.spawnId, 'enemy_windup', enemy.position.x, enemy.position.z, Boolean(enemy.isBoss), 5.2);
        }
      }
    }

    return { inBasement, anyEnemyDetectedPlayer, enemyInDownwardCone };
  }

  function sampleEnvironmentZones(playerPos, inBasement) {
    let inGrassVolume = false;
    if (!inBasement) {
      for (let i = 0; i < STEELBONE_STEALTH_GRASS_ZONES.length; i += 1) {
        const g = STEELBONE_STEALTH_GRASS_ZONES[i];
        if (Math.hypot(playerPos.x - g.x, playerPos.z - g.z) <= g.radius) {
          inGrassVolume = true;
          break;
        }
      }
    }

    let atJumpableLedge = false;
    let lowObstacleHeight = 0;
    for (let i = 0; i < STEELBONE_AUTO_JUMP_LEDGES.length; i += 1) {
      const l = STEELBONE_AUTO_JUMP_LEDGES[i];
      if (Boolean(l.inBasement) !== inBasement) continue;
      if (Math.hypot(playerPos.x - l.x, playerPos.z - l.z) <= l.radius) {
        atJumpableLedge = true;
        lowObstacleHeight = l.heightMeters;
        break;
      }
    }
    return { inGrassVolume, atJumpableLedge, lowObstacleHeight };
  }

  function evaluateFrame({
    inputSnapshot,
    simulation,
    combatOut = null,
    holdTargetFire = false,
    dtSeconds = 1 / 60,
  } = {}) {
    const player = simulation?.player;
    const playerPos = player?.position || { x: 0, y: 0, z: 0 };
    const actionState = player?.actionState || 'idle';
    const moveMag = Math.hypot(inputSnapshot?.move?.x || 0, inputSnapshot?.move?.y || 0);
    const isAirborne =
      actionState === 'jump' ||
      actionState === 'fall' ||
      (!player?.isGrounded && Math.abs(player?.velocity?.y || 0) > 0.12);

    const { inBasement, anyEnemyDetectedPlayer, enemyInDownwardCone } = fillEnemyPoolAndThreat(simulation, playerPos);
    const { inGrassVolume, atJumpableLedge, lowObstacleHeight } = sampleEnvironmentZones(playerPos, inBasement);

    // 1. 填充零 GC Actor 状态
    actorScratch.x = playerPos.x;
    actorScratch.z = playerPos.z;
    actorScratch.facingYawRad = player?.facingYawRadians || 0;
    actorScratch.stamina = Number(player?.energy ?? 0);
    actorScratch.isIdle = actionState === 'idle' && moveMag <= 0.15 && !isAirborne;
    actorScratch.attackActive = actionState === 'attack_light' || actionState === 'attack_heavy';
    actorScratch.dodgeActive = actionState === 'roll';
    actorScratch.jumpActive = actionState === 'jump' || actionState === 'fall';
    actorScratch.itemActive = false;
    actorScratch.staggered = actionState === 'stagger' || actionState === 'dead';
    actorScratch.hasMeleeWeapon = true;
    actorScratch.hasRangedWeapon = Boolean(player?.isPilotingMech);
    actorScratch.mechCannonsReady = Boolean(player?.isPilotingMech);
    const mvpSnap = simulation?.getSoulsMvpSnapshot?.() || null;
    actorScratch.dualWielding = !mvpSnap?.isSoulsMvpMode && !player?.isPilotingMech;
    actorScratch.rightHandInRecovery = Boolean(combatOut?.upperState === 'attack_recover');

    // 2. 锁定目标与最近交互物
    resolverCtx.lockedTarget = null;
    if (player?.lockedEnemySpawnId && simulation?.activeEnemies?.has?.(player.lockedEnemySpawnId)) {
      const e = simulation.activeEnemies.get(player.lockedEnemySpawnId);
      if (e && e.health > 0) {
        lockedScratch.id = e.spawnId; lockedScratch.x = e.position.x; lockedScratch.z = e.position.z;
        lockedScratch.alive = true; lockedScratch.executable = false; lockedScratch.backstabReady = false;
        resolverCtx.lockedTarget = lockedScratch;
      }
    } else if (inBasement && enemyViewList.length > 0) {
      const b = enemyViewList[0];
      lockedScratch.id = b.id; lockedScratch.x = b.x; lockedScratch.z = b.z;
      lockedScratch.alive = true; lockedScratch.executable = b.executable; lockedScratch.backstabReady = false;
      resolverCtx.lockedTarget = lockedScratch;
    }

    const prompt = simulation?.getActiveInteractionPrompt?.() || null;
    if (prompt && !prompt.disabled) {
      interactScratch.id = prompt.id || prompt.kind || 'interactable';
      interactScratch.x = prompt.position?.x ?? playerPos.x;
      interactScratch.z = prompt.position?.z ?? playerPos.z;
      interactScratch.label = prompt.promptText || '交互';
      resolverCtx.nearestInteractable = interactScratch;
    } else {
      resolverCtx.nearestInteractable = null;
    }

    resolverCtx.inputSnapshot = inputSnapshot;
    resolverCtx.assist = inputSnapshot?.assist || null;
    resolverCtx.holdTargetFire = Boolean(holdTargetFire);
    if (holdTargetFire && enemyViewList.length > 0) {
      holdFireTargetScratch.id = enemyViewList[0].id;
      holdFireTargetScratch.x = enemyViewList[0].x;
      holdFireTargetScratch.z = enemyViewList[0].z;
      holdFireTargetScratch.alive = true;
      resolverCtx.holdFireTarget = holdFireTargetScratch;
    } else {
      resolverCtx.holdFireTarget = null;
    }

    lastResolverOut = contextResolver.resolve(resolverCtx, dtSeconds);

    // 3. 评估全平台可选自动跳跃 / 下落重击 / 草丛潜行
    mobilityCtx.inputSnapshot = inputSnapshot;
    mobilityCtx.assist = inputSnapshot?.assist || null;
    mobilityCtx.moveForwardMag = moveMag;
    mobilityCtx.isAirborne = isAirborne;
    mobilityCtx.isRolling = actionState === 'roll';
    mobilityCtx.isReversing = (inputSnapshot?.move?.y || 0) < -0.35;
    mobilityCtx.atJumpableLedge = atJumpableLedge;
    mobilityCtx.lowObstacleHeight = lowObstacleHeight;
    mobilityCtx.enemyInDownwardCone = isAirborne && enemyInDownwardCone;
    mobilityCtx.inGrassVolume = inGrassVolume;
    mobilityCtx.isDetectedByEnemy = anyEnemyDetectedPlayer;
    mobilityCtx.isAttacking = actorScratch.attackActive;
    mobilityCtx.isSprinting = Boolean(player?.isSprinting || inputSnapshot?.sprintActive);

    lastMobilityOut = mobilityAssist.evaluate(mobilityCtx, dtSeconds);

    return { resolverOut: lastResolverOut, mobilityOut: lastMobilityOut };
  }

  function notifyAutoGuardBlockImpact(payload) {
    return contextResolver.notifyAutoGuardBlockImpact(payload);
  }

  function resetAll() {
    contextResolver.resetAll();
    mobilityAssist.resetAll();
  }

  function getDiagnostics() {
    return {
      resolver: {
        intent: lastResolverOut.intent,
        triggered: lastResolverOut.triggered,
        autoGuardActive: lastResolverOut.autoGuardActive,
        autoGuardBlockedReason: lastResolverOut.autoGuardBlockedReason,
        guardCounterWindowActive: lastResolverOut.guardCounterWindowActive,
        allowPassThroughInteract: lastResolverOut.allowPassThroughInteract,
        contextHint: { ...lastResolverOut.contextHint },
      },
      mobility: {
        autoJumpTriggered: lastMobilityOut.autoJumpTriggered,
        autoPlungeHeavyAttack: lastMobilityOut.autoPlungeHeavyAttack,
        stealthCrouching: lastMobilityOut.stealthCrouching,
        noiseMultiplier: lastMobilityOut.noiseMultiplier,
        visibilityMultiplier: lastMobilityOut.visibilityMultiplier,
        fallDamageImmune: lastMobilityOut.fallDamageImmune,
        grantsDodgeIFrames: lastMobilityOut.grantsDodgeIFrames,
      },
      incomingThreat: { ...threatScratch },
      bossBlockableMoveIds: BOSS_BLOCKABLE_MOVE_IDS,
      bossUnblockableMoveIds: BOSS_UNBLOCKABLE_MOVE_IDS,
    };
  }

  return {
    contextResolver,
    mobilityAssist,
    evaluateFrame,
    notifyAutoGuardBlockImpact,
    resetAll,
    getDiagnostics,
  };
}
