// NpcGpuVatFactory.js — 钢骨村 50 骨 Synty 村民 GPU AnimTexture 共享池工厂（<= 135L）。
// 将全村 14 位 50 骨村民从 CPU AnimationMixer 升级至 FTEngine GPU AnimTexture（共享 SharedBoneTexturePool，0 CPU 蒙皮开销）。

import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
  setBlendLayerWeight,
} from '@ft/common/anim-texture/index.js';
import { sanitizeAnimationClipForSkeleton } from '@ft/engine/animation/character-camera-rig/HumanoidAnimationClipPlayer.js';
import { createMultiClipBoneTextureActor } from './ThreeMultiClipBlendAdapter.js';

/**
 * 为指定 50 骨 Synty 村民原型按需烘焙或复用共享 GPU BoneTexture 图集，并返回零 CPU 蒙皮的 GPU VAT 动画实例。
 */
export function createNpcGpuVatInstance({
  THREE,
  characterKey,
  clonedRoot,
  targetMaterial,
  npcAnimationClips,
  defaultIdleState = 'idle',
  sharedBonePool = null,
  geometryCache = null,
  renderer = null,
}) {
  if (!THREE || !clonedRoot || !targetMaterial || !npcAnimationClips) return null;
  let skinnedMesh = null;
  clonedRoot.traverse((child) => {
    if (!skinnedMesh && child.isSkinnedMesh && child.skeleton?.bones?.length) {
      skinnedMesh = child;
    }
  });
  if (!skinnedMesh) return null;

  const poolKey = `steelbone_npc_vat_${characterKey}`;
  const buildEntry = () => {
    clonedRoot.updateMatrixWorld(true);
    const orderedClips = [];
    for (const [stateName, rawClip] of Object.entries(npcAnimationClips)) {
      if (!rawClip) continue;
      const sanitized = sanitizeAnimationClipForSkeleton(rawClip, clonedRoot, {
        stripHorizontalRootMotion: true,
      });
      if (sanitized?.clip) {
        sanitized.clip.name = stateName;
        orderedClips.push(sanitized.clip);
      }
    }
    if (orderedClips.length === 0) return null;
    const atlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, skinnedMesh, orderedClips, {
      animationRoot: clonedRoot,
      sampleFrameRate: 24,
      precision: 'auto',
      renderer,
    });
    const texture = createBoneDataTexture(THREE, atlas, {
      renderer,
      precision: atlas.precision || 'auto',
    });
    const sharedGeo = skinnedMesh.geometry;
    sharedGeo.userData = { ...(sharedGeo.userData || {}), isSharedCachedAsset: true };
    if (geometryCache) geometryCache.set(poolKey, sharedGeo);
    return { texture, atlas, precision: atlas.precision || 'half_float' };
  };

  let entry = null;
  if (sharedBonePool && typeof sharedBonePool.acquire === 'function') {
    entry = sharedBonePool.acquire(poolKey, buildEntry);
  } else {
    entry = buildEntry();
  }
  if (!entry?.atlas || !entry?.texture) return null;

  const sharedGeo = (geometryCache && geometryCache.get(poolKey)) || skinnedMesh.geometry;
  const clipNames = entry.atlas.clips.map((c) => c.name);
  const resolvedIdle = clipNames.includes(defaultIdleState) ? defaultIdleState : clipNames[0];
  const initialLayers = clipNames.slice(0, 4).map((name) => ({
    layerId: name,
    clipName: name,
    weight: name === resolvedIdle ? 1 : 0,
  }));
  if (!initialLayers.some((l) => l.clipName === resolvedIdle)) {
    initialLayers[0] = { layerId: resolvedIdle, clipName: resolvedIdle, weight: 1 };
  }

  const actor = createMultiClipBoneTextureActor(
    THREE,
    sharedGeo,
    targetMaterial,
    entry.atlas,
    initialLayers,
    {
      boneDataTexture: entry.texture,
      maxActiveClips: Math.max(2, Math.min(4, initialLayers.length)),
      enableHitFlash: false,
      castShadow: false,
      receiveShadow: true,
    }
  );
  actor.mesh.frustumCulled = false;
  actor.mesh.material.side = THREE.DoubleSide;
  actor.mesh.material.depthWrite = true;
  actor.mesh.material.depthTest = true;
  actor.mesh.material.transparent = false;

  const wrapper = new THREE.Group();
  wrapper.name = `NpcGpuVat_${characterKey}`;
  wrapper.add(actor.mesh);

  let activeState = resolvedIdle;
  const layerNames = new Set(initialLayers.map((l) => l.layerId));

  const animator = {
    isGpuVat: true,
    boneCount: entry.atlas.boneCount,
    update(deltaSeconds = 0.016, stateInput = {}) {
      const speed = Number(stateInput?.moveSpeed || 0);
      let desired = stateInput?.stateOverride || resolvedIdle;
      if (!stateInput?.stateOverride) {
        if (speed >= 2.2 && layerNames.has('run')) desired = 'run';
        else if (speed >= 0.2 && layerNames.has('walk')) desired = 'walk';
        else desired = resolvedIdle;
      }
      if (!layerNames.has(desired)) desired = resolvedIdle;
      activeState = desired;
      for (const layerId of layerNames) {
        setBlendLayerWeight(actor.blendState, layerId, layerId === activeState ? 1 : 0);
      }
      actor.update(Math.min(0.1, Math.max(0.001, Number(deltaSeconds) || 0.016)));
    },
    getState() {
      return activeState;
    },
    dispose() {
      actor.dispose();
    },
  };

  animator.update(0.016, { moveSpeed: 0 });
  return { root: wrapper, animator, isGpuVat: true, boneCount: entry.atlas.boneCount };
}
