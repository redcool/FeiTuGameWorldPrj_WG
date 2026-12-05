// AnimBlendEditorApp.js — GPU BoneTexture 多动作混合与纹理检查器主编排器。
// 职责：
//   1. 优先加载本地 Synty hero_linchuan.glb（缺失时自动生成带骨骼程序化角色回退，确保公开仓库零报错）
//   2. 实时烘焙 Float16 BoneTexture 并驱动最多 10 路并发的 GPU N 动作混合树
//   3. 将 BoneTexture 渲染为“人可看”的 2D 纹理热力图与实时采样扫描线
//   4. 提供 GLSL / WGSL 混合着色器查看、.ftat 二进制导出与预设 JSON 导出

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
} from '../../vendor/FTCommonTools/anim-texture/ThreeBoneTextureAdapter.js';
import { encodeBoneTextureAtlas } from '../../vendor/FTCommonTools/anim-texture/BoneTextureCodec.js';
import {
  buildMultiClipBlendGlslSnippet,
  buildMultiClipBlendWgslSnippet,
  createBoneMaskFromNames,
  resolveActiveBlendEntries,
  upsertBlendLayer,
} from '../../vendor/FTCommonTools/anim-texture/MultiClipBlendTree.js';
import {
  computeBoneSocketOffsetMatrices,
  createMultiClipBoneTextureActor,
} from '../render/ThreeMultiClipBlendAdapter.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  attachMeshToActorGpuSocket,
  buildGpuSocketComputeWgslSnippet,
  createCharacterSocketRegistry,
} from '../render/CharacterSocketSystem.js';
import {
  DEFAULT_UPPER_BODY_BONE_KEYWORDS,
  applyBlendPresetToState,
  buildDefaultBlendPresets,
  serializeBlendPresetToJson,
} from './AnimBlendPresetCodec.js';

const MAX_EDITOR_BLEND_CLIPS = 12;
const CLIP_PALETTE_COLORS = [
  '#e8b84b',
  '#54d6b5',
  '#e06a52',
  '#7aa6ff',
  '#cf7ef2',
  '#9ce05a',
  '#f09248',
  '#63d8f2',
  '#f274a4',
  '#c7d466',
];

/**
 * 探测静态资源是否存在（避免无商业素材克隆出现红色 404）。
 */
async function probeAssetAvailable(assetUrl) {
  try {
    const response = await fetch(assetUrl, { method: 'HEAD', cache: 'no-store' });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * 当本地无 Synty GLB 时，生成带 5 根骨骼与 4 条标准动画剪辑的程序化人形 SkinnedMesh，
 * 以便公开克隆用户同样可以体验完整的 BoneTexture 烘焙、热力图与 N 动作混合。
 */
function buildProceduralSkinnedHeroFallback() {
  const rootBone = new THREE.Bone();
  rootBone.name = 'Root';
  rootBone.position.set(0, 0.9, 0);

  const spineBone = new THREE.Bone();
  spineBone.name = 'Spine';
  spineBone.position.set(0, 0.32, 0);
  rootBone.add(spineBone);

  const chestBone = new THREE.Bone();
  chestBone.name = 'Chest';
  chestBone.position.set(0, 0.34, 0);
  spineBone.add(chestBone);

  const shoulderRightBone = new THREE.Bone();
  shoulderRightBone.name = 'Shoulder_R';
  shoulderRightBone.position.set(0.28, 0.14, 0);
  chestBone.add(shoulderRightBone);

  const handRightBone = new THREE.Bone();
  handRightBone.name = 'Hand_R';
  handRightBone.position.set(0.18, -0.34, 0.22);
  shoulderRightBone.add(handRightBone);

  const bones = [rootBone, spineBone, chestBone, shoulderRightBone, handRightBone];
  const skeleton = new THREE.Skeleton(bones);

  const geometry = new THREE.CylinderGeometry(0.22, 0.28, 1.75, 12, 14);
  geometry.translate(0, 0.875, 0);

  const positionAttr = geometry.attributes.position;
  const skinIndices = [];
  const skinWeights = [];

  for (let vertexIndex = 0; vertexIndex < positionAttr.count; vertexIndex += 1) {
    const posX = positionAttr.getX(vertexIndex);
    const posY = positionAttr.getY(vertexIndex);

    if (posY < 0.72) {
      skinIndices.push(0, 1, 0, 0);
      skinWeights.push(0.85, 0.15, 0, 0);
    } else if (posY < 1.2) {
      skinIndices.push(1, 2, 0, 0);
      skinWeights.push(0.55, 0.45, 0, 0);
    } else if (posX > 0.1) {
      skinIndices.push(2, 3, 4, 0);
      skinWeights.push(0.25, 0.45, 0.3, 0);
    } else {
      skinIndices.push(2, 1, 0, 0);
      skinWeights.push(0.8, 0.2, 0, 0);
    }
  }

  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

  const material = new THREE.MeshStandardMaterial({
    color: 0x8b6a4e,
    roughness: 0.72,
    metalness: 0.15,
  });

  const skinnedMesh = new THREE.SkinnedMesh(geometry, material);
  skinnedMesh.add(rootBone);
  skinnedMesh.bind(skeleton);
  skinnedMesh.updateMatrixWorld(true);

  const makeClip = (clipName, duration, rootBob, spineTilt, armSwing) => {
    const times = [0, duration * 0.25, duration * 0.5, duration * 0.75, duration];
    const qNeutral = new THREE.Quaternion();
    const qSpineA = new THREE.Quaternion().setFromEuler(new THREE.Euler(spineTilt, 0.12, 0));
    const qSpineB = new THREE.Quaternion().setFromEuler(new THREE.Euler(spineTilt * 0.6, -0.12, 0));
    const qArmA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-armSwing, 0, 0.15));
    const qArmB = new THREE.Quaternion().setFromEuler(new THREE.Euler(armSwing * 0.85, 0, -0.1));

    const tracks = [
      new THREE.VectorKeyframeTrack('Root.position', times, [
        0, 0.9, 0,
        0, 0.9 + rootBob, 0,
        0, 0.9, 0,
        0, 0.9 + rootBob, 0,
        0, 0.9, 0,
      ]),
      new THREE.QuaternionKeyframeTrack('Spine.quaternion', times, [
        ...qNeutral.toArray(),
        ...qSpineA.toArray(),
        ...qNeutral.toArray(),
        ...qSpineB.toArray(),
        ...qNeutral.toArray(),
      ]),
      new THREE.QuaternionKeyframeTrack('Shoulder_R.quaternion', times, [
        ...qNeutral.toArray(),
        ...qArmA.toArray(),
        ...qNeutral.toArray(),
        ...qArmB.toArray(),
        ...qNeutral.toArray(),
      ]),
    ];
    return new THREE.AnimationClip(clipName, duration, tracks);
  };

  const clips = [
    makeClip('Idle', 1.6, 0.03, 0.04, 0.12),
    makeClip('Walk', 1.0, 0.07, 0.14, 0.55),
    makeClip('Run', 0.68, 0.12, 0.28, 1.05),
    makeClip('Jump', 0.9, 0.24, -0.16, 1.45),
  ];

  return {
    sourceLabel: '程序化骨骼角色回退（未检出本地 Synty 资产）',
    skinnedMesh,
    clips,
    weaponMaterial: new THREE.MeshStandardMaterial({ color: 0xb9b0a0, roughness: 0.4, metalness: 0.75 }),
    rightWeaponGeometry: new THREE.BoxGeometry(0.03, 0.09, 0.78),
    leftWeaponGeometry: new THREE.BoxGeometry(0.04, 0.08, 0.56),
  };
}

function extractBakedStaticGeometry(gltfScene) {
  gltfScene.updateMatrixWorld(true);
  let matchedMesh = null;
  gltfScene.traverse((node) => {
    if (!matchedMesh && node.isMesh && node.geometry) {
      matchedMesh = node;
    }
  });
  if (!matchedMesh) {
    return null;
  }
  const cloned = matchedMesh.geometry.clone();
  cloned.applyMatrix4(matchedMesh.matrixWorld);
  return cloned;
}

/**
 * 尝试加载本地 Synty hero_linchuan.glb 与共享贴图；失败时无缝切回程序化回退角色。
 */
async function loadEditorHeroSource() {
  const atlasUrl = '../assets/textures/synty/apocalypse_atlas.png';
  const heroUrl = '../assets/models/synty/hero_linchuan.glb';
  const macheteUrl = '../assets/models/synty/weapon_machete.glb';
  const wrenchUrl = '../assets/models/synty/weapon_wrench.glb';

  let hasAtlas = false;
  let hasHero = false;
  let hasMachete = false;
  let hasWrench = false;

  try {
    const availabilityResponse = await fetch('../__asset-availability.json', { cache: 'no-store' });
    if (availabilityResponse.ok) {
      const availability = await availabilityResponse.json();
      hasAtlas = Boolean(availability?.hasSyntyAtlas);
      hasHero = Boolean(availability?.hasHeroGlb);
      hasMachete = Boolean(availability?.hasMacheteGlb);
      hasWrench = Boolean(availability?.hasWrenchGlb);
    } else {
      [hasAtlas, hasHero, hasMachete, hasWrench] = await Promise.all([
        probeAssetAvailable(atlasUrl),
        probeAssetAvailable(heroUrl),
        probeAssetAvailable(macheteUrl),
        probeAssetAvailable(wrenchUrl),
      ]);
    }
  } catch {
    return buildProceduralSkinnedHeroFallback();
  }

  if (!hasAtlas || !hasHero) {
    return buildProceduralSkinnedHeroFallback();
  }

  const textureLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();

  const sharedAtlasTexture = await textureLoader.loadAsync(atlasUrl);
  sharedAtlasTexture.flipY = false;
  sharedAtlasTexture.colorSpace = THREE.SRGBColorSpace;
  sharedAtlasTexture.needsUpdate = true;

  const sharedMaterial = new THREE.MeshStandardMaterial({
    map: sharedAtlasTexture,
    roughness: 0.78,
    metalness: 0.12,
  });

  const heroGltf = await gltfLoader.loadAsync(heroUrl);
  let skinnedMesh = null;
  heroGltf.scene.traverse((node) => {
    if (!skinnedMesh && node.isSkinnedMesh) {
      skinnedMesh = node;
    }
  });

  if (!skinnedMesh || !heroGltf.animations || heroGltf.animations.length === 0) {
    return buildProceduralSkinnedHeroFallback();
  }

  skinnedMesh.material = sharedMaterial;

  let rightWeaponGeometry = new THREE.BoxGeometry(0.03, 0.09, 0.78);
  if (hasMachete) {
    try {
      const macheteGltf = await gltfLoader.loadAsync(macheteUrl);
      const baked = extractBakedStaticGeometry(macheteGltf.scene);
      if (baked) {
        rightWeaponGeometry.dispose();
        rightWeaponGeometry = baked;
      }
    } catch {
      // 保留回退几何体
    }
  }

  let leftWeaponGeometry = null;
  if (hasWrench) {
    try {
      const wrenchGltf = await gltfLoader.loadAsync(wrenchUrl);
      leftWeaponGeometry = extractBakedStaticGeometry(wrenchGltf.scene);
    } catch {
      // 可选副武器缺失时忽略
    }
  }

  heroGltf.scene.updateMatrixWorld(true);
  return {
    sourceLabel: `Synty hero_linchuan.glb（${heroGltf.animations.length} 动作）`,
    animationRoot: heroGltf.scene,
    skinnedMesh,
    clips: heroGltf.animations,
    weaponMaterial: sharedMaterial,
    rightWeaponGeometry,
    leftWeaponGeometry,
  };
}

class AnimBlendEditorApp {
  constructor() {
    this.canvasElement = document.getElementById('editor-gl-canvas');
    this.assetSourceBadge = document.getElementById('editor-asset-source-badge');
    this.viewportMetricsElement = document.getElementById('editor-viewport-metrics');
    this.presetButtonsContainer = document.getElementById('editor-preset-buttons');
    this.presetDescElement = document.getElementById('editor-preset-desc');
    this.clipSlidersContainer = document.getElementById('editor-clip-sliders');
    this.activeSlotsBadge = document.getElementById('editor-active-slots-badge');
    this.heatmapCanvas = document.getElementById('bone-texture-canvas');
    this.heatmapContext = this.heatmapCanvas.getContext('2d');
    this.atlasStatsBar = document.getElementById('atlas-stats-bar');
    this.exportToastElement = document.getElementById('editor-export-toast');
    this.codeInspectorElement = document.getElementById('editor-code-inspector');

    this.playToggleButton = document.getElementById('btn-toggle-play');
    this.weaponToggleButton = document.getElementById('btn-toggle-weapon');
    this.resetCameraButton = document.getElementById('btn-reset-camera');
    this.globalSpeedSlider = document.getElementById('slider-global-speed');
    this.globalSpeedLabel = document.getElementById('label-global-speed');
    this.hitFlashSlider = document.getElementById('slider-hit-flash');
    this.hitFlashLabel = document.getElementById('label-hit-flash');
    this.scrubProgressSlider = document.getElementById('slider-scrub-progress');
    this.scrubProgressLabel = document.getElementById('label-scrub-progress');
    this.exportFtatButton = document.getElementById('btn-export-ftat');
    this.exportPresetButton = document.getElementById('btn-export-preset');

    this.tabBufferButton = document.getElementById('tab-buffer');
    this.tabGlslButton = document.getElementById('tab-glsl');
    this.tabWgslButton = document.getElementById('tab-wgsl');
    this.tabSocketWgslButton = document.getElementById('tab-socket-wgsl');

    this.socketHandRButton = document.getElementById('btn-socket-hand-r');
    this.socketHandLButton = document.getElementById('btn-socket-hand-l');
    this.exportSocketsButton = document.getElementById('btn-export-sockets');
    this.socketBoneMetaElement = document.getElementById('socket-bone-meta');
    this.socketSliders = {
      ox: document.getElementById('slider-sock-ox'),
      oy: document.getElementById('slider-sock-oy'),
      oz: document.getElementById('slider-sock-oz'),
      rx: document.getElementById('slider-sock-rx'),
      ry: document.getElementById('slider-sock-ry'),
      rz: document.getElementById('slider-sock-rz'),
    };
    this.socketLabels = {
      ox: document.getElementById('label-sock-ox'),
      oy: document.getElementById('label-sock-oy'),
      oz: document.getElementById('label-sock-oz'),
      rx: document.getElementById('label-sock-rx'),
      ry: document.getElementById('label-sock-ry'),
      rz: document.getElementById('label-sock-rz'),
    };

    this.isPlaying = true;
    this.showWeaponSocket = true;
    this.globalPlaybackSpeed = 1.0;
    this.activeInspectorTab = 'buffer';
    this.activePresetId = '';
    this.activeSocketId = 'Socket_Hand_R';

    this.cameraYaw = 0.52;
    this.cameraPitch = 0.24;
    this.cameraDistance = 3.2;
    this.isDraggingOrbit = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this.actor = null;
    this.atlas = null;
    this.upperBodyBoneMask = null;
    this.socketRegistry = null;
    this.socketAttachments = new Map();
    this.presets = [];
    this.clipRowControls = new Map();
    this.staticHeatmapOffscreenCanvas = null;

    this.lastFrameTimestamp = performance.now();
    this.smoothedFrameDelta = 1 / 60;
    this.lastBufferInspectorUpdate = 0;

    this.initThreeScene();
    this.bindStaticControls();
    this.bootstrap();
  }

  initThreeScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasElement,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1b1d20);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);

    const hemiLight = new THREE.HemisphereLight(0xf6e6cc, 0x3b352e, 0.95);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.0);
    keyLight.position.set(3.5, 6.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3;
    keyLight.shadow.camera.right = 3;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ecbb8, 0.7);
    rimLight.position.set(-4, 3.2, -3.5);
    this.scene.add(rimLight);

    const groundPlane = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 36),
      new THREE.MeshStandardMaterial({ color: 0x2a2926, roughness: 0.92, metalness: 0.05 })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.receiveShadow = true;
    this.scene.add(groundPlane);

    const gridHelper = new THREE.GridHelper(6, 12, 0x8f7954, 0x3a3732);
    gridHelper.position.y = 0.005;
    this.scene.add(gridHelper);

    this.actorRoot = new THREE.Group();
    this.scene.add(this.actorRoot);

    this.updateCameraTransform();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  handleResize() {
    const parent = this.canvasElement.parentElement;
    if (!parent) {
      return;
    }
    const width = Math.max(200, parent.clientWidth);
    const height = Math.max(200, parent.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  updateCameraTransform() {
    const targetY = 0.96;
    const horizontalRadius = Math.cos(this.cameraPitch) * this.cameraDistance;
    const posX = Math.sin(this.cameraYaw) * horizontalRadius;
    const posY = targetY + Math.sin(this.cameraPitch) * this.cameraDistance;
    const posZ = Math.cos(this.cameraYaw) * horizontalRadius;
    this.camera.position.set(posX, posY, posZ);
    this.camera.lookAt(0, targetY, 0);
  }

  bindStaticControls() {
    this.canvasElement.addEventListener('pointerdown', (event) => {
      this.isDraggingOrbit = true;
      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
    });
    window.addEventListener('pointerup', () => {
      this.isDraggingOrbit = false;
    });
    window.addEventListener('pointermove', (event) => {
      if (!this.isDraggingOrbit) {
        return;
      }
      const deltaX = event.clientX - this.lastPointerX;
      const deltaY = event.clientY - this.lastPointerY;
      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
      this.cameraYaw -= deltaX * 0.008;
      this.cameraPitch = Math.max(-0.2, Math.min(1.05, this.cameraPitch + deltaY * 0.006));
      this.updateCameraTransform();
    });
    this.canvasElement.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        this.cameraDistance = Math.max(1.6, Math.min(6.5, this.cameraDistance + event.deltaY * 0.0025));
        this.updateCameraTransform();
      },
      { passive: false }
    );

    this.playToggleButton.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.playToggleButton.textContent = this.isPlaying ? '⏸ 暂停播放' : '▶ 继续播放';
      this.playToggleButton.classList.toggle('active', this.isPlaying);
    });

    this.weaponToggleButton.addEventListener('click', () => {
      this.showWeaponSocket = !this.showWeaponSocket;
      this.weaponToggleButton.textContent = this.showWeaponSocket ? '🗡 双手挂点：开' : '🗡 双手挂点：关';
      this.weaponToggleButton.classList.toggle('active', this.showWeaponSocket);
      for (const attachment of this.socketAttachments.values()) {
        attachment.mesh.visible = this.showWeaponSocket;
      }
    });

    this.resetCameraButton.addEventListener('click', () => {
      this.cameraYaw = 0.52;
      this.cameraPitch = 0.24;
      this.cameraDistance = 3.2;
      this.updateCameraTransform();
    });

    this.globalSpeedSlider.addEventListener('input', () => {
      this.globalPlaybackSpeed = Number(this.globalSpeedSlider.value);
      this.globalSpeedLabel.textContent = `${this.globalPlaybackSpeed.toFixed(2)}x`;
      this.syncLayerPlaybackSpeeds();
    });

    this.hitFlashSlider.addEventListener('input', () => {
      const flashWeight = Number(this.hitFlashSlider.value);
      this.hitFlashLabel.textContent = flashWeight.toFixed(2);
      if (this.actor) {
        this.actor.setHitFlashWeight(flashWeight);
      }
    });

    this.scrubProgressSlider?.addEventListener('input', () => {
      if (!this.actor || !this.atlas) {
        return;
      }
      const ratio = Math.max(0, Math.min(1, Number(this.scrubProgressSlider.value) / 100));
      if (this.scrubProgressLabel) {
        this.scrubProgressLabel.textContent = `${Math.round(ratio * 100)}%`;
      }
      this.isPlaying = false;
      this.playToggleButton.textContent = '▶ 继续播放';
      this.playToggleButton.classList.remove('active');
      for (const layer of this.actor.blendState.layers) {
        const clipDuration = this.actor.getClipDurationSeconds(layer.clipName);
        if (clipDuration > 0) {
          this.actor.setLayerPlayTime(layer.layerId, ratio * clipDuration);
        }
      }
      this.actor.syncUniformsNow();
      this.renderInspectorCode(false);
    });

    this.exportFtatButton.addEventListener('click', () => this.exportFtatBinary());
    this.exportPresetButton.addEventListener('click', () => this.exportCurrentPresetJson());

    const setInspectorTab = (tabName) => {
      this.activeInspectorTab = tabName;
      this.tabBufferButton.classList.toggle('active', tabName === 'buffer');
      this.tabGlslButton.classList.toggle('active', tabName === 'glsl');
      this.tabWgslButton.classList.toggle('active', tabName === 'wgsl');
      this.tabSocketWgslButton?.classList.toggle('active', tabName === 'socket-wgsl');
      this.renderInspectorCode(true);
    };
    this.tabBufferButton.addEventListener('click', () => setInspectorTab('buffer'));
    this.tabGlslButton.addEventListener('click', () => setInspectorTab('glsl'));
    this.tabWgslButton.addEventListener('click', () => setInspectorTab('wgsl'));
    this.tabSocketWgslButton?.addEventListener('click', () => setInspectorTab('socket-wgsl'));

    this.socketHandRButton?.addEventListener('click', () => this.selectActiveSocket('Socket_Hand_R'));
    this.socketHandLButton?.addEventListener('click', () => this.selectActiveSocket('Socket_Hand_L'));
    this.exportSocketsButton?.addEventListener('click', () => this.exportSocketSpecsJson());

    for (const slider of Object.values(this.socketSliders)) {
      slider?.addEventListener('input', () => this.applySocketSlidersToActiveAttachment());
    }
  }

  selectActiveSocket(socketId) {
    this.activeSocketId = socketId;
    this.socketHandRButton?.classList.toggle('active', socketId === 'Socket_Hand_R');
    this.socketHandLButton?.classList.toggle('active', socketId === 'Socket_Hand_L');
    this.syncSocketSlidersFromRegistry();
  }

  syncSocketSlidersFromRegistry() {
    if (!this.socketRegistry) {
      return;
    }
    const entry = this.socketRegistry.getSocket(this.activeSocketId);
    if (!entry) {
      return;
    }
    if (this.socketBoneMetaElement) {
      this.socketBoneMetaElement.textContent = `挂点：${entry.socketId} · 骨骼：${entry.boneName || '未匹配'} (#${entry.boneIndex}) · 模式：GPU 顶点着色器直驱`;
    }
    const { offset, rotationDegrees } = entry.transform;
    const assign = (key, value, digits) => {
      if (this.socketSliders[key]) this.socketSliders[key].value = String(value);
      if (this.socketLabels[key]) this.socketLabels[key].textContent = Number(value).toFixed(digits);
    };
    assign('ox', offset[0], 3);
    assign('oy', offset[1], 3);
    assign('oz', offset[2], 3);
    assign('rx', rotationDegrees[0], 0);
    assign('ry', rotationDegrees[1], 0);
    assign('rz', rotationDegrees[2], 0);
  }

  applySocketSlidersToActiveAttachment() {
    if (!this.socketRegistry) {
      return;
    }
    const nextTransform = {
      offset: [
        Number(this.socketSliders.ox?.value || 0),
        Number(this.socketSliders.oy?.value || 0),
        Number(this.socketSliders.oz?.value || 0),
      ],
      rotationDegrees: [
        Number(this.socketSliders.rx?.value || 0),
        Number(this.socketSliders.ry?.value || 0),
        Number(this.socketSliders.rz?.value || 0),
      ],
    };
    this.socketRegistry.updateSocketTransform(this.activeSocketId, nextTransform);
    const attachment = this.socketAttachments.get(this.activeSocketId);
    attachment?.updateSocketTransform(nextTransform);
    this.syncSocketSlidersFromRegistry();
  }

  exportSocketSpecsJson() {
    if (!this.socketRegistry) {
      return;
    }
    const jsonText = this.socketRegistry.exportSpecsJson();
    const blob = new Blob([jsonText], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = 'character_sockets.json';
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
    this.exportToastElement.textContent = `已导出角色挂点配置 JSON（${this.socketRegistry.entries.length} 个显式挂点）。`;
  }

  async bootstrap() {
    try {
      const heroSource = await loadEditorHeroSource();
      this.assetSourceBadge.textContent = heroSource.sourceLabel;

      const atlas = bakeBoneTextureFromThreeSkinnedMesh(
        THREE,
        heroSource.skinnedMesh,
        heroSource.clips,
        {
          animationRoot: heroSource.animationRoot,
          sampleFrameRate: 30,
          precision: 'float16',
        }
      );
      this.atlas = atlas;
      this.upperBodyBoneMask = createBoneMaskFromNames(
        atlas,
        DEFAULT_UPPER_BODY_BONE_KEYWORDS,
        0,
        1
      );

      const boneDataTexture = createBoneDataTexture(THREE, atlas);
      const initialLayers = atlas.clips.map((clip, index) => ({
        layerId: clip.name,
        clipName: clip.name,
        weight: index === 0 ? 1 : 0,
        playbackSpeed: 1,
        layerMode: 'base',
      }));

      const boneSocketOffsetMatrices = computeBoneSocketOffsetMatrices(
        THREE,
        heroSource.skinnedMesh
      );

      this.actor = createMultiClipBoneTextureActor(
        THREE,
        heroSource.skinnedMesh.geometry,
        heroSource.skinnedMesh.material,
        atlas,
        initialLayers,
        {
          boneDataTexture,
          boneSocketOffsetMatrices,
          maxActiveClips: MAX_EDITOR_BLEND_CLIPS,
          enableHitFlash: true,
        }
      );
      this.actorRoot.add(this.actor.mesh);

      // 构建显式挂点表，并以 WebGL2 GPU 直驱挂点绑定右手砍刀与左手管钳（零 CPU decompose）
      this.socketRegistry = createCharacterSocketRegistry(atlas, DEFAULT_CHARACTER_SOCKET_SPECS);
      const rightSocket = this.socketRegistry.getSocket('Socket_Hand_R');
      if (rightSocket && heroSource.rightWeaponGeometry) {
        const macheteAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.actor,
          rightSocket,
          heroSource.rightWeaponGeometry,
          heroSource.weaponMaterial
        );
        if (macheteAttachment) {
          macheteAttachment.mesh.visible = this.showWeaponSocket;
          this.actorRoot.add(macheteAttachment.mesh);
          this.socketAttachments.set('Socket_Hand_R', macheteAttachment);
        }
      }

      const leftSocket = this.socketRegistry.getSocket('Socket_Hand_L');
      if (leftSocket && heroSource.leftWeaponGeometry) {
        const wrenchAttachment = attachMeshToActorGpuSocket(
          THREE,
          this.actor,
          leftSocket,
          heroSource.leftWeaponGeometry,
          heroSource.weaponMaterial
        );
        if (wrenchAttachment) {
          wrenchAttachment.mesh.visible = this.showWeaponSocket;
          this.actorRoot.add(wrenchAttachment.mesh);
          this.socketAttachments.set('Socket_Hand_L', wrenchAttachment);
        }
      }
      this.selectActiveSocket('Socket_Hand_R');
      window.__EDITOR_DEBUG__ = this;

      this.buildStaticBoneTextureHeatmap();
      this.buildPresetButtons();
      this.buildClipSliderRows();

      // 默认启用“战斗突进 (3动混)”预设，一打开页面就能看到多动作 GPU 实时混合与多条扫描线
      const defaultPreset =
        this.presets.find((preset) => preset.presetId === 'combat_rush') || this.presets[0];
      if (defaultPreset) {
        this.applyPreset(defaultPreset);
      }

      const halfByteKilobytes = ((atlas.halfData ? atlas.halfData.byteLength : 0) / 1024).toFixed(1);
      this.atlasStatsBar.textContent =
        `尺寸：${atlas.textureWidth}×${atlas.textureHeight} px · 骨骼：${atlas.boneCount} · 剪辑：${atlas.clips.length} · 总帧：${atlas.totalFrames} · Float16：${halfByteKilobytes} KB`;

      this.renderInspectorCode(true);
      this.startLoop();
    } catch (error) {
      this.assetSourceBadge.textContent = `初始化失败：${error.message}`;
      this.codeInspectorElement.textContent = String(error.stack || error);
    }
  }

  buildPresetButtons() {
    const clipNames = this.atlas.clips.map((clip) => clip.name);
    this.presets = buildDefaultBlendPresets(clipNames);
    this.presetButtonsContainer.innerHTML = '';

    for (const preset of this.presets) {
      const button = document.createElement('button');
      button.className = 'ed-btn';
      button.dataset.presetId = preset.presetId;
      button.textContent = preset.displayName;
      button.addEventListener('click', () => this.applyPreset(preset));
      this.presetButtonsContainer.appendChild(button);
    }
  }

  buildClipSliderRows() {
    this.clipSlidersContainer.innerHTML = '';
    this.clipRowControls.clear();

    this.atlas.clips.forEach((clip, clipIndex) => {
      const colorHex = CLIP_PALETTE_COLORS[clipIndex % CLIP_PALETTE_COLORS.length];
      const rowElement = document.createElement('div');
      rowElement.className = 'clip-row';

      const nameCell = document.createElement('div');
      nameCell.className = 'clip-name-cell';
      nameCell.innerHTML = `
        <span class="clip-color-dot" style="background:${colorHex}"></span>
        <div style="min-width:0">
          <div class="clip-name-text" title="${clip.name}">${clip.name}</div>
          <div class="clip-frame-meta">F${clip.startFrame}..${clip.endFrame}</div>
        </div>
      `;

      const weightSlider = document.createElement('input');
      weightSlider.type = 'range';
      weightSlider.min = '0';
      weightSlider.max = '1';
      weightSlider.step = '0.01';
      weightSlider.value = '0';

      const weightReadout = document.createElement('span');
      weightReadout.className = 'clip-weight-readout';
      weightReadout.textContent = '0.00';

      const modeToggleButton = document.createElement('button');
      modeToggleButton.className = 'mode-toggle-btn';
      modeToggleButton.textContent = '全身 Base';
      modeToggleButton.title = '切换全身混合层或上半身骨骼遮罩层';

      weightSlider.addEventListener('input', () => {
        const nextWeight = Number(weightSlider.value);
        const existingLayer = this.actor.blendState.layers.find(
          (layer) => layer.layerId === clip.name
        );
        upsertBlendLayer(this.actor.blendState, this.atlas, {
          layerId: clip.name,
          clipName: clip.name,
          weight: nextWeight,
          playbackSpeed: this.globalPlaybackSpeed,
          layerMode: existingLayer?.layerMode || 'base',
          boneMask: existingLayer?.layerMode === 'masked' ? this.upperBodyBoneMask : null,
        });
        this.actor.syncUniformsNow();
        this.activePresetId = '';
        this.highlightActivePresetButton();
        this.refreshSliderReadouts();
      });

      modeToggleButton.addEventListener('click', () => {
        const layer = this.actor.blendState.layers.find((entry) => entry.layerId === clip.name);
        if (!layer) {
          return;
        }
        const nextMode = layer.layerMode === 'masked' ? 'base' : 'masked';
        layer.layerMode = nextMode;
        layer.boneMask = nextMode === 'masked' ? this.upperBodyBoneMask : null;
        this.actor.syncUniformsNow();
        this.refreshSliderReadouts();
      });

      rowElement.append(nameCell, weightSlider, weightReadout, modeToggleButton);
      this.clipSlidersContainer.appendChild(rowElement);
      this.clipRowControls.set(clip.name, {
        weightSlider,
        weightReadout,
        modeToggleButton,
        colorHex,
      });
    });
  }

  applyPreset(preset) {
    if (!this.actor || !this.atlas) {
      return;
    }
    const { normalizedPreset } = applyBlendPresetToState(this.actor.blendState, this.atlas, preset);
    for (const layer of this.actor.blendState.layers) {
      this.actor.setLayerPlayTime(layer.layerId, 0);
    }
    this.activePresetId = normalizedPreset.presetId;
    this.globalPlaybackSpeed = normalizedPreset.globalPlaybackSpeed;
    this.globalSpeedSlider.value = String(this.globalPlaybackSpeed);
    this.globalSpeedLabel.textContent = `${this.globalPlaybackSpeed.toFixed(2)}x`;

    this.hitFlashSlider.value = String(normalizedPreset.hitFlashWeight);
    this.hitFlashLabel.textContent = normalizedPreset.hitFlashWeight.toFixed(2);
    this.actor.setHitFlashWeight(normalizedPreset.hitFlashWeight);
    this.actor.syncUniformsNow();

    this.presetDescElement.textContent = normalizedPreset.description || normalizedPreset.displayName;
    this.highlightActivePresetButton();
    this.refreshSliderReadouts();
    this.renderInspectorCode(true);
  }

  highlightActivePresetButton() {
    for (const button of this.presetButtonsContainer.querySelectorAll('button')) {
      button.classList.toggle('active', button.dataset.presetId === this.activePresetId);
    }
  }

  syncLayerPlaybackSpeeds() {
    if (!this.actor) {
      return;
    }
    for (const layer of this.actor.blendState.layers) {
      layer.playbackSpeed = this.globalPlaybackSpeed;
    }
  }

  refreshSliderReadouts() {
    if (!this.actor || !this.atlas) {
      return;
    }
    const resolved = resolveActiveBlendEntries(this.actor.blendState, this.atlas);
    const normalizedMap = new Map();
    for (const entry of [...resolved.baseEntries, ...resolved.maskedEntries]) {
      normalizedMap.set(entry.clipName, entry.normalizedWeight);
    }

    for (const layer of this.actor.blendState.layers) {
      const control = this.clipRowControls.get(layer.clipName);
      if (!control) {
        continue;
      }
      control.weightSlider.value = layer.weight.toFixed(2);
      const effectiveNorm = normalizedMap.get(layer.clipName) || 0;
      control.weightReadout.textContent = `${Math.round(effectiveNorm * 100)}%`;
      const isMasked = layer.layerMode === 'masked';
      control.modeToggleButton.classList.toggle('masked', isMasked);
      control.modeToggleButton.textContent = isMasked ? '上半身遮罩' : '全身 Base';
    }

    const totalActiveCount = resolved.baseEntries.length + resolved.maskedEntries.length;
    this.activeSlotsBadge.textContent = `${totalActiveCount} / ${MAX_EDITOR_BLEND_CLIPS} 路激活`;
  }

  /**
   * 预生成静态 2D BoneTexture 像素热力图（让开发者直观看到每根骨骼每一帧的数据分布）。
   */
  buildStaticBoneTextureHeatmap() {
    const width = this.atlas.textureWidth;
    const height = this.atlas.textureHeight;
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext('2d');
    const imageData = offCtx.createImageData(width, height);
    const pixels = imageData.data;
    const floatData = this.atlas.floatData;

    for (let texelIndex = 0; texelIndex < width * height; texelIndex += 1) {
      const floatBase = texelIndex * 4;
      const pixelBase = texelIndex * 4;
      const rVal = Math.tanh(floatData[floatBase + 0] * 0.9) * 0.5 + 0.5;
      const gVal = Math.tanh(floatData[floatBase + 1] * 0.9) * 0.5 + 0.5;
      const bVal = Math.tanh(floatData[floatBase + 2] * 0.9) * 0.5 + 0.5;
      const translationBoost = Math.min(0.35, Math.abs(floatData[floatBase + 3]) * 0.18);

      pixels[pixelBase + 0] = Math.round(Math.min(1, rVal + translationBoost) * 255);
      pixels[pixelBase + 1] = Math.round(Math.min(1, gVal + translationBoost * 0.5) * 255);
      pixels[pixelBase + 2] = Math.round(Math.min(1, bVal) * 255);
      pixels[pixelBase + 3] = 255;
    }

    offCtx.putImageData(imageData, 0, 0);
    this.staticHeatmapOffscreenCanvas = offscreen;
  }

  /**
   * 每帧刷新 2D BoneTexture 热力图与当前 GPU 正在采样的实时帧扫描线。
   */
  drawBoneTextureHeatmapOverlay() {
    if (!this.atlas || !this.staticHeatmapOffscreenCanvas) {
      return;
    }
    const ctx = this.heatmapContext;
    const canvasWidth = this.heatmapCanvas.width;
    const canvasHeight = this.heatmapCanvas.height;
    const labelRailWidth = 86;
    const textureDrawWidth = canvasWidth - labelRailWidth;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#111215';
    ctx.fillRect(0, 0, labelRailWidth, canvasHeight);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.staticHeatmapOffscreenCanvas,
      labelRailWidth,
      0,
      textureDrawWidth,
      canvasHeight
    );

    const totalFrames = Math.max(1, this.atlas.totalFrames);

    // 左侧动作剪辑分段色带与名称
    this.atlas.clips.forEach((clip, clipIndex) => {
      const colorHex = CLIP_PALETTE_COLORS[clipIndex % CLIP_PALETTE_COLORS.length];
      const yStart = (clip.startFrame / totalFrames) * canvasHeight;
      const yEnd = ((clip.endFrame + 1) / totalFrames) * canvasHeight;
      const bandHeight = Math.max(2, yEnd - yStart);

      ctx.fillStyle = colorHex;
      ctx.fillRect(0, yStart, 6, bandHeight);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, yStart);
      ctx.lineTo(canvasWidth, yStart);
      ctx.stroke();

      ctx.fillStyle = '#ebe3d3';
      ctx.font = 'bold 10px Consolas, "Microsoft YaHei", sans-serif';
      if (bandHeight >= 11) {
        ctx.fillText(clip.name.slice(0, 10), 10, yStart + Math.min(bandHeight - 3, 12));
      }
    });

    // 叠加当前正在被 GPU 采样的水平扫描线
    const resolved = resolveActiveBlendEntries(this.actor.blendState, this.atlas);
    const activeEntries = [...resolved.baseEntries, ...resolved.maskedEntries];
    for (const entry of activeEntries) {
      const clipIndex = this.atlas.clips.findIndex((clip) => clip.name === entry.clipName);
      const colorHex = CLIP_PALETTE_COLORS[Math.max(0, clipIndex) % CLIP_PALETTE_COLORS.length];
      const currentFrameFloat = entry.frameIndexA + entry.frameFraction;
      const scanY = (currentFrameFloat / totalFrames) * canvasHeight;

      ctx.strokeStyle = colorHex;
      ctx.lineWidth = Math.max(1.5, 1 + entry.normalizedWeight * 2.5);
      ctx.beginPath();
      ctx.moveTo(labelRailWidth, scanY);
      ctx.lineTo(canvasWidth, scanY);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }

  renderInspectorCode(forceUpdate = false) {
    if (!this.actor || !this.atlas) {
      return;
    }
    if (this.activeInspectorTab === 'glsl') {
      if (forceUpdate) {
        this.codeInspectorElement.textContent =
          buildMultiClipBlendGlslSnippet(MAX_EDITOR_BLEND_CLIPS).trim();
      }
      return;
    }
    if (this.activeInspectorTab === 'wgsl') {
      if (forceUpdate) {
        this.codeInspectorElement.textContent =
          buildMultiClipBlendWgslSnippet(MAX_EDITOR_BLEND_CLIPS).trim();
      }
      return;
    }
    if (this.activeInspectorTab === 'socket-wgsl') {
      if (forceUpdate) {
        this.codeInspectorElement.textContent =
          buildGpuSocketComputeWgslSnippet(MAX_EDITOR_BLEND_CLIPS).trim();
      }
      return;
    }

    // 实时显示传入 GPU 的 uMultiClipBlendSlots vec4 紧凑数组
    const resolved = resolveActiveBlendEntries(this.actor.blendState, this.atlas);
    const combined = [...resolved.baseEntries, ...resolved.maskedEntries];
    const lines = [
      `// 实时 GPU Uniform Buffer: uMultiClipActiveCount = ${combined.length} (Max ${MAX_EDITOR_BLEND_CLIPS})`,
      '// 格式: vec4(frameIndexA, frameIndexB, frameFraction, normalizedWeight)',
    ];
    for (let slotIndex = 0; slotIndex < MAX_EDITOR_BLEND_CLIPS; slotIndex += 1) {
      const base = slotIndex * 4;
      const frameA = this.actor.packedFloatBuffer[base + 0];
      const frameB = this.actor.packedFloatBuffer[base + 1];
      const frac = this.actor.packedFloatBuffer[base + 2];
      const weight = this.actor.packedFloatBuffer[base + 3];
      const entry = combined[slotIndex];
      const tag = entry
        ? `${entry.clipName} [${entry.layerMode === 'masked' ? 'UPPER_MASK' : 'BASE'}]`
        : 'idle_slot';
      lines.push(
        `slot[${slotIndex}] = vec4(${frameA.toFixed(0).padStart(3)}, ${frameB.toFixed(0).padStart(3)}, ${frac.toFixed(2)}, ${weight.toFixed(3)})  // ${tag}`
      );
    }
    this.codeInspectorElement.textContent = lines.join('\n');
  }

  exportFtatBinary() {
    if (!this.atlas) {
      return;
    }
    const binaryBytes = encodeBoneTextureAtlas(this.atlas, { precision: 'float16' });
    const blob = new Blob([binaryBytes], { type: 'application/octet-stream' });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = 'hero_linchuan_bone_atlas.ftat';
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
    this.exportToastElement.textContent =
      `已导出 FTAT v1 二进制骨骼贴图（${(binaryBytes.byteLength / 1024).toFixed(1)} KB，Float16）。`;
  }

  exportCurrentPresetJson() {
    if (!this.actor || !this.atlas) {
      return;
    }
    const presetObject = {
      presetId: this.activePresetId || 'custom_blend',
      displayName: this.activePresetId || '自定义混合预设',
      globalPlaybackSpeed: this.globalPlaybackSpeed,
      hitFlashWeight: this.actor.blendState.customEffectWeight,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: this.actor.blendState.layers
        .filter((layer) => layer.weight > 0.0001)
        .map((layer) => ({
          clipName: layer.clipName,
          weight: Number(layer.weight.toFixed(3)),
          playbackSpeed: Number((layer.playbackSpeed / Math.max(0.01, this.globalPlaybackSpeed)).toFixed(2)),
          layerMode: layer.layerMode,
        })),
    };

    const jsonText = serializeBlendPresetToJson(
      presetObject,
      this.atlas.clips.map((clip) => clip.name)
    );
    const blob = new Blob([jsonText], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = `${presetObject.presetId}.blend-preset.json`;
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
    this.exportToastElement.textContent = `已导出混合预设 JSON（${presetObject.layers.length} 个活跃动作层）。`;
  }

  startLoop() {
    const tick = (nowTimestamp) => {
      const rawDelta = Math.min(0.05, Math.max(0, (nowTimestamp - this.lastFrameTimestamp) / 1000));
      this.lastFrameTimestamp = nowTimestamp;
      this.smoothedFrameDelta = this.smoothedFrameDelta * 0.9 + Math.max(0.001, rawDelta) * 0.1;

      if (this.actor) {
        const packed = this.isPlaying
          ? this.actor.update(rawDelta)
          : this.actor.syncUniformsNow();

        // 武器挂点已完全由 GPU 顶点着色器直驱，渲染循环无需 CPU decompose
        const fps = Math.round(1 / Math.max(0.001, this.smoothedFrameDelta));
        const activeSocket = this.socketRegistry?.getSocket(this.activeSocketId);
        const socketLabel = activeSocket
          ? `${activeSocket.socketId}→${activeSocket.boneName || '未匹配'} (GPU)`
          : '无';
        this.viewportMetricsElement.textContent =
          `活跃采样槽：${packed.activeClipCount} / ${MAX_EDITOR_BLEND_CLIPS} · 挂点：${socketLabel} · ${fps} FPS · DC ${this.renderer.info.render.calls}`;

        this.drawBoneTextureHeatmapOverlay();

        if (this.activeInspectorTab === 'buffer' && nowTimestamp - this.lastBufferInspectorUpdate > 120) {
          this.lastBufferInspectorUpdate = nowTimestamp;
          this.renderInspectorCode(false);
        }
      }

      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }
}

new AnimBlendEditorApp();
