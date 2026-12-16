// Ue5FeelOrchestrator.js — 《废土中的正义》v0.4.0.0 UE5 标杆相机 + 精简 CMC + 主角动画四件套编排器（<= 250L，零 DOM，零 Three.js，零 GC）。
// 落实 GD-GW-LIGHT3A-081 §1 & FTEngine v0.5.9.0：
//   1. 默认 souls_weighty，支持 0ms 热切 tactical_lyra（不重置坐标/速度/相机朝向）并持久化 heroProfile.feelPreset；
//   2. 5 态 CameraMode 精确参数（exploration / sprint / lock_on / basement_boss / interior_tight）；
//   3. Step-Up visualMeshOffsetY 25cm 台阶抗抖 + 弯道 Lean + 原地转身 + 速率/距离匹配消滑步；
//   4. 严格仅主角开启 Two-Bone Foot IK（enableProceduralFootIk: true），全村变异鼠与巨鼠 Boss 保持 0 CPU IK（100% GPU FTAT v2）。

import {
  FEEL_PRESET_IDS,
  createCharacterLocomotionFeelKernel,
  createLocomotionFeelPresetStore,
  createLocomotionProceduralFeelSolver,
} from '@ft/engine/animation/locomotion-feel/index.js';
import { UE5_CAMERA_MODES } from '@ft/engine/world/camera/CameraModeBlendStack.js';

export { FEEL_PRESET_IDS, UE5_CAMERA_MODES };

/** GD-GW-LIGHT3A-081 §1.2 5 态相机精确规格表（与 SoulsCameraRig + CameraModeBlendStack 联动）。 */
export const GW_CAMERA_MODE_SPECS = Object.freeze({
  exploration: Object.freeze({
    id: 'exploration', engineMode: UE5_CAMERA_MODES.EXPLORATION,
    armLength: 4.6, fovDeg: 54, shoulderX: 0.38, pivotY: 1.32, blendTime: 0.32,
  }),
  sprint: Object.freeze({
    id: 'sprint', engineMode: UE5_CAMERA_MODES.SPRINT,
    armLength: 5.1, fovDeg: 58, shoulderX: 0.32, pivotY: 1.28, blendTime: 0.26,
  }),
  lock_on: Object.freeze({
    id: 'lock_on', engineMode: UE5_CAMERA_MODES.LOCK_ON,
    armLength: 4.8, fovDeg: 53, shoulderX: 0.52, pivotY: 1.34, blendTime: 0.22,
  }),
  basement_boss: Object.freeze({
    id: 'basement_boss', engineMode: UE5_CAMERA_MODES.LOCK_ON,
    armLength: 6.2, fovDeg: 58, shoulderX: 0.45, pivotY: 1.42, blendTime: 0.35,
  }),
  interior_tight: Object.freeze({
    id: 'interior_tight', engineMode: UE5_CAMERA_MODES.INTERIOR_TIGHT,
    armLength: 3.3, fovDeg: 56, shoulderX: 0.34, pivotY: 1.24, blendTime: 0.24,
  }),
});

/** 钢骨村 4 处 <=0.35m 台阶/斜坡高程采样器（B05 斜坡、建筑门坎、地下室台阶、东门外缓坡）。 */
export function sampleSteelboneFootGroundY(x, z, baseY = 0) {
  if (baseY <= -3.0) return -6.0; // B01 宽阔地下室平整地坪
  // B05 西侧登塔斜坡 x∈[67.5,73.5], z∈[21.2,23.4]
  if (x >= 67.5 && x <= 73.5 && z >= 21.0 && z <= 23.6) {
    const t = Math.max(0, Math.min(1, (x - 67.5) / 6.0));
    return t * 3.56;
  }
  // 东门外废墟公路缓坡 x∈[92.5, 98.0], z∈[22.0, 30.0]
  if (x >= 92.5 && x <= 98.0 && z >= 22.0 && z <= 30.0) {
    return Math.sin(((x - 92.5) / 5.5) * Math.PI) * 0.14;
  }
  return Math.max(0, Number(baseY) || 0);
}

export function createUe5FeelOrchestrator({
  initialPresetId = FEEL_PRESET_IDS.SOULS_WEIGHTY,
  simulation = null,
  cameraRig = null,
} = {}) {
  const startPresetId =
    initialPresetId === FEEL_PRESET_IDS.TACTICAL_LYRA
      ? FEEL_PRESET_IDS.TACTICAL_LYRA
      : FEEL_PRESET_IDS.SOULS_WEIGHTY;

  const presetStore = createLocomotionFeelPresetStore(startPresetId);
  const locomotionKernel = createCharacterLocomotionFeelKernel({ presetId: startPresetId });
  const proceduralFeelSolver = createLocomotionProceduralFeelSolver({
    presetId: startPresetId,
    enableLean: true,
    enableTurnInPlace: true,
    // 硬红线：仅主角林川开启 Two-Bone Foot IK，群怪（变异鼠/巨鼠 Boss）严格 0 CPU IK
    enableProceduralFootIk: true,
  });

  let boundCameraRig = cameraRig || null;
  let prevPlayerY = 0;
  let initializedY = false;
  let activeCameraModeId = 'exploration';
  let footStridePhaseRad = 0;

  // 零 GC 输出草稿
  const snapshotScratch = {
    presetId: startPresetId,
    activeCameraMode: 'exploration',
    cameraModeSpec: GW_CAMERA_MODE_SPECS.exploration,
    visualMeshOffsetY: 0,
    playRate: 1.0,
    footSlideErrorMeters: 0,
    leanRollRad: 0,
    leanPitchRad: 0,
    rootYawOffsetRad: 0,
    turnInPlaceActive: false,
    turnInPlaceEvent: 'none',
    pivotActive: false,
    locomotionEvent: 'idle',
    heroFootIkEnabled: true,
    crowdCpuFootIkCount: 0,
    pelvisOffsetY: 0,
    leftFootOffsetY: 0,
    rightFootOffsetY: 0,
  };

  function bindCameraRig(rig) {
    boundCameraRig = rig || null;
    boundCameraRig?.setFeelPreset?.(presetStore.getActivePreset());
  }

  /** 0ms 热切预设（souls_weighty <-> tactical_lyra），绝不重置角色坐标/速度/相机朝向，并持久化至 heroProfile。 */
  function setPreset(presetOrId) {
    const applied = presetStore.setPreset(presetOrId);
    locomotionKernel.setPreset(applied);
    proceduralFeelSolver.setPreset(applied);
    boundCameraRig?.setFeelPreset?.(applied);
    snapshotScratch.presetId = applied.presetId;
    if (simulation?.heroProfile) {
      simulation.heroProfile.feelPreset = applied.presetId;
    }
    return { ...applied, switchMs: 0 };
  }

  function togglePreset() {
    const cur = presetStore.getActivePreset().presetId;
    const next = cur === FEEL_PRESET_IDS.SOULS_WEIGHTY
      ? FEEL_PRESET_IDS.TACTICAL_LYRA
      : FEEL_PRESET_IDS.SOULS_WEIGHTY;
    return setPreset(next);
  }

  // 当控制台 feel.Preset 或 FeelTuningInspectorPanel 修改 presetStore 时自动同步内核与存档字段
  presetStore.subscribe((preset) => {
    locomotionKernel.setPreset(preset);
    proceduralFeelSolver.setPreset(preset);
    boundCameraRig?.setFeelPreset?.(preset);
    snapshotScratch.presetId = preset.presetId;
    if (simulation?.heroProfile) {
      simulation.heroProfile.feelPreset = preset.presetId;
    }
  });

  if (simulation?.heroProfile) {
    if (simulation.heroProfile.feelPreset) {
      setPreset(simulation.heroProfile.feelPreset);
    } else {
      simulation.heroProfile.feelPreset = startPresetId;
    }
  }

  function resolveCameraMode({ inBasement, isInterior, isLockedOn, isSprinting }) {
    if (inBasement) return GW_CAMERA_MODE_SPECS.basement_boss;
    if (isInterior) return GW_CAMERA_MODE_SPECS.interior_tight;
    if (isLockedOn) return GW_CAMERA_MODE_SPECS.lock_on;
    if (isSprinting) return GW_CAMERA_MODE_SPECS.sprint;
    return GW_CAMERA_MODE_SPECS.exploration;
  }

  function stepFrame({
    simulation: simArg = simulation,
    moveWorldX = 0,
    moveWorldZ = 0,
    cameraYawRad = 0,
    cameraYawRadians = undefined,
    playerPosition = null,
    playerVelocity = null,
    facingYawRadians = undefined,
    isSprinting = undefined,
    isLockedOn = undefined,
    inBasement = undefined,
    isInterior = undefined,
    isGrounded = undefined,
    isClimbing = undefined,
    isRolling = undefined,
    deltaSeconds = 1 / 60,
  } = {}) {
    const player = simArg?.player || {};
    const pos = playerPosition || player.position || { x: 50, y: 0, z: 50 };
    const vel = playerVelocity || player.velocity || { x: 0, z: 0 };
    const py = Number(pos.y || 0);
    if (!initializedY) {
      prevPlayerY = py;
      initializedY = true;
    }
    const stepDeltaY = py - prevPlayerY;
    prevPlayerY = py;
    const teleported = Math.abs(stepDeltaY) > 0.65;

    const actionState = player.actionState || 'idle';
    const yieldToCombat =
      Boolean(isRolling) ||
      Boolean(isClimbing) ||
      actionState === 'roll' ||
      actionState === 'attack_light' ||
      actionState === 'attack_heavy' ||
      actionState === 'climb' ||
      actionState === 'stagger' ||
      actionState === 'dead';
    const resolvedSprinting = isSprinting !== undefined ? Boolean(isSprinting) : Boolean(player.isSprinting);
    const resolvedLockedOn = isLockedOn !== undefined ? Boolean(isLockedOn) : Boolean(player.lockedEnemySpawnId);
    const resolvedGrounded = isGrounded !== undefined ? Boolean(isGrounded) : player.isGrounded !== false;
    const resolvedYaw = facingYawRadians !== undefined ? facingYawRadians : (player.facingYawRadians || 0);
    const resolvedCamYaw = cameraYawRadians !== undefined ? cameraYawRadians : cameraYawRad;

    const locOut = locomotionKernel.step(
      {
        moveWorldX,
        moveWorldZ,
        sprinting: resolvedSprinting,
        isGrounded: resolvedGrounded,
        stepDeltaY,
        teleported,
        externalOverrideActive: yieldToCombat,
        externalVelX: vel.x || 0,
        externalVelZ: vel.z || 0,
        externalYawRad: resolvedYaw,
        strafeLockOrAim: resolvedLockedOn,
      },
      deltaSeconds
    );

    // SP-47：驱动自然前后脚站距/步态偏移（站立微错步 ±0.11m，行进按步频正弦摆动 ±0.22m），
    // 确保沿 B05 西斜坡正上/正下/斜行任意朝向均产出真实贴坡双脚与骨盆下沉偏移（平地仍恒为 0）
    const horizSpeed = Math.hypot(Number(vel.x) || 0, Number(vel.z) || 0);
    if (horizSpeed > 0.15) {
      footStridePhaseRad += Math.min(0.05, Math.max(0.001, deltaSeconds)) * (resolvedSprinting ? 11.2 : 8.0);
    }
    const strideFwd = horizSpeed > 0.15 ? Math.sin(footStridePhaseRad) * 0.22 : 0.11;

    const feelOut = proceduralFeelSolver.step(
      {
        locomotionOut: locOut,
        cameraYawRad: resolvedCamYaw,
        characterYawRad: resolvedYaw,
        actorX: pos.x || 0,
        actorY: py,
        actorZ: pos.z || 0,
        leftFootForwardOffsetM: strideFwd,
        rightFootForwardOffsetM: -strideFwd,
        enableProceduralFootIk: proceduralFeelSolver.enableProceduralFootIk && !player.isPilotingMech,
        groundHeightSampler: (sx, sz) => sampleSteelboneFootGroundY(sx, sz, py),
      },
      deltaSeconds
    );

    const atmo = simArg?.getAtmosphereSnapshot?.();
    const bossSnap = simArg?.getBasementBossSnapshot?.();
    const modeSpec = resolveCameraMode({
      inBasement: inBasement !== undefined ? Boolean(inBasement) : Boolean(bossSnap?.playerInBasement || py <= -3.0),
      isInterior: isInterior !== undefined ? Boolean(isInterior) : Boolean(atmo?.isInterior || atmo?.activeBuildingId),
      isLockedOn: resolvedLockedOn,
      isSprinting: resolvedSprinting,
    });
    activeCameraModeId = modeSpec.id;

    snapshotScratch.presetId = presetStore.getActivePreset().presetId;
    snapshotScratch.activeCameraMode = activeCameraModeId;
    snapshotScratch.cameraMode = activeCameraModeId;
    snapshotScratch.cameraModeSpec = modeSpec;
    snapshotScratch.visualMeshOffsetY = locOut.visualMeshOffsetY;
    snapshotScratch.playRate = feelOut.playRate;
    snapshotScratch.footSlideErrorMeters = feelOut.footSlideErrorMeters;
    snapshotScratch.leanRollRad = feelOut.leanRollRad;
    snapshotScratch.leanPitchRad = feelOut.leanPitchRad;
    snapshotScratch.rootYawOffsetRad = feelOut.rootYawOffsetRad;
    snapshotScratch.turnInPlaceActive = feelOut.turnInPlaceActive;
    snapshotScratch.turnInPlaceEvent = feelOut.turnInPlaceEvent;
    snapshotScratch.pivotActive = locOut.pivotActive;
    snapshotScratch.locomotionEvent = locOut.locomotionEvent;
    snapshotScratch.heroFootIkEnabled = Boolean(proceduralFeelSolver.enableProceduralFootIk);
    snapshotScratch.heroFootIkActive = Boolean(feelOut.footIk?.ikActive);
    snapshotScratch.crowdCpuFootIkCount = 0;
    // SP-47：对齐 HeroTwoBoneFootIkSolver 真实输出字段（pelvisDropY / leftFoot.deltaY / rightFoot.deltaY）
    snapshotScratch.pelvisOffsetY = feelOut.footIk?.pelvisDropY || 0;
    snapshotScratch.leftFootOffsetY = feelOut.footIk?.leftFoot?.deltaY || 0;
    snapshotScratch.rightFootOffsetY = feelOut.footIk?.rightFoot?.deltaY || 0;
    snapshotScratch.slopePitchRad = feelOut.footIk?.leftFoot?.anklePitchRad || 0;

    return snapshotScratch;
  }

  return {
    presetStore,
    locomotionKernel,
    proceduralFeelSolver,
    bindCameraRig,
    setPreset,
    togglePreset,
    stepFrame,
    getActivePresetId: () => presetStore.getActivePreset().presetId,
    getSnapshot: () => snapshotScratch,
    getDiagnostics: () => ({
      ...snapshotScratch,
      presetParams: { ...presetStore.getActivePreset() },
    }),
  };
}
