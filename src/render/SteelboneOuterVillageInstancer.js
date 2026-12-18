// SteelboneOuterVillageInstancer.js — 《废土中的正义》v0.5.0.0（决策 #88）22 栋马蹄山坳大聚落 13 件商业级套件 8-DC 超低耗合批挂载器（<= 290L）。
// 严格落实 GD-GW-STEELBONE-22B-088 §2~§3 & 60+ FPS 硬预算（PC <= 75 DC / Mobile <= 55 DC / VRAM <= 95 MB）：
//   1. 外圈 17 栋阶梯民居 H01~H17 按 M1~M4 分 4 组 InstancedMesh（4 DC，底部微沉 -0.18m 防露缝）；
//   2. 马蹄三面断崖 14 段分 wall_a/wall_b 2 组 InstancedMesh（2 DC）；
//   3. 同主图集的 26 段挡土墙 + 7 处石阶 + 5 组 17 座乱石坟 + 老石井 + 中央大灶 + 双木板桥 + 升级版 B05 废车牌哨塔合批为单 1 DC 超级网格（1 DC）+ 大灶炊烟（1 DC）= 全套件总计仅 8 DC！
//   4. 支持 --no-commercial 零 404 程序化单 InstancedMesh 回退，挂进 FT_PBR 并允许 Unity FTEditor 精准点选。

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { STEELBONE_V2_KIT_SLOTS } from '../config/assetSlotManifest.js';
import {
  DRY_STONE_STAIRS_PLACEMENTS,
  DRY_STONE_WALL_PLACEMENTS,
  HORSESHOE_CLIFF_PLACEMENTS,
  HOUSE_KIT_DIMENSIONS,
  NORTH_GRAVE_CLUSTERS,
  OUTER_VILLAGE_HOUSES_H01_H17,
  VILLAGE_SOUL_LANDMARKS,
} from '../sim/SteelboneTerrainHeightfield.js';
import {
  createCommunalStoveSmoke,
  disposeUnusedMaterialAndTextures,
  extractMergedGeometriesFromGltf,
  mergeGeometriesWithOptionalMatrices,
} from './SteelboneKitGeometryAndSmokeHelper.js';

const HOUSE_SINK_Y = -0.18;

export function createSteelboneOuterVillageInstancer({
  THREE,
  chunkGroup,
  isMobileTier = false,
  targetAnisotropy = 8,
  ftPbrAndAnim = null,
} = {}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'SteelboneV2OuterVillageAndLandmarks';
  chunkGroup.add(rootGroup);

  const gltfLoader = new GLTFLoader();
  const dummy = new THREE.Object3D();
  const colorScratch = new THREE.Color();
  const disposableGeos = [];
  const disposableMats = [];
  const loadedGeos = new Map();
  const sharedMaterialState = { primaryMat: null };
  let fallbackInstanced = null;
  let commercialMounted = false;
  let disposed = false;

  const stovePos = VILLAGE_SOUL_LANDMARKS.communalStove;
  const stoveSmoke = createCommunalStoveSmoke(THREE, stovePos.x, stovePos.y, stovePos.z);
  rootGroup.add(stoveSmoke.mesh);

  const diagnostics = {
    commercialKitLoaded: false,
    loadedKitAssetCount: 0,
    outerHouseCount: OUTER_VILLAGE_HOUSES_H01_H17.length,
    cliffCount: HORSESHOE_CLIFF_PLACEMENTS.length,
    stoneWallCount: DRY_STONE_WALL_PLACEMENTS.length,
    stoneStairsCount: DRY_STONE_STAIRS_PLACEMENTS.length,
    graveClusterCount: NORTH_GRAVE_CLUSTERS.length,
    b05LicenseTowerMounted: false,
    instancedBatchDrawCalls: 0,
  };

  function markPickable(mesh, label, extraMeta = {}) {
    mesh.userData.isBuilding = true;
    mesh.userData.ftPickable = true;
    mesh.userData.gameObject = {
      name: mesh.name,
      components: [{ componentType: 'SteelboneV2InstancedKit', name: label, enabled: true, ...extraMeta }],
    };
  }

  function buildProceduralFallback() {
    if (fallbackInstanced) {
      rootGroup.remove(fallbackInstanced);
      fallbackInstanced.geometry.dispose();
      fallbackInstanced.material.dispose();
      fallbackInstanced = null;
    }
    const items = [];
    for (const h of OUTER_VILLAGE_HOUSES_H01_H17) {
      const d = HOUSE_KIT_DIMENSIONS[h.kitKey];
      items.push({
        x: h.x, y: h.y + d.heightY * 0.5 + HOUSE_SINK_Y, z: h.z, sx: d.widthX, sy: d.heightY, sz: d.depthZ, rotY: h.rotY, hex: 0x7c7265,
        label: `${h.id}_${h.label}`,
        meta: { name: `${h.id}_${h.label}`, buildingId: h.id, physicsColliderId: h.collider?.id || `outer_house_${h.id}`, zone: h.zone },
      });
    }
    for (const c of HORSESHOE_CLIFF_PLACEMENTS) {
      items.push({
        x: c.x, y: c.y + 9.5, z: c.z, sx: 26 * (c.scaleX || 1), sy: 20 * (c.scaleY || 1), sz: 14, rotY: c.rotY, hex: 0x696258,
        label: c.id,
        meta: { name: c.id, buildingId: c.id, kind: c.kind },
      });
    }
    for (const w of DRY_STONE_WALL_PLACEMENTS) {
      items.push({ x: w.x, y: w.y + 0.9 * (w.scaleY || 1), z: w.z, sx: 6.0, sy: 1.8 * (w.scaleY || 1), sz: 1.1, rotY: w.rotY, hex: 0x80796d, label: w.id, meta: { name: w.id } });
    }
    for (const s of DRY_STONE_STAIRS_PLACEMENTS) {
      items.push({ x: s.x, y: s.y + 0.8 * (s.scaleY || 1), z: s.z, sx: 3.2, sy: 1.6 * (s.scaleY || 1), sz: 2.8, rotY: s.rotY, hex: 0x8d8578, label: s.id, meta: { name: s.id } });
    }
    for (const g of NORTH_GRAVE_CLUSTERS) {
      items.push({ x: g.x, y: g.y + 0.22, z: g.z, sx: 4.4, sy: 0.42, sz: 2.5, rotY: g.rotY, hex: 0x74706a, label: g.id, meta: { name: g.id } });
    }
    items.push({ x: VILLAGE_SOUL_LANDMARKS.oldStoneWell.x, y: 1.4, z: VILLAGE_SOUL_LANDMARKS.oldStoneWell.z, sx: 2.8, sy: 2.8, sz: 2.8, rotY: 0.3, hex: 0x7b756c, label: 'LANDMARK_OLD_STONE_WELL', meta: { name: '广场中轴老石井', physicsColliderId: VILLAGE_SOUL_LANDMARKS.oldStoneWell.collider.id } });
    items.push({ x: stovePos.x, y: 1.45, z: stovePos.z, sx: 3.4, sy: 2.9, sz: 2.2, rotY: -0.2, hex: 0x7a5c4a, label: 'LANDMARK_COMMUNAL_STOVE', meta: { name: '中央公共稀粥大灶', physicsColliderId: stovePos.collider.id } });
    for (const b of VILLAGE_SOUL_LANDMARKS.woodBridges) {
      items.push({ x: b.x, y: b.y, z: b.z, sx: 4.6, sy: 0.35, sz: 2.8, rotY: b.rotY, hex: 0x7e6448, label: b.id, meta: { name: b.label } });
    }
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0.08 });
    fallbackInstanced = new THREE.InstancedMesh(geo, mat, items.length);
    fallbackInstanced.name = 'SteelboneV2OuterVillageFallback_1DC';
    fallbackInstanced.castShadow = false;
    fallbackInstanced.receiveShadow = true;
    items.forEach((it, idx) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rotY || 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      fallbackInstanced.setMatrixAt(idx, dummy.matrix);
      colorScratch.setHex(it.hex);
      fallbackInstanced.setColorAt(idx, colorScratch);
    });
    fallbackInstanced.instanceMatrix.needsUpdate = true;
    if (fallbackInstanced.instanceColor) fallbackInstanced.instanceColor.needsUpdate = true;
    fallbackInstanced.computeBoundingBox?.();
    fallbackInstanced.computeBoundingSphere?.();
    fallbackInstanced.userData.instanceLabels = items.map((it) => it.label);
    fallbackInstanced.userData.instanceMetadata = items.map((it) => it.meta);
    markPickable(fallbackInstanced, 'SteelboneV2Fallback', { instanceCount: items.length });
    rootGroup.add(fallbackInstanced);
    diagnostics.instancedBatchDrawCalls = 2;
  }

  function addInstancedBatch(name, slotId, transforms, { castShadow = false, receiveShadow = true, label = name } = {}) {
    const entry = loadedGeos.get(slotId);
    if (!entry?.primaryGeo || !sharedMaterialState.primaryMat || transforms.length === 0) return 0;
    const inst = new THREE.InstancedMesh(entry.primaryGeo, sharedMaterialState.primaryMat, transforms.length);
    inst.name = name;
    inst.castShadow = castShadow;
    inst.receiveShadow = receiveShadow;
    const instanceLabels = [];
    const instanceMetadata = [];
    transforms.forEach((t, idx) => {
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.rotY || 0, 0);
      dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      const itemLabel = t.label || `${name}#${idx}`;
      instanceLabels.push(itemLabel);
      instanceMetadata.push(
        t.meta || {
          name: itemLabel,
          slotId,
          gameObject: {
            name: itemLabel,
            components: [
              { componentType: 'SteelboneV2InstancedBuilding', name: label, enabled: true, slotId, instanceIndex: idx },
            ],
          },
        }
      );
    });
    inst.instanceMatrix.needsUpdate = true;
    // 决策 #91：显式刷新 InstancedMesh 包围盒与包围球，确保 FTEngine v0.6.5.0 Raycaster 100% 精准单栋点选远离原点的 H01~H17/断崖
    inst.computeBoundingBox?.();
    inst.computeBoundingSphere?.();
    inst.userData.instanceLabels = instanceLabels;
    inst.userData.instanceMetadata = instanceMetadata;
    markPickable(inst, label, { slotId, instanceCount: transforms.length });
    rootGroup.add(inst);
    return 1;
  }

  buildProceduralFallback();

  async function mountCommercialKit(isCommercialAvailable = false) {
    if (disposed || !isCommercialAvailable || commercialMounted) return false;
    const entries = Object.values(STEELBONE_V2_KIT_SLOTS);
    const results = await Promise.allSettled(
      entries.map(
        (spec) =>
          new Promise((resolve, reject) => {
            gltfLoader.load(
              spec.url,
              (gltf) => {
                const sceneRoot = gltf.scene || gltf.scenes?.[0];
                if (!sceneRoot) {
                  reject(new Error(`empty scene for ${spec.slotId}`));
                  return;
                }
                resolve({ slotId: spec.slotId, sceneRoot });
              },
              undefined,
              reject
            );
          })
      )
    );
    if (disposed) return false;

    let loadedCount = 0;
    for (const res of results) {
      if (res.status !== 'fulfilled') continue;
      const { slotId, sceneRoot } = res.value;
      const extracted = extractMergedGeometriesFromGltf(
        THREE,
        sceneRoot,
        sharedMaterialState,
        isMobileTier,
        targetAnisotropy
      );
      if (extracted.primaryGeo) {
        disposableGeos.push(extracted.primaryGeo);
        loadedGeos.set(slotId, extracted);
        loadedCount += 1;
      }
    }

    if (loadedCount === 0 || !sharedMaterialState.primaryMat) return false;
    disposableMats.push(sharedMaterialState.primaryMat);

    if (fallbackInstanced) {
      rootGroup.remove(fallbackInstanced);
      fallbackInstanced.geometry.dispose();
      fallbackInstanced.material.dispose();
      fallbackInstanced = null;
    }

    let dcCount = 1; // stoveSmoke 1 DC
    // 1) 外圈 17 栋阶梯民居按 M1~M4 分 4 组 InstancedMesh（4 DC，底部微沉 -0.18m 防斜坡露缝，带单栋点选标签与碰撞体联动元数据）
    for (const [kitKey, slotId] of [
      ['M1', 'sbv2_house_m1'],
      ['M2', 'sbv2_house_m2'],
      ['M3', 'sbv2_house_m3'],
      ['M4', 'sbv2_house_m4'],
    ]) {
      const list = OUTER_VILLAGE_HOUSES_H01_H17.filter((h) => h.kitKey === kitKey).map((h) => ({
        x: h.x,
        y: h.y + HOUSE_SINK_Y,
        z: h.z,
        rotY: h.rotY,
        label: `${h.id}_${h.label}`,
        meta: {
          name: `${h.id}_${h.label}`,
          buildingId: h.id,
          physicsColliderId: h.collider?.id || `outer_house_${h.id}`,
          gameObject: {
            name: `${h.id}_${h.label}`,
            components: [
              {
                componentType: 'OuterHouseBuildingComponent',
                name: 'OuterHouseBuildingComponent',
                enabled: true,
                buildingId: h.id,
                kitKey: h.kitKey,
                zone: h.zone,
                slotId,
              },
            ],
          },
        },
      }));
      dcCount += addInstancedBatch(`OuterHouses_${kitKey}_Instanced`, slotId, list, {
        castShadow: false,
        label: `阶梯民居_${kitKey}`,
      });
    }

    // 2) 马蹄三面断崖 14 段分 wall_a/wall_b 2 组 InstancedMesh（2 DC，单段点选与写回全覆盖）
    dcCount += addInstancedBatch(
      'HorseshoeCliffs_WallA_Instanced',
      'sbv2_cliff_wall_a',
      HORSESHOE_CLIFF_PLACEMENTS.filter((c) => c.kind === 'wall_a').map((c) => ({
        x: c.x,
        y: c.y,
        z: c.z,
        rotY: c.rotY,
        sx: c.scaleX,
        sy: c.scaleY,
        sz: c.scaleZ,
        label: c.id,
        meta: {
          name: c.id,
          buildingId: c.id,
          gameObject: {
            name: c.id,
            components: [{ componentType: 'HorseshoeCliffComponent', name: 'HorseshoeCliffComponent', enabled: true, cliffId: c.id, kind: c.kind }],
          },
        },
      })),
      { castShadow: false, label: '马蹄断崖直段A' }
    );
    dcCount += addInstancedBatch(
      'HorseshoeCliffs_WallB_Instanced',
      'sbv2_cliff_wall_b',
      HORSESHOE_CLIFF_PLACEMENTS.filter((c) => c.kind === 'wall_b').map((c) => ({
        x: c.x,
        y: c.y,
        z: c.z,
        rotY: c.rotY,
        sx: c.scaleX,
        sy: c.scaleY,
        sz: c.scaleZ,
        label: c.id,
        meta: {
          name: c.id,
          buildingId: c.id,
          gameObject: {
            name: c.id,
            components: [{ componentType: 'HorseshoeCliffComponent', name: 'HorseshoeCliffComponent', enabled: true, cliffId: c.id, kind: c.kind }],
          },
        },
      })),
      { castShadow: false, label: '马蹄断崖折角B' }
    );

    // 3) 同图集静态地标（挡土墙 26 + 石阶 7 + 17 乱石坟 5 组 + 老石井 + 中央大灶 + 双木板桥）合批为单 1 DC 超级静态网格；
    // SP-54：B05 废车牌哨塔（sbv2_b05_watchtower）拆出为独立单栋可点选 THREE.Mesh，实现编辑器精准单栋选中（~6×6.6×4m）与独立 Transform 写回
    const superStaticEntries = [];
    const queueSuperStatic = (slotId, transforms) => {
      const geo = loadedGeos.get(slotId)?.primaryGeo;
      if (!geo) return false;
      for (const t of transforms) {
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.rotY || 0, 0);
        dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
        dummy.updateMatrix();
        superStaticEntries.push({ geo, matrix: dummy.matrix.clone(), disposeAfter: false });
      }
      return transforms.length > 0;
    };

    queueSuperStatic('sbv2_dry_stone_wall', DRY_STONE_WALL_PLACEMENTS.map((w) => ({ x: w.x, y: w.y - 0.12, z: w.z, rotY: w.rotY, sy: w.scaleY })));
    queueSuperStatic('sbv2_dry_stone_stairs', DRY_STONE_STAIRS_PLACEMENTS.map((s) => ({ x: s.x, y: s.y - 0.08, z: s.z, rotY: s.rotY, sy: s.scaleY })));
    queueSuperStatic('sbv2_stone_grave_cluster', NORTH_GRAVE_CLUSTERS.map((g) => ({ x: g.x, y: g.y - 0.04, z: g.z, rotY: g.rotY, sx: g.scale, sy: g.scale, sz: g.scale })));
    const well = VILLAGE_SOUL_LANDMARKS.oldStoneWell;
    queueSuperStatic('sbv2_old_stone_well', [{ x: well.x, y: well.y, z: well.z, rotY: well.rotY }]);
    queueSuperStatic('sbv2_communal_stove', [{ x: stovePos.x, y: stovePos.y, z: stovePos.z, rotY: stovePos.rotY }]);
    queueSuperStatic('sbv2_wood_plank_bridge', VILLAGE_SOUL_LANDMARKS.woodBridges.map((b) => ({ x: b.x, y: b.y - 0.36, z: b.z, rotY: b.rotY })));

    const b05Entry = loadedGeos.get('sbv2_b05_watchtower');
    if (b05Entry?.primaryGeo) {
      b05Entry.primaryGeo.computeBoundingBox();
      b05Entry.primaryGeo.computeBoundingSphere();
      const b05Mesh = new THREE.Mesh(b05Entry.primaryGeo, sharedMaterialState.primaryMat);
      b05Mesh.name = 'B05_王大爷哨塔';
      b05Mesh.position.set(76.0, 0.6, 26.0);
      b05Mesh.castShadow = !isMobileTier;
      b05Mesh.receiveShadow = true;
      markPickable(b05Mesh, 'B05_王大爷哨塔', {
        buildingId: 'B05',
        slotId: 'sbv2_b05_watchtower',
        standalone: true,
      });
      rootGroup.add(b05Mesh);
      diagnostics.b05LicenseTowerMounted = true;
      diagnostics.b05StandalonePickable = true;
      dcCount += 1;
    }

    const mergedLandmarksGeo = mergeGeometriesWithOptionalMatrices(THREE, superStaticEntries);
    // 决策 #91 VRAM 收口：立即释放已烘入超级合批的 6 件中间几何体（-6 geo / -1.50MB VRAM，严守 8 航点峰值 <= 90MB）
    for (const mergedSlotId of [
      'sbv2_dry_stone_wall',
      'sbv2_dry_stone_stairs',
      'sbv2_stone_grave_cluster',
      'sbv2_old_stone_well',
      'sbv2_communal_stove',
      'sbv2_wood_plank_bridge',
    ]) {
      const mergedEntry = loadedGeos.get(mergedSlotId);
      if (mergedEntry?.primaryGeo) {
        const gIdx = disposableGeos.indexOf(mergedEntry.primaryGeo);
        if (gIdx >= 0) disposableGeos.splice(gIdx, 1);
        mergedEntry.primaryGeo.dispose();
        loadedGeos.delete(mergedSlotId);
      }
    }
    if (mergedLandmarksGeo) {
      mergedLandmarksGeo.computeBoundingBox();
      mergedLandmarksGeo.computeBoundingSphere();
      disposableGeos.push(mergedLandmarksGeo);
      const landmarksMesh = new THREE.Mesh(mergedLandmarksGeo, sharedMaterialState.primaryMat);
      landmarksMesh.name = 'SteelboneV2LandmarksWallsSuperBatch_1DC';
      landmarksMesh.castShadow = !isMobileTier;
      landmarksMesh.receiveShadow = true;
      markPickable(landmarksMesh, '钢骨村地标石墙超级合批', {
        buildingId: 'VILLAGE_LANDMARKS',
        batchItems: superStaticEntries.length,
      });
      rootGroup.add(landmarksMesh);
      dcCount += 1;
    }

    ftPbrAndAnim?.upgradeSceneToFtPbr?.(rootGroup, {
      sunDirection: [0.35, 0.85, 0.38],
      sunColor: [1.0, 0.96, 0.88],
      skyColor: [0.76, 0.86, 0.96],
      groundColor: [0.46, 0.42, 0.36],
    });

    commercialMounted = true;
    diagnostics.commercialKitLoaded = true;
    diagnostics.loadedKitAssetCount = loadedCount;
    diagnostics.instancedBatchDrawCalls = dcCount;
    return true;
  }

  function update(deltaSeconds, camera) {
    if (disposed || !rootGroup.visible) return;
    stoveSmoke.update(deltaSeconds, camera);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stoveSmoke.dispose();
    if (fallbackInstanced) {
      fallbackInstanced.geometry.dispose();
      fallbackInstanced.material.dispose();
      fallbackInstanced = null;
    }
    for (const g of disposableGeos) g.dispose();
    for (const m of disposableMats) disposeUnusedMaterialAndTextures(m, null);
    disposableGeos.length = 0;
    disposableMats.length = 0;
    loadedGeos.clear();
    chunkGroup.remove(rootGroup);
  }

  return {
    rootGroup,
    mountCommercialKit,
    update,
    getDiagnostics: () => ({ ...diagnostics }),
    dispose,
  };
}
