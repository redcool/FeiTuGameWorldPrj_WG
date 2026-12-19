// EnemyProceduralMotionHelper.js — 决策 #100 全部敌怪生动动作（呼吸/警觉微晃/步伐/蓄力前摇/扑杀/硬直）纯逻辑计算器（<= 130L）。
// 零 DOM / 零 Three.js 依赖，供 WastelandSceneRenderer（地面人型/猎犬/侦察机甲/蟑螂）、
// BasementArenaAndCustomAssetsRenderer（地下伏击鼠与巨鼠 Boss）及 Node 单元测试共用，彻底根治站桩冻成木雕。

/**
 * 基于敌怪 ID 生成稳定相位偏移（避免同屏多只怪机械同频摆动）。
 */
export function hashEnemyPhaseRadians(enemyId) {
  const s = String(enemyId || 'enemy');
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 628) * 0.01;
}

/**
 * 计算任意敌怪在当前状态下的生动姿态增量（绝不在 Idle 态返回全 0 僵直木雕！）。
 * @returns {{
 *   bobY: number,
 *   scaleY: number,
 *   scaleXZ: number,
 *   yawOffset: number,
 *   pitchX: number,
 *   rollZ: number,
 *   limbSwing: number,
 *   headScanYaw: number,
 *   weaponSwayX: number
 * }}
 */
export function computeEnemyVitalMotion({
  enemyId = 'enemy',
  state = 'IDLE',
  elapsedSeconds = 0,
  stateElapsedSeconds = 0,
  isQuadrupedHound = false,
  isArmoredMechBot = false,
  isRadiationRoach = false,
  isBoss = false,
  hasBoneActor = false,
} = {}) {
  const t = Number(elapsedSeconds) || 0;
  const st = String(state || 'IDLE').toUpperCase();
  const phase = hashEnemyPhaseRadians(enemyId);

  if (st === 'DEAD') {
    return { bobY: 0, scaleY: 1, scaleXZ: 1, yawOffset: 0, pitchX: 0, rollZ: 0, limbSwing: 0, headScanYaw: 0, weaponSwayX: 0 };
  }

  // 1) 攻击前摇：蓄力蹲伏 / 后仰蓄势 + 高频紧绷微震
  if (st === 'ATTACK_WINDUP' || st.includes('WINDUP') || st.includes('ROAR') || st.includes('CHARGE')) {
    const pulse = Math.sin(t * 22 + phase);
    return {
      bobY: isBoss ? 0.04 : -0.04,
      scaleY: 0.93 + pulse * 0.02,
      scaleXZ: 1.05 - pulse * 0.015,
      yawOffset: pulse * 0.05,
      pitchX: isQuadrupedHound ? -0.22 : -0.18,
      rollZ: pulse * 0.04,
      limbSwing: -0.44 + pulse * 0.12,
      headScanYaw: 0,
      weaponSwayX: -0.58 + pulse * 0.08,
    };
  }

  // 2) 攻击判定瞬间：前倾爆发扑杀 / 挥斩
  if (st === 'ATTACK_ACTIVE' || st.includes('LUNGE') || st.includes('SWIPE') || st.includes('SLAM') || st.includes('ATTACK')) {
    const snap = Math.sin(Math.min(1, (Number(stateElapsedSeconds) || 0) * 8) * Math.PI);
    return {
      bobY: (isQuadrupedHound || isBoss ? 0.14 : 0.06) * Math.max(0.35, snap),
      scaleY: 1.05,
      scaleXZ: 0.97,
      yawOffset: (isBoss ? 0.22 : 0.16) * snap,
      pitchX: isQuadrupedHound ? 0.34 : 0.24,
      rollZ: 0.06 * snap,
      limbSwing: 0.82 * Math.max(0.45, snap),
      headScanYaw: 0,
      weaponSwayX: 0.92 * Math.max(0.5, snap),
    };
  }

  // 3) 受击硬直：明显后仰 + 颤抖
  if (st === 'STAGGERED' || st === 'HIT' || st === 'STUNNED') {
    const shudder = Math.sin(t * 36 + phase);
    return {
      bobY: 0.02,
      scaleY: 0.96,
      scaleXZ: 1.03,
      yawOffset: shudder * 0.12,
      pitchX: -0.22,
      rollZ: shudder * 0.14,
      limbSwing: -0.25 + shudder * 0.18,
      headScanYaw: shudder * 0.2,
      weaponSwayX: -0.35,
    };
  }

  // 4) 巡逻 / 追击奔跑：活力步伐 + 重心弹跳 + 前倾
  if (st === 'CHASE' || st === 'PATROL' || st === 'RUN' || st === 'WALK') {
    const isChase = st === 'CHASE' || st === 'RUN';
    const freq = isRadiationRoach ? 18 : isQuadrupedHound ? (isChase ? 14.5 : 9.5) : isArmoredMechBot ? 6.5 : isChase ? 10.5 : 7.2;
    const stride = Math.sin(t * freq + phase);
    const bounce = Math.abs(Math.cos(t * freq + phase));
    const amp = isChase ? 0.58 : 0.38;
    return {
      bobY: bounce * (isArmoredMechBot ? 0.06 : isQuadrupedHound ? 0.11 : 0.08),
      scaleY: 1.0 + bounce * 0.028,
      scaleXZ: 1.0 - bounce * 0.014,
      yawOffset: stride * (isArmoredMechBot ? 0.06 : 0.09),
      pitchX: isChase ? (isQuadrupedHound ? 0.16 : 0.1) : 0.05,
      rollZ: stride * (isArmoredMechBot ? 0.055 : 0.04),
      limbSwing: stride * amp,
      headScanYaw: stride * 0.08,
      weaponSwayX: stride * 0.28,
    };
  }

  // 5) 站桩待机 / 警戒态（Idle / Alert / Ambush）：严禁 limbSwing=0 冻成木雕！
  // 持续深呼吸起伏 + 警觉左右张望 + 四足/机甲重心微调 + 武器戒备微摆
  const breathRate = isBoss ? 2.1 : isArmoredMechBot ? 1.85 : isQuadrupedHound ? 3.1 : 2.45;
  const breath = Math.sin(t * breathRate + phase);
  const scan = Math.sin(t * 1.12 + phase * 1.7);
  const weightShift = Math.sin(t * (isQuadrupedHound ? 2.9 : 2.1) + phase);
  const rootFactor = hasBoneActor ? 0.65 : 1.0;

  return {
    bobY: (breath * 0.5 + 0.5) * (isBoss ? 0.075 : isArmoredMechBot ? 0.04 : 0.048) * rootFactor,
    scaleY: 1.0 + breath * (isBoss ? 0.042 : 0.036) * rootFactor,
    scaleXZ: 1.0 - breath * (isBoss ? 0.022 : 0.018) * rootFactor,
    yawOffset: scan * (isArmoredMechBot ? 0.11 : 0.16) * rootFactor,
    pitchX: breath * 0.045 * rootFactor,
    rollZ: weightShift * 0.032 * rootFactor,
    limbSwing: weightShift * (isRadiationRoach ? 0.24 : isQuadrupedHound ? 0.18 : 0.14),
    headScanYaw: scan * 0.24,
    weaponSwayX: breath * 0.14,
  };
}

/**
 * 一步将生动姿态增量写入 Three.js Object3D 根节点，保持业务渲染模块简洁 <=500L。
 */
export function applyEnemyVitalMotionToRoot(root, basePos, baseYaw, params) {
  const m = computeEnemyVitalMotion(params);
  root.position.set(basePos.x, (basePos.y || 0) + m.bobY, basePos.z);
  root.rotation.set(m.pitchX, (baseYaw || 0) + m.yawOffset, m.rollZ);
  root.scale.set(m.scaleXZ, m.scaleY, m.scaleXZ);
  return m;
}
