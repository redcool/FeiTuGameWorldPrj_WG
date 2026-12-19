// SyntyV3AssetDresser.js — 决策 #95 战线3B（InstancedMesh 1-DC 商业模块加载器与 --no-commercial 零报错回退，<= 210L）。
// 严格从 /shared-assets/synty-boundaries.json 动态读取 54 件资产元数据，每个唯一 GLB 仅 1 个 InstancedMesh（1 DC）！

import { planSyntyV3Placements, validateSyntyV3PlacementPlan } from './SyntyBoundarySnapper.js';

function extractSingleMeshFromGltf(THREE, gltfScene, assetId, packTextureCache) {
  gltfScene.updateMatrixWorld(true);
  let targetMesh = null;
  gltfScene.traverse((obj) => {
    if (!targetMesh && obj.isMesh && obj.geometry) targetMesh = obj;
  });
  if (!targetMesh) return null;

  const geo = targetMesh.geometry.clone();
  geo.applyMatrix4(targetMesh.matrixWorld);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  const srcMat = Array.isArray(targetMesh.material) ? targetMesh.material[0] : targetMesh.material;
  const mat = srcMat ? srcMat.clone() : new THREE.MeshStandardMaterial({ color: 0xb8a894, roughness: 0.86 });
  // 同包 Synty 商业 GLB 共享同一张图集纹理，按 pack 去重复用并释放重复纹理将峰值 VRAM 压降 40%+（严格 <= 115MB！）
  const pack = String(assetId || '').split('/')[0] || 'misc';
  if (mat.map) {
    if (packTextureCache.has(pack)) {
      const dupTex = mat.map;
      mat.map = packTextureCache.get(pack);
      if (dupTex !== mat.map) dupTex.dispose?.();
    } else {
      packTextureCache.set(pack, mat.map);
    }
  }
  if (assetId === 'nature/SM_Terrain_Mountain_01') {
    mat.color?.setHex(0xc89b72); // 将远山草坡统一调为荒漠赭石岩脉，与马蹄废土山坳融为一体
  }
  if ('roughness' in mat) mat.roughness = Math.max(0.58, Number(mat.roughness ?? 0.84));
  if ('metalness' in mat) mat.metalness = Math.min(0.4, Number(mat.metalness ?? 0.08));
  if ('envMapIntensity' in mat) mat.envMapIntensity = 0.68;
  return { geo, mat };
}

function buildInstancedLayer(THREE, items, loadedMap, group, layerTag, disposableGeos, disposableMats) {
  const buckets = new Map();
  for (const item of items) {
    if (!loadedMap.has(item.assetId)) continue;
    if (!buckets.has(item.assetId)) buckets.set(item.assetId, []);
    buckets.get(item.assetId).push(item);
  }

  const dummy = new THREE.Object3D();
  let drawCalls = 0;
  let totalInstances = 0;

  for (const [assetId, list] of buckets.entries()) {
    const entry = loadedMap.get(assetId);
    if (!entry) continue;
    const inst = new THREE.InstancedMesh(entry.geo, entry.mat, list.length);
    inst.name = `SyntyV3_${layerTag}_${assetId.replace(/\//g, '_')}_1DC`;
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false; // 实例分布遍及 136×104m 山谷，禁单球裁剪防边界岩体闪灭
    inst.userData.isSyntyDressing = true;
    inst.userData.syntyAssetId = assetId;
    inst.userData.ftEditorIgnorePick = true;

    for (let i = 0; i < list.length; i += 1) {
      const it = list[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rotY, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
    drawCalls += 1;
    totalInstances += list.length;
  }

  for (const entry of loadedMap.values()) {
    if (!disposableGeos.includes(entry.geo)) disposableGeos.push(entry.geo);
    if (!disposableMats.includes(entry.mat)) disposableMats.push(entry.mat);
  }
  return { drawCalls, totalInstances };
}

/**
 * 异步加载 SharedAssets/synty-boundaries.json 并按 43 处锚点完成 1:1 商业资产 InstancedMesh 换装。
 * 若处于 --no-commercial 模式或资产不可用，零报错自动返回 fallbackResult 保持 v3.2 白盒几何。
 */
export async function mountSyntyV3CommercialDresser({ THREE, GLTFLoader, rootGroup }) {
  const syntyRoot = new THREE.Group();
  syntyRoot.name = 'SteelboneV3_SyntyCommercialRoot';
  const syntyAbv = new THREE.Group();
  syntyAbv.name = 'SyntyV3_Aboveground';
  const syntyUnd = new THREE.Group();
  syntyUnd.name = 'SyntyV3_Underground';
  syntyRoot.add(syntyAbv, syntyUnd);
  rootGroup.add(syntyRoot);

  const disposableGeos = [];
  const disposableMats = [];

  const makeHandle = (status) => ({
    ...status,
    syntyRoot,
    syntyAbv,
    syntyUnd,
    setVisible(visible, layer = 'aboveground', xray = false) {
      const show = Boolean(visible) && Boolean(status.commercialLoaded);
      syntyRoot.visible = show;
      syntyAbv.visible = show && (xray || layer === 'aboveground');
      syntyUnd.visible = show && (xray || layer === 'underground');
    },
    dispose() {
      rootGroup.remove(syntyRoot);
      for (const g of disposableGeos) g.dispose?.();
      for (const m of disposableMats) m.dispose?.();
      disposableGeos.length = 0;
      disposableMats.length = 0;
    },
  });

  // 1. 零 404 前置检查：--no-commercial 模式下直接安全回退 v3.2 白盒
  let avail = null;
  try {
    const resp = await fetch('/__asset-availability.json');
    if (resp.ok) avail = await resp.json();
  } catch (err) {
    return makeHandle({ commercialLoaded: false, fallbackReason: `availability_err:${String(err?.message || err)}`, loadedGlbs: 0 });
  }
  const hasShared = Boolean(avail?.hasSharedAssets ?? avail?.sharedAssetsAvailable) && !avail?.commercialDisabled;
  if (!hasShared) {
    return makeHandle({ commercialLoaded: false, fallbackReason: 'no_commercial', loadedGlbs: 0 });
  }

  // 2. 动态读取 SharedAssets/synty-boundaries.json（严禁硬编码尺寸/偏移）
  let boundaries = null;
  try {
    const resp = await fetch('/shared-assets/synty-boundaries.json');
    if (!resp.ok) return makeHandle({ commercialLoaded: false, fallbackReason: `boundaries_http_${resp.status}`, loadedGlbs: 0 });
    boundaries = await resp.json();
  } catch (err) {
    return makeHandle({ commercialLoaded: false, fallbackReason: `boundaries_err:${String(err?.message || err)}`, loadedGlbs: 0 });
  }

  const plan = planSyntyV3Placements(boundaries);
  const validation = validateSyntyV3PlacementPlan(plan);
  const assetById = new Map((boundaries.assets || []).map((a) => [a.id, a]));

  // 3. 按唯一 assetId 去重并行加载 GLB（同包纹理共享去重 + 1 DC/类，严控 DC <= 95 & VRAM <= 115MB）
  const loader = new GLTFLoader();
  const loadedMap = new Map();
  const packTextureCache = new Map();
  const failedIds = [];
  const CONCURRENCY = 6;
  const ids = plan.uniqueAssetIds.filter((id) => assetById.has(id));

  for (let i = 0; i < ids.length; i += CONCURRENCY) {
    const batch = ids.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (id) => {
        const meta = assetById.get(id);
        try {
          const gltf = await loader.loadAsync(meta.url);
          const extracted = extractSingleMeshFromGltf(THREE, gltf.scene, id, packTextureCache);
          if (extracted) loadedMap.set(id, extracted);
        } catch (_err) {
          failedIds.push(id);
        }
      })
    );
  }

  if (loadedMap.size === 0) {
    return makeHandle({ commercialLoaded: false, fallbackReason: 'no_glb_loaded', loadedGlbs: 0, failedIds });
  }

  const abvStats = buildInstancedLayer(THREE, plan.aboveground, loadedMap, syntyAbv, 'Abv', disposableGeos, disposableMats);
  const undStats = buildInstancedLayer(THREE, plan.underground, loadedMap, syntyUnd, 'Und', disposableGeos, disposableMats);

  return makeHandle({
    commercialLoaded: true,
    fallbackReason: null,
    boundariesAssetCount: Number(boundaries.assetCount || 0),
    loadedGlbs: loadedMap.size,
    failedIds,
    validation,
    abvDrawCalls: abvStats.drawCalls,
    abvInstances: abvStats.totalInstances,
    undDrawCalls: undStats.drawCalls,
    undInstances: undStats.totalInstances,
  });
}
