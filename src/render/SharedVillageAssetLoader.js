// SharedVillageAssetLoader.js — 钢骨村与村外 POI 的 SharedAssets 零拷贝按需加载器与 --no-commercial 零 404 门禁（<= 595L）。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cloneSkinnedHierarchy, createHumanoidAnimationClipPlayer, diagnoseSkinnedRig } from '@ft/engine/animation/character-camera-rig/index.js';
import { createAssetManager } from '@ft/engine/core/AssetManager.js';
import { createNpcGpuVatInstance } from './NpcGpuVatFactory.js';
import {
  downsampleTextureIfOversized,
  optimizeGltfSceneTextures,
  optimizeNpcV21SceneTextures,
} from './TextureVramBudgetHelper.js';

const SHARED_TEXTURE_PATHS = Object.freeze({
  apoc01: './shared-assets/textures/synty-apocalypse/PolygonApocalypse_Texture_01_A_2048.webp',
});
const MECH_ATLAS_URL = './shared-assets/textures/synty-mech/PolygonMech_Texture_01_C_1024.webp';

const FORMA_GLB_PATHS = Object.freeze({
  formaBlastDoor: './shared-assets/glb/forma/bunker03_blast_door.glb',
  formaLootCrate: './shared-assets/glb/forma/loot_crate_high_entropy.glb',
  formaWatchtower: './shared-assets/glb/forma/steelbone_watchtower.glb',
  formaRustedScoutDrone: './shared-assets/glb/forma/rusted_scout_drone.glb',
  formaRadCockroach: './shared-assets/glb/forma/rad_cockroach.glb',
  formaLmgHunter: './shared-assets/glb/forma/lmg_hunter_quadruped.glb',
  formaWarningGong: './shared-assets/glb/forma/steelbone_warning_gong.glb',
  formaHerbRack: './shared-assets/glb/forma/steelbone_herb_rack.glb',
  formaBreadOven: './shared-assets/glb/forma/steelbone_bread_oven.glb',
  formaScopeTripod: './shared-assets/glb/forma/steelbone_scope_tripod.glb',
  formaMk4Defender: './shared-assets/glb/forma/mk4_wheeled_defender.glb',
  formaDryGrassTuft: './shared-assets/glb/forma/wasteland_dry_grass_tuft.glb',
  formaCageLamp: './shared-assets/glb/forma/steelbone_cage_lamp.glb',
});

const SYNTY_PROP_GLB_PATHS = Object.freeze({
  propLaptop: './shared-assets/glb/synty-apocalypse/SM_Item_Laptop_01.glb',
  propAmmoCrate: './shared-assets/glb/synty-apocalypse/SM_Item_Ammo_Crate_01.glb',
  propToolbox: './shared-assets/glb/synty-apocalypse/SM_Prop_ToolBox_01.glb',
  propWorkbench: './shared-assets/glb/synty-apocalypse/SM_Prop_Workbench_01.glb',
  propCrateClosed: './shared-assets/glb/synty-apocalypse/SM_Prop_Crate_01.glb',
  propPowerBox: './shared-assets/glb/synty-apocalypse/SM_Prop_PowerBoxes_01.glb',
  propMedicalShelf: './shared-assets/glb/synty-apocalypse/SM_Prop_Medical_Shelf_01.glb',
  propMedicalContainer: './shared-assets/glb/synty-apocalypse/SM_Prop_Medical_Container_01.glb',
  propDesk: './shared-assets/glb/synty-apocalypse/SM_Prop_Desk_01.glb',
  propFirePit: './shared-assets/glb/synty-apocalypse/SM_Prop_FirePit_01.glb',
  propCarWrecked: './shared-assets/glb/synty-apocalypse/SM_Prop_Car_Wrecked_01.lod1.glb',
  propSignSafeHouse: './shared-assets/glb/synty-apocalypse/SM_Prop_Sign_SafeHouse_01.glb',
  propSignRepairs: './shared-assets/glb/synty-apocalypse/SM_Prop_Sign_Repairs_01.glb',
  propQuarantineGate: './shared-assets/glb/synty-apocalypse/SM_Prop_Wall_Quarantine_Gate_01.glb',
  propBarrelWarning: './shared-assets/glb/synty-apocalypse/SM_Prop_Barrel_Warning_01.glb',
  propBedBunk: './shared-assets/glb/synty-apocalypse/SM_Prop_Bed_Bunk_01.glb',
  propBedHospital: './shared-assets/glb/synty-apocalypse/SM_Prop_Bed_Hospital_01.glb',
  propShelf: './shared-assets/glb/synty-apocalypse/SM_Prop_Shelf_01_Combined.glb',
  // v0.2.4.0 钢骨村四面围合边界正典 Synty 废土道具
  propWallWire: './shared-assets/glb/synty-apocalypse/SM_Prop_Wall_Wire_01.glb',
  propShippingContainer: './shared-assets/glb/synty-apocalypse/SM_Prop_Shipping_Container_01.lod1.glb',
  propBarricadeCorrugated: './shared-assets/glb/synty-apocalypse/SM_Prop_Barricade_Corrugated_01.glb',
  propSandbagWall: './shared-assets/glb/synty-apocalypse/SM_Prop_Sandbag_Wall_01.glb',
  propBarricadeWired: './shared-assets/glb/synty-apocalypse/SM_Prop_Barricade_Wired_01.glb',
  propTireWall: './shared-assets/glb/synty-apocalypse/SM_Prop_TireWall_01.glb',
  propEnvRock: './shared-assets/glb/synty-apocalypse/SM_Env_Rock_01.glb',
  propTreeDead: './shared-assets/glb/synty-apocalypse/SM_Env_Tree_Dead_01.glb',
});

const CUSTOM_3D_NATIVE_MATERIAL_KEYS = new Set([
  'chrZhouChief', 'chrJiMo', 'chrSuHe', 'chrChenDoc', 'chrLuoSmith', 'chrFengHunter',
]);
const CUSTOM_3D_TARGET_HEIGHTS = Object.freeze({
  chrZhouChief: 1.74, chrJiMo: 1.72, chrSuHe: 1.66,
  chrChenDoc: 1.65, chrLuoSmith: 1.77, chrFengHunter: 1.70,
});

const SYNTY_CHARACTER_GLB_PATHS = Object.freeze({
  // v0.5.0.0（决策 #88）：6 核心正典 NPC 全员热换装 V2.1 金标准终极定版（80.9% 大 UV 精头、无缝脖子、50 骨全配权）
  chrZhouChief: './shared-assets/glb/custom-3d/npc_zhou_village_chief_v2_1_final.glb',
  chrLuoSmith: './shared-assets/glb/custom-3d/npc_luotuo_v2_1_final.glb',
  chrWangGuard: './shared-assets/glb/characters/SM_Chr_Wanderer_Male_01.glb',
  chrChenDoc: './shared-assets/glb/custom-3d/npc_chenjie_v2_1_final.glb',
  chrZhangYuan: './shared-assets/glb/characters/SM_Chr_Biker_Male_01.glb',
  chrThinMan: './shared-assets/glb/characters/SM_Chr_Hunter_Male_01.glb',
  chrTravelerWoman: './shared-assets/glb/characters/SM_Chr_Waitress_Female_01.glb',
  chrDingLan: './shared-assets/glb/characters/SM_Chr_Waitress_Female_01.glb',
  chrWangLei: './shared-assets/glb/characters/SM_Chr_Teen_Male_01.glb',
  chrChenXiaoman: './shared-assets/glb/characters/SM_Chr_Nerd_Female_01.glb',
  chrFengHunter: './shared-assets/glb/custom-3d/npc_feng_hunter_v2_1_final.glb',
  chrJiMo: './shared-assets/glb/custom-3d/npc_jimo_archivist_v2_1_final.glb',
  chrSuHe: './shared-assets/glb/custom-3d/npc_suhe_engraver_v2_1_final.glb',
});

// NPC 真实待机与步行/慢跑动画库（支持东村口陈姐小跑接应、冯老伯慢速巡逻与王磊蹲检动作）
const SHARED_NPC_IDLE_ANIM_PATHS = Object.freeze({
  idle: './shared-assets/animations/souls-action-pack/anim_idle.glb',
  villagerIdle: './shared-assets/animations/synty-locomotion/anim_idle_relaxed.glb',
  crouchIdle: './shared-assets/animations/synty-locomotion/anim_crouch_idle.glb',
  walk: './shared-assets/animations/souls-action-pack/anim_walk.glb',
  run: './shared-assets/animations/souls-action-pack/anim_run.glb',
});

// v0.2.9.0（决策 #67 模块 E）：真实 Synty 轻型废土侦察机甲 GLB（优先 lod1 2.4MB，缺失时退回 lod2）
const RECON_MECH_GLB_CANDIDATES = Object.freeze([
  './shared-assets/glb/synty-mech/SM_Veh_Mech_01_Recon.lod1.glb',
  './shared-assets/glb/synty-mech/SM_Veh_Mech_01_Recon.lod2.glb',
]);

export class SharedVillageAssetLoader {
  constructor({ targetAnisotropy = 8, sharedBonePool = null, renderer = null, sharedAtlasCache = null } = {}) {
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();
    this.targetAnisotropy = Math.max(1, Math.min(16, Number(targetAnisotropy) || 8));
    this.sharedBonePool = sharedBonePool;
    this.rendererRef = renderer;
    this.sharedAtlasCache = sharedAtlasCache;
    this.npcVatGeometryCache = new Map();
    this.npcGpuVatSpawnCount = 0;
    this.npcCpuSkinnedSpawnCount = 0;
    // E-11：接入 FTEngine core/AssetManager 统一托管共享 GLB/纹理加载、并发去重（同 URL 重复请求归 0）与引用计数释放
    this.assetManager = createAssetManager({
      commercialMode: 'commercial',
      fallbackFactory: () => null,
    });
    this.isLoaded = false;
    this.commercialDisabled = false;
    this.hasSharedAssets = false;
    this.sharedApocalypseMaterial = null;
    this.sharedMechMaterial = null;
    this.reconMechTemplate = null;
    this.reconMechLoadingPromise = null;
    this.sharedFormaBakedMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.58,
      metalness: 0.34,
    });
    /** @type {Map<string, THREE.MeshStandardMaterial>} */
    this.atlasMaterials = new Map();
    this.formaScenes = new Map();
    this.syntyScenes = new Map();
    this.characterScenes = new Map();
    this.npcAnimationClips = {};
  }

  async loadIfAvailable() {
    if (this.isLoaded) {
      return true;
    }

    const availability = await this.probeAvailability();
    this.commercialDisabled = Boolean(availability.commercialDisabled);
    this.hasSharedAssets = Boolean(availability.hasSharedAssets && !availability.commercialDisabled);
    this.assetManager.setCommercialMode(this.hasSharedAssets ? 'commercial' : 'no-commercial');
    if (!this.hasSharedAssets) {
      return false;
    }

    // 1. 加载 ArtDirector 核准的外部压缩图集（SP-44：Synty 风格化色块图集统一压至 512×512，4 张合计仅 5.3MB，直省 ~32MB VRAM）
    const textureEntries = Object.entries(SHARED_TEXTURE_PATHS);
    await Promise.all(
      textureEntries.map(async ([key, url]) => {
        const tex = await this.loadAtlasTexture(url, 512);
        if (!tex) return;
        const isMech = key.startsWith('mech');
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: isMech ? 0.56 : 0.86,
          metalness: isMech ? 0.42 : 0.08,
          side: isMech ? THREE.FrontSide : THREE.DoubleSide,
          depthWrite: true,
          depthTest: true,
          transparent: false,
        });
        this.atlasMaterials.set(key, mat);
      })
    );
    this.sharedApocalypseMaterial = this.atlasMaterials.get('apoc01') || null;
    if (this.sharedApocalypseMaterial) {
      this.atlasMaterials.set('apoc02', this.sharedApocalypseMaterial);
      this.atlasMaterials.set('apoc03', this.sharedApocalypseMaterial);
      this.atlasMaterials.set('apoc04', this.sharedApocalypseMaterial);
    }
    this.sharedMechMaterial = null;

    // 2~4. 并行分批加载 Forma 水密标志件/正典怪物、Synty 废土道具与 50 骨村民原型（<300ms 稳态加载）
    await Promise.all([
      this.loadEntriesInBatches(Object.entries(FORMA_GLB_PATHS), 6, async ([key, url]) => {
        const gltf = await this.loadManagedGltf(url, 'forma');
        if (gltf?.scene) {
          this.formaScenes.set(key, this.bakeFormaSceneToMergedGroup(gltf.scene, {
            castShadow: key !== 'formaRadCockroach' && key !== 'formaLootCrate',
            splitWatchtowerUpper: key === 'formaWatchtower',
          }));
        }
      }),
      this.loadEntriesInBatches(Object.entries(SYNTY_PROP_GLB_PATHS), 8, async ([key, url]) => {
        const gltf = await this.loadManagedGltf(url, 'synty_prop');
        if (gltf?.scene) {
          gltf.scene.traverse((child) => {
            if (!child.isMesh) return;
            if (this.sharedApocalypseMaterial) child.material = this.sharedApocalypseMaterial;
            // v0.4.0.0（60 FPS Shadow Pass 硬预算）：Synty 零散道具仅接收阴影，避免 20+ 道具重复绘制太阳阴影图
            child.castShadow = false;
            child.receiveShadow = true;
          });
          this.syntyScenes.set(key, gltf.scene);
        }
      }),
      this.loadEntriesInBatches(Object.entries(SYNTY_CHARACTER_GLB_PATHS), 6, async ([key, url]) => {
        const gltf = await this.loadManagedGltf(url, 'character');
        if (gltf?.scene) {
          optimizeNpcV21SceneTextures(gltf.scene, { headMaxDim: 512, bodyMaxDim: 256 });
          this.characterScenes.set(key, gltf.scene);
        }
      }),
      this.loadEntriesInBatches(Object.entries(SHARED_NPC_IDLE_ANIM_PATHS), 2, async ([stateKey, url]) => {
        const gltf = await this.loadManagedGltf(url, 'npc_anim');
        if (gltf?.animations?.[0]) this.npcAnimationClips[stateKey] = gltf.animations[0];
      }),
    ]);

    this.isLoaded =
      this.formaScenes.size > 0 || this.syntyScenes.size > 0 || this.characterScenes.size > 0;
    return this.isLoaded;
  }

  bakeFormaSceneToMergedGroup(sourceScene, { castShadow = false, splitWatchtowerUpper = false } = {}) {
    sourceScene.updateMatrixWorld(true);
    const mainMeshes = [];
    const upperMeshes = [];

    sourceScene.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      const name = String(child.name || '');
      const isUpper =
        splitWatchtowerUpper &&
        (name === 'tower_floor_2' || name.startsWith('plate_') || name === 'warning_beacon');
      if (isUpper) {
        upperMeshes.push(child);
      } else {
        mainMeshes.push(child);
      }
    });

    const mergeBucket = (meshes, meshName) => {
      if (meshes.length === 0) return null;
      let totalVerts = 0;
      const expanded = [];
      const tempPos = new THREE.Vector3();
      const tempNormal = new THREE.Vector3();
      const normalMat = new THREE.Matrix3();

      for (const mesh of meshes) {
        const srcGeo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
        const posAttr = srcGeo.getAttribute('position');
        if (!posAttr || posAttr.count === 0) {
          if (srcGeo !== mesh.geometry) srcGeo.dispose();
          continue;
        }
        const normAttr = srcGeo.getAttribute('normal');
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const baseColor = mat?.color ? mat.color.clone() : new THREE.Color(0x6b6a64);
        if (mat?.emissive) {
          baseColor.r = Math.min(1, baseColor.r + mat.emissive.r * 0.45);
          baseColor.g = Math.min(1, baseColor.g + mat.emissive.g * 0.45);
          baseColor.b = Math.min(1, baseColor.b + mat.emissive.b * 0.45);
        }
        if (splitWatchtowerUpper) {
          // SP-06：抬升 B05 哨塔烘焙顶点色底亮至风化钢灰（>= 0.28），彻底杜绝底层铁墙死黑成剪影
          baseColor.r = Math.min(0.86, Math.max(0.28, baseColor.r * 1.65 + 0.12));
          baseColor.g = Math.min(0.86, Math.max(0.30, baseColor.g * 1.65 + 0.13));
          baseColor.b = Math.min(0.88, Math.max(0.32, baseColor.b * 1.65 + 0.14));
        }
        expanded.push({
          srcGeo,
          shouldDisposeSrc: srcGeo !== mesh.geometry,
          posAttr,
          normAttr,
          matrixWorld: mesh.matrixWorld,
          color: baseColor,
        });
        totalVerts += posAttr.count;
      }

      if (totalVerts === 0) return null;
      const positions = new Float32Array(totalVerts * 3);
      const normals = new Float32Array(totalVerts * 3);
      const colors = new Float32Array(totalVerts * 3);

      let cursor = 0;
      for (const item of expanded) {
        normalMat.getNormalMatrix(item.matrixWorld);
        const count = item.posAttr.count;
        for (let i = 0; i < count; i += 1) {
          tempPos.fromBufferAttribute(item.posAttr, i).applyMatrix4(item.matrixWorld);
          positions[cursor] = tempPos.x;
          positions[cursor + 1] = tempPos.y;
          positions[cursor + 2] = tempPos.z;

          if (item.normAttr) {
            tempNormal.fromBufferAttribute(item.normAttr, i).applyMatrix3(normalMat).normalize();
          } else {
            tempNormal.set(0, 1, 0);
          }
          normals[cursor] = tempNormal.x;
          normals[cursor + 1] = tempNormal.y;
          normals[cursor + 2] = tempNormal.z;

          colors[cursor] = item.color.r;
          colors[cursor + 1] = item.color.g;
          colors[cursor + 2] = item.color.b;
          cursor += 3;
        }
        if (item.shouldDisposeSrc) {
          item.srcGeo.dispose();
        }
      }

      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      mergedGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      mergedGeo.computeBoundingSphere();
      mergedGeo.userData.isSharedCachedAsset = true;

      const mergedMesh = new THREE.Mesh(mergedGeo, this.sharedFormaBakedMaterial);
      mergedMesh.name = meshName;
      mergedMesh.castShadow = castShadow;
      mergedMesh.receiveShadow = true;
      return mergedMesh;
    };

    const resultGroup = new THREE.Group();
    const mainMesh = mergeBucket(mainMeshes, 'forma_main');
    if (mainMesh) resultGroup.add(mainMesh);
    const upperMesh = mergeBucket(upperMeshes, 'tower_floor_2');
    if (upperMesh) resultGroup.add(upperMesh);

    // 释放原始未合并子几何体，避免显存冗余
    for (const mesh of [...mainMeshes, ...upperMeshes]) {
      mesh.geometry?.dispose?.();
    }
    return resultGroup;
  }

  async probeAvailability() {
    try {
      const response = await fetch('./__asset-availability.json', { cache: 'no-store' });
      if (response.ok) {
        return await response.json();
      }
    } catch (_error) {
      // 离线/单测环境自动回退程序化低模
    }
    return { commercialDisabled: true, hasSharedAssets: false };
  }

  async loadManagedGltf(url, categoryTag = 'shared_glb') {
    try {
      return await this.assetManager.load(
        url,
        async () => this.gltfLoader.loadAsync(url),
        {
          tags: [categoryTag, 'village_shared'],
          commercialAsset: true,
          fallbackFactory: () => null,
        }
      );
    } catch (_error) {
      return null;
    }
  }

  async loadAtlasTexture(url, maxDim = 1024) {
    try {
      if (this.sharedAtlasCache?.has(url)) return await this.sharedAtlasCache.get(url);
      const promise = this.assetManager.load(
        url,
        async () => {
          const texture = await this.textureLoader.loadAsync(url);
          downsampleTextureIfOversized(texture, maxDim);
          texture.flipY = false;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = this.targetAnisotropy;
          texture.needsUpdate = true;
          return texture;
        },
        { tags: ['atlas_texture', 'village_shared'], commercialAsset: true, fallbackFactory: () => null }
      );
      if (this.sharedAtlasCache) this.sharedAtlasCache.set(url, promise);
      return await promise;
    } catch (_error) {
      return null;
    }
  }

  async loadEntriesInBatches(entries, batchSize, worker) {
    for (let index = 0; index < entries.length; index += batchSize) {
      const slice = entries.slice(index, index + batchSize);
      await Promise.all(
        slice.map(async (entry) => {
          try {
            await worker(entry);
          } catch (_error) {
            // 单件缺失时静默跳过，由调用方自动程序化回退
          }
        })
      );
    }
  }

  cloneFormaScene(key) {
    const source = this.formaScenes.get(key);
    return source ? source.clone(true) : null;
  }

  cloneSyntyProp(key, { scale = 1 } = {}) {
    const source = this.syntyScenes.get(key);
    if (!source) return null;
    const clone = source.clone(true);
    if (scale !== 1) clone.scale.setScalar(scale);
    return clone;
  }

  cloneSkinnedCharacter(key, atlasKey = 'apoc01', options = {}) {
    const source = this.characterScenes.get(key);
    if (!source) return null;
    const isCustom3dNative = CUSTOM_3D_NATIVE_MATERIAL_KEYS.has(key);
    const cloned = cloneSkinnedHierarchy(source, { threeNamespace: THREE });
    if (!diagnoseSkinnedRig(cloned).healthy) return null;
    const targetMat = isCustom3dNative
      ? null
      : this.atlasMaterials.get(atlasKey) || this.sharedApocalypseMaterial;
    cloned.traverse((child) => {
      if (!child.isMesh) return;
      if (targetMat) {
        child.material = targetMat;
      } else if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) {
          m.side = THREE.DoubleSide;
          m.depthWrite = true;
          m.depthTest = true;
          m.transparent = false;
          if (m.map) m.map.anisotropy = this.targetAnisotropy;
        }
      }
      if (child.material && !Array.isArray(child.material)) {
        child.material.depthWrite = true;
        child.material.depthTest = true;
        child.material.transparent = false;
      }
      child.frustumCulled = false;
      // v0.4.0.0：全村 NPC 统一使用 1-DC 脚底接触阴影贴片，关闭 NPC 重复 Shadow Pass（直省 15+ Shadow DC 稳锁 60 FPS）
      child.castShadow = false;
      child.receiveShadow = true;
    });
    const hasClips = Object.keys(this.npcAnimationClips).length > 0;
    const defaultIdleState =
      options.idleState && this.npcAnimationClips[options.idleState] ? options.idleState : 'idle';
    if (hasClips && (targetMat || isCustom3dNative)) {
      // SP-44：同源 50 骨自研村民共享 shared_custom50、Synty 村民共享 shared_synty50（13->2 省 11 张 GPU VAT 纹理 = -16.5MB VRAM）
      const vatPoolKey = isCustom3dNative ? 'shared_custom50' : 'shared_synty50';
      const vatNpc = createNpcGpuVatInstance({
        THREE, characterKey: vatPoolKey, clonedRoot: cloned, targetMaterial: targetMat,
        npcAnimationClips: this.npcAnimationClips, defaultIdleState,
        sharedBonePool: this.sharedBonePool, geometryCache: null, renderer: this.rendererRef,
        preserveNativeMaterials: isCustom3dNative,
        castShadow: false,
      });
      if (vatNpc) {
        if (isCustom3dNative) {
          const desiredH = CUSTOM_3D_TARGET_HEIGHTS[key] || 1.72;
          vatNpc.root.scale.setScalar(Number((desiredH / 1.44).toFixed(3)));
        }
        this.npcGpuVatSpawnCount += 1;
        return vatNpc;
      }
    }
    const animator = createHumanoidAnimationClipPlayer(cloned, {
      threeNamespace: THREE, clips: hasClips ? this.npcAnimationClips : null, defaultIdleState,
    });
    if (isCustom3dNative) {
      const desiredH = CUSTOM_3D_TARGET_HEIGHTS[key] || 1.72;
      cloned.scale.setScalar(Number((desiredH / 1.44).toFixed(3)));
    }
    this.npcCpuSkinnedSpawnCount += 1;
    animator.update(0.016, { moveSpeed: 0 });
    return { root: cloned, animator, isGpuVat: false };
  }

  async loadReconMechTemplate() {
    if (this.reconMechTemplate) return this.reconMechTemplate;
    if (this.commercialDisabled || !this.hasSharedAssets) return null;
    if (this.reconMechLoadingPromise) return this.reconMechLoadingPromise;
    this.reconMechLoadingPromise = (async () => {
      // SP-44：按需延迟加载机甲图集，纯人类阶段省 5.3MB GPU VRAM
      if (!this.sharedMechMaterial) {
        const mechTex = await this.loadAtlasTexture(MECH_ATLAS_URL, 1024);
        if (mechTex) {
          this.sharedMechMaterial = new THREE.MeshStandardMaterial({
            map: mechTex, roughness: 0.56, metalness: 0.42, side: THREE.FrontSide,
            depthWrite: true, depthTest: true, transparent: false,
          });
          this.atlasMaterials.set('mech01c', this.sharedMechMaterial);
        }
      }
      for (const url of RECON_MECH_GLB_CANDIDATES) {
        const gltf = await this.loadManagedGltf(url, 'synty_mech');
        if (!gltf?.scene) continue;
        gltf.scene.traverse((c) => {
          if (!c.isMesh) return;
          if (this.sharedMechMaterial) c.material = this.sharedMechMaterial;
          if (c.material) { c.material.depthWrite = true; c.material.depthTest = true; c.material.transparent = false; }
          c.castShadow = true; c.receiveShadow = true;
        });
        this.reconMechTemplate = gltf.scene;
        return gltf.scene;
      }
      return null;
    })().finally(() => {
      this.reconMechLoadingPromise = null;
    });
    return this.reconMechLoadingPromise;
  }

  cloneReconMechModel({ targetHeightMeters = 3.35 } = {}) {
    if (!this.reconMechTemplate) return null;
    const wrapper = new THREE.Group();
    wrapper.name = 'SyntyReconMechRoot';
    // SM_Veh_Mech_01_Recon.lod1.glb 为 71 骨 SkinnedMesh，必须经 cloneSkinnedHierarchy 重绑骨架，严禁 .clone(true)
    const cloned = cloneSkinnedHierarchy(this.reconMechTemplate, { threeNamespace: THREE });
    cloned.traverse((c) => {
      if (!c.isMesh) return;
      if (this.sharedMechMaterial) c.material = this.sharedMechMaterial;
      if (c.material) { c.material.depthWrite = true; c.material.depthTest = true; c.material.transparent = false; }
      c.frustumCulled = false; c.castShadow = true; c.receiveShadow = true;
    });
    cloned.updateMatrixWorld(true);
    let rawMinY = Infinity;
    let rawMaxY = -Infinity;
    cloned.traverse((c) => {
      if (c.isMesh && c.geometry) {
        c.geometry.computeBoundingBox();
        const bb = c.geometry.boundingBox;
        if (bb) { rawMinY = Math.min(rawMinY, bb.min.y); rawMaxY = Math.max(rawMaxY, bb.max.y); }
      }
    });
    if (!Number.isFinite(rawMinY) || !Number.isFinite(rawMaxY) || rawMaxY - rawMinY < 0.1) {
      const box = new THREE.Box3().setFromObject(cloned);
      rawMinY = box.min.y;
      rawMaxY = box.max.y;
    }
    const rawH = Math.max(0.5, rawMaxY - rawMinY);
    const scale = targetHeightMeters / rawH;
    cloned.scale.setScalar(scale);
    cloned.position.y = -rawMinY * scale;
    cloned.updateMatrixWorld(true);
    wrapper.add(cloned);
    return wrapper;
  }

  dispose() {
    for (const mat of this.atlasMaterials.values()) mat.dispose?.();
    this.atlasMaterials.clear();
    this.sharedFormaBakedMaterial?.dispose?.();
    this.formaScenes.clear();
    this.syntyScenes.clear();
    this.characterScenes.clear();
    this.npcVatGeometryCache.clear();
    this.npcGpuVatSpawnCount = 0;
    this.npcCpuSkinnedSpawnCount = 0;
    this.reconMechTemplate = null;
    this.npcAnimationClips = {};
    this.assetManager.disposeAll();
    this.isLoaded = false;
  }

  getSummary() {
    return {
      isLoaded: this.isLoaded,
      hasSharedAssets: this.hasSharedAssets,
      commercialDisabled: this.commercialDisabled,
      formaLoadedCount: this.formaScenes.size,
      syntyPropLoadedCount: this.syntyScenes.size,
      characterLoadedCount: this.characterScenes.size,
      custom3dNpcKeys: Array.from(CUSTOM_3D_NATIVE_MATERIAL_KEYS).filter((k) => this.characterScenes.has(k)),
      reconMechLoaded: Boolean(this.reconMechTemplate),
      npcClipCount: Object.keys(this.npcAnimationClips).length,
      npcGpuVatSpawnCount: this.npcGpuVatSpawnCount,
      npcCpuSkinnedSpawnCount: this.npcCpuSkinnedSpawnCount,
      targetAnisotropy: this.targetAnisotropy,
      assetManager: this.assetManager.getDiagnostics(),
    };
  }
}
