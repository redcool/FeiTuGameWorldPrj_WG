// NpcGpuVatFactory.js — 钢骨村 50 骨村民与 28 骨变异鼠 GPU AnimTexture 共享池工厂（<= 165L）。
// 支持单网格 Synty 角色与多材质原语 1024 面 v3 自研角色（保留原生 1024px 面部与服饰 PBR 贴图，零 CPU 蒙皮）。

import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
  setBlendLayerWeight,
} from '@ft/common/anim-texture/index.js';
import { sanitizeAnimationClipForSkeleton } from '@ft/engine/animation/character-camera-rig/HumanoidAnimationClipPlayer.js';
import { createMultiClipBoneTextureActor } from './ThreeMultiClipBlendAdapter.js';

/**
 * 为指定骨骼原型按需烘焙或复用共享 GPU BoneTexture 图集，并返回零 CPU 蒙皮的 GPU VAT 动画实例。
 * 当 preserveNativeMaterials=true 时保留每个子 SkinnedMesh 原生嵌入 PBR 贴图（如 1024 面 v3 NPC 面部与自研变异鼠）。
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
  preserveNativeMaterials = false,
  sanitizeClips = true,
  rotationOnlyClips = false,
  castShadow = false,
  enableHitFlash = false,
  poolPrefix = 'steelbone_npc_vat_',
}) {
  if (!THREE || !clonedRoot || !npcAnimationClips) return null;
  if (!preserveNativeMaterials && !targetMaterial) return null;

  const skinnedMeshes = [];
  clonedRoot.traverse((child) => {
    if (child.isSkinnedMesh && child.skeleton?.bones?.length && child.geometry) {
      skinnedMeshes.push(child);
    }
  });
  if (skinnedMeshes.length === 0) return null;

  const primarySkinned = skinnedMeshes[0];
  const poolKey = `${poolPrefix}${characterKey}`;
  const buildEntry = () => {
    clonedRoot.updateMatrixWorld(true);
    const orderedClips = [];
    for (const [stateName, rawClip] of Object.entries(npcAnimationClips)) {
      if (!rawClip) continue;
      if (rotationOnlyClips) {
        // 遵循 manifest.json scaleIndependentRotationOnly=true：仅保留 .quaternion 旋转轨，严禁覆盖巨鼠 Boss 自身骨骼位姿与缩放
        const rotTracks = (rawClip.tracks || []).filter((t) => String(t.name || '').endsWith('.quaternion'));
        if (rotTracks.length > 0) {
          const clonedClip = new THREE.AnimationClip(stateName, rawClip.duration, rotTracks.map((t) => t.clone()));
          orderedClips.push(clonedClip);
        }
      } else if (sanitizeClips) {
        const sanitized = sanitizeAnimationClipForSkeleton(rawClip, clonedRoot, {
          stripHorizontalRootMotion: true,
        });
        if (sanitized?.clip) {
          sanitized.clip.name = stateName;
          orderedClips.push(sanitized.clip);
        }
      } else {
        const clonedClip = rawClip.clone();
        clonedClip.name = stateName;
        orderedClips.push(clonedClip);
      }
    }
    if (orderedClips.length === 0) return null;
    const atlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, primarySkinned, orderedClips, {
      animationRoot: clonedRoot,
      sampleFrameRate: 24,
      precision: 'auto',
      renderer,
    });
    const texture = createBoneDataTexture(THREE, atlas, {
      renderer,
      precision: atlas.precision || 'auto',
    });
    const cachedGeos = skinnedMeshes.map((sm) => {
      sm.geometry.userData = { ...(sm.geometry.userData || {}), isSharedCachedAsset: true };
      return sm.geometry;
    });
    if (geometryCache) geometryCache.set(poolKey, cachedGeos);
    return { texture, atlas, precision: atlas.precision || 'half_float' };
  };

  let entry = null;
  if (sharedBonePool && typeof sharedBonePool.acquire === 'function') {
    entry = sharedBonePool.acquire(poolKey, buildEntry);
  } else {
    entry = buildEntry();
  }
  if (!entry?.atlas || !entry?.texture) return null;

  const cachedGeos = (geometryCache && geometryCache.get(poolKey)) || skinnedMeshes.map((sm) => sm.geometry);
  const clipNames = entry.atlas.clips.map((c) => c.name);
  const resolvedIdle = clipNames.includes(defaultIdleState) ? defaultIdleState : clipNames[0];
  const maxSlots = Math.max(2, Math.min(5, clipNames.length));
  const initialLayers = clipNames.slice(0, maxSlots).map((name) => ({
    layerId: name,
    clipName: name,
    weight: name === resolvedIdle ? 1 : 0,
  }));
  if (!initialLayers.some((l) => l.clipName === resolvedIdle)) {
    initialLayers[0] = { layerId: resolvedIdle, clipName: resolvedIdle, weight: 1 };
  }

  const wrapper = new THREE.Group();
  wrapper.name = `GpuVat_${characterKey}`;
  const actors = [];

  for (let i = 0; i < skinnedMeshes.length; i += 1) {
    const sm = skinnedMeshes[i];
    const geo = Array.isArray(cachedGeos) ? cachedGeos[i] || sm.geometry : cachedGeos;
    const baseMat = preserveNativeMaterials && sm.material
      ? (Array.isArray(sm.material) ? sm.material[0] : sm.material)
      : targetMaterial;
    if (!baseMat) continue;
    const actor = createMultiClipBoneTextureActor(
      THREE,
      geo,
      baseMat,
      entry.atlas,
      initialLayers.map((l) => ({ ...l })),
      {
        boneDataTexture: entry.texture,
        maxActiveClips: maxSlots,
        enableHitFlash,
        castShadow,
        receiveShadow: true,
      }
    );
    actor.mesh.frustumCulled = false;
    actor.mesh.material.side = THREE.DoubleSide;
    actor.mesh.material.depthWrite = true;
    actor.mesh.material.depthTest = true;
    actor.mesh.material.transparent = false;
    wrapper.add(actor.mesh);
    actors.push(actor);
  }
  if (actors.length === 0) return null;

  let activeState = resolvedIdle;
  const layerNames = new Set(initialLayers.map((l) => l.layerId));

  const animator = {
    isGpuVat: true,
    boneCount: entry.atlas.boneCount,
    atlas: entry.atlas,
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
      const clampedDt = Math.min(0.1, Math.max(0.001, Number(deltaSeconds) || 0.016));
      for (const actor of actors) {
        for (const layerId of layerNames) {
          setBlendLayerWeight(actor.blendState, layerId, layerId === activeState ? 1 : 0);
        }
        actor.update(clampedDt);
      }
    },
    setHitFlash(v) {
      for (const actor of actors) {
        actor.setHitFlash?.(v);
      }
    },
    getState() {
      return activeState;
    },
    dispose() {
      for (const actor of actors) actor.dispose();
    },
  };

  animator.update(0.016, { moveSpeed: 0 });
  return { root: wrapper, animator, isGpuVat: true, boneCount: entry.atlas.boneCount, atlas: entry.atlas };
}
