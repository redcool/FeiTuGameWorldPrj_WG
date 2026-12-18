// FeiTuPlaytestDock.ft-editor.dev.js — PC 试玩默认自动展示的 FTEditor 轻量停靠栏，直连 FTEngine v0.4.3.0 原生 RenderDebugInspectorPanel（严格开发态，发包 0 KB 剥离，SPEC-ENG-KISS-001 <= 360L）。
// 职责：
//   1. PC 本地试玩态默认悬浮于右侧空区（<= 226px 宽，保留 >= 85% 主游戏 Canvas 可玩视口，不拦截 WASD/鼠标右键/滚轮）；
//   2. 内部托管 FTEngine v0.4.3.0 原生 editor/RenderDebugInspectorPanel 状态机，实时驱动全部 10 项渲染开关；
//   3. 一键折叠/展开（联动 F1）与一键切换完整 3D FTEditor 工作台（Scene/Prefab/Story 编辑 + 3D Gizmo + Ctrl+S 写盘）。

import { createRenderDebugInspectorPanel } from '@ft/engine/editor/RenderDebugInspectorPanel.js';

const DOCK_TO_ENGINE_DEBUG_KEY = Object.freeze({
  postProcess: 'postProcessEnabled',
  bloom: 'bloomEnabled',
  gtao: 'gtaoEnabled',
  dof: 'dofEnabled',
  fog: 'fogEnabled',
  skyCloudResolution: 'cloudResolution',
  qualityTier: 'qualityTier',
  drsScale: 'drsScale',
  shMode: 'shMode',
  shIntensity: 'shIntensity',
  iblIntensity: 'iblIntensity',
});

export function createFeiTuPlaytestEditorDock({
  sceneRenderer,
  simulation,
  onOpenFullWorkbench = null,
  container = typeof document !== 'undefined' ? document.body : null,
  initialCollapsed = false,
} = {}) {
  if (typeof document === 'undefined' || !container) {
    return {
      isVisible: () => false,
      isCollapsed: () => true,
      setVisible: () => {},
      setCollapsed: () => {},
      toggle: () => false,
      syncFromRenderer: () => {},
      getDiagnostics: () => ({ mounted: false, playableViewportRatio: 1 }),
      dispose: () => {},
    };
  }

  let visible = true;
  let collapsed = Boolean(initialCollapsed);
  let disposed = false;

  // 直连 FTEngine v0.6.4.0 原生 RenderDebugInspectorPanel（含 SH16/SH9 + IBL 滑块，发包 0 KB 剥离）
  const engineRenderDebugController = createRenderDebugInspectorPanel({
    pipeline: sceneRenderer?.ftWorldPipelineBridge?.pipeline || null,
    skyAndProbes: sceneRenderer?.ambientIblController || sceneRenderer?.ftWorldPipelineBridge?.skyAndProbes || null,
    pbrAdapter: sceneRenderer?.ftPbrAndAnim?.pbrAdapter || null,
    scene: sceneRenderer?.scene || null,
    renderer: sceneRenderer?.renderer || null,
    visible: false,
  });

  function applyRenderDebugControl(key, val) {
    const engineKey = DOCK_TO_ENGINE_DEBUG_KEY[key];
    if (engineKey) engineRenderDebugController.setParam(engineKey, val);
    sceneRenderer?.setRenderDebugFlag?.(key, val);
  }

  const root = document.createElement('aside');
  root.id = 'ft-playtest-editor-dock';
  root.setAttribute('aria-label', 'FTEditor 渲染调试与场景停靠栏');
  root.style.cssText =
    'position:fixed;right:14px;top:178px;z-index:35;width:226px;max-height:calc(100vh - 200px);' +
    'overflow-y:auto;pointer-events:auto;background:rgba(15,20,27,0.86);' +
    'border:1px solid rgba(56,189,248,0.48);border-radius:7px;color:#e2e8f0;' +
    'font:11px/1.38 "Microsoft YaHei UI",system-ui,sans-serif;' +
    'box-shadow:0 8px 22px rgba(0,0,0,0.48);backdrop-filter:blur(5px);user-select:none;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;gap:4px;padding:6px 8px;' +
    'background:rgba(22,31,42,0.95);border-bottom:1px solid rgba(56,189,248,0.3);border-radius:6px 6px 0 0;';

  const title = document.createElement('strong');
  title.style.cssText = 'color:#38bdf8;font-size:11px;white-space:nowrap;';
  title.textContent = 'FTEditor v0.5.1.0';

  const headerBtns = document.createElement('div');
  headerBtns.style.cssText = 'display:inline-flex;gap:4px;';

  const mkMiniBtn = (text, accent = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.style.cssText =
      `cursor:pointer;padding:2px 6px;border-radius:4px;font:10px/1.2 inherit;white-space:nowrap;` +
      (accent
        ? 'border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;'
        : 'border:1px solid #475569;background:#1e293b;color:#cbd5e1;');
    return b;
  };

  const fullWbBtn = mkMiniBtn('3D台', true);
  fullWbBtn.title = '打开完整 3D FTEditor 工作台（含 Gizmo 与 JSON 保存）';
  fullWbBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fullWbBtn.blur?.();
    onOpenFullWorkbench?.();
  });

  const collapseBtn = mkMiniBtn(collapsed ? '展开' : '折叠');
  collapseBtn.title = '折叠/展开停靠栏（F1）';
  collapseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    collapseBtn.blur?.();
    setCollapsed(!collapsed);
  });

  headerBtns.appendChild(fullWbBtn);
  headerBtns.appendChild(collapseBtn);
  header.appendChild(title);
  header.appendChild(headerBtns);
  root.appendChild(header);

  const body = document.createElement('div');
  body.style.cssText = 'padding:7px 8px;display:flex;flex-direction:column;gap:6px;';
  root.appendChild(body);

  const sectionTitle = document.createElement('div');
  sectionTitle.style.cssText =
    'font-weight:700;font-size:10px;color:#93c5fd;letter-spacing:0.04em;' +
    'border-bottom:1px solid rgba(71,85,105,0.45);padding-bottom:2px;';
  sectionTitle.textContent = '渲染调试开关（实时生效）';
  body.appendChild(sectionTitle);

  const controls = Object.create(null);

  const toggleGrid = document.createElement('div');
  toggleGrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px 6px;';
  body.appendChild(toggleGrid);

  const toggleDefs = [
    ['postProcess', 'PostProcess'],
    ['bloom', 'Bloom'],
    ['gtao', 'GTAO'],
    ['dof', 'DOF'],
    ['fog', 'Fog'],
    ['boxFog', 'BoxFog'],
    ['cloudShadow', 'CloudShadow'],
  ];

  for (const [key, label] of toggleDefs) {
    const row = document.createElement('label');
    row.style.cssText =
      'display:flex;align-items:center;gap:5px;cursor:pointer;padding:2px 4px;' +
      'background:rgba(30,41,59,0.55);border-radius:4px;border:1px solid rgba(71,85,105,0.35);';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.renderToggle = key;
    cb.style.cssText = 'margin:0;accent-color:#38bdf8;cursor:pointer;';
    cb.addEventListener('change', () => {
      cb.blur?.();
      applyRenderDebugControl(key, cb.checked);
      syncFromRenderer();
    });
    const txt = document.createElement('span');
    txt.textContent = label;
    row.appendChild(cb);
    row.appendChild(txt);
    toggleGrid.appendChild(row);
    controls[key] = cb;
  }

  // Quality Tier 下拉（LOW / MEDIUM / HIGH / ULTRA）
  const tierRow = document.createElement('div');
  tierRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;';
  const tierLabel = document.createElement('span');
  tierLabel.style.color = '#94a3b8';
  tierLabel.textContent = 'Quality Tier';
  const tierSelect = document.createElement('select');
  tierSelect.dataset.renderControl = 'qualityTier';
  tierSelect.style.cssText =
    'background:#0f172a;color:#f1f5f9;border:1px solid #475569;border-radius:4px;padding:2px 5px;font:11px inherit;';
  for (const tier of ['low', 'medium', 'high', 'ultra']) {
    const opt = document.createElement('option');
    opt.value = tier;
    opt.textContent = tier.toUpperCase();
    tierSelect.appendChild(opt);
  }
  tierSelect.addEventListener('change', () => {
    tierSelect.blur?.();
    applyRenderDebugControl('qualityTier', tierSelect.value);
    syncFromRenderer();
  });
  tierRow.appendChild(tierLabel);
  tierRow.appendChild(tierSelect);
  body.appendChild(tierRow);
  controls.qualityTier = tierSelect;

  // SkyCloud 32³ ↔ 64³ 切换
  const cloudRow = document.createElement('div');
  cloudRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;';
  const cloudLabel = document.createElement('span');
  cloudLabel.style.color = '#94a3b8';
  cloudLabel.textContent = 'SkyCloud';
  const cloudBtn = mkMiniBtn('64³ (PC)', true);
  cloudBtn.dataset.renderControl = 'skyCloudResolution';
  cloudBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    cloudBtn.blur?.();
    const cur = sceneRenderer?.getRenderDebugState?.()?.skyCloudResolution || 64;
    applyRenderDebugControl('skyCloudResolution', cur >= 64 ? 32 : 64);
    syncFromRenderer();
  });
  cloudRow.appendChild(cloudLabel);
  cloudRow.appendChild(cloudBtn);
  body.appendChild(cloudRow);
  controls.skyCloudResolution = cloudBtn;

  // DRS Scale 滑杆 (0.75 ~ 1.00)
  const drsWrap = document.createElement('div');
  drsWrap.style.cssText = 'display:flex;flex-direction:column;gap:2px;';
  const drsHeader = document.createElement('div');
  drsHeader.style.cssText = 'display:flex;justify-content:space-between;color:#94a3b8;';
  const drsTitle = document.createElement('span');
  drsTitle.textContent = 'DRS Scale';
  const drsValEl = document.createElement('span');
  drsValEl.style.color = '#38bdf8';
  drsValEl.textContent = '1.00x';
  drsHeader.appendChild(drsTitle);
  drsHeader.appendChild(drsValEl);
  const drsRange = document.createElement('input');
  drsRange.type = 'range';
  drsRange.min = '0.75';
  drsRange.max = '1.00';
  drsRange.step = '0.05';
  drsRange.value = '1.00';
  drsRange.dataset.renderControl = 'drsScale';
  drsRange.style.cssText = 'width:100%;accent-color:#38bdf8;margin:0;cursor:pointer;';
  drsRange.addEventListener('input', () => {
    const val = Number(drsRange.value) || 1.0;
    drsValEl.textContent = `${val.toFixed(2)}x`;
    applyRenderDebugControl('drsScale', val);
  });
  drsRange.addEventListener('change', () => drsRange.blur?.());
  drsWrap.appendChild(drsHeader);
  drsWrap.appendChild(drsRange);
  body.appendChild(drsWrap);
  controls.drsScale = drsRange;
  controls.drsScaleLabel = drsValEl;

  // 快捷试玩操作行（含机甲试驾与一键回村）
  const quickRow = document.createElement('div');
  quickRow.style.cssText =
    'display:flex;gap:4px;padding-top:4px;border-top:1px solid rgba(71,85,105,0.45);';
  const mechBtn = mkMiniBtn('试驾机甲 [M]', false);
  mechBtn.style.flex = '1';
  mechBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    mechBtn.blur?.();
    if (simulation) {
      if (!simulation.isMechPilotAllowed?.()) {
        simulation.enterMechTestingArena?.();
      } else {
        simulation.toggleMechPilotMode?.();
      }
    }
  });
  const resetCamBtn = mkMiniBtn('重置视角', false);
  resetCamBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetCamBtn.blur?.();
    if (sceneRenderer) {
      sceneRenderer.cameraOrbitPitchRadians = 0.28;
      sceneRenderer.soulsCameraRig?.setDesiredDistance?.(5.0);
    }
  });
  quickRow.appendChild(mechBtn);
  quickRow.appendChild(resetCamBtn);
  body.appendChild(quickRow);

  // 阻止停靠栏上鼠标事件误穿透到 Canvas 触发攻击
  root.addEventListener('pointerdown', (e) => e.stopPropagation());
  root.addEventListener('wheel', (e) => e.stopPropagation());

  function syncFromRenderer() {
    const state = sceneRenderer?.getRenderDebugState?.();
    if (!state) return;
    for (const [key] of toggleDefs) {
      if (controls[key]) controls[key].checked = Boolean(state[key]);
    }
    if (controls.qualityTier && state.qualityTier) {
      controls.qualityTier.value = String(state.qualityTier).toLowerCase();
    }
    if (controls.skyCloudResolution) {
      const res = Number(state.skyCloudResolution) || 64;
      controls.skyCloudResolution.textContent = res >= 64 ? '64³ (PC)' : '32³ (移动)';
    }
    if (controls.drsScale && Number.isFinite(Number(state.drsScale))) {
      const drs = Number(state.drsScale);
      controls.drsScale.value = drs.toFixed(2);
      controls.drsScaleLabel.textContent = `${drs.toFixed(2)}x`;
    }
  }

  function applyVisibility() {
    root.style.display = visible ? 'block' : 'none';
    body.style.display = collapsed ? 'none' : 'flex';
    collapseBtn.textContent = collapsed ? '展开' : '折叠';
  }

  function setVisible(next) {
    visible = Boolean(next);
    applyVisibility();
    return visible;
  }

  function setCollapsed(next) {
    collapsed = Boolean(next);
    applyVisibility();
    return collapsed;
  }

  function toggle() {
    if (!visible) return setVisible(true);
    return setCollapsed(!collapsed);
  }

  function getDiagnostics() {
    const w = typeof window !== 'undefined' ? Math.max(1, window.innerWidth) : 1280;
    const h = typeof window !== 'undefined' ? Math.max(1, window.innerHeight) : 800;
    const rect = visible ? root.getBoundingClientRect() : { width: 0, height: 0 };
    const coveredArea = Math.max(0, rect.width) * Math.max(0, rect.height);
    const playableViewportRatio = Number(Math.max(0, 1 - coveredArea / (w * h)).toFixed(4));
    return {
      mounted: !disposed,
      mode: 'playtest-dock',
      visible,
      collapsed,
      dockWidth: Math.round(rect.width),
      dockHeight: Math.round(rect.height),
      playableViewportRatio,
      renderDebugControlCount: toggleDefs.length + 3,
      engineRenderDebugNative: true,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    engineRenderDebugController?.dispose?.();
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  container.appendChild(root);
  applyVisibility();
  syncFromRenderer();

  return {
    root,
    isVisible: () => visible,
    isCollapsed: () => collapsed,
    setVisible,
    setCollapsed,
    toggle,
    syncFromRenderer,
    getDiagnostics,
    dispose,
  };
}
