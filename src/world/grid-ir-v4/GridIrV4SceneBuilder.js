// GridIrV4SceneBuilder.js — 决策 #96 战线3C（四路编译结果 3D 构建器：L0 分层地面 + 3D SDF Dual Surface Nets 崖洞网格 + Synty 1-DC 吸附 + 林川/苏禾 V2.1 + [N] AI 寻路掩体层，<= 380L）。

import { mergeMetricPrimitives } from '../greybox-v3/GreyboxV3PrimitiveGeometry.js';

function makeNoiseTex(THREE, { base, patch, streak, repeat = 1, anisotropy = 8 }) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  let seed = 4242;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 380; i += 1) {
    ctx.fillStyle = i % 3 === 0 ? streak : patch;
    ctx.globalAlpha = 0.08 + rnd() * 0.16;
    ctx.fillRect(rnd() * 256, rnd() * 256, 8 + rnd() * 32, 6 + rnd() * 20);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGroundedFallbackHumanoid(THREE, { cloakHex = 0x9e2a2b, coatHex = 0x3b444f } = {}) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: cloakHex, roughness: 0.82 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8b295, roughness: 0.78 });
  const add = (w, h, d, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(0, y, z); m.castShadow = true; g.add(m); return m;
  };
  add(0.42, 0.72, 0.24, 1.08, 0, coatMat);
  add(0.24, 0.26, 0.24, 1.59, 0, skinMat);
  add(0.44, 0.76, 0.06, 0.98, -0.17, cloakMat);
  const legL = add(0.15, 0.72, 0.16, 0.36, 0, coatMat); legL.position.x = -0.12;
  const legR = add(0.15, 0.72, 0.16, 0.36, 0, coatMat); legR.position.x = 0.12;
  return g;
}

async function tryLoadCharacterGlb(THREE, GLTFLoader, url, targetHeightMeters = 1.72) {
  try {
    const gltf = await new GLTFLoader().loadAsync(url);
    if (!gltf?.scene) return null;
    gltf.scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = targetHeightMeters / Math.max(0.2, size.y);
    gltf.scene.scale.setScalar(scale);
    gltf.scene.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(gltf.scene);
    gltf.scene.position.y -= box2.min.y;
    gltf.scene.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true; c.receiveShadow = true;
        if (c.material && 'envMapIntensity' in c.material) c.material.envMapIntensity = 0.75;
      }
    });
    return gltf.scene;
  } catch (_err) {
    return null;
  }
}

function extractSingleGltfMesh(THREE, gltfScene, assetId, packTexCache) {
  gltfScene.updateMatrixWorld(true);
  let target = null;
  gltfScene.traverse((o) => { if (!target && o.isMesh && o.geometry) target = o; });
  if (!target) return null;
  const geo = target.geometry.clone();
  geo.applyMatrix4(target.matrixWorld);
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const srcMat = Array.isArray(target.material) ? target.material[0] : target.material;
  const mat = srcMat ? srcMat.clone() : new THREE.MeshStandardMaterial({ color: 0xaa9c8b, roughness: 0.86 });
  const pack = String(assetId || '').split('/')[0] || 'misc';
  if (mat.map) {
    if (packTexCache.has(pack)) {
      const dup = mat.map; mat.map = packTexCache.get(pack);
      if (dup !== mat.map) dup.dispose?.();
    } else {
      packTexCache.set(pack, mat.map);
    }
  }
  if ('roughness' in mat) mat.roughness = Math.max(0.58, Number(mat.roughness ?? 0.84));
  if ('envMapIntensity' in mat) mat.envMapIntensity = 0.68;
  return { geo, mat };
}

/**
 * 按 FTSceneGridIR 四路编译产物构建完整 3D 世界（L0 地面 + 3D SDF 崖洞 + Synty 实例 + 林川/苏禾 V2.1 + [N] AI 寻路掩体层）。
 */
export async function buildGridIrV4World({ THREE, GLTFLoader, renderer, compiled, hasCommercial = false }) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const rootGroup = new THREE.Group(); rootGroup.name = 'GridIrV4_Root';
  const abvGroup = new THREE.Group(); abvGroup.name = 'GridIrV4_Aboveground';
  const undGroup = new THREE.Group(); undGroup.name = 'GridIrV4_Underground';
  const aiDebugGroup = new THREE.Group(); aiDebugGroup.name = 'GridIrV4_AiNavAndCoverDebug';
  aiDebugGroup.visible = false;
  rootGroup.add(abvGroup, undGroup, aiDebugGroup);

  const disposableGeos = [];
  const disposableMats = [];
  const disposableTex = [];
  const mkMat = (texCfg, extra = {}) => {
    const map = texCfg ? makeNoiseTex(THREE, { ...texCfg, anisotropy }) : null;
    if (map) disposableTex.push(map);
    const m = new THREE.MeshStandardMaterial({ color: extra.color ?? 0xffffff, map, roughness: extra.roughness ?? 0.9, metalness: extra.metalness ?? 0.06, side: extra.side ?? THREE.FrontSide });
    disposableMats.push(m);
    return m;
  };

  const mats = {
    sand: mkMat({ base: '#a99173', patch: '#8d7558', streak: '#bfa889', repeat: 4 }, { roughness: 0.94 }),
    road: mkMat({ base: '#7d6c59', patch: '#5f5143', streak: '#9b8770', repeat: 2 }, { roughness: 0.91 }),
    room: mkMat({ base: '#9b8e7e', patch: '#807364', streak: '#b1a391', repeat: 2 }, { roughness: 0.88 }),
    roof: mkMat({ base: '#70513d', patch: '#543b2c', streak: '#8b684f', repeat: 2 }, { roughness: 0.78, metalness: 0.25 }),
    sdfCliff: mkMat({ base: '#8e735b', patch: '#6d5542', streak: '#ab8f72', repeat: 1 }, { roughness: 0.95, side: THREE.DoubleSide }),
    sdfCave: mkMat({ base: '#4a565e', patch: '#333e46', streak: '#64727c', repeat: 1 }, { roughness: 0.88, side: THREE.DoubleSide }),
    whitebox: mkMat(null, { color: 0xd6cfc2, roughness: 0.86 }),
    coverHalf: mkMat(null, { color: 0xb7a080, roughness: 0.9 }),
    coverFull: mkMat(null, { color: 0x8f4534, roughness: 0.78 }),
    caveFloor: mkMat({ base: '#545f66', patch: '#3e484f', streak: '#68747c', repeat: 2 }, { roughness: 0.86 }),
    wellStone: mkMat({ base: '#877d70', patch: '#685f54', streak: '#a09688', repeat: 1 }, { roughness: 0.92 }),
    beamBlue: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
  };
  disposableMats.push(mats.beamBlue);

  // ==================== 1. L0 分层平地（从 physicsAndCameraColliders.walkableSurfaces 直接合批生成！） ====================
  const roadSpecs = []; const roomSpecs = []; const roofSpecs = []; const caveFloorSpecs = [];
  for (const s of compiled.physicsAndCameraColliders.walkableSurfaces) {
    const sx = s.max[0] - s.min[0]; const sy = s.max[1] - s.min[1]; const sz = s.max[2] - s.min[2];
    const spec = { x: (s.min[0] + s.max[0]) * 0.5, y: (s.min[1] + s.max[1]) * 0.5, z: (s.min[2] + s.max[2]) * 0.5, sx, sy, sz };
    if (s.layerId === 'underground_rat_cave') caveFloorSpecs.push(spec);
    else if (s.layerId === 'aboveground_b01_roof') roofSpecs.push(spec);
    else if (s.cellType === 'room') roomSpecs.push(spec);
    else roadSpecs.push(spec);
  }
  // 室外基底废土沙盘 + 广场中央老石井 + B01 屋顶木护栏 + 溶洞天窗冷蓝光柱
  const basePlaneGeo = new THREE.PlaneGeometry(110, 90);
  basePlaneGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(basePlaneGeo);
  const basePlane = new THREE.Mesh(basePlaneGeo, mats.sand);
  basePlane.position.set(0, -0.18, 0); basePlane.receiveShadow = true;
  abvGroup.add(basePlane);

  for (const [name, specs, mat, parent] of [
    ['GridIrV4_L0RoadPlaza_1DC', roadSpecs, mats.road, abvGroup],
    ['GridIrV4_L0Rooms_1DC', roomSpecs, mats.room, abvGroup],
    ['GridIrV4_L0B01Roof_1DC', roofSpecs, mats.roof, abvGroup],
    ['GridIrV4_L0CaveFloor_1DC', caveFloorSpecs, mats.caveFloor, undGroup],
    ['GridIrV4_OldWellLandmark_1DC', [
      { kind: 'cyl', x: -2.5, y: 0.55, z: 0, r: 1.35, h: 1.1, seg: 8 },
      { x: -3.6, y: 1.65, z: 0, sx: 0.18, sy: 2.8, sz: 0.18 },
      { x: -1.4, y: 1.65, z: 0, sx: 0.18, sy: 2.8, sz: 0.18 },
      { kind: 'gable', x: -2.5, y: 2.85, z: 0, sx: 2.8, sy: 0.9, sz: 2.4 },
    ], mats.wellStone, abvGroup],
  ]) {
    const g = mergeMetricPrimitives(THREE, specs);
    if (!g) continue;
    disposableGeos.push(g);
    const m = new THREE.Mesh(g, mat);
    m.name = name; m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
  }

  // ==================== 2. 3D 稀疏 SDF Dual Surface Nets 有机崖壁与联通双室溶洞（直传 GPU BufferGeometry！） ====================
  const sdfMeshSummaries = [];
  for (const sdf of compiled.renderManifest.sdfMeshes) {
    if (!sdf.positions || sdf.triangleCount <= 0) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(sdf.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(sdf.normals, 3));
    geo.setIndex(new THREE.BufferAttribute(sdf.indices, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    disposableGeos.push(geo);
    const isCave = sdf.layerId === 'underground_rat_cave';
    const mesh = new THREE.Mesh(geo, isCave ? mats.sdfCave : mats.sdfCliff);
    mesh.name = `GridIrV4_SDF_${sdf.id}_1DC`;
    mesh.castShadow = !isCave;
    mesh.receiveShadow = true;
    (isCave ? undGroup : abvGroup).add(mesh);
    sdfMeshSummaries.push({ id: sdf.id, layerId: sdf.layerId, vertexCount: sdf.vertexCount, triangleCount: sdf.triangleCount });
  }
  // 地下溶洞天窗光柱 + 暖冷对比灯（凸显 SDF 双室溶洞立体雕刻感）
  const beamGeo = new THREE.CylinderGeometry(2.1, 3.2, 6.8, 16, 1, true);
  disposableGeos.push(beamGeo);
  const caveBeam = new THREE.Mesh(beamGeo, mats.beamBlue);
  caveBeam.position.set(17.5, -4.1, -5.0);
  undGroup.add(caveBeam);
  const skyPt = new THREE.PointLight(0x7dd3fc, 76, 34, 1.25); skyPt.position.set(17.5, -1.6, -5.0);
  const entryPt = new THREE.PointLight(0xf6ad55, 34, 24, 1.35); entryPt.position.set(-7.5, -4.2, -15.5);
  const tunPt = new THREE.PointLight(0xf6ad55, 28, 22, 1.35); tunPt.position.set(4.0, -4.6, -12.5);
  undGroup.add(skyPt, entryPt, tunPt);

  // ==================== 3. Synty 商业模块 InstancedMesh 1-DC 吸附（--no-commercial 零报错回退白盒！） ====================
  let commercialLoadedCount = 0;
  const packTexCache = new Map();
  const loadedGlbs = new Map();
  if (hasCommercial) {
    const loader = new GLTFLoader();
    const urlMap = new Map();
    for (const inst of compiled.renderManifest.moduleInstances) {
      if (inst.url && !urlMap.has(inst.assetId)) urlMap.set(inst.assetId, inst.url);
    }
    const entries = Array.from(urlMap.entries());
    const failedIds = [];
    for (let i = 0; i < entries.length; i += 6) {
      await Promise.all(entries.slice(i, i + 6).map(async ([assetId, url]) => {
        try {
          const gltf = await loader.loadAsync(url);
          const ext = extractSingleGltfMesh(THREE, gltf.scene, assetId, packTexCache);
          if (ext) { loadedGlbs.set(assetId, ext); disposableGeos.push(ext.geo); disposableMats.push(ext.mat); }
        } catch (_err) {
          failedIds.push(assetId);
        }
      }));
    }
  }

  const dummy = new THREE.Object3D();
  const fallbackAbvSpecs = []; const fallbackUndSpecs = [];
  for (const [layerKey, targetParent, fbSpecs] of [
    ['aboveground', abvGroup, fallbackAbvSpecs],
    ['underground', undGroup, fallbackUndSpecs],
  ]) {
    const byAsset = new Map();
    for (const inst of compiled.renderManifest.moduleInstances) {
      const isUnd = inst.layerId === 'underground_rat_cave';
      if ((layerKey === 'underground') !== isUnd) continue;
      if (loadedGlbs.has(inst.assetId)) {
        if (!byAsset.has(inst.assetId)) byAsset.set(inst.assetId, []);
        byAsset.get(inst.assetId).push(inst);
      } else if (inst.visualAabb) {
        const a = inst.visualAabb;
        fbSpecs.push({ x: (a.min[0] + a.max[0]) * 0.5, y: (a.min[1] + a.max[1]) * 0.5, z: (a.min[2] + a.max[2]) * 0.5, sx: a.size[0], sy: a.size[1], sz: a.size[2] });
      }
    }
    for (const [assetId, list] of byAsset.entries()) {
      const { geo, mat } = loadedGlbs.get(assetId);
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.name = `GridIrV4_Synty_${layerKey}_${assetId.replace(/\//g, '_')}_1DC`;
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      list.forEach((it, idx) => {
        dummy.position.set(it.position[0], it.position[1], it.position[2]);
        dummy.rotation.set(0, (it.yawDeg * Math.PI) / 180, 0);
        dummy.scale.set(it.scale[0], it.scale[1], it.scale[2]);
        dummy.updateMatrix();
        im.setMatrixAt(idx, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      targetParent.add(im);
      commercialLoadedCount += list.length;
    }
  }
  for (const [name, specs, parent] of [['GridIrV4_FallbackAbv_1DC', fallbackAbvSpecs, abvGroup], ['GridIrV4_FallbackUnd_1DC', fallbackUndSpecs, undGroup]]) {
    const g = mergeMetricPrimitives(THREE, specs);
    if (g) { disposableGeos.push(g); const m = new THREE.Mesh(g, mats.whitebox); m.name = name; m.castShadow = true; m.receiveShadow = true; parent.add(m); }
  }

  // ==================== 4. 林川 V2.1 实模 + 苏禾 V2.1 自主同伴实模（--no-commercial 零报错兜底） ====================
  const heroRoot = new THREE.Group(); heroRoot.name = 'GridIrV4_Hero_LinChuan_V21';
  const suheRoot = new THREE.Group(); suheRoot.name = 'GridIrV4_Companion_SuHe_V21';
  const [heroGlb, suheGlb] = hasCommercial
    ? await Promise.all([
        tryLoadCharacterGlb(THREE, GLTFLoader, '/shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.glb', 1.72),
        tryLoadCharacterGlb(THREE, GLTFLoader, '/shared-assets/glb/custom-3d/npc_suhe_engraver_v2_1_final.glb', 1.66),
      ])
    : [null, null];
  heroRoot.add(heroGlb || createGroundedFallbackHumanoid(THREE, { cloakHex: 0x9e2a2b, coatHex: 0x2f3842 }));
  suheRoot.add(suheGlb || createGroundedFallbackHumanoid(THREE, { cloakHex: 0x2a7f62, coatHex: 0x4b5563 }));
  rootGroup.add(heroRoot, suheRoot);

  // ==================== 5. [N] 键显隐：单 JSON 编译的 AI NavGrid + 阻挡格 + coverNodes + 实时 A* 路径线 ====================
  const unit = compiled.aiNavigationAndTactics.navGrid.unitMeters;
  const navSpecs = []; const blockedSpecs = []; const coverRingSpecs = [];
  for (const key of compiled.aiNavigationAndTactics.navGrid.walkableKeys) {
    const [lid, coords] = key.split(':');
    const [gx, gz] = coords.split(',').map(Number);
    const y = lid === 'underground_rat_cave' ? -7.42 : (lid === 'aboveground_b01_roof' ? 3.68 : 0.08);
    navSpecs.push({ x: gx * unit, y, z: gz * unit, sx: unit * 0.84, sy: 0.04, sz: unit * 0.84 });
  }
  for (const key of compiled.aiNavigationAndTactics.navGrid.blockedByL1Keys) {
    const [lid, coords] = key.split(':');
    const [gx, gz] = coords.split(',').map(Number);
    const y = lid === 'underground_rat_cave' ? -7.35 : 0.14;
    blockedSpecs.push({ x: gx * unit, y, z: gz * unit, sx: unit * 0.9, sy: 0.16, sz: unit * 0.9 });
  }
  for (const cv of compiled.aiNavigationAndTactics.coverNodes) {
    coverRingSpecs.push({ kind: 'cyl', x: cv.position[0], y: cv.position[1] + 0.18, z: cv.position[2], r: 1.15, h: 0.2, seg: 12 });
    coverRingSpecs.push({ kind: 'cyl', x: cv.position[0], y: cv.position[1] + 1.5, z: cv.position[2], rt: 0.12, rb: 0.24, h: 2.6, seg: 8 });
  }
  const dbgMats = {
    nav: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false }),
    blocked: new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.72, depthWrite: false }),
    cover: new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.78, depthWrite: false }),
    pathRibbon: new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.9, depthWrite: false }),
  };
  Object.values(dbgMats).forEach((m) => disposableMats.push(m));
  for (const [name, specs, mat] of [
    ['GridIrV4_NavWalkable_1DC', navSpecs, dbgMats.nav],
    ['GridIrV4_NavBlocked_1DC', blockedSpecs, dbgMats.blocked],
    ['GridIrV4_CoverNodes_1DC', coverRingSpecs, dbgMats.cover],
  ]) {
    const g = mergeMetricPrimitives(THREE, specs);
    if (g) { disposableGeos.push(g); aiDebugGroup.add(new THREE.Mesh(g, mat)); }
  }
  let aStarRibbonMesh = null;
  let lastPathSig = '';
  const updateCompanionPathLine = (pathWorld) => {
    const sig = Array.isArray(pathWorld) ? pathWorld.map((p) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`).join('|') : '';
    if (sig === lastPathSig) return;
    lastPathSig = sig;
    if (aStarRibbonMesh) { aiDebugGroup.remove(aStarRibbonMesh); aStarRibbonMesh.geometry.dispose(); aStarRibbonMesh = null; }
    if (!Array.isArray(pathWorld) || pathWorld.length < 2) return;
    const ribbonSpecs = [];
    for (let i = 0; i < pathWorld.length - 1; i += 1) {
      const a = pathWorld[i]; const b = pathWorld[i + 1];
      const dx = b.x - a.x; const dz = b.z - a.z;
      ribbonSpecs.push({ x: (a.x + b.x) * 0.5, y: a.y + 0.32, z: (a.z + b.z) * 0.5, sx: Math.hypot(dx, dz) + 0.3, sy: 0.16, sz: 0.42, ry: -Math.atan2(dz, dx) });
    }
    const g = mergeMetricPrimitives(THREE, ribbonSpecs);
    if (!g) return;
    aStarRibbonMesh = new THREE.Mesh(g, dbgMats.pathRibbon);
    aStarRibbonMesh.name = 'GridIrV4_CompanionAStarPath_1DC';
    aiDebugGroup.add(aStarRibbonMesh);
  };

  return {
    rootGroup, abvGroup, undGroup, aiDebugGroup, heroRoot, suheRoot,
    heroV21Loaded: Boolean(heroGlb), suheV21Loaded: Boolean(suheGlb),
    commercialLoadedCount, uniqueGlbCount: loadedGlbs.size, sdfMeshSummaries,
    updateCompanionPathLine,
    setLayerMode(layerId) {
      const isUnd = layerId === 'underground_rat_cave';
      abvGroup.visible = !isUnd;
      undGroup.visible = isUnd;
    },
    setAiDebugVisible(v) { aiDebugGroup.visible = Boolean(v); },
    dispose() {
      for (const g of disposableGeos) g.dispose?.();
      for (const m of disposableMats) m.dispose?.();
      for (const t of disposableTex) t.dispose?.();
    },
  };
}
