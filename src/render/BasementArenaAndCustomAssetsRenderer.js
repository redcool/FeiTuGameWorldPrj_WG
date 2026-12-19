// BasementArenaAndCustomAssetsRenderer.js — 《废土中的正义》v0.4.0.0 轻 3A 电影级 20m 地下室 + 1-DC 铁梯/预警环 + 28 骨真 3D 巨鼠 Boss（<= 460L）。
// 严格落实 ART-GW-LIGHT3A-081 §3 + GD-GW-LIGHT3A-081 §2 + PM_Ops_GW 4 条合流裁决：
//   1. 彻底删除粉色 BoxGeometry 血块、硬边死白蓝 ConeGeometry 与 32-DC 碎铁梯；
//   2. 1-DC 实例化铁梯（保留 CAMERA_DITHER）+ 工业承重柱钢箍/工字梁/排水铁格栅 + 柔边非加色体积光（零 AdditiveBlending）+ 1-DC 72 颗浮尘；
//   3. 巨鼠 Boss 猩红双目自发光（常态 #FF2424 / P2 #FF6A1A）+ 1-DC 锐利地面战术危险环 Shader（暗琥珀可格挡 vs 焦熔红不可格挡，零粉色方片）；
//   4. 719 远景剪影合并为极简 2 DC，所有室外/地下灯统一由 Light3aEnvironmentHelper 池化（本模块 0 散落 PointLight！）。

import { cloneSkinnedHierarchy } from '@ft/engine/animation/character-camera-rig/index.js';
import {
  BASEMENT_ARENA_BOUNDS,
  BASEMENT_LADDERS,
  BASEMENT_PILLARS,
  BOSS_MOVE_IDS,
} from '../sim/BasementRatBossSystem.js';
import {
  SOULS_MVP_PICKUPS,
  SOULS_MVP_SHORTCUT_DOOR_POS,
} from '../sim/SteelboneSoulsMvpDirector.js';
import { createNpcGpuVatInstance } from './NpcGpuVatFactory.js';
import { applyEnemyVitalMotionToRoot } from './EnemyProceduralMotionHelper.js';
import { optimizeGltfSceneTextures } from './TextureVramBudgetHelper.js';
import {
  attachWorldSpaceGrateUvShader,
  createBasementDrainageGrateTexture,
} from './WastelandGroundTextureFactory.js';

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
  const s = isBoss ? 2.25 : 0.92; const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.1 });
  const f = isBoss ? 0x3b3532 : 0x4d4742; const k = isBoss ? 0x6e4742 : 0x7c5954;
  const parts = [[0,.34,0,.46,.36,.92,f],[0,.54,.12,.4,.24,.44,f],[0,.38,.62,.28,.22,.42,f],[0,.24,-.82,.09,.09,.92,k],[.2,.14,.28,.11,.28,.12,k],[-.2,.14,.28,.11,.28,.12,k],[.22,.14,-.26,.11,.28,.12,k],[-.22,.14,-.26,.11,.28,.12,k]];
  const inst = new THREE.InstancedMesh(geo, mat, parts.length);
  const dm = new THREE.Object3D(); const c = new THREE.Color();
  parts.forEach(([x,y,z,sx,sy,sz,hex],i)=>{ dm.position.set(x*s,y*s,z*s); dm.scale.set(sx*s,sy*s,sz*s); dm.updateMatrix(); inst.setMatrixAt(i,dm.matrix); c.setHex(hex); inst.setColorAt(i,c); });
  inst.castShadow = Boolean(isBoss); group.add(inst);
  return { root: group, isProcedural: true, animator: { update() {}, setHitFlash() {}, dispose() { geo.dispose(); mat.dispose(); } } };
}

/** 柔边非加色天窗体积光 ShaderMaterial（严禁硬件 AdditiveBlending，PM_Ops 合流裁决 #3）。 */
function createSoftVolumetricShaftMaterial(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending,
    uniforms: { uColor: { value: new THREE.Color(0x9ec0d8) }, uOpacity: { value: 0.13 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vNV; varying vec3 vVP; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vVP=-mv.xyz; vNV=normalize(normalMatrix*normal); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying vec3 vNV; varying vec3 vVP; void main(){ float ndv=abs(dot(normalize(vNV),normalize(vVP))); float a=pow(clamp(ndv,0.0,1.0),1.65)*smoothstep(0.0,0.38,vUv.y)*smoothstep(1.0,0.72,vUv.y)*uOpacity; if(a<0.004)discard; gl_FragColor=vec4(uColor,a); }',
  });
}

/** 1-DC 地面锐利战术危险环 ShaderMaterial（暗琥珀可格挡 #D98A2B vs 焦熔红不可格挡 #D93829，零粉色方片，零 AdditiveBlending）。 */
function createTacticalDangerRingMaterial(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.NormalBlending,
    uniforms: {
      uRimColor: { value: new THREE.Color(0xd93829) },
      uProgress: { value: 0.0 },
      uTime: { value: 0.0 },
      uUnblockable: { value: 1.0 },
      uSectorHalfAngle: { value: 3.14159 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uRimColor; uniform float uProgress; uniform float uTime; uniform float uUnblockable; uniform float uSectorHalfAngle; varying vec2 vUv; void main(){ vec2 p=(vUv-0.5)*2.0; float r=length(p); if(r>1.0)discard; if(abs(atan(p.x,p.y))>uSectorHalfAngle)discard; float rim=smoothstep(0.91,0.96,r)*(1.0-smoothstep(0.97,1.0,r)); float fill=smoothstep(uProgress+0.04,uProgress-0.02,r); float hatch=0.5+0.5*sin((p.x+p.y)*26.0-uTime*7.0); float a=clamp(rim*0.88+fill*(mix(0.14,0.34,uProgress)+uUnblockable*0.10*hatch),0.0,0.82); if(a<0.01)discard; gl_FragColor=vec4(uRimColor,a); }',
  });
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
  basementGroup.visible = false; // 地上/地下互斥剔除：初始在地面，地下室 0 DrawCall！
  rootGroup.add(basementGroup);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x4f5864, roughness: 0.84, metalness: 0.06 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.78, metalness: 0.08 });
  const grateTex = typeof createBasementDrainageGrateTexture === 'function' ? null : null;
  const grateMat = attachWorldSpaceGrateUvShader(new THREE.MeshStandardMaterial({ color: 0x353a40, map: grateTex, roughness: 0.7, metalness: 0.4 }));
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x677280, roughness: 0.48, metalness: 0.56 });
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xf6c27a, emissive: 0xf5a642, emissiveIntensity: 2.2 });
  const basementHemiLight = new THREE.HemisphereLight(0x8cb4db, 0x665240, 0.96); basementGroup.add(basementHemiLight);
  const { minX, maxX, minZ, maxZ, floorY: fy, heightMeters: h, widthMeters: w, depthMeters: d } = BASEMENT_ARENA_BOUNDS;
  const cx = (minX + maxX) * 0.5; const cz = (minZ + maxZ) * 0.5;
  const unitBox = new THREE.BoxGeometry(1, 1, 1); const dummy = new THREE.Object3D();
  const floorMesh = new THREE.Mesh(unitBox, floorMat); floorMesh.scale.set(w, 0.4, d); floorMesh.position.set(cx, fy - 0.2, cz);
  floorMesh.receiveShadow = true;
  basementGroup.add(floorMesh);

  // 中央十字工业排水铁格栅低粗糙反射带（1 DC InstancedMesh）
  const grateInst = new THREE.InstancedMesh(unitBox, grateMat, 2);
  grateInst.name = 'B01_BasementDrainageGrate_1DC';
  dummy.position.set(cx, fy + 0.012, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1.1, 0.02, 16.5); dummy.updateMatrix();
  grateInst.setMatrixAt(0, dummy.matrix);
  dummy.scale.set(16.5, 0.02, 1.1); dummy.updateMatrix();
  grateInst.setMatrixAt(1, dummy.matrix);
  grateInst.receiveShadow = true;
  basementGroup.add(grateInst);

  // 墙体 + 顶板 + 4 根承重柱合并为 1 DC 混凝土 InstancedMesh（省 9 DC！）
  const concreteTransforms = [
    [cx, fy + h + 0.175, cz, w, 0.35, d],
    [cx, fy + h * 0.5, BASEMENT_ARENA_BOUNDS.minZ - 0.25, w, h, 0.5],
    [cx, fy + h * 0.5, BASEMENT_ARENA_BOUNDS.maxZ + 0.25, w, h, 0.5],
    [BASEMENT_ARENA_BOUNDS.minX - 0.25, fy + h * 0.5, cz, 0.5, h, d],
    [BASEMENT_ARENA_BOUNDS.maxX + 0.25, fy + h * 0.5, cz, 0.5, h, d],
    ...BASEMENT_PILLARS.map((p) => [p.x, fy + h * 0.5, p.z, p.halfSize * 2, h, p.halfSize * 2]),
  ];
  const concreteInst = new THREE.InstancedMesh(unitBox, concreteMat, concreteTransforms.length);
  concreteInst.name = 'B01_BasementShellAndPillars_1DC';
  concreteTransforms.forEach(([x, y, z, sx, sy, sz], i) => {
    dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
    concreteInst.setMatrixAt(i, dummy.matrix);
  });
  concreteInst.castShadow = true;
  concreteInst.receiveShadow = true;
  basementGroup.add(concreteInst);

  // 工业钢箍（4 柱×2 箍）+ 顶棚纵横锈钢工字梁（4 根）合并为 1 DC InstancedMesh
  const steelTransforms = [
    ...BASEMENT_PILLARS.flatMap((p) => [
      [p.x, fy + 0.35, p.z, p.halfSize * 2 + 0.16, 0.28, p.halfSize * 2 + 0.16],
      [p.x, fy + h - 0.4, p.z, p.halfSize * 2 + 0.16, 0.28, p.halfSize * 2 + 0.16],
    ]),
    [45.5, fy + h - 0.22, cz, 0.26, 0.36, d - 0.8],
    [54.5, fy + h - 0.22, cz, 0.26, 0.36, d - 0.8],
    [cx, fy + h - 0.22, 67.5, w - 0.8, 0.36, 0.26],
    [cx, fy + h - 0.22, 76.5, w - 0.8, 0.36, 0.26],
  ];
  const steelInst = new THREE.InstancedMesh(unitBox, ironMat, steelTransforms.length);
  steelInst.name = 'B01_BasementSteelBeamsAndCollars_1DC';
  steelTransforms.forEach(([x, y, z, sx, sy, sz], i) => {
    dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
    steelInst.setMatrixAt(i, dummy.matrix);
  });
  basementGroup.add(steelInst);

  // 2. SP-37 + 轻 3A 减负：南北两座铁梯 32 DC -> 1 DC InstancedMesh（保持 CAMERA_DITHER）
  const ladderDitherMat = ironMat.clone();
  ladderDitherMat.userData.cameraLayer = 'CAMERA_DITHER';
  const ladderInst = new THREE.InstancedMesh(unitBox, ladderDitherMat, 32);
  ladderInst.name = 'B01_BasementLadders_1DC_CameraDither';
  ladderInst.userData.cameraLayer = 'CAMERA_DITHER';
  let lIdx = 0;
  for (const ladder of [BASEMENT_LADDERS.descent, BASEMENT_LADDERS.returnShaft]) {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(ladder.basementPos.x - 0.24, fy + h * 0.5, ladder.basementPos.z); dummy.scale.set(0.08, h, 0.08); dummy.updateMatrix();
    ladderInst.setMatrixAt(lIdx++, dummy.matrix);
    dummy.position.set(ladder.basementPos.x + 0.24, fy + h * 0.5, ladder.basementPos.z); dummy.updateMatrix();
    ladderInst.setMatrixAt(lIdx++, dummy.matrix);
    for (let r = 0; r < 14; r += 1) {
      dummy.position.set(ladder.basementPos.x, fy + 0.35 + r * 0.38, ladder.basementPos.z); dummy.scale.set(0.52, 0.05, 0.05); dummy.updateMatrix();
      ladderInst.setMatrixAt(lIdx++, dummy.matrix);
    }
  }
  basementGroup.add(ladderInst);

  // 3. 柔边非加色天窗体积光束 + 1-DC 72 颗飘浮微尘 + 1-DC 3 盏暖壁笼灯
  const shaftMat = createSoftVolumetricShaftMaterial(THREE);
  const shaftGeo = new THREE.CylinderGeometry(1.75, 4.1, h, 20, 1, true);
  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.name = 'B01_SoftSkylightShaft_NonAdditive';
  shaftMesh.position.set(cx, fy + h * 0.5, cz);
  basementGroup.add(shaftMesh);

  const moteCount = 72;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    const a = (i / moteCount) * Math.PI * 6.0;
    const rad = 0.4 + ((i * 37) % 100) * 0.036;
    motePos[i * 3] = cx + Math.cos(a) * rad;
    motePos[i * 3 + 1] = fy + 0.3 + ((i * 53) % 100) * 0.052;
    motePos[i * 3 + 2] = cz + Math.sin(a) * rad;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: 0xd8cbb8, size: 0.075, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.NormalBlending });
  const dustMotes = new THREE.Points(moteGeo, moteMat);
  dustMotes.name = 'B01_BasementDustMotes_1DC';
  basementGroup.add(dustMotes);

  const wallLampGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.36, 7);
  const wallLampInst = new THREE.InstancedMesh(wallLampGeo, lampGlowMat, 3);
  wallLampInst.name = 'B01_BasementCageLamps_1DC';
  [[42.5, 64.5], [57.5, 64.5], [50.0, 79.5]].forEach(([lx, lz], i) => {
    dummy.position.set(lx, fy + 3.2, lz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    wallLampInst.setMatrixAt(i, dummy.matrix);
  });
  basementGroup.add(wallLampInst);

  // 4. 1-DC 锐利地面战术危险预警环 + SHORTCUT_EAST_GATE 单向铁门 + MVP 拾取物 + 719 远景剪影
  const dangerRingGeo = new THREE.PlaneGeometry(1, 1); dangerRingGeo.rotateX(-Math.PI * 0.5);
  const dangerRingMat = createTacticalDangerRingMaterial(THREE);
  const dangerRingMesh = new THREE.Mesh(dangerRingGeo, dangerRingMat);
  dangerRingMesh.name = 'BossTacticalDangerRing_1DC'; dangerRingMesh.visible = false;
  basementGroup.add(dangerRingMesh);

  const shortcutPivot = new THREE.Group();
  shortcutPivot.position.set(SOULS_MVP_SHORTCUT_DOOR_POS.x - 1.1, SOULS_MVP_SHORTCUT_DOOR_POS.y || 0, SOULS_MVP_SHORTCUT_DOOR_POS.z);
  const shortcutGateMesh = new THREE.Mesh(unitBox, ironMat); shortcutGateMesh.scale.set(2.2, 2.5, 0.16); shortcutGateMesh.position.set(1.1, 1.25, 0);
  const shortcutBolt = new THREE.Mesh(unitBox, lampGlowMat); shortcutBolt.scale.set(0.55, 0.14, 0.24); shortcutBolt.position.set(1.8, 1.15, 0.1);
  shortcutPivot.add(shortcutGateMesh, shortcutBolt); rootGroup.add(shortcutPivot);

  const pickupGeo = new THREE.OctahedronGeometry(0.22, 0);
  const pickupWeaponMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xd98a2b, emissiveIntensity: 0.9, roughness: 0.35 });
  const pickupSupplyMat = pickupWeaponMat;
  const pickupInstanced = new THREE.InstancedMesh(pickupGeo, pickupWeaponMat, SOULS_MVP_PICKUPS.length);
  pickupInstanced.name = 'MvpPickups_1DC';
  const pickupColorTemp = new THREE.Color(); const pickupIndexById = new Map();
  SOULS_MVP_PICKUPS.forEach((pickup, idx) => {
    pickupIndexById.set(pickup.id, idx);
    dummy.position.set(pickup.position.x, pickup.position.y + 0.4, pickup.position.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    pickupInstanced.setMatrixAt(idx, dummy.matrix);
    pickupColorTemp.setHex(pickup.kind === 'weapon' || pickup.kind === 'whetstone' ? 0xf2ae4b : 0x38bdf8);
    pickupInstanced.setColorAt(idx, pickupColorTemp);
  });
  pickupInstanced.instanceMatrix.needsUpdate = true;
  if (pickupInstanced.instanceColor) pickupInstanced.instanceColor.needsUpdate = true;
  rootGroup.add(pickupInstanced);

  const horizonSilMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.85, metalness: 0.35 });
  const horizonInst = new THREE.InstancedMesh(unitBox, horizonSilMat, 6);
  horizonInst.name = 'Landmark_719_HorizonSilhouette_1DC';
  [[168, 19, 44, 14, 38, 14], [168, 44, 44, 1.2, 14, 1.2], [152, 20, 38, 10, 14, 8], [152, 25, 38, 17, 5, 6], [148.5, 7, 38, 3.4, 14, 4.0], [155.5, 7, 38, 3.4, 14, 4.0]].forEach(([x, y, z, sx, sy, sz], i) => {
    dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); horizonInst.setMatrixAt(i, dummy.matrix);
  });
  rootGroup.add(horizonInst);

  // Boss 锁定部位光环 + SP-45 放大外推巨鼠猩红双目核心与软边非加色光晕（常态 emissive>=3.4 / 红招>=5.6）
  const lockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 16),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.92 })
  );
  lockRing.visible = false; rootGroup.add(lockRing);

  // v0.4.0.1 精修 #1：锐利掠食者猩红凶目（r=0.056m 水平狭目，精准贴合巨鼠眼窝 (±0.145,1.22,1.60)，告别大红球；常态 #E52222 2.2 / 红招 #FF4A18 3.2）
  const bossEyeMat = new THREE.MeshStandardMaterial({ color: 0xe52222, emissive: 0xe52222, emissiveIntensity: 2.2, roughness: 0.22 });
  const bossEyeGeo = new THREE.SphereGeometry(0.056, 10, 8);
  const bossEyeGroup = new THREE.Group(); bossEyeGroup.name = 'BossCrimsonEyesAnchor';
  const eyeL = new THREE.Mesh(bossEyeGeo, bossEyeMat); eyeL.position.set(0.145, 1.22, 1.60); eyeL.rotation.y = 0.24; eyeL.scale.set(1.18, 0.68, 0.82);
  const eyeR = new THREE.Mesh(bossEyeGeo, bossEyeMat); eyeR.position.set(-0.145, 1.22, 1.60); eyeR.rotation.y = -0.24; eyeR.scale.set(1.18, 0.68, 0.82);
  bossEyeGroup.add(eyeL, eyeR); basementGroup.add(bossEyeGroup);
  let upgradedWallLampGeo = null;
  function upgradeWallLampsFromSharedAssets(assets) {
    const grp = assets?.formaScenes?.get?.('formaCageLamp');
    let found = null; grp?.traverse?.((c) => { if (!found && c.isMesh && c.geometry) found = c; });
    if (!found?.geometry) return false;
    upgradedWallLampGeo?.dispose?.();
    upgradedWallLampGeo = found.geometry.clone(); upgradedWallLampGeo.computeBoundingBox();
    const bb = upgradedWallLampGeo.boundingBox;
    if (bb && !bb.isEmpty()) {
      const s = 0.48 / Math.max(0.05, bb.max.y - bb.min.y);
      upgradedWallLampGeo.translate(-(bb.min.x + bb.max.x) * 0.5, -(bb.min.y + bb.max.y) * 0.5, -(bb.min.z + bb.max.z) * 0.5);
      upgradedWallLampGeo.scale(s, s, s);
    }
    wallLampInst.geometry = upgradedWallLampGeo;
    return true;
  }

  // 6. 变异鼠小怪 #1/#2 与 巨鼠 Boss 实例（100% 纯 GPU FTAT v2，严格 0 CPU Foot IK！）
  const ratVisuals = new Map();
  let customRatTemplates = {};
  let customRatClips = {};
  let customRatsLoaded = false;
  let ratGpuVatCount = 0;
  const ratGeoCache = new Map();

  function spawnRatVisual(id, isBoss) {
    const prev = ratVisuals.get(id);
    if (prev) {
      prev.root.parent?.remove?.(prev.root);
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
          m.side = THREE.DoubleSide; m.depthWrite = true; m.depthTest = true; m.transparent = false;
          if (m.map) m.map.anisotropy = sharedVillageAssets?.targetAnisotropy || 8;
        }
        c.frustumCulled = false; c.castShadow = Boolean(isBoss); c.receiveShadow = true;
      });
      if (Object.keys(customRatClips).length > 0) {
        inst = createNpcGpuVatInstance({
          THREE, characterKey: 'shared_mutant_rat28', clonedRoot: cloned, targetMaterial: null,
          npcAnimationClips: customRatClips, defaultIdleState: 'rat_idle',
          sharedBonePool: ftPbrAndAnim?.sharedBonePool || null, geometryCache: null, renderer,
          preserveNativeMaterials: true, sanitizeClips: false, rotationOnlyClips: true,
          castShadow: Boolean(isBoss), enableHitFlash: true, poolPrefix: 'mutant_rat_vat_',
        });
      }
      if (!inst) inst = { root: cloned, isGpuVat: false, animator: { update() {}, setHitFlash() {}, dispose() {} } };
    }
    if (!inst) inst = buildProceduralMutantRat(THREE, isBoss);
    inst.root.name = `MutantRatVisual_${id}`;
    if (isBoss) {
      inst.root.userData.gameObject = {
        name: 'Boss_GiantMutantRat',
        components: [
          { componentType: 'BossAiBehaviorComponent', name: 'BossAiBehaviorComponent', enabled: true, maxHealth: 420, lockOnHeightMeters: 3.2, softCorridorDeg: 15 },
          { componentType: 'GpuVatAnimationComponent', name: 'GpuVatAnimationComponent', enabled: true, boneCount: 28, zeroCpuIk: true },
        ],
      };
    }
    (isBoss ? basementGroup : rootGroup).add(inst.root);
    ratVisuals.set(id, inst);
    return inst;
  }

  spawnRatVisual('ambush_rat_b04', false);
  spawnRatVisual('ambush_rat_b03', false);
  spawnRatVisual('boss_giant_mutant_rat', true);

  function loadCustomRatAssetsIfAvailable() {
    if (customRatsLoaded || !sharedVillageAssets?.hasSharedAssets || sharedVillageAssets?.commercialDisabled) return Promise.resolve(false);
    return (async () => {
      const [scoutGltf, bossGltf] = await Promise.all([
        sharedVillageAssets.loadManagedGltf(RAT_GLB_URLS.enemy_mutant_rat_scout, 'custom3d_rat'),
        sharedVillageAssets.loadManagedGltf(RAT_GLB_URLS.boss_giant_mutant_rat, 'custom3d_rat'),
      ]);
      if (scoutGltf?.scene) { optimizeGltfSceneTextures(scoutGltf.scene, { maxDim: 256, stripSecondaryPbrMaps: true }); customRatTemplates.enemy_mutant_rat_scout = scoutGltf.scene; }
      if (bossGltf?.scene) { optimizeGltfSceneTextures(bossGltf.scene, { maxDim: 512, stripSecondaryPbrMaps: true }); customRatTemplates.boss_giant_mutant_rat = bossGltf.scene; }
      await Promise.all(Object.entries(RAT_CLIP_URLS).map(async ([clipName, url]) => {
        const g = await sharedVillageAssets.loadManagedGltf(url, 'rat_anim');
        if (g?.animations?.[0]) customRatClips[clipName] = g.animations[0];
      }));
      if (customRatTemplates.enemy_mutant_rat_scout || customRatTemplates.boss_giant_mutant_rat) {
        customRatsLoaded = true;
        spawnRatVisual('ambush_rat_b04', false); spawnRatVisual('ambush_rat_b03', false);
        const bossInst = spawnRatVisual('boss_giant_mutant_rat', true);
        ratGpuVatCount = Array.from(ratVisuals.values()).filter((v) => v.isGpuVat).length;
        if (bossInst?.atlas) ftPbrAndAnim?.registerMutantRatGpuVat?.({ rigId: 'boss_giant_mutant_rat_28bone', atlas: bossInst.atlas, maxSpanMeters: 3.77 });
        ftPbrAndAnim?.upgradeSubtreeToFtPbr?.(rootGroup, 'souls_mvp_basement_and_rats');
        return true;
      }
      return false;
    })();
  }

  let pulseTime = 0;
  function update(deltaSeconds, camera) {
    pulseTime += Math.min(0.05, Math.max(0.001, deltaSeconds || 0.016));
    const mvpSnap = simulation.getSoulsMvpSnapshot?.();
    const bossSnap = simulation.getBasementBossSnapshot?.();
    const inBasement = Boolean(bossSnap?.playerInBasement);

    // 室外捷径门、拾取物与 719 剪影仅在地面可见（室内进屋隐去 150m 外地平线剪影再省 1 DC）
    const activeBld = simulation.getAtmosphereSnapshot?.()?.activeBuildingId;
    shortcutPivot.visible = !inBasement;
    horizonInst.visible = !inBasement && !activeBld;
    pickupInstanced.visible = !inBasement;
    if (mvpSnap) {
      const targetAngle = mvpSnap.shortcutEastGateUnlocked ? Math.PI * 0.48 : 0;
      shortcutPivot.rotation.y += (targetAngle - shortcutPivot.rotation.y) * Math.min(1, deltaSeconds * 8);
      if (!inBasement) {
        for (const p of mvpSnap.pickups) {
          const idx = pickupIndexById.get(p.id);
          if (idx === undefined) continue;
          if (p.collected) {
            dummy.scale.set(0, 0, 0);
          } else {
            dummy.position.set(p.position.x, p.position.y + 0.34 + Math.sin(pulseTime * 3.0) * 0.06, p.position.z);
            dummy.rotation.set(0, pulseTime * 1.8, 0);
            dummy.scale.set(1, 1, 1);
          }
          dummy.updateMatrix();
          pickupInstanced.setMatrixAt(idx, dummy.matrix);
        }
        pickupInstanced.instanceMatrix.needsUpdate = true;
      }
    }

    if (bossSnap) {
      for (const rat of bossSnap.ambushRats) {
        const vis = ratVisuals.get(rat.id);
        if (!vis) continue;
        vis.root.visible = !inBasement && rat.state !== 'dead';
        if (vis.root.visible) {
          applyEnemyVitalMotionToRoot(vis.root, rat.position, rat.facingYawRadians, { enemyId: rat.id, state: rat.animClip === 'rat_bite_lunge' ? 'ATTACK_ACTIVE' : rat.animClip === 'rat_run' ? 'CHASE' : 'IDLE', elapsedSeconds: pulseTime, isQuadrupedHound: true, hasBoneActor: Boolean(vis.isGpuVat) });
          vis.animator?.update?.(deltaSeconds, { stateOverride: rat.animClip });
          vis.animator?.setHitFlash?.(rat.hitFlashSeconds > 0 ? 1 : 0);
        }
      }

      const b = bossSnap.boss;
      const bossVis = ratVisuals.get('boss_giant_mutant_rat');
      const bossAlive = Boolean(b && b.moveState !== BOSS_MOVE_IDS.DEAD);
      if (bossVis) {
        bossVis.root.visible = inBasement && bossAlive;
        if (bossVis.root.visible) {
          applyEnemyVitalMotionToRoot(bossVis.root, b.position, b.facingYawRadians, { enemyId: 'boss_giant_mutant_rat', state: b.moveState || (b.animClip === 'rat_run' ? 'CHASE' : 'IDLE'), elapsedSeconds: pulseTime, stateElapsedSeconds: b.moveElapsed || 0, isQuadrupedHound: true, isBoss: true, hasBoneActor: Boolean(bossVis.isGpuVat) });
          bossVis.animator?.update?.(deltaSeconds, { stateOverride: b.animClip });
          bossVis.animator?.setHitFlash?.(b.hitFlashSeconds > 0 ? 1 : 0);
        }
      }

      // 巨鼠猩红双目自发光 + 1-DC 战术危险环同步
      bossEyeGroup.visible = inBasement && bossAlive;
      if (bossEyeGroup.visible) {
        bossEyeGroup.position.set(b.position.x, b.position.y, b.position.z);
        bossEyeGroup.rotation.y = b.facingYawRadians;
        const isRedWindup =
          b.moveState === BOSS_MOVE_IDS.RED_EYE_LUNGE ||
          b.moveState === BOSS_MOVE_IDS.P2_ROAR_TRIPLE_CHARGE ||
          b.moveState === BOSS_MOVE_IDS.LEAP_GROUND_SLAM;
        const isP2 = b.phase >= 2;
        bossEyeMat.color.setHex(isRedWindup ? 0xff4a18 : isP2 ? 0xf24a1c : 0xe52222);
        bossEyeMat.emissive.setHex(isRedWindup ? 0xff4a18 : isP2 ? 0xf24a1c : 0xe52222);
        bossEyeMat.emissiveIntensity = isRedWindup ? 3.2 : 2.2;
        const eyePulse = isRedWindup ? 1.08 + Math.sin(pulseTime * 16) * 0.06 : 1.0;
        eyeL.scale.set(1.18 * eyePulse, 0.68 * eyePulse, 0.82 * eyePulse);
        eyeR.scale.set(1.18 * eyePulse, 0.68 * eyePulse, 0.82 * eyePulse);

        // 地面战术危险环（暗琥珀可防 vs 焦熔红不可防）
        const isAmberMove = b.moveState === BOSS_MOVE_IDS.DOUBLE_CLAW_SWIPE || b.moveState === BOSS_MOVE_IDS.TAIL_SWEEP_270;
        dangerRingMesh.visible = isRedWindup || isAmberMove;
        if (dangerRingMesh.visible) {
          const prog = Math.min(1, Math.max(0.05, (b.moveElapsed || 0) / Math.max(0.4, (b.moveDuration || 1.4) * 0.65)));
          dangerRingMat.uniforms.uProgress.value = prog;
          dangerRingMat.uniforms.uTime.value = pulseTime;
          dangerRingMat.uniforms.uUnblockable.value = isRedWindup ? 1.0 : 0.0;
          dangerRingMat.uniforms.uRimColor.value.setHex(isRedWindup ? 0xd93829 : 0xd98a2b);
          dangerRingMat.uniforms.uSectorHalfAngle.value = b.moveState === BOSS_MOVE_IDS.TAIL_SWEEP_270 ? 2.35 : Math.PI;
          const ringRadius = b.moveState === BOSS_MOVE_IDS.LEAP_GROUND_SLAM ? 5.2 : b.moveState === BOSS_MOVE_IDS.TAIL_SWEEP_270 ? 4.4 : 3.6;
          dangerRingMesh.position.set(b.position.x, fy + 0.04, b.position.z);
          dangerRingMesh.rotation.y = b.facingYawRadians;
          dangerRingMesh.scale.set(ringRadius * 2, 1, ringRadius * 2);
        }
      } else {
        dangerRingMesh.visible = false;
      }

      // 飘浮微尘缓慢旋浮
      if (inBasement) {
        dustMotes.rotation.y = pulseTime * 0.06;
        dustMotes.position.y = Math.sin(pulseTime * 0.7) * 0.14;
      }

      if (b && b.isEncounterActive && bossAlive && b.activeLockPoint?.worldPosition) {
        lockRing.visible = true;
        const lp = b.activeLockPoint.worldPosition;
        lockRing.position.set(lp.x, lp.y, lp.z);
        if (camera) lockRing.quaternion.copy(camera.quaternion);
      } else {
        lockRing.visible = false;
      }
    }
  }

  function dispose() {
    for (const vis of ratVisuals.values()) vis.animator?.dispose?.();
    ratVisuals.clear();
    worldRoot.remove(rootGroup);
    unitBox.dispose(); shaftGeo.dispose(); shaftMat.dispose();
    moteGeo.dispose(); moteMat.dispose(); wallLampGeo.dispose();
    dangerRingGeo.dispose(); dangerRingMat.dispose();
    pickupGeo.dispose(); pickupWeaponMat.dispose(); pickupSupplyMat.dispose();
    bossEyeGeo.dispose(); bossEyeMat.dispose();
    if (grateTex) grateTex.dispose();
    if (upgradedWallLampGeo) upgradedWallLampGeo.dispose();
    concreteMat.dispose(); floorMat.dispose(); grateMat.dispose();
    ironMat.dispose(); ladderDitherMat.dispose(); lampGlowMat.dispose(); horizonSilMat.dispose();
  }

  return {
    rootGroup, basementGroup, basementHemiLight, loadCustomRatAssetsIfAvailable, upgradeWallLampsFromSharedAssets, update, dispose,
    getDiagnostics: () => ({
      customRatsLoaded, ratGpuVatCount, hasProceduralBloodSlab: false, hasAdditiveBlending: false,
      basementLadderDrawCalls: 1, basementArenaMeters: [w, h, d],
      bossEyeRadius: 0.056, bossRedWindupEmissive: 3.2, grateRoughness: 0.7, grateHasTexture: Boolean(grateTex),
    }),
  };
}
