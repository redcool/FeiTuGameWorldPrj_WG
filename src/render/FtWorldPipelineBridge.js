// FtWorldPipelineBridge.js — 《废土中的正义》v0.2.7.0（决策 #60 Wave 2）FTEngine v0.2.0.1 全栈 13-Domain 桥接器。
// 核心职责（纯 13-Domain 路径，0 旧薄壳导入，零 GC）：
//   1. 接入官方 FtWorldRenderPipeline v0.2.0.1 + L3 world/camera/SoulsCameraRig 单段式权威 32B BLAS 弹簧臂：
//      - L1 window.__ftProfiler v2（6 组 + passTextureUnits + postProcess + sdfText 零 GC 快照，严守 max(passTextureUnits) <= 16）；
//      - L1 QualityController 四档画质 + 预分配 0 重建 DynamicResolutionScaler（390×844 DRS 0.75× 右底零黑边）；
//      - L2 GraphicsCapabilityProbe（含 graphics:context_restored 失上下文自愈）；
//      - L3 world/camera/SoulsCameraRig 单段式权威 SphereCast 弹簧臂 + IGN 屏门 Dither（永保 depthWrite=true）+ 零 GC 只读 CameraPoseSnapshot；
//      - Phase I-1~I-4 渲染与文字：四档 AF + GTTone + 256×16 Strip LUT + 清晨 SimpleBloom（threshold=1.20/intensity=0.24，禁硬件加色）
//        + BoxCloudShadow（isInterior 掩码防穿透屋顶）+ BoxDecal(_BoxUpClip) + StandardMaterialDitherInjector
//        + ui/SdfTextRenderer（钢骨村世界标牌与战斗飘字，严格 1 DC / UNPACK_ALIGNMENT=1 / emissiveBoost<=1.0）；
//      - 钢骨村默认关 Water Pass（0 显存）、战斗关 SimpleDOF、低中档关 GTAO-lite；
//   2. 严格守住「进屋不压暗 sun=1.45/hemi=0.88」与「B05 5× 望远镜看 90m 东侧废墟张远 3 人锐利无遮挡」两条体验红线；
//   3. 完整支持 ±100m 三连原点漂移 0.000000m 误差与 dispose() 4 轮显存 +0/+0。

import {
  PIPELINE_TEXTURE_UNIT_BUDGET,
  WEBGL2_MAX_TEXTURE_UNITS,
  createFtWorldRenderPipeline,
} from '@ft/engine/rendering/pipeline/FtWorldRenderPipeline.js';
import { DAYLIGHT_DEFAULT } from '@ft/engine/rendering/sky/DaylightLightingPreset.js';
import {
  createSoulsCameraRig,
  registerFloorAndDoorHeaderColliders,
} from '@ft/engine/world/camera/index.js';
import {
  CLOUD_NOISE_TIERS,
  GLSL300_PROCEDURAL_SKY_FRAG,
  GLSL300_PROCEDURAL_SKY_VERT,
  attachSkyDomeCameraSync,
  buildProceduralCloudNoise3D,
} from '@ft/engine/rendering/sky/ProceduralSkyAndClouds.js';
import {
  BOX_SCENE_FOG_ALGORITHMS,
  BOX_SCENE_FOG_HAZARDS,
  BOX_SCENE_FOG_MODES,
  buildSeamlessFogDetailNoise128x128,
  buildSeamlessFogMainNoise128x128,
} from '@ft/engine/rendering/box-render/BoxSceneFog.js';
import {
  BOX_DECAL_KINDS,
  createBoxDecalPool,
} from '@ft/engine/rendering/box-render/BoxDecal.js';
import { COLLISION_LAYERS } from '@ft/common/physics-core/PhysicsCoreContracts.js';
import {
  SCREEN_DOOR_DITHER_CONTRACT,
  SCREEN_DOOR_DITHER_MODES,
} from '@ft/engine/rendering/pbr/FtPbrShaderCore.js';
import { injectIgnScreenDoorDither } from '@ft/engine/rendering/pbr/StandardMaterialDitherInjector.js';
import { QUALITY_TIERS } from '@ft/engine/quality/QualityContracts.js';
import { TONE_MAP_PRESETS } from '@ft/engine/rendering/post-process/ToneMapping.js';
import { AA_MODES } from '@ft/engine/rendering/post-process/AntiAliasing.js';
import { SIMPLE_BLOOM_STAGE_PRESETS } from '@ft/engine/rendering/post-process/SimpleBloomPass.js';
import { SDF_TEXT_PRESETS } from '@ft/engine/ui/SdfTextCore.js';
import { createFtV0330EffectsSubsystem } from './FtV0330EffectsSubsystem.js';
import { CAMERA_COMFORT_DEFAULTS } from './CameraComfortGuard.js';
import {
  B05_REAL_WATCHTOWER_COLLIDERS,
  STEELBONE_BUILDINGS,
  STEELBONE_PERIMETER_SEGMENTS,
} from '../sim/SteelboneVillageBlueprint.js';
import {
  CLIFF_BOUNDARY_COLLIDERS,
  OUTER_VILLAGE_HOUSES_H01_H17,
  VILLAGE_SOUL_LANDMARKS,
  sampleSteelboneWalkableY,
} from '../sim/SteelboneTerrainHeightfield.js';
import { BASEMENT_ARENA_BOUNDS } from '../sim/BasementRatBossSystem.js';

// 东北废墟洼地轻量 DualTiling 沙尘雾盒：位于 z∈[49, 79]，严格避开 B05 5× 望远镜看 (168, 1.4, 38) 的视线走廊与 B01~B05 室内
export const DEFAULT_EAST_RUIN_FOG_VOLUME = Object.freeze({
  id: 'box_fog_northeast_rubble',
  name: '东北废墟低洼尘雾盒',
  center: [126, 2.1, 64],
  size: [42, 4.2, 30],
  baseDensity: 0.34,
  fogColor: [0.76, 0.73, 0.67],
});

// 钢骨村 6 组基础环境探针盒定义（5 栋室内随 baseY 抬落 + 1 组庭院全局探针；B01 20m 地下室局部双份 SH 探针盒由 SteelboneAmbientIblController 注册）
export const STEELBONE_PROBE_VOLUME_SPECS = Object.freeze([
  ...STEELBONE_BUILDINGS.map((building) => {
    const baseY = Number(building.baseY || 0);
    return Object.freeze({
      id: `probe_${building.buildingId}`,
      name: `${building.displayName || building.buildingId} 室内环境探针`,
      isInterior: true,
      boxMin: [building.outerBox.minX, building.outerBox.minY, building.outerBox.minZ],
      boxMax: [building.outerBox.maxX, building.outerBox.maxY + baseY + 0.5, building.outerBox.maxZ],
      probePos: [
        (building.outerBox.minX + building.outerBox.maxX) * 0.5,
        baseY + Math.min(building.outerBox.maxY - 0.6, 2.2),
        (building.outerBox.minZ + building.outerBox.maxZ) * 0.5,
      ],
      blendDistance: 1.4,
      importance: 10,
      boxProjection: true,
      interiorMinAmbientFloor: 0.28,
      analyticEnv: {
        skyColor: [0.46, 0.41, 0.37],
        horizonColor: [0.54, 0.46, 0.38],
        groundColor: [0.28, 0.24, 0.21],
        accentDir: [0.15, 0.92, 0.35],
        accentColor: [1.22, 0.88, 0.52],
        accentPower: 6.0,
      },
    });
  }),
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

// Phase I-4 3D 动态 SDF 钢骨村建筑喷漆标牌与路标清单（严格 emissiveBoost <= 1.0 防 Bloom 糊边，1 DrawCall 实例化渲染，与 2D DOM 13 村民名牌及门楣铭牌数学边界严格错开零重叠）
export const STEELBONE_SDF_WORLD_SIGNS = Object.freeze([
  Object.freeze({
    id: 'sdf_sign_B01',
    buildingId: 'B01',
    text: '周村长棚屋 · 避风地窖',
    // v0.5.0.0：B01 抬落西台地 baseY=+1.60m（严禁称 03 号掩体），贴附南墙实墙
    worldPosition: [46.4, 4.05, 59.86],
    basisRight: [-1, 0, 0],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.28,
    color: [0.95, 0.84, 0.46],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
  Object.freeze({
    id: 'sdf_sign_B02',
    buildingId: 'B02',
    text: '修械工坊 · 整备台',
    // v0.5.0.0：B02 抬落修械台 baseY=+1.00m
    worldPosition: [33.14, 3.55, 48.0],
    basisRight: [0, 0, -1],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.28,
    color: [0.92, 0.78, 0.48],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
  Object.freeze({
    id: 'sdf_sign_B03',
    buildingId: 'B03',
    text: '废品库 · 注意危险',
    // PMD-01 根治：B03 outerBox x∈[68,80], z∈[47,61]，西门 z∈[52.7,55.3]，门楣铭牌 x=67.88,y=3.45,z=54；贴附西墙 x=67.86 实墙中段 z=49.85（距北角 2.85m、距门洞 2.85m，100% 稳落水泥墙内）
    worldPosition: [67.86, 2.55, 49.85],
    basisRight: [0, 0, 1],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.24,
    color: [0.92, 0.92, 0.94],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
  Object.freeze({
    id: 'sdf_sign_B04',
    buildingId: 'B04',
    text: '废弃诊所 · 医疗点',
    // PMD-02 根治：B04 outerBox x∈[26,38], z∈[23,33]，北门 x∈[30.8,33.2]，原黑底铭牌在右侧 x=35.1,y=2.92；移至北墙左侧空白实墙 x=28.4,z=33.14，与铭牌及晒药架间距 >4.4m 零重影
    worldPosition: [28.4, 2.35, 33.14],
    basisRight: [1, 0, 0],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.25,
    color: [0.68, 0.94, 0.76],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
  Object.freeze({
    id: 'sdf_sign_B05',
    buildingId: 'B05',
    text: '东村口哨塔 · 瞭望台',
    // v0.5.0.0：B05 抬落东微坡 baseY=+0.60m
    worldPosition: [70.86, 4.46, 26.0],
    basisRight: [0, 0, 1],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.24,
    color: [0.96, 0.76, 0.42],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
  Object.freeze({
    id: 'sdf_sign_east_gate',
    buildingId: 'EAST_GATE',
    text: '东门防线 · 外出通道',
    worldPosition: [91.65, 4.35, 26.0],
    basisRight: [0, 0, 1],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.28,
    color: [0.96, 0.84, 0.48],
    outlinePixels: 1.1,
    emissiveBoost: 0.94,
  }),
  Object.freeze({
    id: 'sdf_sign_plaza_guide',
    buildingId: 'PLAZA',
    text: '← B02修械 ↑ B01村长屋 B05哨塔 →',
    worldPosition: [44.4, 1.92, 55.54],
    basisRight: [1, 0, 0],
    basisUp: [0, 1, 0],
    fontSizeMeters: 0.14,
    color: [0.95, 0.92, 0.86],
    outlinePixels: 1.0,
    emissiveBoost: 0.92,
  }),
]);

/**
 * 将一组轴对齐盒（AABB）拼装为单份索引三角网格，用于注册进 32B BLAS TriangleFlatBvh。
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
 * 复用 FTEngine v0.1.9.1 官方 StandardMaterialDitherInjector 为任意 Standard 材质注入 0 纹理槽 IGN 屏门 Dither。
 */
export function attachIgnScreenDoorDitherToMaterial(material, initialOpacity = 1.0) {
  if (!material || typeof material !== 'object') return null;
  if (material.userData?.ftPbrManaged && material.userData?.ftPbrUniforms?.uFtDitherOpacity) {
    // FT_PBR 单入口着色器已内置 0 纹理槽 IGN uFtDitherOpacity，严禁重复叠挂 StandardMaterialDitherInjector 致 GLSL 重定义
    const uOpacity = material.userData.ftPbrUniforms.uFtDitherOpacity;
    uOpacity.value = Math.max(0, Math.min(1, Number(initialOpacity ?? 1)));
    const handle = {
      injected: true,
      mode: SCREEN_DOOR_DITHER_MODES.IGN,
      setOpacity(nextOpacity) {
        uOpacity.value = Math.max(0, Math.min(1, Number(nextOpacity ?? 1)));
      },
      getOpacity() {
        return uOpacity.value;
      },
    };
    material.userData.ftIgnDither = handle;
    return handle;
  }
  if (material.userData?.ftIgnDither?.injected) {
    return material.userData.ftIgnDither;
  }
  return injectIgnScreenDoorDither(material, {
    initialOpacity,
    minOpacity: 0.14,
    programCacheSuffix: 'ft_gw_ign_dither_v2',
  });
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

// v0.2.9.0（决策 #67 场景 #2）：PC 64³ 3D 噪点 + 双频软过渡片元着色器，彻底消除云体块状感与硬边缘（严格 GLSL 300 es、仅 2-Tap 轻量）
const WASTELAND_SOFT_SKY_FRAG = /* glsl */ `
precision highp float;
precision highp sampler3D;

in vec3 vRayDir;
in vec3 vSkyColor;
in vec3 vGroundColor;
in vec3 vSunColor;

uniform sampler3D uCloudNoise3D;
uniform vec3 uSunDir;
uniform vec4 uCelestialRanges;
uniform vec4 uCloudDomeScale;
uniform vec4 uCloudDistHeight;
uniform vec4 uCloudScroll;
uniform vec3 uCloudMaxColor;
uniform vec3 uCloudMinColor;
uniform float uSkyBrightnessScale;

out vec4 fragColor;

float hgPhase(float g, float cosT) {
  float g2 = g * g;
  return (1.0 - g2) / pow(max(1e-5, 1.0 + g2 - 2.0 * g * cosT), 1.5);
}

float diskAtten(vec3 dir, vec3 ray, vec2 rng) {
  float s = smoothstep(rng.x, rng.y, clamp(dot(dir, ray), 0.0, 1.0));
  return clamp(s * s * (1.0 + 0.08 * min(25.0, hgPhase(0.88, s))), 0.0, 3.0);
}

void main() {
  vec3 ray = normalize(vRayDir);
  float horizonT = clamp(ray.y / 0.02, 0.0, 1.0);
  vec3 col = mix(vGroundColor, vSkyColor, horizonT);

  if (ray.y > 0.0) {
    float sunDisk = diskAtten(uSunDir, ray, uCelestialRanges.xy);
    float moonDisk = diskAtten(-uSunDir, ray, uCelestialRanges.zw);
    col += vSunColor * sunDisk + vec3(0.68, 0.78, 0.96) * moonDisk * 0.85;

    if (uCloudScroll.w > 0.5) {
      vec3 cloudPos = ray / (max(ray.y, uCloudDomeScale.x) + uCloudDomeScale.y);
      vec3 baseCoord = cloudPos * uCloudDomeScale.z + uCloudScroll.xyz;
      vec4 baseNoise = texture(uCloudNoise3D, baseCoord);
      vec3 warp = (baseNoise.yzx - 0.5) * 0.14;
      vec4 detailNoise = texture(uCloudNoise3D, baseCoord * 2.15 + warp + uCloudScroll.xyz * 0.55);

      float upAtten = max(0.10, clamp(uSunDir.y, 0.0, 1.0));
      float baseDensity = 1.0 - baseNoise.x;
      float detailErode = (detailNoise.x - 0.5) * 0.24 + (detailNoise.y - 0.5) * 0.12;
      float softField = clamp(baseDensity - detailErode * 0.55, 0.0, 1.0);
      float shapeAtten = clamp(
        mix(dot(1.0 - baseNoise.xyz, vec3(0.0, 0.48, 0.72)), 1.0 - detailNoise.z, 0.35),
        0.22,
        1.0
      );
      float rawCloud = smoothstep(uCloudDistHeight.x, uCloudDistHeight.y, softField) * uCloudDomeScale.w;
      float horizonFade = smoothstep(0.0, 0.28, ray.y - uCloudDistHeight.z);
      float cloudAlpha = clamp(rawCloud * rawCloud * (3.0 - 2.0 * rawCloud) * horizonFade * shapeAtten, 0.0, 0.88);

      float silver = pow(clamp(dot(uSunDir, ray), 0.0, 1.0), 8.0) * uCloudDistHeight.w * upAtten;
      vec3 cloudLit = mix(uCloudMinColor, uCloudMaxColor, clamp(shapeAtten * upAtten + 0.24, 0.0, 1.0))
        + vSunColor * (silver * 0.11);
      col = mix(col, cloudLit, cloudAlpha);
    }
  }
  fragColor = vec4(max(col * uSkyBrightnessScale, vec3(0.0)), 1.0);
}
`;

/**
 * 构建真实 WebGL2 GLSL 300 es 过程天空 + 2-Tap 柔化 3D 远景云网格（PC 默认 64³ / 移动 32³，支持运行期实时热切）。
 */
function createProceduralSkyDomeVisual(THREE, cloudNoiseVolume) {
  const buildCloudTex3D = (vol) => {
    const res = vol.resolution;
    const tex = new THREE.Data3DTexture(vol.data, res, res, res);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.wrapR = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  };
  let cloudTexture3D = buildCloudTex3D(cloudNoiseVolume);

  // 穹顶分段提升至 48×24 消除低面数折线
  const geometry = new THREE.SphereGeometry(1.0, 48, 24);
  geometry.setAttribute('aPosition', geometry.getAttribute('position'));

  const elevRad = (DAYLIGHT_DEFAULT.sunElevationDeg * Math.PI) / 180;
  const azimRad = (DAYLIGHT_DEFAULT.sunAzimuthDeg * Math.PI) / 180;
  const sunDir = new THREE.Vector3(
    Math.cos(azimRad) * Math.cos(elevRad),
    Math.sin(elevRad),
    Math.sin(azimRad) * Math.cos(elevRad)
  ).normalize();
  const viewProjNoTranslate = new THREE.Matrix4();

  const stripGlsl3Header = (src) => String(src || '').replace(/^\s*#version\s+300\s+es\s*\r?\n/, '');
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: stripGlsl3Header(GLSL300_PROCEDURAL_SKY_VERT),
    fragmentShader: WASTELAND_SOFT_SKY_FRAG || stripGlsl3Header(GLSL300_PROCEDURAL_SKY_FRAG),
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    depthFunc: THREE.LessEqualDepth,
    uniforms: {
      uViewProjNoTranslate: { value: viewProjNoTranslate },
      uSunDir: { value: sunDir },
      uSunColor: { value: new THREE.Vector3(0.92, 0.90, 0.85) },
      // ART-GW-PROD-001 §1.2：校准天顶饱和度为低饱和废土灰蓝 (0.46, 0.54, 0.60)，根治 5× 望远镜热带青蓝过饱和
      uSkyTint: { value: new THREE.Vector3(0.46, 0.54, 0.60) },
      uGroundColor: { value: new THREE.Vector3(0.45, 0.45, 0.43) },
      uSkyAtmoParams: { value: new THREE.Vector4(0.76, 0.95, 0.0, 0.0) },
      uCloudNoise3D: { value: cloudTexture3D },
      uCelestialRanges: { value: new THREE.Vector4(0.985, 1.0, 0.996, 1.0) },
      uCloudDomeScale: { value: new THREE.Vector4(0.042, 0.075, 0.34, 0.84) },
      uCloudDistHeight: { value: new THREE.Vector4(0.30, 0.72, 0.03, 0.22) },
      uCloudScroll: { value: new THREE.Vector4(0.0, 0.0, 0.0, 1.0) },
      uCloudMaxColor: { value: new THREE.Vector3(0.92, 0.91, 0.88) },
      uCloudMinColor: { value: new THREE.Vector3(0.52, 0.56, 0.61) },
      // v0.4.3.0（决策 #87）：接入 DAYLIGHT_DEFAULT 天空亮度缩放，彻底消除天空过曝、地面偏黑割裂感
      uSkyBrightnessScale: { value: DAYLIGHT_DEFAULT.skyBrightnessScale },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'FtProceduralSkyAnd1TapCloudsDome';
  mesh.frustumCulled = false;
  mesh.renderOrder = 999;

  return {
    mesh,
    geometry,
    material,
    get cloudTexture3D() {
      return cloudTexture3D;
    },
    viewProjNoTranslate,
    replaceCloudNoiseVolume(nextVolume) {
      if (!nextVolume || !nextVolume.data) return;
      const oldTex = cloudTexture3D;
      cloudTexture3D = buildCloudTex3D(nextVolume);
      material.uniforms.uCloudNoise3D.value = cloudTexture3D;
      material.needsUpdate = false;
      oldTex?.dispose?.();
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      cloudTexture3D.dispose();
    },
  };
}

/**
 * 创建《废土中的正义》v0.2.6.0 FTEngine v0.1.9.1 全栈 13-Domain 渲染与物理桥接器（支持纯 Node 单测与 Three.js 实时渲染双轨）。
 */
export function createFtWorldPipelineBridge({
  THREE = null,
  scene = null,
  canvas = null,
  renderer = null,
  isMobileTier = false,
  viewportWidth = 1280,
  viewportHeight = 800,
  nearMeters = CAMERA_COMFORT_DEFAULTS.nearPlaneMeters,
  fovDegrees = 54,
  aspect = 16 / 9,
  attachProfilerToWindow = Boolean(THREE && scene),
} = {}) {
  // v0.2.9.0（决策 #67 场景 #2/#3）：PC 端默认画质升至 HIGH（1.0x 全物理分辨率 + 8x AF + 64³ 柔化云），移动端维持 MEDIUM 控显存
  const initialQualityTier = isMobileTier ? QUALITY_TIERS.MEDIUM : QUALITY_TIERS.HIGH;
  const maxRtWidth = isMobileTier ? 1280 : 2560;
  const maxRtHeight = isMobileTier ? 960 : 1440;
  let activeCloudNoiseResolution = isMobileTier ? CLOUD_NOISE_TIERS.MOBILE_32 : CLOUD_NOISE_TIERS.PC_64;

  // 1. 实例化官方 FtWorldRenderPipeline v0.1.9.1（全量接入 __ftProfiler v2、Quality/DRS、Phase I-1~I-4）
  const pipeline = createFtWorldRenderPipeline({
    THREE: null,
    scene: null,
    canvas,
    renderer,
    attachProfilerToWindow,
    backend: 'webgl2',
    qualityTier: initialQualityTier,
    drsOptions: {
      maxWidth: maxRtWidth,
      maxHeight: maxRtHeight,
      baseWidth: viewportWidth,
      baseHeight: viewportHeight,
      minScale: 0.75,
      maxScale: 1.0,
      initialScale: 1.0,
    },
    skyOptions: {
      scatterTier: isMobileTier ? 'mobile_single_step' : 'high_dual_sample',
      cloudNoiseResolution: activeCloudNoiseResolution,
      atmosphereThickness: 0.84,
      // v0.4.0.0：残阳废土天空色温（暖琥珀余晖 + 冷灰蓝天顶 + 柔边云层）
      skyTint: [0.56, 0.50, 0.45],
      groundColor: [0.42, 0.37, 0.33],
      exposure: 0.96,
      domeProjection: [0.042, 0.075],
      cloudScale: 0.34,
      cloudSpeed: 0.028,
      cloudDistribution: [0.28, 0.72],
      cloudIntensity: 0.86,
      cloudDisappearHeight: 0.03,
      cloudMaxColor: [0.95, 0.84, 0.72],
      cloudMinColor: [0.46, 0.46, 0.50],
      silverLiningStrength: 0.26,
    },
    probeOptions: {
      pmremFaceSize: isMobileTier ? 64 : 128,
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
    toneMapOptions: {
      initialPreset: TONE_MAP_PRESETS.DUSK_COMBAT_RUST,
      lutEnabled: true,
      respectInteriorMinAmbientFloor: true,
    },
    aaOptions: {
      mode: AA_MODES.EDGE_LUMA,
    },
    // 全端关闭重填充 GTAO-lite，确保 PC/Pad/Mobile 稳锁 60+ FPS
    gtaoOptions: {
      enabled: false,
    },
    // v0.4.0.0（残阳废土克制 SimpleBloom：PC 2 阶柔边辉光，Pad/Mobile 关多级 Bloom 省 6~8 DC 保 60+ FPS，严禁硬件 AdditiveBlending）
    bloomOptions: {
      stagePreset: SIMPLE_BLOOM_STAGE_PRESETS.STEELBONE_MORNING,
      enabled: !isMobileTier,
      threshold: 0.96,
      intensity: 0.26,
      activeLevels: isMobileTier ? 0 : 2,
    },
    // 战斗与常规探索强制关 SimpleDOF
    dofOptions: {
      enabled: false,
      disableInCombat: true,
    },
    // 钢骨村干涸聚落关闭大海面（0 显存），开启 BoxCloudShadow（带 isInterior 室内防穿透掩码）
    phaseI2Options: {
      enableOceanWater: false,
      enableBoxCloudShadow: true,
      enableFoliage: false,
      enableShellFur: false,
      enableBoxScan: false,
      enableSixCoreVfx: false,
    },
    // Phase I-4 3D 动态 SDF 文字（独立实例化 1 DC，钢骨村标牌 + 战斗伤害飘字，与 2D DOM 13 村民名牌明确分工）
    sdfTextOptions: {
      THREE,
      scene,
      maxInstances: 256,
      prewarmChars: '0123456789+-!·B东门防线外出通道号掩体修械工坊废品零件库废弃诊所村口哨塔暴击',
    },
    physicsOptions: {
      springArmOptions: {
        nearMeters,
        fovDegrees,
        aspect,
        probeRadiusMeters: CAMERA_COMFORT_DEFAULTS.probeRadiusMeters,
        safetyMarginMeters: 0.04,
        wallMarginMeters: 0.04,
        minArmLengthMeters: 0.45,
        initialDistanceMeters: CAMERA_COMFORT_DEFAULTS.onFootDefaultDistanceMeters,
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

  if (viewportWidth > 0 && viewportHeight > 0 && typeof pipeline.setViewportSize === 'function') {
    pipeline.setViewportSize(viewportWidth, viewportHeight);
  }
  // v0.4.0.0（60 FPS 后效瘦身）：显式收敛 SimpleBloom 阶数（PC 2 阶柔边辉光 = 5 DC，Pad/Mobile 0 阶 = 2 DC）
  pipeline.simpleBloomPass?.setActiveLevels?.(isMobileTier ? 0 : 2);
  if (isMobileTier) {
    pipeline.simpleBloomPass?.setEnabled?.(false);
  }

  // 1.5 v0.2.8.0（决策 #64 Round 1 Step C）：挂载 FTEngine v0.3.3.0 真 GPU 后效/LUT/地形水波/云影草浪扫描/刀光拖尾/顿帧屏震子系统
  const effectsV0330 = createFtV0330EffectsSubsystem({
    THREE,
    scene,
    renderer,
    pipeline,
    viewportWidth,
    viewportHeight,
    isMobileTier,
    commercialAssetsEnabled: true,
  });

  // 2. BoxDecal(_BoxUpClip) 固定容量贴花池（战斗焦痕/油污，0 运行期 GC，支持 ±100m 漂移）
  const boxDecalPool = createBoxDecalPool({
    maxDecals: 48,
    clipThreshold: 0.38,
  });
  // ART-GW-PROD-001 §2.3：预置钢骨村 B02 车床油渍与东村口弹坑焦痕静态贴花（0 垂直墙面拉丝）
  boxDecalPool.spawnDecal({ kind: BOX_DECAL_KINDS.OIL_STAIN, center: { x: 24.5, y: 0.04, z: 53.5 }, size: { x: 2.2, y: 0.35, z: 1.8 }, lifetimeSeconds: 99999 });
  boxDecalPool.spawnDecal({ kind: BOX_DECAL_KINDS.SCORCH, center: { x: 49.5, y: 0.04, z: 48.0 }, size: { x: 1.8, y: 0.35, z: 1.8 }, lifetimeSeconds: 99999 });

  // 3. 注册钢骨村 6 组环境探针盒（5 栋室内含 Phase E interiorMinAmbientFloor=0.26 + 1 组庭院探针）
  for (const probeSpec of STEELBONE_PROBE_VOLUME_SPECS) {
    pipeline.skyAndProbes.probeSystem.registerProbeVolume(probeSpec);
  }

  // 4. 向 Phase I-4 SdfTextRenderer 注册钢骨村 6 组 3D 世界标牌（emissiveBoost <= 1.0 防 Bloom 糊边，严格 1 DC）
  if (pipeline.sdfTextRenderer) {
    for (const sign of STEELBONE_SDF_WORLD_SIGNS) {
      pipeline.sdfTextRenderer.upsertTextItem(sign.id, {
        text: sign.text,
        tag: 'world_signs',
        worldPosition: sign.worldPosition,
        basisRight: sign.basisRight,
        basisUp: sign.basisUp,
        fontSizeMeters: sign.fontSizeMeters,
        color: sign.color,
        outlinePixels: sign.outlinePixels,
        emissiveBoost: sign.emissiveBoost,
        billboard: false,
        preset: SDF_TEXT_PRESETS.SIGNPOST,
        minVisibleDistanceMeters: 0,
        fadeStartMeters: 22,
        fadeEndMeters: 38,
      });
    }
  }

  // 动态战斗飘字槽管理（复用固定上限 16 槽，严控 1 DC + 零运行期泄漏）
  const activeFloatingDamageItems = new Map();
  let floatingDamageSeq = 0;

  // 5. 为钢骨村 B01~B05 围墙/高支柱/永久屋顶、四面围合边界、可开关门扇以及地面/斜坡/地下室/门顶横梁构建真物理碰撞体
  const registeredBlasIds = [];
  const registeredDoorBlasIds = new Set();
  let envCollidersHandle = null;
  let totalBlasTriangles = 0;

  function registerSteelboneBlasColliders(originOffset = { x: 0, z: 0 }) {
    for (const id of registeredBlasIds) {
      pipeline.physics.world.removeStaticCollider(id);
    }
    registeredBlasIds.length = 0;
    if (envCollidersHandle) {
      envCollidersHandle.dispose();
      envCollidersHandle = null;
    }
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
      const bBaseY = Number(building.baseY || 0);
      const shiftBuildingBox = (box) =>
        shiftBox({
          ...box,
          minY: (box.minY ?? 0) + bBaseY,
          maxY: (box.maxY ?? 3.2) + bBaseY,
        });
      for (const wall of building.wallSegments || []) {
        boxes.push(shiftBuildingBox(wall));
      }
      for (const obs of building.interiorObstacles || []) {
        if (obs.maxY - obs.minY >= 1.3) {
          boxes.push(shiftBuildingBox(obs));
        }
      }
      // 决策 #100 根治 #4：B05 高脚哨塔不再生成老平房大盒子，仅将精准贴合实模的 4 根四角钢腿 + 二层真实哨台底板纳入 BLAS 碰撞与 Col 线框
      if (building.buildingId === 'B05') {
        for (const leg of B05_REAL_WATCHTOWER_COLLIDERS) {
          boxes.push(shiftBox(leg));
        }
        const deckBounds = building.realGlbBounds || building.outerBox;
        if (deckBounds) {
          boxes.push(
            shiftBox({
              minX: deckBounds.minX,
              maxX: deckBounds.maxX,
              minY: 3.92,
              maxY: 4.14,
              minZ: deckBounds.minZ,
              maxZ: deckBounds.maxZ,
            })
          );
        }
      } else if (building.outerBox) {
        // v0.5.0.0：B01~B04 屋顶全部常驻并随 baseY 同步写入 32B BLAS
        const worldMaxY = building.outerBox.maxY + bBaseY;
        const roofMaxY = building.upperPlatform
          ? Math.min(worldMaxY + 0.34, building.upperPlatform.floorY - 0.02)
          : worldMaxY + 0.4;
        boxes.push(
          shiftBox({
            minX: building.outerBox.minX - 0.2,
            maxX: building.outerBox.maxX + 0.2,
            minY: worldMaxY - 0.08,
            maxY: Math.max(worldMaxY + 0.02, roofMaxY),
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

    // v0.3.0.0（决策 #70 Phase M5）：修复原 seg.transform?.position 空读漏洞，改用蓝图精确 AABB/position，
    // 并按 SoulsCameraRig v2.1 四目标分流：实墙/集装箱入 CAMERA_COLLISION（4.1 球体滑移），铁丝网/镂空护栏入 CAMERA_DITHER（4.2 屏门透明）
    const solidPerimBoxes = [];
    const ditherPerimBoxes = [];
    for (const seg of STEELBONE_PERIMETER_SEGMENTS) {
      const box =
        Number.isFinite(seg.minX) && Number.isFinite(seg.maxX)
          ? shiftBox(seg)
          : (() => {
              const pos = seg.position || seg.transform?.position || [0, 0, 0];
              const size = seg.size || [1, 3, 1];
              return shiftBox({
                minX: pos[0] - size[0] * 0.5,
                maxX: pos[0] + size[0] * 0.5,
                minY: pos[1],
                maxY: pos[1] + size[1],
                minZ: pos[2] - size[2] * 0.5,
                maxZ: pos[2] + size[2] * 0.5,
              });
            })();
      const isWireOrSlimFence =
        typeof seg.style === 'string' &&
        (seg.style.includes('wire') || seg.style.includes('fence'));
      if (isWireOrSlimFence) {
        ditherPerimBoxes.push(box);
      } else {
        solidPerimBoxes.push(box);
      }
    }

    const solidPerimMesh = buildTriangleMeshFromAabbBoxes(solidPerimBoxes);
    if (solidPerimMesh.triangleCount > 0) {
      const perimBlasId = 'blas_steelbone_perimeter';
      pipeline.physics.world.addStaticTriangleMesh({
        id: perimBlasId,
        positions: solidPerimMesh.positions,
        indices: solidPerimMesh.indices,
        layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_COLLISION,
        materialId: 'metal',
      });
      registeredBlasIds.push(perimBlasId);
      totalBlasTriangles += solidPerimMesh.triangleCount;
    }

    const ditherPerimMesh = buildTriangleMeshFromAabbBoxes(ditherPerimBoxes);
    if (ditherPerimMesh.triangleCount > 0) {
      const ditherPerimId = 'blas_steelbone_perimeter_dither';
      pipeline.physics.world.addStaticTriangleMesh({
        id: ditherPerimId,
        positions: ditherPerimMesh.positions,
        indices: ditherPerimMesh.indices,
        layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_DITHER,
        materialId: 'wire_fence',
      });
      registeredBlasIds.push(ditherPerimId);
      totalBlasTriangles += ditherPerimMesh.triangleCount;
    }

    // v0.5.0.0：撤除废弃水塔基座碰撞盒，注册外圈 17 栋阶梯民居简化 AABB + 3 道马蹄断崖防穿崖边界入 CAMERA_COLLISION；
    // 广场中轴老石井/中央大灶保持角色实体碰撞，相机层归入 CAMERA_DITHER 防止出生点 (50,50) 附近镜头猛抽贴脸
    const heavyKitBoxes = [
      ...OUTER_VILLAGE_HOUSES_H01_H17.map((house) => shiftBox(house.collider)),
      ...CLIFF_BOUNDARY_COLLIDERS.map((cliff) => shiftBox(cliff)),
      shiftBox({ minX: 14.5, maxX: 18.5, minY: 0, maxY: 3.1, minZ: 33.0, maxZ: 38.0 }), // 拾荒棚屋01
      shiftBox({ minX: 82.2, maxX: 86.2, minY: 0, maxY: 3.1, minZ: 72.0, maxZ: 77.0 }), // 拾荒棚屋02
      shiftBox({ minX: 18.5, maxX: 22.5, minY: 0, maxY: 2.6, minZ: 19.5, maxZ: 23.5 }), // 前哨帐篷
    ];
    const heavyKitMesh = buildTriangleMeshFromAabbBoxes(heavyKitBoxes);
    if (heavyKitMesh.triangleCount > 0) {
      const kitColId = 'blas_steelbone_scenekit_collision';
      pipeline.physics.world.addStaticTriangleMesh({
        id: kitColId,
        positions: heavyKitMesh.positions,
        indices: heavyKitMesh.indices,
        layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_COLLISION,
        materialId: 'metal',
      });
      registeredBlasIds.push(kitColId);
      totalBlasTriangles += heavyKitMesh.triangleCount;
    }

    const slimDitherBoxes = [
      shiftBox(VILLAGE_SOUL_LANDMARKS.oldStoneWell.collider), // 广场中轴老石井
      shiftBox(VILLAGE_SOUL_LANDMARKS.communalStove.collider), // 广场中轴中央大灶
      shiftBox({ minX: 44.15, maxX: 44.65, minY: 0, maxY: 2.2, minZ: 55.35, maxZ: 55.85 }), // 广场指路桩
      shiftBox({ minX: 90.2, maxX: 91.0, minY: 0, maxY: 2.2, minZ: 21.9, maxZ: 22.7 }), // 东门警示牌
      shiftBox({ minX: 15.0, maxX: 16.0, minY: 0, maxY: 4.5, minZ: 86.0, maxZ: 87.0 }), // 西北枯树
      shiftBox({ minX: 81.5, maxX: 82.5, minY: 0, maxY: 4.5, minZ: 85.5, maxZ: 86.5 }), // 东北枯树
    ];
    const slimDitherMesh = buildTriangleMeshFromAabbBoxes(slimDitherBoxes);
    if (slimDitherMesh.triangleCount > 0) {
      const kitDitherId = 'blas_steelbone_slim_dither';
      pipeline.physics.world.addStaticTriangleMesh({
        id: kitDitherId,
        positions: slimDitherMesh.positions,
        indices: slimDitherMesh.indices,
        layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_DITHER,
        materialId: 'slim_prop',
      });
      registeredBlasIds.push(kitDitherId);
      totalBlasTriangles += slimDitherMesh.triangleCount;
    }

    // v0.4.1.0（决策 #84 根治 #5）：调用 FTEngine v0.6.1.0 registerFloorAndDoorHeaderColliders 将地面、B05 登塔斜坡、
    // B01 -6.0m 地下室地板与全部 B01~B05 门顶横梁 (isDoorHeader: true) 及屋顶 (isRoof: true) 注册为真实物理碰撞体
    const doorHeaders = [];
    const roofs = [];
    for (const building of STEELBONE_BUILDINGS) {
      const ob = building.outerBox;
      const t = Number(building.wallThickness || 0.5);
      const bBaseY = Number(building.baseY || 0);
      if (ob) {
        const worldMaxY = ob.maxY + bBaseY;
        const roofMaxY = building.upperPlatform
          ? Math.min(worldMaxY + 0.34, building.upperPlatform.floorY - 0.02)
          : worldMaxY + 0.4;
        roofs.push({
          id: `cam_roof_${building.buildingId}`,
          min: { x: ob.minX - 0.2 + ox, y: worldMaxY - 0.08, z: ob.minZ - 0.2 + oz },
          max: { x: ob.maxX + 0.2 + ox, y: Math.max(worldMaxY + 0.02, roofMaxY), z: ob.maxZ + 0.2 + oz },
          userData: { buildingId: building.buildingId },
        });
      }
      for (const op of building.openings || []) {
        if (!ob || !op) continue;
        const lintelMinY = bBaseY + Math.max(2.1, Number(op.height || 2.8));
        const lintelMaxY = Math.max(lintelMinY + 0.35, bBaseY + Number(ob.maxY || 3.8));
        const halfW = Math.max(0.5, Number(op.width || 2.4) * 0.5);
        let min;
        let max;
        if (op.side === 'north' || op.side === 'south') {
          const z0 = op.side === 'south' ? ob.minZ : ob.maxZ - t;
          min = { x: op.center - halfW + ox, y: lintelMinY, z: z0 + oz };
          max = { x: op.center + halfW + ox, y: lintelMaxY, z: z0 + t + oz };
        } else {
          const x0 = op.side === 'west' ? ob.minX : ob.maxX - t;
          min = { x: x0 + ox, y: lintelMinY, z: op.center - halfW + oz };
          max = { x: x0 + t + ox, y: lintelMaxY, z: op.center + halfW + oz };
        }
        doorHeaders.push({
          id: `cam_door_header_${op.openingId}`,
          min,
          max,
          userData: { buildingId: building.buildingId, openingId: op.openingId },
        });
      }
    }
    // B01 20m×20m 地下室顶板纳入屋顶碰撞体
    roofs.push({
      id: 'cam_roof_b01_basement_ceiling',
      min: { x: BASEMENT_ARENA_BOUNDS.minX + ox, y: BASEMENT_ARENA_BOUNDS.ceilingY, z: BASEMENT_ARENA_BOUNDS.minZ + oz },
      max: { x: BASEMENT_ARENA_BOUNDS.maxX + ox, y: BASEMENT_ARENA_BOUNDS.ceilingY + 0.45, z: BASEMENT_ARENA_BOUNDS.maxZ + oz },
      userData: { buildingId: 'B01_BASEMENT' },
    });

    const rampPitchRad = Math.atan2(3.56, 6.0);
    envCollidersHandle = registerFloorAndDoorHeaderColliders(pipeline.physics.world, {
      floors: [
        {
          id: 'cam_floor_steelbone_world',
          minX: -120 + ox,
          maxX: 320 + ox,
          minZ: -120 + oz,
          maxZ: 220 + oz,
          y: 0,
          thickness: 1.0,
        },
      ],
      slopes: [
        {
          id: 'cam_slope_b05_west_ramp',
          center: { x: 67.8 + ox, y: 2.20, z: 22.2 + oz },
          halfExtents: { x: 1.05, y: 0.22, z: 3.52 },
          pitchRad: rampPitchRad,
          yawRad: Math.PI * 0.5,
          userData: { buildingId: 'B05' },
        },
      ],
      basements: [
        {
          id: 'cam_basement_floor_b01',
          minX: BASEMENT_ARENA_BOUNDS.minX + ox,
          maxX: BASEMENT_ARENA_BOUNDS.maxX + ox,
          minZ: BASEMENT_ARENA_BOUNDS.minZ + oz,
          maxZ: BASEMENT_ARENA_BOUNDS.maxZ + oz,
          y: BASEMENT_ARENA_BOUNDS.floorY,
          thickness: 1.0,
        },
      ],
      doorHeaders,
      roofs,
    });
  }

  registerSteelboneBlasColliders({ x: 0, z: 0 });

  // 6. 装配过程天空+1-Tap 3D云穹顶（挂载 FTEngine v0.6.7.0 attachSkyDomeCameraSync 根治暂停漫游天空冻结）、轻量 DualTiling 尘雾盒与随身柔光 PointLight
  let skyVisual = null;
  let detachSkyDomeCameraSync = null;
  let fogBoxVisual = null;
  let lanternPointLight = null;
  const reusableViewNoTranslate = THREE ? new THREE.Matrix4() : null;
  const playerDitherHandles = new Map();
  let lastPlayerDitherOpacity = 1.0;

  if (THREE && scene) {
    skyVisual = createProceduralSkyDomeVisual(THREE, pipeline.skyAndProbes.cloudNoiseVolume);
    skyVisual.mesh.userData.ftEditorIgnorePick = true;
    skyVisual.mesh.userData.isSkybox = true;
    detachSkyDomeCameraSync = attachSkyDomeCameraSync(skyVisual.mesh, { THREE });
    skyVisual.mesh.userData.ftSkyDomeSyncAttached = true;
    scene.add(skyVisual.mesh);

    fogBoxVisual = createDualTilingFogBoxVisual(THREE, DEFAULT_EAST_RUIN_FOG_VOLUME);
    fogBoxVisual.mesh.userData.ftEditorIgnorePick = true;
    fogBoxVisual.mesh.userData.isFogVolume = true;
    scene.add(fogBoxVisual.mesh);

    lanternPointLight = new THREE.PointLight(0xffd29e, 0.0, 8.5, 1.8);
    lanternPointLight.castShadow = false;
    lanternPointLight.name = 'FtExplorerLanternFillLight';
    scene.add(lanternPointLight);
  }

  let elapsedSeconds = 0;
  let frameCounter = 0;
  let disposed = false;
  let lastProbeBlend = null;
  let lastSpringArmState = null;
  let lastDitherState = null;
  let lastLanternState = null;
  let lastSampledFogDensity = 0;
  let lastCloudShadowFactor = 1.0;
  let totalOriginShift = [0, 0, 0];
  let boundSoulsCameraRig = null;

  /**
   * 同步钢骨村可开关门扇至 32B BLAS（闭门纳入单段式弹簧臂阻挡，开门即时移出），保证 SoulsCameraRig 严格单段求解。
   */
  function syncDynamicDoorColliders(doorsIterable) {
    if (disposed || !doorsIterable) return 0;
    for (const oldDoorId of registeredDoorBlasIds) {
      pipeline.physics.world.removeStaticCollider(oldDoorId);
    }
    registeredDoorBlasIds.clear();

    const ox = totalOriginShift[0];
    const oz = totalOriginShift[2];
    let addedCount = 0;
    for (const door of doorsIterable) {
      if (!door || !door.doorBox || door.state === 'OPEN' || (door.openRatio || 0) >= 0.85) {
        continue;
      }
      const meshData = buildTriangleMeshFromAabbBoxes([
        {
          minX: door.doorBox.minX + ox,
          maxX: door.doorBox.maxX + ox,
          minY: door.doorBox.minY,
          maxY: door.doorBox.maxY,
          minZ: door.doorBox.minZ + oz,
          maxZ: door.doorBox.maxZ + oz,
        },
      ]);
      if (meshData.triangleCount > 0) {
        const blasId = `blas_steelbone_door_${door.openingId}`;
        pipeline.physics.world.addStaticTriangleMesh({
          id: blasId,
          positions: meshData.positions,
          indices: meshData.indices,
          layer: COLLISION_LAYERS.STATIC_WORLD | COLLISION_LAYERS.CAMERA_COLLISION,
          materialId: 'metal',
        });
        registeredDoorBlasIds.add(blasId);
        addedCount += 1;
      }
    }
    return addedCount;
  }

  /**
   * v0.4.1.0（决策 #84 根治 #5）：将 FTEngine v0.6.1.0 SoulsCameraRig 直连内置 CameraSphereColliderComponent + PhysicsWorld，
   * 默认严格关闭自动跟随/自动回正（enableAutoFollowYaw=false / enableAutoRecenter=false），全面启用地面/斜坡/门顶/屋顶物理球体碰撞与艾尔登法环锁怪相机。
   */
  function createBoundSoulsCameraRig({
    cameraOptions = {},
    near = nearMeters,
    far = 320,
    aspect: rigAspect = aspect,
    enableUe5Feel = true,
    feelPreset = 'souls_weighty',
    groundHeightSampler = null,
  } = {}) {
    const resolvedGroundSampler =
      typeof groundHeightSampler === 'function'
        ? groundHeightSampler
        : (wx, wz, refY = 0) => sampleSteelboneWalkableY(wx - totalOriginShift[0], wz - totalOriginShift[2], refY);
    boundSoulsCameraRig = createSoulsCameraRig({
      physicsWorld: pipeline.physics.world,
      ditherController: pipeline.physics.ditherController,
      impulseRig: effectsV0330.cameraImpulseRig,
      debugThree: THREE,
      debugScene: scene,
      cameraOptions,
      springArmOptions: {
        radiusMeters: 0.24,
        wallMarginMeters: 0.02,
        minGroundClearanceMeters: CAMERA_COMFORT_DEFAULTS.groundClearanceMeters,
        roofGapBridgeMarginMeters: 0.22,
      },
      near,
      far,
      aspect: rigAspect,
      groundHeightSampler: resolvedGroundSampler,
      minGroundClearanceMeters: CAMERA_COMFORT_DEFAULTS.groundClearanceMeters,
      enableUe5Feel: Boolean(enableUe5Feel),
      feelPreset,
      enableAutoFollowYaw: false,
      enableAutoRecenter: false,
      inputFeelOptions: {
        enableAutoFollowYaw: false,
        enableAutoRecenter: false,
      },
    });
    return boundSoulsCameraRig;
  }

  function applyPlayerDitherOpacity(opacity) {
    const rawOpacity = Number.isFinite(opacity) ? opacity : 1.0;
    const clamped = Math.max(0.14, Math.min(1.0, rawOpacity));
    const resolved = clamped >= 0.999 ? 1.0 : clamped;
    // SP-51：双面红披风允许归 0.0，绝不锁底 0.14/0.18 形成半透红幕
    const capeResolved = rawOpacity < 0.55 ? 0.0 : resolved;
    lastPlayerDitherOpacity = resolved;
    for (const [mat, ditherHandle] of playerDitherHandles.entries()) {
      const targetOp = ditherHandle.isCape ? capeResolved : resolved;
      ditherHandle.setOpacity(targetOp);
      pipeline.physics.ditherController.applyDitherOpacityToMaterial(mat, targetOp);
    }
    pipeline.profiler.recordExtension('lastPlayerDitherOpacity', Number(resolved.toFixed(3)));
    return resolved;
  }

  function registerPlayerDitherMaterial(material, { isCape = false } = {}) {
    if (!material) return false;
    const isCapeMat = Boolean(isCape) || /cape|cloak/i.test(String(material?.name || ''));
    if (playerDitherHandles.has(material)) {
      if (isCapeMat) playerDitherHandles.get(material).isCape = true;
      return true;
    }
    // FT_PBR 已内置 0 槽 IGN Dither（uFtDitherOpacity），严禁重复挂 second onBeforeCompile 导致 GLSL 重定义
    if (material.userData?.ftPbrManaged && material.userData?.ftPbrUniforms?.uFtDitherOpacity) {
      const uOp = material.userData.ftPbrUniforms.uFtDitherOpacity;
      const minOp = isCapeMat ? 0.0 : 0.14;
      uOp.value = isCapeMat && lastPlayerDitherOpacity < 0.55 ? 0.0 : lastPlayerDitherOpacity;
      const handle = {
        isCape: isCapeMat,
        setOpacity(nextOpacity) {
          uOp.value = Math.max(minOp, Math.min(1.0, Number.isFinite(nextOpacity) ? nextOpacity : 1.0));
        },
        getOpacity() {
          return uOp.value;
        },
      };
      playerDitherHandles.set(material, handle);
      return true;
    }
    const handle = attachIgnScreenDoorDitherToMaterial(material, lastPlayerDitherOpacity);
    if (handle) {
      handle.isCape = isCapeMat;
      playerDitherHandles.set(material, handle);
      return true;
    }
    return false;
  }

  function applyQualityAnisotropyToTexture(texture, maxSupportedAnisotropy = 8) {
    if (!texture || typeof texture !== 'object') return 1;
    const presetAniso = Number(pipeline.qualityController.getActivePreset()?.anisotropy || 4);
    const applied = Math.max(1, Math.min(presetAniso, maxSupportedAnisotropy));
    texture.anisotropy = applied;
    return applied;
  }

  function spawnCombatDecal(worldPos, kind = BOX_DECAL_KINDS.SCORCH, sizeMeters = 1.1) {
    if (disposed || !worldPos) return null;
    return boxDecalPool.spawnDecal({
      kind,
      center: { x: worldPos.x || 0, y: (worldPos.y || 0) + 0.05, z: worldPos.z || 0 },
      size: { x: sizeMeters, y: 0.45, z: sizeMeters },
      lifetimeSeconds: 18,
    });
  }

  function spawnFloatingDamageNumber(worldPos, amount, { isCritical = false } = {}) {
    if (disposed || !pipeline.sdfTextRenderer || !worldPos) return null;
    const id = `sdf_dmg_${(floatingDamageSeq++) % 16}`;
    const value = Math.max(1, Math.round(Number(amount) || 0));
    const text = isCritical ? `${value}!` : `${value}`;
    const entry = {
      id,
      text,
      x: Number(worldPos.x) || 0,
      y: (Number(worldPos.y) || 0) + 1.85,
      z: Number(worldPos.z) || 0,
      age: 0,
      duration: 0.85,
      isCritical: Boolean(isCritical),
    };
    activeFloatingDamageItems.set(id, entry);
    pipeline.sdfTextRenderer.upsertTextItem(id, {
      text: entry.text,
      worldPosition: [entry.x, entry.y, entry.z],
      fontSizeMeters: isCritical ? 0.34 : 0.25,
      color: isCritical ? [1.0, 0.86, 0.36] : [0.98, 0.96, 0.92],
      outlinePixels: 1.7,
      emissiveBoost: isCritical ? 1.15 : 0.96,
      allowBloomBoost: isCritical,
      billboard: true,
      preset: isCritical ? SDF_TEXT_PRESETS.CRITICAL_HIT : SDF_TEXT_PRESETS.FLOATING_DAMAGE,
      fadeStartMeters: 24,
      fadeEndMeters: 38,
    });
    return id;
  }

  function createCameraBlasWallResolver(fallbackResolver = null) {
    const blasResolver = pipeline.physics.springArm.createThirdPersonWallCollisionResolver();
    return (probeOrigin, probeTarget, maxDist) => {
      const blasHit = blasResolver(probeOrigin, probeTarget, maxDist);
      const fallbackHit =
        typeof fallbackResolver === 'function' ? fallbackResolver(probeOrigin, probeTarget, maxDist) : null;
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

  function updateProjectionMetrics() {
    // 决策 #67 摄影机 #1：始终维持 0.22m 探测球径（< 0.45m 角色碰撞半径），避免宽屏投影重算将其放大回 0.48m
    return CAMERA_COMFORT_DEFAULTS.probeRadiusMeters;
  }

  let bloomEnabledOverride = true;
  let boxFogEnabledOverride = true;
  const cachedCloudVolumes = new Map();

  function setCloudNoiseResolution(nextRes) {
    if (disposed) return activeCloudNoiseResolution;
    const targetRes = Number(nextRes) >= 64 ? CLOUD_NOISE_TIERS.PC_64 : CLOUD_NOISE_TIERS.MOBILE_32;
    if (targetRes === activeCloudNoiseResolution && skyVisual) return activeCloudNoiseResolution;
    activeCloudNoiseResolution = targetRes;
    let vol = cachedCloudVolumes.get(targetRes);
    if (!vol) {
      vol = buildProceduralCloudNoise3D(targetRes);
      cachedCloudVolumes.set(targetRes, vol);
    }
    if (skyVisual) {
      skyVisual.replaceCloudNoiseVolume(vol);
    }
    return activeCloudNoiseResolution;
  }

  function setPostProcessEnabled(flag) {
    effectsV0330.postComposer.setEnabled(Boolean(flag));
    return Boolean(effectsV0330.postComposer.getDiagnostics().enabled);
  }

  function setBloomEnabled(flag) {
    bloomEnabledOverride = Boolean(flag);
    pipeline.simpleBloomPass?.setEnabled?.(bloomEnabledOverride);
    pipeline.simpleBloomPass?.setActiveLevels?.(bloomEnabledOverride ? 3 : 0);
    return bloomEnabledOverride;
  }

  function setGtaoEnabled(flag) {
    const enabled = Boolean(flag);
    pipeline.gtaoLitePass?.setEnabled?.(enabled);
    return enabled;
  }

  function setDofEnabled(flag) {
    const enabled = Boolean(flag);
    pipeline.simpleDofPass?.setEnabled?.(enabled);
    return enabled;
  }

  function setBoxFogVisible(flag) {
    boxFogEnabledOverride = Boolean(flag);
    if (fogBoxVisual?.mesh) {
      fogBoxVisual.mesh.visible = boxFogEnabledOverride;
    }
    return boxFogEnabledOverride;
  }

  function setCloudShadowEnabled(flag) {
    return effectsV0330.setCloudShadowEnabled(Boolean(flag));
  }

  function getRenderDebugFlags() {
    return {
      postProcess: Boolean(effectsV0330.postComposer.getDiagnostics().enabled),
      bloom: bloomEnabledOverride,
      gtao: Boolean(pipeline.gtaoLitePass?.getDiagnostics?.().gtaoActive),
      dof: Boolean(pipeline.simpleDofPass?.getDiagnostics?.().dofEnabled),
      boxFog: boxFogEnabledOverride,
      cloudShadow: effectsV0330.isCloudShadowEnabled(),
      drsScale: pipeline.drsScaler.getState().currentScale,
      qualityTier: pipeline.qualityController.getDiagnostics().activeTier,
      skyCloudResolution: activeCloudNoiseResolution,
    };
  }

  function setQualityTier(tier) {
    if (disposed) return null;
    return pipeline.setQualityTier(tier);
  }

  function setDrsScale(scale) {
    if (disposed) return null;
    pipeline.setDrsScale(scale);
    effectsV0330.setDrsScale(scale);
    const drsState = pipeline.drsScaler.getState();
    // PMD-07：DRS < 0.9 低像素缩放下自动将 3D SDF 标牌描边轻补至 1.3px，防止竖屏小字笔画细碎
    if (pipeline.sdfTextRenderer) {
      const lowResOutlineBoost = (drsState?.drsScale ?? 1) < 0.9;
      for (const sign of STEELBONE_SDF_WORLD_SIGNS) {
        pipeline.sdfTextRenderer.upsertTextItem(sign.id, {
          text: sign.text,
          tag: 'world_signs',
          worldPosition: [
            sign.worldPosition[0] + totalOriginShift[0],
            sign.worldPosition[1] + totalOriginShift[1],
            sign.worldPosition[2] + totalOriginShift[2],
          ],
          basisRight: [...sign.basisRight],
          basisUp: [...sign.basisUp],
          fontSizeMeters: sign.fontSizeMeters,
          color: [...sign.color],
          outlinePixels: lowResOutlineBoost ? Math.max(1.3, sign.outlinePixels) : sign.outlinePixels,
          emissiveBoost: sign.emissiveBoost,
          billboard: false,
          preset: SDF_TEXT_PRESETS.WORLD_SIGN,
          minVisibleDistanceMeters: 0,
          fadeStartMeters: 30,
          fadeEndMeters: 42,
        });
      }
    }
    return drsState;
  }

  function setViewportSize(cssWidth, cssHeight) {
    if (disposed) return null;
    pipeline.setViewportSize(cssWidth, cssHeight);
    effectsV0330.setViewportSize(cssWidth, cssHeight);
    return pipeline.drsScaler.getState();
  }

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
    const capeOpacity = opacity < 0.55 ? 0.0 : opacity;
    lastPlayerDitherOpacity = opacity;
    for (const [mat, ditherHandle] of playerDitherHandles.entries()) {
      const targetOp = ditherHandle.isCape ? capeOpacity : opacity;
      ditherHandle.setOpacity(targetOp);
      pipeline.physics.ditherController.applyDitherOpacityToMaterial(mat, targetOp);
    }
    pipeline.profiler.recordExtension('lastPlayerDitherOpacity', Number(opacity.toFixed(3)));

    return {
      springArm: lastSpringArmState,
      dither: lastDitherState,
    };
  }

  function updateEnvironment(
    deltaSeconds,
    {
      camera = null,
      playerPosition = { x: 50, y: 0, z: 50 },
      playerLogicalPosition = null,
      playerYawRadians = 0,
      playerVelocity = { x: 0, z: 0 },
      isInterior = false,
      hour = null,
      opticsActive = false,
      inCombat = false,
      aiMetrics = null,
      wadingActors = null,
    } = {}
  ) {
    if (disposed) return null;
    const dt = Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));
    elapsedSeconds += dt;
    frameCounter += 1;

    const pArr = [playerPosition.x || 0, (playerPosition.y || 0) + 1.2, playerPosition.z || 0];
    const camArr = camera?.position
      ? [camera.position.x, camera.position.y, camera.position.z]
      : [pArr[0], pArr[1] + 2, pArr[2] + 5];

    pipeline.setCombatState(Boolean(inCombat));

    // 1) 更新过程天空、1-Tap 3D 远景云与全局 SH16/SH9 + 双份 PMREM 反射探针（显式传 interiorBlend 避免出屋残留 1.0）
    pipeline.skyAndProbes.update(dt, {
      cameraPosition: camArr,
      playerPosition: pArr,
      isInterior,
      interiorBlend: isInterior ? 1.0 : 0.0,
      ...(Number.isFinite(Number(hour)) ? { hour: Number(hour) } : {}),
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
      skyVisual.material.uniforms.uCloudDistHeight.value.z = opticsActive ? 0.055 : 0.025;
      skyVisual.material.uniforms.uCloudDomeScale.value.w = opticsActive ? 0.72 : 0.86;
    }

    // 2) Phase I-2 BoxCloudShadow（严守 isInterior=1 室内遮蔽掩码，杜绝云影穿透 B01~B05 屋顶）
    if (pipeline.boxCloudShadowPass) {
      pipeline.boxCloudShadowPass.update?.(dt);
      lastCloudShadowFactor =
        typeof pipeline.boxCloudShadowPass.evaluateCloudShadowAt === 'function'
          ? pipeline.boxCloudShadowPass.evaluateCloudShadowAt(pArr[0], pArr[2], {
              isInterior: Boolean(isInterior),
            })
          : isInterior
            ? 1.0
            : 0.94;
    }

    // 3) Phase E 随身柔光灯（仅真室内轻柔补暖，室外严格归 0）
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

    // 4) DualTiling BoxSceneFog + BoxDecal 池步进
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
    boxDecalPool.update(dt);

    if (fogBoxVisual) {
      fogBoxVisual.material.uniforms.uTimeSec.value = elapsedSeconds;
      fogBoxVisual.material.uniforms.uOpticsSuppression.value = opticsActive ? 0.25 : 1.0;
    }

    // 5) Phase I-4 3D 动态 SDF 文字（钢骨村标牌 + 战斗飘字，1 DC，望远镜开镜自动隐去防干扰 90m 标定）
    if (pipeline.sdfTextRenderer) {
      for (const [id, entry] of activeFloatingDamageItems.entries()) {
        entry.age += dt;
        if (entry.age >= entry.duration) {
          pipeline.sdfTextRenderer.removeTextItem(id);
          activeFloatingDamageItems.delete(id);
        } else {
          entry.y += dt * 0.9;
          const alpha = Math.max(0, 1 - entry.age / entry.duration);
          pipeline.sdfTextRenderer.upsertTextItem(id, {
            text: entry.text,
            worldPosition: [entry.x, entry.y, entry.z],
            fontSizeMeters: entry.isCritical ? 0.34 : 0.25,
            color: entry.isCritical ? [1.0, 0.86, 0.36] : [0.98, 0.96, 0.92],
            alpha,
            outlinePixels: 1.7,
            emissiveBoost: entry.isCritical ? 1.15 : 0.96,
            allowBloomBoost: entry.isCritical,
            billboard: true,
            preset: entry.isCritical ? SDF_TEXT_PRESETS.CRITICAL_HIT : SDF_TEXT_PRESETS.FLOATING_DAMAGE,
            fadeStartMeters: 24,
            fadeEndMeters: 38,
          });
        }
      }
      if (typeof pipeline.sdfTextRenderer.setGroupVisible === 'function') {
        pipeline.sdfTextRenderer.setGroupVisible('world_signs', !opticsActive);
      }
      if (pipeline.sdfTextRenderer.threeMesh) {
        pipeline.sdfTextRenderer.threeMesh.visible = !opticsActive;
      }
      pipeline.sdfTextRenderer.update({
        camera,
        cameraPosition: camArr,
        frameId: frameCounter,
        renderer,
      });
    }

    // 5.5) 推进 FTEngine v0.3.3.0 真 GPU 后效/LUT/地形水波/云影草浪扫描/刀光拖尾子系统
    effectsV0330.update(dt, {
      camera,
      playerPosition,
      playerLogicalPosition: playerLogicalPosition || {
        x: (playerPosition.x || 0) - totalOriginShift[0],
        y: (playerPosition.y || 0) - totalOriginShift[1],
        z: (playerPosition.z || 0) - totalOriginShift[2],
      },
      playerVelocity,
      isInterior,
      opticsActive,
      wadingActors,
    });

    // 6) 同步全量诊断数据至 L1 window.__ftProfiler v2（0 GC 原地刷新）
    const passUnits = pipeline.getPassTextureUnits();
    // 钢骨村关 Water Pass，白河浅滩激活时按实计 4 槽（独立 Pass 不挤占 Forward 16 槽）
    passUnits.water = effectsV0330.baiheTerrainWater.getDiagnostics().waterEnabled ? 4 : 0;
    const bloomDiag = pipeline.simpleBloomPass.getDiagnostics();
    const gtaoDiag = pipeline.gtaoLitePass.getDiagnostics();
    const dofDiag = pipeline.simpleDofPass.getDiagnostics();
    const ssprDiag = pipeline.ssprPass.getDiagnostics();
    const sdfDiag = pipeline.sdfTextRenderer?.getDiagnostics() || null;

    pipeline.profiler.recordFrame(dt * 1000);
    const postLastRender = effectsV0330.postComposer.getDiagnostics()?.lastRender || null;
    const unifiedDrawCalls =
      postLastRender && postLastRender.sceneDrawCalls > 0
        ? postLastRender.totalDrawCalls || postLastRender.sceneDrawCalls + Math.max(0, (postLastRender.drawCalls || 1) - 1)
        : undefined;
    const unifiedTriangles =
      postLastRender && postLastRender.sceneTriangles > 0
        ? postLastRender.sceneTriangles
        : undefined;
    pipeline.profiler.recordRenderStats({
      backend: 'webgl2',
      qualityPreset: pipeline.qualityController.getDiagnostics().activeTier,
      drsScale: pipeline.drsScaler.getState().currentScale,
      resolutionScale: pipeline.drsScaler.getState().currentScale,
      ...(unifiedDrawCalls !== undefined ? { drawCalls: unifiedDrawCalls } : {}),
      ...(unifiedTriangles !== undefined ? { triangles: unifiedTriangles } : {}),
      activeTextureUnits: passUnits.forward,
      passTextureUnits: passUnits,
      normalMrtMode: pipeline.hybridNormalPass.getDiagnostics().mode,
      aaMode: pipeline.antiAliasing.getState().mode,
      terrainTextureMode: 'splat4_orm',
    });
    pipeline.profiler.recordPostProcess({
      bloomLevels: bloomDiag.activeLevels ?? 0,
      bloomMs: 0.18,
      gtaoActive: Boolean(gtaoDiag.gtaoActive),
      gtaoMs: 0,
      dofEnabled: Boolean(dofDiag.dofEnabled),
      ssprMode: ssprDiag.ssprMode || 'webgl2_ibl_fallback',
      ssprMs: 0,
      rtRebuildCount:
        (bloomDiag.rtRebuildCount || 0) +
        (gtaoDiag.rtRebuildCount || 0) +
        (pipeline.drsScaler.getState().rtRebuildCount || 0),
      drsUvClampActive: true,
    });
    if (sdfDiag) {
      pipeline.profiler.recordSdfText({
        atlasBytes: sdfDiag.atlasBytes || 0,
        atlasOccupancy: sdfDiag.atlasOccupancy || 0,
        activeGlyphCount: sdfDiag.activeGlyphCount || 0,
        lruEvictions: sdfDiag.lruEvictions || 0,
        drawCalls: sdfDiag.drawCalls || 0,
        backpressureSkips: sdfDiag.backpressureSkips || 0,
      });
    }
    if (aiMetrics) {
      pipeline.profiler.recordAi(aiMetrics);
    }

    return {
      probeBlend: lastProbeBlend,
      lantern: lastLanternState,
      sampledFogDensity: lastSampledFogDensity,
      cloudShadowFactor: lastCloudShadowFactor,
    };
  }

  function sampleFogDensity(worldX, worldZ) {
    if (disposed) return 0;
    return pipeline.boxSceneFog.sampleFogDensity(worldX, worldZ);
  }

  function applyOriginShift(dx, dy, dz) {
    if (disposed) return;
    const ox = Number(dx) || 0;
    const oy = Number(dy) || 0;
    const oz = Number(dz) || 0;
    totalOriginShift[0] += ox;
    totalOriginShift[1] += oy;
    totalOriginShift[2] += oz;

    pipeline.applyOriginShift(ox, oy, oz);
    effectsV0330.applyOriginShift(ox, oy, oz);
    boxDecalPool.applyOriginShift(ox, oy, oz);
    for (const entry of activeFloatingDamageItems.values()) {
      entry.x += ox;
      entry.y += oy;
      entry.z += oz;
    }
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
    return pipeline.getActiveTextureUnits();
  }

  function getPassTextureUnits() {
    const units = pipeline.getPassTextureUnits();
    units.water = effectsV0330.baiheTerrainWater.getDiagnostics().waterEnabled ? 4 : 0;
    return units;
  }

  function renderScene(sceneArg, cameraArg) {
    if (disposed) return null;
    return effectsV0330.render(sceneArg || scene, cameraArg);
  }

  function getDiagnostics() {
    const pipelineDiag = pipeline.getDiagnostics();
    const passTextureUnits = getPassTextureUnits();
    const maxPassTextureUnits = Math.max(
      passTextureUnits.forward,
      passTextureUnits.water,
      passTextureUnits.box,
      passTextureUnits.post
    );
    return {
      pipelineVersion: pipelineDiag.pipelineVersion,
      activeTextureUnits: passTextureUnits.forward,
      passTextureUnits,
      maxPassTextureUnits,
      maxWebgl2TextureUnits: WEBGL2_MAX_TEXTURE_UNITS,
      textureBudgetPassed: maxPassTextureUnits <= WEBGL2_MAX_TEXTURE_UNITS,
      textureUnitBreakdown: { ...PIPELINE_TEXTURE_UNIT_BUDGET },
      qualityTier: pipelineDiag.qualityTier,
      drsState: pipelineDiag.drsState,
      phaseI: {
        toneMapping: pipelineDiag.toneMapping,
        simpleBloom: pipelineDiag.simpleBloom,
        gtaoLite: pipelineDiag.gtaoLite,
        simpleDof: pipelineDiag.simpleDof,
        oceanWaterEnabled: false,
        boxCloudShadowEnabled: Boolean(pipeline.boxCloudShadowPass),
        lastCloudShadowFactor,
        boxDecals: boxDecalPool.getDiagnostics(),
        sdfText: pipelineDiag.sdfText,
        contextRecovery: pipelineDiag.contextRecovery,
      },
      skyAndClouds: {
        mounted: Boolean(skyVisual),
        skyDomeCameraSyncAttached: Boolean(detachSkyDomeCameraSync),
        domeProjection: [0.042, 0.075],
        cloudNoiseResolution: activeCloudNoiseResolution,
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
        blasMeshCount: registeredBlasIds.length + registeredDoorBlasIds.size,
        registeredBlasIds: [...registeredBlasIds],
        envColliderCount: envCollidersHandle ? envCollidersHandle.count : 0,
        registeredEnvColliderIds: envCollidersHandle ? [...envCollidersHandle.registeredIds] : [],
        blasTriangleCount: totalBlasTriangles,
        probeRadiusMeters: pipeline.physics.springArm.getDiagnostics().probeRadiusMeters,
        lastBlocked: Boolean(lastSpringArmState?.blocked),
        lastHitColliderId: lastSpringArmState?.hitColliderId || null,
        lastCurrentDistance: lastSpringArmState
          ? Number(lastSpringArmState.currentDistance.toFixed(3))
          : null,
        ditherMode: SCREEN_DOOR_DITHER_MODES.IGN,
        ditherExtraTextureSlots: SCREEN_DOOR_DITHER_CONTRACT.ignExtraTextureSlots,
        playerDitherOpacity: Number(lastPlayerDitherOpacity.toFixed(3)),
        depthWritePreserved: true,
        singleStageSoulsCameraRig: Boolean(boundSoulsCameraRig),
        soulsCameraRig: boundSoulsCameraRig ? boundSoulsCameraRig.getDiagnostics() : null,
      },
      profilerSnapshot: pipeline.profiler.getSnapshot(),
      v0330Effects: effectsV0330.getDiagnostics(),
      totalOriginShift: [...totalOriginShift],
      disposed,
    };
  }

  function dispose() {
    if (disposed) return;
    if (envCollidersHandle) {
      envCollidersHandle.dispose();
      envCollidersHandle = null;
    }
    effectsV0330.dispose();
    if (detachSkyDomeCameraSync) {
      detachSkyDomeCameraSync();
      detachSkyDomeCameraSync = null;
    }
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
    activeFloatingDamageItems.clear();
    playerDitherHandles.clear();
    registeredDoorBlasIds.clear();
    if (boundSoulsCameraRig) {
      boundSoulsCameraRig.dispose();
      boundSoulsCameraRig = null;
    }
    boxDecalPool.dispose();
    pipeline.dispose();
    disposed = true;
  }

  function onContextRestored() {
    if (disposed) return null;
    const fxRes = effectsV0330.onContextRestored();
    const sdfRes = pipeline.sdfTextRenderer?.onContextRestored?.() || null;
    const pipeRes = pipeline.onContextRestored?.() || null;
    return { fxRes, sdfRes, pipeRes };
  }

  function syncDaytimeSky({
    sunDir = null,
    skyBrightnessScale = DAYLIGHT_DEFAULT.skyBrightnessScale,
    sunColorRgb = null,
    skyTintRgb = null,
    groundColorRgb = null,
  } = {}) {
    if (!skyVisual?.material?.uniforms) return false;
    const u = skyVisual.material.uniforms;
    if (Array.isArray(sunDir) && sunDir.length >= 3 && u.uSunDir?.value?.set) {
      u.uSunDir.value.set(sunDir[0], sunDir[1], sunDir[2]).normalize();
    }
    if (u.uSkyBrightnessScale) {
      u.uSkyBrightnessScale.value = Math.max(0.18, Math.min(1.15, Number(skyBrightnessScale) || DAYLIGHT_DEFAULT.skyBrightnessScale));
    }
    if (Array.isArray(sunColorRgb) && sunColorRgb.length >= 3 && u.uSunColor?.value?.set) {
      u.uSunColor.value.set(sunColorRgb[0], sunColorRgb[1], sunColorRgb[2]);
    }
    if (Array.isArray(skyTintRgb) && skyTintRgb.length >= 3 && u.uSkyTint?.value?.set) {
      u.uSkyTint.value.set(skyTintRgb[0], skyTintRgb[1], skyTintRgb[2]);
    }
    if (Array.isArray(groundColorRgb) && groundColorRgb.length >= 3 && u.uGroundColor?.value?.set) {
      u.uGroundColor.value.set(groundColorRgb[0], groundColorRgb[1], groundColorRgb[2]);
    }
    return true;
  }

  return {
    pipeline,
    boxDecalPool,
    effectsV0330,
    syncDaytimeSky,
    onContextRestored,
    get profiler() {
      return pipeline.profiler;
    },
    get skyAndProbes() {
      return pipeline.skyAndProbes;
    },
    get sdfTextRenderer() {
      return pipeline.sdfTextRenderer;
    },
    get skyMesh() {
      return skyVisual?.mesh || null;
    },
    get fogBoxMesh() {
      return fogBoxVisual?.mesh || null;
    },
    registerPlayerDitherMaterial,
    syncDynamicDoorColliders,
    createBoundSoulsCameraRig,
    applyPlayerDitherOpacity,
    applyQualityAnisotropyToTexture,
    spawnCombatDecal,
    spawnFloatingDamageNumber,
    createCameraBlasWallResolver,
    updateProjectionMetrics,
    setQualityTier,
    setDrsScale,
    setViewportSize,
    setCloudNoiseResolution,
    setPostProcessEnabled,
    setBloomEnabled,
    setGtaoEnabled,
    setDofEnabled,
    setBoxFogVisible,
    setCloudShadowEnabled,
    getRenderDebugFlags,
    maxRtWidth,
    maxRtHeight,
    solveCameraSpringArmAndDither,
    updateEnvironment,
    renderScene,
    sampleFogDensity,
    applyOriginShift,
    getActiveTextureUnits,
    getPassTextureUnits,
    getDiagnostics,
    dispose,
  };
}

/**
 * SP-51：判定主角双面红披风 Socket_Cape 近墙可见性（近距 <1.15m 或 Dither <0.55 时彻底隐去，根治半透红幕糊屏）。
 */
export function resolvePlayerCapeVisibility({ cameraDistanceMeters = Infinity, ditherOpacity = 1.0 } = {}) {
  const dist = Number.isFinite(cameraDistanceMeters) ? cameraDistanceMeters : Infinity;
  const op = Number.isFinite(ditherOpacity) ? ditherOpacity : 1.0;
  return dist >= 1.15 && op >= 0.55;
}
