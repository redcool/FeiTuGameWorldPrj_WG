// FeiTuEditorHost.ft-editor.dev.js — 严格开发态按需挂载的 FTEditor v2.0 宿主桥接器（发包构建自动剥离，0 KB 残留）。
// 职责：
//   1. 仅当 URL 携带 ?ftEditor=1 / ?editor=1 或在 localhost 按下 F1 时动态加载 vendor/FTEngine/ft-editor/*；
//   2. 升级接入 FTEditor v2.0（Human/Agent >=80% 双布局预设切换、UE 零 Transform 虚拟目录大纲、
//      3D 实心圆锥箭头直拖 Gizmo、EnvironmentProbeVolume/BoxSceneFog 体积盒 Gizmo 与 9 类 JSON 写回）；
//   3. 将钢骨村场景对象（含东大门 VILLAGE_EAST_GATE、9 段 PERIM_*、6 组环境探针盒与东北尘雾盒）、
//      武器 Prefab 与东村口剧情双向同步至游戏运行期。

import { mountFtEditorIfDev } from '../../vendor/FTEngine/ft-editor/mountFtEditorIfDev.js';
import {
  EDITOR_LAYOUT_PRESETS,
  computeLayoutMetrics,
  createEditorLayoutManager,
  parseLayoutPresetFromUrl,
} from '../../vendor/FTEngine/ft-editor/EditorLayoutManager.js';
import { createFolderOutlinerState } from '../../vendor/FTEngine/ft-editor/FolderOutlinerState.js';
import {
  DEFAULT_STEELBONE_SCENE_CONFIG,
  DEFAULT_WEAPONS_PREFAB_CONFIG,
  DEFAULT_ZHANGYUAN_ARRIVAL_STORY,
} from '../data/WorldConfigLoader.js';
import {
  DEFAULT_EAST_RUIN_FOG_VOLUME,
  STEELBONE_PROBE_VOLUME_SPECS,
} from '../render/FtWorldPipelineBridge.js';

function buildEditorPrefabsFromWeaponsConfig(weaponsConfig) {
  const machete = weaponsConfig?.weapons?.weapon_scrap_machete || DEFAULT_WEAPONS_PREFAB_CONFIG.weapons.weapon_scrap_machete;
  const wrench = weaponsConfig?.weapons?.weapon_pipe_wrench || DEFAULT_WEAPONS_PREFAB_CONFIG.weapons.weapon_pipe_wrench;
  return [
    {
      id: 'weapon_scrap_machete',
      name: machete.name || '半熔废土砍刀（右手主武器）',
      category: 'prop',
      isPassThrough: true,
      visual: {
        glbUrl: machete.glbUrl || './assets/models/synty/weapon_machete.glb',
        proceduralFallback: { shape: 'scrap_machete', lengthMeters: 0.88 },
        offset: [...(machete.offset || [0.032, 0.075, -0.015])],
        rotationDeg: [...(machete.rotationDegrees || [180, 0, 0])],
        scale: [...(machete.scale || [1, 1, 1])],
        doubleSided: false,
        roughness: 0.52,
        metalness: 0.82,
        baseColorHex: '#8d99a8',
      },
      colliders: [{ type: 'box', offset: [0, 0, 0.38], size: [0.09, 0.22, 1.0] }],
      sockets: {
        Socket_Hand_R: {
          position: [...(machete.offset || [0.032, 0.075, -0.015])],
          rotationDeg: [...(machete.rotationDegrees || [180, 0, 0])],
        },
      },
    },
    {
      id: 'weapon_pipe_wrench',
      name: wrench.name || '重型红漆管钳（左手副武器）',
      category: 'prop',
      isPassThrough: true,
      visual: {
        glbUrl: wrench.glbUrl || './assets/models/synty/weapon_wrench.glb',
        proceduralFallback: { shape: 'pipe_wrench', lengthMeters: 0.65 },
        offset: [...(wrench.offset || [-0.032, 0.075, -0.015])],
        rotationDeg: [...(wrench.rotationDegrees || [0, 180, 0])],
        scale: [...(wrench.scale || [1, 1, 1])],
        doubleSided: false,
        roughness: 0.6,
        metalness: 0.75,
        baseColorHex: '#b94435',
      },
      colliders: [{ type: 'box', offset: [0, 0.03, 0.22], size: [0.08, 0.14, 0.88] }],
      sockets: {
        Socket_Hand_L: {
          position: [...(wrench.offset || [-0.032, 0.075, -0.015])],
          rotationDeg: [...(wrench.rotationDegrees || [0, 180, 0])],
        },
      },
    },
  ];
}

function buildProbeAndFogVolumeEditorObjects() {
  const volumeObjects = [];
  for (const probe of STEELBONE_PROBE_VOLUME_SPECS) {
    const sx = Math.max(0.5, probe.boxMax[0] - probe.boxMin[0]);
    const sy = Math.max(0.5, probe.boxMax[1] - probe.boxMin[1]);
    const sz = Math.max(0.5, probe.boxMax[2] - probe.boxMin[2]);
    const cx = (probe.boxMin[0] + probe.boxMax[0]) * 0.5;
    const cy = probe.boxMin[1];
    const cz = (probe.boxMin[2] + probe.boxMax[2]) * 0.5;
    volumeObjects.push({
      id: probe.id,
      name: `${probe.name} (IBL+SH)`,
      category: 'volume_probe',
      visible: true,
      locked: false,
      pivotBottom: true,
      // 探针核以 0.9m 紧凑标记盒显示，真实影响域以绿色半透明 Collider 线框表达，避免巨型实心盒遮挡建筑视图
      size: [0.9, 0.9, 0.9],
      transform: {
        position: [cx, cy, cz],
        rotationDeg: [0, 0, 0],
        scale: [1, 1, 1],
      },
      material: { baseColorHex: probe.isInterior ? '#38bdf8' : '#22c55e', roughness: 0.4, metalness: 0.1, doubleSided: true },
      colliders: [{ type: 'box', offset: [0, sy * 0.5, 0], size: [sx, sy, sz] }],
    });
  }

  const fog = DEFAULT_EAST_RUIN_FOG_VOLUME;
  volumeObjects.push({
    id: fog.id,
    name: `${fog.name} (DualTiling)`,
    category: 'volume_fog',
    visible: true,
    locked: false,
    pivotBottom: true,
    size: [1.4, 1.4, 1.4],
    transform: {
      position: [fog.center[0], fog.center[1] - fog.size[1] * 0.5, fog.center[2]],
      rotationDeg: [0, 0, 0],
      scale: [1, 1, 1],
    },
    material: { baseColorHex: '#f59e0b', roughness: 0.5, metalness: 0.0, doubleSided: true },
    colliders: [{ type: 'box', offset: [0, fog.size[1] * 0.5, 0], size: [...fog.size] }],
  });

  return volumeObjects;
}

function buildUeVirtualFolderOutliner(sceneObjects) {
  const outliner = createFolderOutlinerState();
  outliner.createFolder({ id: 'folder_perimeter', name: 'Perimeter', visible: true, expanded: true });
  for (const obj of sceneObjects) {
    let folderId = 'folder_props';
    if (obj.id === 'VILLAGE_EAST_GATE' || obj.category === 'building') {
      folderId = 'folder_buildings';
    } else if (typeof obj.id === 'string' && obj.id.startsWith('PERIM_')) {
      folderId = 'folder_perimeter';
    } else if (obj.category === 'volume_probe' || obj.category === 'volume_fog') {
      folderId = 'folder_volumes';
    }
    outliner.registerEntity({
      id: obj.id,
      name: obj.name || obj.id,
      type: obj.category || 'prop',
      folderId,
      transform: {
        position: obj.transform?.position || [0, 0, 0],
        rotation: obj.transform?.rotationDeg || [0, 0, 0],
        scale: obj.transform?.scale || [1, 1, 1],
      },
    });
  }
  return outliner;
}

/**
 * 启动并挂载开发态 FTEditor v2.0（含 Human/Agent 双布局、UE 虚拟目录大纲、3D 圆锥箭头直拖 Gizmo 与 Probe/Fog 盒）。
 */
export async function bootstrapFeiTuEditorDevHost({
  simulation,
  sceneRenderer,
  configs,
  autoOpen = true,
} = {}) {
  const sceneCfg = structuredClone(configs?.sceneConfig || DEFAULT_STEELBONE_SCENE_CONFIG);
  const weaponsCfg = structuredClone(configs?.weaponsConfig || DEFAULT_WEAPONS_PREFAB_CONFIG);
  const storiesList = Array.isArray(configs?.stories) && configs.stories.length > 0
    ? structuredClone(configs.stories)
    : [structuredClone(DEFAULT_ZHANGYUAN_ARRIVAL_STORY)];

  const baseSceneObjects =
    Array.isArray(sceneCfg.objects) && sceneCfg.objects.length > 0
      ? structuredClone(sceneCfg.objects)
      : [
          {
            id: 'VILLAGE_EAST_GATE',
            name: '东村口钢筋隔离大门',
            category: 'building',
            visible: true,
            locked: false,
            pivotBottom: true,
            size: [1.28, 4.4, 9.0],
            transform: {
              position: [...(sceneCfg.eastExitGate?.position || [92.5, 0, 26.0])],
              rotationDeg: [...(sceneCfg.eastExitGate?.rotationDegrees || [0, 0, 0])],
              scale: [...(sceneCfg.eastExitGate?.scale || [1.0, 0.88, 1.8])],
            },
            material: { baseColorHex: '#6b5442', roughness: 0.72, metalness: 0.45, doubleSided: false },
            colliders: [{ type: 'box', offset: [0, 2.1, 0], size: [1.4, 4.2, 9.0] }],
          },
        ];

  const volumeObjects = buildProbeAndFogVolumeEditorObjects();
  const existingIds = new Set(baseSceneObjects.map((o) => o.id));
  const sceneObjects = [
    ...baseSceneObjects,
    ...volumeObjects.filter((v) => !existingIds.has(v.id)),
  ];

  const prefabs = buildEditorPrefabsFromWeaponsConfig(weaponsCfg);
  const urlLayoutPreset =
    typeof window !== 'undefined' ? parseLayoutPresetFromUrl(window.location?.search || '') : null;
  const layoutManager = createEditorLayoutManager({
    initialPreset: urlLayoutPreset || EDITOR_LAYOUT_PRESETS.HUMAN,
  });
  const outlinerState = buildUeVirtualFolderOutliner(sceneObjects);

  // 定制 fetchImpl：把 FTEditor 9 类声明式 JSON 保存路径映射为本项目规范配置文件，且实时同步内存配置
  const mappedSaveFetch = async (url, init = {}) => {
    if (url === '/__ft-editor/save' && init?.body) {
      try {
        const payload = JSON.parse(String(init.body));
        if (payload.kind === 'scene') {
          payload.path = 'content/data/scenes/steelbone_village.scene.json';
          const parsedScene = typeof payload.content === 'string' ? JSON.parse(payload.content) : payload.content;
          const persistObjects = (parsedScene.objects || sceneObjects).filter(
            (o) => o.category !== 'volume_probe' && o.category !== 'volume_fog'
          );
          const gateObj = persistObjects.find((o) => o.id === 'VILLAGE_EAST_GATE');
          const mergedScene = {
            ...sceneCfg,
            objects: persistObjects,
            eastExitGate: gateObj
              ? {
                  ...(sceneCfg.eastExitGate || {}),
                  id: 'VILLAGE_EAST_GATE',
                  position: [...gateObj.transform.position],
                  rotationDegrees: [...gateObj.transform.rotationDeg],
                  scale: [...gateObj.transform.scale],
                }
              : sceneCfg.eastExitGate,
          };
          payload.content = JSON.stringify(mergedScene, null, 2);
          sceneRenderer?.applySceneConfig?.(mergedScene);
        } else if (payload.kind === 'prefab') {
          const parsedPrefab = typeof payload.content === 'string' ? JSON.parse(payload.content) : payload.content;
          if (parsedPrefab?.id && weaponsCfg.weapons?.[parsedPrefab.id]) {
            const targetWeapon = weaponsCfg.weapons[parsedPrefab.id];
            targetWeapon.offset = [...(parsedPrefab.visual?.offset || targetWeapon.offset)];
            targetWeapon.rotationDegrees = [...(parsedPrefab.visual?.rotationDeg || targetWeapon.rotationDegrees)];
            targetWeapon.scale = [...(parsedPrefab.visual?.scale || targetWeapon.scale)];
            payload.path = 'content/data/prefabs/weapons.prefab.json';
            payload.content = JSON.stringify(weaponsCfg, null, 2);
            sceneRenderer?.applyWeaponPrefabConfig?.(weaponsCfg);
          }
        }
        init = { ...init, body: JSON.stringify(payload) };
      } catch {
        // 解析失败时原样转发由服务端返回明确错误
      }
    }
    return globalThis.fetch(url, init);
  };

  let topbarObserver = null;
  let isInjectingToolbarButton = false;

  function syncToolbarToggleLabel(rootEl) {
    const btn = rootEl?.querySelector?.('#ftEdV2LayoutToggle');
    if (!btn) return;
    const cur = layoutManager.getState().preset;
    btn.textContent = cur === EDITOR_LAYOUT_PRESETS.AGENT ? '布局:Agent(>=80%)' : '布局:Human';
    btn.classList.toggle('active', cur === EDITOR_LAYOUT_PRESETS.AGENT);
  }

  function injectV2ToolbarControls(workbench) {
    const rootEl = workbench?.root;
    const topbar = rootEl?.querySelector?.('#ftEdTopbar');
    if (!topbar) return;
    const existing = topbar.querySelector('#ftEdV2LayoutToggle');
    if (existing) {
      syncToolbarToggleLabel(rootEl);
      return;
    }
    if (isInjectingToolbarButton) return;
    isInjectingToolbarButton = true;
    try {
      const btn = document.createElement('button');
      btn.id = 'ftEdV2LayoutToggle';
      btn.className = 'ft-ed-btn amber';
      btn.title = '切换 FTEditor v2.0 Human / Agent(>=80%视口) 双布局预设';
      btn.addEventListener('click', () => {
        const nextPreset =
          layoutManager.getState().preset === EDITOR_LAYOUT_PRESETS.AGENT
            ? EDITOR_LAYOUT_PRESETS.HUMAN
            : EDITOR_LAYOUT_PRESETS.AGENT;
        applyLayoutPresetToWorkbenchDom(workbench, nextPreset);
      });
      const brandEl = topbar.querySelector('.ft-ed-brand');
      if (brandEl && brandEl.nextSibling) {
        topbar.insertBefore(btn, brandEl.nextSibling);
      } else {
        topbar.appendChild(btn);
      }
      syncToolbarToggleLabel(rootEl);
    } finally {
      isInjectingToolbarButton = false;
    }
  }

  // SP-28 防退化：FtEditorWorkbench.renderTopbar() 会重写 #ftEdTopbar.innerHTML，挂幂等 MutationObserver 自动补回布局切换按钮
  function ensureTopbarResilienceObserver(workbench) {
    const topbar = workbench?.root?.querySelector?.('#ftEdTopbar');
    if (!topbar || typeof MutationObserver !== 'function') return;
    topbarObserver?.disconnect?.();
    topbarObserver = new MutationObserver(() => {
      if (isInjectingToolbarButton) return;
      if (!topbar.querySelector('#ftEdV2LayoutToggle')) {
        injectV2ToolbarControls(workbench);
      }
    });
    topbarObserver.observe(topbar, { childList: true });
  }

  function applyLayoutPresetToWorkbenchDom(workbench, presetName) {
    const state = layoutManager.setPreset(presetName);
    const rootEl = workbench?.root;
    if (!rootEl) return state;
    const isAgent = state.preset === EDITOR_LAYOUT_PRESETS.AGENT;
    const leftPanel = rootEl.querySelector('#ftEdLeft');
    const rightPanel = rootEl.querySelector('#ftEdRight');
    const centerCol = rootEl.querySelector('.ft-ed-center-col');
    const footerEl = rootEl.querySelector('.ft-ed-footer');
    if (leftPanel) leftPanel.style.display = isAgent ? 'none' : '';
    if (rightPanel) rightPanel.style.display = isAgent ? 'none' : '';
    if (footerEl) footerEl.style.display = isAgent ? 'none' : '';
    // SP-28 根治：Agent 模式切单列 1fr 并显式占满 .ft-ed-center-col，杜绝隐藏左栏后落入 0px 轨道导致黑屏塌缩
    rootEl.style.gridTemplateColumns = isAgent ? '1fr' : '236px 1fr 308px';
    rootEl.style.gridTemplateRows = isAgent ? '36px 1fr' : '42px 1fr 28px';
    if (centerCol) {
      centerCol.style.gridColumn = isAgent ? '1 / -1' : '';
      centerCol.style.gridRow = isAgent ? '2' : '';
    }
    rootEl.dataset.ftLayout = state.preset;
    injectV2ToolbarControls(workbench);

    // 同步重排并刷新 WebGL2 视口分辨率（确保 #ftEdCanvas 实际像素与 CSS 尺寸严格同步，零拉伸黑屏）
    const syncViewportSize = () => {
      workbench?.viewport?.resize?.();
      if (typeof window !== 'undefined' && typeof Event === 'function') {
        window.dispatchEvent(new Event('resize'));
      }
      workbench?.viewport?.stepAndRender?.(1 / 60);
    };
    syncViewportSize();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(syncViewportSize);
    }
    return state;
  }

  const handle = mountFtEditorIfDev({
    autoOpen,
    silentOnMissingModule: true,
    initialLayoutPreset: urlLayoutPreset || EDITOR_LAYOUT_PRESETS.HUMAN,
    getContext: () => ({
      sceneObjects,
      prefabs,
      stories: storiesList,
      saveBridgeOptions: {
        endpoint: '/__ft-editor/save',
        fetchImpl: mappedSaveFetch,
      },
      onObjectMutated(mutatedObj) {
        if (!mutatedObj) return;
        if (mutatedObj.id === 'VILLAGE_EAST_GATE') {
          sceneRenderer?.updateEastExitGateTransform?.({
            position: mutatedObj.transform?.position,
            rotationDegrees: mutatedObj.transform?.rotationDeg,
            scale: mutatedObj.transform?.scale,
          });
        } else if (typeof mutatedObj.id === 'string' && mutatedObj.id.startsWith('PERIM_')) {
          sceneRenderer?.updatePerimeterSegmentTransform?.(
            mutatedObj.id,
            {
              position: mutatedObj.transform?.position,
              rotationDegrees: mutatedObj.transform?.rotationDeg,
              scale: mutatedObj.transform?.scale,
            },
            mutatedObj.size
          );
        } else if (mutatedObj.id === DEFAULT_EAST_RUIN_FOG_VOLUME.id) {
          const fogMesh = sceneRenderer?.ftWorldPipelineBridge?.fogBoxMesh;
          if (fogMesh && Array.isArray(mutatedObj.transform?.position)) {
            const halfH = (mutatedObj.size?.[1] ?? DEFAULT_EAST_RUIN_FOG_VOLUME.size[1]) * 0.5;
            fogMesh.position.set(
              mutatedObj.transform.position[0],
              mutatedObj.transform.position[1] + halfH,
              mutatedObj.transform.position[2]
            );
          }
        }
      },
    }),
  });

  const originalDispose = handle.dispose?.bind(handle);
  handle.dispose = () => {
    topbarObserver?.disconnect?.();
    topbarObserver = null;
    originalDispose?.();
  };

  if (autoOpen) {
    const workbench = await handle.mountNow();
    if (workbench) {
      injectV2ToolbarControls(workbench);
      ensureTopbarResilienceObserver(workbench);
      applyLayoutPresetToWorkbenchDom(
        workbench,
        urlLayoutPreset || EDITOR_LAYOUT_PRESETS.HUMAN
      );
    }
    // 扩展 window.__ftEditor 暴露 FTEditor v2.0 双布局 / UE 虚拟目录大纲 / 体积盒探针 API
    if (globalThis.__ftEditor) {
      globalThis.__ftEditor.v2Enabled = true;
      globalThis.__ftEditor.setLayout = (preset) =>
        applyLayoutPresetToWorkbenchDom(handle.getWorkbench(), preset);
      globalThis.__ftEditor.getLayoutMetrics = () => {
        const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const h = typeof window !== 'undefined' ? window.innerHeight : 800;
        const baseMetrics = computeLayoutMetrics(layoutManager.getState(), w, h);
        const canvasEl = handle.getWorkbench()?.root?.querySelector?.('#ftEdCanvas');
        let domCanvasRect = null;
        let domCanvasRatio = baseMetrics.viewportAreaRatio;
        if (canvasEl && typeof canvasEl.getBoundingClientRect === 'function') {
          const rect = canvasEl.getBoundingClientRect();
          const rw = Math.max(0, Math.round(rect.width));
          const rh = Math.max(0, Math.round(rect.height));
          domCanvasRect = {
            width: rw,
            height: rh,
            canvasWidth: Number(canvasEl.width || 0),
            canvasHeight: Number(canvasEl.height || 0),
          };
          domCanvasRatio = Number(((rw * rh) / Math.max(1, w * h)).toFixed(4));
        }
        return {
          ...baseMetrics,
          domCanvasRect,
          domCanvasRatio,
          toggleBtnPresent: Boolean(handle.getWorkbench()?.root?.querySelector?.('#ftEdV2LayoutToggle')),
        };
      };
      globalThis.__ftEditor.getOutlinerSummary = () => ({
        folderCount: outlinerState.folders.size,
        entityCount: outlinerState.entities.size,
        folders: Array.from(outlinerState.folders.values()).map((f) => ({
          id: f.id,
          name: f.name,
          affectsTransform: f.affectsTransform,
        })),
      });
      // 包装会触发 renderTopbar() 的关键探针方法，保证同步脚本在同一事件轮询内立即检测到 #ftEdV2LayoutToggle
      for (const methodName of ['selectById', 'setGizmoMode', 'setTab']) {
        const origFn = globalThis.__ftEditor[methodName];
        if (typeof origFn === 'function') {
          globalThis.__ftEditor[methodName] = (...args) => {
            const ret = origFn(...args);
            injectV2ToolbarControls(handle.getWorkbench());
            return ret;
          };
        }
      }
      // 默认聚焦选中东大门（VILLAGE_EAST_GATE）并激活 W 3D 实心圆锥箭头直拖 Gizmo
      globalThis.__ftEditor.selectById?.('VILLAGE_EAST_GATE');
      globalThis.__ftEditor.setGizmoMode?.('translate');
      globalThis.__ftEditor.focusSelected?.(true);
    }
  }
  return handle;
}
