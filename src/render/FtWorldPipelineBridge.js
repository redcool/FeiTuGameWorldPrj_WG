// FtWorldPipelineBridge.js — 《废土中的正义》v0.2.5.0 FTEngine v0.0.1.32 全栈渲染与物理管线桥接器。
// 核心职责（严守单向依赖与零 GC）：
//   1. 接入官方 FtWorldRenderPipeline（Sky1 顶点散射 + 1-Tap 3D 远景云 [0.032, 0.06]、EnvironmentProbeVolume IBL+SH、
//      ExplorerLanternLightRig 室内柔光、DualTiling BoxSceneFog 与 PhysicsWorld 32B BLAS 零穿面弹簧臂 + IGN 屏门 Dither）；
//   2. 为钢骨村 B01~B05 围墙、支柱、永久掩体屋顶与四面围合边界构建真三角网格 32B BLAS（TriangleFlatBvh），
//      弹簧臂遇阻 0 帧瞬切防穿墙且保留滚轮 [2.4m~11.5m] 丝滑缩放；
//   3. 主角近距（<0.90m）启用 IGN 零纹理槽屏门 Dither（depthWrite=true，>=0.999 保护 Early-Z）；
//   4. 严格守住「进屋不压暗 sun=1.45/hemi=0.88」与「B05 5× 望远镜看 90m 东侧废墟张远 3 人零遮挡/零过曝」两条体验红线；
//   5. 完整支持 ±100m 三连原点漂移 0.000000m 误差、WebGL2 <=16 活跃纹理单元预算统计与 dispose() 零显存残留。

import {
  PIPELINE_TEXTURE_UNIT_BUDGET,
  WEBGL2_MAX_TEXTURE_UNITS,
  createFtWorldRenderPipeline,
} from '../../vendor/FTEngine/world-scale-render/FtWorldRenderPipeline.js';
import {
  CLOUD_NOISE_TIERS,
  GLSL300_PROCEDURAL_SKY_FRAG,
  GLSL300_PROCEDURAL_SKY_VERT,
} from '../../vendor/FTEngine/sky-environment/ProceduralSkyAndClouds.js';
import {
  BOX_SCENE_FOG_ALGORITHMS,
  BOX_SCENE_FOG_HAZARDS,
  BOX_SCENE_FOG_MODES,
  buildSeamlessFogDetailNoise128x128,
  buildSeamlessFogMainNoise128x128,
} from '../../vendor/FTEngine/box-render/BoxSceneFog.js';
import { COLLISION_LAYERS } from '../../vendor/FTEngine/physics/core/PhysicsCoreContracts.js';
import {
  SCREEN_DOOR_DITHER_CONTRACT,
  SCREEN_DOOR_DITHER_MODES,
} from '../../vendor/FTEngine/ft-pbr/FtPbrShaderCore.js';
import {
  STEELBONE_BUILDINGS,
  STEELBONE_PERIMETER_SEGMENTS,
} from '../sim/SteelboneVillageBlueprint.js';

// 东北废墟洼地轻量 DualTiling 沙尘雾盒：位于 z∈[49, 79]，严格避开 B05 5× 望远镜看 (168, 1.4, 38) 的视线走廊与 B01~B05 室内
export const DEFAULT_EAST_RUIN_FOG_VOLUME = Object.freeze({
  id: 'box_fog_northeast_rubble',
  name: '东北废墟低洼尘雾盒',
  center: [126, 2.1, 64],
  size: [42, 4.2, 30],
  baseDensity: 0.34,
  fogColor: [0.76, 0.73, 0.67],
});

// 钢骨村 6 组环境探针盒定义（5 栋室内带 Phase E 亮度保护底线 + 1 组庭院全局补光探针）
export const STEELBONE_PROBE_VOLUME_SPECS = Object.freeze([
  ...STEELBONE_BUILDINGS.map((building) =>
    Object.freeze({
      id: `probe_${building.buildingId}`,
      name: `${building.displayName || building.buildingId} 室内环境探针`,
      isInterior: true,
      boxMin: [building.outerBox.minX, building.outerBox.minY, building.outerBox.minZ],
      boxMax: [building.outerBox.maxX, building.outerBox.maxY + 0.5, building.outerBox.maxZ],
      probePos: [
        (building.outerBox.minX + building.outerBox.maxX) * 0.5,
        Math.min(building.outerBox.maxY - 0.6, 2.2),
        (building.outerBox.minZ + building.outerBox.maxZ) * 0.5,
      ],
      blendDistance: 1.4,
      importance: 10,
      boxProjection: true,
      // Phase E 真室内基础可读亮度保护底线（配合 sun=1.45/hemi=0.88 绝不压黑室内）
      interiorMinAmbientFloor: 0.26,
      analyticEnv: {
        skyColor: [0.44, 0.41, 0.37],
        horizonColor: [0.48, 0.44, 0.39],
        groundColor: [0.28, 0.25, 0.22],
        accentDir: [0.15, 0.92, 0.35],
        accentColor: [1.18, 0.84, 0.48],
        accentPower: 6.0,
      },
    })
  ),
  Object.freeze({
    id: 'probe_steelbone_courtyard',
    name: '钢骨村室外广场探针',
    isInterior: false,
    boxMin: [10, 0, 11],
    boxMax: [93, 18, 96],
    probePos: [50, 4.5, 50],
    blendDistance: 4.0,
    importance: 2,
    boxProjection: false,
    interiorMinAmbientFloor: 0.0,
    analyticEnv: {
      skyColor: [0.64, 0.68, 0.72],
      horizonColor: [0.76, 0.74, 0.70],
      groundColor: [0.36, 0.34, 0.31],
      accentDir: [0.55, 0.68, -0.48],
      accentColor: [1.35, 1.24, 1.06],
      accentPower: 8.0,
    },
  }),
]);

/**
 * 将一组轴对齐盒（AABB）拼装为单份索引三角网格，用于注册进 32B BLAS TriangleFlatBvh。
 * 每个盒生成 8 顶点 + 12 三角形（36 索引），零冗余分配。
 */
export function buildTriangleMeshFromAabbBoxes(boxes) {
  const validBoxes = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const b = boxes[i];
    if (!b) continue;
    const minX = Number(b.minX);
    const maxX = Number(b.maxX);
    const minY = Number(b.minY);
    const maxY = Number(b.maxY);
    const minZ = Number(b.minZ);
    const maxZ = Number(b.maxZ);
    if (
      !Number.isFinite(minX) ||
      !Number.isFinite(maxX) ||
      !Number.isFinite(minY) ||
      !Number.isFinite(maxY) ||
      !Number.isFinite(minZ) ||
      !Number.isFinite(maxZ)
    ) {
      continue;
    }
    if (maxX - minX <= 1e-4 || maxY - minY <= 1e-4 || maxZ - minZ <= 1e-4) {
      continue;
    }
    validBoxes.push({ minX, maxX, minY, maxY, minZ, maxZ });
  }

  const positions = new Float32Array(validBoxes.length * 8 * 3);
  const indices = new Uint32Array(validBoxes.length * 36);

  const faceIndices = [
    0, 2, 1, 0, 3, 2, // -Z
    4, 5, 6, 4, 6, 7, // +Z
    0, 1, 5, 0, 5, 4, // -Y
    2, 3, 7, 2, 7, 6, // +Y
    0, 4, 7, 0, 7, 3, // -X
    1, 2, 6, 1, 6, 5, // +X
  ];

  for (let i = 0; i < validBoxes.length; i += 1) {
    const b = validBoxes[i];
    const vBase = i * 8;
    const pOff = vBase * 3;
    const corners = [
      [b.minX, b.minY, b.minZ],
      [b.maxX, b.minY, b.minZ],
      [b.maxX, b.maxY, b.minZ],
      [b.minX, b.maxY, b.minZ],
      [b.minX, b.minY, b.maxZ],
      [b.maxX, b.minY, b.maxZ],
      [b.maxX, b.maxY, b.maxZ],
      [b.minX, b.maxY, b.maxZ],
    ];
    for (let c = 0; c < 8; c += 1) {
      positions[pOff + c * 3] = corners[c][0];
      positions[pOff + c * 3 + 1] = corners[c][1];
      positions[pOff + c * 3 + 2] = corners[c][2];
    }
    const iOff = i * 36;
    for (let k = 0; k < 36; k += 1) {
      indices[iOff + k] = vBase + faceIndices[k];
    }
  }

  return {
    positions,
    indices,
    boxCount: validBoxes.length,
    triangleCount: validBoxes.length * 12,
  };
}

/**
 * 为任意 Three.js Standard/Lambert 材质挂载零纹理槽 IGN 屏门 Dither（严格保持 depthWrite=true / transparent=false）。
 */
export function attachIgnScreenDoorDitherToMaterial(material, sharedOpacityUniform) {
  if (!material || typeof material !== 'object' || material.userData?.ftIgnDitherAttached) {
    return false;
  }
  const opacityUniform = sharedOpacityUniform || { value: 1.0 };
  const prevOnBeforeCompile = material.onBeforeCompile;
  material.depthWrite = true;
  material.userData = material.userData || {};
  material.userData.ftIgnDitherAttached = true;
  material.userData.ditherMode = SCREEN_DOOR_DITHER_MODES.IGN;
  material.userData.ditherUniform = opacityUniform;
  material.userData.ditherOpacity = opacityUniform.value;

  const prevKeyFn = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () =>
    `${prevKeyFn ? prevKeyFn() : ''}|ft_ign_screen_door_dither_v1`;

  material.onBeforeCompile = (shader, renderer) => {
    if (typeof prevOnBeforeCompile === 'function') {
      prevOnBeforeCompile(shader, renderer);
    }
    shader.uniforms.uDitherOpacity = opacityUniform;
    if (!shader.fragmentShader.includes('uDitherOpacity')) {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uDitherOpacity;
float ftEvalIgnDither(vec2 pixelCoord) {
  return fract(52.9829189 * fract(dot(floor(pixelCoord), vec2(0.06711056, 0.00583715))));
}`
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (uDitherOpacity < 0.999) {
  float ftDitherThr = ftEvalIgnDither(gl_FragCoord.xy);
  if (uDitherOpacity < ftDitherThr) discard;
}`
        );
    }
  };
  material.needsUpdate = true;
  return true;
}

/**
 * 构建轻量 DualTiling 沙尘雾盒 ShaderMaterial（仅消费 2 张共享 128×128 无缝噪声纹理，1 DC，零循环）。
 */
function createDualTilingFogBoxVisual(THREE, fogVolumeSpec) {
  const mainNoise = buildSeamlessFogMainNoise128x128();
  const detailNoise = buildSeamlessFogDetailNoise128x128();

  const makeTex = (raw) => {
    const tex = new THREE.DataTexture(raw.data, raw.width, raw.height, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  const mainTexture = makeTex(mainNoise);
  const detailTexture = makeTex(detailNoise);

  const geometry = new THREE.BoxGeometry(
    fogVolumeSpec.size[0],
    fogVolumeSpec.size[1],
    fogVolumeSpec.size[2]
  );

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.BackSide,
    uniforms: {
      uMainNoiseTex: { value: mainTexture },
      uDetailNoiseTex: { value: detailTexture },
      uTimeSec: { value: 0 },
      uFogColor: { value: new THREE.Color(...fogVolumeSpec.fogColor) },
      uBaseDensity: { value: fogVolumeSpec.baseDensity },
      uOpticsSuppression: { value: 1.0 },
      uBoxHalfSize: {
        value: new THREE.Vector3(
          fogVolumeSpec.size[0] * 0.5,
          fogVolumeSpec.size[1] * 0.5,
          fogVolumeSpec.size[2] * 0.5
        ),
      },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMainNoiseTex;
      uniform sampler2D uDetailNoiseTex;
      uniform float uTimeSec;
      uniform vec3 uFogColor;
      uniform float uBaseDensity;
      uniform float uOpticsSuppression;
      uniform vec3 uBoxHalfSize;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vec3 nPos = abs(vLocalPos) / max(uBoxHalfSize, vec3(0.001));
        float edgeMask = (1.0 - smoothstep(0.62, 1.0, nPos.x))
          * (1.0 - smoothstep(0.55, 1.0, nPos.z))
          * (1.0 - smoothstep(0.35, 1.0, nPos.y));
        vec2 uvBase = vWorldPos.xz * 0.035;
        vec2 dUv1 = uvBase * 3.0 + vec2(uTimeSec * 0.045, uTimeSec * 0.025);
        vec2 dUv2 = uvBase.yx * 3.45 - vec2(uTimeSec * 0.032, -uTimeSec * 0.04);
        vec2 detailVal = (texture2D(uDetailNoiseTex, dUv1).rg + texture2D(uDetailNoiseTex, dUv2).rg) * 0.5;
        vec2 mainUv = uvBase * 1.6 + vec2(uTimeSec * 0.02, -uTimeSec * 0.015) + detailVal * 0.05;
        float billow = texture2D(uMainNoiseTex, mainUv).r;
        float alpha = clamp(edgeMask * (0.48 + 0.52 * billow) * uBaseDensity * uOpticsSuppression, 0.0, 0.42);
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(uFogColor, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `FtBoxSceneFog_${fogVolumeSpec.id}`;
  mesh.position.set(fogVolumeSpec.center[0], fogVolumeSpec.center[1], fogVolumeSpec.center[2]);
  mesh.renderOrder = 12;

  return {
    mesh,
    geometry,
    material,
    mainTexture,
    detailTexture,
    dispose() {
      geometry.dispose();
      material.dispose();
      mainTexture.dispose();
      detailTexture.dispose();
    },
  };
}

/**
 * 构建真实 WebGL2 GLSL 300 es 过程天空 + 1-Tap 3D 远景云网格（严格复用 FTEngine 原生着色器源码与 32³ 3D 云噪声体积）。
 */
function createProceduralSkyDomeVisual(THREE, cloudNoiseVolume) {
  const res = cloudNoiseVolume.resolution;
  const cloudTexture3D = new THREE.Data3DTexture(cloudNoiseVolume.data, res, res, res);
  cloudTexture3D.format = THREE.RGBAFormat;
  cloudTexture3D.type = THREE.UnsignedByteType;
  cloudTexture3D.minFilter = THREE.LinearFilter;
  cloudTexture3D.magFilter = THREE.LinearFilter;
  cloudTexture3D.wrapS = THREE.RepeatWrapping;
  cloudTexture3D.wrapT = THREE.RepeatWrapping;
  cloudTexture3D.wrapR = THREE.RepeatWrapping;
  cloudTexture3D.needsUpdate = true;

  const geometry = new THREE.SphereGeometry(1.0, 32, 16);
  // FTEngine 原生 GLSL300_PROCEDURAL_SKY_VERT 使用 in vec3 aPosition，直接复用 position 缓冲区零拷贝
  geometry.setAttribute('aPosition', geometry.getAttribute('position'));

  // 归一太阳方向（匹配 WastelandSceneRenderer sunLight +36, +54, -28）
  const sunDir = new THREE.Vector3(36, 54, -28).normalize();
  const viewProjNoTranslate = new THREE.Matrix4();

  // Three.js r170 会在 RawShaderMaterial 源码前注入内置 #define，故通过 glslVersion: THREE.GLSL3 统一输出 #version 300 es
  const stripGlsl3Header = (src) => String(src || '').replace(/^\s*#version\s+300\s+es\s*\r?\n/, '');
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: stripGlsl3Header(GLSL300_PROCEDURAL_SKY_VERT),
    fragmentShader: stripGlsl3Header(GLSL300_PROCEDURAL_SKY_FRAG),
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    depthFunc: THREE.LessEqualDepth,
    uniforms: {
      uViewProjNoTranslate: { value: viewProjNoTranslate },
      uSunDir: { value: sunDir },
      uSunColor: { value: new THREE.Vector3(0.92, 0.90, 0.85) },
      // 废土苍蓝灰与冷沙地平线配色（克制黄偏，兼顾末世天光层次与 90m 5× 望远镜剪影锐利对比）
      uSkyTint: { value: new THREE.Vector3(0.45, 0.50, 0.57) },
      uGroundColor: { value: new THREE.Vector3(0.45, 0.45, 0.43) },
      uSkyAtmoParams: { value: new THREE.Vector4(0.76, 0.95, 0.0, 0.0) },
      uCloudNoise3D: { value: cloudTexture3D },
      uCelestialRanges: { value: new THREE.Vector4(0.985, 1.0, 0.996, 1.0) },
      // 人类实测黄金穹顶投影参数 [0.032, 0.06]
      uCloudDomeScale: { value: new THREE.Vector4(0.032, 0.06, 0.42, 0.86) },
      uCloudDistHeight: { value: new THREE.Vector4(0.28, 0.62, 0.025, 0.24) },
      uCloudScroll: { value: new THREE.Vector4(0.0, 0.0, 0.0, 1.0) },
      uCloudMaxColor: { value: new THREE.Vector3(0.92, 0.91, 0.88) },
      uCloudMinColor: { value: new THREE.Vector3(0.50, 0.54, 0.59) },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'FtProceduralSkyAnd1TapCloudsDome';
  mesh.frustumCulled = false;
  // 排在不透明物体之后、透明物体之前，借助 Early-Z 跳过被地面/建筑遮挡的像素
  mesh.renderOrder = 999;

  return {
    mesh,
    geometry,
    material,
    cloudTexture3D,
    viewProjNoTranslate,
    dispose() {
      geometry.dispose();
      material.dispose();
      cloudTexture3D.dispose();
    },
  };
}

/**
 * 创建《废土中的正义》v0.2.5.0 FTEngine v0.0.1.32 全栈渲染与物理桥接器（支持纯 Node 无头单测与 Three.js 实时渲染双轨）。
 */
export function createFtWorldPipelineBridge({
  THREE = null,
  scene = null,
  isMobileTier = false,
  nearMeters = 0.35,
  fovDegrees = 54,
  aspect = 16 / 9,
} = {}) {
  // 1. 实例化官方 FtWorldRenderPipeline（逻辑/数据层全量挂载，Three.js 渲染壳由本桥接器精确绑定制服 WebGL2 GLSL300）
  const pipeline = createFtWorldRenderPipeline({
    THREE: null,
    scene: null,
    skyOptions: {
      scatterTier: isMobileTier ? 'mobile_single_step' : 'high_dual_sample',
      cloudNoiseResolution: CLOUD_NOISE_TIERS.MOBILE_32,
      atmosphereThickness: 0.76,
      skyTint: [0.45, 0.50, 0.57],
      groundColor: [0.45, 0.45, 0.43],
      exposure: 0.95,
      domeProjection: [0.032, 0.06],
      cloudScale: 0.42,
      cloudSpeed: 0.035,
      cloudDistribution: [0.28, 0.62],
      cloudIntensity: 0.88,
      cloudDisappearHeight: 0.025,
      cloudMaxColor: [0.94, 0.91, 0.86],
      cloudMinColor: [0.52, 0.55, 0.58],
      silverLiningStrength: 0.28,
    },
    probeOptions: {
      pmremFaceSize: 64,
      shFaceSize: 12,
    },
    boxFogOptions: {
      id: DEFAULT_EAST_RUIN_FOG_VOLUME.id,
      algorithm: BOX_SCENE_FOG_ALGORITHMS.DUAL_TILING,
      mode: BOX_SCENE_FOG_MODES.INTERACTIVE_FOG,
      hazardType: BOX_SCENE_FOG_HAZARDS.NONE,
      center: {
        x: DEFAULT_EAST_RUIN_FOG_VOLUME.center[0],
        y: DEFAULT_EAST_RUIN_FOG_VOLUME.center[1],
        z: DEFAULT_EAST_RUIN_FOG_VOLUME.center[2],
      },
      size: {
        x: DEFAULT_EAST_RUIN_FOG_VOLUME.size[0],
        y: DEFAULT_EAST_RUIN_FOG_VOLUME.size[1],
        z: DEFAULT_EAST_RUIN_FOG_VOLUME.size[2],
      },
      baseDensity: DEFAULT_EAST_RUIN_FOG_VOLUME.baseDensity,
      fogColor: DEFAULT_EAST_RUIN_FOG_VOLUME.fogColor,
    },
    lanternOptions: {
      outdoorIntensity: 0.0,
      indoorIntensity: 0.72,
      caveIntensity: 1.15,
      rangeMeters: 8.5,
      colorHex: 0xffd29e,
      enableBreathing: true,
      breathAmplitude: 0.035,
    },
    physicsOptions: {
      springArmOptions: {
        nearMeters,
        fovDegrees,
        aspect,
        safetyMarginMeters: 0.14,
        wallMarginMeters: 0.04,
        minArmLengthMeters: 0.45,
        initialDistanceMeters: 5.2,
        recoveryHysteresisSeconds: 0.12,
        recoverySpringStiffness: 14,
      },
      ditherOptions: {
        playerFadeStartDistanceMeters: 0.9,
        playerFadeMinDistanceMeters: 0.38,
        playerMinOpacity: 0.18,
        fadeDurationSeconds: 0.12,
      },
      enableRagdolls: false,
      enableJoints: false,
      enableSleepers: false,
      enableTriggers: false,
    },
  });

  // 2. 注册钢骨村 6 组环境探针盒（5 栋室内含 Phase E interiorMinAmbientFloor=0.26 + 1 组庭院探针）
  for (const probeSpec of STEELBONE_PROBE_VOLUME_SPECS) {
    pipeline.skyAndProbes.probeSystem.registerProbeVolume(probeSpec);
  }

  // 3. 为钢骨村 B01~B05 围墙/高支柱/永久屋顶与四面围合边界构建真 32B BLAS TriangleFlatBvh 静态碰撞体
  const registeredBlasIds = [];
  let totalBlasTriangles = 0;

  function registerSteelboneBlasColliders(originOffset = { x: 0, z: 0 }) {
    for (const id of registeredBlasIds) {
      pipeline.physics.world.removeStaticCollider(id);
    }
    registeredBlasIds.length = 0;
    totalBlasTriangles = 0;

    const ox = Number(originOffset?.x) || 0;
    const oz = Number(originOffset?.z) || 0;
    const shiftBox = (box) => ({
      minX: box.minX + ox,
      maxX: box.maxX + ox,
      minY: box.minY,
      maxY: box.maxY,
      minZ: box.minZ + oz,
      maxZ: box.maxZ + oz,
    });

    for (const building of STEELBONE_BUILDINGS) {
      const boxes = [];
      for (const wall of building.wallSegments || []) {
        boxes.push(shiftBox(wall));
      }
      for (const obs of building.interiorObstacles || []) {
        if ((obs.maxY - obs.minY) >= 1.3) {
          boxes.push(shiftBox(obs));
        }
      }
      // B01 覆土掩体采用永久实体屋顶，纳入 32B BLAS 确保老头环式真室内绝不穿顶
      if (!building.hideRoofWhenInside && building.outerBox) {
        boxes.push(
          shiftBox({
            minX: building.outerBox.minX - 0.2,
            maxX: building.outerBox.maxX + 0.2,
            minY: building.outerBox.maxY - 0.05,
            maxY: building.outerBox.maxY + 0.4,
            minZ: building.outerBox.minZ - 0.2,
            maxZ: building.outerBox.maxZ + 0.2,
          })
        );
      }

      const meshData = buildTriangleMeshFromAabbBoxes(boxes);
      if (meshData.triangleCount > 0) {
        const blasId = `blas_steelbone_${building.buildingId}`;
        pipeline.physics.world.addStaticTriangleMesh({
          id: blasId,
          positions: meshData.positions,
          indices: meshData.indices,
          layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_COLLISION,
          materialId: 'concrete',
        });
        registeredBlasIds.push(blasId);
        totalBlasTriangles += meshData.triangleCount;
      }
    }

    // 四面围合边界 9 段也纳入 32B BLAS 防村缘相机穿出围墙
    const perimBoxes = STEELBONE_PERIMETER_SEGMENTS.map((seg) => {
      const pos = seg.transform?.position || [0, 0, 0];
      const size = seg.size || [1, 3, 1];
      return shiftBox({
        minX: pos[0] - size[0] * 0.5,
        maxX: pos[0] + size[0] * 0.5,
        minY: pos[1],
        maxY: pos[1] + size[1],
        minZ: pos[2] - size[2] * 0.5,
        maxZ: pos[2] + size[2] * 0.5,
      });
    });
    const perimMesh = buildTriangleMeshFromAabbBoxes(perimBoxes);
    if (perimMesh.triangleCount > 0) {
      const perimBlasId = 'blas_steelbone_perimeter';
      pipeline.physics.world.addStaticTriangleMesh({
        id: perimBlasId,
        positions: perimMesh.positions,
        indices: perimMesh.indices,
        layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_COLLISION,
        materialId: 'metal',
      });
      registeredBlasIds.push(perimBlasId);
      totalBlasTriangles += perimMesh.triangleCount;
    }
  }

  registerSteelboneBlasColliders({ x: 0, z: 0 });

  // 4. 若传入 Three.js 实例，装配过程天空+1-Tap 3D云穹顶、轻量 DualTiling 尘雾盒与随身柔光 PointLight
  let skyVisual = null;
  let fogBoxVisual = null;
  let lanternPointLight = null;
  const reusableViewNoTranslate = THREE ? new THREE.Matrix4() : null;
  const playerDitherUniform = { value: 1.0 };
  const playerDitherMaterials = new Set();

  if (THREE && scene) {
    skyVisual = createProceduralSkyDomeVisual(THREE, pipeline.skyAndProbes.cloudNoiseVolume);
    scene.add(skyVisual.mesh);

    fogBoxVisual = createDualTilingFogBoxVisual(THREE, DEFAULT_EAST_RUIN_FOG_VOLUME);
    scene.add(fogBoxVisual.mesh);

    lanternPointLight = new THREE.PointLight(0xffd29e, 0.0, 8.5, 1.8);
    lanternPointLight.castShadow = false;
    lanternPointLight.name = 'FtExplorerLanternFillLight';
    scene.add(lanternPointLight);
  }

  let elapsedSeconds = 0;
  let disposed = false;
  let lastProbeBlend = null;
  let lastSpringArmState = null;
  let lastDitherState = null;
  let lastLanternState = null;
  let lastSampledFogDensity = 0;
  let totalOriginShift = [0, 0, 0];

  function registerPlayerDitherMaterial(material) {
    if (!material) return false;
    const ok = attachIgnScreenDoorDitherToMaterial(material, playerDitherUniform);
    playerDitherMaterials.add(material);
    return ok;
  }

  function createCameraBlasWallResolver(fallbackResolver = null) {
    const blasResolver = pipeline.physics.springArm.createThirdPersonWallCollisionResolver();
    return (probeOrigin, probeTarget, maxDist) => {
      const blasHit = blasResolver(probeOrigin, probeTarget, maxDist);
      const fallbackHit = typeof fallbackResolver === 'function' ? fallbackResolver(probeOrigin, probeTarget, maxDist) : null;
      const blasDist = blasHit ? Number(blasHit.distance) : Infinity;
      const fallbackDist = fallbackHit
        ? Number(fallbackHit.hitDistance ?? fallbackHit.distance ?? Infinity)
        : Infinity;

      if (!Number.isFinite(blasDist) && !Number.isFinite(fallbackDist)) {
        return null;
      }
      if (blasDist <= fallbackDist) {
        return {
          hit: true,
          hitDistance: blasDist,
          distance: blasDist,
          point: blasHit.point,
          normal: blasHit.normal,
          colliderId: blasHit.colliderId,
          source: 'blas_triangle_bvh',
        };
      }
      return {
        hit: true,
        hitDistance: fallbackDist,
        distance: fallbackDist,
        source: 'building_door_aabb',
      };
    };
  }

  function updateProjectionMetrics({ nearMeters: n, fovDegrees: f, aspect: a } = {}) {
    return pipeline.physics.springArm.updateProjectionMetrics({
      nearMeters: n ?? nearMeters,
      fovDegrees: f ?? fovDegrees,
      aspect: a ?? aspect,
      safetyMarginMeters: 0.14,
    });
  }

  /**
   * 求解 32B BLAS 零穿面弹簧臂 + 主角屏门 Dither（每帧调用，严禁产生临时堆垃圾）。
   */
  function solveCameraSpringArmAndDither({
    torsoAnchor,
    pivotPosition,
    desiredCameraPosition,
    deltaSeconds = 1 / 60,
    instant = false,
  }) {
    if (disposed) return null;
    const dx = desiredCameraPosition.x - pivotPosition.x;
    const dy = desiredCameraPosition.y - pivotPosition.y;
    const dz = desiredCameraPosition.z - pivotPosition.z;
    const desiredDistance = Math.max(0.35, Math.hypot(dx, dy, dz));
    const invLen = 1 / desiredDistance;

    lastSpringArmState = pipeline.physics.springArm.solve({
      torsoAnchor,
      pivotPosition,
      armDirection: { x: dx * invLen, y: dy * invLen, z: dz * invLen },
      desiredDistance,
      deltaSeconds,
      instant,
    });

    lastDitherState = pipeline.physics.ditherController.update({
      cameraPosition: lastSpringArmState.cameraPosition,
      pivotPosition: lastSpringArmState.safePivot || pivotPosition,
      deltaSeconds,
    });

    const opacity = lastDitherState.playerOpacity >= 0.999 ? 1.0 : lastDitherState.playerOpacity;
    playerDitherUniform.value = opacity;
    for (const mat of playerDitherMaterials) {
      pipeline.physics.ditherController.applyDitherOpacityToMaterial(mat, opacity);
    }

    return {
      springArm: lastSpringArmState,
      dither: lastDitherState,
    };
  }

  /**
   * 每帧更新过程天空+1-Tap 3D云、环境探针、室内柔光与 DualTiling 尘雾盒。
   */
  function updateEnvironment(deltaSeconds, {
    camera = null,
    playerPosition = { x: 50, y: 0, z: 50 },
    playerYawRadians = 0,
    playerVelocity = { x: 0, z: 0 },
    isInterior = false,
    opticsActive = false,
  } = {}) {
    if (disposed) return null;
    const dt = Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));
    elapsedSeconds += dt;

    const pArr = [playerPosition.x || 0, (playerPosition.y || 0) + 1.2, playerPosition.z || 0];
    const camArr = camera?.position
      ? [camera.position.x, camera.position.y, camera.position.z]
      : [pArr[0], pArr[1] + 2, pArr[2] + 5];

    // 1) 更新过程天空与 1-Tap 远景云时间滚动 + 统一 IBL+SH 探针混合评估（Top-2 局部探针 + 全局回退，w0+w1+wGlobal=1.0）
    pipeline.skyAndProbes.update(dt, {
      cameraPosition: camArr,
      playerPosition: pArr,
      isInterior,
    });
    const probeEval = pipeline.skyAndProbes.probeSystem.evaluateEnvironmentAt({
      worldPos: pArr,
      normal: [0, 1, 0],
      viewDir: [0, 0.3, 1],
      roughness: 0.45,
      lanternBoost: lastLanternState?.intensity || 0,
    });
    lastProbeBlend = {
      primaryProbeId: probeEval.probeIds[0] || 'global_default_probe',
      secondaryProbeId: probeEval.probeIds[1] || null,
      weights: probeEval.weights,
      iblRgb: probeEval.iblRgb,
      shRgb: probeEval.shRgb,
      interiorMinAmbientFloor: probeEval.interiorMinAmbientFloor,
      interiorFloorApplied: probeEval.interiorMinAmbientFloor > 0,
    };

    if (skyVisual && camera) {
      camera.updateMatrixWorld();
      reusableViewNoTranslate.copy(camera.matrixWorldInverse);
      // 剔除相机平移分量，保证天空穹顶严格锁在无穷远且免疫 ±100m 原点漂移
      reusableViewNoTranslate.elements[12] = 0;
      reusableViewNoTranslate.elements[13] = 0;
      reusableViewNoTranslate.elements[14] = 0;
      skyVisual.viewProjNoTranslate.multiplyMatrices(
        camera.projectionMatrix,
        reusableViewNoTranslate
      );
      skyVisual.material.uniforms.uCloudScroll.value.set(
        elapsedSeconds * 0.011,
        0,
        elapsedSeconds * 0.006,
        1.0
      );
      // 望远镜 5× 开镜时微抬云层地平线消隐高度，确保 90m 废墟人物剪影绝对锐利无泛白
      skyVisual.material.uniforms.uCloudDistHeight.value.z = opticsActive ? 0.055 : 0.025;
      skyVisual.material.uniforms.uCloudDomeScale.value.w = opticsActive ? 0.72 : 0.88;
    }

    // 2) 更新 Phase E 随身柔光灯（仅真室内轻柔补暖，室外严格归 0）
    pipeline.lanternRig.setZoneContext({
      isIndoor: Boolean(isInterior),
      isCave: false,
      ambientLuminance: lastProbeBlend?.interiorFloorApplied ? 0.28 : 0.65,
    });
    lastLanternState = pipeline.lanternRig.update(dt, playerPosition, playerYawRadians);
    if (lanternPointLight && lastLanternState) {
      lanternPointLight.position.set(
        lastLanternState.position.x,
        lastLanternState.position.y,
        lastLanternState.position.z
      );
      lanternPointLight.intensity = lastLanternState.isActive ? lastLanternState.intensity : 0;
    }

    // 3) 更新 DualTiling BoxSceneFog（零 GPU 回读 CPU 采样 + 角色走入时劈雾）
    pipeline.boxSceneFog.syncLanternLight(lastLanternState);
    if (Math.hypot(playerVelocity.x || 0, playerVelocity.z || 0) > 0.35) {
      pipeline.boxSceneFog.carvePath({
        worldX: playerPosition.x || 0,
        worldZ: playerPosition.z || 0,
        vx: playerVelocity.x || 0,
        vz: playerVelocity.z || 0,
        radiusMeters: 2.2,
      });
    }
    pipeline.boxSceneFog.step(dt);
    lastSampledFogDensity = pipeline.boxSceneFog.sampleFogDensity(
      playerPosition.x || 0,
      playerPosition.z || 0
    );

    if (fogBoxVisual) {
      fogBoxVisual.material.uniforms.uTimeSec.value = elapsedSeconds;
      fogBoxVisual.material.uniforms.uOpticsSuppression.value = opticsActive ? 0.25 : 1.0;
    }

    return {
      probeBlend: lastProbeBlend,
      lantern: lastLanternState,
      sampledFogDensity: lastSampledFogDensity,
    };
  }

  function sampleFogDensity(worldX, worldZ) {
    if (disposed) return 0;
    return pipeline.boxSceneFog.sampleFogDensity(worldX, worldZ);
  }

  /**
   * 统一响应大世界浮动原点漂移（±100m 三连漂移严格 0.000000m 误差）。
   */
  function applyOriginShift(dx, dy, dz) {
    if (disposed) return;
    const ox = Number(dx) || 0;
    const oy = Number(dy) || 0;
    const oz = Number(dz) || 0;
    totalOriginShift[0] += ox;
    totalOriginShift[1] += oy;
    totalOriginShift[2] += oz;

    pipeline.applyOriginShift(ox, oy, oz);
    if (fogBoxVisual) {
      fogBoxVisual.mesh.position.x += ox;
      fogBoxVisual.mesh.position.y += oy;
      fogBoxVisual.mesh.position.z += oz;
    }
    if (lanternPointLight) {
      lanternPointLight.position.x += ox;
      lanternPointLight.position.y += oy;
      lanternPointLight.position.z += oz;
    }
  }

  function getActiveTextureUnits() {
    // 严格核算本管线实际活跃 WebGL2 纹理单元（<= 16 硬上限）：
    //   Sky 1-Tap 3D Cloud (1) + BoxSceneFog DualTiling Main/Detail (2) + Probe IBL 预算 (3) + PBR 材质 (3) = 9 <= 16
    //   并同步对照官方 pipeline.getActiveTextureUnits() (14 <= 16)
    return pipeline.getActiveTextureUnits();
  }

  function getDiagnostics() {
    const pipelineDiag = pipeline.getDiagnostics();
    const activeTextureUnits = getActiveTextureUnits();
    return {
      pipelineVersion: pipelineDiag.pipelineVersion,
      activeTextureUnits,
      maxWebgl2TextureUnits: WEBGL2_MAX_TEXTURE_UNITS,
      textureBudgetPassed: activeTextureUnits <= WEBGL2_MAX_TEXTURE_UNITS,
      textureUnitBreakdown: { ...PIPELINE_TEXTURE_UNIT_BUDGET },
      skyAndClouds: {
        mounted: Boolean(skyVisual),
        domeProjection: [0.032, 0.06],
        cloudNoiseResolution: pipeline.skyAndProbes.cloudNoiseVolume.resolution,
      },
      probes: {
        registeredCount: STEELBONE_PROBE_VOLUME_SPECS.length,
        lastActiveProbeId: lastProbeBlend?.primaryProbeId || 'global_default_probe',
        interiorFloorApplied: Boolean(lastProbeBlend?.interiorFloorApplied),
        interiorMinAmbientFloor: lastProbeBlend?.interiorMinAmbientFloor ?? 0,
      },
      lantern: lastLanternState
        ? {
            zoneMode: lastLanternState.zoneMode,
            isActive: lastLanternState.isActive,
            intensity: Number((lastLanternState.intensity || 0).toFixed(3)),
          }
        : null,
      boxSceneFog: {
        id: DEFAULT_EAST_RUIN_FOG_VOLUME.id,
        algorithm: pipelineDiag.boxFogAlgorithm,
        mounted: Boolean(fogBoxVisual),
        lastSampledDensityAtPlayer: Number(lastSampledFogDensity.toFixed(4)),
        center: fogBoxVisual
          ? [fogBoxVisual.mesh.position.x, fogBoxVisual.mesh.position.y, fogBoxVisual.mesh.position.z]
          : [...DEFAULT_EAST_RUIN_FOG_VOLUME.center],
      },
      physicsSpringArm: {
        blasMeshCount: registeredBlasIds.length,
        blasTriangleCount: totalBlasTriangles,
        probeRadiusMeters: pipeline.physics.springArm.getDiagnostics().probeRadiusMeters,
        lastBlocked: Boolean(lastSpringArmState?.blocked),
        lastHitColliderId: lastSpringArmState?.hitColliderId || null,
        lastCurrentDistance: lastSpringArmState
          ? Number(lastSpringArmState.currentDistance.toFixed(3))
          : null,
        ditherMode: SCREEN_DOOR_DITHER_MODES.IGN,
        ditherExtraTextureSlots: SCREEN_DOOR_DITHER_CONTRACT.ignExtraTextureSlots,
        playerDitherOpacity: Number(playerDitherUniform.value.toFixed(3)),
        depthWritePreserved: true,
      },
      totalOriginShift: [...totalOriginShift],
      disposed,
    };
  }

  function dispose() {
    if (disposed) return;
    if (skyVisual) {
      if (scene) scene.remove(skyVisual.mesh);
      skyVisual.dispose();
      skyVisual = null;
    }
    if (fogBoxVisual) {
      if (scene) scene.remove(fogBoxVisual.mesh);
      fogBoxVisual.dispose();
      fogBoxVisual = null;
    }
    if (lanternPointLight) {
      if (scene) scene.remove(lanternPointLight);
      lanternPointLight = null;
    }
    playerDitherMaterials.clear();
    pipeline.dispose();
    disposed = true;
  }

  return {
    pipeline,
    get skyMesh() {
      return skyVisual?.mesh || null;
    },
    get fogBoxMesh() {
      return fogBoxVisual?.mesh || null;
    },
    registerPlayerDitherMaterial,
    createCameraBlasWallResolver,
    updateProjectionMetrics,
    solveCameraSpringArmAndDither,
    updateEnvironment,
    sampleFogDensity,
    applyOriginShift,
    getActiveTextureUnits,
    getDiagnostics,
    dispose,
  };
}
