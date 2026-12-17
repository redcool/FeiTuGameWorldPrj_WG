// BasementRatBossSystem.js — 《废土中的正义》v0.3.1.0 B01 20m×20m×5.8m 宽阔地下室 + 伏击变异鼠 #1/#2 + 真 3D 巨鼠 Boss 5 招搏杀纯逻辑系统（<= 380L）。

export const BASEMENT_ARENA_BOUNDS = Object.freeze({
  minX: 40.0, maxX: 60.0, minZ: 62.0, maxZ: 82.0,
  floorY: -6.0, ceilingY: -0.2, heightMeters: 5.8, widthMeters: 20.0, depthMeters: 20.0,
});

export const BASEMENT_PILLARS = Object.freeze([
  Object.freeze({ id: 'pillar_nw', x: 45.5, z: 76.5, halfSize: 0.55 }),
  Object.freeze({ id: 'pillar_ne', x: 54.5, z: 76.5, halfSize: 0.55 }),
  Object.freeze({ id: 'pillar_sw', x: 45.5, z: 67.5, halfSize: 0.55 }),
  Object.freeze({ id: 'pillar_se', x: 54.5, z: 67.5, halfSize: 0.55 }),
]);

export const BASEMENT_LADDERS = Object.freeze({
  descent: Object.freeze({
    id: 'B01_BASEMENT_DESCENT_LADDER',
    surfacePos: Object.freeze({ x: 50.0, y: 1.6, z: 74.0 }),
    // SP-37：北侧下井铁梯靠墙偏西安置 (46.2, -6.0, 62.15) 彻底避开中轴 x=50 相机弹簧臂，下梯落点前移至 (50, -6, 65.8) 正面直视巨鼠 Boss
    basementPos: Object.freeze({ x: 46.2, y: -6.0, z: 62.15 }),
    landingPos: Object.freeze({ x: 50.0, y: -6.0, z: 65.8 }),
    interactRadius: 2.6,
  }),
  returnShaft: Object.freeze({
    id: 'B01_BASEMENT_RETURN_LADDER',
    surfacePos: Object.freeze({ x: 58.0, y: 1.6, z: 74.0 }),
    basementPos: Object.freeze({ x: 58.0, y: -6.0, z: 80.0 }),
    interactRadius: 2.6,
  }),
});

export const BOSS_MOVE_IDS = Object.freeze({
  IDLE: 'idle', CHASE: 'chase', RED_EYE_LUNGE: 'red_eye_lunge', TAIL_SWEEP_270: 'tail_sweep_270',
  DOUBLE_CLAW_SWIPE: 'double_claw_swipe', LEAP_GROUND_SLAM: 'leap_ground_slam',
  P2_ROAR_TRIPLE_CHARGE: 'p2_roar_triple_charge', PILLAR_STUNNED: 'pillar_stunned',
  POISE_STAGGERED: 'poise_staggered', DEAD: 'dead',
});

export const BOSS_LOCK_POINTS = Object.freeze([
  Object.freeze({ id: 'lock_chest', label: '躯干', offsetY: 0.95, forwardOffset: 0.0, damageMultiplier: 1.0 }),
  Object.freeze({ id: 'lock_head', label: '头部弱点', offsetY: 1.15, forwardOffset: 0.9, damageMultiplier: 1.25 }),
]);

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function resolveCircleVsBox2D(pos, radius, cx, cz, half) {
  const dx = pos.x - clamp(pos.x, cx - half, cx + half);
  const dz = pos.z - clamp(pos.z, cz - half, cz + half);
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) return false;
  const dist = Math.sqrt(distSq);
  if (dist < 1e-4) {
    pos.x = cx + (pos.x >= cx ? half + radius : -(half + radius));
    return true;
  }
  const push = radius - dist;
  pos.x += (dx / dist) * push;
  pos.z += (dz / dist) * push;
  return true;
}

export function createBasementRatBossSystem() {
  const ambushRats = [
    {
      id: 'ambush_rat_b04', displayName: 'B04 伏击变异鼠', buildingId: 'B04', modelKey: 'enemy_mutant_rat_scout',
      position: { x: 33.2, y: 0.0, z: 26.2 }, facingYawRadians: 0, health: 55, maxHealth: 55,
      attackPower: 14, defensePower: 0, aggroRadius: 6.5, state: 'idle', stateTimer: 0,
      attackHitDelivered: false, animClip: 'rat_idle', hitFlashSeconds: 0,
    },
    {
      id: 'ambush_rat_b03', displayName: 'B03 仓库变异鼠', buildingId: 'B03', modelKey: 'enemy_mutant_rat_scout',
      position: { x: 74.0, y: 0.0, z: 54.0 }, patrolMinZ: 51.0, patrolMaxZ: 56.5, patrolDir: 1,
      facingYawRadians: Math.PI, health: 85, maxHealth: 85, attackPower: 18, defensePower: 1,
      aggroRadius: 7.5, state: 'patrol', stateTimer: 0, attackHitDelivered: false,
      useTailSweepNext: false, animClip: 'rat_run', hitFlashSeconds: 0,
    },
  ];

  const boss = {
    id: 'boss_giant_mutant_rat', displayName: '地下室变异巨鼠', modelKey: 'boss_giant_mutant_rat',
    position: { x: 50.0, y: BASEMENT_ARENA_BOUNDS.floorY, z: 75.0 }, facingYawRadians: Math.PI,
    health: 420, maxHealth: 420, defensePower: 2, poise: 100, maxPoise: 100, phase: 1,
    p2RoarTriggered: false, isEncounterActive: false, moveState: BOSS_MOVE_IDS.IDLE,
    moveElapsed: 0, moveDuration: 0, hitDelivered: false, secondHitDelivered: false,
    moveCycleIndex: 0, cooldownSeconds: 0.6, animClip: 'rat_idle', hitFlashSeconds: 0,
    pillarCrashCount: 0, activeLockPointIndex: 0, keyDropped: false,
  };

  let playerInBasement = false;
  const isPositionInBasement = (pos) => Boolean(pos && (pos.y || 0) <= -3.0);

  function constrainPositionToBasement(pos, radius = 0.45) {
    pos.x = clamp(pos.x, BASEMENT_ARENA_BOUNDS.minX + radius, BASEMENT_ARENA_BOUNDS.maxX - radius);
    pos.z = clamp(pos.z, BASEMENT_ARENA_BOUNDS.minZ + radius, BASEMENT_ARENA_BOUNDS.maxZ - radius);
    pos.y = clamp(pos.y, BASEMENT_ARENA_BOUNDS.floorY, BASEMENT_ARENA_BOUNDS.ceilingY - 1.2);
    let hitPillar = false;
    for (const p of BASEMENT_PILLARS) {
      if (resolveCircleVsBox2D(pos, radius, p.x, p.z, p.halfSize)) hitPillar = true;
    }
    return hitPillar;
  }

  function enterBasement(playerPos, playerEntity = null) {
    playerInBasement = true;
    Object.assign(playerPos, BASEMENT_LADDERS.descent.landingPos || BASEMENT_LADDERS.descent.basementPos);
    if (playerEntity && typeof playerEntity === 'object') {
      playerEntity.facingYawRadians = 0; // 正对地下室中央巨鼠 Boss (50, -6, 75)
    }
    if (boss.moveState !== BOSS_MOVE_IDS.DEAD) boss.isEncounterActive = true;
    return { entered: true, position: { ...playerPos } };
  }

  function exitBasement(playerPos, useReturnShaft = true) {
    playerInBasement = false;
    Object.assign(playerPos, useReturnShaft ? BASEMENT_LADDERS.returnShaft.surfacePos : BASEMENT_LADDERS.descent.surfacePos);
    boss.isEncounterActive = false;
    return { exited: true, position: { ...playerPos } };
  }

  function findNearestLadderPrompt(playerPos, basementUnlocked = true) {
    if (!playerPos) return null;
    if (!isPositionInBasement(playerPos)) {
      const d = Math.hypot(playerPos.x - BASEMENT_LADDERS.descent.surfacePos.x, playerPos.z - BASEMENT_LADDERS.descent.surfacePos.z);
      if (d <= BASEMENT_LADDERS.descent.interactRadius) {
        return {
          kind: 'basement_descent', id: BASEMENT_LADDERS.descent.id, disabled: !basementUnlocked,
          promptText: basementUnlocked ? '[E] 沿铁梯下至 B01 宽阔地下室（巨鼠巢穴）' : 'B01 地下室入口（先与周村长对话）',
          rarityColorHex: basementUnlocked ? '#F59E0B' : '#94A3B8',
        };
      }
      return null;
    }
    if (Math.hypot(playerPos.x - BASEMENT_LADDERS.returnShaft.basementPos.x, playerPos.z - BASEMENT_LADDERS.returnShaft.basementPos.z) <= BASEMENT_LADDERS.returnShaft.interactRadius) {
      return { kind: 'basement_return', id: BASEMENT_LADDERS.returnShaft.id, disabled: false, promptText: '[E] 沿东侧铁梯返回 B01 地面', rarityColorHex: '#38BDF8' };
    }
    if (Math.hypot(playerPos.x - BASEMENT_LADDERS.descent.basementPos.x, playerPos.z - BASEMENT_LADDERS.descent.basementPos.z) <= BASEMENT_LADDERS.descent.interactRadius) {
      return { kind: 'basement_return_north', id: BASEMENT_LADDERS.descent.id, disabled: false, promptText: '[E] 沿北侧铁梯返回 B01 地面', rarityColorHex: '#38BDF8' };
    }
    return null;
  }

  function getActiveBossLockPoint() {
    const spec = BOSS_LOCK_POINTS[boss.activeLockPointIndex] || BOSS_LOCK_POINTS[0];
    return {
      ...spec,
      worldPosition: {
        x: boss.position.x + Math.sin(boss.facingYawRadians) * spec.forwardOffset,
        y: boss.position.y + spec.offsetY,
        z: boss.position.z + Math.cos(boss.facingYawRadians) * spec.forwardOffset,
      },
    };
  }

  function cycleBossLockPoint() {
    boss.activeLockPointIndex = (boss.activeLockPointIndex + 1) % BOSS_LOCK_POINTS.length;
    return getActiveBossLockPoint();
  }

  function selectNextBossMove(distToPlayer, options = {}) {
    if (boss.health <= boss.maxHealth * 0.5 && !boss.p2RoarTriggered) {
      boss.phase = 2; boss.p2RoarTriggered = true; boss.moveState = BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE;
      boss.moveElapsed = 0; boss.moveDuration = 3.2; boss.hitDelivered = false; boss.animClip = 'rat_roar_charge';
      options.onBossRoar?.({ position: { ...boss.position }, moveId: boss.moveState, phase: 2 });
      return;
    }
    const pattern = [BOSS_MOVE_IDS.RED_EYE_LUNGE, BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE, BOSS_MOVE_IDS.TAIL_SWEEP_270, BOSS_MOVE_IDS.LEAP_GROUND_SLAM];
    let chosen = pattern[boss.moveCycleIndex++ % pattern.length];
    if (distToPlayer > 7.5) chosen = BOSS_MOVE_IDS.RED_EYE_LUNGE;
    else if (distToPlayer < 2.6 && boss.moveCycleIndex % 2 === 0) chosen = BOSS_MOVE_IDS.TAIL_SWEEP_270;
    boss.moveState = chosen; boss.moveElapsed = 0; boss.hitDelivered = false; boss.secondHitDelivered = false;
    boss.moveDuration = chosen === BOSS_MOVE_IDS.RED_EYE_LUNGE ? 1.65 : chosen === BOSS_MOVE_IDS.TAIL_SWEEP_270 ? 1.55 : chosen === BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE ? 1.45 : 1.75;
    boss.animClip = chosen === BOSS_MOVE_IDS.TAIL_SWEEP_270 ? 'rat_tail_sweep' : chosen === BOSS_MOVE_IDS.LEAP_GROUND_SLAM ? 'rat_roar_charge' : 'rat_bite_lunge';
    if (chosen === BOSS_MOVE_IDS.RED_EYE_LUNGE || chosen === BOSS_MOVE_IDS.LEAP_GROUND_SLAM) {
      options.onBossRoar?.({ position: { ...boss.position }, moveId: chosen, phase: boss.phase });
    }
  }

  function stepAmbushRats(dt, player, onHitPlayer, visibilityMultiplier = 1.0) {
    const inBasement = isPositionInBasement(player.position);
    const visScale = Math.max(0.2, Math.min(1.0, Number(visibilityMultiplier || 1.0)));
    for (const rat of ambushRats) {
      if (rat.hitFlashSeconds > 0) rat.hitFlashSeconds = Math.max(0, rat.hitFlashSeconds - dt);
      if (rat.health <= 0 || rat.state === 'dead') { rat.state = 'dead'; rat.animClip = 'rat_idle'; continue; }
      if (inBasement) continue;
      const dx = player.position.x - rat.position.x;
      const dz = player.position.z - rat.position.z;
      const dist = Math.hypot(dx, dz);
      const effectiveAggroRadius = rat.aggroRadius * visScale;
      if (rat.state === 'patrol' && dist > effectiveAggroRadius) {
        rat.position.z += rat.patrolDir * 1.6 * dt;
        if (rat.position.z >= rat.patrolMaxZ) rat.patrolDir = -1;
        if (rat.position.z <= rat.patrolMinZ) rat.patrolDir = 1;
        rat.facingYawRadians = rat.patrolDir > 0 ? 0 : Math.PI;
        rat.animClip = 'rat_run';
        continue;
      }
      if (dist <= effectiveAggroRadius && (rat.state === 'idle' || rat.state === 'patrol')) rat.state = 'chase';
      if (rat.state === 'chase') {
        if (dist > 14.0) { rat.state = rat.id === 'ambush_rat_b03' ? 'patrol' : 'idle'; rat.animClip = 'rat_idle'; continue; }
        rat.facingYawRadians = Math.atan2(dx, dz);
        if (dist > 2.0) {
          rat.position.x += (dx / dist) * 4.2 * dt;
          rat.position.z += (dz / dist) * 4.2 * dt;
          rat.animClip = 'rat_run';
        } else {
          rat.state = 'attack'; rat.stateTimer = 0; rat.attackHitDelivered = false;
          rat.animClip = rat.useTailSweepNext ? 'rat_tail_sweep' : 'rat_bite_lunge';
        }
      } else if (rat.state === 'attack') {
        rat.stateTimer += dt;
        const windup = rat.useTailSweepNext ? 0.65 : rat.id === 'ambush_rat_b03' ? 0.5 : 0.45;
        if (!rat.attackHitDelivered && rat.stateTimer >= windup) {
          rat.attackHitDelivered = true;
          if (dist <= 2.65) onHitPlayer?.({ damage: rat.attackPower, sourceId: rat.id, sourceName: rat.displayName });
        }
        if (rat.stateTimer >= windup + 0.55) {
          rat.state = 'chase';
          if (rat.id === 'ambush_rat_b03') rat.useTailSweepNext = !rat.useTailSweepNext;
        }
      }
    }
  }

  function stepBoss(dt, player, onHitPlayer, options = {}) {
    if (boss.hitFlashSeconds > 0) boss.hitFlashSeconds = Math.max(0, boss.hitFlashSeconds - dt);
    if (boss.moveState === BOSS_MOVE_IDS.DEAD || boss.health <= 0) { boss.moveState = BOSS_MOVE_IDS.DEAD; boss.isEncounterActive = false; return; }
    if (!isPositionInBasement(player.position)) { boss.isEncounterActive = false; boss.animClip = 'rat_idle'; return; }
    boss.isEncounterActive = true;
    const dx = player.position.x - boss.position.x;
    const dz = player.position.z - boss.position.z;
    const dist = Math.hypot(dx, dz) || 0.001;

    if (boss.moveState === BOSS_MOVE_IDS.PILLAR_STUNNED || boss.moveState === BOSS_MOVE_IDS.POISE_STAGGERED) {
      boss.moveElapsed += dt; boss.animClip = 'rat_idle';
      if (boss.moveElapsed >= boss.moveDuration) { boss.moveState = BOSS_MOVE_IDS.CHASE; boss.moveElapsed = 0; boss.poise = boss.maxPoise; }
      return;
    }
    if (boss.moveState === BOSS_MOVE_IDS.IDLE || boss.moveState === BOSS_MOVE_IDS.CHASE) {
      boss.facingYawRadians = Math.atan2(dx, dz);
      boss.cooldownSeconds = Math.max(0, boss.cooldownSeconds - dt);
      if (dist > 3.2) {
        boss.moveState = BOSS_MOVE_IDS.CHASE;
        const speed = boss.phase === 2 ? 4.8 : 3.9;
        boss.position.x += (dx / dist) * speed * dt;
        boss.position.z += (dz / dist) * speed * dt;
        constrainPositionToBasement(boss.position, 1.05);
        boss.animClip = 'rat_run';
      } else { boss.animClip = 'rat_idle'; }
      if (boss.cooldownSeconds <= 0 && dist <= 11.5) selectNextBossMove(dist, options);
      return;
    }

    boss.moveElapsed += dt;
    if (boss.moveState === BOSS_MOVE_IDS.RED_EYE_LUNGE || boss.moveState === BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE) {
      const isP2 = boss.moveState === BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE;
      const windup = isP2 ? 1.4 : 0.75;
      const activeEnd = isP2 ? 2.9 : 1.25;
      if (boss.moveElapsed < windup) {
        boss.facingYawRadians = Math.atan2(dx, dz);
      } else if (boss.moveElapsed <= activeEnd) {
        const dashSpd = isP2 ? 15.0 : 14.0;
        boss.position.x += Math.sin(boss.facingYawRadians) * dashSpd * dt;
        boss.position.z += Math.cos(boss.facingYawRadians) * dashSpd * dt;
        if (constrainPositionToBasement(boss.position, 1.05)) {
          boss.pillarCrashCount += 1;
          boss.poise = Math.max(0, boss.poise - (isP2 ? 55 : 45));
          boss.moveState = BOSS_MOVE_IDS.PILLAR_STUNNED;
          boss.moveElapsed = 0;
          boss.moveDuration = isP2 ? 2.2 : 1.8;
          options.onBossPillarCrash?.({
            position: { ...boss.position },
            pillarCrashCount: boss.pillarCrashCount,
          });
          return;
        }
        if (!boss.hitDelivered && dist <= 2.9) {
          boss.hitDelivered = true;
          onHitPlayer?.({ damage: isP2 ? 22 : 24, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
        }
      }
    } else if (boss.moveState === BOSS_MOVE_IDS.TAIL_SWEEP_270) {
      if (!boss.hitDelivered && boss.moveElapsed >= 0.8) {
        boss.hitDelivered = true;
        if (dist <= 4.2) onHitPlayer?.({ damage: 20, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
      }
    } else if (boss.moveState === BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE) {
      if (!boss.hitDelivered && boss.moveElapsed >= 0.55) {
        boss.hitDelivered = true;
        if (dist <= 3.1) onHitPlayer?.({ damage: 14, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
      }
      if (!boss.secondHitDelivered && boss.moveElapsed >= 1.0) {
        boss.secondHitDelivered = true;
        if (dist <= 3.2) onHitPlayer?.({ damage: 16, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
      }
    } else if (boss.moveState === BOSS_MOVE_IDS.LEAP_GROUND_SLAM) {
      if (boss.moveElapsed < 0.9) boss.facingYawRadians = Math.atan2(dx, dz);
      else if (!boss.hitDelivered) {
        boss.hitDelivered = true;
        const airborne = (player.position.y || BASEMENT_ARENA_BOUNDS.floorY) > BASEMENT_ARENA_BOUNDS.floorY + 0.25;
        if (dist <= 2.4) onHitPlayer?.({ damage: 28, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
        else if (dist <= 5.0 && !airborne) onHitPlayer?.({ damage: 14, sourceId: boss.id, sourceName: boss.displayName, moveId: boss.moveState });
      }
    }

    if (boss.moveElapsed >= boss.moveDuration) {
      boss.moveState = BOSS_MOVE_IDS.CHASE;
      boss.moveElapsed = 0;
      boss.cooldownSeconds = boss.phase === 2 ? 0.45 : 0.75;
    }
  }

  function applyPlayerAttack({ playerPos, attackPower, staggerPower = 18, isHeavy = false, bossDamageBonusRatio = 0, onBossDefeated }) {
    const hits = [];
    if (!isPositionInBasement(playerPos)) {
      for (const rat of ambushRats) {
        if (rat.health <= 0) continue;
        if (Math.hypot(rat.position.x - playerPos.x, rat.position.z - playerPos.z) <= 3.1) {
          const isBackstab = rat.id === 'ambush_rat_b03' && playerPos.z > rat.position.z + 0.6 && rat.state === 'patrol';
          const dmg = Math.max(1, Math.round(attackPower * (isBackstab ? 1.5 : 1.0)) - rat.defensePower);
          rat.health = Math.max(0, rat.health - dmg);
          rat.hitFlashSeconds = 0.16;
          rat.state = rat.health <= 0 ? 'dead' : 'chase';
          hits.push({ targetId: rat.id, displayName: rat.displayName, damage: dmg, killed: rat.health <= 0, isBackstab });
        }
      }
      return hits;
    }
    if (boss.health > 0 && Math.hypot(boss.position.x - playerPos.x, boss.position.z - playerPos.z) <= 4.0) {
      const lockPt = getActiveBossLockPoint();
      let dmg;
      let isRiposte = false;
      if (boss.moveState === BOSS_MOVE_IDS.POISE_STAGGERED) {
        dmg = 75; isRiposte = true; boss.moveState = BOSS_MOVE_IDS.CHASE; boss.poise = boss.maxPoise;
      } else {
        dmg = Math.max(1, Math.round(attackPower * (1 + bossDamageBonusRatio) * (lockPt.damageMultiplier || 1.0)) - boss.defensePower);
        boss.poise = Math.max(0, boss.poise - staggerPower * (isHeavy ? 1.45 : 1.0));
        if (boss.poise <= 0) { boss.moveState = BOSS_MOVE_IDS.POISE_STAGGERED; boss.moveElapsed = 0; boss.moveDuration = 2.8; }
      }
      boss.health = Math.max(0, boss.health - dmg);
      boss.hitFlashSeconds = 0.16;
      if (boss.health <= boss.maxHealth * 0.5) boss.phase = 2;
      if (boss.health <= 0) { boss.moveState = BOSS_MOVE_IDS.DEAD; boss.isEncounterActive = false; boss.keyDropped = true; onBossDefeated?.(boss); }
      hits.push({ targetId: boss.id, displayName: boss.displayName, damage: dmg, killed: boss.health <= 0, isRiposte, lockPointId: lockPt.id });
    }
    return hits;
  }

  function step(dt, player, onHitPlayer, options = {}) {
    playerInBasement = isPositionInBasement(player.position);
    if (playerInBasement) constrainPositionToBasement(player.position, 0.45);
    stepAmbushRats(dt, player, onHitPlayer, options.visibilityMultiplier ?? 1.0);
    stepBoss(dt, player, onHitPlayer, options);
  }

  function getSnapshot() {
    return {
      playerInBasement, arenaBounds: BASEMENT_ARENA_BOUNDS, pillars: BASEMENT_PILLARS,
      ambushRats: ambushRats.map((r) => ({ ...r, position: { ...r.position } })),
      boss: {
        ...boss, position: { ...boss.position }, poise: Math.round(boss.poise),
        activeLockPoint: getActiveBossLockPoint(), lockPoints: BOSS_LOCK_POINTS,
      },
    };
  }

  return {
    step, enterBasement, exitBasement, constrainPositionToBasement, findNearestLadderPrompt,
    cycleBossLockPoint, getActiveBossLockPoint, applyPlayerAttack, isPositionInBasement,
    getSnapshot, getBossRef: () => boss, getAmbushRatsRef: () => ambushRats,
  };
}
