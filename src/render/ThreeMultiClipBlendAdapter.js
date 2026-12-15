// ThreeMultiClipBlendAdapter.js — 将 FTCommonTools/anim-texture 的 N 动作 GPU 混合树接入 Three.js 渲染材质。
// 支持在 GPU 顶点着色器中实时混合最多 8~16 条 BoneTexture 动画剪辑，并支持 CPU 精确同步查询任意骨骼挂点矩阵。

import {
  buildBoneTextureVertexDeclarations,
  createBoneDataTexture,
} from '@ft/common/anim-texture/ThreeBoneTextureAdapter.js';
import {
  DEFAULT_MAX_GPU_BLEND_CLIPS,
  advanceMultiClipBlendState,
  buildMultiClipBlendGlslSnippet,
  createMultiClipBlendState,
  packMultiClipBlendBuffer,
  sampleMultiClipBoneMatrix,
} from '@ft/common/anim-texture/MultiClipBlendTree.js';
import { computeUnscaledBoneSocketCompensationMatrices } from './CharacterSocketSystem.js';

/**
 * 预计算每根骨骼的去缩放逆绑定补偿矩阵：(boneInverses[i] * bindMatrix)^-1 * invScale。
 * 原因：BoneTexture 存入的是蒙皮增量矩阵 finalSkin = rootInv * boneWorld * boneInv * bindMatrix；
 * 右乘此补偿矩阵即可精确还原米制无缩放的 rootInv * boneWorld，兼顾 CPU 挂点查询与 GPU 直驱挂点渲染。
 */
export function computeBoneSocketOffsetMatrices(threeNamespace, skinnedMesh) {
  return computeUnscaledBoneSocketCompensationMatrices(threeNamespace, skinnedMesh);
}

/**
 * 给 Three.js 材质注入 N 动作 GPU BoneTexture 混合顶点着色器（基于 uniform vec4 uMultiClipBlendSlots[]）。
 */
export function patchMaterialWithMultiClipBoneTexture(
  threeNamespace,
  material,
  boneDataTexture,
  atlas,
  options = {}
) {
  const maxActiveClips = Math.max(
    2,
    Math.min(16, Math.floor(Number(options.maxActiveClips ?? DEFAULT_MAX_GPU_BLEND_CLIPS)))
  );
  const enableHitFlash = options.enableHitFlash !== false;
  const hitFlashColor = options.hitFlashColor || [1.0, 0.88, 0.7];

  const slotUniformVectors =
    options.sharedUniformBag?.uMultiClipBlendSlots?.value ||
    Array.from(
      { length: maxActiveClips },
      (_item, index) => new threeNamespace.Vector4(0, 0, 0, index === 0 ? 1 : 0)
    );

  const uniformBag = options.sharedUniformBag || {
    uBoneAnimationTexture: { value: boneDataTexture },
    uBoneAnimationTextureSize: {
      value: new threeNamespace.Vector2(atlas.textureWidth, atlas.textureHeight),
    },
    uMultiClipBlendSlots: { value: slotUniformVectors },
    uMultiClipActiveCount: { value: 1 },
    uCustomHitFlashWeight: { value: 0 },
  };

  material.userData = {
    ...(material.userData || {}),
    ftAnimTexture: true,
    ftAnimTextureKind: 'multi_clip_vat',
  };
  material.customProgramCacheKey = () =>
    `ft_multi_clip_bone_tex_${maxActiveClips}_${enableHitFlash ? 'flash' : 'depth'}`;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniformBag);

    const declarations = `
attribute vec4 skinIndex;
attribute vec4 skinWeight;
${buildBoneTextureVertexDeclarations()}
${buildMultiClipBlendGlslSnippet(maxActiveClips)}
uniform float uCustomHitFlashWeight;
`;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>\n${declarations}`
    );

    const computeSnippet = `
      vec3 multiClipPos;
      vec3 multiClipNorm;
      evaluateMultiClipSkinning(
        position,
        objectNormal,
        skinIndex,
        skinWeight,
        multiClipPos,
        multiClipNorm
      );
      objectNormal = multiClipNorm;
      vCustomEffectWeight = uCustomHitFlashWeight;
    `;

    // MeshDepthMaterial / MeshDistanceMaterial 的 #include <beginnormal_vertex> 被包裹在 #ifdef USE_DISPLACEMENTMAP 中，
    // 若直接向其注入变量会导致 #include <begin_vertex> 编译报错；因此深度材质必须在 #include <begin_vertex> 单段求值。
    const isDepthOnlyMaterial = Boolean(
      material.isMeshDepthMaterial || material.isMeshDistanceMaterial
    );

    if (!isDepthOnlyMaterial && shader.vertexShader.includes('#include <beginnormal_vertex>')) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>\n${computeSnippet}`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n      transformed = multiClipPos;`
      );
    } else {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 multiClipPos;
        vec3 multiClipNorm;
        evaluateMultiClipSkinning(position, vec3(0.0, 1.0, 0.0), skinIndex, skinWeight, multiClipPos, multiClipNorm);
        transformed = multiClipPos;
        vCustomEffectWeight = uCustomHitFlashWeight;`
      );
    }

    if (enableHitFlash) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>\nvarying float vCustomEffectWeight;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(${hitFlashColor[0].toFixed(3)}, ${hitFlashColor[1].toFixed(3)}, ${hitFlashColor[2].toFixed(3)}), clamp(vCustomEffectWeight, 0.0, 1.0));\n#include <dithering_fragment>`
      );
    }
  };

  material.needsUpdate = true;

  return {
    material,
    uniformBag,
    slotUniformVectors,
    maxActiveClips,
  };
}

/**
 * 创建由 N 动作 GPU BoneTexture 混合树驱动的单角色控制器（适合主角与高表现力 Boss / 编辑器预览）。
 */
export function createMultiClipBoneTextureActor(
  threeNamespace,
  sourceGeometry,
  sourceMaterial,
  atlas,
  initialLayers = [],
  options = {}
) {
  const maxActiveClips = Math.max(
    2,
    Math.min(16, Math.floor(Number(options.maxActiveClips ?? DEFAULT_MAX_GPU_BLEND_CLIPS)))
  );
  const boneDataTexture = options.boneDataTexture || createBoneDataTexture(threeNamespace, atlas);
  const geometry = sourceGeometry.clone();
  const clonedMaterial = sourceMaterial.clone();

  const patched = patchMaterialWithMultiClipBoneTexture(
    threeNamespace,
    clonedMaterial,
    boneDataTexture,
    atlas,
    {
      maxActiveClips,
      enableHitFlash: options.enableHitFlash !== false,
      hitFlashColor: options.hitFlashColor,
    }
  );

  const mesh = new threeNamespace.Mesh(geometry, clonedMaterial);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = options.receiveShadow !== false;
  mesh.frustumCulled = false;

  // 为阴影通道挂载共享同一个 uniformBag 的 GPU 蒙皮深度材质，彻底避免地面出现静态 T-pose 影子
  const customDepthMaterial = new threeNamespace.MeshDepthMaterial({
    depthPacking: threeNamespace.RGBADepthPacking,
  });
  patchMaterialWithMultiClipBoneTexture(
    threeNamespace,
    customDepthMaterial,
    boneDataTexture,
    atlas,
    {
      maxActiveClips,
      enableHitFlash: false,
      sharedUniformBag: patched.uniformBag,
    }
  );
  mesh.customDepthMaterial = customDepthMaterial;

  const boneSocketOffsetMatrices = options.boneSocketOffsetMatrices || null;
  const defaultLayers =
    initialLayers.length > 0
      ? initialLayers
      : [{ layerId: atlas.clips[0].name, clipName: atlas.clips[0].name, weight: 1 }];

  const blendState = createMultiClipBlendState(atlas, defaultLayers, { maxActiveClips });
  const packedFloatBuffer = new Float32Array(maxActiveClips * 4);
  const scratchLocalMatrix = new threeNamespace.Matrix4();

  function syncUniformsFromBlendState() {
    const packed = packMultiClipBlendBuffer(blendState, atlas, packedFloatBuffer);
    patched.uniformBag.uMultiClipActiveCount.value = packed.activeClipCount;
    patched.uniformBag.uCustomHitFlashWeight.value = blendState.customEffectWeight;

    for (let slotIndex = 0; slotIndex < maxActiveClips; slotIndex += 1) {
      const baseOffset = slotIndex * 4;
      patched.slotUniformVectors[slotIndex].set(
        packedFloatBuffer[baseOffset + 0],
        packedFloatBuffer[baseOffset + 1],
        packedFloatBuffer[baseOffset + 2],
        packedFloatBuffer[baseOffset + 3]
      );
    }
    return packed;
  }

  syncUniformsFromBlendState();

  return {
    mesh,
    atlas,
    boneDataTexture,
    blendState,
    packedFloatBuffer,
    uniformBag: patched.uniformBag,
    maxActiveClips,
    boneSocketOffsetMatrices,

    update(deltaSeconds) {
      advanceMultiClipBlendState(blendState, atlas, deltaSeconds);
      return syncUniformsFromBlendState();
    },

    syncUniformsNow: syncUniformsFromBlendState,

    setLayerPlayTime(layerId, playTimeSeconds) {
      const targetLayer = blendState.layers.find((entry) => entry.layerId === layerId);
      if (!targetLayer) {
        return false;
      }
      targetLayer.playTimeSeconds = Math.max(0, Number(playTimeSeconds || 0));
      targetLayer.isFinished = false;
      return true;
    },

    getClipDurationSeconds(clipName) {
      const clip = atlas.clips.find((entry) => entry.name === clipName);
      return clip ? clip.durationSeconds : 0;
    },

    setHitFlashWeight(weight) {
      blendState.customEffectWeight = Math.max(0, Math.min(1, Number(weight || 0)));
      patched.uniformBag.uCustomHitFlashWeight.value = blendState.customEffectWeight;
    },

    findBoneIndexByKeywords(keywords) {
      const boneNames = atlas.boneNames || [];
      for (const keyword of keywords) {
        const lowerKey = keyword.toLowerCase();
        const foundIndex = boneNames.findIndex((name) => name.toLowerCase().includes(lowerKey));
        if (foundIndex >= 0) {
          return foundIndex;
        }
      }
      return -1;
    },

    getBoneLocalMatrix(boneIndex, outputMatrix4 = new threeNamespace.Matrix4()) {
      sampleMultiClipBoneMatrix(blendState, atlas, boneIndex, scratchLocalMatrix.elements);
      if (boneSocketOffsetMatrices && boneSocketOffsetMatrices[boneIndex]) {
        outputMatrix4.multiplyMatrices(scratchLocalMatrix, boneSocketOffsetMatrices[boneIndex]);
      } else {
        outputMatrix4.copy(scratchLocalMatrix);
      }
      return outputMatrix4;
    },

    dispose() {
      geometry.dispose();
      clonedMaterial.dispose();
      customDepthMaterial.dispose();
      if (!options.boneDataTexture) {
        boneDataTexture.dispose();
      }
    },
  };
}
