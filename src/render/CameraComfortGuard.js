// CameraComfortGuard.js — 魂系第三人称摄影机四大舒适度硬伤纯数学保护单元（零 DOM、零 Three.js、热路径 0 GC，SPEC-ENG-KISS-001 <= 300L）。
// 覆盖决策 #67 模块 C 全四项：
//   1. 面靠墙防误缩臂：角色面朝墙贴站时若角色身后 armDirection 实际开阔，禁止 t=0 擦碰前方反侧墙导致相机贴脸；
//   2. B01~B05 永久屋顶室内天花板夹紧：角色位于室内或门洞过渡区时，相机 Y 严格 <= ceilingY - 0.32m，绝不卡上屋顶；
//   3. 胸肩低枢轴（1.24m）与近距俯角柔和收敛：拉近（<3.2m）时柔和收敛最大俯角，始终可见角色上半身与前方道路而非盯头顶；
//   4. 拉远/仰视防穿地底硬底线：相机 Y 严格 >= groundY + 0.35m，触底时沿视线平滑收短臂长且绝不沉入地底。

export const CAMERA_COMFORT_DEFAULTS = Object.freeze({
  nearPlaneMeters: 0.15,
  probeRadiusMeters: 0.22,
  onFootPivotHeightMeters: 1.24,
  onFootDefaultDistanceMeters: 5.0,
  onFootMinDistanceMeters: 2.0,
  onFootMaxDistanceMeters: 11.5,
  mechPivotHeightMeters: 2.25,
  mechDefaultDistanceMeters: 7.4,
  mechMinDistanceMeters: 3.4,
  mechMaxDistanceMeters: 13.5,
  ceilingClearanceMeters: 0.32,
  doorwayCeilingMarginMeters: 0.85,
  groundClearanceMeters: 0.35,
  closeZoomSoftenStartMeters: 3.2,
  closeZoomMinPitchCapRadians: 0.52,
  baseMaxPitchRadians: 1.08,
  baseMinPitchRadians: -0.42,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * 摄影机 #4a：根据当前期望视距动态柔和收敛最大俯角（拉近 < 3.2m 时不低头死盯头顶）。
 */
export function computeCloseZoomMaxPitchRadians(
  desiredDistanceMeters,
  baseMaxPitch = CAMERA_COMFORT_DEFAULTS.baseMaxPitchRadians
) {
  const dist = Number(desiredDistanceMeters);
  if (!Number.isFinite(dist) || dist >= CAMERA_COMFORT_DEFAULTS.closeZoomSoftenStartMeters) {
    return baseMaxPitch;
  }
  const span = Math.max(
    0.1,
    CAMERA_COMFORT_DEFAULTS.closeZoomSoftenStartMeters - CAMERA_COMFORT_DEFAULTS.onFootMinDistanceMeters
  );
  const t = clamp((dist - CAMERA_COMFORT_DEFAULTS.onFootMinDistanceMeters) / span, 0, 1);
  const smoothT = t * t * (3 - 2 * t);
  const minCap = CAMERA_COMFORT_DEFAULTS.closeZoomMinPitchCapRadians;
  return minCap + (baseMaxPitch - minCap) * smoothT;
}

/**
 * 摄影机 #1：主角面靠墙防误缩臂守卫（零 GC 原地回写 outResult）。
 * 当弹簧臂因 t=0 擦碰角色面前反侧墙误判 hitDistance≈0 时，从角色身后 0.30m 处沿 armDirection 复核：
 * 若角色身后空间开阔，则恢复真实开阔臂长；若角色确实背靠墙，则维持原缩臂严防穿墙。
 */
export function resolveAntiFrontWallPullback({
  physicsWorld,
  collisionMask,
  safePivot,
  armDirection,
  desiredDistance,
  springArmResult,
  probeRadiusMeters = CAMERA_COMFORT_DEFAULTS.probeRadiusMeters,
  wallMarginMeters = 0.04,
  minArmLengthMeters = 0.45,
  scratchBackStart = null,
}) {
  if (!physicsWorld || !springArmResult || !springArmResult.blocked) {
    return springArmResult;
  }
  const currentDist = Number(springArmResult.currentDistance) || 0;
  const targetDist = Math.max(minArmLengthMeters, Number(desiredDistance) || 5.0);
  // 仅当发生极近距可疑误缩臂（< 1.8m 且小于期望距 78%）时复核身后开阔度
  if (currentDist >= 1.8 || currentDist >= targetDist * 0.78) {
    return springArmResult;
  }

  const stepBack = Math.min(0.32, Math.max(0.24, targetDist * 0.12));
  const remDist = targetDist - stepBack;
  if (remDist <= 0.15) {
    return springArmResult;
  }

  const start = scratchBackStart || { x: 0, y: 0, z: 0 };
  start.x = safePivot.x + armDirection.x * stepBack;
  start.y = safePivot.y + armDirection.y * stepBack;
  start.z = safePivot.z + armDirection.z * stepBack;

  // 若角色身后 0.30m 处本身已重叠墙体，说明角色真的背靠墙，严禁误放行
  if (typeof physicsWorld.overlapSphere === 'function') {
    const overlaps = physicsWorld.overlapSphere(start, probeRadiusMeters * 0.85, {
      layerMask: collisionMask,
      includeDynamic: false,
    });
    if (overlaps && overlaps.length > 0) {
      return springArmResult;
    }
  }

  if (typeof physicsWorld.sphereCast !== 'function') {
    return springArmResult;
  }
  const backHit = physicsWorld.sphereCast(start, armDirection, probeRadiusMeters, remDist, {
    layerMask: collisionMask,
    includeDynamic: false,
  });
  const recoveredDist = backHit
    ? clamp(stepBack + Math.max(0, Number(backHit.distance) || 0) - wallMarginMeters, minArmLengthMeters, targetDist)
    : targetDist;

  if (recoveredDist <= currentDist + 0.35) {
    return springArmResult;
  }

  // 原地修正弹簧臂结果（零额外分配）
  springArmResult.currentDistance = recoveredDist;
  springArmResult.allowedDistance = recoveredDist;
  springArmResult.blocked = Boolean(backHit);
  springArmResult.hitColliderId = backHit ? backHit.colliderId || null : null;
  if (springArmResult.cameraPosition) {
    springArmResult.cameraPosition.x = safePivot.x + armDirection.x * recoveredDist;
    springArmResult.cameraPosition.y = safePivot.y + armDirection.y * recoveredDist;
    springArmResult.cameraPosition.z = safePivot.z + armDirection.z * recoveredDist;
  }
  return springArmResult;
}

/**
 * 查询主角当前所处（含门洞 0.85m 过渡带）建筑的室内净高天花板 Y（不在室内或位于 B05 二层开放天台时返回 null）。
 */
export function findEnclosingBuildingCeilingY(
  playerLogicalPos,
  buildings,
  doorwayMarginMeters = CAMERA_COMFORT_DEFAULTS.doorwayCeilingMarginMeters
) {
  if (!playerLogicalPos || !Array.isArray(buildings)) return null;
  const px = Number(playerLogicalPos.x) || 0;
  const py = Number(playerLogicalPos.y) || 0;
  const pz = Number(playerLogicalPos.z) || 0;
  const m = Math.max(0, Number(doorwayMarginMeters) || 0);

  let bestCeilingY = null;
  for (let i = 0; i < buildings.length; i += 1) {
    const b = buildings[i];
    const box = b?.outerBox;
    if (!box) continue;
    const baseY = Number(b.baseY || 0);
    const worldMaxY = baseY + box.maxY;
    // B01 地下室 (y <= -3.0) 或 B05 二层天台 (y >= worldMaxY - 0.15) 不应被地上建筑屋顶钳制
    if (py <= -3.0 || py >= worldMaxY - 0.15) continue;
    if (px >= box.minX - m && px <= box.maxX + m && pz >= box.minZ - m && pz <= box.maxZ + m) {
      if (bestCeilingY === null || worldMaxY < bestCeilingY) {
        bestCeilingY = worldMaxY;
      }
    }
  }
  return bestCeilingY;
}

/**
 * 摄影机 #2 & #3：室内屋顶净高夹紧（零 GC 原地写入 outPos），确保进入 B01~B05 时相机永不越过屋顶卡死。
 */
export function clampCameraBelowBuildingCeiling(
  camPos,
  pivotPos,
  ceilingY,
  ceilingClearanceMeters = CAMERA_COMFORT_DEFAULTS.ceilingClearanceMeters,
  outPos = null
) {
  const out = outPos || { x: camPos.x, y: camPos.y, z: camPos.z };
  out.x = camPos.x;
  out.y = camPos.y;
  out.z = camPos.z;
  if (!Number.isFinite(ceilingY)) {
    return { clamped: false, maxAllowedY: Infinity, position: out };
  }
  const maxAllowedY = ceilingY - Math.max(0.15, Number(ceilingClearanceMeters) || 0.32);
  if (out.y <= maxAllowedY) {
    return { clamped: false, maxAllowedY, position: out };
  }

  const py = Number(pivotPos?.y) || 0;
  const dy = out.y - py;
  // 若视线仰角高过天花板，轻微沿臂收短水平距离并把相机贴顶压平在室内，保证主角始终处于视野中心
  if (dy > 0.25 && maxAllowedY > py + 0.15) {
    const ratio = clamp((maxAllowedY - py) / dy, 0.55, 1.0);
    const blend = 0.45 + 0.55 * ratio;
    out.x = pivotPos.x + (out.x - pivotPos.x) * blend;
    out.z = pivotPos.z + (out.z - pivotPos.z) * blend;
  }
  out.y = maxAllowedY;
  return { clamped: true, maxAllowedY, position: out };
}

/**
 * 摄影机 #4b：地面防穿透硬底线保护（零 GC 原地写入 outPos），无论怎样拉远或仰视，相机 Y 永不低于 groundY + 0.35m。
 */
export function clampCameraAboveGround(
  camPos,
  pivotPos,
  resolveFloorY,
  groundClearanceMeters = CAMERA_COMFORT_DEFAULTS.groundClearanceMeters,
  outPos = null
) {
  const out = outPos || { x: camPos.x, y: camPos.y, z: camPos.z };
  out.x = camPos.x;
  out.y = camPos.y;
  out.z = camPos.z;
  const clearance = Math.max(0.2, Number(groundClearanceMeters) || 0.35);
  const sampleFloor = (x, z, refY) => {
    if (typeof resolveFloorY === 'function') {
      const y = Number(resolveFloorY(x, z, refY));
      if (Number.isFinite(y)) return y;
    }
    return 0;
  };

  const refY = Number(pivotPos?.y) || 0;
  const floorAtCam = sampleFloor(out.x, out.z, refY);
  const minAllowedY = floorAtCam + clearance;
  if (out.y >= minAllowedY) {
    return { clamped: false, floorY: floorAtCam, minAllowedY, position: out };
  }

  // 仰视拉远触发贴地：沿 pivot -> cam 射线与 minAllowedY 平面求交，平滑收短臂长贴地滑行而不穿入地底
  const py = refY;
  const drop = py - out.y;
  if (py > minAllowedY + 0.05 && drop > 1e-4) {
    const t = clamp((py - minAllowedY) / drop, 0.25, 1.0);
    out.x = pivotPos.x + (out.x - pivotPos.x) * t;
    out.z = pivotPos.z + (out.z - pivotPos.z) * t;
  }
  const floorAfterPull = sampleFloor(out.x, out.z, refY);
  const finalMinY = floorAfterPull + clearance;
  out.y = Math.max(finalMinY, minAllowedY);
  return { clamped: true, floorY: floorAfterPull, minAllowedY: finalMinY, position: out };
}
