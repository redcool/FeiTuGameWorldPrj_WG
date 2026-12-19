// SyntyAssetCatalogLoader.js — 本地 Synty Apocalypse 商业 GLB 与共享图集异步加载器（含无商业素材安全回退）。
// 商业资产严格隔离在 .gitignore 目录 assets/models/synty/ 与 assets/textures/synty/，
// 缺失任意文件时安静回退至程序化低模，保证公开仓库克隆即可零报错运行。

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
} from '@ft/common/anim-texture/ThreeBoneTextureAdapter.js';
import { sanitizeAnimationClipForSkeleton } from '@ft/engine/animation/character-camera-rig/HumanoidAnimationClipPlayer.js';
import { alignSubMeshGeometryToBoneAtlas } from '@ft/engine/animation/MultiMeshBoneTextureValidator.js';
import { trimAnimationClipTimeWindow } from '../core/AnimationClipTrimUtils.js';
import { computeBoneSocketOffsetMatrices } from './ThreeMultiClipBlendAdapter.js';
import {
  downsampleTextureIfOversized,
  optimizeGltfSceneTextures,
} from './TextureVramBudgetHelper.js';

// SharedAssets 魂系 13 组零膝扭动作库（0.00° 膝盖轴扭，覆盖待机/步跑/轻重斩/翻滚/爬梯/下落/落地/受击/死亡）
export const SOULS_ACTION_PACK_CLIP_SPECS = Object.freeze([
  { clipName: 'Idle', url: './shared-assets/animations/souls-action-pack/anim_idle.glb' },
  { clipName: 'Walk', url: './shared-assets/animations/souls-action-pack/anim_walk.glb' },
  { clipName: 'Run', url: './shared-assets/animations/souls-action-pack/anim_run.glb' },
  // v0.2.9.0（决策 #67 模块 D）：接入真实高速冲刺动作（长按 Space+方向触发）
  { clipName: 'Sprint', url: './shared-assets/animations/synty-locomotion/anim_sprint_forward.glb' },
  { clipName: 'CombatIdle', url: './shared-assets/animations/souls-action-pack/anim_combat_idle.glb' },
  { clipName: 'AttackLight', url: './shared-assets/animations/souls-action-pack/anim_attack_light_1.glb' },
  { clipName: 'AttackLight2', url: './shared-assets/animations/souls-action-pack/anim_attack_light_2.glb' },
  { clipName: 'AttackHeavy', url: './shared-assets/animations/souls-action-pack/anim_attack_heavy.glb' },
  { clipName: 'Roll', url: './shared-assets/animations/souls-action-pack/anim_roll_forward.glb' },
  { clipName: 'Climb', url: './shared-assets/animations/souls-action-pack/anim_ladder_climb.glb' },
  { clipName: 'Fall', url: './shared-assets/animations/souls-action-pack/anim_fall_loop.glb' },
  { clipName: 'Land', url: './shared-assets/animations/souls-action-pack/anim_land.glb' },
  { clipName: 'HitReact', url: './shared-assets/animations/souls-action-pack/anim_hit_react.glb' },
  { clipName: 'Death', url: './shared-assets/animations/souls-action-pack/anim_death.glb' },
]);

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

// 与 SharedAssets/animations/souls-action-pack/ 骨架 100% 原生一致的 50 骨角色网格（v0.4.3.0 决策 #87：主角热换装林川 V2.1 终极定版，根治头身分离与 80.9% 大 UV 精头）
export const SHARED_SOULS_CHARACTER_URLS = Object.freeze({
  heroLinChuan: './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.glb',
  heroLinChuanLod1: './shared-assets/glb/custom-3d/hero_linchuan_v2_1_final.lod1.glb',
  heroMachete: './shared-assets/glb/custom-3d/weapon_linchuan_machete.glb',
  enemyHunter: './shared-assets/glb/characters/SM_Chr_Soldier_Male_01.glb',
});

export const SYNTY_ATLAS_URL = './assets/textures/synty/apocalypse_atlas.png';

export { trimAnimationClipTimeWindow };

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
  constructor({ targetAnisotropy = 8, sharedAtlasCache = null } = {}) {
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();
    this.targetAnisotropy = Math.max(1, Math.min(16, Number(targetAnisotropy) || 8));
    this.sharedAtlasCache = sharedAtlasCache;

    this.hasSyntyAssets = false;
    this.hasSharedSoulsAnims = false;
    this.sharedAtlasTexture = null;
    this.sharedApocalypseMaterial = null;

    this.boneTextureAtlas = null;
    this.boneDataTexture = null;
    this.heroBoneSocketOffsetMatrices = null;
    this.enemyHunterBoneSocketOffsetMatrices = null;
    this.enemyBossBoneSocketOffsetMatrices = null;
    this.heroSkinnedGeometry = null;
    this.heroSkinnedPrimitives = [];
    this.heroCapeGeometry = null;
    this.heroCapeMaterial = null;
    this.heroMacheteGeometry = null;
    this.heroMacheteMaterial = null;
    this.enemyHunterSkinnedGeometry = null;
    this.enemyBossSkinnedGeometry = null;

    /** @type {Map<string, THREE.BufferGeometry>} */
    this.staticGeometries = new Map();
  }

  async loadIfPresent() {
    // 优先读取开发服务器提供的 /__asset-availability.json（HTTP 200），在洁净克隆或 --no-commercial 模式下实现严格零 404 探测；
    // 若运行在普通静态托管环境（无此接口），再回退至单次 HEAD 探测。
    let hasSharedAssets = false;
    try {
      const availabilityResponse = await fetch('./__asset-availability.json', { cache: 'no-store' });
      if (availabilityResponse.ok) {
        const availability = await availabilityResponse.json();
        hasSharedAssets = Boolean(availability?.hasSharedAssets && !availability?.commercialDisabled);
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
      // SP-50：经 sharedAtlasCache 与 SharedVillageAssetLoader 共享同一份 PolygonApocalypse_Texture_01_A（省 1 张重复 512px GPU 纹理）
      const atlasCandidateUrl = hasSharedAssets
        ? './shared-assets/textures/synty-apocalypse/PolygonApocalypse_Texture_01_A_2048.webp'
        : SYNTY_ATLAS_URL;
      const loadAndPrepare = async (u) => {
        const tex = await this.loadTextureAsync(u);
        downsampleTextureIfOversized(tex, 512);
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.targetAnisotropy;
        tex.needsUpdate = true;
        return tex;
      };
      try {
        if (this.sharedAtlasCache) {
          if (!this.sharedAtlasCache.has(atlasCandidateUrl)) {
            this.sharedAtlasCache.set(atlasCandidateUrl, loadAndPrepare(atlasCandidateUrl));
          }
          this.sharedAtlasTexture = await this.sharedAtlasCache.get(atlasCandidateUrl);
        } else {
          this.sharedAtlasTexture = await loadAndPrepare(atlasCandidateUrl);
        }
      } catch (_err) {
        this.sharedAtlasCache?.delete?.(atlasCandidateUrl);
        this.sharedAtlasTexture = await loadAndPrepare(SYNTY_ATLAS_URL);
      }

      // 按 AssetDev 腿部/破面审计 §1.2 与 Prefab 第 20 条规范显式开启 DoubleSide，杜绝低模裤管/衣摆背面剔除透空；同步显式锁死 depthWrite/depthTest 防残影
      this.sharedApocalypseMaterial = new THREE.MeshStandardMaterial({
        map: this.sharedAtlasTexture,
        roughness: 0.78,
        metalness: 0.08,
        side: THREE.DoubleSide,
        depthWrite: true,
        depthTest: true,
        transparent: false,
      });

      // 并行加载主角、敌人角色与 SharedAssets 13 组零膝扭魂系动作库；
      // 当 SharedAssets 就绪时，主角与人形敌人统一加载与 souls-action-pack 骨架 Rest Pose 100% 同源的 50 骨 LOD0 模型，
      // 彻底根治跨导出骨架 Rest 轴不一致导致的肢体折叠扭曲，并顺带替换敌兵违和现代警服。
      const heroUrl = hasSharedAssets
        ? SHARED_SOULS_CHARACTER_URLS.heroLinChuan
        : SYNTY_CHARACTER_URLS.heroLinChuan;
      const hunterUrl = hasSharedAssets
        ? SHARED_SOULS_CHARACTER_URLS.enemyHunter
        : SYNTY_CHARACTER_URLS.enemyHunter;

      const [sharedHeroGltf, sharedMacheteGltf, sharedHunterGltf, bossGltf, soulsPackClips] = await Promise.all([
        this.loadGltfOptional(heroUrl),
        hasSharedAssets ? this.loadGltfOptional(SHARED_SOULS_CHARACTER_URLS.heroMachete) : Promise.resolve(null),
        this.loadGltfOptional(hunterUrl),
        this.loadGltfOptional(SYNTY_CHARACTER_URLS.enemyBoss),
        hasSharedAssets ? this.loadSoulsActionPackClips() : Promise.resolve([]),
      ]);

      if (sharedMacheteGltf?.scene) {
        optimizeGltfSceneTextures(sharedMacheteGltf.scene, { maxDim: 512, stripSecondaryPbrMaps: true });
        const macheteMesh = extractFirstMeshByPredicate(sharedMacheteGltf.scene, (m) => m.isMesh && m.geometry);
        if (macheteMesh) {
          this.heroMacheteGeometry = macheteMesh.geometry;
          const mat = Array.isArray(macheteMesh.material) ? macheteMesh.material[0] : macheteMesh.material;
          if (mat) {
            if (mat.map) mat.map.anisotropy = this.targetAnisotropy;
            mat.side = THREE.DoubleSide;
            this.heroMacheteMaterial = mat;
          }
        }
      }

      const heroGltf =
        sharedHeroGltf ||
        (heroUrl !== SYNTY_CHARACTER_URLS.heroLinChuan
          ? await this.loadGltfOptional(SYNTY_CHARACTER_URLS.heroLinChuan)
          : null);
      const hunterGltf =
        sharedHunterGltf ||
        (hunterUrl !== SYNTY_CHARACTER_URLS.enemyHunter
          ? await this.loadGltfOptional(SYNTY_CHARACTER_URLS.enemyHunter)
          : null);
      const usingSharedHeroSkeleton = Boolean(sharedHeroGltf && hasSharedAssets);

      if (heroGltf) {
        // 决策 #100：保留林川 V2.1 新版立体垂坠披风自带织物贴图 linchuan_cape_cloth_512（仅限 512px 与移除冗余副贴图）
        optimizeGltfSceneTextures(heroGltf.scene, { maxDim: 512, stripCapeMap: false, stripSecondaryPbrMaps: true });
        const heroSkinnedMeshes = [];
        let capeNodeMesh = null;
        heroGltf.scene.traverse((child) => {
          if (child.isSkinnedMesh && child.geometry) {
            heroSkinnedMeshes.push(child);
          } else if (child.isMesh && child.geometry && /cape/i.test(String(child.name || ''))) {
            capeNodeMesh = child;
          }
        });
        const heroSkinnedMesh = heroSkinnedMeshes[0] || null;
        if (heroSkinnedMesh) {
          heroGltf.scene.updateMatrixWorld(true);
          this.hasBuiltInHeroCape = false;
          this.heroSkinnedPrimitives = heroSkinnedMeshes.map((sm) => {
            const rawMat = Array.isArray(sm.material) ? sm.material[0] : sm.material;
            const isCapeMesh = /cape/i.test(String(sm.name || '')) || /cape/i.test(String(rawMat?.name || ''));
            if (isCapeMesh) this.hasBuiltInHeroCape = true;
            if (rawMat) {
              if (!isCapeMesh && !rawMat.map && this.sharedAtlasTexture) {
                rawMat.map = this.sharedAtlasTexture;
              }
              if (rawMat.map) rawMat.map.anisotropy = this.targetAnisotropy;
              rawMat.side = THREE.DoubleSide;
              if (isCapeMesh) {
                // 新版立体垂坠披风自带 linchuan_cape_cloth_512 织物贴图时保持纯白底色不压暗，无贴图时才兜底绯红
                rawMat.color?.setHex?.(rawMat.map ? 0xffffff : 0xb62822);
                rawMat.roughness = 0.88;
                rawMat.metalness = 0.0;
                rawMat.emissive?.setHex?.(0x000000);
                rawMat.emissiveIntensity = 0;
              } else {
                rawMat.roughness = Math.max(0.78, Number(rawMat.roughness ?? 0.84));
                rawMat.metalness = Math.min(0.08, Number(rawMat.metalness ?? 0.03));
              }
              rawMat.depthWrite = true;
              rawMat.transparent = false;
              rawMat.needsUpdate = true;
            }
            return {
              name: sm.name || '',
              isCapeMesh,
              isBuiltInCape: isCapeMesh,
              geometry: sm.geometry,
              material: rawMat || this.sharedApocalypseMaterial,
            };
          });
          if (capeNodeMesh) {
            this.heroCapeGeometry = capeNodeMesh.geometry;
            const cm = Array.isArray(capeNodeMesh.material) ? capeNodeMesh.material[0] : capeNodeMesh.material;
            this.heroCapeMaterial = cm ? cm.clone() : new THREE.MeshStandardMaterial({ color: 0xb62822 });
            this.heroCapeMaterial.color.setHex(0xb62822);
            this.heroCapeMaterial.roughness = 0.85;
            this.heroCapeMaterial.metalness = 0.0;
            this.heroCapeMaterial.emissive?.setHex?.(0x000000);
            this.heroCapeMaterial.emissiveIntensity = 0;
            this.heroCapeMaterial.side = THREE.DoubleSide;
          }
          const mergedClipsByName = new Map();
          for (const legacyClip of heroGltf.animations || []) {
            mergedClipsByName.set(legacyClip.name, legacyClip);
          }
          let appliedSoulsCount = 0;
          if (usingSharedHeroSkeleton) {
            for (const entry of soulsPackClips) {
              const sanitized = sanitizeAnimationClipForSkeleton(entry.clip, heroGltf.scene, {
                stripHorizontalRootMotion: true,
              });
              if (sanitized.clip) {
                // 反馈 #2 & 决策 #67 模块 D：anim_land.glb 前 [0.0, 0.50s] 复用为真实腾空起跳 Jump 剪辑，后 [0.70, 1.08s] 为触地屈膝 Land 剪辑
                if (entry.clipName === 'Land' && sanitized.clip.duration > 0.85) {
                  const jumpClip = trimAnimationClipTimeWindow(sanitized.clip, 0.0, 0.5);
                  jumpClip.name = 'Jump';
                  mergedClipsByName.set('Jump', jumpClip);
                }
                const finalClip =
                  entry.clipName === 'Land' && sanitized.clip.duration > 0.85
                    ? trimAnimationClipTimeWindow(sanitized.clip, 0.7, 1.08)
                    : sanitized.clip;
                finalClip.name = entry.clipName;
                mergedClipsByName.set(entry.clipName, finalClip);
                appliedSoulsCount += 1;
              }
            }
          }
          this.hasSharedSoulsAnims = appliedSoulsCount > 0;
          const orderedClips = Array.from(mergedClipsByName.values());
          if (orderedClips.length > 0) {
            this.boneTextureAtlas = bakeBoneTextureFromThreeSkinnedMesh(
              THREE,
              heroSkinnedMesh,
              orderedClips,
              {
                animationRoot: heroGltf.scene,
                sampleFrameRate: 30,
                precision: 'float16',
                nonLoopingClipNames: [
                  'Jump',
                  'AttackLight',
                  'AttackLight2',
                  'AttackHeavy',
                  'Roll',
                  'Land',
                  'HitReact',
                  'Death',
                ],
              }
            );
            this.boneDataTexture = createBoneDataTexture(THREE, this.boneTextureAtlas);
            this.heroBoneSocketOffsetMatrices = computeBoneSocketOffsetMatrices(THREE, heroSkinnedMesh);

            // v0.4.1.0（决策 #84 根治 #3）：对齐主角林川全部多子网格（躯干 / 1024 面精细面部 / 50 骨披风）骨骼名称映射与 bindMatrix，根治跑步与翻滚多子网格顶点错位拉扯
            this.heroVatAlignmentReports = [];
            for (let pi = 0; pi < heroSkinnedMeshes.length; pi += 1) {
              const sm = heroSkinnedMeshes[pi];
              const prim = this.heroSkinnedPrimitives[pi];
              if (!sm || !prim) continue;
              const aligned = alignSubMeshGeometryToBoneAtlas(sm, this.boneTextureAtlas, {
                primarySkinnedMesh: heroSkinnedMesh,
                cloneGeometry: true,
              });
              if (aligned.report.requiresDedicatedAtlas) {
                const subAtlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, sm, orderedClips, {
                  animationRoot: heroGltf.scene,
                  sampleFrameRate: 30,
                  precision: 'float16',
                  nonLoopingClipNames: [
                    'Jump', 'AttackLight', 'AttackLight2', 'AttackHeavy', 'Roll', 'Land', 'HitReact', 'Death',
                  ],
                });
                prim.dedicatedBoneTextureAtlas = subAtlas;
                prim.dedicatedBoneDataTexture = createBoneDataTexture(THREE, subAtlas);
                prim.vatAlignmentReport = { ...aligned.report, dedicatedAtlasBaked: true };
              } else {
                prim.geometry = aligned.geometry;
                prim.vatAlignmentReport = { ...aligned.report, dedicatedAtlasBaked: false };
              }
              this.heroVatAlignmentReports.push(prim.vatAlignmentReport);
            }
            this.heroSkinnedGeometry = this.heroSkinnedPrimitives[0]?.geometry || heroSkinnedMesh.geometry;
          }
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

  async loadSoulsActionPackClips() {
    const loaded = [];
    const batchSize = 5;
    for (let i = 0; i < SOULS_ACTION_PACK_CLIP_SPECS.length; i += batchSize) {
      const slice = SOULS_ACTION_PACK_CLIP_SPECS.slice(i, i + batchSize);
      const results = await Promise.all(
        slice.map(async (spec) => {
          const gltf = await this.loadGltfOptional(spec.url);
          const clip = gltf?.animations?.[0] || null;
          return clip ? { clipName: spec.clipName, clip } : null;
        })
      );
      for (const item of results) {
        if (item) loaded.push(item);
      }
    }
    return loaded;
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
