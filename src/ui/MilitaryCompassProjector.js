// MilitaryCompassProjector.js — 顶部 180° 滚动军用方位罗盘纯逻辑投影器（零 DOM，100% Node 单测）。
// 坐标系严格对齐 Three.js 右手 Y-up 与钢骨村蓝图：
//   N = +Z (0°), E = +X (90°), S = -Z (180°), W = -X (270°)。
// 屏幕横向投影采用前向/右向向量点积（right = forward × up = (-fz, fx)），与 3D 视口左右严格一致、永不左右颠倒。

const CARDINAL_LABELS = Object.freeze({
  0: 'N',
  45: 'NE',
  90: 'E',
  135: 'SE',
  180: 'S',
  225: 'SW',
  270: 'W',
  315: 'NW',
});

const COMPASS_TICKS_24 = Object.freeze(
  Array.from({ length: 24 }, (_v, idx) => {
    const deg = idx * 15;
    const rad = (deg * Math.PI) / 180;
    const label = CARDINAL_LABELS[deg] || '';
    return Object.freeze({
      deg,
      dirX: Math.sin(rad),
      dirZ: Math.cos(rad),
      label,
      isMajor: deg % 90 === 0,
      isIntercardinal: deg % 45 === 0 && deg % 90 !== 0,
    });
  })
);

function normalizeForwardXZ(cameraForward, fallbackYawRadians = 0) {
  let fx = Number(cameraForward?.x);
  let fz = Number(cameraForward?.z);
  const len = Math.hypot(fx, fz);
  if (Number.isFinite(len) && len > 1e-4) {
    return { fx: fx / len, fz: fz / len };
  }
  const yaw = Number.isFinite(Number(fallbackYawRadians)) ? Number(fallbackYawRadians) : 0;
  return { fx: Math.sin(yaw), fz: Math.cos(yaw) };
}

/**
 * 计算目标方向 (dirX, dirZ) 相对于相机屏幕前向/右向的有符号屏幕偏角（弧度 ∈ [-π, +π]，右正左负）。
 */
export function computeSignedScreenAngleRad(dirX, dirZ, forwardXZ) {
  const { fx, fz } = forwardXZ;
  // Three.js 右手系 Up=(0,1,0)：ScreenRight = Forward × Up = (-fz, 0, fx)
  const rx = -fz;
  const rz = fx;
  const fwdDot = dirX * fx + dirZ * fz;
  const rightDot = dirX * rx + dirZ * rz;
  return Math.atan2(rightDot, fwdDot);
}

/**
 * 投影 180° 军用方位罗盘全部刻度、B01~B05/东门地标与主线目标 ★ 星标（含越界左右边缘吸附与主目标避让）。
 */
export function projectMilitaryCompass({
  playerLogicalPos = { x: 50, z: 50 },
  cameraForward = null,
  cameraYawRadians = 0,
  objectiveWaypoint = null,
  landmarks = [],
  stripWidthPx = 352,
} = {}) {
  const forwardXZ = normalizeForwardXZ(cameraForward, cameraYawRadians);
  const headingDeg = ((Math.atan2(forwardXZ.fx, forwardXZ.fz) * 180) / Math.PI + 360) % 360;

  const ticks = [];
  const safeWidth = Math.max(120, Number(stripWidthPx) || 352);
  let objective = null;
  if (objectiveWaypoint?.logicalPosition) {
    const dx = Number(objectiveWaypoint.logicalPosition.x || 0) - Number(playerLogicalPos.x || 0);
    const dz = Number(objectiveWaypoint.logicalPosition.z || 0) - Number(playerLogicalPos.z || 0);
    const distanceMeters = Math.hypot(dx, dz);
    const angleRad = distanceMeters > 1e-4 ? computeSignedScreenAngleRad(dx, dz, forwardXZ) : 0;
    const angleDeg = (angleRad * 180) / Math.PI;

    let clampedSide = 'center';
    let u = 0.5 + angleDeg / 180;
    if (angleDeg < -86) {
      clampedSide = 'left';
      u = 0.04;
    } else if (angleDeg > 86) {
      clampedSide = 'right';
      u = 0.96;
    }
    const absDeg = Math.abs(angleDeg);
    const directionText =
      absDeg <= 22
        ? '正前'
        : absDeg >= 158
          ? '后方'
          : angleDeg > 0
            ? absDeg < 68
              ? '右前'
              : absDeg < 112
                ? '右侧'
                : '右后'
            : absDeg < 68
              ? '左前'
              : absDeg < 112
                ? '左侧'
                : '左后';

    objective = {
      label: String(objectiveWaypoint.label || objectiveWaypoint.buildingTag || '当前目标'),
      buildingTag: String(objectiveWaypoint.buildingTag || ''),
      distanceMeters: Math.round(distanceMeters),
      angleDeg: Number(angleDeg.toFixed(1)),
      clampedSide,
      u: Number(u.toFixed(4)),
      directionText,
      track: 'upper',
    };
  }

  // 上轨：刻度线 + N/NE/E/SE/S/SW/W/NW 方位字母与主目标金星 ★（★ 18px 内自动淡隐方位字母，严禁压字）
  for (let i = 0; i < COMPASS_TICKS_24.length; i += 1) {
    const t = COMPASS_TICKS_24[i];
    const angleDeg = (computeSignedScreenAngleRad(t.dirX, t.dirZ, forwardXZ) * 180) / Math.PI;
    if (Math.abs(angleDeg) > 92) continue;
    const u = Number((0.5 + angleDeg / 180).toFixed(4));
    const nearObjective = Boolean(objective) && Math.abs(u - objective.u) * safeWidth < 18;
    ticks.push({
      deg: t.deg,
      label: t.label,
      isMajor: t.isMajor,
      isIntercardinal: t.isIntercardinal,
      u,
      track: 'upper',
      labelOpacity: nearObjective ? 0.14 : 1,
    });
  }

  // PMD-04：下轨专放 B01~B05/东门 地标胶囊，按距玩家由近到远排序并执行 >= 38px 横向防碰撞避让（彻底根治地标互压与压方位字母/★）
  const rawLandmarks = [];
  for (let i = 0; i < landmarks.length; i += 1) {
    const lm = landmarks[i];
    if (!lm?.logicalPosition) continue;
    const dx = Number(lm.logicalPosition.x || 0) - Number(playerLogicalPos.x || 0);
    const dz = Number(lm.logicalPosition.z || 0) - Number(playerLogicalPos.z || 0);
    const dist = Math.hypot(dx, dz);
    if (dist < 1.2) continue;
    const angleDeg = (computeSignedScreenAngleRad(dx, dz, forwardXZ) * 180) / Math.PI;
    if (Math.abs(angleDeg) > 84) continue;
    const u = Number((0.5 + angleDeg / 180).toFixed(4));
    rawLandmarks.push({
      id: lm.id,
      label: lm.label,
      distanceMeters: Math.round(dist),
      u,
    });
  }
  rawLandmarks.sort((a, b) => a.distanceMeters - b.distanceMeters);

  const minLandmarkSpacingPx = 38;
  const acceptedUs = [];
  const projectedLandmarks = [];
  for (let i = 0; i < rawLandmarks.length; i += 1) {
    const lm = rawLandmarks[i];
    const collidesExisting = acceptedUs.some((prevU) => Math.abs(lm.u - prevU) * safeWidth < minLandmarkSpacingPx);
    if (collidesExisting) continue;
    acceptedUs.push(lm.u);
    const collidesObjective = Boolean(objective) && Math.abs(lm.u - objective.u) * safeWidth < 24;
    projectedLandmarks.push({
      ...lm,
      track: 'lower',
      opacity: collidesObjective ? 0.85 : 0.92,
    });
  }

  return {
    headingDeg: Number(headingDeg.toFixed(1)),
    layoutMode: 'dual_track',
    ticks,
    objective,
    landmarks: projectedLandmarks,
  };
}
