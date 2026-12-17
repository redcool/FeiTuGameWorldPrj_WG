// NpcGpuVatFactory.js — 钢骨村 50 骨村民与 28 骨变异鼠 GPU AnimTexture 共享池工厂（v0.4.1.0 · <= 210L）。
// 支持单网格 Synty 与多子网格 1024 面自研角色，接入 MultiMeshBoneTextureValidator 逐子网格按骨名重映射与 bindMatrix 对齐（0 错位）。

import {
  bakeBoneTextureFromThreeSkinnedMesh,
  createBoneDataTexture,
  setBlendLayerWeight,
} from '@ft/common/anim-texture/index.js';
import { sanitizeAnimationClipForSkeleton } from '@ft/engine/animation/character-camera-rig/HumanoidAnimationClipPlayer.js';
import { alignSubMeshGeometryToBoneAtlas } from '@ft/engine/animation/MultiMeshBoneTextureValidator.js';
import { createMultiClipBoneTextureActor } from './ThreeMultiClipBlendAdapter.js';

function collectOrderedClips(THREE, npcAnimationClips, clonedRoot, { rotationOnlyClips, sanitizeClips }) {
  const orderedClips = [];
  for (const [stateName, rawClip] of Object.entries(npcAnimationClips)) {
    if (!rawClip) continue;
    if (rotationOnlyClips) {
      // 遵循 scaleIndependentRotationOnly=true：仅保留 .quaternion 旋转轨，严禁覆盖巨鼠 Boss 自身骨骼位姿与缩放
      const rotTracks = (rawClip.tracks || []).filter((t) => String(t.name || '').endsWith('.quaternion'));
      if (rotTracks.length > 0) orderedClips.push(new THREE.AnimationClip(stateName, rawClip.duration, rotTracks.map((t) => t.clone())));
    } else if (sanitizeClips) {
      const sanitized = sanitizeAnimationClipForSkeleton(rawClip, clonedRoot, { stripHorizontalRootMotion: true });
      if (sanitized?.clip) { sanitized.clip.name = stateName; orderedClips.push(sanitized.clip); }
    } else {
      const clonedClip = rawClip.clone(); clonedClip.name = stateName; orderedClips.push(clonedClip);
    }
  }
  return orderedClips;
}

/**
 * 为指定骨骼原型按需烘焙或复用共享 GPU BoneTexture 图集，并返回多子网格骨骼/局部矩阵对齐的零 CPU 蒙皮 GPU VAT 实例。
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
    if (child.isSkinnedMesh && child.skeleton?.bones?.length && child.geometry) skinnedMeshes.push(child);
  });
  if (skinnedMeshes.length === 0) return null;

  const primarySkinned = skinnedMeshes[0];
  const poolKey = `${poolPrefix}${characterKey}`;
  const buildEntry = () => {
    clonedRoot.updateMatrixWorld(true);
    const orderedClips = collectOrderedClips(THREE, npcAnimationClips, clonedRoot, { rotationOnlyClips, sanitizeClips });
    if (orderedClips.length === 0) return null;
    const atlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, primarySkinned, orderedClips, {
      animationRoot: clonedRoot, sampleFrameRate: 24, precision: 'auto', renderer,
    });
    const texture = createBoneDataTexture(THREE, atlas, { renderer, precision: atlas.precision || 'auto' });

    // v0.4.1.0（根治 #3）：逐子网格按骨名重映射 skinIndex 并烘焙 bindMatrix 差异；含独立 boneInverses 时自动烘焙专用根空间 VAT 图集
    const subMeshBindings = skinnedMeshes.map((sm) => {
      const aligned = alignSubMeshGeometryToBoneAtlas(sm, atlas, { primarySkinnedMesh: primarySkinned, cloneGeometry: true });
      aligned.geometry.userData = { ...(aligned.geometry.userData || {}), isSharedCachedAsset: true };
      if (aligned.report.requiresDedicatedAtlas) {
        const subAtlas = bakeBoneTextureFromThreeSkinnedMesh(THREE, sm, orderedClips, {
          animationRoot: clonedRoot, sampleFrameRate: 24, precision: 'auto', renderer,
        });
        const subTexture = createBoneDataTexture(THREE, subAtlas, { renderer, precision: subAtlas.precision || 'auto' });
        return { geometry: sm.geometry, atlas: subAtlas, texture: subTexture, report: { ...aligned.report, dedicatedAtlasBaked: true } };
      }
      return { geometry: aligned.geometry, atlas, texture, report: { ...aligned.report, dedicatedAtlasBaked: false } };
    });
    if (geometryCache) geometryCache.set(poolKey, subMeshBindings.map((b) => b.geometry));
    return { texture, atlas, precision: atlas.precision || 'half_float', subMeshBindings };
  };

  const entry = sharedBonePool && typeof sharedBonePool.acquire === 'function'
    ? sharedBonePool.acquire(poolKey, buildEntry)
    : buildEntry();
  if (!entry?.atlas || !entry?.texture) return null;

  const cachedGeos = (geometryCache && geometryCache.get(poolKey)) || skinnedMeshes.map((sm) => sm.geometry);
  const clipNames = entry.atlas.clips.map((c) => c.name);
  const resolvedIdle = clipNames.includes(defaultIdleState) ? defaultIdleState : clipNames[0];
  const maxSlots = Math.max(2, Math.min(5, clipNames.length));
  const initialLayers = clipNames.slice(0, maxSlots).map((name) => ({ layerId: name, clipName: name, weight: name === resolvedIdle ? 1 : 0 }));
  if (!initialLayers.some((l) => l.clipName === resolvedIdle)) initialLayers[0] = { layerId: resolvedIdle, clipName: resolvedIdle, weight: 1 };

  const wrapper = new THREE.Group();
  wrapper.name = `GpuVat_${characterKey}`;
  const actors = [];
  const alignmentReports = [];

  for (let i = 0; i < skinnedMeshes.length; i += 1) {
    const sm = skinnedMeshes[i];
    const binding = Array.isArray(entry.subMeshBindings) ? entry.subMeshBindings[i] : null;
    let geo = binding?.geometry || (Array.isArray(cachedGeos) ? cachedGeos[i] || sm.geometry : cachedGeos);
    const subAtlas = binding?.atlas || entry.atlas;
    const subTexture = binding?.texture || entry.texture;
    if (binding?.report) {
      alignmentReports.push(binding.report);
    } else if (sm && entry.atlas) {
      const aligned = alignSubMeshGeometryToBoneAtlas(sm, entry.atlas, { primarySkinnedMesh: primarySkinned, cloneGeometry: true });
      geo = aligned.geometry;
      alignmentReports.push({ ...aligned.report, dedicatedAtlasBaked: false });
    }
    const baseMat = preserveNativeMaterials && sm.material ? (Array.isArray(sm.material) ? sm.material[0] : sm.material) : targetMaterial;
    if (!baseMat) continue;
    const actor = createMultiClipBoneTextureActor(THREE, geo, baseMat, subAtlas, initialLayers.map((l) => ({ ...l })), {
      boneDataTexture: subTexture, maxActiveClips: maxSlots, enableHitFlash, castShadow, receiveShadow: true,
    });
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
        for (const layerId of layerNames) setBlendLayerWeight(actor.blendState, layerId, layerId === activeState ? 1 : 0);
        actor.update(clampedDt);
      }
    },
    setHitFlash(v) { for (const actor of actors) actor.setHitFlash?.(v); },
    getState() { return activeState; },
    dispose() { for (const actor of actors) actor.dispose(); },
  };

  animator.update(0.016, { moveSpeed: 0 });
  return { root: wrapper, animator, isGpuVat: true, boneCount: entry.atlas.boneCount, atlas: entry.atlas, alignmentReports };
}
