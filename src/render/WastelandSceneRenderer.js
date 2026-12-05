// WastelandSceneRenderer.js — 《废土中的正义》Three.js r170 第三人称大世界实景与战斗打击感渲染器。
// 核心职责：
//   1. 5x5（500m x 500m）分块流式布景与整格原点漂移零误差平移
//   2. 第三人称越肩/锁定相机 + 二次创伤曲线镜头微震（零漂移残留）
//   3. 风格化低模主角（红披风、砍刀、管钳、机甲外骨骼切换）、天启抹杀者、钢牙猎犬与白河断桥 Boss
//   4. 池化 3D 受击火花、近战扇形斩击弧光与扩散冲击波环

import * as THREE from 'three';
import {
  ENEMY_COMBAT_STATES,
  PLAYER_ACTION_STATES,
} from '../sim/WastelandCombatSimulation.js';
import { setBlendLayerWeight } from '../../vendor/FTCommonTools/anim-texture/MultiClipBlendTree.js';
import { SyntyAssetCatalogLoader } from './SyntyAssetCatalogLoader.js';
import { createMultiClipBoneTextureActor } from './ThreeMultiClipBlendAdapter.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  attachMeshToActorGpuSocket,
  createCharacterSocketRegistry,
} from './CharacterSocketSystem.js';

const SPARK_POOL_CAPACITY = 160;

export class WastelandSceneRenderer {
  constructor(canvasElement, simulation) {
    this.canvasElement = canvasElement;
    this.simulation = simulation;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xb7bcbd);
    this.scene.fog = new THREE.FogExp2(0xb7bcbd, 0.0068);

    this.camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.2, 340);
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    // 相机轨道与镜头微震状态
    this.cameraOrbitYawRadians = 0;
    this.cameraOrbitPitchRadians = 0.36;
    this.cameraDistanceMeters = 6.2;
    this.cameraLookCurrent = new THREE.Vector3(50, 1.5, 50);
    this.shakeTrauma = 0;
    this.shakeClockSeconds = 0;
    this.totalShakeTriggers = 0;

    // 渲染对象缓存表
    this.chunkGroups = new Map();
    this.enemyVisuals = new Map();
    this.scavengeVisuals = new Map();
    this.activeRings = [];
    this.activeSlashArcs = [];
    this.totalVfxBursts = 0;
    this.elapsedSeconds = 0;

    // Synty 商业 GLB 与 GPU BoneTexture 多动作混合运行时状态（本地缺失时自动保持程序化低模）
    this.syntyCatalog = new SyntyAssetCatalogLoader();
    this.playerBoneActor = null;
    this.playerSocketRegistry = null;
    this.playerSocketAttachments = new Map();
    this.previousPlayerActionState = null;
    this.previousPlayerAttackComboStep = -1;
    this.previousPlayerActionElapsedSeconds = 0;

    this.sharedMaterials = this.createSharedMaterials();
    this.setupLighting();
    this.playerRig = this.createPlayerLinChuanRig();
    this.scene.add(this.playerRig.root);

    this.lockOnReticle = this.createLockOnReticleMesh();
    this.lockOnReticle.visible = false;
    this.scene.add(this.lockOnReticle);

    this.sparkPool = this.createInstancedSparkPool();
    this.scene.add(this.sparkPool.mesh);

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
  }

  upgradeSceneToSyntyModels() {
    // 1. 升级主角林川为 Synty SM_Chr_Hunter_Male_01 + GPU BoneTexture 多动作混合树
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

      this.playerBoneActor = createMultiClipBoneTextureActor(
        THREE,
        this.syntyCatalog.heroSkinnedGeometry,
        this.syntyCatalog.sharedApocalypseMaterial,
        this.syntyCatalog.boneTextureAtlas,
        initialLayers,
        {
          boneDataTexture: this.syntyCatalog.boneDataTexture,
          boneSocketOffsetMatrices: this.syntyCatalog.heroBoneSocketOffsetMatrices,
          maxActiveClips: 8,
          enableHitFlash: true,
        }
      );

      this.playerSocketRegistry = createCharacterSocketRegistry(
        this.syntyCatalog.boneTextureAtlas,
        DEFAULT_CHARACTER_SOCKET_SPECS
      );

      // 隐藏旧程序化身体与静态披风，全部改由 GPU BoneTexture 角色与 GPU 直驱挂点渲染
      this.playerRig.proceduralBodyGroup.visible = false;
      this.playerRig.cloak.visible = false;
      this.playerRig.syntyRoot.add(this.playerBoneActor.mesh);

      const macheteGeometry = this.syntyCatalog.staticGeometries.get('weaponMachete');
      const rightHandSocket = this.playerSocketRegistry.getSocket('Socket_Hand_R');
      if (macheteGeometry && rightHandSocket) {
        const macheteAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.playerBoneActor,
          rightHandSocket,
          macheteGeometry,
          this.syntyCatalog.sharedApocalypseMaterial
        );
        if (macheteAttachment) {
          this.playerRig.syntyRoot.add(macheteAttachment.mesh);
          this.playerSocketAttachments.set('Socket_Hand_R', macheteAttachment);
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
        }
      }

      // 林川暗红披风同步绑定至背部挂点 Socket_Back（Spine_03），翻滚与倒地时自然贴背无悬空
      const backSocket = this.playerSocketRegistry.getSocket('Socket_Back');
      if (backSocket) {
        const cloakGeometry = new THREE.BoxGeometry(0.42, 0.68, 0.03);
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
        }
      }
    }

    // 2. 重建已加载的敌人、搜刮箱与区块布景为 Synty 真实废土低模
    for (const [enemyId, visual] of Array.from(this.enemyVisuals.entries())) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (!enemy || enemy.isQuadrupedHound) {
        continue;
      }
      this.scene.remove(visual.root);
      visual.socketAttachments?.forEach((attachment) => attachment.dispose());
      visual.boneActor?.dispose();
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
  }

  createSharedMaterials() {
    return {
      soilLight: new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.92, metalness: 0.04 }),
      soilDark: new THREE.MeshStandardMaterial({ color: 0x7b766e, roughness: 0.94, metalness: 0.04 }),
      asphalt: new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.88, metalness: 0.08 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0x9b9890, roughness: 0.86, metalness: 0.06 }),
      rustMetal: new THREE.MeshStandardMaterial({ color: 0x6b4735, roughness: 0.72, metalness: 0.45 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: 0x2c3239, roughness: 0.52, metalness: 0.62 }),
      bunkerGrass: new THREE.MeshStandardMaterial({ color: 0x67754e, roughness: 0.9, metalness: 0.02 }),
      warmBeacon: new THREE.MeshStandardMaterial({
        color: 0xffd25a,
        emissive: 0xd99a26,
        emissiveIntensity: 0.95,
        roughness: 0.35,
      }),
      crimsonCloak: new THREE.MeshStandardMaterial({ color: 0xb62822, roughness: 0.78, metalness: 0.05 }),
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
    const hemisphereLight = new THREE.HemisphereLight(0xd6dfe6, 0x7b746a, 0.95);
    this.scene.add(hemisphereLight);

    this.sunLight = new THREE.DirectionalLight(0xf6f2e8, 1.55);
    this.sunLight.position.set(36, 54, -28);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 160;
    const shadowBound = 58;
    this.sunLight.shadow.camera.left = -shadowBound;
    this.sunLight.shadow.camera.right = shadowBound;
    this.sunLight.shadow.camera.top = shadowBound;
    this.sunLight.shadow.camera.bottom = -shadowBound;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 反向无阴影柔光补光，避免暗钢装甲与废墟背光面陷入死黑
    const fillLight = new THREE.DirectionalLight(0xb8c8d8, 0.55);
    fillLight.position.set(-30, 26, 35);
    this.scene.add(fillLight);
  }

  createPlayerLinChuanRig() {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const syntyRoot = new THREE.Group();
    bodyPivot.add(syntyRoot);

    const proceduralBodyGroup = new THREE.Group();
    bodyPivot.add(proceduralBodyGroup);

    // 躯干与求生者背包（程序化回退骨架）
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.72, 0.32),
      this.sharedMaterials.survivorGear
    );
    torso.position.y = 1.12;
    torso.castShadow = true;
    proceduralBodyGroup.add(torso);

    const backpack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.52, 0.24),
      this.sharedMaterials.rustMetal
    );
    backpack.position.set(0, 1.16, -0.24);
    backpack.castShadow = true;
    proceduralBodyGroup.add(backpack);

    // 《废土中的正义》林川标志性暗红披风（Synty 与程序化外观均保留）
    const cloak = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.86, 0.05),
      this.sharedMaterials.crimsonCloak
    );
    cloak.position.set(0, 0.98, -0.24);
    cloak.rotation.x = 0.14;
    cloak.castShadow = true;
    bodyPivot.add(cloak);

    // 头部与战术帽
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.32),
      this.sharedMaterials.skinTone
    );
    head.position.y = 1.66;
    head.castShadow = true;
    proceduralBodyGroup.add(head);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.14, 0.4),
      this.sharedMaterials.darkSteel
    );
    cap.position.set(0, 1.82, 0.04);
    proceduralBodyGroup.add(cap);

    // 双腿
    const leftLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.76, 0.22),
      this.sharedMaterials.darkSteel
    );
    leftLeg.position.set(-0.15, 0.38, 0);
    leftLeg.castShadow = true;
    proceduralBodyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.76, 0.22),
      this.sharedMaterials.darkSteel
    );
    rightLeg.position.set(0.15, 0.38, 0);
    rightLeg.castShadow = true;
    proceduralBodyGroup.add(rightLeg);

    // 右手与废土砍刀
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.38, 1.38, 0);
    const rightArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.62, 0.18),
      this.sharedMaterials.survivorGear
    );
    rightArm.position.y = -0.26;
    rightArmPivot.add(rightArm);

    const macheteBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.12, 0.92),
      this.sharedMaterials.darkSteel
    );
    macheteBlade.position.set(0, -0.52, 0.42);
    macheteBlade.castShadow = true;
    rightArmPivot.add(macheteBlade);
    proceduralBodyGroup.add(rightArmPivot);

    // 左手与重型管钳
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.38, 1.38, 0);
    const leftArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.62, 0.18),
      this.sharedMaterials.survivorGear
    );
    leftArm.position.y = -0.26;
    leftArmPivot.add(leftArm);

    const pipeWrench = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.1, 0.68),
      this.sharedMaterials.rustMetal
    );
    pipeWrench.position.set(0, -0.5, 0.28);
    leftArmPivot.add(pipeWrench);
    proceduralBodyGroup.add(leftArmPivot);

    // 机甲驾驶外骨骼框架（按 M 切换机甲状态时显示）
    const mechExosuitGroup = new THREE.Group();
    const leftShoulderPod = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.34, 0.44),
      this.sharedMaterials.mechExoFrame
    );
    leftShoulderPod.position.set(-0.52, 1.54, -0.05);
    const rightShoulderPod = leftShoulderPod.clone();
    rightShoulderPod.position.x = 0.52;
    const dorsalCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.58, 8),
      this.sharedMaterials.mechExoFrame
    );
    dorsalCore.position.set(0, 1.48, -0.34);
    mechExosuitGroup.add(leftShoulderPod, rightShoulderPod, dorsalCore);
    mechExosuitGroup.visible = false;
    bodyPivot.add(mechExosuitGroup);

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
      mechExosuitGroup,
    };
  }

  createEnemyVisualRig(enemy) {
    const root = new THREE.Group();
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: enemy.isBoss ? 0x262b33 : enemy.isQuadrupedHound ? 0x343a42 : 0x2b3038,
      roughness: 0.48,
      metalness: 0.65,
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

    if (enemy.isQuadrupedHound) {
      // 钢牙猎犬（ID=1002）：低重心高速四足机械外观
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 1.36), bodyMaterial);
      chassis.position.y = 0.72;
      chassis.castShadow = true;
      root.add(chassis);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.5), bodyMaterial);
      head.position.set(0, 0.86, 0.78);
      root.add(head);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.14), visorMaterial);
      visor.position.set(0, 0.9, 1.02);
      root.add(visor);

      const legOffsets = [
        [-0.32, 0.36, 0.46],
        [0.32, 0.36, 0.46],
        [-0.32, 0.36, -0.46],
        [0.32, 0.36, -0.46],
      ];
      for (const [lx, ly, lz] of legOffsets) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), bodyMaterial);
        leg.position.set(lx, ly, lz);
        leg.castShadow = true;
        root.add(leg);
        animatedParts.push(leg);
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
      // 人形天启抹杀者（1001）与白河断桥重型巡逻机 Boss（2001）
      const scale = enemy.isBoss ? 1.65 : 1.05;
      root.scale.setScalar(scale);

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.42), bodyMaterial);
      torso.position.y = 1.22;
      torso.castShadow = true;
      root.add(torso);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), bodyMaterial);
      head.position.y = 1.84;
      root.add(head);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.1), visorMaterial);
      visor.position.set(0, 1.86, 0.18);
      root.add(visor);

      const rightBladeArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), bodyMaterial);
      rightBladeArm.position.set(0.48, 1.18, 0.12);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.05), visorMaterial);
      blade.position.set(0, -0.32, 0.52);
      rightBladeArm.add(blade);
      root.add(rightBladeArm);
      animatedParts.push(rightBladeArm);

      const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), bodyMaterial);
      leftArm.position.set(-0.48, 1.18, 0);
      root.add(leftArm);

      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.82, 0.24), bodyMaterial);
      leftLeg.position.set(-0.18, 0.41, 0);
      const rightLeg = leftLeg.clone();
      rightLeg.position.x = 0.18;
      root.add(leftLeg, rightLeg);
      animatedParts.push(leftLeg, rightLeg);

      if (enemy.isBoss) {
        const leftPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.56), this.sharedMaterials.rustMetal);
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
      bodyMaterial,
      visorMaterial: enemyVisorMaterial,
      animatedParts,
      boneActor,
      socketAttachments,
      previousEnemyState: null,
      baseBodyColor: bodyMaterial.color.clone(),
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
        new THREE.BoxGeometry(1.1, 0.66, 0.76),
        this.sharedMaterials.crateBody
      );
      crateBox.position.y = 0.33;
      crateBox.castShadow = true;
      crateBox.receiveShadow = true;
      group.add(crateBox);

      const lidTrim = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 0.12, 0.82),
        this.sharedMaterials.hazardYellow
      );
      lidTrim.position.y = 0.68;
      group.add(lidTrim);
    }

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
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
    const geometry = new THREE.OctahedronGeometry(0.14, 0);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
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
      slot.scale = 0.7 + Math.random() * 0.9;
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

  spawnSlashArcEffect(position, yawRadians, isHeavyAttack) {
    const innerRadius = isHeavyAttack ? 1.55 : 1.15;
    const outerRadius = isHeavyAttack ? 3.2 : 2.5;
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 20, 1, -Math.PI * 0.42, Math.PI * 0.84);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      color: isHeavyAttack ? 0xff7b28 : 0xffe08a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 1.18, position.z);
    mesh.rotation.y = yawRadians - Math.PI / 2;
    this.scene.add(mesh);
    this.activeSlashArcs.push({ mesh, ageSeconds: 0, lifetimeSeconds: 0.2 });
  }

  spawnGroundShockwaveRing(worldPosition, colorHex, maxRadius = 4.2) {
    const geometry = new THREE.RingGeometry(0.4, 0.72, 28);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(worldPosition.x, 0.08, worldPosition.z);
    this.scene.add(mesh);
    this.activeRings.push({ mesh, ageSeconds: 0, lifetimeSeconds: 0.42, maxRadius });
  }

  addCameraShakeTrauma(amount) {
    this.shakeTrauma = Math.min(1, this.shakeTrauma + Math.max(0, amount));
    this.totalShakeTriggers += 1;
  }

  adjustCameraOrbit(deltaYawRadians, deltaPitchRadians) {
    this.cameraOrbitYawRadians -= deltaYawRadians;
    this.cameraOrbitPitchRadians = Math.max(
      0.16,
      Math.min(1.05, this.cameraOrbitPitchRadians + deltaPitchRadians)
    );
  }

  getCameraOrbitYawRadians() {
    return this.cameraOrbitYawRadians;
  }

  buildChunkVisualGroup(chunkInfo, renderOrigin, theme) {
    const group = new THREE.Group();
    group.position.set(renderOrigin.x, 0, renderOrigin.z);

    const chunkSize = this.simulation.worldStreaming.config.chunkSizeMeters;
    const isEvenChecker = Math.abs(chunkInfo.chunkX + chunkInfo.chunkZ) % 2 === 0;

    // 100m x 100m 废土荒原地面
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(chunkSize, chunkSize),
      isEvenChecker ? this.sharedMaterials.soilLight : this.sharedMaterials.soilDark
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(chunkSize * 0.5, 0, chunkSize * 0.5);
    ground.receiveShadow = true;
    group.add(ground);

    const placeSyntyProp = (assetKey, x, y, z, rotationY = 0, scale = 1) => {
      const mesh = this.syntyCatalog.createStaticPropMesh(assetKey, { scale });
      if (!mesh) return false;
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotationY;
      group.add(mesh);
      return true;
    };

    if (theme === 'shelter03') {
      // 区块 (0,0)：03 号掩体覆土入口（置于后方 z=82、缩放 0.78 避免遮挡出生点平地）、暖金安全信标、后勤集装箱与废弃轿车
      if (!placeSyntyProp('envBunkerEntrance', 50, 0, 82, Math.PI, 0.78)) {
        const leftSlope = new THREE.Mesh(
          new THREE.BoxGeometry(16, 4.6, 12),
          this.sharedMaterials.bunkerGrass
        );
        leftSlope.position.set(36, 2.1, 63);
        leftSlope.rotation.z = 0.24;
        leftSlope.receiveShadow = true;
        group.add(leftSlope);

        const rightSlope = leftSlope.clone();
        rightSlope.position.set(64, 2.1, 63);
        rightSlope.rotation.z = -0.24;
        group.add(rightSlope);

        const bunkerGate = new THREE.Mesh(
          new THREE.BoxGeometry(14, 4.4, 5),
          this.sharedMaterials.concrete
        );
        bunkerGate.position.set(50, 2.2, 65);
        bunkerGate.castShadow = true;
        bunkerGate.receiveShadow = true;
        group.add(bunkerGate);
      }

      const beaconPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 4.4, 12),
        this.sharedMaterials.warmBeacon
      );
      beaconPillar.position.set(50, 2.2, 58);
      group.add(beaconPillar);

      if (!placeSyntyProp('propContainer', 72, 0, 64, 0.35, 1.0)) {
        const barracks = new THREE.Mesh(
          new THREE.BoxGeometry(14, 4.2, 9),
          this.sharedMaterials.concrete
        );
        barracks.position.set(74, 2.1, 68);
        barracks.castShadow = true;
        barracks.receiveShadow = true;
        group.add(barracks);
      }

      if (!placeSyntyProp('propBarricadeConcrete', 60, 0, 52, 0.15, 1.15)) {
        const barricade = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 1.1, 1.0),
          this.sharedMaterials.concrete
        );
        barricade.position.set(60, 0.55, 52);
        barricade.castShadow = true;
        group.add(barricade);
      }

      placeSyntyProp('propCarWrecked', 36, 0, 48, 0.72, 1.0);
      placeSyntyProp('propRubble', 56, 0, 44, 0.4, 1.5);
      placeSyntyProp('propRubble', 42, 0, 60, 1.8, 1.4);
    } else if (theme === 'highway') {
      // 区块 (1,0)：废墟柏油公路与废车阵
      const highwayStrip = new THREE.Mesh(
        new THREE.BoxGeometry(chunkSize, 0.12, 16),
        this.sharedMaterials.asphalt
      );
      highwayStrip.position.set(50, 0.06, 50);
      highwayStrip.receiveShadow = true;
      group.add(highwayStrip);

      const wreckedVehicleSpecs = [
        ['propCarWrecked', 28, 46, 0.3],
        ['propBusWrecked', 52, 56, -0.35],
        ['propSuvWrecked', 70, 44, 0.8],
        ['propCarWrecked', 82, 54, -0.2],
      ];
      for (const [assetKey, vx, vz, rotY] of wreckedVehicleSpecs) {
        if (!placeSyntyProp(assetKey, vx, 0.08, vz, rotY, 1.0)) {
          const wreck = new THREE.Mesh(
            new THREE.BoxGeometry(4.6, 1.65, 2.1),
            this.sharedMaterials.rustMetal
          );
          wreck.position.set(vx, 0.85, vz);
          wreck.rotation.y = rotY;
          wreck.castShadow = true;
          group.add(wreck);
        }
      }
      placeSyntyProp('propRoadBarrier', 38, 0.08, 53, 0.1, 1.1);
      placeSyntyProp('propRoadBarrier', 62, 0.08, 48, -0.2, 1.1);
      placeSyntyProp('propRubble', 46, 0.08, 42, 0.9, 1.6);
    } else if (theme === 'qingyan') {
      // 区块 (2,0)：青岩镇西入口废墟建筑群（汽修厂、五金店、破损商铺）
      const streetStrip = new THREE.Mesh(
        new THREE.BoxGeometry(chunkSize, 0.12, 14),
        this.sharedMaterials.asphalt
      );
      streetStrip.position.set(50, 0.06, 50);
      group.add(streetStrip);

      const hasShop = placeSyntyProp('bldShopMedium', 28, 0, 66, Math.PI, 1.0);
      const hasAutoRepair = placeSyntyProp('bldAutoRepair', 58, 0, 68, Math.PI, 0.92);
      placeSyntyProp('bldShopMedium', 38, 0, 32, 0, 1.0);
      placeSyntyProp('propContainer', 68, 0, 34, 0.2, 1.0);
      placeSyntyProp('propSuvWrecked', 46, 0.08, 52, 0.6, 1.0);
      placeSyntyProp('propBarricadeConcrete', 22, 0.08, 48, Math.PI * 0.5, 1.2);

      if (!hasShop && !hasAutoRepair) {
        const buildingSpecs = [
          [26, 66, 14, 6.2, 10],
          [50, 68, 16, 8.5, 11],
          [74, 64, 13, 5.8, 10],
          [36, 32, 15, 7.0, 10],
          [66, 33, 14, 6.4, 9],
        ];
        for (const [bx, bz, bw, bh, bd] of buildingSpecs) {
          const building = new THREE.Mesh(
            new THREE.BoxGeometry(bw, bh, bd),
            this.sharedMaterials.concrete
          );
          building.position.set(bx, bh * 0.5, bz);
          building.castShadow = true;
          building.receiveShadow = true;
          group.add(building);
        }
      }
    } else if (theme === 'baihe_boss') {
      // 区块 (2,1)：白河断桥前哨 Boss 试炼场
      const bridgeDeck = new THREE.Mesh(
        new THREE.BoxGeometry(26, 0.45, 74),
        this.sharedMaterials.concrete
      );
      bridgeDeck.position.set(50, 0.22, 52);
      bridgeDeck.receiveShadow = true;
      group.add(bridgeDeck);

      // 远端装饰真实 Synty 钢铁断桥拱架与前哨集装箱掩体
      placeSyntyProp('envBridge', 50, -0.4, 88, Math.PI * 0.5, 0.36);
      placeSyntyProp('propContainer', 32, 0.45, 42, 0.1, 1.0);
      placeSyntyProp('propContainer', 68, 0.45, 46, -0.15, 1.0);
      placeSyntyProp('propBarricadeConcrete', 44, 0.45, 36, 0.05, 1.2);
      placeSyntyProp('propBarricadeConcrete', 56, 0.45, 36, -0.05, 1.2);

      for (const pillarZ of [24, 52, 78]) {
        const leftPillar = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 5.2, 2.2),
          this.sharedMaterials.rustMetal
        );
        leftPillar.position.set(37, 2.6, pillarZ);
        leftPillar.castShadow = true;
        const rightPillar = leftPillar.clone();
        rightPillar.position.x = 63;
        group.add(leftPillar, rightPillar);
      }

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
      arenaRing.position.set(50, 0.5, 58);
      group.add(arenaRing);
    } else {
      // 外围荒原区块点缀风化废墟立柱与碎石
      for (let rockIndex = 0; rockIndex < 5; rockIndex += 1) {
        const rx = 18 + ((rockIndex * 23 + Math.abs(chunkInfo.chunkX) * 11) % 68);
        const rz = 16 + ((rockIndex * 19 + Math.abs(chunkInfo.chunkZ) * 17) % 68);
        if (!placeSyntyProp('propRubble', rx, 0, rz, rockIndex * 1.1, 2.1)) {
          const rock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(1.6 + (rockIndex % 3) * 0.8, 0),
            this.sharedMaterials.concrete
          );
          rock.position.set(rx, 0.9, rz);
          rock.castShadow = true;
          group.add(rock);
        }
      }
    }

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
    const chunkGroup = this.chunkGroups.get(chunkInfo.key);
    if (chunkGroup) {
      this.scene.remove(chunkGroup);
      this.chunkGroups.delete(chunkInfo.key);
    }

    for (const [enemyId, visual] of this.enemyVisuals.entries()) {
      if (!this.simulation.activeEnemies.has(enemyId)) {
        this.scene.remove(visual.root);
        visual.socketAttachments?.forEach((attachment) => attachment.dispose());
        visual.boneActor?.dispose();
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
      for (const particle of this.sparkPool.particles) {
        if (particle.alive) {
          particle.position.x += renderTranslationOffset.x;
          particle.position.z += renderTranslationOffset.z;
        }
      }
    });

    this.simulation.on('weaponSwing', ({ isHeavyAttack, position, facingYawRadians }) => {
      this.spawnSlashArcEffect(position, facingYawRadians, isHeavyAttack);
      if (isHeavyAttack) {
        this.spawnGroundShockwaveRing(position, 0xff9b38, 3.6);
      }
    });

    this.simulation.on('enemyDamaged', ({ enemy, position }) => {
      this.spawnSparkBurst(
        { x: position.x, y: enemy.isBoss ? 1.8 : 1.2, z: position.z },
        0xffa828,
        0x36d8ff,
        enemy.isBoss ? 28 : 20,
        6.5
      );
      this.addCameraShakeTrauma(enemy.isBoss ? 0.36 : 0.26);
    });

    this.simulation.on('enemyDied', ({ enemy, position }) => {
      this.spawnSparkBurst(
        { x: position.x, y: 1.2, z: position.z },
        0xff5518,
        0xffe46b,
        enemy.isBoss ? 44 : 28,
        8.2
      );
      this.spawnGroundShockwaveRing(position, 0xff6228, enemy.isBoss ? 6.4 : 4.2);
      this.addCameraShakeTrauma(enemy.isBoss ? 0.65 : 0.44);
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
  }

  resize(widthPixels, heightPixels, pixelRatio = 1, verticalFovDegrees = 54) {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(widthPixels, heightPixels, false);
    this.camera.aspect = Math.max(0.2, widthPixels / Math.max(1, heightPixels));
    this.camera.fov = verticalFovDegrees;
    this.camera.updateProjectionMatrix();
  }

  updateAndRender(deltaSeconds) {
    this.elapsedSeconds += deltaSeconds;
    this.updatePlayerVisual(deltaSeconds);
    this.updateEnemyVisuals(deltaSeconds);
    this.updateScavengeBeacons();
    this.updateVfxPools(deltaSeconds);
    this.updateCameraWithMicroShake(deltaSeconds);

    // 太阳阴影跟随主角位置，始终保持 58m 范围高清晰阴影
    const playerPos = this.simulation.player.position;
    this.sunLight.position.set(playerPos.x + 36, 54, playerPos.z - 28);
    this.sunLight.target.position.set(playerPos.x, 0, playerPos.z);
    this.sunLight.target.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  updatePlayerVisual(deltaSeconds) {
    const player = this.simulation.player;
    this.playerRig.root.position.set(player.position.x, player.position.y, player.position.z);
    this.playerRig.root.rotation.y = player.facingYawRadians;
    this.playerRig.mechExosuitGroup.visible = player.isPilotingMech;

    const speed = Math.hypot(player.velocity.x, player.velocity.z);
    if (this.playerBoneActor) {
      // 基于真实战斗剪辑（AttackLight / AttackHeavy / Roll / HitReact / Death）驱动 GPU 多动作混合树：
      // 1. 进入单次战斗动作时精确归零并按模拟进度同步采样时间，保证挥刀命中帧、翻滚无敌帧与画面 100% 对齐；
      // 2. 武器与披风全部由 GPU 直驱挂点渲染，此处不再执行 CPU decompose，也不再硬转 bodyPivot。
      const isRolling = player.actionState === PLAYER_ACTION_STATES.ROLL;
      const isLightAttacking = player.actionState === PLAYER_ACTION_STATES.ATTACK_LIGHT;
      const isHeavyAttacking = player.actionState === PLAYER_ACTION_STATES.ATTACK_HEAVY;
      const isStaggered = player.actionState === PLAYER_ACTION_STATES.STAGGER;
      const isDead = player.actionState === PLAYER_ACTION_STATES.DEAD;
      const isCombatAction = isRolling || isLightAttacking || isHeavyAttacking || isStaggered || isDead;
      const isMoving = speed > 0.25 && !isCombatAction;

      const enteredNewAction =
        player.actionState !== this.previousPlayerActionState ||
        player.attackComboStep !== this.previousPlayerAttackComboStep ||
        player.actionElapsedSeconds < this.previousPlayerActionElapsedSeconds - 0.02;

      if (enteredNewAction) {
        if (isLightAttacking) this.playerBoneActor.setLayerPlayTime('AttackLight', 0);
        if (isHeavyAttacking) this.playerBoneActor.setLayerPlayTime('AttackHeavy', 0);
        if (isRolling) this.playerBoneActor.setLayerPlayTime('Roll', 0);
        if (isStaggered) this.playerBoneActor.setLayerPlayTime('HitReact', 0);
        if (isDead) this.playerBoneActor.setLayerPlayTime('Death', 0);
      }
      this.previousPlayerActionState = player.actionState;
      this.previousPlayerAttackComboStep = player.attackComboStep;
      this.previousPlayerActionElapsedSeconds = player.actionElapsedSeconds;

      const targetWeights = {
        Idle: !isMoving && !isCombatAction ? 1 : 0,
        Walk: isMoving && speed <= 4.5 ? 1 : 0,
        Run: isMoving && speed > 4.5 && !player.isPilotingMech ? 1 : 0,
        Sprint: isMoving && speed > 4.5 && player.isPilotingMech ? 1 : 0,
        AttackLight: isLightAttacking ? 1 : 0,
        AttackHeavy: isHeavyAttacking ? 1 : 0,
        Roll: isRolling ? 1 : 0,
        HitReact: isStaggered ? 1 : 0,
        Death: isDead ? 1 : 0,
        Crouch: 0,
        Jump: 0,
      };

      // 单次战斗动作首帧即干脆切入满权重，避免 0.24s 受击或 0.38s 快斩被过渡拖慢；移动态保持柔和过渡
      const blendFadeRate = isCombatAction ? 1 : Math.min(1, deltaSeconds * 12);
      for (const layer of this.playerBoneActor.blendState.layers) {
        const targetWeight = targetWeights[layer.clipName] ?? 0;
        const nextWeight =
          blendFadeRate >= 0.99 || Math.abs(targetWeight - layer.weight) < 0.015
            ? targetWeight
            : layer.weight + (targetWeight - layer.weight) * blendFadeRate;
        setBlendLayerWeight(this.playerBoneActor.blendState, layer.layerId, nextWeight);
      }

      // 将单次动作剪辑严格锁定到玩法状态时长，确保挥砍、翻滚与受击起止干净完整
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

      if (isLightAttacking) {
        syncClipToActionProgress('AttackLight');
        this.playerBoneActor.syncUniformsNow();
      } else if (isHeavyAttacking) {
        syncClipToActionProgress('AttackHeavy');
        this.playerBoneActor.syncUniformsNow();
      } else if (isRolling) {
        syncClipToActionProgress('Roll');
        this.playerBoneActor.syncUniformsNow();
      } else if (isStaggered) {
        syncClipToActionProgress('HitReact');
        this.playerBoneActor.syncUniformsNow();
      }

      // 真实骨骼动作已承载全部躯干旋转与倒地姿态，bodyPivot 保持单位零变换
      this.playerRig.bodyPivot.rotation.set(0, 0, 0);
      this.playerRig.bodyPivot.position.set(0, 0, 0);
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

  updateEnemyVisuals(deltaSeconds = 0.016) {
    for (const [enemyId, visual] of this.enemyVisuals.entries()) {
      const enemy = this.simulation.activeEnemies.get(enemyId);
      if (!enemy) {
        visual.root.visible = false;
        continue;
      }

      if (enemy.state === ENEMY_COMBAT_STATES.DEAD) {
        visual.root.visible = enemy.stateElapsedSeconds < 2.2;
        visual.bodyMaterial.color.setHex(0x1f1f22);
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
      visual.root.rotation.x = 0;
      visual.root.position.set(enemy.position.x, 0, enemy.position.z);
      visual.root.rotation.y = enemy.facingYawRadians;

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

      // 简易机械肢体摆动（钢牙猎犬与回退模型）
      const isMoving =
        enemy.state === ENEMY_COMBAT_STATES.CHASE || enemy.state === ENEMY_COMBAT_STATES.PATROL;
      const limbSwing = isMoving ? Math.sin(this.elapsedSeconds * (enemy.isQuadrupedHound ? 14 : 8)) * 0.48 : 0;
      for (let partIndex = 0; partIndex < visual.animatedParts.length; partIndex += 1) {
        visual.animatedParts[partIndex].rotation.x = partIndex % 2 === 0 ? limbSwing : -limbSwing;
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
    const dummyMatrix = new THREE.Matrix4();
    const dummyScale = new THREE.Vector3();
    const dummyQuaternion = new THREE.Quaternion();
    const pool = this.sparkPool;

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

      particle.velocity.y -= 13.5 * deltaSeconds;
      particle.position.addScaledVector(particle.velocity, deltaSeconds);
      const fadeRatio = 1 - particle.ageSeconds / particle.lifetimeSeconds;
      const size = particle.scale * fadeRatio;
      dummyScale.set(size, size, size);
      dummyMatrix.compose(particle.position, dummyQuaternion, dummyScale);
      pool.mesh.setMatrixAt(index, dummyMatrix);
    }
    pool.mesh.instanceMatrix.needsUpdate = true;

    for (let index = this.activeSlashArcs.length - 1; index >= 0; index -= 1) {
      const arc = this.activeSlashArcs[index];
      arc.ageSeconds += deltaSeconds;
      if (arc.ageSeconds >= arc.lifetimeSeconds) {
        this.scene.remove(arc.mesh);
        arc.mesh.geometry.dispose();
        arc.mesh.material.dispose();
        this.activeSlashArcs.splice(index, 1);
      } else {
        const progress = arc.ageSeconds / arc.lifetimeSeconds;
        arc.mesh.material.opacity = (1 - progress) * 0.8;
        arc.mesh.scale.setScalar(1 + progress * 0.25);
      }
    }

    for (let index = this.activeRings.length - 1; index >= 0; index -= 1) {
      const ring = this.activeRings[index];
      ring.ageSeconds += deltaSeconds;
      if (ring.ageSeconds >= ring.lifetimeSeconds) {
        this.scene.remove(ring.mesh);
        ring.mesh.geometry.dispose();
        ring.mesh.material.dispose();
        this.activeRings.splice(index, 1);
      } else {
        const progress = ring.ageSeconds / ring.lifetimeSeconds;
        ring.mesh.scale.setScalar(1 + progress * ring.maxRadius);
        ring.mesh.material.opacity = (1 - progress) * 0.82;
      }
    }
  }

  updateCameraWithMicroShake(deltaSeconds) {
    const playerPos = this.simulation.player.position;
    const targetLook = new THREE.Vector3(playerPos.x, 1.55, playerPos.z);
    this.cameraLookCurrent.lerp(targetLook, Math.min(1, deltaSeconds * 10));

    // 若已锁定敌人，柔和偏向敌人方向以便观察红蓝前摇
    const lockedEnemy = this.simulation.player.lockedEnemySpawnId
      ? this.simulation.activeEnemies.get(this.simulation.player.lockedEnemySpawnId)
      : null;
    if (lockedEnemy && lockedEnemy.state !== ENEMY_COMBAT_STATES.DEAD) {
      const targetYaw = Math.atan2(
        lockedEnemy.position.x - playerPos.x,
        lockedEnemy.position.z - playerPos.z
      );
      let angleDelta = targetYaw - this.cameraOrbitYawRadians;
      while (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
      while (angleDelta < -Math.PI) angleDelta += Math.PI * 2;
      this.cameraOrbitYawRadians += angleDelta * Math.min(1, deltaSeconds * 5);
    }

    const horizontalDistance = Math.cos(this.cameraOrbitPitchRadians) * this.cameraDistanceMeters;
    const verticalOffset = Math.sin(this.cameraOrbitPitchRadians) * this.cameraDistanceMeters;

    const cameraX = this.cameraLookCurrent.x - Math.sin(this.cameraOrbitYawRadians) * horizontalDistance;
    const cameraY = this.cameraLookCurrent.y + verticalOffset;
    const cameraZ = this.cameraLookCurrent.z - Math.cos(this.cameraOrbitYawRadians) * horizontalDistance;

    let shakeOffsetX = 0;
    let shakeOffsetY = 0;
    if (this.shakeTrauma > 0.001) {
      this.shakeClockSeconds += deltaSeconds * 32;
      const intensity = this.shakeTrauma * this.shakeTrauma * 0.28;
      shakeOffsetX = Math.sin(this.shakeClockSeconds * 1.7) * intensity;
      shakeOffsetY = Math.cos(this.shakeClockSeconds * 2.3) * intensity;
      this.shakeTrauma = Math.max(0, this.shakeTrauma - deltaSeconds * 2.5);
    }

    this.camera.position.set(cameraX + shakeOffsetX, cameraY + shakeOffsetY, cameraZ);
    this.camera.lookAt(
      this.cameraLookCurrent.x + shakeOffsetX * 0.4,
      this.cameraLookCurrent.y + shakeOffsetY * 0.4,
      this.cameraLookCurrent.z
    );
  }

  getRenderMetrics() {
    return {
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      loadedChunkVisuals: this.chunkGroups.size,
      totalVfxBursts: this.totalVfxBursts,
      totalShakeTriggers: this.totalShakeTriggers,
      syntyLoaded: this.syntyCatalog.hasSyntyAssets,
      boneTextureSummary: this.syntyCatalog.getBoneTextureSummary(),
    };
  }
}
