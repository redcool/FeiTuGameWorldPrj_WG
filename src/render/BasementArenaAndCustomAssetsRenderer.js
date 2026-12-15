// BasementArenaAndCustomAssetsRenderer.js — 《废土中的正义》v0.3.1.0 宽阔地下室、暖光笼灯引导、719 远景与真 3D 变异鼠渲染器（<= 450L）。
// 职责（GD-GW-SOULS-MVP-072 & 决策 #73）：
//   1. 构建 B01 20m×20m×5.8m 宽阔地下室（4 根 1.1×5.8×1.1m 承重柱、天窗冷光束 + 3 盏暖光笼灯、南北铁梯、爪痕血迹）；
//   2. 构建零 UI 4 锚点暖光笼灯、B02->东门单向捷径门、MVP 拾取物与东北 719 基地/机甲地平线剪影；
//   3. 按需经 AssetManager 托管加载真 3D 28 骨变异鼠小怪与巨鼠 Boss GLB + 5 动作（GPU AnimTexture 零 CPU 蒙皮，--no-commercial 零 404 程序化回退）。

import { cloneSkinnedHierarchy } from '@ft/engine/animation/character-camera-rig/index.js';
import {
  BASEMENT_ARENA_BOUNDS,
  BASEMENT_LADDERS,
  BASEMENT_PILLARS,
  BOSS_MOVE_IDS,
} from '../sim/BasementRatBossSystem.js';
import {
  SOULS_MVP_GUIDING_LAMPS,
  SOULS_MVP_HORIZON_719_POS,
  SOULS_MVP_PICKUPS,
  SOULS_MVP_SHORTCUT_DOOR_POS,
} from '../sim/SteelboneSoulsMvpDirector.js';
import { createNpcGpuVatInstance } from './NpcGpuVatFactory.js';

const RAT_GLB_URLS = Object.freeze({
  enemy_mutant_rat_scout: './shared-assets/glb/custom-3d/enemy_mutant_rat_scout.glb',
  boss_giant_mutant_rat: './shared-assets/glb/custom-3d/boss_giant_mutant_rat.glb',
});

const RAT_CLIP_URLS = Object.freeze({
  rat_idle: './shared-assets/animations/mutant-rat/anim_rat_idle.glb',
  rat_run: './shared-assets/animations/mutant-rat/anim_rat_run.glb',
  rat_bite_lunge: './shared-assets/animations/mutant-rat/anim_rat_bite_lunge.glb',
  rat_tail_sweep: './shared-assets/animations/mutant-rat/anim_rat_tail_sweep.glb',
  rat_roar_charge: './shared-assets/animations/mutant-rat/anim_rat_roar_charge.glb',
});

function buildProceduralMutantRat(THREE, isBoss = false) {
  const s = isBoss ? 2.25 : 0.92;
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: isBoss ? 0x3b3532 : 0x4d4742, roughness: 0.82, metalness: 0.12 });
  const skinMat = new THREE.MeshStandardMaterial({ color: isBoss ? 0x6e4742 : 0x7c5954, roughness: 0.65, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1e1e, emissiveIntensity: 1.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46 * s, 0.36 * s, 0.92 * s), furMat);
  body.position.set(0, 0.34 * s, 0);
  body.castShadow = true;
  group.add(body);

  const hunch = new THREE.Mesh(new THREE.BoxGeometry(0.40 * s, 0.24 * s, 0.44 * s), furMat);
  hunch.position.set(0, 0.54 * s, 0.12 * s);
  group.add(hunch);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.22 * s, 0.42 * s), furMat);
  head.position.set(0, 0.38 * s, 0.62 * s);
  group.add(head);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 8, 8), eyeMat);
  eyeL.position.set(0.09 * s, 0.43 * s, 0.78 * s);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.09 * s;
  group.add(eyeL, eyeR);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.07 * s, 0.95 * s, 6), skinMat);
  tail.rotation.x = Math.PI * 0.46;
  tail.position.set(0, 0.24 * s, -0.82 * s);
  group.add(tail);

  for (const [lx, lz] of [[0.2, 0.28], [-0.2, 0.28], [0.22, -0.26], [-0.22, -0.26]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11 * s, 0.28 * s, 0.12 * s), skinMat);
    leg.position.set(lx * s, 0.14 * s, lz * s);
    group.add(leg);
  }
  return {
    root: group,
    isProcedural: true,
    animator: { update() {}, setHitFlash() {}, dispose() {} },
  };
}

export function createBasementArenaAndCustomAssetsRenderer({
  THREE,
  worldRoot,
  simulation,
  sharedVillageAssets,
  ftPbrAndAnim,
  renderer,
}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'SteelboneSoulsMvpAndBasementRoot';
  worldRoot.add(rootGroup);

  const basementGroup = new THREE.Group();
  basementGroup.name = 'B01_WideBasementArena_20x20x5_8';
  rootGroup.add(basementGroup);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x353940, roughness: 0.9, metalness: 0.08 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x2c2f34, roughness: 0.92, metalness: 0.06 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x4c5158, roughness: 0.82, metalness: 0.14 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3f444a, roughness: 0.55, metalness: 0.72 });
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xf5b971, emissive: 0xf59e0b, emissiveIntensity: 2.2 });
  const decalBloodMat = new THREE.MeshStandardMaterial({ color: 0x4b1414, roughness: 0.75, metalness: 0.05 });

  // 1. 构建 20m×20m×5.8m B01 宽阔地下室混凝土壳体 + 4 根 1.1×5.8×1.1m 承重柱
  const cx = (BASEMENT_ARENA_BOUNDS.minX + BASEMENT_ARENA_BOUNDS.maxX) * 0.5;
  const cz = (BASEMENT_ARENA_BOUNDS.minZ + BASEMENT_ARENA_BOUNDS.maxZ) * 0.5;
  const fy = BASEMENT_ARENA_BOUNDS.floorY;
  const h = BASEMENT_ARENA_BOUNDS.heightMeters;
  const w = BASEMENT_ARENA_BOUNDS.widthMeters;
  const d = BASEMENT_ARENA_BOUNDS.depthMeters;

  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), floorMat);
  floorMesh.position.set(cx, fy - 0.2, cz);
  floorMesh.receiveShadow = true;
  basementGroup.add(floorMesh);

  const ceilingMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), concreteMat);
  ceilingMesh.position.set(cx, fy + h + 0.175, cz);
  basementGroup.add(ceilingMesh);

  const wallSpecs = [
    [w, h, 0.5, cx, fy + h * 0.5, BASEMENT_ARENA_BOUNDS.minZ - 0.25],
    [w, h, 0.5, cx, fy + h * 0.5, BASEMENT_ARENA_BOUNDS.maxZ + 0.25],
    [0.5, h, d, BASEMENT_ARENA_BOUNDS.minX - 0.25, fy + h * 0.5, cz],
    [0.5, h, d, BASEMENT_ARENA_BOUNDS.maxX + 0.25, fy + h * 0.5, cz],
  ];
  for (const [sw, sh, sd, wx, wy, wz] of wallSpecs) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), concreteMat);
    wall.position.set(wx, wy, wz);
    wall.receiveShadow = true;
    basementGroup.add(wall);
  }

  for (const p of BASEMENT_PILLARS) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(p.halfSize * 2, h, p.halfSize * 2), pillarMat);
    pillar.position.set(p.x, fy + h * 0.5, p.z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    basementGroup.add(pillar);
  }

  // SP-37：地下室南北铁梯（下井梯偏西靠墙 x=46.2, z=62.15 彻底让开中轴相机，并标注 CAMERA_DITHER 透明层）
  const ladderDitherGroup = new THREE.Group();
  ladderDitherGroup.name = 'B01_BasementLadders_CameraDither';
  ladderDitherGroup.userData.cameraLayer = 'CAMERA_DITHER';
  const ladderDitherMat = ironMat.clone();
  ladderDitherMat.userData.cameraLayer = 'CAMERA_DITHER';
  for (const ladder of [BASEMENT_LADDERS.descent, BASEMENT_LADDERS.returnShaft]) {
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), ladderDitherMat);
    railL.position.set(ladder.basementPos.x - 0.24, fy + h * 0.5, ladder.basementPos.z);
    railL.userData.cameraLayer = 'CAMERA_DITHER';
    const railR = railL.clone();
    railR.position.x = ladder.basementPos.x + 0.24;
    ladderDitherGroup.add(railL, railR);
    for (let r = 0; r < 14; r += 1) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.05), ladderDitherMat);
      rung.position.set(ladder.basementPos.x, fy + 0.35 + r * 0.38, ladder.basementPos.z);
      rung.userData.cameraLayer = 'CAMERA_DITHER';
      ladderDitherGroup.add(rung);
    }
  }
  basementGroup.add(ladderDitherGroup);

  // 地下室光影：破损天窗冷光束 + 3 盏暖色笼灯 + 轮廓补光（深沉高对比魂系氛围，巨鼠 Boss 轮廓清晰锐利）
  const skylightSpot = new THREE.PointLight(0x9bc8ee, 55, 34, 1.15);
  skylightSpot.position.set(cx, fy + h - 0.5, cz);
  basementGroup.add(skylightSpot);

  const arenaFill = new THREE.PointLight(0xe0b57e, 34, 28, 1.2);
  arenaFill.position.set(cx, fy + 2.8, cz - 2.5);
  basementGroup.add(arenaFill);

  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(4.0, h, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9bc8ee, transparent: true, opacity: 0.065, side: THREE.DoubleSide, depthWrite: false })
  );
  beamCone.position.set(cx, fy + h * 0.5, cz);
  basementGroup.add(beamCone);

  for (const [lx, lz] of [[42.5, 64.5], [57.5, 64.5], [50.0, 79.5]]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lampGlowMat);
    bulb.position.set(lx, fy + 3.6, lz);
    basementGroup.add(bulb);
    const pt = new THREE.PointLight(0xf5b971, 42, 26, 1.1);
    pt.position.set(lx, fy + 3.4, lz);
    basementGroup.add(pt);
  }

  // 2. 地面 4 锚点暖色笼灯、B02->东门单向捷径门、爪痕/血迹 Decal、MVP 拾取物与东北 719 剪影
  for (const lamp of SOULS_MVP_GUIDING_LAMPS) {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.38, 8), lampGlowMat);
    housing.position.set(lamp.position.x, lamp.position.y, lamp.position.z);
    rootGroup.add(housing);
    const pt = new THREE.PointLight(0xf5b971, 7.5, 11, 1.6);
    pt.position.set(lamp.position.x, lamp.position.y - 0.25, lamp.position.z);
    rootGroup.add(pt);
  }

  // 巨爪痕与干涸血迹导引（B03 -> B01 -> 地下室）
  for (const [dx, dy, dz, sx, sz] of [
    [62, 0.03, 58, 1.4, 0.35],
    [55, 0.03, 62, 1.5, 0.4],
    [50, 0.03, 71, 1.6, 0.45],
    [50, fy + 0.03, 68, 2.2, 0.6],
  ]) {
    const stain = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.02, sz), decalBloodMat);
    stain.position.set(dx, dy, dz);
    rootGroup.add(stain);
  }

  // SHORTCUT_EAST_GATE 单向铁门（解锁后旋转打开）
  const shortcutPivot = new THREE.Group();
  shortcutPivot.position.set(SOULS_MVP_SHORTCUT_DOOR_POS.x - 1.1, 0, SOULS_MVP_SHORTCUT_DOOR_POS.z);
  const shortcutGateMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.5, 0.16), ironMat);
  shortcutGateMesh.position.set(1.1, 1.25, 0);
  const shortcutBolt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.24), lampGlowMat);
  shortcutBolt.position.set(1.8, 1.15, 0.1);
  shortcutPivot.add(shortcutGateMesh, shortcutBolt);
  rootGroup.add(shortcutPivot);

  // MVP 拾取物光柱与道具占位（已拾取自动隐藏）
  const pickupMeshesById = new Map();
  for (const pickup of SOULS_MVP_PICKUPS) {
    const marker = new THREE.Group();
    marker.position.set(pickup.position.x, pickup.position.y + 0.15, pickup.position.z);
    const coreColor = pickup.kind === 'weapon' ? 0xf59e0b : pickup.kind === 'note' ? 0xe2e8f0 : 0x38bdf8;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(pickup.kind === 'weapon' ? 0.26 : 0.18, 0),
      new THREE.MeshStandardMaterial({ color: coreColor, emissive: coreColor, emissiveIntensity: 1.4, roughness: 0.35 })
    );
    core.position.y = 0.25;
    marker.add(core);
    rootGroup.add(marker);
    pickupMeshesById.set(pickup.id, marker);
  }

  // 东北 719 基地与巨型机甲地平线剪影（开启东大门后清晰映入眼帘）
  const horizon719Group = new THREE.Group();
  horizon719Group.name = 'Landmark_719_HorizonSilhouette';
  horizon719Group.position.set(168, 0, 44);
  const silMat = new THREE.MeshStandardMaterial({ color: 0x262e38, roughness: 0.85, metalness: 0.35 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xff5a2b, emissive: 0xff4518, emissiveIntensity: 3.0 });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(14, 38, 14), silMat);
  tower.position.set(0, 19, 0);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, 14, 8), silMat);
  antenna.position.set(0, 44, 0);
  const mechTorso = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 8), silMat);
  mechTorso.position.set(-16, 20, -6);
  const mechShoulders = new THREE.Mesh(new THREE.BoxGeometry(17, 5, 6), silMat);
  mechShoulders.position.set(-16, 25, -6);
  const mechLegL = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14, 4.0), silMat);
  mechLegL.position.set(-19.5, 7, -6);
  const mechLegR = mechLegL.clone();
  mechLegR.position.x = -12.5;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), beaconMat);
  beacon.position.set(0, 51, 0);
  const mechEye = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 1.2), beaconMat);
  mechEye.position.set(-16, 24, -1.8);
  horizon719Group.add(tower, antenna, mechTorso, mechShoulders, mechLegL, mechLegR, beacon, mechEye);
  rootGroup.add(horizon719Group);

  // Boss 锁定部位光环指示器（Tab 切换 lock_chest / lock_head）
  const lockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 16),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.92 })
  );
  lockRing.visible = false;
  rootGroup.add(lockRing);

  // 3. 变异鼠小怪 #1/#2 与 地下室巨鼠 Boss 实例（先用程序化就绪，商资可用后无缝热切 28 骨真 3D + GPU VAT）
  const ratVisuals = new Map();
  let customRatTemplates = {};
  let customRatClips = {};
  let customRatsLoaded = false;
  let ratGpuVatCount = 0;
  const ratGeoCache = new Map();

  function spawnRatVisual(id, isBoss) {
    const prev = ratVisuals.get(id);
    if (prev) {
      rootGroup.remove(prev.root);
      prev.animator?.dispose?.();
      ratVisuals.delete(id);
    }
    const modelKey = isBoss ? 'boss_giant_mutant_rat' : 'enemy_mutant_rat_scout';
    const srcScene = customRatTemplates[modelKey];
    let inst = null;
    if (srcScene) {
      const cloned = cloneSkinnedHierarchy(srcScene, { threeNamespace: THREE });
      cloned.traverse((c) => {
        if (!c.isMesh) return;
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        for (const m of mats) {
          if (!m) continue;
          m.side = THREE.DoubleSide;
          m.depthWrite = true;
          m.depthTest = true;
          m.transparent = false;
          if (m.map) m.map.anisotropy = sharedVillageAssets?.targetAnisotropy || 8;
        }
        c.frustumCulled = false;
        c.castShadow = true;
        c.receiveShadow = true;
      });
      if (Object.keys(customRatClips).length > 0) {
        inst = createNpcGpuVatInstance({
          THREE,
          characterKey: modelKey,
          clonedRoot: cloned,
          targetMaterial: null,
          npcAnimationClips: customRatClips,
          defaultIdleState: 'rat_idle',
          sharedBonePool: ftPbrAndAnim?.sharedBonePool || null,
          geometryCache: ratGeoCache,
          renderer,
          preserveNativeMaterials: true,
          sanitizeClips: false,
          rotationOnlyClips: true,
          castShadow: true,
          enableHitFlash: true,
          poolPrefix: 'mutant_rat_vat_',
        });
      }
      if (!inst) {
        inst = { root: cloned, isGpuVat: false, animator: { update() {}, setHitFlash() {}, dispose() {} } };
      }
    }
    if (!inst) {
      inst = buildProceduralMutantRat(THREE, isBoss);
    }
    inst.root.name = `MutantRatVisual_${id}`;
    rootGroup.add(inst.root);
    ratVisuals.set(id, inst);
    return inst;
  }

  // 初始挂载程序化就绪网格（确保 0ms 首帧可见且 --no-commercial 零 404）
  spawnRatVisual('ambush_rat_b04', false);
  spawnRatVisual('ambush_rat_b03', false);
  spawnRatVisual('boss_giant_mutant_rat', true);

  async function loadCustomRatAssetsIfAvailable() {
    if (customRatsLoaded || !sharedVillageAssets?.hasSharedAssets || sharedVillageAssets?.commercialDisabled) {
      return false;
    }
    const [scoutGltf, bossGltf] = await Promise.all([
      sharedVillageAssets.loadManagedGltf(RAT_GLB_URLS.enemy_mutant_rat_scout, 'custom3d_rat'),
      sharedVillageAssets.loadManagedGltf(RAT_GLB_URLS.boss_giant_mutant_rat, 'custom3d_rat'),
    ]);
    if (scoutGltf?.scene) customRatTemplates.enemy_mutant_rat_scout = scoutGltf.scene;
    if (bossGltf?.scene) customRatTemplates.boss_giant_mutant_rat = bossGltf.scene;

    await Promise.all(
      Object.entries(RAT_CLIP_URLS).map(async ([clipName, url]) => {
        const g = await sharedVillageAssets.loadManagedGltf(url, 'rat_anim');
        if (g?.animations?.[0]) customRatClips[clipName] = g.animations[0];
      })
    );

    if (customRatTemplates.enemy_mutant_rat_scout || customRatTemplates.boss_giant_mutant_rat) {
      customRatsLoaded = true;
      spawnRatVisual('ambush_rat_b04', false);
      spawnRatVisual('ambush_rat_b03', false);
      const bossInst = spawnRatVisual('boss_giant_mutant_rat', true);
      ratGpuVatCount = Array.from(ratVisuals.values()).filter((v) => v.isGpuVat).length;
      if (bossInst?.atlas) {
        ftPbrAndAnim?.registerMutantRatGpuVat?.({
          rigId: 'boss_giant_mutant_rat_28bone',
          atlas: bossInst.atlas,
          maxSpanMeters: 3.77,
        });
      }
      ftPbrAndAnim?.upgradeSubtreeToFtPbr?.(rootGroup, 'souls_mvp_basement_and_rats');
      return true;
    }
    return false;
  }

  let pulseTime = 0;
  function update(deltaSeconds, camera) {
    pulseTime += Math.min(0.05, Math.max(0.001, deltaSeconds || 0.016));
    const mvpSnap = simulation.getSoulsMvpSnapshot?.();
    const bossSnap = simulation.getBasementBossSnapshot?.();

    // 同步单向捷径门开合
    if (mvpSnap) {
      const targetAngle = mvpSnap.shortcutEastGateUnlocked ? Math.PI * 0.48 : 0;
      shortcutPivot.rotation.y += (targetAngle - shortcutPivot.rotation.y) * Math.min(1, deltaSeconds * 8);
      for (const p of mvpSnap.pickups) {
        const mesh = pickupMeshesById.get(p.id);
        if (!mesh) continue;
        mesh.visible = !p.collected;
        if (mesh.visible) {
          mesh.rotation.y = pulseTime * 1.8;
          mesh.position.y = p.position.y + 0.18 + Math.sin(pulseTime * 3.0) * 0.07;
        }
      }
    }

    // 同步伏击鼠 #1/#2 与巨鼠 Boss 位姿与 28 骨动画
    if (bossSnap) {
      for (const rat of bossSnap.ambushRats) {
        const vis = ratVisuals.get(rat.id);
        if (!vis) continue;
        vis.root.visible = rat.state !== 'dead';
        if (vis.root.visible) {
          vis.root.position.set(rat.position.x, rat.position.y, rat.position.z);
          vis.root.rotation.y = rat.facingYawRadians;
          vis.animator?.update?.(deltaSeconds, { stateOverride: rat.animClip });
          vis.animator?.setHitFlash?.(rat.hitFlashSeconds > 0 ? 1 : 0);
        }
      }

      const b = bossSnap.boss;
      const bossVis = ratVisuals.get('boss_giant_mutant_rat');
      if (bossVis && b) {
        bossVis.root.visible = b.moveState !== BOSS_MOVE_IDS.DEAD;
        if (bossVis.root.visible) {
          bossVis.root.position.set(b.position.x, b.position.y, b.position.z);
          bossVis.root.rotation.y = b.facingYawRadians;
          bossVis.animator?.update?.(deltaSeconds, { stateOverride: b.animClip });
          bossVis.animator?.setHitFlash?.(b.hitFlashSeconds > 0 ? 1 : 0);
        }
      }

      // 锁定部位金色准星
      const lockedBoss =
        b &&
        b.moveState !== BOSS_MOVE_IDS.DEAD &&
        simulation.player?.lockedEnemySpawnId === b.id &&
        b.activeLockPoint?.worldPosition;
      lockRing.visible = Boolean(lockedBoss);
      if (lockedBoss) {
        const lp = b.activeLockPoint.worldPosition;
        lockRing.position.set(lp.x, lp.y, lp.z);
        if (camera) lockRing.quaternion.copy(camera.quaternion);
      }
    }
  }

  function getDiagnostics() {
    return {
      customRatsLoaded,
      ratGpuVatCount,
      loadedRatModels: Object.keys(customRatTemplates),
      loadedRatClips: Object.keys(customRatClips),
      basementBounds: BASEMENT_ARENA_BOUNDS,
    };
  }

  function dispose() {
    for (const vis of ratVisuals.values()) vis.animator?.dispose?.();
    ratVisuals.clear();
    worldRoot.remove(rootGroup);
  }

  return {
    rootGroup,
    basementGroup,
    loadCustomRatAssetsIfAvailable,
    update,
    getDiagnostics,
    getRatGpuVatCount: () => ratGpuVatCount,
    dispose,
  };
}
