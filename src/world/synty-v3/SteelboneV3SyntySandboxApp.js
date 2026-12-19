// SteelboneV3SyntySandboxApp.js — 决策 #95 战线3B（钢骨村 v3.3 Synty 54件商业换装 + 残阳氛围光影 + [V] 白盒对比入口，<= 175L）。
// 100% 复用 v3.2 碰撞/攀爬栈道/[E]16拾取/[G]4类语义层与地下 U1~U5，零破坏既有 v0.5.2.0 与 v3.2 白盒沙盒！

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mountSteelboneV3GreyboxSandbox } from '../greybox-v3/SteelboneV3GreyboxSandboxApp.js';
import { createSyntyV3AtmosphereController } from './SyntyV3AtmosphereController.js';
import { mountSyntyV3CommercialDresser } from './SyntyV3AssetDresser.js';

export async function mountSteelboneV3SyntySandbox({ canvasElement, rootElement } = {}) {
  let internalCtx = null;
  const api = await mountSteelboneV3GreyboxSandbox({
    canvasElement,
    rootElement,
    onInternalReady(ctx) {
      internalCtx = ctx;
    },
  });
  if (!internalCtx) return api;

  const { renderer, scene, sunLight, hemiLight, world, state, hud } = internalCtx;

  const atmosphere = createSyntyV3AtmosphereController({
    THREE, renderer, scene, sunLight, hemiLight, worldRoot: world.rootGroup,
  });

  // 挂载商业 Synty 54 件模块吸附器（--no-commercial 自动零报错回退白盒！）
  const dresser = await mountSyntyV3CommercialDresser({
    THREE, GLTFLoader, rootGroup: world.rootGroup,
  });

  let visualMode = dresser.commercialLoaded ? 'synty' : 'greybox';

  // 创建右上角极简模式对比徽章（[V] 实时热切 Synty / 白盒，cleanCapture 时自动隐藏）
  const modeBadge = document.createElement('div');
  modeBadge.id = 'synty-v33-mode-badge';
  modeBadge.style.cssText = 'position:fixed;top:12px;right:12px;background:rgba(15,20,27,0.88);border:1px solid #f59e0b;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;color:#fde68a;pointer-events:none;z-index:31;';
  hud.wrap.appendChild(modeBadge);

  const syncModeBadge = () => {
    const label = visualMode === 'synty'
      ? `v3.3 Synty 商业实景 (${dresser.loadedGlbs} GLB · ${dresser.abvInstances + dresser.undInstances} 实例) · [V] 切白盒对比`
      : dresser.commercialLoaded
        ? `v3.2 功能白盒模式 (1m 棋盘格) · [V] 切回 Synty 商业实景`
        : `v3.2 白盒回退模式 (--no-commercial 零报错安全降级)`;
    modeBadge.textContent = label;
    modeBadge.style.borderColor = visualMode === 'synty' ? '#f59e0b' : '#38bdf8';
    modeBadge.style.color = visualMode === 'synty' ? '#fde68a' : '#bae6fd';
  };

  const applySyntyOrGreyboxVisual = () => {
    const isSynty = visualMode === 'synty' && dresser.commercialLoaded;
    atmosphere.applyVisualState(isSynty ? 'synty' : 'greybox', state.layer, state.xray);
    dresser.setVisible(isSynty, state.layer, state.xray);
    if (isSynty) {
      atmosphere.positionDuskSun(state.player.x, state.player.y, 104 - state.player.z, state.cameraMode === 'preset');
    }
    syncModeBadge();
  };

  // 挂钩原沙盒的层位切换与太阳位置更新，确保地下/地上切换与机位预设始终保持残阳/冷湿雾效一致！
  internalCtx.setPostLayerHook(() => {
    applySyntyOrGreyboxVisual();
  });
  internalCtx.setPostSunHook((tx, ty, twz, isPreset) => {
    if (visualMode === 'synty' && dresser.commercialLoaded) {
      atmosphere.positionDuskSun(tx, ty, twz, isPreset);
    }
  });

  const setVisualMode = (nextMode) => {
    if (nextMode === 'synty' && !dresser.commercialLoaded) {
      visualMode = 'greybox';
    } else {
      visualMode = nextMode === 'synty' ? 'synty' : 'greybox';
    }
    applySyntyOrGreyboxVisual();
    api.stepAndRender(1 / 60);
    return visualMode;
  };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyV') setVisualMode(visualMode === 'synty' ? 'greybox' : 'synty');
  });

  applySyntyOrGreyboxVisual();
  api.stepAndRender(1 / 60);

  const syntyApi = {
    version: '0.5.2.0',
    sceneId: 'steelbone_v3_synty',
    getVisualMode: () => visualMode,
    setVisualMode,
    toggleVisualMode: () => setVisualMode(visualMode === 'synty' ? 'greybox' : 'synty'),
    getSyntyStatus: () => ({
      visualMode,
      commercialLoaded: dresser.commercialLoaded,
      fallbackReason: dresser.fallbackReason,
      boundariesAssetCount: dresser.boundariesAssetCount || 0,
      loadedGlbs: dresser.loadedGlbs,
      failedIds: dresser.failedIds || [],
      abvDrawCalls: dresser.abvDrawCalls || 0,
      abvInstances: dresser.abvInstances || 0,
      undDrawCalls: dresser.undDrawCalls || 0,
      undInstances: dresser.undInstances || 0,
      shMode: atmosphere.getShMode(),
      hasPmremIbl: atmosphere.hasPmremIbl(),
      validation: dresser.validation || null,
    }),
    getMetrics: () => ({
      ...api.getMetrics(),
      visualMode,
      commercialLoaded: dresser.commercialLoaded,
      vramEstMb: Number((renderer.info.memory.textures * 1.45 + renderer.info.memory.geometries * 0.28).toFixed(2)),
    }),
  };

  window.__SYNTY_V3__ = syntyApi;
  api.setVisualMode = setVisualMode;
  api.getSyntyStatus = syntyApi.getSyntyStatus;
  return api;
}
