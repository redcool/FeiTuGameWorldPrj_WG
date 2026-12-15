// CharacterSocketSystem.js — 角色显式挂点系统（WebGL2 GPU 顶点直驱挂点 + WebGPU Compute Shader 算子）。
// 核心设计目标：
//   1. 将武器、装备、披风、目镜等挂载点抽象为显式 Socket 定义（类似 UE SkeletalMeshSocket），告别写死旋转猜值。
//   2. WebGL2 下通过单骨骼顶点着色器直接共享角色 uBoneAnimationTexture + uMultiClipBlendSlots，
//      武器与角色同帧同公式蒙皮，零 CPU decompose 开销、零帧差滞后、阴影通道同步跟随。
//   3. 同步输出 16 字节对齐的 Socket 矩阵缓冲布局与 WebGPU WGSL Compute Shader 算子，
//      保证 SteamDeck（WebGL2）与高配端（WebGPU Compute 群体持械）共用同一套挂点数据契约。

import { buildBoneTextureVertexDeclarations } from '@ft/common/anim-texture/ThreeBoneTextureAdapter.js';
import { DEFAULT_MAX_GPU_BLEND_CLIPS } from '@ft/common/anim-texture/MultiClipBlendTree.js';

const DEGREES_TO_RADIANS = Math.PI / 180;

/**
 * 《废土中的正义》标准人形角色默认挂点表（针对 SM_Chr_Hunter_Male_01 50 骨 T-Pose 骨架与米制武器原点实测校准）。
 * 坐标系说明（Three.js Y-up，角色面朝 +Z）：
 *   - Hand_R 局部轴：+X 指向掌心内侧（-Y_world），+Y 指向手指尖（-X_world），-Z 指向拇指/前方（+Z_world）；
 *     砍刀握把位于原点、刀尖沿 +Z、护手与刃口沿 -Y，故 rotationDegrees=[180,0,0] 将刀尖精准朝拇指前方（-Z_local）、护手包覆手指（+Y_local），offset.x=+0.032 稳落掌心。
 *   - Hand_L 局部轴：-X 指向掌心内侧（-Y_world），+Y 指向手指尖（+X_world），-Z 指向拇指/前方（+Z_world）；
 *     管钳钳头沿 +Z，故 rotationDegrees=[0,180,0] 将钳头朝拇指前方（-Z_local），offset.x=-0.032 稳落左掌心。
 */
export const DEFAULT_CHARACTER_SOCKET_SPECS = Object.freeze({
  Socket_Hand_R: Object.freeze({
    socketId: 'Socket_Hand_R',
    displayName: '右手武器挂点',
    boneKeywords: ['Hand_R', 'RightHand', 'Wrist_R'],
    // v0.2.7.0（GW-R2 精调）：稳落右掌心，在 PMD-03 自然垂持身侧的基础上内收外展角 4°（-32° -> -28°），兼顾纯背视紧凑剪影与正面不插腿
    offset: [0.032, 0.075, -0.015],
    rotationDegrees: [214, -28, 0],
    scale: [1, 1, 1],
  }),
  Socket_Hand_L: Object.freeze({
    socketId: 'Socket_Hand_L',
    displayName: '左手装备挂点',
    boneKeywords: ['Hand_L', 'LeftHand', 'Wrist_L'],
    // v0.2.3.0 校准：精准落入左掌心、钳头朝拇指前方自然握持
    offset: [-0.032, 0.075, -0.015],
    rotationDegrees: [0, 180, 0],
    scale: [1, 1, 1],
  }),
  Socket_Back: Object.freeze({
    socketId: 'Socket_Back',
    displayName: '背部挂点',
    boneKeywords: ['Spine_03', 'UpperChest', 'Spine_02'],
    // SP-11：紧贴 Synty 50 骨 Spine_03 上背（+X=背向 -Z_world，+Y=向上 +Y_world，+Z=肩宽 +X_world），消除僵硬外翘间隙
    offset: [0.145, -0.24, 0],
    rotationDegrees: [0, -90, 0],
    scale: [1, 1, 1],
  }),
  Socket_Chest: Object.freeze({
    socketId: 'Socket_Chest',
    displayName: '胸甲核心挂点',
    boneKeywords: ['Spine_02', 'Chest', 'Spine_01'],
    offset: [0, 0, 0],
    rotationDegrees: [0, 0, 0],
    scale: [1, 1, 1],
  }),
  Socket_Head: Object.freeze({
    socketId: 'Socket_Head',
    displayName: '头部目镜挂点',
    boneKeywords: ['Head'],
    offset: [0, 0.09, 0.11],
    rotationDegrees: [0, 0, 0],
    scale: [1, 1, 1],
  }),
});

export function applyWeaponPrefabConfigToSocketSpecs(baseSpecs, weaponsPrefabConfig) {
  const merged = { ...baseSpecs };
  const weapons = weaponsPrefabConfig?.weapons;
  if (!weapons || typeof weapons !== 'object') {
    return merged;
  }
  for (const weaponSpec of Object.values(weapons)) {
    const socketId = weaponSpec?.socketId;
    if (!socketId || !merged[socketId]) continue;
    merged[socketId] = {
      ...merged[socketId],
      offset: Array.isArray(weaponSpec.offset) ? [...weaponSpec.offset] : merged[socketId].offset,
      rotationDegrees: Array.isArray(weaponSpec.rotationDegrees)
        ? [...weaponSpec.rotationDegrees]
        : merged[socketId].rotationDegrees,
      scale: Array.isArray(weaponSpec.scale) ? [...weaponSpec.scale] : merged[socketId].scale,
    };
  }
  return merged;
}

/**
 * 清洗并归一化挂点局部变换参数，防止非法 NaN/零缩放破坏着色器法线矩阵。
 */
export function normalizeSocketTransform(rawTransform = {}) {
  const safeOffset = Array.isArray(rawTransform.offset) ? rawTransform.offset : [0, 0, 0];
  const safeRotation = Array.isArray(rawTransform.rotationDegrees)
    ? rawTransform.rotationDegrees
    : [0, 0, 0];
  const safeScale = Array.isArray(rawTransform.scale) ? rawTransform.scale : [1, 1, 1];

  const sanitizeNumber = (value, fallback) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  };
  const sanitizeScale = (value) => {
    const numeric = sanitizeNumber(value, 1);
    return Math.abs(numeric) < 0.001 ? 1 : numeric;
  };

  return {
    offset: [
      sanitizeNumber(safeOffset[0], 0),
      sanitizeNumber(safeOffset[1], 0),
      sanitizeNumber(safeOffset[2], 0),
    ],
    rotationDegrees: [
      sanitizeNumber(safeRotation[0], 0),
      sanitizeNumber(safeRotation[1], 0),
      sanitizeNumber(safeRotation[2], 0),
    ],
    scale: [
      sanitizeScale(safeScale[0]),
      sanitizeScale(safeScale[1]),
      sanitizeScale(safeScale[2]),
    ],
  };
}

/**
 * 纯数学计算挂点局部列主序 4x4 矩阵（T * Rx * Ry * Rz * S，与 Three.js Euler XYZ 一致）。
 * 零 DOM / Three.js 依赖，可在 Node 单元测试与 WebGPU Uniform 打包中直接调用。
 */
export function composeSocketLocalMatrixColumnMajor(
  rawTransform = {},
  outputElements = new Float32Array(16)
) {
  const transform = normalizeSocketTransform(rawTransform);
  const rx = transform.rotationDegrees[0] * DEGREES_TO_RADIANS;
  const ry = transform.rotationDegrees[1] * DEGREES_TO_RADIANS;
  const rz = transform.rotationDegrees[2] * DEGREES_TO_RADIANS;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);

  // Three.js Euler 'XYZ' 组合矩阵：R = Rx * Ry * Rz
  const ae = cosX * cosZ;
  const af = cosX * sinZ;
  const be = sinX * cosZ;
  const bf = sinX * sinZ;

  const sx = transform.scale[0];
  const sy = transform.scale[1];
  const sz = transform.scale[2];

  // 列主序存储（与 WebGL / WGSL / Three.js Matrix4.elements 完全一致）
  outputElements[0] = cosY * cosZ * sx;
  outputElements[1] = (af + be * sinY) * sx;
  outputElements[2] = (bf - ae * sinY) * sx;
  outputElements[3] = 0;

  outputElements[4] = -cosY * sinZ * sy;
  outputElements[5] = (ae - bf * sinY) * sy;
  outputElements[6] = (be + af * sinY) * sy;
  outputElements[7] = 0;

  outputElements[8] = sinY * sz;
  outputElements[9] = -sinX * cosY * sz;
  outputElements[10] = cosX * cosY * sz;
  outputElements[11] = 0;

  outputElements[12] = transform.offset[0];
  outputElements[13] = transform.offset[1];
  outputElements[14] = transform.offset[2];
  outputElements[15] = 1;

  return outputElements;
}

/**
 * 在 BoneTexture 图集的骨骼名列表中按关键字顺序查找首个匹配的骨骼索引。
 */
export function resolveSocketBoneIndex(atlas, boneKeywords = []) {
  const boneNames = Array.isArray(atlas?.boneNames) ? atlas.boneNames : [];
  for (const keyword of boneKeywords) {
    const lowerKeyword = String(keyword).toLowerCase();
    const exactMatch = boneNames.findIndex((name) => name.toLowerCase() === lowerKeyword);
    if (exactMatch >= 0) {
      return exactMatch;
    }
    const partialMatch = boneNames.findIndex((name) => name.toLowerCase().includes(lowerKeyword));
    if (partialMatch >= 0) {
      return partialMatch;
    }
  }
  return -1;
}

/**
 * 为角色构建显式挂点注册表与 16 字节对齐的连续矩阵缓冲（同时服务 WebGL2 与 WebGPU StorageBuffer）。
 */
export function createCharacterSocketRegistry(atlas, socketSpecMap = DEFAULT_CHARACTER_SOCKET_SPECS) {
  const entries = [];
  const entryById = new Map();

  for (const spec of Object.values(socketSpecMap)) {
    const socketId = String(spec.socketId);
    const boneIndex = resolveSocketBoneIndex(atlas, spec.boneKeywords || []);
    const transform = normalizeSocketTransform(spec);
    const entry = {
      socketId,
      displayName: spec.displayName || socketId,
      boneIndex,
      boneName: boneIndex >= 0 ? atlas.boneNames[boneIndex] : '',
      boneKeywords: [...(spec.boneKeywords || [])],
      transform,
      localMatrixElements: composeSocketLocalMatrixColumnMajor(transform),
    };
    entries.push(entry);
    entryById.set(socketId, entry);
  }

  // 每个挂点占 1 个 mat4（16 个 float = 64 字节），天然满足 std140 / WGSL 16 字节对齐
  const alignedWorldMatrixBuffer = new Float32Array(Math.max(1, entries.length) * 16);

  return {
    entries,
    alignedWorldMatrixBuffer,

    getSocket(socketId) {
      return entryById.get(socketId) || null;
    },

    updateSocketTransform(socketId, nextTransform) {
      const entry = entryById.get(socketId);
      if (!entry) {
        return null;
      }
      entry.transform = normalizeSocketTransform({
        ...entry.transform,
        ...nextTransform,
      });
      composeSocketLocalMatrixColumnMajor(entry.transform, entry.localMatrixElements);
      return entry;
    },

    exportSpecsJson() {
      const payload = {};
      for (const entry of entries) {
        payload[entry.socketId] = {
          socketId: entry.socketId,
          displayName: entry.displayName,
          boneName: entry.boneName,
          offset: [...entry.transform.offset],
          rotationDegrees: [...entry.transform.rotationDegrees],
          scale: [...entry.transform.scale],
        };
      }
      return JSON.stringify(payload, null, 2);
    },
  };
}

/**
 * 预计算每根骨骼的“去缩放逆绑定补偿矩阵”：(boneInverses[i] * bindMatrix)^-1 * diag(1/sx, 1/sy, 1/sz)。
 * 原因：
 *   1. BoneTexture 存储的是 finalSkin = rootInv * boneWorld * (boneInv * bindMatrix)。
 *   2. 右乘 (boneInv * bindMatrix)^-1 可还原 rootInv * boneWorld，但在 Synty 0.01 厘米骨架下，
 *      该矩阵旋转基带有 0.01 缩放，直接乘到 GPU 武器顶点会把 1 米砍刀缩成 1 厘米。
 *   3. 再右乘逆缩放矩阵 invScale 即可抵消骨架 0.01 缩放，同时严格保持米制掌心平移与正交旋转。
 */
export function computeUnscaledBoneSocketCompensationMatrices(threeNamespace, skinnedMesh) {
  if (!skinnedMesh || !skinnedMesh.skeleton) {
    return null;
  }

  const boneInverses = skinnedMesh.skeleton.boneInverses || [];
  const bindMatrix = skinnedMesh.bindMatrix
    ? skinnedMesh.bindMatrix.clone()
    : new threeNamespace.Matrix4();
  const scratchPos = new threeNamespace.Vector3();
  const scratchQuat = new threeNamespace.Quaternion();
  const scratchScale = new threeNamespace.Vector3();
  const invScaleMatrix = new threeNamespace.Matrix4();

  return boneInverses.map((boneInverse) => {
    const combinedInverse = new threeNamespace.Matrix4()
      .multiplyMatrices(boneInverse, bindMatrix)
      .invert();

    combinedInverse.decompose(scratchPos, scratchQuat, scratchScale);
    const invX = Math.abs(scratchScale.x) > 1e-6 ? 1 / scratchScale.x : 1;
    const invY = Math.abs(scratchScale.y) > 1e-6 ? 1 / scratchScale.y : 1;
    const invZ = Math.abs(scratchScale.z) > 1e-6 ? 1 / scratchScale.z : 1;

    invScaleMatrix.makeScale(invX, invY, invZ);
    return combinedInverse.multiply(invScaleMatrix);
  });
}

/**
 * 生成 WebGL2 GLSL 的单骨骼 GPU 直驱挂点求值算子。
 * 挂点武器网格直接共享角色 uBoneAnimationTexture 与 uMultiClipBlendSlots，无需 CPU 每帧同步矩阵。
 */
export function buildGpuSocketVertexGlslSnippet(maxActiveClips = DEFAULT_MAX_GPU_BLEND_CLIPS) {
  const safeMaxClips = Math.max(2, Math.min(16, Math.floor(Number(maxActiveClips))));
  return `
#define FT_MAX_SOCKET_BLEND_CLIPS ${safeMaxClips}
uniform vec4 uMultiClipBlendSlots[FT_MAX_SOCKET_BLEND_CLIPS];
uniform int uMultiClipActiveCount;
uniform float uSocketBoneIndex;
uniform mat4 uSocketBakedMatrix;

void evaluateGpuSocketTransform(
  vec3 sourcePosition,
  vec3 sourceNormal,
  out vec3 socketSkinnedPosition,
  out vec3 socketSkinnedNormal
) {
  vec4 bindSpacePosition = uSocketBakedMatrix * vec4(sourcePosition, 1.0);
  vec3 bindSpaceNormal = normalize(mat3(uSocketBakedMatrix) * sourceNormal);

  vec4 blendedRow0 = vec4(0.0);
  vec4 blendedRow1 = vec4(0.0);
  vec4 blendedRow2 = vec4(0.0);
  float totalWeight = 0.0;

  for (int clipSlot = 0; clipSlot < FT_MAX_SOCKET_BLEND_CLIPS; clipSlot++) {
    if (clipSlot >= uMultiClipActiveCount) {
      break;
    }
    vec4 slotData = uMultiClipBlendSlots[clipSlot];
    float clipWeight = slotData.w;
    if (clipWeight <= 0.0001) {
      continue;
    }
    vec4 row0, row1, row2;
    sampleInterpolatedBoneRows(uSocketBoneIndex, slotData.x, slotData.y, slotData.z, row0, row1, row2);
    blendedRow0 += row0 * clipWeight;
    blendedRow1 += row1 * clipWeight;
    blendedRow2 += row2 * clipWeight;
    totalWeight += clipWeight;
  }

  if (totalWeight > 0.0001) {
    float inverseWeight = 1.0 / totalWeight;
    blendedRow0 *= inverseWeight;
    blendedRow1 *= inverseWeight;
    blendedRow2 *= inverseWeight;
    socketSkinnedPosition = vec3(
      dot(blendedRow0, bindSpacePosition),
      dot(blendedRow1, bindSpacePosition),
      dot(blendedRow2, bindSpacePosition)
    );
    socketSkinnedNormal = normalize(vec3(
      dot(blendedRow0.xyz, bindSpaceNormal),
      dot(blendedRow1.xyz, bindSpaceNormal),
      dot(blendedRow2.xyz, bindSpaceNormal)
    ));
  } else {
    socketSkinnedPosition = bindSpacePosition.xyz;
    socketSkinnedNormal = bindSpaceNormal;
  }
}
`;
}

/**
 * 生成 WebGPU WGSL Compute Shader 批量挂点矩阵求值算子（供 WebGPU 管线与群体持械 1 DrawCall 复用）。
 * 全程 GPU 闭环：Compute Shader 直接输出 16 字节对齐的 mat4x4<f32> 到 StorageBuffer，
 * 武器 InstancedMesh 顶点着色器直读该 Buffer，零 GPU->CPU 回读与零帧差。
 */
export function buildGpuSocketComputeWgslSnippet(maxActiveClips = DEFAULT_MAX_GPU_BLEND_CLIPS) {
  const safeMaxClips = Math.max(2, Math.min(16, Math.floor(Number(maxActiveClips))));
  return `// FTCommonTools / CharacterSocketSystem — WebGPU WGSL Compute 批量挂点求值算子
// 数学与 WebGL2 evaluateGpuSocketTransform 严格同源，支持千人持械零 CPU 回读。

const FT_MAX_SOCKET_BLEND_CLIPS: u32 = ${safeMaxClips}u;

struct BlendClipSlot {
  frameIndexA: f32,
  frameIndexB: f32,
  frameFraction: f32,
  normalizedWeight: f32,
};

struct ActorBlendInstance {
  worldMatrix: mat4x4<f32>,
  activeClipCount: u32,
  padding0: u32,
  padding1: u32,
  padding2: u32,
  slots: array<BlendClipSlot, FT_MAX_SOCKET_BLEND_CLIPS>,
};

struct SocketBindingSpec {
  actorIndex: u32,
  boneIndex: i32,
  padding0: u32,
  padding1: u32,
  socketBakedMatrix: mat4x4<f32>,
};

@group(0) @binding(0) var boneAnimTexture: texture_2d<f32>;
@group(0) @binding(1) var<storage, read> actorInstances: array<ActorBlendInstance>;
@group(0) @binding(2) var<storage, read> socketSpecs: array<SocketBindingSpec>;
@group(0) @binding(3) var<storage, read_write> outSocketWorldMatrices: array<mat4x4<f32>>;

fn loadBoneRow(boneIndex: i32, frameRow: i32, rowOffset: i32) -> vec4<f32> {
  return textureLoad(boneAnimTexture, vec2<i32>(boneIndex * 3 + rowOffset, frameRow), 0);
}

@compute @workgroup_size(64)
fn computeCharacterSockets(@builtin(global_invocation_id) globalId: vec3<u32>) {
  let socketFlatIndex = globalId.x;
  if (socketFlatIndex >= arrayLength(&socketSpecs)) {
    return;
  }

  let spec = socketSpecs[socketFlatIndex];
  let actor = actorInstances[spec.actorIndex];

  var row0 = vec4<f32>(0.0);
  var row1 = vec4<f32>(0.0);
  var row2 = vec4<f32>(0.0);
  var weightSum: f32 = 0.0;

  for (var clipSlot: u32 = 0u; clipSlot < FT_MAX_SOCKET_BLEND_CLIPS; clipSlot = clipSlot + 1u) {
    if (clipSlot >= actor.activeClipCount) {
      break;
    }
    let slot = actor.slots[clipSlot];
    if (slot.normalizedWeight <= 0.0001) {
      continue;
    }
    let frameA = i32(slot.frameIndexA);
    let frameB = i32(slot.frameIndexB);
    let r0 = mix(loadBoneRow(spec.boneIndex, frameA, 0), loadBoneRow(spec.boneIndex, frameB, 0), slot.frameFraction);
    let r1 = mix(loadBoneRow(spec.boneIndex, frameA, 1), loadBoneRow(spec.boneIndex, frameB, 1), slot.frameFraction);
    let r2 = mix(loadBoneRow(spec.boneIndex, frameA, 2), loadBoneRow(spec.boneIndex, frameB, 2), slot.frameFraction);
    row0 = row0 + r0 * slot.normalizedWeight;
    row1 = row1 + r1 * slot.normalizedWeight;
    row2 = row2 + r2 * slot.normalizedWeight;
    weightSum = weightSum + slot.normalizedWeight;
  }

  let invW = select(1.0, 1.0 / weightSum, weightSum > 0.0001);
  let b0 = row0 * invW;
  let b1 = row1 * invW;
  let b2 = row2 * invW;

  // 将 3 行仿射行向量组装为 WGSL 列主序 mat4x4
  let skinMatrix = mat4x4<f32>(
    vec4<f32>(b0.x, b1.x, b2.x, 0.0),
    vec4<f32>(b0.y, b1.y, b2.y, 0.0),
    vec4<f32>(b0.z, b1.z, b2.z, 0.0),
    vec4<f32>(b0.w, b1.w, b2.w, 1.0)
  );

  outSocketWorldMatrices[socketFlatIndex] = actor.worldMatrix * skinMatrix * spec.socketBakedMatrix;
}`;
}

/**
 * 为武器/装备材质注入 WebGL2 GPU 直驱挂点着色器（自动支持常规 PBR 材质与 MeshDepthMaterial 阴影通道）。
 */
export function patchMaterialWithGpuSocketAttachment(
  threeNamespace,
  material,
  actorUniformBag,
  socketUniformBag,
  options = {}
) {
  const maxActiveClips = Math.max(
    2,
    Math.min(16, Math.floor(Number(options.maxActiveClips ?? DEFAULT_MAX_GPU_BLEND_CLIPS)))
  );
  const isDepthOnlyMaterial = Boolean(
    material.isMeshDepthMaterial || material.isMeshDistanceMaterial
  );

  material.customProgramCacheKey = () =>
    `ft_gpu_socket_attach_${maxActiveClips}_${isDepthOnlyMaterial ? 'depth' : 'color'}`;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, actorUniformBag, socketUniformBag);

    const declarations = `
${buildBoneTextureVertexDeclarations()}
${buildGpuSocketVertexGlslSnippet(maxActiveClips)}
`;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>\n${declarations}`
    );

    if (!isDepthOnlyMaterial && shader.vertexShader.includes('#include <beginnormal_vertex>')) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        vec3 gpuSocketPos;
        vec3 gpuSocketNorm;
        evaluateGpuSocketTransform(position, objectNormal, gpuSocketPos, gpuSocketNorm);
        objectNormal = gpuSocketNorm;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed = gpuSocketPos;`
      );
    } else {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 gpuSocketPos;
        vec3 gpuSocketNorm;
        evaluateGpuSocketTransform(position, vec3(0.0, 1.0, 0.0), gpuSocketPos, gpuSocketNorm);
        transformed = gpuSocketPos;`
      );
    }
  };

  material.userData = {
    ...(material.userData || {}),
    ftAnimTexture: true,
    ftAnimTextureKind: 'gpu_socket',
  };
  material.needsUpdate = true;
  return material;
}

/**
 * 将任意静态武器/装备网格以 GPU 直驱挂点方式绑定至 MultiClipBoneTextureActor。
 * 渲染与阴影完全在 GPU 同步完成，无需在渲染循环中每帧调用 CPU decompose。
 */
export function attachMeshToActorGpuSocket(
  threeNamespace,
  actor,
  socketSpec,
  sourceGeometry,
  sourceMaterial,
  options = {}
) {
  const boneIndex =
    typeof socketSpec.boneIndex === 'number' && socketSpec.boneIndex >= 0
      ? socketSpec.boneIndex
      : resolveSocketBoneIndex(actor.atlas, socketSpec.boneKeywords || []);

  if (boneIndex < 0) {
    return null;
  }

  const boneCompensationMatrix =
    actor.boneSocketOffsetMatrices && actor.boneSocketOffsetMatrices[boneIndex]
      ? actor.boneSocketOffsetMatrices[boneIndex]
      : new threeNamespace.Matrix4();

  let currentTransform = normalizeSocketTransform(socketSpec.transform || socketSpec);
  const localSocketMatrix = new threeNamespace.Matrix4();
  const bakedSocketMatrix = new threeNamespace.Matrix4();

  function recomputeBakedSocketMatrix() {
    composeSocketLocalMatrixColumnMajor(currentTransform, localSocketMatrix.elements);
    bakedSocketMatrix.multiplyMatrices(boneCompensationMatrix, localSocketMatrix);
  }
  recomputeBakedSocketMatrix();

  const socketUniformBag = {
    uSocketBoneIndex: { value: boneIndex },
    uSocketBakedMatrix: { value: bakedSocketMatrix },
  };

  const geometry = sourceGeometry.clone();
  const clonedMaterial = sourceMaterial.clone();
  patchMaterialWithGpuSocketAttachment(
    threeNamespace,
    clonedMaterial,
    actor.uniformBag,
    socketUniformBag,
    { maxActiveClips: actor.maxActiveClips }
  );

  const mesh = new threeNamespace.Mesh(geometry, clonedMaterial);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = options.receiveShadow !== false;
  // 武器顶点在 GPU 中随骨骼移动，需关闭静态包围盒视锥剔除避免挥刀出界闪烁
  mesh.frustumCulled = false;

  const customDepthMaterial = new threeNamespace.MeshDepthMaterial({
    depthPacking: threeNamespace.RGBADepthPacking,
  });
  patchMaterialWithGpuSocketAttachment(
    threeNamespace,
    customDepthMaterial,
    actor.uniformBag,
    socketUniformBag,
    { maxActiveClips: actor.maxActiveClips }
  );
  mesh.customDepthMaterial = customDepthMaterial;

  return {
    socketId: socketSpec.socketId,
    boneIndex,
    mesh,
    socketUniformBag,

    getTransform() {
      return {
        offset: [...currentTransform.offset],
        rotationDegrees: [...currentTransform.rotationDegrees],
        scale: [...currentTransform.scale],
      };
    },

    updateSocketTransform(nextTransform) {
      currentTransform = normalizeSocketTransform({
        ...currentTransform,
        ...nextTransform,
      });
      recomputeBakedSocketMatrix();
    },

    /**
     * 按需在 CPU 查询挂点局部矩阵（供剑气轨迹/碰撞判定等低频逻辑使用，日常渲染无需调用）。
     */
    getSocketLocalMatrix(outputMatrix4 = new threeNamespace.Matrix4()) {
      actor.getBoneLocalMatrix(boneIndex, outputMatrix4);
      outputMatrix4.multiply(localSocketMatrix);
      return outputMatrix4;
    },

    dispose() {
      geometry.dispose();
      clonedMaterial.dispose();
      customDepthMaterial.dispose();
    },
  };
}
