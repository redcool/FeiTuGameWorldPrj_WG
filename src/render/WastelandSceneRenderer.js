// WastelandSceneRenderer.js — 《废土中的正义》Three.js r170 第三人称大世界实景与战斗打击感渲染器。
// 核心职责：
//   1. 5x5（500m x 500m）分块流式布景与整格原点漂移零误差平移
//   2. 第三人称越肩/锁定相机 + 二次创伤曲线镜头微震（零漂移残留）
//   3. 风格化低模主角（红披风、砍刀、管钳、机甲外骨骼切换）、天启抹杀者、钢牙猎犬与白河断桥 Boss
//   4. 池化 3D 受击火花、近战扇形斩击弧光与扩散冲击波环

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  ENEMY_COMBAT_STATES,
  PLAYER_ACTION_STATES,
} from '../sim/WastelandCombatSimulation.js';
import { setBlendLayerWeight } from '@ft/common/anim-texture/MultiClipBlendTree.js';
import {
  createIsolatedUnitWeatheringMaterial,
  createSharedVfxPool,
  mountSharedVfxPoolToThree,
} from '@ft/engine/rendering/vfx/index.js';
import { probeWebGpuDrivenReadiness } from '@ft/engine/rendering/meshlet/index.js';
import { SyntyAssetCatalogLoader } from './SyntyAssetCatalogLoader.js';
import {
  createMultiClipBoneTextureActor,
  patchMaterialWithMultiClipBoneTexture,
} from './ThreeMultiClipBlendAdapter.js';
import { createUe5FeelOrchestrator } from '../core/Ue5FeelOrchestrator.js';
import {
  DAYLIGHT_DEFAULT,
  applyDaylightDefaultToThree,
} from '@ft/engine/rendering/sky/DaylightLightingPreset.js';
import {
  LIGHT3A_SUNSET_PALETTE,
  createLight3aEnvironmentHelper,
} from './Light3aEnvironmentAndCullingHelper.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  applyWeaponPrefabConfigToSocketSpecs,
  attachMeshToActorGpuSocket,
  createCharacterSocketRegistry,
} from './CharacterSocketSystem.js';
import { SharedVillageAssetLoader } from './SharedVillageAssetLoader.js';
import { createSyntySceneKitMount } from './SyntySceneKitMount.js';
import { computeEnemyVitalMotion } from './EnemyProceduralMotionHelper.js';
import { applySceneOutlinerCategories } from './OutlinerCategoryTagger.js';
import { buildSteelboneVillageVisuals } from './SteelboneVillageBuilder.js';
import { createSteelboneHorseshoeTerrainMesh } from './SteelboneTerrainMeshFactory.js';
import { createSteelboneOuterVillageInstancer } from './SteelboneOuterVillageInstancer.js';
import { buildExteriorChunkPois } from './ExteriorWorldPoiBuilder.js';
import { createAmbientWastelandDustSystem } from './AmbientWastelandDustSystem.js';
import {
  createFtWorldPipelineBridge,
  resolvePlayerCapeVisibility,
} from './FtWorldPipelineBridge.js';
import { createFtPbrAndAnimIntegration } from './FtPbrAndAnimIntegration.js';
import { createSteelboneAmbientIblController } from './SteelboneAmbientIblController.js';
import { createBasementArenaAndCustomAssetsRenderer } from './BasementArenaAndCustomAssetsRenderer.js';
import { BASEMENT_ARENA_BOUNDS } from '../sim/BasementRatBossSystem.js';
import {
  attachWorldSpaceGroundSplatShader,
  createWastelandGroundTextureSet,
} from './WastelandGroundTextureFactory.js';
import {
  CAMERA_COMFORT_DEFAULTS,
  computeCloseZoomMaxPitchRadians,
  findEnclosingBuildingCeilingY,
} from './CameraComfortGuard.js';
import { createGpuTimerQueryRing } from '@ft/engine/profiler/GpuTimerQueryRing.js';

function createAsyncGpuFrameTimer(glContext) {
  const ring = createGpuTimerQueryRing({ gl: glContext || null, ringSize: 4 });
  return {
    get supported() {
      return ring.getState().supported;
    },
    get hasMeasuredSample() {
      return ring.getState().completedSamples > 0;
    },
    get lastGpuMs() {
      return ring.getState().lastGpuMs;
    },
    get source() {
      return ring.getState().source;
    },
    beginFrame() {
      return ring.beginFrameQuery();
    },
    endFrame() {
      return ring.endFrameQuery();
    },
    dispose() {
      ring.dispose();
    },
  };
}

const SPARK_POOL_CAPACITY = 160;
const SLASH_ARC_POOL_CAPACITY = 6;
const SHOCKWAVE_RING_POOL_CAPACITY = 6;

export class WastelandSceneRenderer {
  constructor(canvasElement, simulation) {
    this.canvasElement = canvasElement;
    this.simulation = simulation;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(LIGHT3A_SUNSET_PALETTE.fogHex);
    // v0.4.0.0（轻3A残阳废土）：暖尘线性雾（near=42m, far=175m；开望远镜放宽至 95..320m 清晰远眺）
    this.scene.fog = new THREE.Fog(
      LIGHT3A_SUNSET_PALETTE.fogHex,
      LIGHT3A_SUNSET_PALETTE.fogNear,
      LIGHT3A_SUNSET_PALETTE.fogFar
    );
    this.fogEnabledOverride = true;

    // 决策 #67 摄影机 #1：主相机 near 调回 0.15m（匹配 probeRadius=0.22m < 0.45m 角色半径），彻底消除面靠墙 t=0 贴脸误缩臂
    this.camera = new THREE.PerspectiveCamera(54, 16 / 9, CAMERA_COMFORT_DEFAULTS.nearPlaneMeters, 320);
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.gpuFrameTimer = createAsyncGpuFrameTimer(this.renderer.getContext?.());

    // v0.2.8.1：WebGL2 失上下文恢复（ThreePostProcessComposer 已原生自动监听 renderer.domElement webglcontextrestored，此处仅阻止默认丢失并恢复水波/SDF 纹理，严禁重复触发 postComposer）
    if (canvasElement && typeof canvasElement.addEventListener === 'function') {
      canvasElement.addEventListener('webglcontextlost', (event) => {
        event.preventDefault?.();
      });
      canvasElement.addEventListener('webglcontextrestored', () => {
        this.ftWorldPipelineBridge?.onContextRestored?.();
      });
    }

    // v0.2.6.0（决策 #57 Phase J-1）：接入 FTEngine v0.1.9.1 全栈 13-Domain 管线（__ftProfiler v2 / Quality+DRS /
    // Phase I-1~I-4 渲染与 3D SDF 1 DC / BoxCloudShadow / BoxDecal / StandardMaterialDitherInjector / 32B BLAS 弹簧臂）
    this.baseViewportWidth = 1280;
    this.baseViewportHeight = 720;
    this.physicalViewportWidth = 1280;
    this.physicalViewportHeight = 720;
    this.basePixelRatio = 1;
    this.currentDrsScale = 1.0;
    const isNarrowMobile = typeof window !== 'undefined' && window.innerWidth <= 1024;
    const maxSupportedAniso = this.renderer.capabilities?.getMaxAnisotropy?.() || 8;
    this.targetAnisotropy = Math.max(1, Math.min(maxSupportedAniso, isNarrowMobile ? 4 : 8));
    this.ftWorldPipelineBridge = createFtWorldPipelineBridge({
      THREE,
      scene: this.scene,
      canvas: canvasElement,
      renderer: this.renderer,
      isMobileTier: isNarrowMobile,
      nearMeters: CAMERA_COMFORT_DEFAULTS.nearPlaneMeters,
      fovDegrees: 54,
      aspect: 16 / 9,
      attachProfilerToWindow: true,
    });

    // v0.2.7.0 + v0.2.9.0（决策 #67 模块 C）：SoulsCameraRig 单段权威 32B BLAS 弹簧臂 + 胸肩低枢轴 1.24m + probeRadius=0.22m < 0.45m
    this.ftWorldPipelineBridge.syncDynamicDoorColliders(
      this.simulation.buildingSystem?.doorsByOpeningId?.values?.() || []
    );
    this.soulsCameraRig = this.ftWorldPipelineBridge.createBoundSoulsCameraRig({
      near: CAMERA_COMFORT_DEFAULTS.nearPlaneMeters,
      far: 320,
      aspect: 16 / 9,
      enableUe5Feel: true,
      feelPreset: this.simulation?.heroProfile?.feelPreset || 'souls_weighty',
      cameraOptions: {
        mountPreset: 'on_foot',
        followDamping: 0,
        orbitDamping: 0,
        shoulderOffset: 0,
        pullInDamping: 0,
        pullOutDamping: 6.0,
        distance: CAMERA_COMFORT_DEFAULTS.onFootDefaultDistanceMeters,
        minDistance: CAMERA_COMFORT_DEFAULTS.onFootMinDistanceMeters,
        maxDistance: CAMERA_COMFORT_DEFAULTS.onFootMaxDistanceMeters,
        collisionProbeRadiusMeters: CAMERA_COMFORT_DEFAULTS.probeRadiusMeters,
        collisionMarginMeters: 0.22,
        minPullbackDistanceMeters: 1.1,
        nearFadeStartDistanceMeters: 0.9,
        nearHideDistanceMeters: 0.42,
        initialYawRadians: 0,
        initialPitchRadians: 0.28,
      },
    });
    // v0.4.0.0（支柱二）：UE5 相机+运动+主角动画四件套编排器（默认 souls_weighty，0ms 热切 tactical_lyra，仅主角启用 Two-Bone Foot IK）
    this.ue5Feel = createUe5FeelOrchestrator({
      initialPresetId: this.simulation?.heroProfile?.feelPreset || 'souls_weighty',
      simulation: this.simulation,
    });
    this.ue5Feel.bindCameraRig(this.soulsCameraRig);
    // 摄影机 #4a：下调步行枢轴至 1.24m 胸肩重心（而非 1.55m 头顶），拉近时看到角色上半身与前方道路
    this.soulsCameraRig.setMountState({
      pivotHeight: CAMERA_COMFORT_DEFAULTS.onFootPivotHeightMeters,
      distance: CAMERA_COMFORT_DEFAULTS.onFootDefaultDistanceMeters,
      minDistance: CAMERA_COMFORT_DEFAULTS.onFootMinDistanceMeters,
      maxDistance: CAMERA_COMFORT_DEFAULTS.onFootMaxDistanceMeters,
      shoulderOffset: 0,
      fovDegrees: 54,
    });
    // 兼容只读引用：底层运动学 followCamera 与唯一单段 SoulsCameraRig 保持同源
    this.followCamera = this.soulsCameraRig.followCamera;
    this.lastCameraPoseSnapshot = this.soulsCameraRig.getPoseSnapshot();
    this.cameraTargetScratch = { x: 50, y: 0, z: 50 };
    this.cameraComfortOutScratch = { x: 0, y: 0, z: 0 };
    this.cameraPivotWorldScratch = { x: 50, y: 1.24, z: 50 };
    this.activeCameraMountKey = 'on_foot';
    this.cameraOrbitYawRadians = 0;
    this.cameraOrbitPitchRadians = 0.28;
    this.cameraDistanceMeters = CAMERA_COMFORT_DEFAULTS.onFootDefaultDistanceMeters;
    this.cameraLookCurrent = new THREE.Vector3(50, 1.24, 50);
    this.shakeTrauma = 0;
    this.shakeClockSeconds = 0;
    this.totalShakeTriggers = 0;

    // 渲染对象缓存表
    this.chunkGroups = new Map();
    this.exteriorPoiHandles = new Map();
    this.enemyVisuals = new Map();
    this.scavengeVisuals = new Map();
    this.activeRings = [];
    this.activeSlashArcs = [];
    this.vfxTempMatrix = new THREE.Matrix4();
    this.vfxTempScale = new THREE.Vector3();
    this.vfxTempQuat = new THREE.Quaternion();
    this.vfxTempDir = new THREE.Vector3();
    this.vfxZAxis = new THREE.Vector3(0, 0, 1);
    this.lastCloakMode = '';
    this.totalVfxBursts = 0;
    this.elapsedSeconds = 0;

    // v0.3.0.0（决策 #70 Phase M5）：FTEngine v0.5.3.0 零妥协 FT_PBR + GPU AnimTexture + SceneGraphWorld 集成器
    this.ftPbrAndAnim = createFtPbrAndAnimIntegration({
      THREE,
      renderer: this.renderer,
      scene: this.scene,
      simulation: this.simulation,
    });
    this.ftPbrAndAnim.registerHeroGpuVat();
    this.ftPbrAndAnim.registerReconMech71Bone();

    // Synty 商业 GLB、SharedAssets 零拷贝村落资产与 GPU BoneTexture 多动作混合运行时状态
    // SP-50：跨加载器共享同一份 PolygonApocalypse_Texture_01_A 纹理缓存，杜绝重复 GPU 纹理对象
    this.sharedAtlasTextureCache = new Map();
    this.syntyCatalog = new SyntyAssetCatalogLoader({
      targetAnisotropy: this.targetAnisotropy,
      sharedAtlasCache: this.sharedAtlasTextureCache,
    });
    this.sharedVillageAssets = new SharedVillageAssetLoader({
      targetAnisotropy: this.targetAnisotropy,
      sharedBonePool: this.ftPbrAndAnim.sharedBonePool,
      renderer: this.renderer,
      sharedAtlasCache: this.sharedAtlasTextureCache,
    });
    this.syntySceneKitMount = createSyntySceneKitMount({
      THREE,
      GLTFLoader,
      isMobileTier: isNarrowMobile,
      targetAnisotropy: this.targetAnisotropy,
    });
    this.mechRealModelLoaded = false;
    this.mechModelLoadStarted = false;
    this.steelboneVillageHandle = null;
    this.outerVillageInstancer = null;
    this.atmosphereFogColorTemp = new THREE.Color();
    this.atmosphereSkyColorTemp = new THREE.Color();
    this.atmosphereGroundColorTemp = new THREE.Color();
    this.atmosphereIndoorColorTemp = new THREE.Color();
    this.currentFlashlightIntensity = 0;
    this.playerBoneActor = null;
    this.playerSocketRegistry = null;
    this.playerSocketAttachments = new Map();
    this.previousPlayerActionState = null;
    this.previousPlayerAttackComboStep = -1;
    this.previousPlayerActionElapsedSeconds = 0;

    this.sharedMaterials = this.createSharedMaterials();
    const initialChunkSize = this.simulation.worldStreaming.config.chunkSizeMeters;
    const groundPlaneGeo = new THREE.PlaneGeometry(initialChunkSize, initialChunkSize);
    // 决策 #91：与 0,0 立体地形统一 13.0m 自然世界空间平铺周期（配 albedoMap.repeat=1×1，彻底消除重复密铺与摩尔纹）
    const groundPlaneUv = groundPlaneGeo.getAttribute('uv');
    if (groundPlaneUv) {
      const tileScale = initialChunkSize / 13.0;
      for (let i = 0; i < groundPlaneUv.count; i += 1) {
        groundPlaneUv.setXY(i, groundPlaneUv.getX(i) * tileScale, groundPlaneUv.getY(i) * tileScale);
      }
      groundPlaneUv.needsUpdate = true;
    }
    this.sharedChunkGeometries = {
      groundPlane: groundPlaneGeo,
      unitBox: new THREE.BoxGeometry(1, 1, 1),
      unitCylinder: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
      crateBeaconOcta: new THREE.OctahedronGeometry(0.22, 0),
      rockDodecahedron: new THREE.DodecahedronGeometry(1.0, 0),
    };
    this.setupLighting();
    this.playerRig = this.createPlayerLinChuanRig();
    this.ftPbrAndAnim.upgradeSubtreeToFtPbr(this.playerRig.root, 'hero_rig');
    this.playerRig.root.traverse((child) => {
      if (child.isMesh && child.material) {
        this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(child.material);
      }
    });
    this.scene.add(this.playerRig.root);

    this.lockOnReticle = this.createLockOnReticleMesh();
    this.lockOnReticle.visible = false;
    this.scene.add(this.lockOnReticle);

    this.sparkPool = this.createInstancedSparkPool();
    this.scene.add(this.sparkPool.mesh);

    this.slashArcPool = this.createSlashArcPool();
    this.shockwaveRingPool = this.createShockwaveRingPool();

    // v0.2.2.0 接入 FTEngine v0.0.1.9 SharedVfxPool（零运行期分配 5 池预分配）与 WebGPU GPU-Driven 就绪探针
    this.sharedVfxPool = createSharedVfxPool({
      additiveSparkCapacity: 120,
      deflectDebrisCapacity: 40,
      smokePuffCapacity: 36,
      beamMeshCapacity: 6,
      ringAndPillarCapacity: 10,
    });
    this.sharedVfxMount = mountSharedVfxPoolToThree(THREE, this.sharedVfxPool, this.scene);
    this.gpuDrivenProbe = probeWebGpuDrivenReadiness();

    // v0.2.4.0：接入单 DrawCall、零每帧分配的全村空中废土微尘粒子系统（桌面 180 颗 / 窄屏移动端 110 颗）
    this.ambientDustSystem = createAmbientWastelandDustSystem({
      particleCount: isNarrowMobile ? 110 : 180,
      initialCenter: { x: 50, z: 50 },
    });
    this.ambientDustSystem.points.name = 'AmbientWastelandDust_1DC';
    this.ambientDustSystem.points.userData.ftEditorIgnorePick = true;
    this.scene.add(this.ambientDustSystem.points);

    // v0.3.1.0（决策 #73）：B01 20m×20m 宽阔地下室、暖光笼灯引导、719 地平线剪影与真 3D 28 骨变异鼠/巨鼠 Boss 渲染器
    this.basementAndCustomAssetsRenderer = createBasementArenaAndCustomAssetsRenderer({
      THREE,
      worldRoot: this.scene,
      simulation: this.simulation,
      sharedVillageAssets: this.sharedVillageAssets,
      ftPbrAndAnim: this.ftPbrAndAnim,
      renderer: this.renderer,
    });
    this.ftPbrAndAnim.upgradeSubtreeToFtPbr(this.basementAndCustomAssetsRenderer.rootGroup, 'souls_mvp_basement_and_rats');

    // v0.5.1.0（决策 #89 Wave 2A）：全量接入 FTEngine v0.6.4.0 全局 SH16(默认)/SH9 + 双份昼夜 PMREM IBL + B01~B04 & 地下室局部探针盒
    this.ambientIblController = createSteelboneAmbientIblController({
      THREE,
      scene: this.scene,
      renderer: this.renderer,
      skyAndProbes: this.ftWorldPipelineBridge?.skyAndProbes || null,
      pbrAdapter: this.ftPbrAndAnim?.pbrAdapter || null,
      hemisphereLight: this.hemisphereLight,
      basementHemiLight: this.basementAndCustomAssetsRenderer?.basementHemiLight || null,
      isMobileTier: isNarrowMobile,
      initialHour: this.timeOfDayHour ?? DAYLIGHT_DEFAULT.hour,
    });

    // v0.4.0.0（支柱三 + 支柱五）：轻3A残阳冷轮廓光 + 1-DC 枯草/暖笼灯 + 池化点光(<=4/3/2) + 地上地下互斥剔除 + 滞回 DRS
    this.light3aEnv = createLight3aEnvironmentHelper({
      THREE,
      scene: this.scene,
      worldRoot: this.scene,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280,
      viewportHeight: typeof window !== 'undefined' ? window.innerHeight || 800 : 800,
    });

    // 预分配头顶标牌投影用复用矩阵/向量（严禁每帧 new）
    this.overheadViewProjMatrix = new THREE.Matrix4();
    this.overheadCameraForward = new THREE.Vector3();
    this.overheadCameraPos = { x: 0, y: 0, z: 0 };
    this.overheadForwardPlain = { x: 0, y: 0, z: -1 };

    this.syncInitialLoadedChunks();
    this.bindSimulationEvents();
    this.startOptionalSyntyAssetUpgrade();
  }

  startOptionalSyntyAssetUpgrade() {
    this.syntyCatalog.loadIfPresent().then((loaded) => {
      if (loaded) {
        this.upgradeSceneToSyntyModels();
      }
    });
    this.sharedVillageAssets.loadIfAvailable().then((loaded) => {
      this.ftWorldPipelineBridge?.effectsV0330?.setCommercialAssetsAvailable(Boolean(loaded));
      if (loaded) {
        this.rebuildSteelboneVillageChunk();
        this.light3aEnv?.upgradeFromSharedVillageAssets?.(this.sharedVillageAssets);
        this.basementAndCustomAssetsRenderer?.upgradeWallLampsFromSharedAssets?.(this.sharedVillageAssets);
        this.basementAndCustomAssetsRenderer?.loadCustomRatAssetsIfAvailable?.();
        // 若已处于机甲态则即刻升级真 GLB 模型
        if (this.simulation.player.isPilotingMech) {
          this.ensureRealMechModelLoaded();
        }
      }
      // 决策 #68 Wave 2：按逻辑 slot_id 解耦加载 25 件 Synty 废土场景套件（--no-commercial 零 404 自动回退单 DC 轮廓合批）
      this.syntySceneKitMount?.ensureLoaded(Boolean(loaded)).then((kitReady) => {
        if (kitReady) {
          this.syntySceneKitMount.remountAllActiveChunks(this.chunkGroups);
          for (const [chunkKey, chunkGroup] of this.chunkGroups.entries()) {
            this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(chunkGroup, `chunk_${chunkKey}`);
          }
        }
      });
    });
  }

  /**
   * 决策 #67 模块 E：按需将玩家机甲替换为真实 SM_Veh_Mech_01_Recon.lod1.glb（贴地 3.35m + IGN Dither + --no-commercial 零 404）。
   */
  async ensureRealMechModelLoaded() {
    if (this.mechRealModelLoaded) return true;
    if (this.mechModelLoadPromise) return this.mechModelLoadPromise;
    if (!this.sharedVillageAssets.hasSharedAssets || this.sharedVillageAssets.commercialDisabled) {
      return false;
    }
    this.mechModelLoadStarted = true;
    this.mechModelLoadPromise = (async () => {
      try {
        const tpl = await this.sharedVillageAssets.loadReconMechTemplate();
        if (!tpl) {
          this.mechModelLoadStarted = false;
          return false;
        }
        const realMech = this.sharedVillageAssets.cloneReconMechModel({ targetHeightMeters: 3.35 });
        if (!realMech) {
          this.mechModelLoadStarted = false;
          return false;
        }
        // 独立克隆材质挂载 IGN 屏门 Dither（避免污染共享材质）
        const ditherCloneMap = new Map();
        realMech.traverse((child) => {
          if (child.isMesh && child.material) {
            let matClone = ditherCloneMap.get(child.material);
            if (!matClone) {
              matClone = child.material.clone();
              matClone.depthWrite = true;
              matClone.depthTest = true;
              matClone.transparent = false;
              ditherCloneMap.set(child.material, matClone);
            }
            child.material = matClone;
            child.frustumCulled = false;
          }
        });
        // 调整 71 骨机甲双臂脱离 T-Pose，自然下垂至战备微曲姿态（反转 Z 轴令双臂向下贴身而非上举）
        realMech.updateMatrixWorld(true);
        const dropShoulder = (name, sign) => {
          const b = realMech.getObjectByName(name);
          if (b) {
            b.rotation.z += sign * 0.95;
            b.rotation.x += 0.14;
          }
        };
        dropShoulder('Shoulder_L', -1);
        dropShoulder('Shoulder_R', 1);
        const elbowL = realMech.getObjectByName('Elbow_L');
        const elbowR = realMech.getObjectByName('Elbow_R');
        if (elbowL) elbowL.rotation.x += 0.36;
        if (elbowR) elbowR.rotation.x += 0.36;
        realMech.updateMatrixWorld(true);

        const holder = this.playerRig.mechExosuitGroup;
        while (holder.children.length > 0) {
          const oldChild = holder.children[holder.children.length - 1];
          holder.remove(oldChild);
        }
        holder.add(realMech);
        this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(realMech, 'recon_mech_71bone');
        this.ftPbrAndAnim?.registerReconMech71Bone({ mechRoot: realMech });
        // 重新绑定机甲 FT_PBR 材质的内置 0 槽 IGN Dither
        realMech.traverse((child) => {
          if (child.isMesh && child.material) {
            this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(child.material);
          }
        });
        this.playerRig.mechRealModel = realMech;
        this.mechRealModelLoaded = true;
        return true;
      } catch {
        this.mechModelLoadStarted = false;
        return false;
      } finally {
        this.mechModelLoadPromise = null;
      }
    })();
    return this.mechModelLoadPromise;
  }

  rebuildSteelboneVillageChunk() {
    const steelboneHandle = this.simulation
      .getLoadedChunkHandles()
      .find((entry) => entry.key === '0,0');
    if (steelboneHandle) {
      const oldGroup = this.chunkGroups.get('0,0');
      if (oldGroup) {
        oldGroup.traverse?.((node) => {
          if (typeof node?.userData?.disposeTerrainResources === 'function') {
            node.userData.disposeTerrainResources();
          }
        });
        this.syntySceneKitMount?.unmountChunk('0,0');
        this.scene.remove(oldGroup);
        this.chunkGroups.delete('0,0');
      }
      if (this.outerVillageInstancer) {
        this.outerVillageInstancer.dispose();
        this.outerVillageInstancer = null;
      }
      if (this.steelboneVillageHandle) {
        this.steelboneVillageHandle.dispose();
        this.steelboneVillageHandle = null;
      }
      const renderOrigin = this.simulation.worldStreaming.logicalToRenderPosition({
        x: 0,
        y: 0,
        z: 0,
      });
      const rebuiltGroup = this.buildChunkVisualGroup(
        { key: '0,0', chunkX: 0, chunkZ: 0 },
        renderOrigin,
        steelboneHandle.theme
      );
      this.scene.add(rebuiltGroup);
      this.chunkGroups.set('0,0', rebuiltGroup);
    }

    // 同步将已生成的非人形正典怪物（四足蜘蛛轻机枪猎头 / 残腿探测犬 / 辐射蟑螂）零拷贝升级为 Forma 水密模型
    for (const [enemyId, visual] of Array.from(this.enemyVisuals.entries())) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (!enemy || (!enemy.isBoss && !enemy.isQuadrupedHound && !enemy.isRadiationRoach)) {
        continue;
      }
      this.scene.remove(visual.root);
      visual.socketAttachments?.forEach((attachment) => attachment.dispose());
      visual.boneActor?.dispose();
      visual.dispose?.();
      const upgraded = this.createEnemyVisualRig(enemy);
      this.scene.add(upgraded.root);
      this.enemyVisuals.set(enemyId, upgraded);
    }
  }

  upgradeSceneToSyntyModels() {
    // 1. v0.4.0.0：升级主角林川为 hero_linchuan.glb（主体 + 1024 面精细脸部 + 50 骨蒙皮哑光暗红披风 Socket_Cape）+ GPU BoneTexture 多动作混合树
    if (
      this.syntyCatalog.heroSkinnedGeometry &&
      this.syntyCatalog.boneTextureAtlas &&
      this.syntyCatalog.boneDataTexture &&
      this.syntyCatalog.sharedApocalypseMaterial
    ) {
      const initialLayers = this.syntyCatalog.boneTextureAtlas.clips.map((clip, index) => ({
        layerId: clip.name,
        clipName: clip.name,
        weight: index === 0 ? 1 : 0,
      }));

      const heroPrimitives =
        Array.isArray(this.syntyCatalog.heroSkinnedPrimitives) &&
        this.syntyCatalog.heroSkinnedPrimitives.length > 0
          ? this.syntyCatalog.heroSkinnedPrimitives
          : [
              {
                name: 'hero_body',
                geometry: this.syntyCatalog.heroSkinnedGeometry,
                material: this.syntyCatalog.sharedApocalypseMaterial,
              },
            ];
      const primaryHeroMaterial =
        heroPrimitives[0].material || this.syntyCatalog.sharedApocalypseMaterial;

      this.playerBoneActor = createMultiClipBoneTextureActor(
        THREE,
        heroPrimitives[0].geometry,
        primaryHeroMaterial,
        this.syntyCatalog.boneTextureAtlas,
        initialLayers,
        {
          boneDataTexture: this.syntyCatalog.boneDataTexture,
          boneSocketOffsetMatrices: this.syntyCatalog.heroBoneSocketOffsetMatrices,
          maxActiveClips: 8,
          enableHitFlash: true,
        }
      );

      const socketSpecs = applyWeaponPrefabConfigToSocketSpecs(
        DEFAULT_CHARACTER_SOCKET_SPECS,
        this.weaponsPrefabConfig
      );
      this.playerSocketRegistry = createCharacterSocketRegistry(
        this.syntyCatalog.boneTextureAtlas,
        socketSpecs
      );

      // 隐藏旧程序化身体与静态披风，全部改由 GPU BoneTexture 角色与 GPU 直驱挂点渲染
      this.playerRig.proceduralBodyGroup.visible = false;
      this.playerRig.cloak.visible = false;
      this.playerRig.syntyRoot.add(this.playerBoneActor.mesh);
      this.playerBoneActor.mesh.name = 'Hero_LinChuan_Body_GpuVat';
      const heroComponents = [
        { componentType: 'HeroControllerComponent', name: 'HeroControllerComponent', enabled: true, moveSpeed: 5.4, sprintSpeed: 8.6, feelPreset: this.ue5Feel?.getActivePresetId?.() || 'souls_weighty' },
        { componentType: 'CharacterAnimationComponent', name: 'CharacterAnimationComponent', enabled: true, mode: 'gpu_anim_texture', boneCount: 50, twoBoneFootIk: true },
        { componentType: 'CombatStatsComponent', name: 'CombatStatsComponent', enabled: true, maxHealth: 100, maxEnergy: 100, poise: 60 },
      ];
      this.playerRig.root.userData.gameObject = { name: 'Hero_LinChuan', components: heroComponents };
      this.playerBoneActor.mesh.userData.gameObject = { name: 'Hero_LinChuan', components: heroComponents };
      this.ftPbrAndAnim?.registerHeroGpuVat({ atlas: this.syntyCatalog.boneTextureAtlas });
      this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(this.playerBoneActor.mesh, 'hero_synty_body');
      if (this.playerBoneActor.mesh?.material) {
        this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(this.playerBoneActor.mesh.material);
      }

      // 同步挂载林川其余蒙皮原语（1024 面精细面部 Mat_hero_linchuan_Head512 + 50 骨蒙皮哑光红披风 Socket_Cape），共享主 uniformBag 100% 锁步变形
      this.heroExtraSkinnedMeshes = [];
      this.heroCapeMeshes = [];
      for (let pi = 1; pi < heroPrimitives.length; pi += 1) {
        const prim = heroPrimitives[pi];
        if (!prim?.geometry) continue;
        const clonedMat = (prim.material || this.syntyCatalog.sharedApocalypseMaterial).clone();
        const isCapePrimitive = Boolean(
          prim.isCapeMesh ||
          prim.isBuiltInCape ||
          /cape|cloak/i.test(String(prim.name || '')) ||
          /cape|cloak/i.test(String(clonedMat?.name || ''))
        );
        if (isCapePrimitive) {
          clonedMat.side = THREE.DoubleSide;
          clonedMat.roughness = Math.max(0.84, Number(clonedMat.roughness ?? 0.88));
          clonedMat.metalness = Math.min(0.06, Number(clonedMat.metalness ?? 0.02));
        }
        patchMaterialWithMultiClipBoneTexture(
          THREE,
          clonedMat,
          prim.dedicatedBoneDataTexture || this.syntyCatalog.boneDataTexture,
          prim.dedicatedBoneTextureAtlas || this.syntyCatalog.boneTextureAtlas,
          {
            maxActiveClips: 8,
            enableHitFlash: true,
            sharedUniformBag: this.playerBoneActor.uniformBag,
          }
        );
        const subMesh = new THREE.Mesh(prim.geometry, clonedMat);
        subMesh.name = prim.name || `hero_prim_${pi}`;
        subMesh.castShadow = false;
        subMesh.receiveShadow = true;
        subMesh.frustumCulled = false;
        this.playerRig.syntyRoot.add(subMesh);
        this.heroExtraSkinnedMeshes.push(subMesh);
        if (isCapePrimitive) {
          this.heroCapeMeshes.push(subMesh);
        }
        this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(subMesh, `hero_prim_${pi}`);
        if (subMesh.material) {
          this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(subMesh.material, {
            isCape: isCapePrimitive,
          });
        }
      }

      // 优先使用林川专属半熔砍刀 weapon_linchuan_machete.glb + 原生材质，缺失时平滑回退 Synty 砍刀
      const macheteGeometry =
        this.syntyCatalog.heroMacheteGeometry || this.syntyCatalog.staticGeometries.get('weaponMachete');
      const macheteMaterial =
        this.syntyCatalog.heroMacheteMaterial || this.syntyCatalog.sharedApocalypseMaterial;
      const rightHandSocket = this.playerSocketRegistry.getSocket('Socket_Hand_R');
      if (macheteGeometry && rightHandSocket) {
        const macheteAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.playerBoneActor,
          rightHandSocket,
          macheteGeometry,
          macheteMaterial
        );
        if (macheteAttachment) {
          this.playerRig.syntyRoot.add(macheteAttachment.mesh);
          this.playerSocketAttachments.set('Socket_Hand_R', macheteAttachment);
          this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(macheteAttachment.mesh, 'hero_socket_hand_r');
          if (macheteAttachment.mesh?.material) {
            this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(macheteAttachment.mesh.material);
          }
        }
      }

      const wrenchGeometry = this.syntyCatalog.staticGeometries.get('weaponWrench');
      const leftHandSocket = this.playerSocketRegistry.getSocket('Socket_Hand_L');
      if (wrenchGeometry && leftHandSocket) {
        const wrenchAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.playerBoneActor,
          leftHandSocket,
          wrenchGeometry,
          this.syntyCatalog.sharedApocalypseMaterial
        );
        if (wrenchAttachment) {
          this.playerRig.syntyRoot.add(wrenchAttachment.mesh);
          this.playerSocketAttachments.set('Socket_Hand_L', wrenchAttachment);
          this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(wrenchAttachment.mesh, 'hero_socket_hand_l');
          if (wrenchAttachment.mesh?.material) {
            this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(wrenchAttachment.mesh.material);
          }
        }
      }

      // 若 hero_linchuan.glb 已自带 50 骨蒙皮红披风 Socket_Cape，彻底退役旧 PlaneGeometry 红纸片披风
      const backSocket = this.syntyCatalog.hasBuiltInHeroCape
        ? null
        : this.playerSocketRegistry.getSocket('Socket_Back');
      if (backSocket) {
        const cloakGeometry = new THREE.PlaneGeometry(0.42, 0.70, 4, 8);
        const posAttr = cloakGeometry.attributes.position;
        for (let vi = 0; vi < posAttr.count; vi += 1) {
          const x = posAttr.getX(vi);
          const y = posAttr.getY(vi);
          const tDown = Math.max(0, Math.min(1, (0.35 - y) / 0.70));
          const xNorm = x / 0.21;
          // 领口贴肩收窄（0.70），下摆自然微放（1.06），双肩弧形包覆 + 柔和竖褶，无大幅后翘
          posAttr.setX(vi, x * (0.70 + tDown * 0.36));
          const shoulderWrapZ = 0.035 * (1 - tDown) - 0.038 * xNorm * xNorm * (1 - tDown * 0.5);
          const gentleDrapeZ = -0.015 - tDown * 0.055;
          const clothPleatZ = Math.sin(xNorm * Math.PI * 1.5) * 0.012 * tDown;
          posAttr.setZ(vi, shoulderWrapZ + gentleDrapeZ + clothPleatZ);
        }
        cloakGeometry.computeVertexNormals();
        const cloakAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.playerBoneActor,
          backSocket,
          cloakGeometry,
          this.sharedMaterials.crimsonCloak
        );
        cloakGeometry.dispose();
        if (cloakAttachment) {
          this.playerRig.syntyRoot.add(cloakAttachment.mesh);
          this.playerSocketAttachments.set('Socket_Back', cloakAttachment);
          this.heroCapeMeshes.push(cloakAttachment.mesh);
          this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(cloakAttachment.mesh, 'hero_socket_back');
          if (cloakAttachment.mesh?.material) {
            this.ftWorldPipelineBridge?.registerPlayerDitherMaterial(cloakAttachment.mesh.material, {
              isCape: true,
            });
          }
        }
      }
    }

    // 2. 重建已加载的敌人、搜刮箱与区块布景为 Synty 真实废土低模
    for (const [enemyId, visual] of Array.from(this.enemyVisuals.entries())) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (
        !enemy ||
        enemy.isQuadrupedHound ||
        enemy.isRadiationRoach ||
        enemy.isArmoredMechBot
      ) {
        continue;
      }
      this.scene.remove(visual.root);
      visual.socketAttachments?.forEach((attachment) => attachment.dispose());
      visual.boneActor?.dispose();
      visual.dispose?.();
      const upgraded = this.createEnemyVisualRig(enemy);
      this.scene.add(upgraded.root);
      this.enemyVisuals.set(enemyId, upgraded);
    }

    for (const [nodeId, visual] of Array.from(this.scavengeVisuals.entries())) {
      const node = this.simulation.activeScavengeNodes.get(nodeId);
      if (!node) continue;
      this.scene.remove(visual.group);
      const upgraded = this.createScavengeCrateVisual(node);
      this.scene.add(upgraded.group);
      this.scavengeVisuals.set(nodeId, upgraded);
    }

    for (const handle of this.simulation.getLoadedChunkHandles()) {
      const oldGroup = this.chunkGroups.get(handle.key);
      if (oldGroup) {
        this.scene.remove(oldGroup);
        this.chunkGroups.delete(handle.key);
      }
      const renderOrigin = this.simulation.worldStreaming.logicalToRenderPosition({
        x: handle.chunkX * this.simulation.worldStreaming.config.chunkSizeMeters,
        y: 0,
        z: handle.chunkZ * this.simulation.worldStreaming.config.chunkSizeMeters,
      });
      const upgradedGroup = this.buildChunkVisualGroup(
        { key: handle.key, chunkX: handle.chunkX, chunkZ: handle.chunkZ },
        renderOrigin,
        handle.theme
      );
      this.scene.add(upgradedGroup);
      this.chunkGroups.set(handle.key, upgradedGroup);
    }
    applySceneOutlinerCategories(this.scene);
  }

  createSharedMaterials() {
    // SP-43 + v0.4.0.1 精修 #3：为 0,0 钢骨村及村外地表挂载日晒干爽沙灰褐/焦岩碎砾 512×512 PBR 贴图（去暗红泥涡纹，整体提亮 +15%）
    this.groundTextureSet = createWastelandGroundTextureSet(THREE, this.targetAnisotropy);
    const soilLight = attachWorldSpaceGroundSplatShader(
      new THREE.MeshStandardMaterial({
        color: 0xe6e3dc,
        map: this.groundTextureSet.albedoMap || null,
        roughness: 0.93,
        metalness: 0.03,
      }),
      'light'
    );
    const soilDark = attachWorldSpaceGroundSplatShader(
      new THREE.MeshStandardMaterial({
        color: 0xd4d0c8,
        map: this.groundTextureSet.albedoMap || null,
        roughness: 0.94,
        metalness: 0.03,
      }),
      'dark'
    );
    return {
      soilLight,
      soilDark,
      asphalt: new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.88, metalness: 0.08 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0x9b9890, roughness: 0.86, metalness: 0.06 }),
      rustMetal: new THREE.MeshStandardMaterial({ color: 0x6b4735, roughness: 0.72, metalness: 0.45 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: 0x424a54, roughness: 0.62, metalness: 0.34 }),
      bunkerGrass: new THREE.MeshStandardMaterial({ color: 0x67754e, roughness: 0.9, metalness: 0.02 }),
      warmBeacon: new THREE.MeshStandardMaterial({
        color: 0xffd25a,
        emissive: 0xd99a26,
        emissiveIntensity: 0.95,
        roughness: 0.35,
      }),
      crimsonCloak: new THREE.MeshStandardMaterial({
        color: 0xb62822,
        roughness: 0.88,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
      survivorGear: new THREE.MeshStandardMaterial({ color: 0x4b5346, roughness: 0.76, metalness: 0.12 }),
      skinTone: new THREE.MeshStandardMaterial({ color: 0xd8b191, roughness: 0.72 }),
      mechExoFrame: new THREE.MeshStandardMaterial({
        color: 0x3f8f82,
        emissive: 0x164a42,
        emissiveIntensity: 0.55,
        roughness: 0.38,
        metalness: 0.72,
      }),
      crateBody: new THREE.MeshStandardMaterial({ color: 0x7f4428, roughness: 0.68, metalness: 0.25 }),
      hazardYellow: new THREE.MeshStandardMaterial({ color: 0xd9a12e, roughness: 0.6, metalness: 0.2 }),
    };
  }

  setupLighting() {
    // v0.4.3.0（决策 #87）：接入 FTEngine v0.6.3.0 DAYLIGHT_DEFAULT（默认白天 11:00）同步协调天空/太阳/半球/地面曝光亮度
    this.timeOfDayHour = DAYLIGHT_DEFAULT.hour;
    this.daylightPreset = DAYLIGHT_DEFAULT;
    this.hemisphereLight = new THREE.HemisphereLight(
      DAYLIGHT_DEFAULT.hemisphereSkyColor,
      DAYLIGHT_DEFAULT.hemisphereGroundColor,
      DAYLIGHT_DEFAULT.hemisphereIntensity
    );
    this.scene.add(this.hemisphereLight);

    const isLowResShadow = typeof window !== 'undefined' && (window.innerWidth || 1280) <= 1024;
    // 决策 #91：2048 清晰玩家跟随阴影升级（PC 2048 / Pad&Mobile 1024 + shadowBound=30m -> 2.93cm/texel，0 新增 DC）
    const shadowSize = isLowResShadow ? 1024 : 2048;
    this.sunLight = new THREE.DirectionalLight(
      DAYLIGHT_DEFAULT.sunColor,
      DAYLIGHT_DEFAULT.sunIntensity
    );
    const applied = applyDaylightDefaultToThree({
      THREE,
      scene: this.scene,
      sunLight: this.sunLight,
      hemisphereLight: this.hemisphereLight,
      renderer: this.renderer,
      preset: DAYLIGHT_DEFAULT,
    });
    this.sunOffsetVec = new THREE.Vector3(
      applied.sunPosition[0] * 2.2,
      applied.sunPosition[1] * 2.2,
      applied.sunPosition[2] * 2.2
    );
    this.sunLight.position.copy(this.sunOffsetVec);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = shadowSize;
    this.sunLight.shadow.mapSize.height = shadowSize;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 115;
    const shadowBound = 30;
    this.shadowBound = shadowBound;
    this.sunShadowMapSize = shadowSize;
    this.sunWorldUpScratch = new THREE.Vector3(0, 1, 0);
    this.sunForwardAxis = new THREE.Vector3();
    this.sunRightAxis = new THREE.Vector3();
    this.sunUpAxis = new THREE.Vector3();
    this.syncSunShadowAxesFromOffset();
    this.sunLight.shadow.camera.left = -shadowBound;
    this.sunLight.shadow.camera.right = shadowBound;
    this.sunLight.shadow.camera.top = shadowBound;
    this.sunLight.shadow.camera.bottom = -shadowBound;
    this.sunLight.shadow.bias = -0.00025;
    this.sunLight.shadow.normalBias = 0.018;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 主角胸前微暖探照辅助光（仅夜间/探照需要时柔和补光，不抢主光层次）
    this.playerFlashlight = new THREE.SpotLight(0xfff1dc, 0, 14, (44 * Math.PI) / 180, 0.65, 1.4);
    this.playerFlashlight.castShadow = false;
    this.scene.add(this.playerFlashlight);
    this.scene.add(this.playerFlashlight.target);
  }

  /**
   * 决策 #91：同步刷新太阳正交阴影三轴（sunForwardAxis / sunRightAxis / sunUpAxis），彻底根治切换昼夜时刻后的阴影纹素漂移/边缘闪烁。
   */
  syncSunShadowAxesFromOffset() {
    if (!this.sunOffsetVec || !this.sunForwardAxis || !this.sunRightAxis || !this.sunUpAxis) return;
    if (this.sunOffsetVec.lengthSq() < 1e-6) return;
    this.sunForwardAxis.copy(this.sunOffsetVec).normalize();
    const worldUp = this.sunWorldUpScratch || new THREE.Vector3(0, 1, 0);
    if (Math.abs(this.sunForwardAxis.y) > 0.995) {
      this.sunRightAxis.set(1, 0, 0);
    } else {
      this.sunRightAxis.crossVectors(worldUp, this.sunForwardAxis).normalize();
    }
    this.sunUpAxis.crossVectors(this.sunForwardAxis, this.sunRightAxis).normalize();
  }

  /**
   * 决策 #87：实时设置昼夜时刻（默认 11:00 DAYLIGHT_DEFAULT），同步天空亮度、太阳仰角、半球补光、雾效、曝光与阴影对齐三轴。
   */
  setTimeOfDayHour(hour = DAYLIGHT_DEFAULT.hour) {
    const h = ((Number(hour) % 24) + 24) % 24;
    this.timeOfDayHour = Number.isFinite(h) ? h : DAYLIGHT_DEFAULT.hour;
    const state = this.getDayNightLightingState();
    if (this.sunOffsetVec && Array.isArray(state.sunDir)) {
      this.sunOffsetVec.set(state.sunDir[0] * 58, state.sunDir[1] * 58, state.sunDir[2] * 58);
      this.syncSunShadowAxesFromOffset();
    }
    this.ambientIblController?.setTimeOfDay?.(this.timeOfDayHour);
    return state;
  }

  getDayNightLightingState() {
    const h = Number.isFinite(this.timeOfDayHour) ? this.timeOfDayHour : DAYLIGHT_DEFAULT.hour;
    // 默认 11:00 严格精确对齐 FTEngine v0.6.3.0 DAYLIGHT_DEFAULT，其余时段按太阳高度角平滑协同缩放天/地亮度
    if (Math.abs(h - DAYLIGHT_DEFAULT.hour) < 0.05) {
      const elevRad = (DAYLIGHT_DEFAULT.sunElevationDeg * Math.PI) / 180;
      const azimRad = (DAYLIGHT_DEFAULT.sunAzimuthDeg * Math.PI) / 180;
      return {
        presetId: DAYLIGHT_DEFAULT.presetId,
        hour: DAYLIGHT_DEFAULT.hour,
        sunElevationDeg: DAYLIGHT_DEFAULT.sunElevationDeg,
        sunDir: [
          Math.cos(azimRad) * Math.cos(elevRad),
          Math.sin(elevRad),
          Math.sin(azimRad) * Math.cos(elevRad),
        ],
        sunColor: DAYLIGHT_DEFAULT.sunColor,
        sunIntensity: DAYLIGHT_DEFAULT.sunIntensity,
        sunIndoorIntensity: 1.65,
        hemiSkyColor: DAYLIGHT_DEFAULT.hemisphereSkyColor,
        hemiGroundColor: DAYLIGHT_DEFAULT.hemisphereGroundColor,
        hemiIntensity: DAYLIGHT_DEFAULT.hemisphereIntensity,
        fogColor: DAYLIGHT_DEFAULT.fogFarColor,
        skyBrightnessScale: DAYLIGHT_DEFAULT.skyBrightnessScale,
        exposure: DAYLIGHT_DEFAULT.exposure,
      };
    }
    const dayPhase = Math.max(0, Math.sin(((h - 6) / 12) * Math.PI));
    const elevDeg = 8 + dayPhase * 56;
    const azimDeg = 75 + ((h - 6) / 12) * 165;
    const elevRad = (elevDeg * Math.PI) / 180;
    const azimRad = (azimDeg * Math.PI) / 180;
    const isNight = h < 6 || h >= 19.5;
    return {
      presetId: isNight ? 'night_sync' : dayPhase < 0.4 ? 'dusk_dawn_sync' : 'daylight_sync',
      hour: Number(h.toFixed(2)),
      sunElevationDeg: Number(elevDeg.toFixed(1)),
      sunDir: [
        Math.cos(azimRad) * Math.cos(elevRad),
        Math.max(0.14, Math.sin(elevRad)),
        Math.sin(azimRad) * Math.cos(elevRad),
      ],
      sunColor: isNight ? '#9db8dc' : dayPhase < 0.4 ? '#f2ba84' : DAYLIGHT_DEFAULT.sunColor,
      sunIntensity: isNight ? 0.65 : Number((0.95 + dayPhase * 1.25).toFixed(2)),
      sunIndoorIntensity: 1.65,
      hemiSkyColor: isNight ? '#3a4c66' : DAYLIGHT_DEFAULT.hemisphereSkyColor,
      hemiGroundColor: isNight ? '#282624' : DAYLIGHT_DEFAULT.hemisphereGroundColor,
      hemiIntensity: isNight ? 0.46 : Number((0.58 + dayPhase * 0.30).toFixed(2)),
      fogColor: isNight ? '#2d3744' : dayPhase < 0.4 ? '#9e8c7a' : DAYLIGHT_DEFAULT.fogFarColor,
      skyBrightnessScale: isNight ? 0.28 : Number((0.46 + dayPhase * 0.38).toFixed(2)),
      exposure: isNight ? 0.95 : Number((1.0 + dayPhase * 0.08).toFixed(2)),
    };
  }

  createPlayerLinChuanRig() {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const syntyRoot = new THREE.Group();
    bodyPivot.add(syntyRoot);

    const proceduralBodyGroup = new THREE.Group();
    bodyPivot.add(proceduralBodyGroup);

    // SP-49：将程序化回退主角静态躯干/背包/头/战术帽合并为单个顶点色 Mesh（4 DC -> 1 DC，双模式均减负）
    const staticHeroParts = [
      { pos: [0, 1.12, 0], scl: [0.56, 0.72, 0.32], col: 0x4b5346 },
      { pos: [0, 1.16, -0.18], scl: [0.34, 0.44, 0.14], col: 0x6b4735 },
      { pos: [0, 1.66, 0], scl: [0.32, 0.32, 0.32], col: 0xd8b191 },
      { pos: [0, 1.82, 0.04], scl: [0.36, 0.14, 0.4], col: 0x424a54 },
    ];
    const heroBoxRef = new THREE.BoxGeometry(1, 1, 1);
    const hPos = [];
    const hNorm = [];
    const hCol = [];
    const bp = heroBoxRef.attributes.position;
    const bn = heroBoxRef.attributes.normal;
    const bi = heroBoxRef.index;
    const bCount = bi ? bi.count : bp.count;
    const tmpC = new THREE.Color();
    for (const part of staticHeroParts) {
      tmpC.setHex(part.col);
      for (let vi = 0; vi < bCount; vi += 1) {
        const idx = bi ? bi.getX(vi) : vi;
        hPos.push(
          bp.getX(idx) * part.scl[0] + part.pos[0],
          bp.getY(idx) * part.scl[1] + part.pos[1],
          bp.getZ(idx) * part.scl[2] + part.pos[2]
        );
        hNorm.push(bn.getX(idx), bn.getY(idx), bn.getZ(idx));
        hCol.push(tmpC.r, tmpC.g, tmpC.b);
      }
    }
    heroBoxRef.dispose();
    const mergedHeroTorsoGeo = new THREE.BufferGeometry();
    mergedHeroTorsoGeo.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3));
    mergedHeroTorsoGeo.setAttribute('normal', new THREE.Float32BufferAttribute(hNorm, 3));
    mergedHeroTorsoGeo.setAttribute('color', new THREE.Float32BufferAttribute(hCol, 3));
    const mergedHeroTorsoMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.12,
    });
    const mergedHeroTorso = new THREE.Mesh(mergedHeroTorsoGeo, mergedHeroTorsoMat);
    mergedHeroTorso.name = 'ProceduralHeroTorsoHead_1DC';
    mergedHeroTorso.castShadow = true;
    proceduralBodyGroup.add(mergedHeroTorso);

    // SP-55：程序化回退身体部件与机甲外骨骼统一复用 sharedChunkGeometries.unitBox（直省 12 个常驻 BoxGeometry = -3.00MB VRAM，外观 100% 等价）
    const sharedUnitBox = this.sharedChunkGeometries.unitBox;
    const makeScaledUnitBox = (w, h, d, mat) => {
      const m = new THREE.Mesh(sharedUnitBox, mat);
      m.scale.set(w, h, d);
      return m;
    };

    // 《废土中的正义》林川标志性暗红披风（Synty 与程序化外观均保留）
    const cloak = makeScaledUnitBox(0.48, 0.84, 0.04, this.sharedMaterials.crimsonCloak);
    cloak.position.set(0, 0.96, -0.28);
    cloak.rotation.x = 0.08;
    cloak.castShadow = false;
    bodyPivot.add(cloak);

    // 双腿
    const leftLeg = makeScaledUnitBox(0.2, 0.76, 0.22, this.sharedMaterials.darkSteel);
    leftLeg.position.set(-0.15, 0.38, 0);
    leftLeg.castShadow = false;
    proceduralBodyGroup.add(leftLeg);

    const rightLeg = makeScaledUnitBox(0.2, 0.76, 0.22, this.sharedMaterials.darkSteel);
    rightLeg.position.set(0.15, 0.38, 0);
    rightLeg.castShadow = false;
    proceduralBodyGroup.add(rightLeg);

    // 右手与废土砍刀
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.38, 1.38, 0);
    const rightArm = makeScaledUnitBox(0.18, 0.62, 0.18, this.sharedMaterials.survivorGear);
    rightArm.position.y = -0.26;
    rightArmPivot.add(rightArm);

    const macheteBlade = makeScaledUnitBox(0.06, 0.12, 0.92, this.sharedMaterials.darkSteel);
    macheteBlade.position.set(0, -0.52, 0.42);
    macheteBlade.castShadow = false;
    rightArmPivot.add(macheteBlade);
    proceduralBodyGroup.add(rightArmPivot);

    // 左手与重型管钳
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.38, 1.38, 0);
    const leftArm = makeScaledUnitBox(0.18, 0.62, 0.18, this.sharedMaterials.survivorGear);
    leftArm.position.y = -0.26;
    leftArmPivot.add(leftArm);

    const pipeWrench = makeScaledUnitBox(0.08, 0.1, 0.68, this.sharedMaterials.rustMetal);
    pipeWrench.position.set(0, -0.5, 0.28);
    leftArmPivot.add(pipeWrench);
    proceduralBodyGroup.add(leftArmPivot);

    // 决策 #67 模块 E：机甲驾驶外骨骼容器（商业模式按需加载真实 SM_Veh_Mech_01_Recon.lod1.glb；无商资洁净回退亦呈现完整双足机甲轮廓，彻底告别三方块）
    const mechExosuitGroup = new THREE.Group();
    mechExosuitGroup.name = 'PlayerMechExosuitGroup';
    const mechPelvis = makeScaledUnitBox(0.95, 0.42, 0.72, this.sharedMaterials.darkSteel);
    mechPelvis.position.set(0, 1.38, 0);
    mechPelvis.castShadow = true;
    const mechTorso = makeScaledUnitBox(1.32, 1.08, 1.02, this.sharedMaterials.mechExoFrame);
    mechTorso.position.set(0, 2.18, 0.04);
    mechTorso.castShadow = true;
    const mechVisor = makeScaledUnitBox(0.74, 0.28, 0.24, this.sharedMaterials.warmBeacon);
    mechVisor.position.set(0, 2.48, 0.48);
    const mechLeftLeg = makeScaledUnitBox(0.36, 1.36, 0.44, this.sharedMaterials.darkSteel);
    mechLeftLeg.position.set(-0.36, 0.68, 0);
    mechLeftLeg.castShadow = true;
    const mechRightLeg = mechLeftLeg.clone();
    mechRightLeg.position.x = 0.36;
    const mechLeftArm = makeScaledUnitBox(0.34, 1.05, 0.46, this.sharedMaterials.rustMetal);
    mechLeftArm.position.set(-0.88, 2.02, 0.16);
    mechLeftArm.castShadow = true;
    const mechRightArm = mechLeftArm.clone();
    mechRightArm.position.x = 0.88;
    mechExosuitGroup.add(mechPelvis, mechTorso, mechVisor, mechLeftLeg, mechRightLeg, mechLeftArm, mechRightArm);
    mechExosuitGroup.visible = false;
    bodyPivot.add(mechExosuitGroup);

    // v0.2.5.0：为主角程序化回退身体与披风分配独立克隆材质并挂载 IGN 屏门 Dither（绝不影响共享材质的 NPC/建筑）
    const playerClonedMaterials = new Map();
    const attachPlayerDitherClone = (mesh) => {
      if (!mesh || !mesh.material) return;
      const baseMat = mesh.material;
      let cloned = playerClonedMaterials.get(baseMat);
      if (!cloned) {
        cloned = baseMat.clone();
        playerClonedMaterials.set(baseMat, cloned);
      }
      mesh.material = cloned;
    };
    proceduralBodyGroup.traverse((child) => {
      if (child.isMesh) attachPlayerDitherClone(child);
    });
    attachPlayerDitherClone(cloak);

    return {
      root,
      bodyPivot,
      syntyRoot,
      proceduralBodyGroup,
      cloak,
      leftLeg,
      rightLeg,
      leftArmPivot,
      rightArmPivot,
      macheteBlade,
      pipeWrench,
      mechExosuitGroup,
    };
  }

  createEnemyVisualRig(enemy) {
    const root = new THREE.Group();
    const bodyMaterial = new THREE.MeshStandardMaterial({
      // SP-26：提升 --no-commercial 程序化四足猎犬基色明度并降低无环境贴图金属压黑，确保 B05 室内轮廓清晰可读
      color: enemy.isBoss ? 0x262b33 : enemy.isQuadrupedHound ? 0x7c8691 : 0x2b3038,
      roughness: enemy.isQuadrupedHound ? 0.56 : 0.48,
      metalness: enemy.isQuadrupedHound ? 0.24 : 0.65,
    });
    const visorMaterial = new THREE.MeshStandardMaterial({
      color: 0x29a8ff,
      emissive: 0x1680d8,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });

    const animatedParts = [];
    const socketAttachments = [];
    let boneActor = null;
    let enemyVisorMaterial = visorMaterial;
    // v0.2.2.0：接入 FTEngine WastelandMechWeathering 独立受击闪白与四参废土做旧（复用共享贴图、独立 Uniform 绝不串闪其他单位）
    const weatheringController = createIsolatedUnitWeatheringMaterial(bodyMaterial, {
      threeNamespace: THREE,
      desatStrength: 0.35,
      grimeHeight: enemy.isBoss ? 1.1 : 0.65,
      rimIntensity: 0.24,
    });
    const weatheredBodyMaterial = weatheringController.material;
    // 若加载了 Forma 共享顶点色烘焙网格，则为单只怪派生独立做旧闪白材质壳（0 额外贴图、共享 programCacheKey）
    let formaWeatheringController = null;
    const attachFormaWithWeathering = (formaScene) => {
      if (!formaScene) return;
      formaWeatheringController = createIsolatedUnitWeatheringMaterial(
        this.sharedVillageAssets.sharedFormaBakedMaterial,
        {
          threeNamespace: THREE,
          desatStrength: 0.28,
          grimeHeight: enemy.isBoss ? 1.1 : 0.55,
          rimIntensity: 0.22,
        }
      );
      formaScene.traverse((child) => {
        if (child.isMesh) {
          child.material = formaWeatheringController.material;
        }
      });
      root.add(formaScene);
    };

    if (enemy.isBoss) {
      // 白河断桥正典 Boss（ID=2001）：严格采用四足蜘蛛轻机枪猎头（禁止双足人形替代）
      const formaBoss = this.sharedVillageAssets?.cloneFormaScene('formaLmgHunter');
      const sharedUnitBox = this.sharedChunkGeometries.unitBox;
      const makeEnemyUnitBox = (w, h, d, mat) => {
        const m = new THREE.Mesh(sharedUnitBox, mat);
        m.scale.set(w, h, d);
        return m;
      };
      if (formaBoss) {
        formaBoss.scale.setScalar(1.15);
        attachFormaWithWeathering(formaBoss);
      } else {
        const abdomen = makeEnemyUnitBox(1.45, 0.72, 1.55, weatheredBodyMaterial);
        abdomen.position.y = 1.45;
        abdomen.castShadow = true;
        root.add(abdomen);
        const triEye = makeEnemyUnitBox(0.56, 0.24, 0.16, visorMaterial);
        triEye.position.set(0, 1.65, 0.82);
        root.add(triEye);
        const cape = makeEnemyUnitBox(1.1, 0.9, 0.08, this.sharedMaterials.crimsonCloak);
        cape.position.set(0, 1.25, -0.82);
        root.add(cape);
        for (const [lx, lz] of [
          [-0.95, 0.75],
          [0.95, 0.75],
          [-0.95, -0.75],
          [0.95, -0.75],
        ]) {
          const leg = makeEnemyUnitBox(0.22, 1.45, 0.22, bodyMaterial);
          leg.position.set(lx, 0.72, lz);
          root.add(leg);
          animatedParts.push(leg);
        }
      }
    } else if (enemy.isRadiationRoach) {
      // 辐射蟑螂（ID=1003）：优先挂载 Forma 水密 rad_cockroach.glb，缺失时程序化低模回退（复用 sharedChunkGeometries.unitBox 零几何体泄漏）
      const formaRoach = this.sharedVillageAssets?.cloneFormaScene('formaRadCockroach');
      const sharedUnitBox = this.sharedChunkGeometries.unitBox;
      const makeEnemyUnitBox = (w, h, d, mat) => {
        const m = new THREE.Mesh(sharedUnitBox, mat);
        m.scale.set(w, h, d);
        return m;
      };
      if (formaRoach) {
        attachFormaWithWeathering(formaRoach);
      } else {
        bodyMaterial.color.setHex(0x4a4332);
        const carapace = makeEnemyUnitBox(0.46, 0.24, 0.74, bodyMaterial);
        carapace.position.y = 0.22;
        root.add(carapace);

        const eyes = makeEnemyUnitBox(0.24, 0.08, 0.08, visorMaterial);
        eyes.position.set(0, 0.24, 0.42);
        root.add(eyes);

        for (const lz of [-0.22, 0.22]) {
          const leftLeg = makeEnemyUnitBox(0.26, 0.08, 0.08, bodyMaterial);
          leftLeg.position.set(-0.32, 0.12, lz);
          const rightLeg = makeEnemyUnitBox(0.26, 0.08, 0.08, bodyMaterial);
          rightLeg.position.set(0.32, 0.12, lz);
          root.add(leftLeg, rightLeg);
          animatedParts.push(leftLeg, rightLeg);
        }
      }
    } else if (enemy.isArmoredMechBot) {
      // MK-4 轮式防御机器人（ID=1004）：优先挂载 Forma 水密 mk4_wheeled_defender.glb（根除方块箱子怪），缺失时程序化低模回退
      const formaMk4 = this.sharedVillageAssets?.cloneFormaScene('formaMk4Defender');
      const sharedUnitBox = this.sharedChunkGeometries.unitBox;
      const sharedUnitCyl = this.sharedChunkGeometries.unitCylinder;
      const makeEnemyUnitBox = (w, h, d, mat) => {
        const m = new THREE.Mesh(sharedUnitBox, mat);
        m.scale.set(w, h, d);
        return m;
      };
      if (formaMk4) {
        attachFormaWithWeathering(formaMk4);
      } else {
        bodyMaterial.color.setHex(0x363d45);
        const hull = makeEnemyUnitBox(0.95, 0.86, 1.05, bodyMaterial);
        hull.position.y = 0.72;
        hull.castShadow = true;
        root.add(hull);

        const frontShield = makeEnemyUnitBox(1.1, 0.78, 0.16, this.sharedMaterials.darkSteel);
        frontShield.position.set(0, 0.72, 0.58);
        frontShield.castShadow = true;
        root.add(frontShield);

        const rearWeakCore = new THREE.Mesh(sharedUnitCyl, this.sharedMaterials.mechExoFrame);
        rearWeakCore.scale.set(0.44, 0.18, 0.44);
        rearWeakCore.rotation.x = Math.PI * 0.5;
        rearWeakCore.position.set(0, 0.78, -0.58);
        root.add(rearWeakCore);

        const turretVisor = makeEnemyUnitBox(0.56, 0.16, 0.16, visorMaterial);
        turretVisor.position.set(0, 1.24, 0.26);
        root.add(turretVisor);

        const leftWheel = new THREE.Mesh(sharedUnitCyl, this.sharedMaterials.darkSteel);
        leftWheel.scale.set(0.68, 0.22, 0.68);
        leftWheel.rotation.z = Math.PI * 0.5;
        leftWheel.position.set(-0.58, 0.34, 0);
        const rightWheel = leftWheel.clone();
        rightWheel.position.set(0.58, 0.34, 0);
        root.add(leftWheel, rightWheel);
        animatedParts.push(leftWheel, rightWheel);
      }
    } else if (enemy.isQuadrupedHound) {
      // 残损探测犬 / 钢牙猎犬（ID=1002）：优先挂载 Forma 水密 rusted_scout_drone.glb，缺失时渲染多段倾斜四足机械犬轮廓（绝非方块箱子）
      const formaDrone = this.sharedVillageAssets?.cloneFormaScene('formaRustedScoutDrone');
      const sharedUnitBox = this.sharedChunkGeometries.unitBox;
      const makeEnemyUnitBox = (w, h, d, mat) => {
        const m = new THREE.Mesh(sharedUnitBox, mat);
        m.scale.set(w, h, d);
        return m;
      };
      if (formaDrone) {
        attachFormaWithWeathering(formaDrone);
      } else {
        bodyMaterial.color.setHex(0x4f4940);
        const torso = makeEnemyUnitBox(0.5, 0.34, 1.14, bodyMaterial);
        torso.position.set(0, 0.68, 0);
        torso.rotation.x = 0.08;
        torso.castShadow = true;
        root.add(torso);

        const neck = makeEnemyUnitBox(0.28, 0.24, 0.36, this.sharedMaterials.darkSteel);
        neck.position.set(0, 0.78, 0.6);
        neck.rotation.x = -0.25;
        root.add(neck);

        const head = makeEnemyUnitBox(0.32, 0.22, 0.44, bodyMaterial);
        head.position.set(0, 0.84, 0.86);
        head.rotation.x = 0.16;
        root.add(head);

        const jaw = makeEnemyUnitBox(0.22, 0.1, 0.32, this.sharedMaterials.darkSteel);
        jaw.position.set(0, 0.72, 0.94);
        jaw.rotation.x = 0.22;
        root.add(jaw);

        const visor = makeEnemyUnitBox(0.28, 0.08, 0.1, visorMaterial);
        visor.position.set(0, 0.87, 1.08);
        root.add(visor);

        const tailAntenna = makeEnemyUnitBox(0.05, 0.42, 0.05, this.sharedMaterials.rustMetal);
        tailAntenna.position.set(0, 0.94, -0.56);
        tailAntenna.rotation.x = -0.45;
        root.add(tailAntenna);

        const legOffsets = [
          [-0.28, 0.36, 0.44, 0.16],
          [0.28, 0.36, 0.44, 0.16],
          [-0.28, 0.36, -0.44, -0.18],
          [0.28, 0.36, -0.44, -0.18],
        ];
        for (const [lx, ly, lz, tilt] of legOffsets) {
          const legPivot = new THREE.Group();
          legPivot.position.set(lx, ly + 0.24, lz);
          const upper = makeEnemyUnitBox(0.11, 0.36, 0.14, this.sharedMaterials.darkSteel);
          upper.position.set(0, -0.16, 0);
          upper.rotation.x = tilt;
          const lower = makeEnemyUnitBox(0.08, 0.34, 0.1, bodyMaterial);
          lower.position.set(0, -0.44, tilt * 0.22);
          lower.rotation.x = -tilt * 1.1;
          legPivot.add(upper, lower);
          root.add(legPivot);
          animatedParts.push(legPivot);
        }
      }
    } else if (
      this.syntyCatalog.hasSyntyAssets &&
      this.syntyCatalog.boneTextureAtlas &&
      this.syntyCatalog.boneDataTexture &&
      (enemy.isBoss
        ? this.syntyCatalog.enemyBossSkinnedGeometry
        : this.syntyCatalog.enemyHunterSkinnedGeometry)
    ) {
      // 优先使用本地 Synty 骨骼模型 + 共享 GPU BoneTexture（零额外贴图内存）
      const targetGeometry = enemy.isBoss
        ? this.syntyCatalog.enemyBossSkinnedGeometry
        : this.syntyCatalog.enemyHunterSkinnedGeometry;
      const targetSocketOffsets = enemy.isBoss
        ? this.syntyCatalog.enemyBossBoneSocketOffsetMatrices
        : this.syntyCatalog.enemyHunterBoneSocketOffsetMatrices;
      const scale = enemy.isBoss ? 1.62 : 1.04;
      root.scale.setScalar(scale);

      const availableClipNames = new Set(this.syntyCatalog.boneTextureAtlas.clips.map((clip) => clip.name));
      const desiredEnemyClips = ['Idle', 'Walk', 'Run', 'AttackLight', 'AttackHeavy', 'HitReact', 'Death'];
      const initialLayers = desiredEnemyClips
        .filter((clipName) => availableClipNames.has(clipName))
        .map((clipName) => ({
          layerId: clipName,
          clipName,
          weight: clipName === 'Idle' ? 1 : 0,
        }));

      boneActor = createMultiClipBoneTextureActor(
        THREE,
        targetGeometry,
        this.syntyCatalog.sharedApocalypseMaterial,
        this.syntyCatalog.boneTextureAtlas,
        initialLayers,
        {
          boneDataTexture: this.syntyCatalog.boneDataTexture,
          boneSocketOffsetMatrices: targetSocketOffsets,
          maxActiveClips: 6,
          enableHitFlash: true,
        }
      );
      root.add(boneActor.mesh);

      const enemySocketRegistry = createCharacterSocketRegistry(
        this.syntyCatalog.boneTextureAtlas,
        DEFAULT_CHARACTER_SOCKET_SPECS
      );

      // 敌人右手武器与头部目镜全部接入 GPU 直驱挂点，挥砍、受击与倒地时零延迟跟随
      const enemyWeaponKey = enemy.isBoss ? 'weaponWrench' : 'weaponMachete';
      const enemyWeaponGeometry = this.syntyCatalog.staticGeometries.get(enemyWeaponKey);
      const rightHandSocket = enemySocketRegistry.getSocket('Socket_Hand_R');
      if (enemyWeaponGeometry && rightHandSocket) {
        const weaponAttachment = attachMeshToActorGpuSocket(
          THREE,
          boneActor,
          {
            ...rightHandSocket,
            transform: {
              ...rightHandSocket.transform,
              scale: enemy.isBoss ? [1.25, 1.25, 1.25] : [1, 1, 1],
            },
          },
          enemyWeaponGeometry,
          this.syntyCatalog.sharedApocalypseMaterial
        );
        if (weaponAttachment) {
          root.add(weaponAttachment.mesh);
          socketAttachments.push(weaponAttachment);
        }
      }

      const headSocket = enemySocketRegistry.getSocket('Socket_Head');
      if (headSocket) {
        const visorGeometry = new THREE.BoxGeometry(0.22, 0.06, 0.09);
        const visorAttachment = attachMeshToActorGpuSocket(
          THREE,
          boneActor,
          headSocket,
          visorGeometry,
          visorMaterial,
          { castShadow: false, receiveShadow: false }
        );
        visorGeometry.dispose();
        if (visorAttachment) {
          root.add(visorAttachment.mesh);
          socketAttachments.push(visorAttachment);
          // 挂点克隆了材质实例，回绑 enemyVisorMaterial 以保持前摇警示红/受击闪白变色生效
          enemyVisorMaterial = visorAttachment.mesh.material;
        }
      }
    } else {
      // 人形天启抹杀者（1001）与白河断桥重型巡逻机 Boss（2001）：复用 sharedChunkGeometries.unitBox 零几何体泄漏
      const scale = enemy.isBoss ? 1.65 : 1.05;
      root.scale.setScalar(scale);
      const sharedUnitBox = this.sharedChunkGeometries.unitBox;
      const makeEnemyUnitBox = (w, h, d, mat) => {
        const m = new THREE.Mesh(sharedUnitBox, mat);
        m.scale.set(w, h, d);
        return m;
      };

      const torso = makeEnemyUnitBox(0.68, 0.84, 0.42, bodyMaterial);
      torso.position.y = 1.22;
      torso.castShadow = true;
      root.add(torso);

      const head = makeEnemyUnitBox(0.38, 0.36, 0.38, bodyMaterial);
      head.position.y = 1.84;
      root.add(head);

      const visor = makeEnemyUnitBox(0.36, 0.12, 0.1, visorMaterial);
      visor.position.set(0, 1.86, 0.18);
      root.add(visor);

      const rightBladeArm = makeEnemyUnitBox(0.2, 0.72, 0.2, bodyMaterial);
      rightBladeArm.position.set(0.48, 1.18, 0.12);
      const blade = makeEnemyUnitBox(0.08, 0.14, 1.05, visorMaterial);
      blade.position.set(0, -0.32, 0.52);
      rightBladeArm.add(blade);
      root.add(rightBladeArm);
      animatedParts.push(rightBladeArm);

      const leftArm = makeEnemyUnitBox(0.2, 0.72, 0.2, bodyMaterial);
      leftArm.position.set(-0.48, 1.18, 0);
      root.add(leftArm);

      const leftLeg = makeEnemyUnitBox(0.24, 0.82, 0.24, bodyMaterial);
      leftLeg.position.set(-0.18, 0.41, 0);
      const rightLeg = leftLeg.clone();
      rightLeg.position.x = 0.18;
      root.add(leftLeg, rightLeg);
      animatedParts.push(leftLeg, rightLeg);

      if (enemy.isBoss) {
        const leftPod = makeEnemyUnitBox(0.42, 0.42, 0.56, this.sharedMaterials.rustMetal);
        leftPod.position.set(-0.62, 1.72, -0.04);
        const rightPod = leftPod.clone();
        rightPod.position.x = 0.62;
        root.add(leftPod, rightPod);
      }
    }

    root.position.set(enemy.position.x, 0, enemy.position.z);
    root.rotation.y = enemy.facingYawRadians;

    return {
      root,
      bodyMaterial: weatheredBodyMaterial,
      visorMaterial: enemyVisorMaterial,
      weatheringController,
      formaWeatheringController,
      animatedParts,
      boneActor,
      socketAttachments,
      previousEnemyState: null,
      baseBodyColor: bodyMaterial.color.clone(),
      dispose() {
        weatheringController.dispose();
        formaWeatheringController?.dispose();
        bodyMaterial.dispose();
        visorMaterial.dispose();
      },
    };
  }

  createScavengeCrateVisual(node) {
    const group = new THREE.Group();
    const syntyKey = node.lootTableId === 3003 ? 'propToolbox' : 'propAmmoCrate';
    const syntyMesh = this.syntyCatalog.createStaticPropMesh(syntyKey, {
      scale: node.lootTableId === 3003 ? 1.85 : 2.6,
    });

    if (syntyMesh) {
      group.add(syntyMesh);
    } else {
      const crateBox = new THREE.Mesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.crateBody
      );
      crateBox.scale.set(1.1, 0.66, 0.76);
      crateBox.position.y = 0.33;
      crateBox.castShadow = true;
      crateBox.receiveShadow = true;
      group.add(crateBox);

      const lidTrim = new THREE.Mesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.hazardYellow
      );
      lidTrim.scale.set(1.16, 0.12, 0.82);
      lidTrim.position.y = 0.68;
      group.add(lidTrim);
    }

    const beacon = new THREE.Mesh(
      this.sharedChunkGeometries.crateBeaconOcta,
      this.sharedMaterials.warmBeacon
    );
    beacon.position.y = 1.48;
    beacon.visible = !node.isLooted;
    group.add(beacon);

    group.position.set(node.position.x, 0, node.position.z);
    return { group, beacon };
  }

  createLockOnReticleMesh() {
    const ringGeometry = new THREE.RingGeometry(0.65, 0.86, 24);
    ringGeometry.rotateX(-Math.PI / 2);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffc845,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    return new THREE.Mesh(ringGeometry, ringMaterial);
  }

  createInstancedSparkPool() {
    // PM_Ops 裁决 #3：全局禁用硬件 AdditiveBlending，受击火花改用 NormalBlending 高饱和金橙/冷钢粒子
    const geometry = new THREE.CylinderGeometry(0.015, 0.004, 1.0, 4);
    geometry.rotateX(Math.PI * 0.5);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, SPARK_POOL_CAPACITY);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const particles = [];
    const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let index = 0; index < SPARK_POOL_CAPACITY; index += 1) {
      mesh.setMatrixAt(index, hiddenMatrix);
      mesh.setColorAt(index, new THREE.Color(0xffb838));
      particles.push({
        alive: false,
        ageSeconds: 0,
        lifetimeSeconds: 0.35,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        scale: 1,
      });
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    return { mesh, particles, cursor: 0 };
  }

  /**
   * SP-08：全池化斜角渐变刀光丝带（预分配 6 槽，零运行期 Geometry/Material 分配，+0/+0 显存增量）。
   */
  createSlashArcPool() {
    const segs = 24;
    const innerR = 0.95;
    const outerR = 2.35;
    const startAngle = -Math.PI * 0.48;
    const sweepAngle = Math.PI * 0.96;
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const uvs = new Float32Array((segs + 1) * 2 * 2);
    const indices = [];

    for (let i = 0; i <= segs; i += 1) {
      const u = i / segs;
      const theta = startAngle + u * sweepAngle;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      // 略微拱起的弧面使轻/重斩在第三人称视角下层次更锐利
      const archY = Math.sin(u * Math.PI) * 0.14;
      const vi = i * 2;
      positions[vi * 3] = cosT * innerR;
      positions[vi * 3 + 1] = archY * 0.4;
      positions[vi * 3 + 2] = sinT * innerR;
      uvs[vi * 2] = u;
      uvs[vi * 2 + 1] = 0;

      positions[(vi + 1) * 3] = cosT * outerR;
      positions[(vi + 1) * 3 + 1] = archY;
      positions[(vi + 1) * 3 + 2] = sinT * outerR;
      uvs[(vi + 1) * 2] = u;
      uvs[(vi + 1) * 2 + 1] = 1;

      if (i < segs) {
        const a = vi;
        const b = vi + 1;
        const c = vi + 2;
        const d = vi + 3;
        indices.push(a, b, c, b, d, c);
      }
    }

    const sharedGeometry = new THREE.BufferGeometry();
    sharedGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sharedGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    sharedGeometry.setIndex(indices);

    const slots = [];
    for (let i = 0; i < SLASH_ARC_POOL_CAPACITY; i += 1) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xffe08a) },
          uCoreColor: { value: new THREE.Color(0xfffaf0) },
          uProgress: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform vec3 uCoreColor;
          uniform float uProgress;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float headEdge = smoothstep(0.0, 0.22, vUv.x) * pow(max(0.0, 1.0 - vUv.x), 1.45);
            float radialBlade = smoothstep(0.08, 0.88, vUv.y) * (1.0 - smoothstep(0.92, 1.0, vUv.y));
            float sweepMask = smoothstep(uProgress * 0.55 - 0.15, uProgress * 0.55 + 0.35, vUv.x);
            float alpha = headEdge * radialBlade * (0.45 + 0.55 * sweepMask) * uOpacity;
            if (alpha < 0.01) discard;
            vec3 col = mix(uColor, uCoreColor, smoothstep(0.65, 0.94, vUv.y));
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sharedGeometry, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      slots.push({
        mesh,
        material: mat,
        alive: false,
        ageSeconds: 0,
        lifetimeSeconds: 0.22,
        baseScale: 1,
      });
    }
    return { sharedGeometry, slots, cursor: 0 };
  }

  /**
   * SP-08：全池化柔边径向冲击波光环（预分配 6 槽，尖锐外缘 + 柔化羽化内尾，彻底淘汰平涂橙色圆环，零运行期显存分配）。
   */
  createShockwaveRingPool() {
    const sharedGeometry = new THREE.PlaneGeometry(2, 2);
    sharedGeometry.rotateX(-Math.PI / 2);

    const slots = [];
    for (let i = 0; i < SHOCKWAVE_RING_POOL_CAPACITY; i += 1) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xff9b38) },
          uProgress: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uProgress;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float r = length(vUv * 2.0 - 1.0);
            if (r > 1.0) discard;
            float outerRim = smoothstep(0.62, 0.90, r) * (1.0 - smoothstep(0.90, 1.0, r));
            float innerGlow = smoothstep(0.32, 0.88, r) * (1.0 - smoothstep(0.88, 0.98, r)) * 0.32;
            float intensity = outerRim + innerGlow;
            float alpha = intensity * uOpacity;
            if (alpha < 0.01) discard;
            vec3 hotRim = mix(uColor, vec3(1.0, 0.96, 0.86), outerRim * 0.55);
            gl_FragColor = vec4(hotRim, alpha);
          }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sharedGeometry, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      slots.push({
        mesh,
        material: mat,
        alive: false,
        ageSeconds: 0,
        lifetimeSeconds: 0.42,
        maxRadius: 4.2,
      });
    }
    return { sharedGeometry, slots, cursor: 0 };
  }

  spawnSparkBurst(worldPosition, primaryHex, secondaryHex, count = 20, speed = 6.2) {
    const primaryColor = new THREE.Color(primaryHex);
    const secondaryColor = new THREE.Color(secondaryHex);
    const pool = this.sparkPool;

    for (let index = 0; index < count; index += 1) {
      const slot = pool.particles[pool.cursor];
      const slotIndex = pool.cursor;
      pool.cursor = (pool.cursor + 1) % SPARK_POOL_CAPACITY;

      const azimuth = Math.random() * Math.PI * 2;
      const elevation = (Math.random() * 0.85 + 0.15) * Math.PI * 0.45;
      const burstSpeed = speed * (0.45 + Math.random() * 0.75);

      slot.alive = true;
      slot.ageSeconds = 0;
      slot.lifetimeSeconds = 0.24 + Math.random() * 0.26;
      slot.scale = 0.75 + Math.random() * 0.85;
      slot.position.set(worldPosition.x, worldPosition.y ?? 1.1, worldPosition.z);
      slot.velocity.set(
        Math.cos(azimuth) * Math.cos(elevation) * burstSpeed,
        Math.sin(elevation) * burstSpeed + 1.8,
        Math.sin(azimuth) * Math.cos(elevation) * burstSpeed
      );

      const chosenColor = index % 2 === 0 ? primaryColor : secondaryColor;
      pool.mesh.setColorAt(slotIndex, chosenColor);
    }

    if (pool.mesh.instanceColor) {
      pool.mesh.instanceColor.needsUpdate = true;
    }
    this.totalVfxBursts += 1;
  }

  spawnSlashArcEffect(position, yawRadians, isHeavyAttack, comboStep = 1) {
    const pool = this.slashArcPool;
    const slot = pool.slots[pool.cursor];
    pool.cursor = (pool.cursor + 1) % SLASH_ARC_POOL_CAPACITY;

    slot.alive = true;
    slot.ageSeconds = 0;
    slot.lifetimeSeconds = isHeavyAttack ? 0.26 : 0.20;
    slot.baseScale = isHeavyAttack ? 1.32 : 1.02;

    slot.mesh.position.set(position.x, (position.y || 0) + 1.16, position.z);
    // 按轻击连段/重斩差异化倾斜刀光倾角，增强三维斩击立体感
    const tiltRad = isHeavyAttack ? 0.46 : comboStep === 2 ? -0.32 : 0.28;
    slot.mesh.rotation.set(tiltRad, yawRadians - Math.PI * 0.5, 0, 'YXZ');
    slot.mesh.scale.setScalar(slot.baseScale);
    slot.material.uniforms.uColor.value.setHex(isHeavyAttack ? 0xff6a24 : 0xffe08a);
    slot.material.uniforms.uProgress.value = 0;
    slot.material.uniforms.uOpacity.value = isHeavyAttack ? 0.92 : 0.82;
    slot.mesh.visible = true;
  }

  spawnGroundShockwaveRing(worldPosition, colorHex, maxRadius = 4.2) {
    const pool = this.shockwaveRingPool;
    const slot = pool.slots[pool.cursor];
    pool.cursor = (pool.cursor + 1) % SHOCKWAVE_RING_POOL_CAPACITY;

    slot.alive = true;
    slot.ageSeconds = 0;
    slot.lifetimeSeconds = 0.42;
    slot.maxRadius = maxRadius;

    slot.mesh.position.set(worldPosition.x, (worldPosition.y || 0) + 0.08, worldPosition.z);
    slot.mesh.scale.setScalar(0.55);
    slot.material.uniforms.uColor.value.setHex(colorHex);
    slot.material.uniforms.uProgress.value = 0;
    slot.material.uniforms.uOpacity.value = 0.86;
    slot.mesh.visible = true;
  }

  addCameraShakeTrauma(amount) {
    this.shakeTrauma = Math.min(1, this.shakeTrauma + Math.max(0, amount));
    this.soulsCameraRig?.addTraumaShake(amount);
    this.totalShakeTriggers += 1;
  }

  collectLockOnCandidates() {
    const candidates = [];
    for (const [eid, enemy] of this.simulation.activeEnemies.entries()) {
      if (!enemy || enemy.state === ENEMY_COMBAT_STATES.DEAD || !enemy.position) continue;
      const isBoss = Boolean(enemy.isBoss);
      candidates.push({
        id: eid,
        position: enemy.position,
        boundsHeightMeters: isBoss ? 3.2 : enemy.isQuadrupedHound ? 1.1 : 1.85,
        isBoss,
        alive: true,
      });
    }
    const bSnap = this.simulation.getBasementBossSnapshot?.();
    if (bSnap?.boss && bSnap.boss.health > 0 && bSnap.boss.position) {
      candidates.push({
        id: bSnap.boss.id || 'boss_giant_mutant_rat',
        position: bSnap.boss.position,
        lockPoint: bSnap.boss.activeLockPoint?.worldPosition || null,
        boundsHeightMeters: 3.2,
        isBoss: true,
        alive: true,
      });
    }
    if (Array.isArray(bSnap?.ambushRats)) {
      for (const rat of bSnap.ambushRats) {
        if (!rat || rat.health <= 0 || !rat.position) continue;
        candidates.push({
          id: rat.id,
          position: rat.position,
          boundsHeightMeters: 1.15,
          isBoss: false,
          alive: true,
        });
      }
    }
    return candidates;
  }

  adjustCameraOrbit(deltaYawRadians, deltaPitchRadians) {
    const optics = this.simulation.getOpticsSnapshot();
    const scale = optics?.isActive ? optics.lookSensitivityScale : 1;
    const scaledYaw = deltaYawRadians * scale;
    const scaledPitch = deltaPitchRadians * scale;
    // v0.4.1.0（根治 #5）：艾尔登法环锁怪态支持轻推水平切靶（feedLockOnNudgeSwitch）与微调窥视，不破坏锁怪软追踪
    if (!optics?.isActive && this.soulsCameraRig?.getDiagnostics?.()?.lockOnActive) {
      if (Math.abs(scaledYaw) >= 0.085) {
        const candidates = this.collectLockOnCandidates();
        const switched = this.soulsCameraRig.feedLockOnNudgeSwitch(-scaledYaw * 8.0, candidates);
        if (switched?.id && this.simulation?.player) {
          this.simulation.player.lockedEnemySpawnId = switched.id;
        }
      }
      this.soulsCameraRig.rotateByDelta(-scaledYaw * 0.35, scaledPitch * 0.35);
      return;
    }
    this.cameraOrbitYawRadians -= scaledYaw;
    const desiredDist = this.soulsCameraRig?.getDesiredDistance?.() ?? this.cameraDistanceMeters;
    const maxPitchCap = optics?.isActive
      ? 1.18
      : computeCloseZoomMaxPitchRadians(desiredDist, CAMERA_COMFORT_DEFAULTS.baseMaxPitchRadians);
    this.cameraOrbitPitchRadians = Math.max(
      CAMERA_COMFORT_DEFAULTS.baseMinPitchRadians,
      Math.min(maxPitchCap, this.cameraOrbitPitchRadians + scaledPitch)
    );
    this.soulsCameraRig?.rotateByDelta(-scaledYaw, scaledPitch);
  }

  zoomCameraByDelta(deltaMeters) {
    if (!this.soulsCameraRig) {
      return this.cameraDistanceMeters;
    }
    this.soulsCameraRig.zoomByDelta(deltaMeters);
    const nextDist = this.soulsCameraRig.getDesiredDistance();
    this.cameraDistanceMeters = nextDist;
    return nextDist;
  }

  getCameraSnapshot() {
    return this.followCamera?.getSnapshot() || null;
  }

  getCameraPoseSnapshot() {
    return this.soulsCameraRig?.getPoseSnapshot() || null;
  }

  getCameraOrbitYawRadians() {
    return this.cameraOrbitYawRadians;
  }

  getCameraForwardDirection() {
    const cosPitch = Math.cos(this.cameraOrbitPitchRadians);
    return {
      x: Math.sin(this.cameraOrbitYawRadians) * cosPitch,
      y: -Math.sin(this.cameraOrbitPitchRadians),
      z: Math.cos(this.cameraOrbitYawRadians) * cosPitch,
    };
  }

  buildChunkVisualGroup(chunkInfo, renderOrigin, theme) {
    const group = new THREE.Group();
    group.position.set(renderOrigin.x, 0, renderOrigin.z);

    const chunkSize = this.simulation.worldStreaming.config.chunkSizeMeters;
    const isEvenChecker = Math.abs(chunkInfo.chunkX + chunkInfo.chunkZ) % 2 === 0;

    // v0.5.0.0（决策 #88）：区块 (0,0) 钢骨村采用 240×200m 四端同源连续起伏 4-Splat 马蹄山坳立体地形（1 DC），其余区块沿用共享 100×100m 平面
    if (theme === 'shelter03') {
      const valleyTerrain = createSteelboneHorseshoeTerrainMesh({
        THREE,
        baseMaterial: this.sharedMaterials.soilLight,
        segX: 120,
        segZ: 100,
      });
      group.add(valleyTerrain);
    } else {
      const ground = new THREE.Mesh(
        this.sharedChunkGeometries.groundPlane,
        isEvenChecker ? this.sharedMaterials.soilLight : this.sharedMaterials.soilDark
      );
      ground.name = `ChunkGround_${chunkInfo.key}`;
      ground.userData.ftEditorIgnorePick = true;
      ground.userData.isGroundPlane = true;
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(chunkSize * 0.5, 0, chunkSize * 0.5);
      ground.receiveShadow = true;
      group.add(ground);
    }

    const placeSyntyProp = (assetKey, x, y, z, rotationY = 0, scale = 1, castShadow = true) => {
      const mesh = this.syntyCatalog.createStaticPropMesh(assetKey, { scale, castShadow });
      if (!mesh) return false;
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotationY;
      group.add(mesh);
      return true;
    };

    // 将同类型村外 Synty 静态道具合批为单 InstancedMesh，显著压低多区块同时激活后的 DrawCall
    const placeSyntyPropInstanced = (assetKey, placements, { castShadow = false, receiveShadow = true } = {}) => {
      const geometry = this.syntyCatalog.staticGeometries?.get(assetKey);
      const material = this.syntyCatalog.sharedApocalypseMaterial;
      if (!geometry || !material || placements.length === 0) {
        return false;
      }
      const instanced = new THREE.InstancedMesh(geometry, material, placements.length);
      instanced.castShadow = castShadow;
      instanced.receiveShadow = receiveShadow;
      const dummy = new THREE.Object3D();
      placements.forEach(([px, py, pz, rotY, scale = 1], idx) => {
        dummy.position.set(px, py, pz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx, dummy.matrix);
      });
      instanced.instanceMatrix.needsUpdate = true;
      group.add(instanced);
      return true;
    };

    if (theme === 'shelter03') {
      // 区块 (0,0)：钢骨村 · 03 号掩体聚落区（5 栋可进建筑、15 处探索点、广场篝火/719红旗、17 座石坟）
      if (this.steelboneVillageHandle) {
        this.steelboneVillageHandle.dispose();
        this.steelboneVillageHandle = null;
      }
      if (this.sharedVillageAssets) {
        this.sharedVillageAssets.npcGpuVatSpawnCount = 0;
        this.sharedVillageAssets.npcCpuSkinnedSpawnCount = 0;
      }
      if (this.outerVillageInstancer) {
        this.outerVillageInstancer.dispose();
        this.outerVillageInstancer = null;
      }
      this.steelboneVillageHandle = buildSteelboneVillageVisuals({
        chunkGroup: group,
        sharedMaterials: this.sharedMaterials,
        sharedVillageAssets: this.sharedVillageAssets,
        sceneConfig: this.sceneConfig || null,
      });
      this.outerVillageInstancer = createSteelboneOuterVillageInstancer({
        THREE,
        chunkGroup: group,
        isMobileTier: this.deviceTier === 'mobile' || (this.baseViewportWidth > 0 && Math.min(this.baseViewportWidth, this.baseViewportHeight) <= 520),
        targetAnisotropy: this.targetAnisotropy,
        ftPbrAndAnim: this.ftPbrAndAnim,
      });
      if (this.sharedVillageAssets?.hasSharedAssets && !this.sharedVillageAssets?.commercialDisabled) {
        this.outerVillageInstancer.mountCommercialKit(true).catch((err) => {
          console.warn('[SteelboneOuterVillageInstancer] mountCommercialKit failed:', err?.message || err);
        });
      }
    } else if (theme === 'highway') {
      // 区块 (1,0)：废墟柏油公路与废车阵（顶面严格压齐至 y=+0.01m 防止角色脚踝与爆桶穿地，QA S-02）
      const highwayStrip = new THREE.Mesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.asphalt
      );
      highwayStrip.position.set(50, -0.05, 50);
      highwayStrip.scale.set(chunkSize, 0.12, 16);
      highwayStrip.receiveShadow = true;
      group.add(highwayStrip);

      const fallbackWrecks = [];
      const carWreckBatch = [
        [28, 0.08, 46, 0.3, 1.0],
        [82, 0.08, 54, -0.2, 1.0],
      ];
      if (!placeSyntyPropInstanced('propCarWrecked', carWreckBatch, { castShadow: false })) {
        fallbackWrecks.push([28, 46, 0.3], [82, 54, -0.2]);
      }
      if (!placeSyntyProp('propBusWrecked', 52, 0.08, 56, -0.35, 1.0, true)) {
        fallbackWrecks.push([52, 56, -0.35]);
      }
      if (!placeSyntyProp('propSuvWrecked', 70, 0.08, 44, 0.8, 1.0, false)) {
        fallbackWrecks.push([70, 44, 0.8]);
      }
      if (fallbackWrecks.length > 0) {
        const wreckInstanced = new THREE.InstancedMesh(
          this.sharedChunkGeometries.unitBox,
          this.sharedMaterials.rustMetal,
          fallbackWrecks.length
        );
        wreckInstanced.castShadow = false;
        wreckInstanced.receiveShadow = true;
        const dummy = new THREE.Object3D();
        fallbackWrecks.forEach(([vx, vz, rotY], idx) => {
          dummy.position.set(vx, 0.85, vz);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(4.6, 1.65, 2.1);
          dummy.updateMatrix();
          wreckInstanced.setMatrixAt(idx, dummy.matrix);
        });
        wreckInstanced.instanceMatrix.needsUpdate = true;
        group.add(wreckInstanced);
      }
      placeSyntyPropInstanced(
        'propRoadBarrier',
        [
          [38, 0.08, 53, 0.1, 1.1],
          [62, 0.08, 48, -0.2, 1.1],
        ],
        { castShadow: false }
      );
      placeSyntyProp('propRubble', 46, 0.08, 42, 0.9, 1.6, false);
    } else if (theme === 'qingyan') {
      // 区块 (2,0)：青岩镇西入口废墟建筑群（路面顶面严格压齐 y=+0.01m）
      const streetStrip = new THREE.Mesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.asphalt
      );
      streetStrip.position.set(50, -0.05, 50);
      streetStrip.scale.set(chunkSize, 0.12, 14);
      group.add(streetStrip);

      const hasShop = placeSyntyPropInstanced(
        'bldShopMedium',
        [
          [28, 0, 66, Math.PI, 1.0],
          [38, 0, 32, 0, 1.0],
        ],
        { castShadow: false }
      );
      const hasAutoRepair = placeSyntyProp('bldAutoRepair', 58, 0, 68, Math.PI, 0.92, true);
      placeSyntyProp('propContainer', 68, 0, 34, 0.2, 1.0, false);
      placeSyntyProp('propSuvWrecked', 46, 0.08, 52, 0.6, 1.0, false);
      placeSyntyProp('propBarricadeConcrete', 22, 0.08, 48, Math.PI * 0.5, 1.2, false);

      if (!hasShop && !hasAutoRepair) {
        const buildingSpecs = [
          [26, 66, 14, 6.2, 10],
          [50, 68, 16, 8.5, 11],
          [74, 64, 13, 5.8, 10],
          [36, 32, 15, 7.0, 10],
          [66, 33, 14, 6.4, 9],
        ];
        const bldInstanced = new THREE.InstancedMesh(
          this.sharedChunkGeometries.unitBox,
          this.sharedMaterials.concrete,
          buildingSpecs.length
        );
        bldInstanced.castShadow = false;
        bldInstanced.receiveShadow = true;
        const dummy = new THREE.Object3D();
        buildingSpecs.forEach(([bx, bz, bw, bh, bd], idx) => {
          dummy.position.set(bx, bh * 0.5, bz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(bw, bh, bd);
          dummy.updateMatrix();
          bldInstanced.setMatrixAt(idx, dummy.matrix);
        });
        bldInstanced.instanceMatrix.needsUpdate = true;
        group.add(bldInstanced);
      }
    } else if (theme === 'baihe_boss') {
      // 区块 (2,1)：白河断桥前哨 Boss 试炼场（桥面顶面严格压齐至 y=+0.01m，根治 QA S-02 主角小腿与爆桶半埋穿地）
      const bridgeDeck = new THREE.Mesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.concrete
      );
      bridgeDeck.position.set(50, -0.215, 52);
      bridgeDeck.scale.set(26, 0.45, 74);
      bridgeDeck.receiveShadow = true;
      group.add(bridgeDeck);

      // 远端装饰真实 Synty 钢铁断桥拱架与前哨集装箱掩体（重复道具合批为单 InstancedMesh）
      placeSyntyProp('envBridge', 50, -0.4, 88, Math.PI * 0.5, 0.36, false);
      placeSyntyPropInstanced(
        'propContainer',
        [
          [32, 0.01, 42, 0.1, 1.0],
          [68, 0.01, 46, -0.15, 1.0],
        ],
        { castShadow: false }
      );
      placeSyntyPropInstanced(
        'propBarricadeConcrete',
        [
          [44, 0.01, 36, 0.05, 1.2],
          [56, 0.01, 36, -0.05, 1.2],
        ],
        { castShadow: false }
      );

      const pillarInstanced = new THREE.InstancedMesh(
        this.sharedChunkGeometries.unitBox,
        this.sharedMaterials.rustMetal,
        6
      );
      pillarInstanced.castShadow = false;
      pillarInstanced.receiveShadow = true;
      const pillarDummy = new THREE.Object3D();
      let pillarIdx = 0;
      for (const pillarZ of [24, 52, 78]) {
        for (const pillarX of [37, 63]) {
          pillarDummy.position.set(pillarX, 2.6, pillarZ);
          pillarDummy.rotation.set(0, 0, 0);
          pillarDummy.scale.set(2.2, 5.2, 2.2);
          pillarDummy.updateMatrix();
          pillarInstanced.setMatrixAt(pillarIdx++, pillarDummy.matrix);
        }
      }
      pillarInstanced.instanceMatrix.needsUpdate = true;
      group.add(pillarInstanced);

      const arenaRing = new THREE.Mesh(
        new THREE.RingGeometry(22.6, 24.0, 48),
        new THREE.MeshBasicMaterial({
          color: 0xc83a2b,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        })
      );
      arenaRing.rotation.x = -Math.PI / 2;
      arenaRing.position.set(50, 0.04, 58);
      group.add(arenaRing);
    } else {
      // 外围荒原区块点缀风化废墟立柱与碎石（商业碎石与回退岩石均统一合批为单 InstancedMesh，零散射 DrawCall 膨胀）
      const rubblePlacements = [];
      const fallbackRocks = [];
      for (let rockIndex = 0; rockIndex < 5; rockIndex += 1) {
        const rx = 18 + ((rockIndex * 23 + Math.abs(chunkInfo.chunkX) * 11) % 68);
        const rz = 16 + ((rockIndex * 19 + Math.abs(chunkInfo.chunkZ) * 17) % 68);
        rubblePlacements.push([rx, 0, rz, rockIndex * 1.1, 2.1]);
        fallbackRocks.push([rx, rz, 1.6 + (rockIndex % 3) * 0.8]);
      }
      if (!placeSyntyPropInstanced('propRubble', rubblePlacements, { castShadow: false })) {
        const rockInstanced = new THREE.InstancedMesh(
          this.sharedChunkGeometries.rockDodecahedron,
          this.sharedMaterials.concrete,
          fallbackRocks.length
        );
        rockInstanced.castShadow = false;
        const rockDummy = new THREE.Object3D();
        fallbackRocks.forEach(([rx, rz, radius], idx) => {
          rockDummy.position.set(rx, 0.9, rz);
          rockDummy.rotation.set(0, idx * 0.9, 0);
          rockDummy.scale.setScalar(radius);
          rockDummy.updateMatrix();
          rockInstanced.setMatrixAt(idx, rockDummy.matrix);
        });
        rockInstanced.instanceMatrix.needsUpdate = true;
        group.add(rockInstanced);
      }
    }

    // 村外 4 区块三层 POI 去单一化（L1 折断电塔/残楼/断桥主梁 + L2 可攀爬变电站 + L3 可点爆油桶）
    const prevPoi = this.exteriorPoiHandles.get(chunkInfo.key);
    if (prevPoi) {
      prevPoi.dispose();
      this.exteriorPoiHandles.delete(chunkInfo.key);
    }
    const poiHandle = buildExteriorChunkPois({
      chunkKey: chunkInfo.key,
      chunkGroup: group,
      sharedMaterials: this.sharedMaterials,
      sharedChunkGeometries: this.sharedChunkGeometries,
      sharedVillageAssets: this.sharedVillageAssets,
    });
    if (poiHandle) {
      this.exteriorPoiHandles.set(chunkInfo.key, poiHandle);
    }

    // 决策 #68 Wave 2：挂载当前区块的 Synty 废土场景套件（逻辑 slot_id 解耦，缺失或 --no-commercial 自动退回单 DC 轮廓）
    this.syntySceneKitMount?.mountForChunk(chunkInfo.key, group);

    // v0.3.0.0（决策 #70 Phase M5）：区块建筑/25 件套件/NPC/废墟 POI 全部零妥协升级为 FT_PBR
    this.ftPbrAndAnim?.upgradeSubtreeToFtPbr(group, `chunk_${chunkInfo.key}`);

    return group;
  }

  syncInitialLoadedChunks() {
    for (const handle of this.simulation.getLoadedChunkHandles()) {
      const renderOrigin = this.simulation.worldStreaming.logicalToRenderPosition({
        x: handle.chunkX * this.simulation.worldStreaming.config.chunkSizeMeters,
        y: 0,
        z: handle.chunkZ * this.simulation.worldStreaming.config.chunkSizeMeters,
      });
      this.attachChunkVisuals({ key: handle.key, chunkX: handle.chunkX, chunkZ: handle.chunkZ }, renderOrigin, handle);
    }
  }

  attachChunkVisuals(chunkInfo, renderOrigin, handle) {
    if (!this.chunkGroups.has(chunkInfo.key)) {
      const chunkGroup = this.buildChunkVisualGroup(chunkInfo, renderOrigin, handle.theme);
      this.scene.add(chunkGroup);
      this.chunkGroups.set(chunkInfo.key, chunkGroup);
    }

    for (const enemyId of handle.enemyIds) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (enemy && !this.enemyVisuals.has(enemyId)) {
        const visual = this.createEnemyVisualRig(enemy);
        this.scene.add(visual.root);
        this.enemyVisuals.set(enemyId, visual);
      }
    }

    for (const lootTableId of handle.scavengeIds) {
      const node = this.simulation.activeScavengeNodes.get(lootTableId);
      if (node && !this.scavengeVisuals.has(lootTableId)) {
        const visual = this.createScavengeCrateVisual(node);
        this.scene.add(visual.group);
        this.scavengeVisuals.set(lootTableId, visual);
      }
    }
  }

  detachChunkVisuals(chunkInfo) {
    this.syntySceneKitMount?.unmountChunk(chunkInfo.key);
    this.ftPbrAndAnim?.releaseFtPbrSubtree(`chunk_${chunkInfo.key}`);
    if (chunkInfo.key === '0,0' && this.outerVillageInstancer) {
      this.outerVillageInstancer.dispose();
      this.outerVillageInstancer = null;
    }
    if (chunkInfo.key === '0,0' && this.steelboneVillageHandle) {
      this.steelboneVillageHandle.dispose();
      this.steelboneVillageHandle = null;
    }
    const poiHandle = this.exteriorPoiHandles.get(chunkInfo.key);
    if (poiHandle) {
      poiHandle.dispose();
      this.exteriorPoiHandles.delete(chunkInfo.key);
    }
    const chunkGroup = this.chunkGroups.get(chunkInfo.key);
    if (chunkGroup) {
      chunkGroup.traverse?.((node) => {
        if (typeof node?.userData?.disposeTerrainResources === 'function') {
          node.userData.disposeTerrainResources();
        }
      });
      this.scene.remove(chunkGroup);
      this.chunkGroups.delete(chunkInfo.key);
    }

    for (const [enemyId, visual] of this.enemyVisuals.entries()) {
      if (!this.simulation.activeEnemies.has(enemyId)) {
        this.scene.remove(visual.root);
        visual.socketAttachments?.forEach((attachment) => attachment.dispose());
        visual.boneActor?.dispose();
        visual.dispose?.();
        this.enemyVisuals.delete(enemyId);
      }
    }

    for (const [nodeId, visual] of this.scavengeVisuals.entries()) {
      if (!this.simulation.activeScavengeNodes.has(nodeId)) {
        this.scene.remove(visual.group);
        this.scavengeVisuals.delete(nodeId);
      }
    }
  }

  bindSimulationEvents() {
    this.simulation.on('chunkLoaded', ({ chunkInfo, renderOrigin, handle }) => {
      this.attachChunkVisuals(chunkInfo, renderOrigin, handle);
    });

    this.simulation.on('chunkUnloaded', ({ chunkInfo }) => {
      this.detachChunkVisuals(chunkInfo);
    });

    this.simulation.on('originShifted', ({ renderTranslationOffset }) => {
      for (const chunkGroup of this.chunkGroups.values()) {
        chunkGroup.position.x += renderTranslationOffset.x;
        chunkGroup.position.z += renderTranslationOffset.z;
      }
      this.cameraLookCurrent.x += renderTranslationOffset.x;
      this.cameraLookCurrent.z += renderTranslationOffset.z;
      // 严守 FTEngine SoulsCameraRig.applyOriginShift(offsetX, offsetY, offsetZ) 三参签名，避免 offsetZ=undefined 导致 Z=NaN 灰屏
      this.soulsCameraRig?.applyOriginShift(
        renderTranslationOffset.x,
        renderTranslationOffset.y || 0,
        renderTranslationOffset.z
      );
      this.sharedVfxPool?.applyOriginShift(
        renderTranslationOffset.x,
        renderTranslationOffset.y || 0,
        renderTranslationOffset.z
      );
      this.ambientDustSystem?.applyOriginShift(
        renderTranslationOffset.x,
        renderTranslationOffset.z
      );
      this.ftWorldPipelineBridge?.applyOriginShift(
        renderTranslationOffset.x,
        renderTranslationOffset.y || 0,
        renderTranslationOffset.z
      );
      for (const particle of this.sparkPool.particles) {
        if (particle.alive) {
          particle.position.x += renderTranslationOffset.x;
          particle.position.z += renderTranslationOffset.z;
        }
      }
      for (const slot of this.slashArcPool.slots) {
        if (slot.alive) {
          slot.mesh.position.x += renderTranslationOffset.x;
          slot.mesh.position.z += renderTranslationOffset.z;
        }
      }
      for (const slot of this.shockwaveRingPool.slots) {
        if (slot.alive) {
          slot.mesh.position.x += renderTranslationOffset.x;
          slot.mesh.position.z += renderTranslationOffset.z;
        }
      }
    });

    this.simulation.on('weaponSwing', ({ isHeavyAttack, isExecute, comboStep, position, facingYawRadians }) => {
      // v0.4.0.0：三阶砍刀刀光（未淬火冷钢白 / 淬刃重劈熔铁橙 / 破韧处决白金，严禁 AdditiveBlending）
      const mvpSnap = this.simulation.getSoulsMvpSnapshot?.();
      this.ftWorldPipelineBridge?.effectsV0330?.beginBladeSwing(Boolean(isHeavyAttack), {
        tempered: Boolean(mvpSnap?.macheteTempered),
        execute: Boolean(isExecute),
      });
      if (isHeavyAttack) {
        this.spawnGroundShockwaveRing(position, mvpSnap?.macheteTempered ? 0xff7a28 : 0xdce6ee, 3.4);
      }
    });

    this.simulation.on('bossPillarCrashed', ({ position }) => {
      if (!position) return;
      const fx = this.ftWorldPipelineBridge?.effectsV0330;
      fx?.triggerCombatHitstop('POISE_BREAK', { priority: 3 });
      fx?.addCombatImpulse({ linear: [0, -0.14, 0.20], angular: [0.036, 0, 0.028], priority: 4 });
      this.spawnSparkBurst({ x: position.x, y: (position.y || -6) + 1.5, z: position.z }, 0xd8c8b0, 0xffa638, 32, 7.6);
      this.spawnGroundShockwaveRing({ x: position.x, y: (position.y || -6) + 0.05, z: position.z }, 0xd98a2b, 5.2);
      this.addCameraShakeTrauma(0.45);
    });

    this.simulation.on('latheTemperUpgrade', ({ position }) => {
      if (!position) return;
      this.spawnSparkBurst({ x: position.x, y: (position.y || 0) + 1.05, z: position.z }, 0xff7a28, 0xfff3c4, 38, 6.8);
      this.spawnGroundShockwaveRing({ x: position.x, y: (position.y || 0) + 0.05, z: position.z }, 0xff7a28, 3.6);
      this.addCameraShakeTrauma(0.24);
    });

    this.simulation.on('enemyDamaged', ({ enemy, position, damageAmount, wasFrontShieldDeflect, isWeakBackHit, isHeavyAttack }) => {
      const hitPos = { x: position.x, y: enemy.isBoss ? 1.8 : 1.2, z: position.z };
      const visual = this.enemyVisuals.get(enemy.spawnId);
      // 独立受击闪白（仅闪中弹单位，严禁串闪同图集其他单位）
      visual?.weatheringController?.triggerHitFlash(wasFrontShieldDeflect ? 0.25 : 1.0);
      visual?.formaWeatheringController?.triggerHitFlash(wasFrontShieldDeflect ? 0.25 : 1.0);

      // Phase I-4：1-DC 3D 动态 SDF 伤害飘字 + BoxDecal 战斗地面痕迹
      if (Number(damageAmount) > 0) {
        this.ftWorldPipelineBridge?.spawnFloatingDamageNumber(position, damageAmount, {
          isCritical: Boolean(isWeakBackHit),
        });
      }
      if (!wasFrontShieldDeflect) {
        this.ftWorldPipelineBridge?.spawnCombatDecal(position, 'scorch', 0.85);
      }

      // v0.2.8.0：接入 FTEngine CameraImpulseAndHitstop（轻32ms/重52ms + 严格锁定决策 #N1 0 伤冷铁 0ms）
      const fx = this.ftWorldPipelineBridge?.effectsV0330;
      if (wasFrontShieldDeflect || Number(damageAmount) <= 0) {
        fx?.triggerCombatHitstop('ZERO_DAMAGE_DEFLECT', { isZeroDamageDeflect: true });
        fx?.addCombatImpulse({ linear: [0.02, 0.01, -0.02], angular: [0.008, 0, 0.012], priority: 1 });
        // MK-4 正面重钢板：走冷铁跳弹碎屑（与有效命中金橙火花视觉区分）
        this.sharedVfxPool?.emitDeflectZeroDamage({ position: hitPos, normal: { x: 0, y: 0.4, z: 1 } });
      } else {
        const hitPreset = isHeavyAttack || isWeakBackHit ? 'HEAVY_HIT' : 'LIGHT_HIT';
        fx?.triggerCombatHitstop(hitPreset, { priority: hitPreset === 'HEAVY_HIT' ? 2 : 1 });
        fx?.addCombatImpulse({
          linear: [0, isHeavyAttack ? -0.08 : -0.04, isHeavyAttack ? 0.12 : 0.06],
          angular: [isHeavyAttack ? 0.025 : 0.014, 0, (Math.random() - 0.5) * 0.024],
          priority: 2,
        });
        this.spawnSparkBurst(
          hitPos,
          isWeakBackHit ? 0xffe86b : 0xffa828,
          0x36d8ff,
          enemy.isBoss || isWeakBackHit ? 28 : 20,
          6.5
        );
        if (isWeakBackHit || enemy.isBoss) {
          this.sharedVfxPool?.emitPartBreakBurst({ position: hitPos });
        }
      }
      this.addCameraShakeTrauma(enemy.isBoss ? 0.36 : wasFrontShieldDeflect ? 0.06 : 0.26);
    });

    this.simulation.on('enemyDied', ({ enemy, position }) => {
      const deadVisual = this.enemyVisuals.get(enemy.spawnId);
      // 决策 #38 反馈 #4：阵亡同一帧强制清零全部独立做旧材质的 uHitFlash=0.0，彻底根除倒地全白发亮卡死
      this.clearEnemyVisualHitFlash(deadVisual);
      const fx = this.ftWorldPipelineBridge?.effectsV0330;
      fx?.triggerCombatHitstop(enemy.isBoss ? 'BOSS_KILL_SLOWMO' : 'POISE_BREAK', { priority: 4 });
      fx?.addCombatImpulse({ linear: [0, -0.12, 0.18], angular: [0.036, 0, 0.028], priority: 4 });
      const hitPos = { x: position.x, y: 1.2, z: position.z };
      this.spawnSparkBurst(hitPos, 0xff5518, 0xffe46b, enemy.isBoss ? 44 : 28, 8.2);
      this.spawnGroundShockwaveRing(position, 0xff6228, enemy.isBoss ? 6.4 : 4.2);
      this.sharedVfxPool?.emitPartBreakBurst({ position: hitPos });
      this.sharedVfxPool?.emitDamageSmoke({ position: hitPos, anchorKey: enemy.spawnId });
      this.addCameraShakeTrauma(enemy.isBoss ? 0.65 : 0.44);
    });

    this.simulation.on('mechStateChanged', ({ isPilotingMech }) => {
      if (isPilotingMech) {
        this.ensureRealMechModelLoaded();
      }
      this.sharedVfxPool?.emitMechDeployPillar({
        position: { ...this.simulation.player.position },
        isMount: Boolean(isPilotingMech),
      });
    });

    // SP-37：下梯进入 B01 20m 地下室第 1 帧立即将镜头朝向正前方巨鼠 Boss (50, -6, 75)，100% 零铁梯挡屏
    this.simulation.on('basementEntered', ({ facingYawRadians }) => {
      this.cameraOrbitYawRadians = Number.isFinite(facingYawRadians) ? facingYawRadians : 0;
      this.cameraOrbitPitchRadians = 0.16;
      this.soulsCameraRig?.setDesiredDistance?.(4.4);
    });

    this.simulation.on('livingPropInteracted', ({ prop, position }) => {
      const pos = { x: position.x, y: (position.y || 0) + 0.9, z: position.z };
      if (prop.effectKind === 'gong_chime') {
        this.spawnGroundShockwaveRing(position, 0xd8a24a, 3.8);
        this.spawnSparkBurst(pos, 0xffe08a, 0xd8a24a, 14, 4.2);
        this.addCameraShakeTrauma(0.16);
      } else if (prop.effectKind === 'bread_meal') {
        this.spawnSparkBurst(pos, 0xff9a38, 0xffe28a, 16, 3.5);
      } else if (prop.effectKind === 'herb_heal') {
        this.spawnSparkBurst(pos, 0x67b26f, 0xbef5c4, 14, 3.2);
      }
    });

    this.simulation.on('playerDamaged', ({ position }) => {
      this.spawnSparkBurst(
        { x: position.x, y: 1.25, z: position.z },
        0xff3426,
        0xff9e3a,
        20,
        5.5
      );
      this.addCameraShakeTrauma(0.46);
    });

    this.simulation.on('scavengeLooted', ({ node, position }) => {
      const visual = this.scavengeVisuals.get(node.lootTableId);
      if (visual) {
        visual.beacon.visible = false;
      }
      this.spawnSparkBurst(
        { x: position.x, y: 1.0, z: position.z },
        0xffd84a,
        0xfff6b0,
        24,
        4.6
      );
      this.addCameraShakeTrauma(0.14);
    });

    this.simulation.on('containerClaimed', ({ result, position }) => {
      const rarityHex = result?.rarityMeta?.colorInt ?? 0xd8a24a;
      const isHighTier =
        result?.finalRarityTier === 'RARE' || result?.finalRarityTier === 'EPIC';
      this.spawnSparkBurst(
        { x: position.x, y: (position.y || 0) + 0.85, z: position.z },
        rarityHex,
        0xf5e8c8,
        isHighTier ? 32 : 18,
        isHighTier ? 5.6 : 4.2
      );
      if (isHighTier) {
        this.spawnGroundShockwaveRing(
          { x: position.x, y: position.y || 0, z: position.z },
          rarityHex,
          3.2
        );
      }
      this.addCameraShakeTrauma(isHighTier ? 0.22 : 0.1);
    });

    this.simulation.on('doorStateChanged', ({ action }) => {
      if (action === 'open_blast_door') {
        this.addCameraShakeTrauma(0.1);
      }
      this.ftWorldPipelineBridge?.syncDynamicDoorColliders(
        this.simulation.buildingSystem?.doorsByOpeningId?.values?.() || []
      );
    });

    this.simulation.on('ambushTriggered', ({ enemy }) => {
      if (enemy && !this.enemyVisuals.has(enemy.spawnId)) {
        const visual = this.createEnemyVisualRig(enemy);
        this.scene.add(visual.root);
        this.enemyVisuals.set(enemy.spawnId, visual);
      }
    });

    this.simulation.on('perfectDodge', ({ position }) => {
      this.spawnSparkBurst(
        { x: position.x, y: (position.y || 0) + 1.0, z: position.z },
        0xffdf5a,
        0x38bdf8,
        24,
        5.2
      );
      this.spawnGroundShockwaveRing(position, 0xffd24a, 2.8);
      this.addCameraShakeTrauma(0.14);
    });

    this.simulation.on('barrelExploded', ({ position }) => {
      const blastPos = { x: position.x, y: (position.y || 0) + 1.0, z: position.z };
      this.spawnSparkBurst(blastPos, 0xff5518, 0xffd24a, 42, 8.8);
      this.spawnGroundShockwaveRing(position, 0xff5a1f, 6.5);
      this.ftWorldPipelineBridge?.spawnCombatDecal(position, 'scorch', 2.4);
      this.ftWorldPipelineBridge?.effectsV0330?.stampExplosionCrater(position.x, position.z, 2.8, 0.38);
      this.ftWorldPipelineBridge?.effectsV0330?.triggerCombatHitstop('PART_BREAK', { priority: 3 });
      this.ftWorldPipelineBridge?.effectsV0330?.addCombatImpulse({ linear: [0, -0.14, 0.22], angular: [0.04, 0, 0.032], priority: 4 });
      this.sharedVfxPool?.emitAmmoHit({
        ammoType: 'HE',
        origin: { x: blastPos.x, y: blastPos.y + 0.5, z: blastPos.z },
        target: blastPos,
      });
      this.addCameraShakeTrauma(0.55);
    });

    this.simulation.on('practiceDummyHit', ({ position, damageAmount, isHeavyAttack }) => {
      const hitPos = { x: position.x, y: 1.25, z: position.z };
      const fx = this.ftWorldPipelineBridge?.effectsV0330;
      fx?.triggerCombatHitstop(isHeavyAttack ? 'HEAVY_HIT' : 'LIGHT_HIT', { priority: 2 });
      fx?.addCombatImpulse({ linear: [0, -0.05, 0.08], angular: [0.018, 0, 0.016], priority: 2 });
      this.ftWorldPipelineBridge?.spawnFloatingDamageNumber(position, damageAmount, { isCritical: Boolean(isHeavyAttack) });
      this.ftWorldPipelineBridge?.spawnCombatDecal(position, 'scorch', 0.75);
      this.spawnSparkBurst(hitPos, isHeavyAttack ? 0xffe86b : 0xffa828, 0xe6edf2, isHeavyAttack ? 22 : 14, 5.4);
      this.addCameraShakeTrauma(isHeavyAttack ? 0.24 : 0.14);
    });
  }

  resize(widthPixels, heightPixels, pixelRatio = 1, verticalFovDegrees = 54) {
    this.baseViewportWidth = Math.max(1, Math.round(widthPixels));
    this.baseViewportHeight = Math.max(1, Math.round(heightPixels));
    this.basePixelRatio = Math.max(0.5, Number(pixelRatio) || 1);
    const hasGpuComposer = Boolean(this.ftWorldPipelineBridge?.effectsV0330?.postComposer?.enabled);
    // v0.4.0.0（60 FPS 硬达标）：按端侧档位（PC 1.5 / Pad 1.25 / Mobile 1.0）封顶物理 DPR，避免高倍超采样烧穿移动端/平板填充率
    const maxTierDpr = this.light3aEnv?.tierBudget?.maxPixelRatio ?? 1.5;
    const clampedDpr = Math.min(maxTierDpr, Math.max(1, this.basePixelRatio));
    const maxW = this.ftWorldPipelineBridge?.maxRtWidth || 2560;
    const maxH = this.ftWorldPipelineBridge?.maxRtHeight || 1440;
    const rawPhysW = Math.round(this.baseViewportWidth * clampedDpr);
    const rawPhysH = Math.round(this.baseViewportHeight * clampedDpr);
    const fitScale = Math.min(1, maxW / Math.max(1, rawPhysW), maxH / Math.max(1, rawPhysH));
    this.physicalViewportWidth = Math.max(1, Math.round(rawPhysW * fitScale));
    this.physicalViewportHeight = Math.max(1, Math.round(rawPhysH * fitScale));

    if (hasGpuComposer) {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(this.physicalViewportWidth, this.physicalViewportHeight, false);
      this.ftWorldPipelineBridge?.setViewportSize(this.physicalViewportWidth, this.physicalViewportHeight);
    } else {
      const effectiveRatio = Math.max(0.5, this.basePixelRatio * this.currentDrsScale);
      this.renderer.setPixelRatio(effectiveRatio);
      this.renderer.setSize(this.baseViewportWidth, this.baseViewportHeight, false);
      this.ftWorldPipelineBridge?.setViewportSize(this.baseViewportWidth, this.baseViewportHeight);
    }
    this.camera.aspect = Math.max(0.2, this.baseViewportWidth / Math.max(1, this.baseViewportHeight));
    this.camera.fov = verticalFovDegrees;
    this.camera.updateProjectionMatrix();
    this.ftWorldPipelineBridge?.updateProjectionMetrics({
      nearMeters: this.camera.near,
      fovDegrees: this.camera.fov,
      aspect: this.camera.aspect,
    });
    this.soulsCameraRig?.setProjection({
      near: this.camera.near,
      far: this.camera.far,
      aspect: this.camera.aspect,
    });
  }

  setDrsScale(nextScale = 1.0) {
    const clamped = Math.max(0.75, Math.min(1.0, Number(nextScale) || 1.0));
    this.currentDrsScale = clamped;
    this.ftWorldPipelineBridge?.setDrsScale(clamped);
    const hasGpuComposer = Boolean(this.ftWorldPipelineBridge?.effectsV0330?.postComposer?.enabled);
    if (hasGpuComposer) {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(this.physicalViewportWidth, this.physicalViewportHeight, false);
    } else {
      this.renderer.setPixelRatio(Math.max(0.5, this.basePixelRatio * clamped));
      this.renderer.setSize(this.baseViewportWidth, this.baseViewportHeight, false);
    }
    return clamped;
  }

  setQualityTier(tier) {
    return this.ftWorldPipelineBridge?.setQualityTier(tier) || null;
  }

  /**
   * 决策 #67 模块 A：供 FTEditor「渲染调试开关」读取与实时切换 10 项渲染管线参数。
   */
  getRenderDebugState() {
    const bridgeFlags = this.ftWorldPipelineBridge?.getRenderDebugFlags?.() || {};
    return {
      ...bridgeFlags,
      fog: this.fogEnabledOverride,
    };
  }

  setRenderDebugFlag(key, value) {
    const b = this.ftWorldPipelineBridge;
    if (!b) return null;
    if (key === 'postProcess') {
      const enabled = b.setPostProcessEnabled(Boolean(value));
      this.resize(this.baseViewportWidth, this.baseViewportHeight, this.basePixelRatio, this.camera.fov);
      return enabled;
    }
    if (key === 'bloom') return b.setBloomEnabled(Boolean(value));
    if (key === 'gtao') return b.setGtaoEnabled(Boolean(value));
    if (key === 'dof') return b.setDofEnabled(Boolean(value));
    if (key === 'fog') {
      this.fogEnabledOverride = Boolean(value);
      if (this.scene?.fog) {
        if (!this.fogEnabledOverride) {
          this.scene.fog.near = 9999;
          this.scene.fog.far = 10000;
        } else {
          this.scene.fog.near = LIGHT3A_SUNSET_PALETTE.fogNear;
          this.scene.fog.far = LIGHT3A_SUNSET_PALETTE.fogFar;
        }
      }
      return this.fogEnabledOverride;
    }
    if (key === 'boxFog') return b.setBoxFogVisible(Boolean(value));
    if (key === 'cloudShadow') return b.setCloudShadowEnabled(Boolean(value));
    if (key === 'drsScale') return this.setDrsScale(Number(value));
    if (key === 'qualityTier') return this.setQualityTier(String(value));
    if (key === 'skyCloudResolution') return b.setCloudNoiseResolution(Number(value));
    if (key === 'shMode') return this.ambientIblController?.setShMode?.(value) ?? null;
    if (key === 'shIntensity') return this.ambientIblController?.setShIntensity?.(Number(value)) ?? null;
    if (key === 'iblIntensity') return this.ambientIblController?.setIblIntensity?.(value) ?? null;
    if (key === 'timeOfDayHour') return this.setTimeOfDayHour?.(Number(value)) ?? null;
    return null;
  }

  updateAndRender(deltaSeconds) {
    this.elapsedSeconds += deltaSeconds;
    this.updateZoneAtmosphereAndVillage(deltaSeconds);
    // 决策 #100（FTEngine v0.6.6.0 零残影主循环帧序）：相机更新与 updateMatrixWorld(true) 严格前置，
    // 确保公告牌/阴影/环境/后效消费 100% 同帧世界矩阵，彻底杜绝移动与快甩镜头 1 帧滞后残影
    this.updateCameraWithMicroShake(deltaSeconds);
    this.camera.updateMatrixWorld(true);
    this.updatePlayerVisual(deltaSeconds);
    this.updateEnemyVisuals(deltaSeconds);
    this.basementAndCustomAssetsRenderer?.update?.(deltaSeconds, this.camera);
    this.updateScavengeBeacons();
    this.updateVfxPools(deltaSeconds);

    // v0.2.6.0：推进 FTEngine v0.1.9.1 全栈管线（Sky1+1-Tap 云 / 6 探针 / BoxCloudShadow / DualTiling 尘雾 / 3D SDF 1 DC / __ftProfiler v2）
    const atmosphere = this.simulation.getAtmosphereSnapshot();
    const opticsSnap = this.simulation.getOpticsSnapshot?.();
    const playerState = this.simulation.player.actionState;
    const inCombat =
      Boolean(this.simulation.player.lockedEnemySpawnId) ||
      playerState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      playerState === PLAYER_ACTION_STATES.ATTACK_HEAVY ||
      playerState === PLAYER_ACTION_STATES.ROLL;
    // v0.2.8.0：砍刀攻击窗实时采样双锚点刀光拖尾（非攻击态/翻滚态自动 breakStrip 断带防拉鬼丝）
    const isAttacking =
      playerState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      playerState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
    if (isAttacking) {
      const isHeavy = playerState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
      const pPos = this.simulation.player.position;
      const pYaw = this.simulation.player.facingYawRadians || 0;
      const swingProg = Math.min(
        1,
        (this.simulation.player.actionElapsedSeconds || 0) /
          Math.max(0.08, this.simulation.player.actionDurationSeconds || 0.4)
      );
      // 沿主角正前方弧面扫过（右→左轻斩 / 上→下重劈），双锚点分别位于刀根 0.55m 与刀尖 1.48m
      const arcAngle = pYaw + (isHeavy ? 1.1 - swingProg * 2.3 : 1.25 - swingProg * 2.5);
      const liftY = isHeavy ? 1.85 - swingProg * 1.15 : 1.15 + Math.sin(swingProg * Math.PI) * 0.22;
      const sinA = Math.sin(arcAngle);
      const cosA = Math.cos(arcAngle);
      const rootPos = [pPos.x + sinA * 0.52, (pPos.y || 0) + liftY, pPos.z + cosA * 0.52];
      const tipPos = [pPos.x + sinA * (isHeavy ? 1.58 : 1.44), (pPos.y || 0) + liftY + (isHeavy ? 0.14 : -0.04), pPos.z + cosA * (isHeavy ? 1.58 : 1.44)];
      this.ftWorldPipelineBridge?.effectsV0330?.sampleBladeTrail(rootPos, tipPos, isHeavy);
    } else {
      this.ftWorldPipelineBridge?.effectsV0330?.endBladeSwing();
    }

    // 收集白河浅滩涉水敌怪列表（按逻辑坐标判断，确保原点漂移后 (2,1) 河谷敌怪仍正确注入水波）
    const wadingActors = [];
    for (const enemy of this.simulation.activeEnemies.values()) {
      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) continue;
      const enemyLogical = this.simulation.worldStreaming?.renderToLogicalPosition?.(enemy.position) || enemy.position;
      if (enemyLogical.x >= 200 && enemyLogical.z >= 115 && enemyLogical.z <= 160) {
        wadingActors.push({
          position: [enemy.position.x, enemy.position.y || 0, enemy.position.z],
          speed: 2.5,
          isWading: true,
        });
      }
    }

    // v0.3.0.0：实时同步 GPU VAT 人形与 rigid_procedural 非骨骼刚体敌人统计至 FT Statistics（stat anim 零误报黄警）
    let humanoidEnemyGpuVat = 0;
    let rigidProceduralEnemies = 0;
    for (const [enemyId, visual] of this.enemyVisuals.entries()) {
      const e = this.simulation.activeEnemies.get(enemyId);
      if (!e || e.state === ENEMY_COMBAT_STATES.DEAD) continue;
      if (visual.boneActor) humanoidEnemyGpuVat += 1;
      else rigidProceduralEnemies += 1;
    }
    const npcVat = this.sharedVillageAssets?.npcGpuVatSpawnCount || 0;
    const npcCpu = this.sharedVillageAssets?.npcCpuSkinnedSpawnCount || 0;
    this.ftPbrAndAnim?.syncLiveAnimCounters({
      npcGpuVat: npcVat,
      npcCpuSkinned: npcCpu,
      humanoidEnemyGpuVat,
      mutantRatGpuVat: this.basementAndCustomAssetsRenderer?.getRatGpuVatCount?.() || 0,
      rigidProceduralEnemies,
      animMs: 0.09,
    });

    const inBasementNow = (this.simulation.player.position?.y || 0) < -2.2;
    this.ftWorldPipelineBridge?.updateEnvironment(deltaSeconds, {
      camera: this.camera,
      playerPosition: this.simulation.player.position,
      playerLogicalPosition: this.simulation.getPlayerLogicalPosition(),
      playerYawRadians: this.simulation.player.facingYawRadians,
      playerVelocity: this.simulation.player.velocity,
      isInterior: Boolean(atmosphere?.activeBuildingId || inBasementNow),
      hour: this.timeOfDayHour,
      opticsActive: Boolean(opticsSnap?.isActive),
      inCombat,
      aiMetrics: this.simulation.getAiDiagnostics?.() || null,
      wadingActors,
    });
    this.ambientIblController?.update({
      hour: this.timeOfDayHour,
      isInterior: Boolean(atmosphere?.activeBuildingId),
      activeBuildingId: atmosphere?.activeBuildingId || null,
      inBasement: inBasementNow,
      playerPosition: this.simulation.player.position,
    });

    // 决策 #67 场景 #4：太阳阴影纹素对齐（Texel Snapping）——在光源正交平面按 worldTexelSize 量化对齐阴影中心，根治移动与转视角时 NPC 边缘阴影游泳/暗边残影
    const playerPos = this.simulation.player.position;
    const py = playerPos.y || 0;
    const texelSize = ((this.shadowBound || 30) * 2) / (this.sunShadowMapSize || 2048);
    const projR = playerPos.x * this.sunRightAxis.x + py * this.sunRightAxis.y + playerPos.z * this.sunRightAxis.z;
    const projU = playerPos.x * this.sunUpAxis.x + py * this.sunUpAxis.y + playerPos.z * this.sunUpAxis.z;
    const projF = playerPos.x * this.sunForwardAxis.x + py * this.sunForwardAxis.y + playerPos.z * this.sunForwardAxis.z;
    const snapR = Math.round(projR / texelSize) * texelSize;
    const snapU = Math.round(projU / texelSize) * texelSize;
    const snappedTx = this.sunRightAxis.x * snapR + this.sunUpAxis.x * snapU + this.sunForwardAxis.x * projF;
    const snappedTy = this.sunRightAxis.y * snapR + this.sunUpAxis.y * snapU + this.sunForwardAxis.y * projF;
    const snappedTz = this.sunRightAxis.z * snapR + this.sunUpAxis.z * snapU + this.sunForwardAxis.z * projF;
    this.sunLight.target.position.set(snappedTx, snappedTy, snappedTz);
    this.sunLight.position.set(
      snappedTx + this.sunOffsetVec.x,
      snappedTy + this.sunOffsetVec.y,
      snappedTz + this.sunOffsetVec.z
    );
    this.sunLight.target.updateMatrixWorld();

    // v0.2.8.0 + v0.2.9.0：非阻塞 GPU Timer Query 包裹真 GPU Dual-Kawase Bloom + ZLIB LUT + GTTone 渲染
    this.gpuFrameTimer?.beginFrame();
    if (this.ftWorldPipelineBridge?.effectsV0330?.postComposer?.enabled) {
      this.ftWorldPipelineBridge.renderScene(this.scene, this.camera);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.gpuFrameTimer?.endFrame();
  }

  /**
   * 决策 #84 根治 #1：Unity 风格 FTEditor 暂停态专用静帧重绘（冻结动画/物理/AI 时钟，保持 3D 点选、包围盒、碰撞体线框与 Inspector 实时属性编辑生效）。
   */
  renderPausedEditorFrame() {
    this.gpuFrameTimer?.beginFrame();
    this.camera.updateMatrixWorld(true);
    if (this.ftWorldPipelineBridge?.renderScene) {
      this.ftWorldPipelineBridge.renderScene(this.scene, this.camera);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.gpuFrameTimer?.endFrame();
  }

  updateZoneAtmosphereAndVillage(deltaSeconds) {
    const atmosphere = this.simulation.getAtmosphereSnapshot();
    const opticsSnap = this.simulation.getOpticsSnapshot?.();
    const isInterior = Boolean(atmosphere?.activeBuildingId || (this.simulation.player.position?.y || 0) <= -3.0);

    // 1) v0.4.3.0（决策 #87）：默认白天 11:00（DAYLIGHT_DEFAULT）同步天空亮度、太阳主光、半球补光、线性雾与曝光，根治「天空亮、地面黑」
    const dayState = this.getDayNightLightingState();
    this.atmosphereFogColorTemp.set(dayState.fogColor);
    this.scene.background.copy(this.atmosphereFogColorTemp);
    if (this.scene.fog) {
      this.scene.fog.color.copy(this.atmosphereFogColorTemp);
      if (!this.fogEnabledOverride) {
        this.scene.fog.near = 9999;
        this.scene.fog.far = 10000;
      } else if (opticsSnap?.isActive) {
        this.scene.fog.near = LIGHT3A_SUNSET_PALETTE.opticsFogNear;
        this.scene.fog.far = LIGHT3A_SUNSET_PALETTE.opticsFogFar;
      } else {
        this.scene.fog.near = 56;
        this.scene.fog.far = 215;
      }
    }

    this.sunLight.color.set(dayState.sunColor);
    this.sunLight.intensity = isInterior ? dayState.sunIndoorIntensity : dayState.sunIntensity;
    if (this.sunOffsetVec && Array.isArray(dayState.sunDir)) {
      this.sunOffsetVec.set(dayState.sunDir[0] * 58, dayState.sunDir[1] * 58, dayState.sunDir[2] * 58);
      this.syncSunShadowAxesFromOffset();
    }
    this.atmosphereSkyColorTemp.set(dayState.hemiSkyColor);
    this.atmosphereGroundColorTemp.set(dayState.hemiGroundColor);
    this.hemisphereLight.color.copy(this.atmosphereSkyColorTemp);
    this.hemisphereLight.groundColor.copy(this.atmosphereGroundColorTemp);
    // 决策 #89：启用 SH16/SH9 Ambient Probe 后旧 HemisphereLight 必须严格保持 0，杜绝双重叠加抬灰
    this.hemisphereLight.intensity = this.ambientIblController
      ? 0
      : isInterior
        ? Math.max(0.88, dayState.hemiIntensity)
        : dayState.hemiIntensity;
    if (this.renderer && 'toneMappingExposure' in this.renderer) {
      this.renderer.toneMappingExposure = dayState.exposure;
    }
    this.ftWorldPipelineBridge?.syncDaytimeSky?.({
      sunDir: dayState.sunDir,
      skyBrightnessScale: dayState.skyBrightnessScale,
    });

    // 1.5) v0.4.0.0：推进 1-DC 枯草风动、池化点光源(<=4/3/2)与地上/地下互斥剔除（进地下室整块隐藏地上世界）
    if (this.light3aEnv) {
      this.light3aEnv.update({
        deltaSeconds,
        playerPos: this.simulation.player.position,
        chunkGroups: this.chunkGroups,
        basementGroup: this.basementAndCustomAssetsRenderer?.basementGroup || null,
        cloudShadowMounter: this.ftWorldPipelineBridge?.effectsV0330?.cloudShadowMounter || null,
        skyDomeMesh: this.ftWorldPipelineBridge?.skyMesh || null,
        ambientDust: this.ambientDustSystem?.points || null,
        opticsActive: Boolean(opticsSnap?.isActive),
        isInterior: Boolean(atmosphere?.activeBuildingId),
      });
      if (deltaSeconds > 0.0005 && deltaSeconds < 0.25) {
        const drsStep = this.light3aEnv.drsController.sampleFrameFps(1 / deltaSeconds);
        if (drsStep.changed) {
          this.setDrsScale(drsStep.scale);
        }
      }
    }

    // 2) 主角胸前微暖探照辅助光随滞回开关柔和渐亮/渐熄（降级为柔和扫光，不打刺眼白斑）
    const targetFlashlight = atmosphere.flashlightActive ? 1.45 : 0;
    this.currentFlashlightIntensity +=
      (targetFlashlight - this.currentFlashlightIntensity) * Math.min(1, deltaSeconds * 10);
    this.playerFlashlight.intensity = this.currentFlashlightIntensity;

    const player = this.simulation.player;
    const forwardX = Math.sin(player.facingYawRadians);
    const forwardZ = Math.cos(player.facingYawRadians);
    this.playerFlashlight.position.set(
      player.position.x + forwardX * 0.25,
      (player.position.y || 0) + 1.38,
      player.position.z + forwardZ * 0.25
    );
    this.playerFlashlight.target.position.set(
      player.position.x + forwardX * 7.5,
      (player.position.y || 0) + 0.8,
      player.position.z + forwardZ * 7.5
    );
    this.playerFlashlight.target.updateMatrixWorld();

    // 3) 驱动钢骨村屋顶消隐、防爆门/暗门旋开、东门解锁、15 处容器、动态篝火微粒与 NPC 真实待机动画
    if (this.steelboneVillageHandle) {
      this.steelboneVillageHandle.updateVisuals(
        this.elapsedSeconds,
        this.simulation,
        atmosphere,
        deltaSeconds,
        this.sharedVfxPool
      );
    }
    if (this.outerVillageInstancer) {
      this.outerVillageInstancer.update(deltaSeconds, this.camera);
    }

    // 4) 同步村外 4 区块 L3 警示油桶显隐与 1,0 远景张远三人剪影（SP-10 + v0.4.0.0 DC 按需裁剪）
    const playerLogical = this.simulation.getPlayerLogicalPosition?.() || this.simulation.player.position;
    const isSoulsMvpMode = Boolean(this.simulation.getSoulsMvpSnapshot?.()?.isSoulsMvpMode);
    for (const poiHandle of this.exteriorPoiHandles.values()) {
      poiHandle.syncBarrels(this.simulation.activeExplosiveBarrels);
      poiHandle.syncTravelerParty?.(this.elapsedSeconds, this.simulation.worldSave, {
        opticsActive: Boolean(opticsSnap?.isActive),
        playerLogicalPos: playerLogical,
        isSoulsMvpMode,
      });
    }

    // 5) v0.2.4.0：推进全村空中轻柔废土漂浮微尘（望远镜开镜自动降透明度至 0.12）
    if (this.ambientDustSystem) {
      const opticsSnap = this.simulation.getOpticsSnapshot?.();
      this.ambientDustSystem.update(deltaSeconds, this.simulation.player.position, {
        opticsActive: Boolean(opticsSnap?.isActive),
      });
    }
  }

  updatePlayerVisual(deltaSeconds) {
    const player = this.simulation.player;
    const animIntent = this.simulation.getPlayerAnimationIntent();
    this.playerRig.root.position.set(player.position.x, player.position.y, player.position.z);
    this.playerRig.root.rotation.y = player.facingYawRadians;

    // 决策 #67 模块 E：机甲驾驶态隐藏林川徒步肉身，完整展示真实 SM_Veh_Mech_01_Recon GLB（配稳重步态与武器后坐力反馈）
    const pilotingMech = Boolean(player.isPilotingMech);
    this.playerRig.mechExosuitGroup.visible = pilotingMech;
    if (pilotingMech) {
      this.playerRig.syntyRoot.visible = false;
      this.playerRig.proceduralBodyGroup.visible = false;
      this.playerRig.cloak.visible = false;
      const mSpeed = Math.hypot(player.velocity.x, player.velocity.z);
      const strideFreq = player.isSprinting ? 9.5 : 7.0;
      const isMechAtk =
        player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
        player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
      const atkKick = isMechAtk
        ? Math.sin(
            Math.min(1, player.actionElapsedSeconds / Math.max(0.1, player.actionDurationSeconds)) * Math.PI
          ) * -0.14
        : 0;
      this.playerRig.mechExosuitGroup.position.set(
        0,
        mSpeed > 0.25 ? Math.abs(Math.sin(this.elapsedSeconds * strideFreq)) * 0.11 : 0,
        atkKick
      );
      this.playerRig.mechExosuitGroup.rotation.set(
        mSpeed > 0.25 ? (player.isSprinting ? 0.08 : 0.04) : 0,
        mSpeed > 0.25 ? Math.sin(this.elapsedSeconds * strideFreq) * 0.045 : 0,
        mSpeed > 0.25 ? Math.cos(this.elapsedSeconds * strideFreq) * 0.025 : 0
      );
    } else {
      this.playerRig.syntyRoot.visible = Boolean(this.playerBoneActor);
      this.playerRig.proceduralBodyGroup.visible = !this.playerBoneActor;
      this.playerRig.cloak.visible = !this.playerBoneActor;
      this.playerRig.mechExosuitGroup.position.set(0, 0, 0);
      this.playerRig.mechExosuitGroup.rotation.set(0, 0, 0);

      // SP-38：souls_10min 初始徒手态隐藏手部双械；拾取撬棍/砍刀后按当前装备显式挂出对应武器
      const mvpSnap = this.simulation.getSoulsMvpSnapshot?.();
      let showRightWeapon = true;
      let showLeftWeapon = true;
      if (mvpSnap?.isSoulsMvpMode) {
        const activeId = mvpSnap.activeWeapon?.id || 'wep_bare_hands';
        if (activeId === 'wep_bare_hands') {
          showRightWeapon = false;
          showLeftWeapon = false;
        } else if (activeId === 'wep_scrap_crowbar') {
          showRightWeapon = false;
          showLeftWeapon = true;
        } else if (activeId === 'wep_spring_steel_machete') {
          showRightWeapon = true;
          showLeftWeapon = false;
        }
      }
      const handR = this.playerSocketAttachments.get('Socket_Hand_R');
      const handL = this.playerSocketAttachments.get('Socket_Hand_L');
      if (handR?.mesh) handR.mesh.visible = showRightWeapon;
      if (handL?.mesh) handL.mesh.visible = showLeftWeapon;
      if (this.playerRig.macheteBlade) this.playerRig.macheteBlade.visible = showRightWeapon;
      if (this.playerRig.pipeWrench) this.playerRig.pipeWrench.visible = showLeftWeapon;
    }

    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    if (this.playerBoneActor && !pilotingMech) {
      // 基于 SharedAssets 14+ 组零膝扭魂系动作库（Idle/Walk/Run/Sprint/Jump/AttackLight/AttackLight2/AttackHeavy/Roll/Climb/Fall/Land/HitReact/Death）
      // 驱动 GPU BoneTexture 多动作混合树，并与 SoulsCharacterController 标准化 animationIntent 100% 对齐。
      const isRolling = player.actionState === PLAYER_ACTION_STATES.ROLL;
      const isJumping = player.actionState === PLAYER_ACTION_STATES.JUMP;
      const isClimbing = player.actionState === PLAYER_ACTION_STATES.CLIMB;
      const isFalling = player.actionState === PLAYER_ACTION_STATES.FALL;
      const isLanding = player.actionState === PLAYER_ACTION_STATES.LAND;
      const isLightAttacking = player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT;
      const isHeavyAttacking = player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
      const isStaggered = player.actionState === PLAYER_ACTION_STATES.STAGGER;
      const isDead = player.actionState === PLAYER_ACTION_STATES.DEAD;
      const isSpecialAction =
        isRolling ||
        isJumping ||
        isClimbing ||
        isFalling ||
        isLanding ||
        isLightAttacking ||
        isHeavyAttacking ||
        isStaggered ||
        isDead;
      const isMoving = speed > 0.25 && !isSpecialAction;
      const isSprinting = isMoving && Boolean(player.isSprinting);
      const hasClip = (clipName) => this.playerBoneActor.getClipDurationSeconds(clipName) > 0;
      const activeLightClip =
        player.attackComboStep === 2 && hasClip('AttackLight2') ? 'AttackLight2' : 'AttackLight';

      const enteredNewAction =
        player.actionState !== this.previousPlayerActionState ||
        player.attackComboStep !== this.previousPlayerAttackComboStep ||
        player.actionElapsedSeconds < this.previousPlayerActionElapsedSeconds - 0.02;

      if (enteredNewAction) {
        if (isLightAttacking) this.playerBoneActor.setLayerPlayTime(activeLightClip, 0);
        if (isHeavyAttacking) this.playerBoneActor.setLayerPlayTime('AttackHeavy', 0);
        if (isRolling) this.playerBoneActor.setLayerPlayTime('Roll', 0);
        if (isJumping && hasClip('Jump')) this.playerBoneActor.setLayerPlayTime('Jump', 0);
        if (isLanding && hasClip('Land')) this.playerBoneActor.setLayerPlayTime('Land', 0);
        if (isStaggered) this.playerBoneActor.setLayerPlayTime('HitReact', 0);
        if (isDead) this.playerBoneActor.setLayerPlayTime('Death', 0);
      }
      this.previousPlayerActionState = player.actionState;
      this.previousPlayerAttackComboStep = player.attackComboStep;
      this.previousPlayerActionElapsedSeconds = player.actionElapsedSeconds;

      // v0.2.9.0：长按 Space 冲刺驱动 Sprint 剪辑、F 键起跳驱动 Jump 剪辑（缺失优雅回退 Run / Fall），保留原生 360° 前肩滚 Roll
      const targetWeights = {
        Idle: !isMoving && !isSpecialAction ? 1 : 0,
        Walk: isMoving && speed <= 4.2 ? 1 : 0,
        Run: isMoving && speed > 4.2 && !(isSprinting && hasClip('Sprint')) ? 1 : 0,
        Sprint: isSprinting && hasClip('Sprint') ? 1 : 0,
        AttackLight: isLightAttacking && activeLightClip === 'AttackLight' ? 1 : 0,
        AttackLight2: isLightAttacking && activeLightClip === 'AttackLight2' ? 1 : 0,
        AttackHeavy: isHeavyAttacking ? 1 : 0,
        Roll: isRolling ? 1 : 0,
        Climb: isClimbing && hasClip('Climb') ? 1 : 0,
        Jump: isJumping && hasClip('Jump') ? 1 : 0,
        Fall: (isFalling || (isJumping && !hasClip('Jump'))) && hasClip('Fall') ? 1 : 0,
        Land: isLanding && hasClip('Land') ? 1 : 0,
        HitReact: isStaggered ? 1 : 0,
        Death: isDead ? 1 : 0,
        CombatIdle: 0,
        Crouch: 0,
      };

      // 单次战斗/攀爬/下落动作首帧即干脆切入满权重，移动态保持柔和过渡
      const blendFadeRate = isSpecialAction ? 1 : Math.min(1, deltaSeconds * 12);
      for (const layer of this.playerBoneActor.blendState.layers) {
        const targetWeight = targetWeights[layer.clipName] ?? 0;
        const nextWeight =
          blendFadeRate >= 0.99 || Math.abs(targetWeight - layer.weight) < 0.015
            ? targetWeight
            : layer.weight + (targetWeight - layer.weight) * blendFadeRate;
        setBlendLayerWeight(this.playerBoneActor.blendState, layer.layerId, nextWeight);
      }

      // 将单次动作剪辑严格锁定到玩法状态时长，确保挥砍、翻滚与落地起止干净完整
      const syncClipToActionProgress = (clipName) => {
        const clipDuration = this.playerBoneActor.getClipDurationSeconds(clipName);
        if (clipDuration > 0 && player.actionDurationSeconds > 0.01) {
          const progress = Math.max(0, Math.min(1, player.actionElapsedSeconds / player.actionDurationSeconds));
          this.playerBoneActor.setLayerPlayTime(clipName, progress * clipDuration);
        }
      };

      this.playerBoneActor.setHitFlashWeight(
        isStaggered || player.postHitInvulnerabilitySeconds > 0.36 ? 0.78 : 0
      );
      this.playerBoneActor.update(deltaSeconds);

      if (isClimbing && hasClip('Climb')) {
        // 梯子攀爬严格按 SoulsCharacterController animationIntent.normalizedTime 驱动：上爬正播、下爬倒播、静止定帧！
        const climbDuration = this.playerBoneActor.getClipDurationSeconds('Climb');
        this.playerBoneActor.setLayerPlayTime('Climb', (animIntent.normalizedTime % 1) * climbDuration);
        this.playerBoneActor.syncUniformsNow();
      } else if (isLightAttacking) {
        syncClipToActionProgress(activeLightClip);
        this.playerBoneActor.syncUniformsNow();
      } else if (isHeavyAttacking) {
        syncClipToActionProgress('AttackHeavy');
        this.playerBoneActor.syncUniformsNow();
      } else if (isRolling) {
        syncClipToActionProgress('Roll');
        this.playerBoneActor.syncUniformsNow();
      } else if (isJumping && hasClip('Jump')) {
        syncClipToActionProgress('Jump');
        this.playerBoneActor.syncUniformsNow();
      } else if (isLanding && hasClip('Land')) {
        syncClipToActionProgress('Land');
        this.playerBoneActor.syncUniformsNow();
      } else if (isStaggered) {
        syncClipToActionProgress('HitReact');
        this.playerBoneActor.syncUniformsNow();
      }

      // SP-11 & PMD-03：翻滚期收抬背部暗红披风紧贴肩背且严格高于地面，杜绝翻滚披风插地与穿脊柱
      const backCloakAttachment = this.playerSocketAttachments.get('Socket_Back');
      if (backCloakAttachment) {
        const nextCloakMode = isRolling ? 'roll' : isMoving ? 'move' : 'idle';
        if (nextCloakMode !== this.lastCloakMode) {
          this.lastCloakMode = nextCloakMode;
          if (isRolling) {
            backCloakAttachment.updateSocketTransform({
              offset: [0.14, 0.04, 0],
              rotationDegrees: [0, -90, 0],
              scale: [0.76, 0.36, 0.76],
            });
          } else if (isMoving) {
            backCloakAttachment.updateSocketTransform({
              offset: [0.155, -0.24, 0],
              rotationDegrees: [0, -90, 0],
              scale: [1, 1, 1],
            });
          } else {
            backCloakAttachment.updateSocketTransform({
              offset: [0.145, -0.24, 0],
              rotationDegrees: [0, -90, 0],
              scale: [1, 1, 1],
            });
          }
        }
      }

      this.playerRig.bodyPivot.rotation.set(0, 0, 0);
      this.playerRig.bodyPivot.position.set(0, 0, 0);
    } else if (!pilotingMech && player.actionState === PLAYER_ACTION_STATES.JUMP) {
      // --no-commercial 程序化回退：起跳腾空收腿扬臂姿态
      this.playerRig.bodyPivot.rotation.set(0.1, 0, 0);
      this.playerRig.bodyPivot.position.y = 0;
      this.playerRig.rightArmPivot.rotation.x = -1.35;
      this.playerRig.leftArmPivot.rotation.x = -1.15;
      this.playerRig.leftLeg.rotation.x = -0.68;
      this.playerRig.rightLeg.rotation.x = 0.42;
    } else if (!pilotingMech && player.actionState === PLAYER_ACTION_STATES.CLIMB) {
      // --no-commercial 程序化回退：交替抓杠攀爬姿态（随 climbAnimPhase 驱动，停梯即定帧）
      const climbWave = Math.sin(player.climbAnimPhase * Math.PI * 2);
      this.playerRig.bodyPivot.rotation.set(0.08, 0, 0);
      this.playerRig.bodyPivot.position.y = 0;
      this.playerRig.rightArmPivot.rotation.x = -2.1 + climbWave * 0.55;
      this.playerRig.leftArmPivot.rotation.x = -2.1 - climbWave * 0.55;
      this.playerRig.leftLeg.rotation.x = -0.35 + climbWave * 0.45;
      this.playerRig.rightLeg.rotation.x = -0.35 - climbWave * 0.45;
    } else if (player.actionState === PLAYER_ACTION_STATES.FALL) {
      // --no-commercial 程序化回退：空中下落双臂张开微扬 + 屈膝
      this.playerRig.bodyPivot.rotation.set(-0.12, 0, 0);
      this.playerRig.bodyPivot.position.y = 0;
      this.playerRig.rightArmPivot.rotation.x = -1.65;
      this.playerRig.leftArmPivot.rotation.x = -1.55;
      this.playerRig.leftLeg.rotation.x = -0.42;
      this.playerRig.rightLeg.rotation.x = 0.25;
    } else if (player.actionState === PLAYER_ACTION_STATES.LAND) {
      // --no-commercial 程序化回退：触地屈膝缓冲起身
      const landT = Math.min(1, player.actionElapsedSeconds / Math.max(0.08, player.actionDurationSeconds));
      const crouch = Math.sin(landT * Math.PI);
      this.playerRig.bodyPivot.rotation.set(crouch * 0.25, 0, 0);
      this.playerRig.bodyPivot.position.y = -crouch * 0.22;
      this.playerRig.leftLeg.rotation.x = crouch * 0.35;
      this.playerRig.rightLeg.rotation.x = -crouch * 0.2;
    } else if (player.actionState === PLAYER_ACTION_STATES.ROLL) {
      const rollProgress = Math.min(1, player.actionElapsedSeconds / Math.max(0.1, player.actionDurationSeconds));
      this.playerRig.bodyPivot.rotation.x = rollProgress * Math.PI * 2;
      this.playerRig.bodyPivot.position.y = Math.sin(rollProgress * Math.PI) * 0.35;
    } else if (
      player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
      player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY
    ) {
      const swingProgress = Math.min(1, player.actionElapsedSeconds / Math.max(0.1, player.actionDurationSeconds));
      this.playerRig.bodyPivot.rotation.x = 0.14;
      this.playerRig.bodyPivot.position.y = 0;
      const swingAngle = -1.6 + swingProgress * 3.1;
      this.playerRig.rightArmPivot.rotation.x = swingAngle;
      this.playerRig.leftArmPivot.rotation.x = -swingAngle * 0.45;
    } else if (player.actionState === PLAYER_ACTION_STATES.DEAD) {
      this.playerRig.bodyPivot.rotation.x = -Math.PI * 0.48;
      this.playerRig.bodyPivot.position.y = 0.2;
    } else {
      this.playerRig.bodyPivot.rotation.x = 0;
      this.playerRig.bodyPivot.position.y = 0;
      const strideWave = speed > 0.2 ? Math.sin(this.elapsedSeconds * 11) * 0.58 : 0;
      this.playerRig.leftLeg.rotation.x = strideWave;
      this.playerRig.rightLeg.rotation.x = -strideWave;
      this.playerRig.rightArmPivot.rotation.x = -strideWave * 0.45 - 0.15;
      this.playerRig.leftArmPivot.rotation.x = strideWave * 0.45 - 0.15;
      this.playerRig.cloak.rotation.x = 0.14 + (speed > 0.2 ? 0.24 + Math.sin(this.elapsedSeconds * 9) * 0.08 : 0);
    }

    // v0.4.0.0 & SP-47：商业真 3D 与 --no-commercial 程序化主角统一驱动 UE5 手感四件套与 Two-Bone Foot IK（群怪严格 0 CPU IK）
    if (this.ue5Feel && !pilotingMech) {
      const act = player.actionState;
      const isSpecialAct =
        act === PLAYER_ACTION_STATES.ROLL ||
        act === PLAYER_ACTION_STATES.CLIMB ||
        act === PLAYER_ACTION_STATES.JUMP ||
        act === PLAYER_ACTION_STATES.FALL ||
        act === PLAYER_ACTION_STATES.LAND ||
        act === PLAYER_ACTION_STATES.ATTACK_LIGHT ||
        act === PLAYER_ACTION_STATES.ATTACK_HEAVY ||
        act === PLAYER_ACTION_STATES.DEAD;
      const feelStep = this.ue5Feel.stepFrame({
        deltaSeconds,
        playerPosition: player.position,
        playerVelocity: player.velocity,
        facingYawRadians: player.facingYawRadians,
        cameraYawRadians: this.cameraOrbitYawRadians,
        isSprinting: Boolean(player.isSprinting),
        isLockedOn: Boolean(player.lockedEnemySpawnId),
        inBasement: (player.position?.y || 0) <= -3.0,
        isInterior: Boolean(this.simulation.getAtmosphereSnapshot?.()?.activeBuildingId),
        isGrounded: act !== PLAYER_ACTION_STATES.JUMP && act !== PLAYER_ACTION_STATES.FALL,
        isClimbing: act === PLAYER_ACTION_STATES.CLIMB,
        isRolling: act === PLAYER_ACTION_STATES.ROLL,
      });
      if (!isSpecialAct) {
        const visualY = (feelStep.visualMeshOffsetY || 0) + (feelStep.pelvisOffsetY || 0) * 0.35;
        this.playerRig.bodyPivot.position.set(0, Math.max(-0.22, Math.min(0.25, visualY)), 0);
        // v0.4.1.0（决策 #84 根治 #4）：断开非锁怪态 cameraYaw 与 rootYawOffsetRad 对主角 Y 轴的拉扯冲突；
        // 主角朝向仅由移动方向平滑驱动（静止时旋转相机 360° 主角 Y 轴严格纹丝不动，彻底消除 Y 轴抽搐）
        this.playerRig.bodyPivot.rotation.set(
          (feelStep.leanPitchRad || 0) * 0.65,
          0,
          (feelStep.leanRollRad || 0) * 0.7
        );
      } else {
        this.playerRig.bodyPivot.rotation.y = 0;
      }
    }

    // 锁定光环
    const lockedEnemy = player.lockedEnemySpawnId
      ? this.simulation.activeEnemies.get(player.lockedEnemySpawnId)
      : null;
    if (lockedEnemy && lockedEnemy.state !== ENEMY_COMBAT_STATES.DEAD) {
      this.lockOnReticle.visible = true;
      this.lockOnReticle.position.set(lockedEnemy.position.x, 0.1, lockedEnemy.position.z);
      this.lockOnReticle.rotation.z = this.elapsedSeconds * 2.4;
    } else {
      this.lockOnReticle.visible = false;
    }
  }

  /**
   * 决策 #38 反馈 #4：强制清零单个敌怪的全部受击闪白 Uniform（独立做旧材质 + Forma 独立做旧材质 + BoneTexture），彻底消除死后全白卡死。
   */
  clearEnemyVisualHitFlash(visual) {
    if (!visual) return;
    const resetCtrl = (ctrl) => {
      if (!ctrl) return;
      ctrl.triggerHitFlash?.(0, 0.04);
      ctrl.update?.(0.1);
      ctrl.setParams?.({ hitFlash: 0 });
    };
    resetCtrl(visual.weatheringController);
    resetCtrl(visual.formaWeatheringController);
    visual.boneActor?.setHitFlashWeight?.(0);
  }

  /**
   * 热应用 weapons.prefab.json 武器挂点参数（供启动加载与 FTEditor Prefab 舞台实时微调写回）。
   */
  applyWeaponPrefabConfig(weaponsConfig) {
    if (!weaponsConfig || typeof weaponsConfig !== 'object') return;
    this.weaponsPrefabConfig = weaponsConfig;
    const weapons = weaponsConfig.weapons || {};
    for (const weaponSpec of Object.values(weapons)) {
      const socketId = weaponSpec?.socketId;
      if (!socketId) continue;
      const nextTransform = {
        offset: weaponSpec.offset,
        rotationDegrees: weaponSpec.rotationDegrees,
        scale: weaponSpec.scale,
      };
      this.playerSocketRegistry?.updateSocketTransform?.(socketId, nextTransform);
      const attachment = this.playerSocketAttachments?.get?.(socketId);
      attachment?.updateSocketTransform?.(nextTransform);
    }
  }

  /**
   * 热应用 steelbone_village.scene.json 场景可调节点配置（含东大门与 9 段四面围合边界 PERIM_*）。
   */
  applySceneConfig(sceneConfig) {
    if (!sceneConfig || typeof sceneConfig !== 'object') return;
    this.sceneConfig = sceneConfig;
    if (sceneConfig.eastExitGate) {
      this.updateEastExitGateTransform(sceneConfig.eastExitGate);
    }
    if (Array.isArray(sceneConfig.objects)) {
      this.simulation.applySceneConfigObjects?.(sceneConfig.objects);
      for (const obj of sceneConfig.objects) {
        if (obj?.id && obj.id.startsWith('PERIM_')) {
          this.updatePerimeterSegmentTransform(obj.id, {
            position: obj.transform?.position,
            rotationDegrees: obj.transform?.rotationDeg,
            scale: obj.transform?.scale,
          });
        }
      }
    }
  }

  updateEastExitGateTransform(transformSpec) {
    if (!transformSpec) return;
    this.steelboneVillageHandle?.setEastExitGateTransform?.(transformSpec);
  }

  updatePerimeterSegmentTransform(segmentId, transformSpec, baseSize = null) {
    if (!segmentId || !transformSpec) return;
    this.steelboneVillageHandle?.setPerimeterSegmentTransform?.(segmentId, transformSpec);
    this.simulation.buildingSystem?.updatePerimeterSegmentTransform?.(segmentId, transformSpec, baseSize);
  }

  /**
   * 供 FTEngine/world-overhead-ui 使用的零 GC 相机投影快照（复用单例 Matrix4 与 Vector3）。
   */
  getCameraViewProjectionState() {
    this.camera.updateMatrixWorld();
    this.overheadViewProjMatrix.multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse
    );
    this.camera.getWorldDirection(this.overheadCameraForward);
    this.overheadCameraPos.x = this.camera.position.x;
    this.overheadCameraPos.y = this.camera.position.y;
    this.overheadCameraPos.z = this.camera.position.z;
    this.overheadForwardPlain.x = this.overheadCameraForward.x;
    this.overheadForwardPlain.y = this.overheadCameraForward.y;
    this.overheadForwardPlain.z = this.overheadCameraForward.z;
    return {
      viewProjMatrix: this.overheadViewProjMatrix.elements,
      cameraPos: this.overheadCameraPos,
      cameraForward: this.overheadForwardPlain,
      viewportWidth: this.canvasElement?.clientWidth || window.innerWidth || 1280,
      viewportHeight: this.canvasElement?.clientHeight || window.innerHeight || 800,
    };
  }

  updateEnemyVisuals(deltaSeconds = 0.016) {
    for (const [enemyId, visual] of this.enemyVisuals.entries()) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (!enemy) {
        visual.root.visible = false;
        continue;
      }

      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        visual.root.visible = enemy.stateElapsedSeconds < 2.2;
        // 决策 #38 反馈 #4：确保阵亡态持续归零独立材质 uHitFlash=0.0 并熄灭发光目镜，呈现暗灰废土金属而非全白
        this.clearEnemyVisualHitFlash(visual);
        visual.bodyMaterial.color.copy(visual.baseBodyColor).multiplyScalar(0.55);
        visual.visorMaterial.color.setHex(0x1f2429);
        visual.visorMaterial.emissive.setHex(0x000000);
        if (visual.boneActor) {
          if (visual.previousEnemyState !== ENEMY_COMBAT_STATES.DEAD) {
            visual.boneActor.setLayerPlayTime('Death', 0);
            visual.previousEnemyState = ENEMY_COMBAT_STATES.DEAD;
          }
          visual.root.rotation.x = 0;
          visual.root.position.set(enemy.position.x, 0, enemy.position.z);
          for (const layer of visual.boneActor.blendState.layers) {
            setBlendLayerWeight(visual.boneActor.blendState, layer.layerId, layer.clipName === 'Death' ? 1 : 0);
          }
          visual.boneActor.setHitFlashWeight(0);
          visual.boneActor.update(deltaSeconds);
        } else {
          visual.root.rotation.x = -Math.PI * 0.46;
          visual.root.position.set(enemy.position.x, 0.25, enemy.position.z);
        }
        continue;
      }

      visual.root.visible = true;
      const baseEnemyY = Number(enemy.position.y || 0);
      const vitalMotion = computeEnemyVitalMotion({
        enemyId,
        state: enemy.state,
        elapsedSeconds: this.elapsedSeconds,
        stateElapsedSeconds: enemy.stateElapsedSeconds || 0,
        isQuadrupedHound: Boolean(enemy.isQuadrupedHound),
        isArmoredMechBot: Boolean(enemy.isArmoredMechBot),
        isRadiationRoach: Boolean(enemy.isRadiationRoach),
        isBoss: Boolean(enemy.isBoss),
        hasBoneActor: Boolean(visual.boneActor),
      });
      visual.root.position.set(enemy.position.x, baseEnemyY + vitalMotion.bobY, enemy.position.z);
      visual.root.rotation.set(
        vitalMotion.pitchX,
        enemy.facingYawRadians + vitalMotion.yawOffset,
        vitalMotion.rollZ
      );
      visual.root.scale.set(vitalMotion.scaleXZ, vitalMotion.scaleY, vitalMotion.scaleXZ);
      visual.weatheringController?.update(deltaSeconds);
      visual.formaWeatheringController?.update(deltaSeconds);

      if (visual.boneActor) {
        const isChasing = enemy.state === ENEMY_COMBAT_STATES.CHASE;
        const isPatrolling = enemy.state === ENEMY_COMBAT_STATES.PATROL;
        const isAttacking =
          enemy.state === ENEMY_COMBAT_STATES.ATTACK_WINDUP ||
          enemy.state === ENEMY_COMBAT_STATES.ATTACK_ACTIVE;
        const isStaggered = enemy.state === ENEMY_COMBAT_STATES.STAGGERED;
        const attackClipName = enemy.isBoss ? 'AttackHeavy' : 'AttackLight';

        if (visual.previousEnemyState !== enemy.state) {
          if (enemy.state === ENEMY_COMBAT_STATES.ATTACK_WINDUP) {
            visual.boneActor.setLayerPlayTime(attackClipName, 0);
          } else if (isStaggered) {
            visual.boneActor.setLayerPlayTime('HitReact', 0);
          }
          visual.previousEnemyState = enemy.state;
        }

        const enemyTargetWeights = {
          Idle: !isChasing && !isPatrolling && !isAttacking && !isStaggered ? 1 : 0,
          Walk: isPatrolling ? 1 : 0,
          Run: isChasing ? 1 : 0,
          AttackLight: isAttacking && !enemy.isBoss ? 1 : 0,
          AttackHeavy: isAttacking && enemy.isBoss ? 1 : 0,
          HitReact: isStaggered ? 1 : 0,
          Death: 0,
        };
        for (const layer of visual.boneActor.blendState.layers) {
          setBlendLayerWeight(
            visual.boneActor.blendState,
            layer.layerId,
            enemyTargetWeights[layer.clipName] ?? 0
          );
        }

        visual.boneActor.setHitFlashWeight(
          enemy.hitFlashSeconds > 0 || isStaggered ? 0.85 : 0
        );
        visual.boneActor.update(deltaSeconds);

        if (isAttacking) {
          const attackDuration = Math.max(0.15, enemy.attackWindupSeconds + enemy.attackActiveSeconds);
          const elapsed =
            enemy.state === ENEMY_COMBAT_STATES.ATTACK_ACTIVE
              ? enemy.attackWindupSeconds + enemy.stateElapsedSeconds
              : enemy.stateElapsedSeconds;
          const clipDuration = visual.boneActor.getClipDurationSeconds(attackClipName);
          if (clipDuration > 0) {
            visual.boneActor.setLayerPlayTime(
              attackClipName,
              Math.max(0, Math.min(1, elapsed / attackDuration)) * clipDuration
            );
            visual.boneActor.syncUniformsNow();
          }
        } else if (isStaggered) {
          const clipDuration = visual.boneActor.getClipDurationSeconds('HitReact');
          if (clipDuration > 0 && enemy.staggerDurationSeconds > 0.05) {
            visual.boneActor.setLayerPlayTime(
              'HitReact',
              Math.max(0, Math.min(1, enemy.stateElapsedSeconds / enemy.staggerDurationSeconds)) * clipDuration
            );
            visual.boneActor.syncUniformsNow();
          }
        }
      }

      // 对应《废土中的正义》天启视觉锚点：常态霓虹蓝，蓄力前摇警示红，受击瞬白闪光
      if (enemy.hitFlashSeconds > 0 || enemy.state === ENEMY_COMBAT_STATES.STAGGERED) {
        visual.bodyMaterial.color.setHex(0xf4f4f4);
        visual.visorMaterial.color.setHex(0xffffff);
        visual.visorMaterial.emissive.setHex(0xffffff);
      } else if (enemy.state === ENEMY_COMBAT_STATES.ATTACK_WINDUP) {
        visual.bodyMaterial.color.copy(visual.baseBodyColor);
        visual.visorMaterial.color.setHex(0xff281e);
        visual.visorMaterial.emissive.setHex(0xff2216);
      } else if (enemy.state === ENEMY_COMBAT_STATES.ATTACK_ACTIVE) {
        visual.bodyMaterial.color.setHex(0xff8c1a);
        visual.visorMaterial.color.setHex(0xff381e);
        visual.visorMaterial.emissive.setHex(0xff5512);
      } else {
        visual.bodyMaterial.color.copy(visual.baseBodyColor);
        visual.visorMaterial.color.setHex(0x29a8ff);
        visual.visorMaterial.emissive.setHex(0x1680d8);
      }

      // 决策 #100 根治 #3：全敌怪生动肢体摆动（Idle 呼吸戒备微晃 / Patrol & Chase 活力步伐 / Windup 蓄势 / Active 扑杀，绝不僵成木雕）
      for (let partIndex = 0; partIndex < visual.animatedParts.length; partIndex += 1) {
        const part = visual.animatedParts[partIndex];
        part.rotation.x = partIndex % 2 === 0 ? vitalMotion.limbSwing : -vitalMotion.limbSwing;
        if (partIndex === 0) {
          part.rotation.z = vitalMotion.rollZ * 0.6;
        }
      }
    }
  }

  updateScavengeBeacons() {
    for (const [nodeId, visual] of this.scavengeVisuals.entries()) {
      const node = this.simulation.activeScavengeNodes.get(nodeId);
      if (!node) {
        continue;
      }
      visual.group.position.set(node.position.x, 0, node.position.z);
      visual.beacon.visible = !node.isLooted;
      if (!node.isLooted) {
        visual.beacon.rotation.y = this.elapsedSeconds * 2.2;
        visual.beacon.position.y = 1.48 + Math.sin(this.elapsedSeconds * 3.5) * 0.14;
      }
    }
  }

  updateVfxPools(deltaSeconds) {
    const dummyMatrix = this.vfxTempMatrix;
    const dummyScale = this.vfxTempScale;
    const dummyQuaternion = this.vfxTempQuat;
    const tempDir = this.vfxTempDir;
    const zAxis = this.vfxZAxis;
    const pool = this.sparkPool;

    let aliveSparkCount = 0;
    for (let index = 0; index < SPARK_POOL_CAPACITY; index += 1) {
      const particle = pool.particles[index];
      if (!particle.alive) {
        continue;
      }
      particle.ageSeconds += deltaSeconds;
      if (particle.ageSeconds >= particle.lifetimeSeconds) {
        particle.alive = false;
        dummyMatrix.makeScale(0, 0, 0);
        pool.mesh.setMatrixAt(index, dummyMatrix);
        continue;
      }
      aliveSparkCount += 1;

      particle.velocity.y -= 13.5 * deltaSeconds;
      particle.position.addScaledVector(particle.velocity, deltaSeconds);
      const fadeRatio = 1 - particle.ageSeconds / particle.lifetimeSeconds;
      const velSpeed = particle.velocity.length();
      if (velSpeed > 0.05) {
        tempDir.copy(particle.velocity).multiplyScalar(1 / velSpeed);
        dummyQuaternion.setFromUnitVectors(zAxis, tempDir);
      } else {
        dummyQuaternion.identity();
      }
      const radiusScale = particle.scale * (0.45 + fadeRatio * 0.65);
      const streakLength = Math.max(0.16, Math.min(0.58, velSpeed * 0.055)) * fadeRatio;
      dummyScale.set(radiusScale, radiusScale, streakLength);
      dummyMatrix.compose(particle.position, dummyQuaternion, dummyScale);
      pool.mesh.setMatrixAt(index, dummyMatrix);
    }
    pool.mesh.visible = aliveSparkCount > 0;
    if (aliveSparkCount > 0) {
      pool.mesh.instanceMatrix.needsUpdate = true;
    }

    for (const slot of this.slashArcPool.slots) {
      if (!slot.alive) continue;
      slot.ageSeconds += deltaSeconds;
      if (slot.ageSeconds >= slot.lifetimeSeconds) {
        slot.alive = false;
        slot.mesh.visible = false;
      } else {
        const progress = slot.ageSeconds / slot.lifetimeSeconds;
        slot.material.uniforms.uProgress.value = progress;
        slot.material.uniforms.uOpacity.value = Math.pow(1 - progress, 1.35) * 0.88;
        slot.mesh.scale.setScalar(slot.baseScale * (1 + progress * 0.22));
      }
    }

    for (const slot of this.shockwaveRingPool.slots) {
      if (!slot.alive) continue;
      slot.ageSeconds += deltaSeconds;
      if (slot.ageSeconds >= slot.lifetimeSeconds) {
        slot.alive = false;
        slot.mesh.visible = false;
      } else {
        const progress = slot.ageSeconds / slot.lifetimeSeconds;
        const eased = 1 - Math.pow(1 - progress, 2.2);
        slot.mesh.scale.setScalar(0.55 + eased * slot.maxRadius);
        slot.material.uniforms.uProgress.value = progress;
        slot.material.uniforms.uOpacity.value = Math.pow(1 - progress, 1.45) * 0.86;
      }
    }

    // 同步推进 FTEngine SharedVfxPool（全预分配零运行时分配；空载自动隐藏省 3 DC）
    if (this.sharedVfxPool && this.sharedVfxMount) {
      this.sharedVfxPool.update(deltaSeconds);
      const stats = this.sharedVfxPool.getStats?.();
      const anyActive =
        !stats ||
        (stats.activeSparks || 0) +
          (stats.activeDebris || 0) +
          (stats.activeSmoke || 0) +
          (stats.activeBeams || 0) +
          (stats.activeRings || 0) >
          0;
      if (this.sharedVfxMount.group) {
        this.sharedVfxMount.group.visible = anyActive;
      }
      if (anyActive) {
        this.sharedVfxMount.sync();
      }
    }
  }

  updateCameraWithMicroShake(deltaSeconds) {
    const playerPos = this.simulation.player.position;
    const atmosphere = this.simulation.getAtmosphereSnapshot();
    const optics = this.simulation.getOpticsSnapshot();

    // 1) 望远镜光学变焦模式（1×/2.5×/5×）：切换至无遮挡眼平观测位并由 OpticsSpotterRig 阻尼驱动 FOV
    if (optics?.isActive) {
      const eyeX = playerPos.x;
      const eyeY = (playerPos.y || 0) + 1.68;
      const eyeZ = playerPos.z;
      const forward = this.getCameraForwardDirection();
      this.camera.position.set(eyeX, eyeY, eyeZ);
      this.camera.lookAt(eyeX + forward.x * 40, eyeY + forward.y * 40, eyeZ + forward.z * 40);
      if (Math.abs(this.camera.fov - optics.currentFovDegrees) > 0.05) {
        this.camera.fov = optics.currentFovDegrees;
        this.camera.updateProjectionMatrix();
      }
      this.playerRig.root.visible = false;
      return;
    }
    this.playerRig.root.visible = true;

    // 2) 常规背后第三人称视角：SoulsCameraRig 单段权威 32B BLAS 弹簧臂 + CameraComfortGuard 四项舒适度保护
    const mountKey = this.simulation.player.isPilotingMech ? 'mech' : 'on_foot';
    if (mountKey !== this.activeCameraMountKey) {
      this.activeCameraMountKey = mountKey;
      if (mountKey === 'mech') {
        this.soulsCameraRig.setMountState({
          pivotHeight: CAMERA_COMFORT_DEFAULTS.mechPivotHeightMeters,
          distance: CAMERA_COMFORT_DEFAULTS.mechDefaultDistanceMeters,
          minDistance: CAMERA_COMFORT_DEFAULTS.mechMinDistanceMeters,
          maxDistance: CAMERA_COMFORT_DEFAULTS.mechMaxDistanceMeters,
          shoulderOffset: 0,
          fovDegrees: 58,
        });
      } else {
        this.soulsCameraRig.setMountState({
          pivotHeight: CAMERA_COMFORT_DEFAULTS.onFootPivotHeightMeters,
          distance: CAMERA_COMFORT_DEFAULTS.onFootDefaultDistanceMeters,
          minDistance: CAMERA_COMFORT_DEFAULTS.onFootMinDistanceMeters,
          maxDistance: CAMERA_COMFORT_DEFAULTS.onFootMaxDistanceMeters,
          shoulderOffset: 0,
          fovDegrees: 54,
        });
      }
    }

    // 摄影机 #4a：拉近距离（<3.2m）时动态柔和收敛最大俯角，防低头只见头顶
    const curDesiredDist = this.soulsCameraRig.getDesiredDistance();
    const dynamicMaxPitch = computeCloseZoomMaxPitchRadians(
      curDesiredDist,
      CAMERA_COMFORT_DEFAULTS.baseMaxPitchRadians
    );
    if (this.cameraOrbitPitchRadians > dynamicMaxPitch) {
      this.cameraOrbitPitchRadians = dynamicMaxPitch;
    }

    // v0.4.1.0（决策 #84 根治 #5）：全面接入 FTEngine v0.6.1.0 艾尔登法环锁怪相机
    // （软追踪角速度上限 3.2 rad/s、近身 <=2.2m 防甩头衰减、3.2m 巨鼠 Boss 俯仰自适应双人安全框、轻推切靶、脱锁零跳变）
    const lockedId = this.simulation.player.lockedEnemySpawnId;
    const lockOnCandidates = this.collectLockOnCandidates();
    const rigDiagBefore = this.soulsCameraRig.getDiagnostics?.() || null;
    if (lockedId) {
      const matched = lockOnCandidates.find((c) => String(c.id) === String(lockedId)) || null;
      if (matched && String(rigDiagBefore?.lockedTargetId || '') !== String(lockedId)) {
        // 先确保自由态位置/朝向同步到当前玩家，随后按精确目标锁定
        this.soulsCameraRig.releaseLockOn?.('switch_sync');
        let acq = this.soulsCameraRig.acquireLockOn?.([matched]);
        if (!acq) {
          const toYaw = Math.atan2(matched.position.x - playerPos.x, matched.position.z - playerPos.z);
          this.soulsCameraRig.setOrbitAngles(toYaw, this.cameraOrbitPitchRadians, true);
          this.soulsCameraRig.update({
            deltaSeconds: 0.001,
            targetPosition: playerPos,
            instant: true,
          });
          this.soulsCameraRig.acquireLockOn?.([matched]);
        }
      } else if (!matched && rigDiagBefore?.lockOnActive) {
        const rel = this.soulsCameraRig.releaseLockOn?.('target_gone');
        if (rel) {
          this.cameraOrbitYawRadians = rel.yawRad + Math.PI;
          this.cameraOrbitPitchRadians = rel.pitchRad;
        }
      }
    } else if (rigDiagBefore?.lockOnActive) {
      const rel = this.soulsCameraRig.releaseLockOn?.('sim_unlocked');
      if (rel) {
        this.cameraOrbitYawRadians = rel.yawRad + Math.PI;
        this.cameraOrbitPitchRadians = rel.pitchRad;
      }
    }

    const isRigLockedOn = Boolean(this.soulsCameraRig.getDiagnostics?.()?.lockOnActive);
    if (!isRigLockedOn) {
      this.soulsCameraRig.setOrbitAngles(this.cameraOrbitYawRadians, this.cameraOrbitPitchRadians, true);
    }

    const prevX = this.cameraTargetScratch.x;
    const prevY = this.cameraTargetScratch.y;
    const prevZ = this.cameraTargetScratch.z;
    this.cameraTargetScratch.x = playerPos.x;
    this.cameraTargetScratch.y = playerPos.y || 0;
    this.cameraTargetScratch.z = playerPos.z;
    const teleportJumpSq =
      (this.cameraTargetScratch.x - prevX) ** 2 +
      (this.cameraTargetScratch.y - prevY) ** 2 +
      (this.cameraTargetScratch.z - prevZ) ** 2;
    const shouldInstantSnap = teleportJumpSq > 2.25;

    const inBasement = (playerPos.y || 0) <= -3.0;
    const buildings = this.simulation.buildingSystem?.buildings || null;
    const activeCeilingY = inBasement
      ? BASEMENT_ARENA_BOUNDS.ceilingY
      : findEnclosingBuildingCeilingY(
          playerPos,
          buildings,
          CAMERA_COMFORT_DEFAULTS.doorwayCeilingMarginMeters
        );
    const engineCeilingY = activeCeilingY !== null ? activeCeilingY - 0.08 : null;
    if (!this._boundCameraGroundSampler) {
      this._boundCameraGroundSampler = (x, z) => {
        const py = this.simulation.player?.position?.y || 0;
        if (py <= -3.0) return BASEMENT_ARENA_BOUNDS.floorY;
        const refY = py + 1.24;
        return this.simulation.buildingSystem?.resolveWalkableFloorY
          ? this.simulation.buildingSystem.resolveWalkableFloorY(x, z, refY)
          : 0;
      };
    }

    const poseView = this.soulsCameraRig.update({
      deltaSeconds,
      targetPosition: this.cameraTargetScratch,
      lockOnCandidates,
      isInterior: Boolean(atmosphere?.activeBuildingId || inBasement),
      instant: shouldInstantSnap,
      ceilingHeightMeters: engineCeilingY,
      groundHeightSampler: this._boundCameraGroundSampler,
    });
    this.lastCameraPoseSnapshot = poseView;

    // 锁怪运行期间持续将求解角写回 cameraOrbitYaw/Pitch，确保随时脱锁严格 0° 跳变
    if (this.soulsCameraRig.getDiagnostics?.()?.lockOnActive) {
      const forwardX = poseView.target.x - poseView.position.x;
      const forwardZ = poseView.target.z - poseView.position.z;
      const horiz = Math.hypot(forwardX, forwardZ);
      if (horiz > 1e-4) {
        this.cameraOrbitYawRadians = Math.atan2(forwardX, forwardZ);
        this.cameraOrbitPitchRadians = Math.max(
          CAMERA_COMFORT_DEFAULTS.baseMinPitchRadians,
          Math.min(
            CAMERA_COMFORT_DEFAULTS.baseMaxPitchRadians,
            Math.atan2(poseView.position.y - poseView.target.y, horiz)
          )
        );
      }
    }

    // 同步 SoulsCameraRig 权威位姿至 Three.js 相机
    this.cameraLookCurrent.set(poseView.target.x, poseView.target.y, poseView.target.z);
    this.soulsCameraRig.syncToThreeCamera(this.camera);

    // B01 20m×20m×5.8m 宽阔地下室边界硬夹紧防出界
    if (inBasement) {
      this.camera.position.x = Math.max(
        BASEMENT_ARENA_BOUNDS.minX + 0.65,
        Math.min(BASEMENT_ARENA_BOUNDS.maxX - 0.65, this.camera.position.x)
      );
      this.camera.position.z = Math.max(
        BASEMENT_ARENA_BOUNDS.minZ + 0.65,
        Math.min(BASEMENT_ARENA_BOUNDS.maxZ - 0.65, this.camera.position.z)
      );
      this.camera.position.y = Math.max(
        BASEMENT_ARENA_BOUNDS.floorY + 0.65,
        Math.min(BASEMENT_ARENA_BOUNDS.ceilingY - 0.45, this.camera.position.y)
      );
    }

    // 刷新世界矩阵与视距，确保本帧 SkyDome / 3D SDF / PostProcess / Overhead UI 100% 同步零残影
    this.camera.lookAt(this.cameraLookCurrent);
    this.camera.updateMatrixWorld(true);
    this.cameraDistanceMeters = this.camera.position.distanceTo(this.cameraLookCurrent);

    // 应用 SoulsCameraRig 求解出的 IGN 屏门 Dither 透明度至全部主角注册材质（永保 depthWrite=true）
    this.ftWorldPipelineBridge?.applyPlayerDitherOpacity(poseView.playerFadeOpacity);

    // SP-51：近墙拉近相机 (<1.15m) 或触发 Dither (<0.55) 时直接隐去双面红披风 Socket_Cape，彻底根治红幕糊屏，拉远后无缝恢复
    const showCape = resolvePlayerCapeVisibility({
      cameraDistanceMeters: this.cameraDistanceMeters,
      ditherOpacity: poseView.playerFadeOpacity,
    });
    if (Array.isArray(this.heroCapeMeshes)) {
      for (let ci = 0; ci < this.heroCapeMeshes.length; ci += 1) {
        const capeMesh = this.heroCapeMeshes[ci];
        if (capeMesh) capeMesh.visible = showCape;
      }
    }
    if (this.playerRig?.cloak) {
      this.playerRig.cloak.visible = showCape;
    }

    // 仅极端贴脸 (<0.38m) 时硬隐藏，[0.38m~0.90m] 区间完全交给 IGN 屏门 Dither 平滑淡出（depthWrite=true）
    this.playerRig.root.visible = this.cameraDistanceMeters >= 0.38;
  }

  getRenderMetrics() {
    const camSnap = this.followCamera?.getSnapshot() || null;
    const poseSnap = this.soulsCameraRig?.getPoseSnapshot?.() || null;
    const rigDiag = this.soulsCameraRig?.getDiagnostics?.() || null;
    const worldPipeline = this.ftWorldPipelineBridge?.getDiagnostics?.() || null;
    const fx = this.ftWorldPipelineBridge?.effectsV0330;
    const postLast = fx?.postComposer?.enabled ? fx.postComposer.getDiagnostics()?.lastRender : null;
    const reportedDrawCalls =
      postLast && postLast.sceneDrawCalls > 0
        ? postLast.totalDrawCalls || postLast.sceneDrawCalls + (postLast.drawCalls || 0)
        : this.renderer.info.render.calls;
    const reportedTriangles =
      postLast && postLast.sceneTriangles > 0
        ? postLast.sceneTriangles
        : this.renderer.info.render.triangles;
    return {
      drawCalls: reportedDrawCalls,
      triangles: reportedTriangles,
      vertices: reportedTriangles * 3,
      programs: this.renderer.info?.programs?.length || 0,
      geometries: this.renderer.info?.memory?.geometries || 0,
      textures: this.renderer.info?.memory?.textures || 0,
      gpuTimerMeasured: Boolean(this.gpuFrameTimer?.hasMeasuredSample),
      gpuFrameMs: this.gpuFrameTimer?.hasMeasuredSample
        ? this.gpuFrameTimer.lastGpuMs
        : Number(postLast?.gpuMs || 0),
      cssWidth: this.baseViewportWidth,
      cssHeight: this.baseViewportHeight,
      physWidth: this.physicalViewportWidth,
      physHeight: this.physicalViewportHeight,
      dpr: this.basePixelRatio,
      drsScale: this.currentDrsScale,
      shadowMapSize: this.sunShadowMapSize || 2048,
      mechRealModelLoaded: this.mechRealModelLoaded,
      loadedChunkVisuals: this.chunkGroups.size,
      totalVfxBursts: this.totalVfxBursts,
      totalShakeTriggers: this.totalShakeTriggers,
      syntyLoaded: this.syntyCatalog.hasSyntyAssets,
      soulsActionPackLoaded: this.syntyCatalog.hasSharedSoulsAnims,
      sharedVillageAssets: this.sharedVillageAssets.getSummary(),
      syntySceneKit: this.syntySceneKitMount?.getDiagnostics?.() || null,
      ftPbr: this.ftPbrAndAnim?.pbrAdapter?.getDiagnostics?.() || null,
      animStats: this.ftPbrAndAnim?.getAnimStats?.() || null,
      steelboneInstancedBatches: this.steelboneVillageHandle
        ? {
            batches: this.steelboneVillageHandle.staticInstancedBatchCount,
            instances: this.steelboneVillageHandle.staticInstancedInstanceCount,
          }
        : null,
      boneTextureSummary: this.syntyCatalog.getBoneTextureSummary(),
      vfxPoolAudit: this.sharedVfxMount?.getMemoryAudit?.() || null,
      vfxPoolStats: this.sharedVfxPool?.getStats?.() || null,
      ambientDustStats: this.ambientDustSystem?.getStats?.() || null,
      indoorLampCount: this.steelboneVillageHandle?.indoorLampCount ?? 0,
      perimeterSegmentCount: this.steelboneVillageHandle?.perimeterVisualGroups?.size ?? 0,
      gpuDrivenProbe: this.gpuDrivenProbe || null,
      activeTextureUnits: worldPipeline?.activeTextureUnits ?? 0,
      worldPipeline,
      lightingSnapshot: {
        sunIntensity: this.sunLight.intensity,
        hemiIntensity: this.hemisphereLight.intensity,
        fogNear: this.scene.fog?.near ?? 42,
        fogFar: this.scene.fog?.far ?? 175,
        fogDensity: this.scene.fog?.density ?? 0,
      },
      ue5Feel: this.ue5Feel?.getDiagnostics?.() || null,
      light3aEnv: this.light3aEnv?.getDiagnostics?.() || null,
      basementArena: this.basementAndCustomAssetsRenderer?.getDiagnostics?.() || null,
      outerVillageKit: this.outerVillageInstancer?.getDiagnostics?.() || null,
      ambientIbl: this.ambientIblController?.getDiagnostics?.() || null,
      groundHasPbrMap: Boolean(this.sharedMaterials?.soilLight?.map),
      cameraSnapshot: camSnap
        ? {
            currentDistance: Number(this.cameraDistanceMeters.toFixed(3)),
            desiredDistance: Number((poseSnap?.desiredDistance ?? camSnap.desiredDistance).toFixed(3)),
            desiredBaseDistance: Number(camSnap.desiredBaseDistance.toFixed(3)),
            isWallPullbackActive: Boolean(
              poseSnap?.isWallBlocked || worldPipeline?.physicsSpringArm?.lastBlocked
            ),
            shouldHideCharacter: this.cameraDistanceMeters < 0.38,
            playerDitherOpacity: Number(
              (poseSnap?.playerFadeOpacity ?? worldPipeline?.physicsSpringArm?.playerDitherOpacity ?? 1.0).toFixed(3)
            ),
            followDamping: this.followCamera.config.followDampingOverride,
            orbitDamping: this.followCamera.config.orbitDampingOverride,
            singleStageSoulsCameraRig: Boolean(rigDiag?.singleStageSpringArmActive),
            springArmStageCount: rigDiag?.springArmStageCount ?? 1,
            ditherDepthWritePreserved: Boolean(rigDiag?.ditherDepthWritePreserved ?? true),
            snapshotHeapAllocationsPerFrame: rigDiag?.snapshotHeapAllocationsPerFrame ?? 0,
          }
        : null,
    };
  }
}
