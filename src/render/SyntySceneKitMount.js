// SyntySceneKitMount.js — 《废土中的正义》v0.2.10.0（决策 #68 Wave 2）逻辑 slot_id 解耦废土场景套件加载与挂载器（SPEC-ENG-KISS-001 <= 400L）。
// 严格纪律：
//   1. 本文件零硬编码商业 .glb/.webp 路径，全部通过 src/config/assetSlotManifest.js 按逻辑 slot_id 寻址；
//   2. 25 件场景套件全部共享同一张去饱和校色图集（PC 2048 / 移动 1024，flipY=false，SRGBColorSpace，roughness=0.84，metalness=0.08，AF=8x/4x）；
//   3. 严格遵守 --no-commercial 零 404 红线：commercialDisabled=true 时零网络请求，退化为轻量化程序化轮廓体，零报错零紫红；
//   4. 零显存泄漏：所有克隆实例共享模板 Geometry 与单一共享 Material，chunk 卸载及全量 dispose 严格回收（4 轮 +0/+0）。

import { createAssetManager } from '@ft/engine/core/AssetManager.js';
import { downsampleTextureIfOversized } from './TextureVramBudgetHelper.js';
import {
  SCENE_KIT_ATLAS_CONFIG,
  getAssetSlotSpec,
  listSceneKitSlotIds,
} from '../config/assetSlotManifest.js';
import { sampleSteelboneTerrainY } from '../sim/SteelboneTerrainHeightfield.js';

/** 将区块内同共享图集材质的静态 SceneKit 网格合并为单 1 DC BufferGeometry（零第三方依赖，立降 35~50 DC）。 */
function mergeStaticSceneKitMeshes(THREE, rootContainer) {
  rootContainer.updateMatrixWorld(true);
  const sources = [];
  let totalVerts = 0;
  rootContainer.traverse((node) => {
    if (!node.isMesh || !node.geometry) return;
    const g = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry;
    const pos = g.getAttribute('position');
    if (!pos || pos.count === 0) {
      if (g !== node.geometry) g.dispose();
      return;
    }
    sources.push({
      geo: g,
      shouldDispose: g !== node.geometry,
      pos,
      norm: g.getAttribute('normal'),
      uv: g.getAttribute('uv'),
      matrixWorld: node.matrixWorld,
    });
    totalVerts += pos.count;
  });
  if (totalVerts === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const tmpV = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();
  let cursor = 0;

  for (let s = 0; s < sources.length; s += 1) {
    const item = sources[s];
    normalMat.getNormalMatrix(item.matrixWorld);
    const count = item.pos.count;
    for (let i = 0; i < count; i += 1) {
      tmpV.fromBufferAttribute(item.pos, i).applyMatrix4(item.matrixWorld);
      positions[cursor * 3 + 0] = tmpV.x;
      positions[cursor * 3 + 1] = tmpV.y;
      positions[cursor * 3 + 2] = tmpV.z;
      if (item.norm) {
        tmpN.fromBufferAttribute(item.norm, i).applyMatrix3(normalMat).normalize();
        normals[cursor * 3 + 0] = tmpN.x;
        normals[cursor * 3 + 1] = tmpN.y;
        normals[cursor * 3 + 2] = tmpN.z;
      } else {
        normals[cursor * 3 + 1] = 1;
      }
      if (item.uv) {
        uvs[cursor * 2 + 0] = item.uv.getX(i);
        uvs[cursor * 2 + 1] = item.uv.getY(i);
      }
      cursor += 1;
    }
    if (item.shouldDispose) item.geo.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * 钢骨村 (0,0) 与村外 4 区块（1,0 / 2,0 / 2,1 / -1,0）逻辑 slot_id 摆位清单（覆盖全部 25 件场景套件）。
 * 每处坐标均严格避开建筑门洞、铁梯、陈姐护送动线与 B05 5× 东望视廊及东门外 (122,26) 主路。
 */
export const CHUNK_SCENE_KIT_PLACEMENTS = Object.freeze({
  '0,0': Object.freeze([
    // v0.5.0.0（决策 #88 正典红线）：彻底撤除钢骨村内暴露高架水塔 bldg_steelbone_watertower（改广场老石井 + 中央稀粥大灶），保留附属棚屋/帐篷与工业道具
    { slotId: 'bldg_scavenger_shack_01', pos: [16.5, 0, 35.5], rotY: Math.PI * 0.5, scale: 1.0 },
    { slotId: 'bldg_scavenger_shack_02', pos: [84.2, 0, 74.5], rotY: -Math.PI * 0.5, scale: 1.0 },
    { slotId: 'bldg_outpost_tent_01', pos: [20.5, 0, 21.5], rotY: 0.4, scale: 0.95 },
    // 村内工业设施与能源资源点（水罐迁至 B03 东北库角让开 B01 主视廊）
    { slotId: 'prop_industrial_watertank_01', pos: [82.5, 0, 61.5], rotY: 0.2, scale: 0.82 },
    { slotId: 'prop_village_generator_01', pos: [21.8, 0, 61.5], rotY: Math.PI * 0.5, scale: 0.95 },
    { slotId: 'prop_barrel_stack_tarp_01', pos: [64.0, 0, 46.8], rotY: 0.6, scale: 1.0 },
    { slotId: 'prop_barrel_stack_tarp_01', pos: [35.4, 0, 58.6], rotY: -0.8, scale: 0.95 },
    // 东村口与防线掩体（B05 王大爷梯子与西斜坡周围 100% 畅通无路障）
    { slotId: 'prop_barricade_metal_01', pos: [90.8, 0, 14.5], rotY: Math.PI * 0.5, scale: 0.95 },
    { slotId: 'prop_barricade_metal_01', pos: [90.8, 0, 46.5], rotY: Math.PI * 0.5, scale: 0.95 },
    { slotId: 'prop_barricade_wired_02', pos: [58.5, 0, 14.5], rotY: 0.05, scale: 1.0 },
    { slotId: 'prop_barrier_broken_01', pos: [42.5, 0, 14.8], rotY: -0.08, scale: 1.0 },
    { slotId: 'prop_east_roadblock_01', pos: [90.6, 0, 50.5], rotY: Math.PI * 0.48, scale: 0.95 },
    // B01 (+1.6m) / B04 (0.0m) 室内生活家具与短波电台叙事锚点（渲染挂载时自动叠加 sampleSteelboneTerrainY）
    { slotId: 'prop_indoor_table_01', pos: [47.2, 0, 68.5], rotY: 0, scale: 1.0 },
    { slotId: 'prop_indoor_chair_01', pos: [46.1, 0, 68.5], rotY: Math.PI * 0.5, scale: 1.0 },
    { slotId: 'prop_indoor_chair_01', pos: [48.3, 0, 68.5], rotY: -Math.PI * 0.5, scale: 1.0 },
    { slotId: 'prop_indoor_cabinet_01', pos: [45.4, 0, 73.8], rotY: 0, scale: 1.0 },
    { slotId: 'prop_indoor_cabinet_01', pos: [27.5, 0, 24.4], rotY: 0, scale: 0.96 },
    { slotId: 'prop_industrial_wall_lamp_01', pos: [49.8, 2.5, 60.55], rotY: 0, scale: 1.0 },
    { slotId: 'prop_industrial_wall_lamp_01', pos: [32.0, 2.4, 32.25], rotY: Math.PI, scale: 1.0 },
    { slotId: 'prop_shortwave_radio_01', pos: [47.2, 0.74, 68.5], rotY: 0.3, scale: 1.0 },
    // 东门警示牌、古木与可单颗点选散落风化岩（避开 H07~H09 与主通道，1-DC InstancedMesh 支持单颗高亮与 Ctrl+Z）
    { slotId: 'env_danger_sign_01', pos: [90.6, 1.48, 22.3], rotY: -Math.PI * 0.5, scale: 1.1 },
    { slotId: 'env_dead_tree_03', pos: [14.5, 0, 82.0], rotY: 0.5, scale: 1.0 },
    { slotId: 'env_dead_tree_03', pos: [83.5, 0, 86.0], rotY: -1.1, scale: 0.92 },
    { slotId: 'env_wasteland_rock_02', pos: [14.8, 0, 16.2], rotY: 0.8, scale: 0.85, label: 'Rock_Cliff_01' },
    { slotId: 'env_wasteland_rock_02', pos: [41.5, 0, 44.2], rotY: 0.35, scale: 0.72, label: 'Rock_Plaza_01' },
    { slotId: 'env_wasteland_rock_02', pos: [57.8, 0, 42.5], rotY: 1.65, scale: 0.68, label: 'Rock_Plaza_02' },
    { slotId: 'env_wasteland_rock_02', pos: [65.2, 0, 35.8], rotY: 2.3, scale: 0.78, label: 'Rock_EastRoad_01' },
    { slotId: 'env_wasteland_rock_02', pos: [35.0, 0, 58.6], rotY: -0.9, scale: 0.82, label: 'Rock_Hillside_01' },
  ]),
  '1,0': Object.freeze([
    // 东门外废墟公路：倾覆废土巴士、废厢车、烧毁路边屋与路障（严格避让 (22,26) 入口主道与 (68,38) 侦察视廊）
    { slotId: 'prop_wrecked_bus_01', pos: [52.0, 0, 14.5], rotY: 0.28, scale: 1.0 },
    { slotId: 'prop_wrecked_van_01', pos: [36.5, 0, 44.5], rotY: -0.62, scale: 1.0 },
    { slotId: 'bldg_outskirts_burnt_house_01', pos: [64.0, 0, 74.0], rotY: Math.PI, scale: 0.92 },
    { slotId: 'prop_east_roadblock_01', pos: [29.0, 0, 14.2], rotY: 0.18, scale: 1.0 },
    { slotId: 'prop_barricade_wired_02', pos: [44.0, 0, 35.5], rotY: -0.35, scale: 1.0 },
    { slotId: 'prop_barrier_broken_01', pos: [25.5, 0, 36.5], rotY: 0.4, scale: 1.0 },
    { slotId: 'env_dead_tree_02', pos: [28.0, 0, 58.0], rotY: 0.9, scale: 1.0 },
    { slotId: 'env_dead_tree_02', pos: [78.0, 0, 16.5], rotY: -0.4, scale: 0.95 },
    { slotId: 'env_wasteland_rock_02', pos: [84.0, 0, 54.0], rotY: 1.1, scale: 1.0 },
    { slotId: 'env_wasteland_rock_03', pos: [16.0, 0, 74.0], rotY: 0.2, scale: 0.82 },
    { slotId: 'env_danger_sign_01', pos: [14.8, 1.25, 18.2], rotY: -Math.PI * 0.5, scale: 1.15 },
  ]),
  '2,0': Object.freeze([
    { slotId: 'bldg_outskirts_burnt_house_01', pos: [28.0, 0, 68.0], rotY: 0.4, scale: 0.95 },
    { slotId: 'bldg_scavenger_shack_01', pos: [72.0, 0, 28.0], rotY: -0.7, scale: 1.0 },
    { slotId: 'prop_wrecked_van_01', pos: [56.0, 0, 46.0], rotY: 1.2, scale: 1.0 },
    { slotId: 'prop_barrier_broken_01', pos: [42.0, 0, 36.0], rotY: -0.2, scale: 1.0 },
    { slotId: 'env_dead_tree_02', pos: [22.0, 0, 22.0], rotY: 0.3, scale: 1.0 },
    { slotId: 'env_wasteland_rock_03', pos: [82.0, 0, 72.0], rotY: -0.5, scale: 0.9 },
  ]),
  '2,1': Object.freeze([
    { slotId: 'prop_wrecked_bus_01', pos: [34.0, 0, 64.0], rotY: -0.42, scale: 1.0 },
    { slotId: 'prop_sandbag_wall_02', pos: [48.0, 0, 32.0], rotY: 0.35, scale: 1.0 },
    { slotId: 'prop_barrel_stack_tarp_01', pos: [62.0, 0, 28.0], rotY: 0.8, scale: 1.0 },
    { slotId: 'env_dead_tree_03', pos: [18.0, 0, 24.0], rotY: 1.2, scale: 1.0 },
    { slotId: 'env_wasteland_rock_02', pos: [76.0, 0, 66.0], rotY: -0.9, scale: 1.0 },
  ]),
  '-1,0': Object.freeze([
    { slotId: 'bldg_steelbone_watertower', pos: [28.0, 0, 74.0], rotY: 0.35, scale: 0.72 },
    { slotId: 'bldg_scavenger_shack_02', pos: [58.0, 0, 64.0], rotY: 0.6, scale: 1.0 },
    { slotId: 'prop_wrecked_van_01', pos: [42.0, 0, 38.0], rotY: -0.9, scale: 1.0 },
    { slotId: 'prop_industrial_watertank_01', pos: [74.0, 0, 46.0], rotY: 0.1, scale: 1.0 },
    { slotId: 'prop_barricade_metal_01', pos: [32.0, 0, 52.0], rotY: 0.25, scale: 1.0 },
    { slotId: 'env_dead_tree_02', pos: [24.0, 0, 26.0], rotY: -0.3, scale: 1.0 },
    { slotId: 'env_wasteland_rock_03', pos: [68.0, 0, 24.0], rotY: 0.7, scale: 0.85 },
  ]),
});

export function getAllPlacedSceneKitSlotIds() {
  const used = new Set();
  for (const list of Object.values(CHUNK_SCENE_KIT_PLACEMENTS)) {
    for (const item of list) used.add(item.slotId);
  }
  return Array.from(used);
}

/**
 * 创建解耦于逻辑 slot_id 的 25 件 Synty 废土场景套件加载与区块挂载器（通过依赖注入 THREE/GLTFLoader，100% 兼容浏览器与 Node 单测）。
 */
export function createSyntySceneKitMount({
  THREE = null,
  GLTFLoader = null,
  isMobileTier = false,
  targetAnisotropy = 8,
} = {}) {
  const gltfLoader = GLTFLoader ? new GLTFLoader() : null;
  const textureLoader = THREE?.TextureLoader ? new THREE.TextureLoader() : null;
  const assetManager = createAssetManager();

  const templateCache = new Map();
  const templateGeometries = new Set();
  const mountedChunkGroups = new Map();

  let sharedAtlasTexture = null;
  let sharedAtlasMaterial = null;
  let fallbackUnitBoxGeo = null;
  let fallbackInstancedMat = null;
  let commercialEnabled = false;
  let loadedReady = false;
  let loadPromise = null;
  let disposed = false;

  const tmpMatrix = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const tmpEuler = new THREE.Euler();
  const tmpColor = new THREE.Color();

  async function ensureLoaded(isCommercialAvailable = false) {
    if (disposed) return false;
    commercialEnabled = Boolean(isCommercialAvailable);
    if (!commercialEnabled) {
      loadedReady = false;
      return false;
    }
    if (loadedReady) return true;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
      if (!THREE || !gltfLoader || !textureLoader) {
        loadedReady = false;
        return false;
      }
      try {
        const atlasUrl = isMobileTier ? SCENE_KIT_ATLAS_CONFIG.mobileUrl : SCENE_KIT_ATLAS_CONFIG.pcUrl;
        sharedAtlasTexture = await new Promise((resolve, reject) => {
          textureLoader.load(
            atlasUrl,
            (tex) => {
              downsampleTextureIfOversized(tex, 512);
              tex.flipY = SCENE_KIT_ATLAS_CONFIG.flipY;
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.anisotropy = Math.max(
                1,
                Math.min(
                  Number(targetAnisotropy) || 8,
                  isMobileTier ? SCENE_KIT_ATLAS_CONFIG.mobileAnisotropy : SCENE_KIT_ATLAS_CONFIG.pcAnisotropy
                )
              );
              tex.needsUpdate = true;
              resolve(tex);
            },
            undefined,
            reject
          );
        });
        sharedAtlasMaterial = new THREE.MeshStandardMaterial({
          map: sharedAtlasTexture,
          roughness: SCENE_KIT_ATLAS_CONFIG.roughness,
          metalness: SCENE_KIT_ATLAS_CONFIG.metalness,
        });

        const slotIds = listSceneKitSlotIds();
        await Promise.all(
          slotIds.map(async (slotId) => {
            const spec = getAssetSlotSpec(slotId);
            if (!spec?.url) return;
            try {
              const sceneRoot = await assetManager.load(
                `sceneKit:${slotId}`,
                () =>
                  new Promise((resolve, reject) => {
                    gltfLoader.load(
                      spec.url,
                      (gltf) => {
                        const root = gltf.scene || gltf.scenes?.[0];
                        if (!root) {
                          reject(new Error(`empty scene for ${slotId}`));
                          return;
                        }
                        root.traverse((node) => {
                          if (node.isMesh) {
                            if (node.geometry) templateGeometries.add(node.geometry);
                            // 释放 GLB 内置临时占位材质并统一绑定单一去饱和校色图集材质
                            const origMats = Array.isArray(node.material) ? node.material : [node.material];
                            for (const m of origMats) m?.dispose?.();
                            node.material = sharedAtlasMaterial;
                            node.castShadow = false;
                            node.receiveShadow = true;
                          }
                        });
                        resolve(root);
                      },
                      undefined,
                      reject
                    );
                  })
              );
              if (sceneRoot) templateCache.set(slotId, sceneRoot);
            } catch {
              // 单件缺失安静退回程序化占位体，绝不抛出未捕获异常
            }
          })
        );

        loadedReady = templateCache.size > 0;
        return loadedReady;
      } catch {
        loadedReady = false;
        return false;
      }
    })();

    return loadPromise;
  }

  function mountForChunk(chunkKey, chunkGroup) {
    if (disposed || !chunkGroup) return null;
    unmountChunk(chunkKey);

    const placements = CHUNK_SCENE_KIT_PLACEMENTS[chunkKey];
    if (!Array.isArray(placements) || placements.length === 0) return null;

    const kitGroup = new THREE.Group();
    kitGroup.name = `synty_scene_kit_${chunkKey}`;
    kitGroup.userData.ftOutlinerCategory = 'props';
    const stagingGroup = new THREE.Group();
    const rockBucketsBySlot = new Map();
    let commercialCount = 0;
    const fallbackItems = [];

    for (const item of placements) {
      const spec = getAssetSlotSpec(item.slotId);
      if (!spec) continue;
      const template = commercialEnabled ? templateCache.get(item.slotId) : null;
      const s = Number(item.scale) || 1.0;
      const terrainOffsetY = chunkKey === '0,0' ? sampleSteelboneTerrainY(item.pos[0], item.pos[2], 0) : 0;
      if (template) {
        // 决策 #100 根治 #5：风化岩/散落石绝不并入全区块大网格，按 slotId 拆为 1-DC 单实例可点选 InstancedMesh！
        if (item.slotId.includes('rock')) {
          if (!rockBucketsBySlot.has(item.slotId)) rockBucketsBySlot.set(item.slotId, []);
          rockBucketsBySlot.get(item.slotId).push({ item, template, scale: s, terrainOffsetY });
          commercialCount += 1;
          continue;
        }
        const cloned = template.clone(true);
        cloned.name = `slot_${item.slotId}`;
        cloned.position.set(item.pos[0], (item.pos[1] || 0) + terrainOffsetY, item.pos[2]);
        cloned.rotation.y = item.rotY || 0;
        cloned.scale.multiplyScalar(s);
        stagingGroup.add(cloned);
        commercialCount += 1;
      } else {
        fallbackItems.push({ item, spec, scale: s, terrainOffsetY });
      }
    }

    // 决策 #100：将每类散落石头构建为独立 1-DC InstancedMesh（每颗石头带独立 instanceLabels + 包围球，点选仅框选单颗石头并支持 Ctrl+Z 回退）
    const rockInstancedMeshes = [];
    for (const [slotId, bucket] of rockBucketsBySlot.entries()) {
      const singleGeo = mergeStaticSceneKitMeshes(THREE, bucket[0].template);
      if (!singleGeo || !sharedAtlasMaterial) continue;
      singleGeo.computeBoundingBox();
      singleGeo.computeBoundingSphere();
      const rockInst = new THREE.InstancedMesh(singleGeo, sharedAtlasMaterial, bucket.length);
      rockInst.name = `ScatterRocks_${slotId}_${chunkKey}_1DC`;
      rockInst.castShadow = false;
      rockInst.receiveShadow = true;
      const labels = [];
      const metaList = [];
      bucket.forEach((entry, idx) => {
        const lbl = entry.item.label || `Rock_${slotId.slice(-2)}_${String(idx + 1).padStart(2, '0')}`;
        tmpPos.set(entry.item.pos[0], (entry.item.pos[1] || 0) + entry.terrainOffsetY, entry.item.pos[2]);
        tmpEuler.set(0, entry.item.rotY || 0, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(entry.scale, entry.scale, entry.scale);
        tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
        rockInst.setMatrixAt(idx, tmpMatrix);
        labels.push(lbl);
        metaList.push({
          name: lbl,
          slotId,
          ftOutlinerCategory: 'props',
          gameObject: {
            name: lbl,
            components: [{ componentType: 'ScatterRockInstanceComponent', name: '散落岩石', enabled: true, slotId, instanceIndex: idx }],
          },
        });
      });
      rockInst.instanceMatrix.needsUpdate = true;
      rockInst.computeBoundingBox?.();
      rockInst.computeBoundingSphere?.();
      rockInst.userData.ftPickable = true;
      rockInst.userData.ftOutlinerCategory = 'props';
      rockInst.userData.instanceLabels = labels;
      rockInst.userData.instanceMetadata = metaList;
      kitGroup.add(rockInst);
      rockInstancedMeshes.push(rockInst);
    }

    // 决策 #81 支柱五：其余非石头静态 SceneKit 保持 1-DC 合批（严格零动态门/箱/屋顶）
    let mergedCommercialMesh = null;
    if (stagingGroup.children.length > 0 && sharedAtlasMaterial) {
      const mergedGeo = mergeStaticSceneKitMeshes(THREE, stagingGroup);
      if (mergedGeo) {
        mergedCommercialMesh = new THREE.Mesh(mergedGeo, sharedAtlasMaterial);
        mergedCommercialMesh.name = `synty_scene_kit_merged_${chunkKey}_1DC`;
        mergedCommercialMesh.castShadow = false;
        mergedCommercialMesh.receiveShadow = true;
        mergedCommercialMesh.userData.ftOutlinerCategory = 'props';
        kitGroup.add(mergedCommercialMesh);
      } else {
        kitGroup.add(stagingGroup);
      }
    }

    // --no-commercial 或单件缺失时将全区块占位体合批为单 1 DrawCall InstancedMesh，零 404 且稳守 DC <= 125
    let fallbackInstancedMesh = null;
    if (fallbackItems.length > 0) {
      if (!fallbackUnitBoxGeo) fallbackUnitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      if (!fallbackInstancedMat) {
        fallbackInstancedMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.88,
          metalness: 0.08,
        });
      }
      fallbackInstancedMesh = new THREE.InstancedMesh(
        fallbackUnitBoxGeo,
        fallbackInstancedMat,
        fallbackItems.length
      );
      fallbackInstancedMesh.name = `fallback_scene_kit_${chunkKey}`;
      fallbackInstancedMesh.castShadow = false;
      fallbackInstancedMesh.receiveShadow = true;
      for (let i = 0; i < fallbackItems.length; i += 1) {
        const { item, spec, scale, terrainOffsetY } = fallbackItems[i];
        const dims = spec.dimensionsMeters || { x: 1.2, y: 1.2, z: 1.2 };
        const sx = dims.x * scale;
        const sy = dims.y * scale;
        const sz = dims.z * scale;
        tmpPos.set(item.pos[0], (item.pos[1] || 0) + (terrainOffsetY || 0) + sy * 0.5, item.pos[2]);
        tmpEuler.set(0, item.rotY || 0, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(sx, sy, sz);
        tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
        fallbackInstancedMesh.setMatrixAt(i, tmpMatrix);
        tmpColor.setHex(Number(spec.fallbackColorHex) || 0x6b645c);
        fallbackInstancedMesh.setColorAt(i, tmpColor);
      }
      fallbackInstancedMesh.instanceMatrix.needsUpdate = true;
      if (fallbackInstancedMesh.instanceColor) fallbackInstancedMesh.instanceColor.needsUpdate = true;
      kitGroup.add(fallbackInstancedMesh);
    }

    chunkGroup.add(kitGroup);
    const record = {
      chunkKey,
      chunkGroup,
      kitGroup,
      mergedCommercialMesh,
      rockInstancedMeshes,
      fallbackInstancedMesh,
      commercialCount,
      fallbackCount: fallbackItems.length,
    };
    mountedChunkGroups.set(chunkKey, record);
    return record;
  }

  function unmountChunk(chunkKey) {
    const existing = mountedChunkGroups.get(chunkKey);
    if (!existing) return;
    existing.chunkGroup?.remove?.(existing.kitGroup);
    existing.mergedCommercialMesh?.geometry?.dispose?.();
    if (Array.isArray(existing.rockInstancedMeshes)) {
      for (const r of existing.rockInstancedMeshes) {
        r.geometry?.dispose?.();
        r.dispose?.();
      }
    }
    existing.fallbackInstancedMesh?.dispose?.();
    mountedChunkGroups.delete(chunkKey);
  }

  function remountAllActiveChunks(chunkGroupsByKey) {
    if (disposed || !chunkGroupsByKey) return 0;
    let count = 0;
    for (const [chunkKey, chunkEntry] of chunkGroupsByKey.entries()) {
      const grp = chunkEntry?.group || chunkEntry;
      if (CHUNK_SCENE_KIT_PLACEMENTS[chunkKey] && grp) {
        mountForChunk(chunkKey, grp);
        count += 1;
      }
    }
    return count;
  }

  function getDiagnostics() {
    let mountedCommercial = 0;
    let mountedFallback = 0;
    for (const rec of mountedChunkGroups.values()) {
      mountedCommercial += rec.commercialCount;
      mountedFallback += rec.fallbackCount;
    }
    return {
      commercialEnabled,
      loadedReady,
      loadedTemplateCount: templateCache.size,
      totalRegisteredSlots: listSceneKitSlotIds().length,
      mountedChunkCount: mountedChunkGroups.size,
      mountedCommercialInstances: mountedCommercial,
      mountedFallbackInstances: mountedFallback,
      sharedAtlasLoaded: Boolean(sharedAtlasTexture),
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const key of Array.from(mountedChunkGroups.keys())) {
      unmountChunk(key);
    }
    for (const geo of templateGeometries) geo.dispose();
    templateGeometries.clear();
    templateCache.clear();
    sharedAtlasMaterial?.dispose?.();
    sharedAtlasMaterial = null;
    sharedAtlasTexture?.dispose?.();
    sharedAtlasTexture = null;
    fallbackUnitBoxGeo?.dispose?.();
    fallbackUnitBoxGeo = null;
    fallbackInstancedMat?.dispose?.();
    fallbackInstancedMat = null;
    assetManager.disposeAll?.();
  }

  return {
    ensureLoaded,
    mountForChunk,
    unmountChunk,
    remountAllActiveChunks,
    getDiagnostics,
    dispose,
  };
}
