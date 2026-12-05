// SyntyAssetCatalogLoader.js — 本地 Synty Apocalypse 商业 GLB 与共享图集异步加载器（含无商业素材安全回退）。
// 商业资产严格隔离在 .gitignore 目录 assets/models/synty/ 与 assets/textures/synty/，
// 缺失任意文件时安静回退至程序化低模，保证公开仓库克隆即可零报错运行。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
} from '../../vendor/FTCommonTools/anim-texture/ThreeBoneTextureAdapter.js';
import { computeBoneSocketOffsetMatrices } from './ThreeMultiClipBlendAdapter.js';

export const SYNTY_STATIC_ASSET_KEYS = Object.freeze({
  weaponMachete: './assets/models/synty/weapon_machete.glb',
  weaponWrench: './assets/models/synty/weapon_wrench.glb',
  envBunkerEntrance: './assets/models/synty/env_bunker_entrance.glb',
  propCarWrecked: './assets/models/synty/prop_car_wrecked.glb',
  propSuvWrecked: './assets/models/synty/prop_suv_wrecked.glb',
  propBusWrecked: './assets/models/synty/prop_bus_wrecked.glb',
  propRoadBarrier: './assets/models/synty/prop_road_barrier.glb',
  propBarricadeConcrete: './assets/models/synty/prop_barricade_concrete.glb',
  propContainer: './assets/models/synty/prop_container.glb',
  propRubble: './assets/models/synty/prop_rubble.glb',
  propAmmoCrate: './assets/models/synty/prop_ammo_crate.glb',
  propToolbox: './assets/models/synty/prop_toolbox.glb',
  bldShopMedium: './assets/models/synty/bld_shop_medium.glb',
  bldAutoRepair: './assets/models/synty/bld_auto_repair.glb',
  envBridge: './assets/models/synty/env_bridge.glb',
});

export const SYNTY_CHARACTER_URLS = Object.freeze({
  heroLinChuan: './assets/models/synty/hero_linchuan.glb',
  enemyHunter: './assets/models/synty/enemy_hunter.glb',
  enemyBoss: './assets/models/synty/enemy_boss.glb',
});

export const SYNTY_ATLAS_URL = './assets/textures/synty/apocalypse_atlas.png';

/**
 * 从 GLB 场景中提取第一个 SkinnedMesh 或普通 Mesh 的几何体。
 */
function extractFirstMeshByPredicate(rootObject, predicate) {
  let matchedMesh = null;
  rootObject.traverse((child) => {
    if (!matchedMesh && child.isMesh && predicate(child)) {
      matchedMesh = child;
    }
  });
  return matchedMesh;
}

export class SyntyAssetCatalogLoader {
  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();

    this.hasSyntyAssets = false;
    this.sharedAtlasTexture = null;
    this.sharedApocalypseMaterial = null;

    this.boneTextureAtlas = null;
    this.boneDataTexture = null;
    this.heroBoneSocketOffsetMatrices = null;
    this.enemyHunterBoneSocketOffsetMatrices = null;
    this.enemyBossBoneSocketOffsetMatrices = null;
    this.heroSkinnedGeometry = null;
    this.enemyHunterSkinnedGeometry = null;
    this.enemyBossSkinnedGeometry = null;

    /** @type {Map<string, THREE.BufferGeometry>} */
    this.staticGeometries = new Map();
  }

  async loadIfPresent() {
    // 优先读取开发服务器提供的 /__asset-availability.json（HTTP 200），在洁净克隆或 --no-commercial 模式下实现严格零 404 探测；
    // 若运行在普通静态托管环境（无此接口），再回退至单次 HEAD 探测。
    try {
      const availabilityResponse = await fetch('./__asset-availability.json', { cache: 'no-store' });
      if (availabilityResponse.ok) {
        const availability = await availabilityResponse.json();
        if (!availability?.hasSyntyAtlas) {
          return false;
        }
      } else {
        const probeResponse = await fetch(SYNTY_ATLAS_URL, { method: 'HEAD' });
        if (!probeResponse.ok) {
          return false;
        }
      }
    } catch {
      return false;
    }

    try {
      this.sharedAtlasTexture = await this.loadTextureAsync(SYNTY_ATLAS_URL);
      // glTF UV 原点在左上，贴回外部图集必须关闭 flipY
      this.sharedAtlasTexture.flipY = false;
      this.sharedAtlasTexture.colorSpace = THREE.SRGBColorSpace;
      this.sharedAtlasTexture.needsUpdate = true;

      this.sharedApocalypseMaterial = new THREE.MeshStandardMaterial({
        map: this.sharedAtlasTexture,
        roughness: 0.78,
        metalness: 0.08,
      });

      // 并行加载主角、敌人角色与全部静态道具/武器 GLB
      const [heroGltf, hunterGltf, bossGltf] = await Promise.all([
        this.loadGltfOptional(SYNTY_CHARACTER_URLS.heroLinChuan),
        this.loadGltfOptional(SYNTY_CHARACTER_URLS.enemyHunter),
        this.loadGltfOptional(SYNTY_CHARACTER_URLS.enemyBoss),
      ]);

      if (heroGltf) {
        const heroSkinnedMesh = extractFirstMeshByPredicate(heroGltf.scene, (mesh) => mesh.isSkinnedMesh);
        if (heroSkinnedMesh && heroGltf.animations && heroGltf.animations.length > 0) {
          heroGltf.scene.updateMatrixWorld(true);
          this.boneTextureAtlas = bakeBoneTextureFromThreeSkinnedMesh(
            THREE,
            heroSkinnedMesh,
            heroGltf.animations,
            {
              animationRoot: heroGltf.scene,
              sampleFrameRate: 30,
              precision: 'float16',
              nonLoopingClipNames: ['Jump', 'AttackLight', 'AttackHeavy', 'Roll', 'HitReact', 'Death'],
            }
          );
          this.boneDataTexture = createBoneDataTexture(THREE, this.boneTextureAtlas);
          this.heroBoneSocketOffsetMatrices = computeBoneSocketOffsetMatrices(THREE, heroSkinnedMesh);
          this.heroSkinnedGeometry = heroSkinnedMesh.geometry;
        }
      }

      if (hunterGltf) {
        hunterGltf.scene.updateMatrixWorld(true);
        const hunterMesh = extractFirstMeshByPredicate(hunterGltf.scene, (mesh) => mesh.isSkinnedMesh);
        if (hunterMesh) {
          this.enemyHunterSkinnedGeometry = hunterMesh.geometry;
          this.enemyHunterBoneSocketOffsetMatrices = computeBoneSocketOffsetMatrices(THREE, hunterMesh);
        }
      }

      if (bossGltf) {
        bossGltf.scene.updateMatrixWorld(true);
        const bossMesh = extractFirstMeshByPredicate(bossGltf.scene, (mesh) => mesh.isSkinnedMesh);
        if (bossMesh) {
          this.enemyBossSkinnedGeometry = bossMesh.geometry;
          this.enemyBossBoneSocketOffsetMatrices = computeBoneSocketOffsetMatrices(THREE, bossMesh);
        }
      }

      // 分批并发加载静态道具 GLB（每批 4 个），避免浏览器 HTTP/1.1 同源连接池瞬间拥塞
      const staticEntries = Object.entries(SYNTY_STATIC_ASSET_KEYS);
      const batchSize = 4;
      for (let startIndex = 0; startIndex < staticEntries.length; startIndex += batchSize) {
        const batch = staticEntries.slice(startIndex, startIndex + batchSize);
        const batchResults = await Promise.all(
          batch.map(async ([assetKey, url]) => {
            const gltf = await this.loadGltfOptional(url);
            if (!gltf) return [assetKey, null];
            gltf.scene.updateMatrixWorld(true);
            const mesh = extractFirstMeshByPredicate(gltf.scene, () => true);
            if (!mesh || !mesh.geometry) return [assetKey, null];
            const bakedGeometry = mesh.geometry.clone();
            bakedGeometry.applyMatrix4(mesh.matrixWorld);
            return [assetKey, bakedGeometry];
          })
        );
        for (const [assetKey, geometry] of batchResults) {
          if (geometry) {
            this.staticGeometries.set(assetKey, geometry);
          }
        }
      }

      this.hasSyntyAssets = Boolean(this.sharedApocalypseMaterial && this.staticGeometries.size > 0);
      return this.hasSyntyAssets;
    } catch {
      this.hasSyntyAssets = false;
      return false;
    }
  }

  createStaticPropMesh(assetKey, options = {}) {
    const geometry = this.staticGeometries.get(assetKey);
    if (!geometry || !this.sharedApocalypseMaterial) {
      return null;
    }
    const mesh = new THREE.Mesh(geometry, options.material || this.sharedApocalypseMaterial);
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    if (options.scale !== undefined) {
      mesh.scale.setScalar(options.scale);
    }
    return mesh;
  }

  getBoneTextureSummary() {
    if (!this.boneTextureAtlas) {
      return null;
    }
    return {
      boneCount: this.boneTextureAtlas.boneCount,
      clipCount: this.boneTextureAtlas.clips.length,
      totalFrames: this.boneTextureAtlas.totalFrames,
      textureWidth: this.boneTextureAtlas.textureWidth,
      textureHeight: this.boneTextureAtlas.textureHeight,
      precision: this.boneTextureAtlas.precision,
      clipNames: this.boneTextureAtlas.clips.map((clip) => clip.name),
    };
  }

  loadTextureAsync(url) {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(url, resolve, undefined, reject);
    });
  }

  async loadGltfOptional(url) {
    try {
      return await new Promise((resolve, reject) => {
        this.gltfLoader.load(url, resolve, undefined, reject);
      });
    } catch {
      return null;
    }
  }
}
