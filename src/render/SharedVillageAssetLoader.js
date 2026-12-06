// SharedVillageAssetLoader.js — 钢骨村 SharedAssets 零拷贝按需加载器与 --no-commercial 零 404 门禁。
// 严格遵守红线：
//   1. 先读 /__asset-availability.json，当 commercialDisabled=true 或 hasSharedAssets=false 时立即跳过，零 404 请求；
//   2. 全部 Synty 外部图集设 flipY=false + THREE.SRGBColorSpace，严禁引用高饱和霓虹图集 06_B；
//   3. 3 件 Forma 水密标志件完整保留层级与命名节点（tower_floor_2 / crate_lid / crate_latch / amber_plate）。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const SHARED_TEXTURE_PATHS = Object.freeze({
  apocalypseAtlas: './shared-assets/textures/synty-apocalypse/PolygonApocalypse_Texture_01_A_2048.webp',
  mechAtlas: './shared-assets/textures/synty-mech/PolygonMech_Texture_01_C_1024.webp',
});

const FORMA_GLB_PATHS = Object.freeze({
  formaBlastDoor: './shared-assets/glb/forma/bunker03_blast_door.glb',
  formaLootCrate: './shared-assets/glb/forma/loot_crate_high_entropy.glb',
  formaWatchtower: './shared-assets/glb/forma/steelbone_watchtower.glb',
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
  propFlag: './shared-assets/glb/synty-apocalypse/SM_Prop_Flag_Straight_01.glb',
  propCarWrecked: './shared-assets/glb/synty-apocalypse/SM_Prop_Car_Wrecked_01.lod1.glb',
  propGraveStick: './shared-assets/glb/synty-apocalypse/SM_Prop_GraveStick_01.glb',
  propSignSafeHouse: './shared-assets/glb/synty-apocalypse/SM_Prop_Sign_SafeHouse_01.glb',
  propSignHospital: './shared-assets/glb/synty-apocalypse/SM_Prop_Sign_Hospital_01.glb',
  propBedBunk: './shared-assets/glb/synty-apocalypse/SM_Prop_Bed_Bunk_01.glb',
  propBedHospital: './shared-assets/glb/synty-apocalypse/SM_Prop_Bed_Hospital_01.glb',
  propShelf: './shared-assets/glb/synty-apocalypse/SM_Prop_Shelf_01_Combined.glb',
  propSandbag: './shared-assets/glb/synty-apocalypse/SM_Prop_Sandbag_Wall_01.glb',
});

export class SharedVillageAssetLoader {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();
    this.isLoaded = false;
    this.commercialDisabled = false;
    this.hasSharedAssets = false;
    this.sharedApocalypseMaterial = null;
    this.sharedMechMaterial = null;
    /** @type {Map<string, THREE.Object3D>} */
    this.formaScenes = new Map();
    /** @type {Map<string, THREE.Object3D>} */
    this.syntyScenes = new Map();
  }

  async loadIfAvailable() {
    if (this.isLoaded) {
      return true;
    }

    const availability = await this.probeAvailability();
    this.commercialDisabled = Boolean(availability.commercialDisabled);
    this.hasSharedAssets = Boolean(availability.hasSharedAssets && !availability.commercialDisabled);
    if (!this.hasSharedAssets) {
      return false;
    }

    // 1. 加载 ArtDirector 核准的外部图集（flipY=false + sRGB，严禁 06_B 霓虹图集）
    const [apocTex, mechTex] = await Promise.all([
      this.loadAtlasTexture(SHARED_TEXTURE_PATHS.apocalypseAtlas),
      this.loadAtlasTexture(SHARED_TEXTURE_PATHS.mechAtlas),
    ]);

    if (apocTex) {
      this.sharedApocalypseMaterial = new THREE.MeshStandardMaterial({
        map: apocTex,
        roughness: 0.86,
        metalness: 0.08,
      });
    }
    if (mechTex) {
      this.sharedMechMaterial = new THREE.MeshStandardMaterial({
        map: mechTex,
        roughness: 0.62,
        metalness: 0.45,
      });
    }

    // 2. 分批加载 3 件 Forma 水密标志件（完整保留节点层级与原生低饱和材质）
    const formaEntries = Object.entries(FORMA_GLB_PATHS);
    await this.loadEntriesInBatches(formaEntries, 3, async ([key, url]) => {
      const gltf = await this.gltfLoader.loadAsync(url);
      if (gltf?.scene) {
        gltf.scene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        this.formaScenes.set(key, gltf.scene);
      }
    });

    // 3. 分批加载 Synty 废土室内家具/容器/墓碑道具（每批最多 4 个并发）
    const propEntries = Object.entries(SYNTY_PROP_GLB_PATHS);
    await this.loadEntriesInBatches(propEntries, 4, async ([key, url]) => {
      const gltf = await this.gltfLoader.loadAsync(url);
      if (gltf?.scene) {
        gltf.scene.traverse((child) => {
          if (child.isMesh) {
            if (this.sharedApocalypseMaterial) {
              child.material = this.sharedApocalypseMaterial;
            }
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        this.syntyScenes.set(key, gltf.scene);
      }
    });

    this.isLoaded = this.formaScenes.size > 0 || this.syntyScenes.size > 0;
    return this.isLoaded;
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

  async loadAtlasTexture(url) {
    try {
      const texture = await this.textureLoader.loadAsync(url);
      texture.flipY = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      return texture;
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
            // 单件资源缺失时静默跳过，由调用方自动程序化回退
          }
        })
      );
    }
  }

  cloneFormaScene(key) {
    const source = this.formaScenes.get(key);
    if (!source) {
      return null;
    }
    return source.clone(true);
  }

  cloneSyntyProp(key, { scale = 1 } = {}) {
    const source = this.syntyScenes.get(key);
    if (!source) {
      return null;
    }
    const clone = source.clone(true);
    if (scale !== 1) {
      clone.scale.setScalar(scale);
    }
    return clone;
  }

  getSummary() {
    return {
      isLoaded: this.isLoaded,
      hasSharedAssets: this.hasSharedAssets,
      commercialDisabled: this.commercialDisabled,
      formaLoadedCount: this.formaScenes.size,
      syntyPropLoadedCount: this.syntyScenes.size,
    };
  }
}
