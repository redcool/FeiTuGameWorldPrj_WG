// BuildingCollisionAndZoneSystem.js — 钢骨村 5 栋建筑 2.5D AABB 碰撞推离、门扇状态机、斜坡高度与 ZoneAtmosphereVolume 滞回系统。
// 严格对齐 QA 刁钻用例 TC-IO-01~05：
//   - TC-IO-01：0.3s 进出滞回 + 0.6s 阻尼 blendFactor + 手电 0.45/0.25 滞回防门框抽搐频闪
//   - TC-IO-02：B01 防爆门 1.1s 推门不可重入，未让开前门洞 AABB 持续阻挡
//   - TC-IO-03：单帧 dt <= 0.05s 配合分段步进防穿墙
//   - TC-IO-04：2 次迭代 XZ 切向滑动推离 + 相机射线防穿墙回拉
//   - TC-IO-05：所有建筑墙体、门扇、触发盒与斜坡完整随 onOriginShifted 平移零误差

import { clampScalar } from '@ft/common/core-math/InterpolationAndSpring.js';
import { intersectRayAndAabb3D } from '@ft/common/core-math/GeometryIntersection.js';
import {
  createAabbShape,
  createPhysicsWorldAdapter,
} from '@ft/engine/physics/index.js';
import {
  NAV_CELL_BLOCKED,
  NAV_CELL_WALKABLE_DEFAULT,
  createNavigationGrid,
  findGridAStarPath,
} from '@ft/engine/ai/index.js';
import {
  B05_REAL_WATCHTOWER_COLLIDERS,
  OUTDOOR_STEELBONE_ATMOSPHERE,
  PLAYER_COLLISION_RADIUS_METERS,
  STEELBONE_BUILDINGS,
  STEELBONE_EAST_EXIT_GATE,
  STEELBONE_EAST_GATE_WINGS,
  STEELBONE_LIVING_PROPS,
  STEELBONE_PERIMETER_SEGMENTS,
  STEELBONE_PLAZA_OBSTACLES,
} from './SteelboneVillageBlueprint.js';
import {
  CLIFF_BOUNDARY_COLLIDERS,
  OUTER_VILLAGE_HOUSES_H01_H17,
  VILLAGE_SOUL_LANDMARKS,
  sampleSteelboneTerrainY,
} from './SteelboneTerrainHeightfield.js';

// 决策 #38 反馈 #4 + 决策 #88 B05 抬落东微坡 (+0.60m)：B05 底层与二层 3 处可搜刮箱实体碰撞体
const STEELBONE_B05_CRATE_COLLIDERS = Object.freeze([
  Object.freeze({ id: 'crate_collider_L_B05_AMMO', minX: 72.5, maxX: 73.5, minY: 0.6, maxY: 1.45, minZ: 29.05, maxZ: 29.95 }),
  Object.freeze({ id: 'crate_collider_L_B05_ARMORY', minX: 78.8, maxX: 79.6, minY: 0.6, maxY: 1.38, minZ: 22.2, maxZ: 23.4 }),
  Object.freeze({ id: 'crate_collider_L_B05_TOWER_BOX', minX: 76.0, maxX: 77.0, minY: 4.16, maxY: 4.94, minZ: 25.6, maxZ: 26.4 }),
]);

const ZONE_HYSTERESIS_SECONDS = 0.3;
const ZONE_DAMPING_DURATION_SECONDS = 0.6;
const FLASHLIGHT_ON_THRESHOLD = 0.45;
const FLASHLIGHT_OFF_THRESHOLD = 0.25;
const ROOF_HIDE_BLEND_THRESHOLD = 0.35;

function cloneBoxWithOffset(box, offsetX, offsetZ) {
  if (!box) return null;
  return {
    ...box,
    minX: box.minX + offsetX,
    maxX: box.maxX + offsetX,
    minZ: box.minZ + offsetZ,
    maxZ: box.maxZ + offsetZ,
  };
}

function translateBoxInPlace(box, deltaX, deltaZ) {
  if (!box) return;
  box.minX += deltaX;
  box.maxX += deltaX;
  box.minZ += deltaZ;
  box.maxZ += deltaZ;
}

/**
 * 将圆形角色（半径 radius）从单个水平 AABB 中以最小穿透轴切向滑出（XZ 2.5D 碰撞求解）。
 */
export function resolveCircleVsAabbXZ(position, radius, box) {
  const closestX = clampScalar(position.x, box.minX, box.maxX);
  const closestZ = clampScalar(position.z, box.minZ, box.maxZ);
  const deltaX = position.x - closestX;
  const deltaZ = position.z - closestZ;
  const distSq = deltaX * deltaX + deltaZ * deltaZ;

  if (distSq >= radius * radius) {
    return false;
  }

  if (distSq > 1e-8) {
    const distance = Math.sqrt(distSq);
    const pushOut = radius - distance;
    position.x += (deltaX / distance) * pushOut;
    position.z += (deltaZ / distance) * pushOut;
    return true;
  }

  // 圆心恰好落入盒内（极端大步进保护）：沿最近逃逸边推出
  const distLeft = Math.abs(position.x - box.minX);
  const distRight = Math.abs(box.maxX - position.x);
  const distBottom = Math.abs(position.z - box.minZ);
  const distTop = Math.abs(box.maxZ - position.z);
  const minDist = Math.min(distLeft, distRight, distBottom, distTop);

  if (minDist === distLeft) {
    position.x = box.minX - radius;
  } else if (minDist === distRight) {
    position.x = box.maxX + radius;
  } else if (minDist === distBottom) {
    position.z = box.minZ - radius;
  } else {
    position.z = box.maxZ + radius;
  }
  return true;
}

/**
 * 创建钢骨村建筑碰撞、门扇交互与室内外氛围滞回编排器。
 */
export function createBuildingCollisionAndZoneSystem() {
  /** @type {Map<string, object>} */
  const buildingsById = new Map();
  /** @type {Map<string, object>} */
  const doorsByOpeningId = new Map();
  // 持久记录已开启/已解锁门扇，跨区块重加载后保持预期状态（TC-IO-05）
  const persistentOpenDoorIds = new Set();
  // 东村口门控大门（受 FLAG_VILLAGE_EXIT_UNLOCKED 控制）、广场 Prefab 障碍与村外可攀爬观测台
  let eastExitGateUnlocked = false;
  let eastExitGateRuntime = null;
  let plazaObstaclesRuntime = [];
  let perimeterSegmentsRuntime = [];
  let currentSteelboneOrigin = { x: 0, z: 0 };
  /** @type {Map<string, object>} */
  const exteriorPlatformsByChunk = new Map();

  // v0.2.3.0：接入 FTEngine physics-kit 静态墙体射线物理世界与 ai-kit 0.5m 精度 A* 导航网格
  let physicsWorld = createPhysicsWorldAdapter({ spatialCellSizeMeters: 8.0 });
  let navGrid = null;
  const NAV_CELL_SIZE_METERS = 0.5;

  function rebuildPhysicsAndNavGrid(originX, originZ) {
    physicsWorld?.dispose?.();
    physicsWorld = createPhysicsWorldAdapter({ spatialCellSizeMeters: 8.0 });
    navGrid = createNavigationGrid({
      width: 200,
      height: 200,
      cellSizeMeters: NAV_CELL_SIZE_METERS,
      originX,
      originZ,
    });

    let wallSeq = 0;
    const registerStaticWall = (idPrefix, box, padNav = 0.14) => {
      if (!box) return;
      const minY = Number(box.minY ?? 0);
      const maxY = Number(box.maxY ?? 3.2);
      physicsWorld.addStaticCollider({
        id: `${idPrefix}_${wallSeq++}`,
        shape: createAabbShape(
          { x: box.minX, y: minY, z: box.minZ },
          { x: box.maxX, y: maxY, z: box.maxZ }
        ),
        layerMask: 1,
      });
      if (minY < 1.6 && maxY > 0.25) {
        navGrid.setRectCostWorld(
          box.minX - padNav,
          box.maxX + padNav,
          box.minZ - padNav,
          box.maxZ + padNav,
          NAV_CELL_BLOCKED
        );
      }
    };

    for (const building of buildingsById.values()) {
      for (const wallSeg of building.wallSegments) {
        registerStaticWall(`wall_${building.buildingId}`, wallSeg, 0.12);
      }
      for (const obs of building.interiorObstacles) {
        // 内部承重柱/隔墙/货架均写入导航网格防穿障；仅高隔墙/实柱写入视线物理层
        const minY = Number(obs.minY ?? 0);
        const maxY = Number(obs.maxY ?? 1.8);
        if (minY < 1.6 && maxY > 0.25) {
          navGrid.setRectCostWorld(
            obs.minX - 0.18,
            obs.maxX + 0.18,
            obs.minZ - 0.18,
            obs.maxZ + 0.18,
            NAV_CELL_BLOCKED
          );
        }
        if ((obs.id && (obs.id.includes('partition') || obs.id.includes('pillar'))) || maxY >= 2.2) {
          physicsWorld.addStaticCollider({
            id: `obs_${obs.id || wallSeq++}`,
            shape: createAabbShape(
              { x: obs.minX, y: minY, z: obs.minZ },
              { x: obs.maxX, y: maxY, z: obs.maxZ }
            ),
            layerMask: 1,
          });
        }
      }
      // 阻断未开启的门洞（如 B04_EAST_ONEWAY_DOOR 锁定暗门与未开防爆门），保证 A* 严绕常开正门（如 B04_NORTH_MAIN_DOOR）
      for (const door of building.openings) {
        if (door.doorBox && isDoorBlocking(door, false)) {
          navGrid.setRectCostWorld(
            door.doorBox.minX - 0.1,
            door.doorBox.maxX + 0.1,
            door.doorBox.minZ - 0.1,
            door.doorBox.maxZ + 0.1,
            NAV_CELL_BLOCKED
          );
        }
      }
    }

    for (const obs of plazaObstaclesRuntime) {
      const minY = Number(obs.minY ?? 0);
      const maxY = Number(obs.maxY ?? 1.2);
      if (minY < 1.6 && maxY > 0.2) {
        navGrid.setRectCostWorld(
          obs.minX - 0.15,
          obs.maxX + 0.15,
          obs.minZ - 0.15,
          obs.maxZ + 0.15,
          NAV_CELL_BLOCKED
        );
      }
      if (obs.id && (obs.id.startsWith('east_gate_wing') || obs.id.startsWith('b05_real_leg'))) {
        physicsWorld.addStaticCollider({
          id: `wing_${obs.id}`,
          shape: createAabbShape(
            { x: obs.minX, y: minY, z: obs.minZ },
            { x: obs.maxX, y: maxY, z: obs.maxZ }
          ),
          layerMask: 1,
        });
      }
    }

    if (eastExitGateRuntime && !eastExitGateUnlocked) {
      const gb = eastExitGateRuntime.blockingBox;
      navGrid.setRectCostWorld(gb.minX - 0.15, gb.maxX + 0.15, gb.minZ - 0.1, gb.maxZ + 0.1, NAV_CELL_BLOCKED);
    }

    // v0.2.4.0：将钢骨村四面 9 段围合边界写入 physicsWorld 与 ai-kit 导航网格，彻底防止越界与穿障寻路
    for (const seg of perimeterSegmentsRuntime) {
      if (!seg) continue;
      const minY = Number(seg.minY ?? 0);
      const maxY = Number(seg.maxY ?? 2.8);
      physicsWorld.addStaticCollider({
        id: `perim_${seg.id}`,
        shape: createAabbShape(
          { x: seg.minX, y: minY, z: seg.minZ },
          { x: seg.maxX, y: maxY, z: seg.maxZ }
        ),
        layerMask: 1,
      });
      navGrid.setRectCostWorld(
        seg.minX - 0.12,
        seg.maxX + 0.12,
        seg.minZ - 0.12,
        seg.maxZ + 0.12,
        NAV_CELL_BLOCKED
      );
    }
  }

  function syncNavGridDoorOpen(door) {
    if (!navGrid || !door?.doorBox) return;
    navGrid.setRectCostWorld(
      door.doorBox.minX - 0.1,
      door.doorBox.maxX + 0.1,
      door.doorBox.minZ - 0.1,
      door.doorBox.maxZ + 0.1,
      NAV_CELL_WALKABLE_DEFAULT
    );
  }

  // ZoneAtmosphereVolume 运行期状态
  let activeBuildingId = null;
  let candidateBuildingId = null;
  let candidateStableSeconds = 0;
  let blendFactor = 0;
  let flashlightActive = false;
  let totalFlashlightToggleCount = 0;
  let activeAtmosphereTarget = OUTDOOR_STEELBONE_ATMOSPHERE;

  function loadSteelboneChunk(renderOrigin) {
    buildingsById.clear();
    doorsByOpeningId.clear();
    const ox = renderOrigin.x;
    const oz = renderOrigin.z;
    currentSteelboneOrigin = { x: ox, z: oz };

    for (const spec of STEELBONE_BUILDINGS) {
      const buildingRuntime = {
        buildingId: spec.buildingId,
        displayName: spec.displayName,
        riskTier: spec.riskTier,
        hideRoofWhenInside: spec.hideRoofWhenInside,
        safeNoEnemyLine: spec.safeNoEnemyLine,
        center: { x: spec.center.x + ox, z: spec.center.z + oz },
        outerBox: cloneBoxWithOffset(spec.outerBox, ox, oz),
        wallSegments: spec.wallSegments.map((seg) => cloneBoxWithOffset(seg, ox, oz)),
        interiorObstacles: spec.interiorObstacles.map((obs) => cloneBoxWithOffset(obs, ox, oz)),
        upperPlatform: spec.upperPlatform
          ? {
              ...cloneBoxWithOffset(spec.upperPlatform, ox, oz),
              floorY: spec.upperPlatform.floorY,
              rampBox: {
                ...cloneBoxWithOffset(spec.upperPlatform.rampBox, ox, oz),
                startX: spec.upperPlatform.rampBox.startX + ox,
                endX: spec.upperPlatform.rampBox.endX + ox,
                startY: spec.upperPlatform.rampBox.startY,
                endY: spec.upperPlatform.rampBox.endY,
              },
            }
          : null,
        zoneVolume: {
          interiorBox: cloneBoxWithOffset(spec.zoneVolume.interiorBox, ox, oz),
          bufferMarginMeters: spec.zoneVolume.bufferMarginMeters,
          atmosphere: spec.zoneVolume.atmosphere,
        },
        ambientLights: spec.ambientLights.map((light) => ({
          ...light,
          position: { x: light.localPos.x + ox, y: light.localPos.y, z: light.localPos.z + oz },
        })),
        openings: [],
      };

      for (const opening of spec.openings) {
        const alreadyOpened = persistentOpenDoorIds.has(opening.openingId);
        const doorRuntime = {
          openingId: opening.openingId,
          buildingId: spec.buildingId,
          side: opening.side,
          doorType: opening.doorType,
          displayName: opening.displayName,
          width: opening.width,
          height: opening.height,
          openDurationSeconds: opening.openDurationSeconds,
          state: alreadyOpened ? 'OPEN' : opening.initialState,
          openElapsedSeconds: alreadyOpened ? opening.openDurationSeconds : 0,
          openRatio: alreadyOpened || opening.initialState === 'OPEN' ? 1 : 0,
          doorBox: cloneBoxWithOffset(opening.doorBox, ox, oz),
          interactPoint: {
            x: opening.interactPoint.x + ox,
            y: Number(opening.interactPoint.y || 0) + Number(spec.baseY || 0),
            z: opening.interactPoint.z + oz,
          },
          totalOpenTriggerCount: 0,
        };
        buildingRuntime.openings.push(doorRuntime);
        doorsByOpeningId.set(doorRuntime.openingId, doorRuntime);
      }

      buildingsById.set(buildingRuntime.buildingId, buildingRuntime);
    }

    // 加载东村口隔离门控大门（随原点漂移同步平移）
    eastExitGateRuntime = {
      id: STEELBONE_EAST_EXIT_GATE.id,
      displayName: STEELBONE_EAST_EXIT_GATE.displayName,
      position: {
        x: STEELBONE_EAST_EXIT_GATE.position.x + ox,
        y: 0,
        z: STEELBONE_EAST_EXIT_GATE.position.z + oz,
      },
      blockingBox: cloneBoxWithOffset(STEELBONE_EAST_EXIT_GATE.blockingBox, ox, oz),
      interactPoint: {
        x: STEELBONE_EAST_EXIT_GATE.interactPoint.x + ox,
        y: 0,
        z: STEELBONE_EAST_EXIT_GATE.interactPoint.z + oz,
      },
    };

    // 加载广场 Prefab 静态碰撞体、老石井/中央大灶碰撞柱、外圈 17 栋阶梯民居简化 AABB、3 道马蹄断崖防穿边界、东门翼墙、烟火小件与 B05 搜刮箱
    plazaObstaclesRuntime = [
      ...STEELBONE_PLAZA_OBSTACLES.map((obs) => cloneBoxWithOffset(obs, ox, oz)),
      cloneBoxWithOffset(VILLAGE_SOUL_LANDMARKS.oldStoneWell.collider, ox, oz),
      cloneBoxWithOffset(VILLAGE_SOUL_LANDMARKS.communalStove.collider, ox, oz),
      ...OUTER_VILLAGE_HOUSES_H01_H17.map((house) => cloneBoxWithOffset(house.collider, ox, oz)),
      ...CLIFF_BOUNDARY_COLLIDERS.map((cliffBox) => cloneBoxWithOffset(cliffBox, ox, oz)),
      ...STEELBONE_EAST_GATE_WINGS.map((wing) => cloneBoxWithOffset(wing, ox, oz)),
      ...STEELBONE_LIVING_PROPS.map((prop) => cloneBoxWithOffset(prop.colliderBox, ox, oz)),
      ...STEELBONE_B05_CRATE_COLLIDERS.map((crateBox) => cloneBoxWithOffset(crateBox, ox, oz)),
      ...B05_REAL_WATCHTOWER_COLLIDERS.map((legBox) => cloneBoxWithOffset(legBox, ox, oz)),
    ];

    // v0.2.4.0：加载四面围合 9 段边界碰撞体（支持 scene.json 覆盖与 FTEditor 实时更新）
    perimeterSegmentsRuntime = STEELBONE_PERIMETER_SEGMENTS.map((seg) => cloneBoxWithOffset(seg, ox, oz));

    rebuildPhysicsAndNavGrid(ox, oz);
  }

  function unloadSteelboneChunk() {
    buildingsById.clear();
    doorsByOpeningId.clear();
    eastExitGateRuntime = null;
    plazaObstaclesRuntime = [];
    perimeterSegmentsRuntime = [];
    navGrid = null;
    physicsWorld?.dispose?.();
    physicsWorld = createPhysicsWorldAdapter({ spatialCellSizeMeters: 8.0 });
  }

  /**
   * 同步 steelbone_village.scene.json 或 ?ftEditor=1 中编辑后的 PERIM_* 围合段至碰撞与导航网格。
   */
  function applyScenePerimeterObjects(sceneObjects = []) {
    if (!Array.isArray(sceneObjects) || buildingsById.size === 0) return 0;
    const perimObjs = sceneObjects.filter((obj) => obj && typeof obj.id === 'string' && obj.id.startsWith('PERIM_'));
    if (perimObjs.length === 0) return 0;
    const ox = currentSteelboneOrigin.x;
    const oz = currentSteelboneOrigin.z;
    const nextList = [];
    for (const obj of perimObjs) {
      const pos = obj.transform?.position || [0, 0, 0];
      const scale = obj.transform?.scale || [1, 1, 1];
      const baseSize = obj.size || obj.colliders?.[0]?.size || [1, 2.5, 1];
      const sx = Math.max(0.2, Math.abs(Number(baseSize[0] || 1) * Number(scale[0] ?? 1)));
      const sy = Math.max(0.2, Math.abs(Number(baseSize[1] || 2.5) * Number(scale[1] ?? 1)));
      const sz = Math.max(0.2, Math.abs(Number(baseSize[2] || 1) * Number(scale[2] ?? 1)));
      const cx = Number(pos[0] || 0) + ox;
      const cy = Number(pos[1] || 0);
      const cz = Number(pos[2] || 0) + oz;
      nextList.push({
        id: obj.id,
        label: obj.name || obj.id,
        minX: cx - sx * 0.5,
        maxX: cx + sx * 0.5,
        minY: cy,
        maxY: cy + sy,
        minZ: cz - sz * 0.5,
        maxZ: cz + sz * 0.5,
      });
    }
    perimeterSegmentsRuntime = nextList;
    rebuildPhysicsAndNavGrid(ox, oz);
    return nextList.length;
  }

  function updatePerimeterSegmentTransform(segmentId, transform = {}, baseSize = null) {
    const idx = perimeterSegmentsRuntime.findIndex((seg) => seg.id === segmentId);
    if (idx < 0) return false;
    const prev = perimeterSegmentsRuntime[idx];
    const ox = currentSteelboneOrigin.x;
    const oz = currentSteelboneOrigin.z;
    const refSpec = STEELBONE_PERIMETER_SEGMENTS.find((s) => s.id === segmentId);
    const sizeVec = baseSize || refSpec?.size || [prev.maxX - prev.minX, prev.maxY - prev.minY, prev.maxZ - prev.minZ];
    const pos = transform.position || [(prev.minX + prev.maxX) * 0.5 - ox, prev.minY, (prev.minZ + prev.maxZ) * 0.5 - oz];
    const scale = transform.scale || [1, 1, 1];
    const sx = Math.max(0.2, Math.abs(Number(sizeVec[0] || 1) * Number(scale[0] ?? 1)));
    const sy = Math.max(0.2, Math.abs(Number(sizeVec[1] || 2.5) * Number(scale[1] ?? 1)));
    const sz = Math.max(0.2, Math.abs(Number(sizeVec[2] || 1) * Number(scale[2] ?? 1)));
    const cx = Number(pos[0] || 0) + ox;
    const cy = Number(pos[1] || 0);
    const cz = Number(pos[2] || 0) + oz;
    perimeterSegmentsRuntime[idx] = {
      ...prev,
      minX: cx - sx * 0.5,
      maxX: cx + sx * 0.5,
      minY: cy,
      maxY: cy + sy,
      minZ: cz - sz * 0.5,
      maxZ: cz + sz * 0.5,
    };
    rebuildPhysicsAndNavGrid(ox, oz);
    return true;
  }

  function registerExteriorPlatform(chunkKey, platformBox, renderOrigin) {
    if (!platformBox) return;
    exteriorPlatformsByChunk.set(chunkKey, cloneBoxWithOffset(platformBox, renderOrigin.x, renderOrigin.z));
  }

  function unregisterExteriorPlatform(chunkKey) {
    exteriorPlatformsByChunk.delete(chunkKey);
  }

  function setEastExitGateUnlocked(unlocked) {
    eastExitGateUnlocked = Boolean(unlocked);
    if (navGrid && eastExitGateRuntime) {
      const gb = eastExitGateRuntime.blockingBox;
      navGrid.setRectCostWorld(
        gb.minX - 0.15,
        gb.maxX + 0.15,
        gb.minZ - 0.1,
        gb.maxZ + 0.1,
        eastExitGateUnlocked ? NAV_CELL_WALKABLE_DEFAULT : NAV_CELL_BLOCKED
      );
    }
  }

  function translateAllByOffset(deltaX, deltaZ) {
    currentSteelboneOrigin.x += deltaX;
    currentSteelboneOrigin.z += deltaZ;
    physicsWorld?.applyOriginShift?.(deltaX, 0, deltaZ);
    navGrid?.applyOriginShift?.(deltaX, 0, deltaZ);
    if (eastExitGateRuntime) {
      eastExitGateRuntime.position.x += deltaX;
      eastExitGateRuntime.position.z += deltaZ;
      eastExitGateRuntime.interactPoint.x += deltaX;
      eastExitGateRuntime.interactPoint.z += deltaZ;
      translateBoxInPlace(eastExitGateRuntime.blockingBox, deltaX, deltaZ);
    }
    for (const obs of plazaObstaclesRuntime) {
      translateBoxInPlace(obs, deltaX, deltaZ);
    }
    for (const seg of perimeterSegmentsRuntime) {
      translateBoxInPlace(seg, deltaX, deltaZ);
    }
    for (const platform of exteriorPlatformsByChunk.values()) {
      translateBoxInPlace(platform, deltaX, deltaZ);
    }
    for (const building of buildingsById.values()) {
      building.center.x += deltaX;
      building.center.z += deltaZ;
      translateBoxInPlace(building.outerBox, deltaX, deltaZ);
      for (const seg of building.wallSegments) translateBoxInPlace(seg, deltaX, deltaZ);
      for (const obs of building.interiorObstacles) translateBoxInPlace(obs, deltaX, deltaZ);
      if (building.upperPlatform) {
        translateBoxInPlace(building.upperPlatform, deltaX, deltaZ);
        translateBoxInPlace(building.upperPlatform.rampBox, deltaX, deltaZ);
        building.upperPlatform.rampBox.startX += deltaX;
        building.upperPlatform.rampBox.endX += deltaX;
      }
      translateBoxInPlace(building.zoneVolume.interiorBox, deltaX, deltaZ);
      for (const light of building.ambientLights) {
        light.position.x += deltaX;
        light.position.z += deltaZ;
      }
      for (const door of building.openings) {
        translateBoxInPlace(door.doorBox, deltaX, deltaZ);
        door.interactPoint.x += deltaX;
        door.interactPoint.z += deltaZ;
      }
    }
  }

  function isDoorBlocking(door, isPlayerRolling = false) {
    if (!door.doorBox) {
      return false;
    }
    if (door.doorType === 'window_vault') {
      // 北侧破窗允许玩家翻滚直接穿过，普通步行仍受 0.5m 窗槛阻挡（按 E 也可翻越）
      return !isPlayerRolling;
    }
    if (door.state === 'OPEN') {
      return false;
    }
    // 门未旋开到 72% 前门洞 AABB 持续阻挡，防止 TC-IO-02 翻滚斜卡门缝
    return door.openRatio < 0.72;
  }

  /**
   * 探针查询给定 (x, z, currentY) 脚下的可达地面高度 floorY（四端同源 sampleSteelboneTerrainY + B05 斜坡/哨台）。
   */
  function resolveWalkableFloorY(x, z, currentY = 0, stepHeightMeters = 0.65) {
    const localX = x - currentSteelboneOrigin.x;
    const localZ = z - currentSteelboneOrigin.z;
    let bestFloorY = sampleSteelboneTerrainY(localX, localZ, currentY);

    // 1) 村外可攀爬变电站/集装箱顶部
    for (const extPlatform of exteriorPlatformsByChunk.values()) {
      const insideExt =
        x >= extPlatform.minX &&
        x <= extPlatform.maxX &&
        z >= extPlatform.minZ &&
        z <= extPlatform.maxZ;
      if (insideExt && currentY >= extPlatform.floorY - Math.max(1.1, stepHeightMeters)) {
        if (extPlatform.floorY > bestFloorY) {
          bestFloorY = extPlatform.floorY;
        }
      }
    }

    // 2) B05 哨塔西斜坡 (+0.60 -> +4.16m) 与二层开放哨台 (floorY = 4.16m)
    const b05 = buildingsById.get('B05');
    if (b05 && b05.upperPlatform) {
      const up = b05.upperPlatform;
      const ramp = up.rampBox;
      const inRamp = x >= ramp.minX && x <= ramp.maxX && z >= ramp.minZ && z <= ramp.maxZ;
      const inUpperXZ = x >= up.minX && x <= up.maxX && z >= up.minZ && z <= up.maxZ;

      if (inRamp && currentY >= ramp.startY - 0.35) {
        const t = clampScalar(
          (x - ramp.startX) / Math.max(0.1, ramp.endX - ramp.startX),
          0,
          1
        );
        const rampY = ramp.startY + (ramp.endY - ramp.startY) * t;
        // 决策 #91：严控单步抬升 <= 0.34m，彻底防止地面绕塔侧面被高段斜坡瞬移抬升
        if (rampY <= currentY + Math.min(0.34, Math.max(0.25, stepHeightMeters)) && rampY > bestFloorY) {
          bestFloorY = rampY;
        }
      }
      if (inUpperXZ && currentY >= up.floorY - 0.85) {
        if (up.floorY > bestFloorY) {
          bestFloorY = up.floorY;
        }
      }
    }

    return bestFloorY;
  }

  /**
   * 求解角色或敌人在建筑群中的 2.5D 碰撞（含 B05 斜坡与二层哨台高度），采用 2 次迭代切向滑移防卡死。
   */
  function resolveEntityMovement(entityPosition, radius = PLAYER_COLLISION_RADIUS_METERS, options = {}) {
    const isRolling = Boolean(options.isRolling);
    const isEnemy = Boolean(options.isEnemy);
    const allowFreeFall = Boolean(options.allowFreeFall);

    // 1) 若处于攀爬/翻越中（y 由梯子状态机接管）则跳过地面高度重置
    if (options.isClimbing) {
      return;
    }

    // 1.1) 检查是否位于村外可攀爬变电站/集装箱观测台顶部
    if (!isEnemy) {
      for (const extPlatform of exteriorPlatformsByChunk.values()) {
        const insideExt =
          entityPosition.x >= extPlatform.minX &&
          entityPosition.x <= extPlatform.maxX &&
          entityPosition.z >= extPlatform.minZ &&
          entityPosition.z <= extPlatform.maxZ;
        if (insideExt && entityPosition.y >= extPlatform.floorY - 1.1) {
          if (!allowFreeFall || entityPosition.y <= extPlatform.floorY + 0.35) {
            entityPosition.y = extPlatform.floorY;
          }
          return;
        }
      }
    }

    // 1.2) 若启用 B05 二层哨台/斜坡高度，检查是否位于斜坡或二层甲板
    let onUpperDeck = false;
    const b05 = buildingsById.get('B05');
    if (b05 && b05.upperPlatform && !isEnemy) {
      const up = b05.upperPlatform;
      const ramp = up.rampBox;
      const inRamp =
        entityPosition.x >= ramp.minX &&
        entityPosition.x <= ramp.maxX &&
        entityPosition.z >= ramp.minZ &&
        entityPosition.z <= ramp.maxZ;
      const inUpperXZ =
        entityPosition.x >= up.minX &&
        entityPosition.x <= up.maxX &&
        entityPosition.z >= up.minZ &&
        entityPosition.z <= up.maxZ;

      if (inRamp && entityPosition.y >= ramp.startY - 0.35) {
        const t = clampScalar((entityPosition.x - ramp.startX) / Math.max(0.1, ramp.endX - ramp.startX), 0, 1);
        const rampY = ramp.startY + (ramp.endY - ramp.startY) * t;
        const deltaToRamp = rampY - entityPosition.y;
        // 决策 #91（B05 绕塔零瞬移根治）：单步高差 > 0.34m 时绝不把地面角色瞬移到斜坡高段或塔顶，改作侧面实体切向推离
        if (deltaToRamp <= 0.34 && (!allowFreeFall || Math.abs(deltaToRamp) <= 0.85 || deltaToRamp >= -0.34)) {
          entityPosition.y = rampY;
          if (entityPosition.y > 2.6) {
            onUpperDeck = true;
          }
        } else if (deltaToRamp > 0.34) {
          resolveCircleVsAabbXZ(entityPosition, radius, {
            minX: ramp.startX + 0.5,
            maxX: ramp.maxX,
            minZ: ramp.minZ,
            maxZ: ramp.maxZ,
          });
          if (!allowFreeFall) {
            entityPosition.y = sampleSteelboneTerrainY(
              entityPosition.x - currentSteelboneOrigin.x,
              entityPosition.z - currentSteelboneOrigin.z,
              entityPosition.y
            );
          }
        }
      } else if (inUpperXZ && entityPosition.y >= up.floorY - 0.85) {
        if (!allowFreeFall || entityPosition.y <= up.floorY + 0.35) {
          entityPosition.y = up.floorY;
        }
        onUpperDeck = true;
      } else if (!allowFreeFall) {
        const terrainY = sampleSteelboneTerrainY(
          entityPosition.x - currentSteelboneOrigin.x,
          entityPosition.z - currentSteelboneOrigin.z,
          entityPosition.y
        );
        entityPosition.y = terrainY;
      }
    } else if (!allowFreeFall && (entityPosition.y || 0) > -3.0) {
      entityPosition.y = sampleSteelboneTerrainY(
        entityPosition.x - currentSteelboneOrigin.x,
        entityPosition.z - currentSteelboneOrigin.z,
        entityPosition.y
      );
    }

    // 2) 若在 B05 二层开放哨台：允许从北缘（开放跳台）及西侧斜坡/铁梯口自然走落触发真实重力 FALL（根治 QA G-04 高台空气墙卡死），仅挡东侧与南侧低护栏
    if (onUpperDeck && b05 && b05.upperPlatform) {
      const up = b05.upperPlatform;
      const margin = radius + 0.15;
      if (entityPosition.x > up.maxX - margin) entityPosition.x = up.maxX - margin;
      if (entityPosition.z < up.minZ + margin) entityPosition.z = up.minZ + margin;
      // 北缘 (maxZ) 与西侧斜坡口/北移铁梯口 (z≈29.2) 开放，支持直接走落/攀梯进出体验下落与落地动作
      const rampBaseZ = up.rampBox.minZ;
      const atWestRampOpening =
        entityPosition.z >= rampBaseZ - 0.3 && entityPosition.z <= up.rampBox.maxZ + 0.6;
      const atWestLadderOpening =
        entityPosition.z >= up.minZ + 7.2 && entityPosition.z <= up.maxZ - 0.3;
      if (!atWestRampOpening && !atWestLadderOpening && entityPosition.x < up.minX + margin) {
        entityPosition.x = up.minX + margin;
      }
      // B05 二层平台专属 Prefab 碰撞体（如三脚架望远镜 minY>=2.5）防穿模
      for (const plazaObs of plazaObstaclesRuntime) {
        if ((plazaObs.minY ?? 0) >= 2.2) {
          resolveCircleVsAabbXZ(entityPosition, radius, plazaObs);
        }
      }
      return;
    }

    // 2.2) 若处于 B05 高空明显离地空中下落状态（高于当前地形 2.4m），跳过地面层矮障碍/内墙碰撞避免半空卡墙
    const localTerrainAtEntity = sampleSteelboneTerrainY(
      entityPosition.x - currentSteelboneOrigin.x,
      entityPosition.z - currentSteelboneOrigin.z,
      entityPosition.y
    );
    if (allowFreeFall && entityPosition.y > localTerrainAtEntity + 2.4) {
      return;
    }

    // 2.5) 东村口门控隔离栅栏（未完成张远抵达与辞坟解锁前禁止徒步穿过）
    if (eastExitGateRuntime && !eastExitGateUnlocked && !isEnemy) {
      resolveCircleVsAabbXZ(entityPosition, radius, eastExitGateRuntime.blockingBox);
    }

    // 2.55) 广场 Prefab 障碍（如篝火石圈、地面烟火气小件与东门翼墙，按 minY/maxY 分层防误撞二层三脚架）
    for (const plazaObs of plazaObstaclesRuntime) {
      const entityY = entityPosition.y || 0;
      const obsMinY = plazaObs.minY ?? 0;
      const obsMaxY = plazaObs.maxY ?? 2.0;
      if (entityY + 1.4 > obsMinY && entityY < obsMaxY) {
        resolveCircleVsAabbXZ(entityPosition, radius, plazaObs);
      }
    }

    // 2.58) v0.2.4.0：四面完整围合边界 9 段（PERIM_*，2 次迭代确保角落冲刺/翻滚 100% 无法越界漏出）
    for (let pIter = 0; pIter < 2; pIter += 1) {
      for (const seg of perimeterSegmentsRuntime) {
        const entityY = entityPosition.y || 0;
        const segMinY = seg.minY ?? 0;
        const segMaxY = seg.maxY ?? 3.0;
        if (entityY + 1.4 > segMinY && entityY < segMaxY) {
          resolveCircleVsAabbXZ(entityPosition, radius, seg);
        }
      }
    }

    // 2.6) 村外观测台底箱体碰撞（站在地面时不可穿入变电站/集装箱）
    for (const extPlatform of exteriorPlatformsByChunk.values()) {
      if ((entityPosition.y || 0) < extPlatform.floorY - 0.5) {
        resolveCircleVsAabbXZ(entityPosition, radius, extPlatform);
      }
    }

    // 3) 地面层：2 次迭代切向滑出全部墙体、关闭门扇与室内障碍 AABB
    for (let iteration = 0; iteration < 2; iteration += 1) {
      for (const building of buildingsById.values()) {
        // 快速包围盒粗剔除（留 2.5m 边距容纳安全屋门外禁入线）
        if (
          entityPosition.x < building.outerBox.minX - 2.6 ||
          entityPosition.x > building.outerBox.maxX + 2.6 ||
          entityPosition.z < building.outerBox.minZ - 2.6 ||
          entityPosition.z > building.outerBox.maxZ + 2.6
        ) {
          continue;
        }

        // 敌怪不得追进 B01/B02 安全屋，在门外安全线止步（防止卡门堵杀）
        if (isEnemy && building.safeNoEnemyLine) {
          const expandedSafeBox = {
            minX: building.outerBox.minX - 0.8,
            maxX: building.outerBox.maxX + 0.8,
            minZ: building.outerBox.minZ - 0.8,
            maxZ: building.outerBox.maxZ + 0.8,
          };
          resolveCircleVsAabbXZ(entityPosition, radius, expandedSafeBox);
          continue;
        }

        for (const wallSeg of building.wallSegments) {
          resolveCircleVsAabbXZ(entityPosition, radius, wallSeg);
        }
        for (const obstacle of building.interiorObstacles) {
          resolveCircleVsAabbXZ(entityPosition, radius, obstacle);
        }
        for (const door of building.openings) {
          if (isDoorBlocking(door, isRolling)) {
            resolveCircleVsAabbXZ(entityPosition, radius, door.doorBox);
          }
        }
      }
    }
  }

  /**
   * 检测玩家附近的交互门/破窗（返回提示文案与是否可交互）。
   */
  function findNearestInteractableDoor(playerPosition) {
    const playerY = Number(playerPosition?.y ?? 0);
    // SP-52：地下室 (y = -6.0m) 与地上建筑门扇严格垂直隔离，绝不跨层串出地上防爆门提示
    if (playerY <= -2.2) {
      return null;
    }

    let bestDoor = null;
    let bestDistSq = 2.6 * 2.6;

    for (const door of doorsByOpeningId.values()) {
      if (door.doorType === 'always_open' || door.state === 'OPEN') {
        continue;
      }
      const doorY = Number(door.interactPoint?.y ?? 0);
      if (Math.abs(playerY - doorY) > 2.4) {
        continue;
      }
      const dx = playerPosition.x - door.interactPoint.x;
      const dz = playerPosition.z - door.interactPoint.z;
      const distSq = dx * dx + dz * dz;
      if (distSq > bestDistSq) {
        continue;
      }
      bestDistSq = distSq;
      bestDoor = door;
    }

    if (!bestDoor) {
      return null;
    }

    if (bestDoor.state === 'OPENING') {
      return {
        door: bestDoor,
        disabled: true,
        promptText: `正在开启 ${bestDoor.displayName}...`,
      };
    }

    if (bestDoor.doorType === 'one_way_inside_east') {
      const b04 = buildingsById.get('B04');
      const isInsideB04 = b04 && playerPosition.x < b04.outerBox.maxX - 0.2;
      if (!isInsideB04) {
        return {
          door: bestDoor,
          disabled: true,
          promptText: `${bestDoor.displayName}（从内部反锁，需绕行北门进入拔闩）`,
        };
      }
      return {
        door: bestDoor,
        disabled: false,
        promptText: `[E] 从内部拔闩解锁 ${bestDoor.displayName}`,
      };
    }

    if (bestDoor.doorType === 'window_vault') {
      return {
        door: bestDoor,
        disabled: false,
        promptText: `[E] / [Space] 翻越 ${bestDoor.displayName}`,
      };
    }

    return {
      door: bestDoor,
      disabled: false,
      promptText: `[E] 推开 ${bestDoor.displayName}`,
    };
  }

  /**
   * 尝试交互开启门扇或翻越破窗（B01 推门 1.1s 严格不可重入，对齐 TC-IO-02）。
   */
  function tryInteractDoor(playerPosition, explicitOpeningId = null) {
    let targetDoor = null;
    if (explicitOpeningId) {
      targetDoor = doorsByOpeningId.get(explicitOpeningId) || null;
    } else {
      const prompt = findNearestInteractableDoor(playerPosition);
      if (!prompt || prompt.disabled) {
        return { triggered: false, reason: prompt?.disabled ? 'locked_or_busy' : 'none' };
      }
      targetDoor = prompt.door;
    }

    if (!targetDoor) {
      return { triggered: false, reason: 'not_found' };
    }

    // 不可重入防竞态：正在开门或已完全打开则直接忽略
    if (targetDoor.state === 'OPENING' || targetDoor.state === 'OPEN') {
      return { triggered: false, reason: 'already_opening_or_open', door: targetDoor };
    }

    if (targetDoor.doorType === 'one_way_inside_east') {
      const b04 = buildingsById.get('B04');
      const isInsideB04 = b04 && playerPosition.x < b04.outerBox.maxX - 0.2;
      if (!isInsideB04) {
        return { triggered: false, reason: 'locked_from_outside', door: targetDoor };
      }
      targetDoor.state = 'OPENING';
      targetDoor.openElapsedSeconds = 0;
      targetDoor.totalOpenTriggerCount += 1;
      persistentOpenDoorIds.add(targetDoor.openingId);
      syncNavGridDoorOpen(targetDoor);
      return { triggered: true, action: 'unlock_one_way', door: targetDoor };
    }

    if (targetDoor.doorType === 'window_vault') {
      // 将玩家平滑越过北墙破窗到另一侧 1.1m 处
      const vaultTargetZ =
        playerPosition.z < targetDoor.interactPoint.z
          ? targetDoor.interactPoint.z + 1.15
          : targetDoor.interactPoint.z - 1.15;
      playerPosition.x = targetDoor.interactPoint.x;
      playerPosition.z = vaultTargetZ;
      targetDoor.totalOpenTriggerCount += 1;
      return { triggered: true, action: 'window_vault', door: targetDoor };
    }

    // B01 防爆门：1.1s 不可重入旋开
    targetDoor.state = 'OPENING';
    targetDoor.openElapsedSeconds = 0;
    targetDoor.totalOpenTriggerCount += 1;
    persistentOpenDoorIds.add(targetDoor.openingId);
    syncNavGridDoorOpen(targetDoor);
    return { triggered: true, action: 'open_blast_door', door: targetDoor };
  }

  /**
   * 每帧推进门扇动画与 ZoneAtmosphereVolume 滞回/阻尼插值（TC-IO-01）。
   */
  function update(deltaSeconds, playerPosition) {
    const safeDelta = clampScalar(deltaSeconds, 0, 0.05);

    // 1) 推进开启中的门扇
    for (const door of doorsByOpeningId.values()) {
      if (door.state === 'OPENING') {
        door.openElapsedSeconds += safeDelta;
        const duration = Math.max(0.05, door.openDurationSeconds);
        door.openRatio = clampScalar(door.openElapsedSeconds / duration, 0, 1);
        if (door.openRatio >= 1) {
          door.state = 'OPEN';
          door.openRatio = 1;
        }
      }
    }

    // 2) 检测当前所处室内体积（含 0.3s 滞回防门框 10Hz 抽搐切换）
    let detectedBuildingId = null;
    for (const building of buildingsById.values()) {
      const box = building.zoneVolume.interiorBox;
      if (
        playerPosition.x >= box.minX &&
        playerPosition.x <= box.maxX &&
        playerPosition.y >= box.minY - 0.2 &&
        playerPosition.y <= box.maxY &&
        playerPosition.z >= box.minZ &&
        playerPosition.z <= box.maxZ
      ) {
        detectedBuildingId = building.buildingId;
        break;
      }
    }

    if (detectedBuildingId !== activeBuildingId) {
      if (detectedBuildingId === candidateBuildingId) {
        candidateStableSeconds += safeDelta;
        if (candidateStableSeconds >= ZONE_HYSTERESIS_SECONDS) {
          activeBuildingId = detectedBuildingId;
          candidateStableSeconds = 0;
          if (activeBuildingId) {
            const building = buildingsById.get(activeBuildingId);
            if (building) {
              activeAtmosphereTarget = building.zoneVolume.atmosphere;
            }
          }
        }
      } else {
        candidateBuildingId = detectedBuildingId;
        candidateStableSeconds = 0;
      }
    } else {
      candidateBuildingId = activeBuildingId;
      candidateStableSeconds = 0;
    }

    // 3) 0.6s 阻尼过渡 blendFactor ∈ [0, 1]（0 = 完全室外，1 = 完全室内）
    const targetBlend = activeBuildingId ? 1 : 0;
    const blendSpeed = 1 / ZONE_DAMPING_DURATION_SECONDS;
    if (blendFactor < targetBlend) {
      blendFactor = Math.min(targetBlend, blendFactor + safeDelta * blendSpeed);
    } else if (blendFactor > targetBlend) {
      blendFactor = Math.max(targetBlend, blendFactor - safeDelta * blendSpeed);
    }

    if (blendFactor <= 0.001 && !activeBuildingId) {
      activeAtmosphereTarget = OUTDOOR_STEELBONE_ATMOSPHERE;
    }

    // 4) 手电滞回开关（>=0.45 开 / <=0.25 关），彻底杜绝门口狂响开关音效
    const targetWantsFlashlight = Boolean(activeBuildingId && activeAtmosphereTarget.flashlightEnabled);
    if (!flashlightActive && targetWantsFlashlight && blendFactor >= FLASHLIGHT_ON_THRESHOLD) {
      flashlightActive = true;
      totalFlashlightToggleCount += 1;
    } else if (flashlightActive && (!targetWantsFlashlight || blendFactor <= FLASHLIGHT_OFF_THRESHOLD)) {
      flashlightActive = false;
      totalFlashlightToggleCount += 1;
    }
  }

  /**
   * 纯射线遮挡检测（供 FTEngine v0.0.1.7 ThirdPersonFollowCamera 5 射线球体近似防穿墙调用）：
   * 检测 [角色躯干 -> 期望摄影机] 之间全部墙体、关闭门扇、室内承重柱/隔墙、未消隐屋顶与村外观测台，
   * 命中时返回最近碰撞距离 hitDistance（由相机控制器 1 帧即时切至角色侧碰撞点，绝不穿墙/隔墙看角色）。
   */
  function raycastCameraObstruction(lookOrigin, cameraDirectionUnit, maxDistanceMeters) {
    let closestHitDistance = null;

    const testBox = (box) => {
      if (!box) return;
      const limit = closestHitDistance !== null ? closestHitDistance : maxDistanceMeters;
      const hit = intersectRayAndAabb3D(lookOrigin, cameraDirectionUnit, box, limit);
      if (hit.hit && hit.distance > 0.08 && hit.distance < limit) {
        closestHitDistance = hit.distance;
      }
    };

    for (const building of buildingsById.values()) {
      // 1) 所有建筑实心围墙无论室内外一律参与相机遮挡检测（彻底修复进屋被墙/门楣遮挡）
      for (const wallSeg of building.wallSegments) {
        testBox(wallSeg);
      }
      // 2) 室内承重柱、隔墙与高货架（height >= 1.3m）参与相机遮挡检测，防镜头卡在柱后
      for (const obs of building.interiorObstacles) {
        if ((obs.maxY - obs.minY) >= 1.3) {
          testBox(obs);
        }
      }
      // 3) 关闭/旋开中的门扇
      for (const door of building.openings) {
        if (door.doorBox && isDoorBlocking(door, false)) {
          testBox(door.doorBox);
        }
      }
      // 4) 未消隐的屋顶板（如 B01 覆土掩体永久顶板，或玩家在室外看向屋顶时）
      const isRoofHidden =
        building.hideRoofWhenInside &&
        activeBuildingId === building.buildingId &&
        blendFactor >= ROOF_HIDE_BLEND_THRESHOLD;
      if (!isRoofHidden && building.outerBox) {
        const roofSlabBox = {
          minX: building.outerBox.minX - 0.25,
          maxX: building.outerBox.maxX + 0.25,
          minY: building.outerBox.maxY - 0.05,
          maxY: building.outerBox.maxY + 0.42,
          minZ: building.outerBox.minZ - 0.25,
          maxZ: building.outerBox.maxZ + 0.25,
        };
        testBox(roofSlabBox);
      }
    }

    // 5) 锁定态东村口隔离门、东门隔离翼墙与村外实体观测台箱体
    if (eastExitGateRuntime && !eastExitGateUnlocked && eastExitGateRuntime.blockingBox) {
      testBox(eastExitGateRuntime.blockingBox);
    }
    for (const plazaObs of plazaObstaclesRuntime) {
      if ((plazaObs.maxY - plazaObs.minY) >= 1.5) {
        testBox(plazaObs);
      }
    }
    for (const extPlatform of exteriorPlatformsByChunk.values()) {
      testBox(extPlatform);
    }

    return closestHitDistance !== null
      ? { hit: true, hitDistance: closestHitDistance }
      : null;
  }

  /**
   * SP-01 交互视线遮挡校验（禁止隔墙与门外 NPC / 容器交互）：
   * 检测 [pointA -> pointB] 在胸口高度 (+1.1m) 的线段是否被任意建筑实心围墙、关闭门扇、高隔墙或锁定东门阻断。
   */
  function hasLineOfSightBetweenPoints(pointA, pointB) {
    if (!pointA || !pointB) {
      return false;
    }
    const ay = Number(pointA.y || 0) + 1.1;
    const by = Number(pointB.y || 0) + 1.1;
    const dx = pointB.x - pointA.x;
    const dy = by - ay;
    const dz = pointB.z - pointA.z;
    const distance = Math.hypot(dx, dy, dz);
    if (distance <= 0.08) {
      return true;
    }

    const origin = { x: pointA.x, y: ay, z: pointA.z };
    const dir = { x: dx / distance, y: dy / distance, z: dz / distance };
    const maxRayDistance = Math.max(0.05, distance - 0.06);

    const isBlockedByBox = (box) => {
      if (!box) return false;
      const hit = intersectRayAndAabb3D(origin, dir, box, maxRayDistance);
      return Boolean(hit.hit && hit.distance > 0.02 && hit.distance < maxRayDistance);
    };

    for (const building of buildingsById.values()) {
      for (const wallSeg of building.wallSegments) {
        if (isBlockedByBox(wallSeg)) {
          return false;
        }
      }
      for (const obs of building.interiorObstacles) {
        if (obs.id && obs.id.includes('partition') && isBlockedByBox(obs)) {
          return false;
        }
      }
      for (const door of building.openings) {
        if (door.doorBox && isDoorBlocking(door, false) && isBlockedByBox(door.doorBox)) {
          return false;
        }
      }
    }

    if (eastExitGateRuntime && !eastExitGateUnlocked && isBlockedByBox(eastExitGateRuntime.blockingBox)) {
      return false;
    }
    for (const plazaObs of plazaObstaclesRuntime) {
      // 仅对东门隔离翼墙做视线阻断，避免 4 件烟火气交互小件被自身碰撞盒误挡无法弹出交互提示
      if (plazaObs.id && plazaObs.id.startsWith('east_gate_wing') && isBlockedByBox(plazaObs)) {
        return false;
      }
    }

    return true;
  }

  /**
   * 相机射线防穿墙回拉（兼容既有调用）：基于 raycastCameraObstruction 返回安全视距。
   */
  function computeCameraPullbackDistance(lookOrigin, cameraDirectionUnit, desiredDistanceMeters) {
    const minPullbackMeters = 1.2;
    const result = raycastCameraObstruction(lookOrigin, cameraDirectionUnit, desiredDistanceMeters);
    if (!result || !result.hit) {
      return desiredDistanceMeters;
    }
    return Math.max(minPullbackMeters, Math.min(desiredDistanceMeters, result.hitDistance - 0.25));
  }

  function getAtmosphereSnapshot() {
    const activeBuilding = activeBuildingId ? buildingsById.get(activeBuildingId) : null;
    const roofHiddenBuildingIds = [];
    if (activeBuilding && activeBuilding.hideRoofWhenInside && blendFactor >= ROOF_HIDE_BLEND_THRESHOLD) {
      roofHiddenBuildingIds.push(activeBuilding.buildingId);
    }

    return {
      activeBuildingId,
      activeBuildingName: activeBuilding ? activeBuilding.displayName : OUTDOOR_STEELBONE_ATMOSPHERE.displayName,
      blendFactor,
      flashlightActive,
      totalFlashlightToggleCount,
      roofHiddenBuildingIds,
      outdoor: OUTDOOR_STEELBONE_ATMOSPHERE,
      indoorTarget: activeAtmosphereTarget,
      targetCameraArmMeters:
        OUTDOOR_STEELBONE_ATMOSPHERE.cameraArmMeters +
        (activeAtmosphereTarget.cameraArmMeters - OUTDOOR_STEELBONE_ATMOSPHERE.cameraArmMeters) * blendFactor,
    };
  }

  /**
   * 决策 #38 反馈 #4：敌怪对玩家墙体视线阻断校验（基于 FTEngine physics-kit 空间网格射线 + 动态门扇）。
   * 严禁隔建筑墙体/隔墙/关闭门扇/锁定东门发起攻击或造成伤害。
   */
  function hasEnemyWallLineOfSight(fromPos, toPos) {
    if (!fromPos || !toPos) return false;
    const ay = Number(fromPos.y || 0) + 0.85;
    const by = Number(toPos.y || 0) + 0.85;
    const dx = toPos.x - fromPos.x;
    const dy = by - ay;
    const dz = toPos.z - fromPos.z;
    const distance = Math.hypot(dx, dy, dz);
    if (distance <= 0.12) return true;

    const dir = { x: dx / distance, y: dy / distance, z: dz / distance };
    const maxDist = Math.max(0.05, distance - 0.08);
    if (physicsWorld) {
      const hit = physicsWorld.raycast(
        { x: fromPos.x, y: ay, z: fromPos.z },
        dir,
        maxDist,
        { layerMask: 1 }
      );
      if (hit && hit.hit && hit.distance > 0.02 && hit.distance < maxDist) {
        return false;
      }
    }

    // 额外复核动态关闭门扇与锁定东大门
    const origin = { x: fromPos.x, y: ay, z: fromPos.z };
    for (const building of buildingsById.values()) {
      for (const door of building.openings) {
        if (door.doorBox && isDoorBlocking(door, false)) {
          const hit = intersectRayAndAabb3D(origin, dir, door.doorBox, maxDist);
          if (hit.hit && hit.distance > 0.02 && hit.distance < maxDist) {
            return false;
          }
        }
      }
    }
    if (eastExitGateRuntime && !eastExitGateUnlocked) {
      const hit = intersectRayAndAabb3D(origin, dir, eastExitGateRuntime.blockingBox, maxDist);
      if (hit.hit && hit.distance > 0.02 && hit.distance < maxDist) {
        return false;
      }
    }
    return true;
  }

  /**
   * 决策 #38 反馈 #4 & #5：基于 FTEngine ai-kit GridAStarAndFlowField 的 8 方向绕墙寻路（带边界微调防起终点贴墙卡格）。
   */
  function findNavigationPath(startPos, goalPos) {
    if (!startPos || !goalPos) return [];
    if (!navGrid) {
      return [{ x: goalPos.x, y: goalPos.y || 0, z: goalPos.z }];
    }

    const snapToWalkable = (pos) => {
      const g = navGrid.worldToGrid(pos.x, pos.z);
      if (navGrid.isWalkable(g.gx, g.gz)) return { x: pos.x, z: pos.z };
      for (let r = 1; r <= 5; r += 1) {
        let best = null;
        let bestDistSq = Infinity;
        for (let dz = -r; dz <= r; dz += 1) {
          for (let dx = -r; dx <= r; dx += 1) {
            if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
            const nx = g.gx + dx;
            const nz = g.gz + dz;
            if (!navGrid.isWalkable(nx, nz)) continue;
            const c = navGrid.gridToWorldCenter(nx, nz);
            const dSq = (c.x - pos.x) ** 2 + (c.z - pos.z) ** 2;
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              best = c;
            }
          }
        }
        if (best) return best;
      }
      return null;
    };

    const safeStart = snapToWalkable(startPos);
    const safeGoal = snapToWalkable(goalPos);
    if (!safeStart || !safeGoal) return [];

    const result = findGridAStarPath(navGrid, safeStart, safeGoal, { smoothPath: true });
    if (!result.found || !Array.isArray(result.path) || result.path.length === 0) {
      return [];
    }
    const waypoints = result.path.map((pt) => ({ x: pt.x, y: goalPos.y || 0, z: pt.z }));
    if (waypoints.length > 1) {
      waypoints.shift();
    }
    return waypoints;
  }

  return {
    buildingsById,
    doorsByOpeningId,
    persistentOpenDoorIds,
    getNavGrid: () => navGrid,
    getPhysicsWorld: () => physicsWorld,
    loadSteelboneChunk,
    unloadSteelboneChunk,
    registerExteriorPlatform,
    unregisterExteriorPlatform,
    setEastExitGateUnlocked,
    isEastExitGateUnlocked: () => eastExitGateUnlocked,
    getEastExitGate: () => eastExitGateRuntime,
    getPerimeterColliders: () => perimeterSegmentsRuntime.map((s) => ({ ...s })),
    applyScenePerimeterObjects,
    updatePerimeterSegmentTransform,
    translateAllByOffset,
    resolveWalkableFloorY,
    resolveEntityMovement,
    findNearestInteractableDoor,
    tryInteractDoor,
    update,
    raycastCameraObstruction,
    hasLineOfSightBetweenPoints,
    hasEnemyWallLineOfSight,
    findNavigationPath,
    computeCameraPullbackDistance,
    getAtmosphereSnapshot,
    getAllBuildings: () => Array.from(buildingsById.values()),
    getAllDoors: () => Array.from(doorsByOpeningId.values()),
  };
}
