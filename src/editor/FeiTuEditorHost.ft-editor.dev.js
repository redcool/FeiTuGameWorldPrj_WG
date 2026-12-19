// FeiTuEditorHost.ft-editor.dev.js — 严格开发态按需挂载的 FTEditor v2.0 宿主桥接器（发包构建自动剥离，0 KB 残留）。
// 职责：
//   1. 仅当本地开发态默认常驻或 URL 携带 ?ftEditor=1 / ?editor=1 / 按下 F1 时动态加载 @ft/engine/editor/*；
//   2. 原生接入 FTEngine v0.2.0.1 editor/FtEditorWorkbench（Human/Agent >=80% 双布局预设、原生 toggle-layout 顶栏按钮、
//      UE 零 Transform 虚拟目录大纲、3D 实心圆锥箭头直拖 Gizmo、EnvironmentProbeVolume/BoxSceneFog 体积盒 Gizmo 与 9 类 JSON 写回）；
//   3. 接入 FTEngine v0.2.0.1 L4 editor/AiDebugGizmosOverlay（4 层色盲友好开关、默认 L1+L2 <= 2 层、零黄问号撞形、正式包 0 KB 物理剥离）；
//   4. 将钢骨村场景对象（含东大门 VILLAGE_EAST_GATE、9 段 PERIM_*、6 组环境探针盒与东北尘雾盒）、
//      武器 Prefab 与东村口剧情双向同步至游戏运行期。

import * as THREE from 'three';
import { mountFtEditorIfDev } from '@ft/engine/editor/mountFtEditorIfDev.js';
import { mountFtDevToolsDefault } from '@ft/engine/editor/mountFtDevToolsDefault.js';
import { createFeelTuningInspectorPanel } from '@ft/engine/editor/FeelTuningInspectorPanel.js';
import {
  EDITOR_LAYOUT_PRESETS,
  computeLayoutMetrics,
  parseLayoutPresetFromUrl,
} from '@ft/engine/editor/EditorLayoutManager.js';
import { createFolderOutlinerState } from '@ft/engine/editor/FolderOutlinerState.js';
import { applySceneOutlinerCategories } from '../render/OutlinerCategoryTagger.js';
import {
  AI_GIZMO_COLORBLIND_PALETTE,
  AI_GIZMO_LAYER_IDS,
  AI_GIZMO_LAYER_SPECS,
  createAiDebugGizmosOverlay,
} from '@ft/engine/editor/AiDebugGizmosOverlay.js';
import {
  DEFAULT_STEELBONE_SCENE_CONFIG,
  DEFAULT_WEAPONS_PREFAB_CONFIG,
  DEFAULT_ZHANGYUAN_ARRIVAL_STORY,
} from '../data/WorldConfigLoader.js';
import {
  DEFAULT_EAST_RUIN_FOG_VOLUME,
  STEELBONE_PROBE_VOLUME_SPECS,
} from '../render/FtWorldPipelineBridge.js';
import { DUAL_EDITOR_MSG_TYPES } from '@ft/engine/editor/DualWindowEditorBridge.js';
import { extractGameObjectComponents } from '@ft/engine/editor/ComponentInspectionHelper.js';
import { createFeiTuPlaytestEditorDock } from './FeiTuPlaytestDock.ft-editor.dev.js';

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
  playerInput = null,
  touchOverlay = null,
  timeManager = null,
  dualWindowRole = 'game',
  autoOpen = true,
  mode = 'workbench',
} = {}) {
  // v0.4.2.0（决策 #86）：非发布态默认常驻挂载 FTEngine v0.6.2.0 Unity 风格工作台（FtTime 多源暂停 + EditorSceneCamera + 右键菜单 + 双屏 DualWindowEditorBridge + 完整 GameObject.components Inspector；--release 物理 0 B 剥离）
  if (mode === 'playtest-dock' || mode === 'dev-resident' || mode === 'dual-game-sync') {
    let fullWorkbenchHandle = null;
    const isDualPureGame = mode === 'dual-game-sync';
    const ftPbrAndAnim = sceneRenderer?.ftPbrAndAnim || null;
    const ue5Feel = sceneRenderer?.ue5Feel || null;
    const physicsWorld = sceneRenderer?.ftWorldPipelineBridge?.pipeline?.physics?.world || null;

    // 动态实体碰撞体采集（玩家胶囊 + 活跃村民/敌兵/地下室巨鼠 Boss，供 Col 线框一键可视化）
    const collectDynamicColliders = () => {
      const list = [];
      const p = simulation?.player?.position;
      if (p) {
        const py = Number(p.y || 0);
        list.push({
          id: 'dyn_hero_linchuan_capsule',
          isDynamic: true,
          shape: {
            type: 'capsule',
            a: { x: p.x, y: py + 0.42, z: p.z },
            b: { x: p.x, y: py + 1.38, z: p.z },
            radius: 0.42,
          },
        });
      }
      if (simulation?.activeEnemies) {
        for (const [eid, enemy] of simulation.activeEnemies.entries()) {
          if (!enemy?.position || enemy.state === 'DEAD') continue;
          const ey = Number(enemy.position.y || 0);
          const rad = enemy.isBoss ? 1.15 : 0.45;
          const h = enemy.isBoss ? 2.8 : 1.5;
          list.push({
            id: `dyn_enemy_${eid}`,
            isDynamic: true,
            shape: {
              type: 'capsule',
              a: { x: enemy.position.x, y: ey + rad, z: enemy.position.z },
              b: { x: enemy.position.x, y: ey + Math.max(rad + 0.1, h - rad), z: enemy.position.z },
              radius: rad,
            },
          });
        }
      }
      const bSnap = simulation?.getBasementBossSnapshot?.();
      if (bSnap?.boss?.position && bSnap.boss.health > 0) {
        const bp = bSnap.boss.position;
        list.push({
          id: 'dyn_boss_giant_mutant_rat',
          isDynamic: true,
          shape: {
            type: 'capsule',
            a: { x: bp.x, y: (bp.y || -6) + 0.85, z: bp.z },
            b: { x: bp.x, y: (bp.y || -6) + 2.2, z: bp.z },
            radius: 0.95,
          },
        });
      }
      return list;
    };

    // 决策 #100：挂载前为场景树全部主要节点打齐 Outliner 9 大标准分类标签
    applySceneOutlinerCategories(sceneRenderer?.scene);
    let devTools = null;
    devTools = mountFtDevToolsDefault({
      isDev: true,
      autoMount: !isDualPureGame,
      initialDrawerOpen: false,
      enableUnityWorkspace: true,
      THREE,
      threeScene: sceneRenderer?.scene || null,
      threeCamera: sceneRenderer?.camera || null,
      renderer: sceneRenderer?.renderer || null,
      canvas: sceneRenderer?.renderer?.domElement || null,
      physicsWorld,
      extraColliders: collectDynamicColliders,
      timeManager,
      dualWindowRole,
      dualWindowChannel: 'ft-gw-dual-editor-v1',
      dualWindowSyncEndpoint: isDualPureGame ? '/api/editor/sync' : null,
      dualWindowSaveEndpoint: '/api/editor/save-json',
      initialPaused: false,
      initialCollidersVisible: false,
      initialOutlinerOpen: false,
      initialInspectorOpen: false,
      autoOpenPanelsOnPause: !isDualPureGame,
      // FTEditor 2.0（FTEngine v0.6.7.0）：Playing 态默认极简收起 FT Statistics 不遮挡画面，Pause 态自动展开 Outliner + Inspector
      initialAutoCollapsed: true,
      initialCameraControlMode: 'unity',
      inspectorTopOffsetPx: 74,
      statisticsTitle: 'FT Statistics · GW v0.5.3.1',
      sceneGraphWorld: ftPbrAndAnim?.sceneGraphWorld || null,
      pbrAdapter: ftPbrAndAnim?.pbrAdapter || null,
      skyAndProbes: sceneRenderer?.ambientIblController || sceneRenderer?.ftWorldPipelineBridge?.skyAndProbes || null,
      pipeline: sceneRenderer?.ftWorldPipelineBridge?.pipeline || null,
      cameraRig: sceneRenderer?.soulsCameraRig || null,
      animController: ftPbrAndAnim?.animController || null,
      sunLight: sceneRenderer?.sunLight || null,
      hemiLight: sceneRenderer?.hemisphereLight || null,
      ambientLight: sceneRenderer?.hemisphereLight || null,
      // v0.4.1.0（根治 #2）：对齐 FTEngine v0.6.0.0 线性光照红线，室外墙体/地面默认 interiorFloor=0 / sss=0 保留 90° 墙角锐利明暗立体感
      initialPbrState: {
        rainWetness: 0.0,
        snowAmount: 0.0,
        detailNormalStrength: 0.0,
        sssStrength: 0.0,
        ditherOpacity: 1.0,
        interiorFloor: 0.0,
      },
      onPauseChange: (isPaused) => {
        if (!isDualPureGame) {
          if (isPaused) {
            applySceneOutlinerCategories(sceneRenderer?.scene);
            devTools?.unityWorkspace?.outliner?.refresh?.();
            devTools?.statisticsOverlay?.setCollapsed?.(true);
            devTools?.unityWorkspace?.windowManager?.syncNonOverlappingDock?.('inspector', 'statistics', {
              gapPx: 8,
              fallbackTopPx: 74,
            });
          } else {
            devTools?.statisticsOverlay?.setCollapsed?.(true);
          }
        }
      },
      onStepFrame: () => {
        devTools?.unityWorkspace?.updateVisuals?.(1 / 60);
      },
    });
    // 双屏实时同步：主屏响应副屏 ?editorWindow=1 的 REQUEST_SNAPSHOT，下发全村建筑/InstancedMesh 建筑组 + GameObject.components 快照
    const dualBridge = devTools?.unityWorkspace?.dualWindowBridge || null;
    const broadcastSceneSnapshotToEditor = () => {
      if (!dualBridge || !sceneRenderer?.scene) return;
      const nodes = [];
      sceneRenderer.scene.traverse((obj) => {
        if (nodes.length >= 48 || !obj || obj.userData?.ftEditorHelper) return;
        const comps = extractGameObjectComponents(obj);
        if (
          comps.length > 0 ||
          /^B05_|^SteelboneStatic|^SteelboneV2|^OuterHouses_|^HorseshoeCliffs_|^Hero_|^MutantRatVisual_/.test(
            String(obj.name || '')
          )
        ) {
          const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
          nodes.push({
            uuid: obj.uuid,
            name: obj.name || obj.type,
            badge: obj.isSkinnedMesh ? 'SKN' : obj.isInstancedMesh ? 'INS' : obj.isMesh ? 'MSH' : 'GRP',
            visible: obj.visible !== false,
            instanceCount: obj.isInstancedMesh ? obj.count : undefined,
            position: [obj.position.x, obj.position.y, obj.position.z],
            rotationDeg: [(obj.rotation.x * 180) / Math.PI, (obj.rotation.y * 180) / Math.PI, (obj.rotation.z * 180) / Math.PI],
            scale: [obj.scale.x, obj.scale.y, obj.scale.z],
            material: mat ? { shaderMode: ftPbrAndAnim?.pbrAdapter?.activeMode || 'ft_pbr', roughness: Number((mat.roughness ?? 0.85).toFixed(2)), metalness: Number((mat.metalness ?? 0.05).toFixed(2)), interiorFloor: Number(mat.userData?.ftPbrUniforms?.uFtInteriorFloor?.value ?? 0) } : null,
            components: comps.map((c) => ({
              name: c.name,
              enabled: c.enabled,
              fields: Object.fromEntries((c.fields || []).map((f) => [f.key, f.value])),
            })),
          });
        }
      });
      dualBridge.sendSceneSnapshot({ version: '0.5.3.1', nodes });
    };
    const unsubSnapshotReq = dualBridge?.subscribe?.((msg) => {
      if (msg?.type === DUAL_EDITOR_MSG_TYPES.REQUEST_SNAPSHOT || msg?.type === DUAL_EDITOR_MSG_TYPES.PING) {
        broadcastSceneSnapshotToEditor();
      }
    });
    if (dualBridge) setTimeout(broadcastSceneSnapshotToEditor, 900);
    const skyAndProbesTarget =
      sceneRenderer?.ambientIblController || sceneRenderer?.ftWorldPipelineBridge?.skyAndProbes || null;
    devTools?.consoleRouter?.bindTargets?.({
      skyAndProbes: skyAndProbesTarget,
      pbrAdapter: ftPbrAndAnim?.pbrAdapter || null,
      inputController: playerInput,
      touchOverlay,
      feelPresetStore: ue5Feel?.presetStore || null,
      locomotionKernel: ue5Feel?.locomotionKernel || null,
      proceduralFeelSolver: ue5Feel?.proceduralFeelSolver || null,
      cameraRig: sceneRenderer?.soulsCameraRig || null,
    });
    // v0.5.1.0（决策 #89）：在 FTEditor 左侧抽屉追加 Global SH16/SH9 + PMREM IBL 实时滑块与 AB 按钮（0 遮挡 FT Statistics，--release 0 B 剥离）
    if (typeof document !== 'undefined') {
      const drawerEl = document.querySelector('[data-ft-editor-drawer="1"]');
      if (drawerEl && !drawerEl.querySelector('[data-ft-sh-ibl-panel="1"]')) {
        const giBox = document.createElement('div');
        giBox.setAttribute('data-ft-sh-ibl-panel', '1');
        giBox.style.cssText = 'margin-top:8px;padding-top:6px;border-top:1px solid rgba(56,189,248,0.35);';
        const giTitle = document.createElement('div');
        giTitle.textContent = 'Global GI · SH16/SH9 + PMREM IBL';
        giTitle.style.cssText = 'color:#38bdf8;font-weight:700;margin-bottom:4px;';
        giBox.appendChild(giTitle);
        const giStatus = document.createElement('div');
        giStatus.setAttribute('data-ft-sh-ibl-status', '1');
        giStatus.style.cssText = 'color:#34d399;font-size:10px;margin-bottom:5px;';
        giBox.appendChild(giStatus);
        const refreshGiStatus = () => {
          const d = sceneRenderer?.ambientIblController?.getDiagnostics?.() || {};
          giStatus.textContent =
            `${d.shMode || 'SH16_Radiance'} · SH=${Number(d.shIntensity ?? 1).toFixed(2)} · ` +
            `IBL=${Number(d.iblIntensity ?? 1.2).toFixed(2)} · Hemi=${Number(d.hemisphereIntensity ?? 0).toFixed(2)}`;
        };
        const modeRow = document.createElement('div');
        modeRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px;margin-bottom:5px;';
        for (const [label, cmd] of [
          ['SH16(默认)', 'r.ShMode 16'],
          ['SH9', 'r.ShMode 9'],
          ['SH Off', 'r.ShMode off'],
          ['IBL Auto', 'r.IblIntensity auto'],
        ]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.style.cssText =
            'padding:3px 5px;border-radius:4px;cursor:pointer;font-size:10px;' +
            'background:rgba(15,42,74,0.85);color:#e2e8f0;border:1px solid rgba(56,189,248,0.45);';
          b.addEventListener('click', () => {
            devTools?.execCommand?.(cmd);
            if (cmd.startsWith('r.ShMode')) {
              devTools?.renderInspector?.setParam?.('shMode', cmd.split(' ')[1]);
            }
            refreshGiStatus();
          });
          modeRow.appendChild(b);
        }
        giBox.appendChild(modeRow);
        const addGiSlider = (label, dataKey, min, max, step, initVal, onInput) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;';
          const lab = document.createElement('span');
          lab.textContent = label;
          lab.style.color = '#94a3b8';
          const valSpan = document.createElement('span');
          valSpan.textContent = Number(initVal).toFixed(2);
          valSpan.style.cssText = 'color:#38bdf8;min-width:34px;text-align:right;';
          const inp = document.createElement('input');
          inp.type = 'range';
          inp.min = String(min);
          inp.max = String(max);
          inp.step = String(step);
          inp.value = String(initVal);
          inp.setAttribute('data-ft-gi-slider', dataKey);
          inp.style.flex = '1';
          inp.addEventListener('input', () => {
            const v = Number(inp.value);
            valSpan.textContent = v.toFixed(2);
            onInput(v);
            refreshGiStatus();
          });
          row.append(lab, inp, valSpan);
          giBox.appendChild(row);
        };
        addGiSlider('SH Intensity', 'shIntensity', 0, 2.5, 0.05, 1.0, (v) => {
          devTools?.execCommand?.(`r.ShIntensity ${v.toFixed(2)}`);
          devTools?.renderInspector?.setParam?.('shIntensity', v);
        });
        addGiSlider('IBL Intensity', 'iblIntensity', 0, 2.5, 0.05, 1.2, (v) => {
          devTools?.execCommand?.(`r.IblIntensity ${v.toFixed(2)}`);
          devTools?.renderInspector?.setParam?.('iblIntensity', v);
        });
        addGiSlider('Hour (昼夜)', 'timeOfDayHour', 0, 24, 0.5, 11.0, (v) => {
          sceneRenderer?.setTimeOfDayHour?.(v);
        });
        refreshGiStatus();
        drawerEl.appendChild(giBox);
      }
    }
    // v0.4.0.0（支柱二）：开发态可选挂载 UE5 手感调参面板（严格位于 dev-only 宿主内，--release 物理 0 B 剥离）
    const feelInspectorPanel = ue5Feel
      ? createFeelTuningInspectorPanel({
          presetStore: ue5Feel.presetStore,
          locomotionKernel: ue5Feel.locomotionKernel,
          proceduralFeelSolver: ue5Feel.proceduralFeelSolver,
          cameraRig: sceneRenderer?.soulsCameraRig || null,
          initialPresetId: ue5Feel.getActivePresetId(),
          initialOpen: false,
          onPresetApplied: (preset) => {
            if (preset?.id) ue5Feel.setPreset(preset.id);
          },
        })
      : null;
    if (feelInspectorPanel && typeof document !== 'undefined' && document.body) {
      feelInspectorPanel.mount(document.body);
      feelInspectorPanel.setVisible?.(false);
    }
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('ft-devtools-active');
    }
    if (sceneRenderer?.renderer && devTools?.statisticsOverlay?.bindRenderer) {
      // v0.3.1.0（决策 #73）：已拆除 Phase M5 本地渲染器代理垫片，直连 FTEngine v0.5.5.0 原生
      // postProcessComposer / getPostProcessDiagnostics 透传真实 sceneDrawCalls/sceneTriangles
      const postComposer = sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.postComposer || null;
      devTools.statisticsOverlay.bindRenderer(sceneRenderer.renderer, sceneRenderer.scene, {
        postProcessComposer: postComposer,
        getPostProcessDiagnostics: () =>
          sceneRenderer.ftWorldPipelineBridge?.effectsV0330?.postComposer?.getDiagnostics?.() || null,
        getTextureSlots: () => {
          const pbrSlots = ftPbrAndAnim?.pbrAdapter?.maxTextureSlotsUsed || 0;
          const pipeSlots = sceneRenderer.ftWorldPipelineBridge?.getDiagnostics?.()?.activeTextureUnits || 0;
          return Math.min(16, Math.max(pbrSlots, pipeSlots, 2));
        },
        getAnimStats: () =>
          ftPbrAndAnim?.getAnimStats?.() || {
            gpuVatInstances: 1,
            cpuSkinnedCount: 0,
            rigidProceduralCount: 0,
            animMs: 0.08,
            cpuFallbackWarning: false,
          },
        getPhysicsStats: () => {
          const diag = sceneRenderer.ftWorldPipelineBridge?.pipeline?.physics?.world?.getDiagnostics?.() || null;
          const dustStats = sceneRenderer.ambientDustSystem?.getStats?.() || null;
          return {
            cpuQueryMs: Number(diag?.lastSweepMs ?? 0.12),
            gpuParticleCount: Number(dustStats?.particleCount ?? 180),
          };
        },
      });
      devTools.statisticsOverlay.sampleAndUpdate(16.6);
    }
    return {
      isDev: true,
      mode: 'dev-resident',
      devTools,
      unityWorkspace: devTools.unityWorkspace || null,
      feelInspectorPanel,
      statisticsOverlay: devTools.statisticsOverlay,
      consoleRouter: devTools.consoleRouter,
      play: () => devTools.play?.() ?? false,
      pause: () => devTools.pause?.() ?? false,
      togglePause: () => (devTools.togglePause ? devTools.togglePause() : (devTools.unityWorkspace?.togglePause?.() ?? false)),
      stepFrame: () => devTools.stepFrame?.() ?? null,
      isPaused: () => devTools.isPaused?.() ?? false,
      consumeSimulationDelta: (dt) => (devTools.consumeSimulationDelta ? devTools.consumeSimulationDelta(dt) : dt),
      setColliderWireframeVisible: (v) =>
        devTools.setColliderWireframeVisible
          ? devTools.setColliderWireframeVisible(v)
          : (devTools.unityWorkspace?.setColliderWireframeVisible?.(v) ?? devTools.unityWorkspace?.colliderWireframe?.setEnabled?.(v) ?? null),
      selectObject: (obj) => (devTools.selectObject ? devTools.selectObject(obj) : (devTools.unityWorkspace?.selectObject?.(obj) ?? null)),
      undo: () => devTools.unityWorkspace?.undo?.() ?? null,
      redo: () => devTools.unityWorkspace?.redo?.() ?? null,
      getUndoRedoState: () => devTools.unityWorkspace?.getUndoRedoState?.() ?? null,
      editObjectProperty: (obj, field, val) => devTools.unityWorkspace?.editObjectProperty?.(obj, field, val) ?? null,
      refreshOutlinerCategories: () => {
        const counts = applySceneOutlinerCategories(sceneRenderer?.scene);
        devTools.unityWorkspace?.outliner?.refresh?.();
        return counts;
      },
      updateEditorVisuals: (unscaledDt = 1 / 60) => devTools.unityWorkspace?.updateVisuals?.(unscaledDt),
      broadcastSceneSnapshotToEditor,
      sampleStatistics: (dtMs) => devTools.statisticsOverlay?.sampleAndUpdate?.(dtMs),
      isMounted: () => Boolean(devTools.mounted || fullWorkbenchHandle?.isMounted?.()),
      getWorkbench: () => fullWorkbenchHandle?.getWorkbench?.() || null,
      getDockDiagnostics: () => ({
        mounted: devTools.mounted,
        drawerOpen: devTools.drawerOpen,
        unityWorkspaceMounted: Boolean(devTools.unityWorkspace?.mounted),
        paused: Boolean(devTools.isPaused?.()),
        editorSceneCameraActive: Boolean(devTools.unityWorkspace?.editorSceneCamera?.active),
        cameraControlMode: devTools.unityWorkspace?.editorSceneCamera?.getControlMode?.() || 'unity',
        dualWindowRole,
        dualWindowConnected: Boolean(dualBridge),
        collidersVisible: Boolean(devTools.unityWorkspace?.colliderWireframe?.enabled),
        selectedObjectName: devTools.unityWorkspace?.selectedObject?.name || null,
        feelInspectorMounted: Boolean(feelInspectorPanel),
        pbrDiagnostics: ftPbrAndAnim?.pbrAdapter?.getDiagnostics?.() || null,
        animStats: ftPbrAndAnim?.getAnimStats?.() || null,
        renderDebug: devTools.renderInspector?.getState?.() || null,
      }),
      mountNow: async () => {
        devTools.setDrawerOpen(true);
        feelInspectorPanel?.setVisible?.(true);
        return devTools;
      },
      mountFullWorkbench: async () => {
        if (!fullWorkbenchHandle) {
          fullWorkbenchHandle = await bootstrapFeiTuEditorDevHost({
            simulation,
            sceneRenderer,
            configs,
            autoOpen: true,
            mode: 'workbench',
          });
        } else {
          await fullWorkbenchHandle.mountNow?.();
        }
        return fullWorkbenchHandle;
      },
      toggle: async () => {
        if (fullWorkbenchHandle?.getWorkbench?.()?.isVisible?.()) {
          return fullWorkbenchHandle.toggle();
        }
        const nextOpen = devTools.toggle();
        feelInspectorPanel?.setVisible?.(Boolean(nextOpen));
        return nextOpen;
      },
      dispose: () => {
        unsubSnapshotReq?.();
        if (typeof document !== 'undefined' && document.body) {
          document.body.classList.remove('ft-devtools-active');
        }
        feelInspectorPanel?.dispose?.();
        devTools.dispose();
        fullWorkbenchHandle?.dispose?.();
      },
    };
  }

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
  const initialLayoutPreset = urlLayoutPreset || EDITOR_LAYOUT_PRESETS.HUMAN;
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

  // 决策 #60 Wave 2：L4 开发期 AI Debug Gizmos 叠加层（仅在 FTEditor 挂载时开启 L1 快照，默认 L1+L2 <= 2 层，严格 0 黄 ? 撞形）
  const aiDebugGizmosOverlay = createAiDebugGizmosOverlay();
  const aiDebugThreeGroup = sceneRenderer?.scene ? new THREE.Group() : null;
  if (aiDebugThreeGroup) {
    aiDebugThreeGroup.name = 'FtEditorAiDebugGizmosGroup';
    sceneRenderer.scene.add(aiDebugThreeGroup);
  }
  const tmpProjCam = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 400);
  const tmpProjVec = new THREE.Vector3();
  let aiDebugOverlayCanvas = null;
  let aiDebugDockEl = null;
  let aiDebugRafId = 0;

  function projectWorldPointToCanvas(x, y, z, width, height) {
    tmpProjVec.set(x, y, z).project(tmpProjCam);
    if (tmpProjVec.z < -1 || tmpProjVec.z > 1) return null;
    return {
      x: (tmpProjVec.x * 0.5 + 0.5) * width,
      y: (-tmpProjVec.y * 0.5 + 0.5) * height,
    };
  }

  function renderAiDebugGizmosFrame(workbench) {
    if (!simulation) return 0;
    const snapshotView = simulation.getAiDebugSnapshot?.() || null;
    if (!snapshotView || !snapshotView.debugEnabled) return 0;

    // 1) 同步 3D 线框至游戏 Three.js 场景（便于实时切换透视检查）
    if (aiDebugThreeGroup) {
      aiDebugGizmosOverlay.syncToThreeGroup(THREE, aiDebugThreeGroup, snapshotView);
    }

    // 2) 同步 3D 透视投影至 FTEditor 视口叠层 Canvas（与 #ftEdCanvas 相机 1:1 对齐）
    const primitives = aiDebugGizmosOverlay.buildDrawPrimitives(snapshotView);
    if (aiDebugOverlayCanvas && workbench?.viewport?.sceneCamera) {
      const vpWrap = aiDebugOverlayCanvas.parentElement;
      const cssW = Math.max(1, Math.round(vpWrap?.clientWidth || 1));
      const cssH = Math.max(1, Math.round(vpWrap?.clientHeight || 1));
      if (aiDebugOverlayCanvas.width !== cssW || aiDebugOverlayCanvas.height !== cssH) {
        aiDebugOverlayCanvas.width = cssW;
        aiDebugOverlayCanvas.height = cssH;
      }
      const ctx = aiDebugOverlayCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, cssW, cssH);
        const sceneCam = workbench.viewport.sceneCamera;
        const camPose = typeof sceneCam.getCameraPose === 'function' ? sceneCam.getCameraPose() : null;
        if (!camPose) return primitives.length;
        const eye = camPose.position;
        const tgt = camPose.target || { x: 50, y: 0, z: 50 };
        tmpProjCam.aspect = cssW / Math.max(1, cssH);
        tmpProjCam.fov = Number(camPose.fovDegrees) || 48;
        tmpProjCam.near = 0.1;
        tmpProjCam.far = 400;
        tmpProjCam.position.set(eye.x, eye.y, eye.z);
        tmpProjCam.lookAt(tgt.x, tgt.y, tgt.z);
        tmpProjCam.updateMatrixWorld();
        tmpProjCam.updateProjectionMatrix();

        const drawPolyline = (worldPts, color, dashed = false, lineWidth = 2) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.setLineDash(dashed ? [6, 4] : []);
          ctx.beginPath();
          let started = false;
          for (let k = 0; k < worldPts.length; k += 1) {
            const sp = projectWorldPointToCanvas(worldPts[k][0], worldPts[k][1], worldPts[k][2], cssW, cssH);
            if (!sp) {
              started = false;
              continue;
            }
            if (!started) {
              ctx.moveTo(sp.x, sp.y);
              started = true;
            } else {
              ctx.lineTo(sp.x, sp.y);
            }
          }
          ctx.stroke();
          ctx.restore();
        };

        for (let i = 0; i < primitives.length; i += 1) {
          const p = primitives[i];
          if (p.kind === 'vision_cone') {
            const halfAngle = Math.acos(Math.max(-1, Math.min(1, p.fovCosHalf)));
            const baseYaw = Math.atan2(p.facingX, p.facingZ);
            const pts = [[p.x, p.y, p.z]];
            for (let s = 0; s <= 12; s += 1) {
              const a = baseYaw - halfAngle + (2 * halfAngle * s) / 12;
              pts.push([p.x + Math.sin(a) * p.range, p.y, p.z + Math.cos(a) * p.range]);
            }
            pts.push([p.x, p.y, p.z]);
            drawPolyline(pts, p.color, p.dashed, 2.2);
          } else if (p.kind === 'safe_zone_ring' || p.kind === 'sound_ring' || p.kind === 'lod_bucket_ring') {
            const r = p.kind === 'lod_bucket_ring' ? 0.65 + p.bucket * 0.25 : p.radius;
            const segs = p.kind === 'safe_zone_ring' ? 36 : 20;
            const pts = [];
            for (let s = 0; s <= segs; s += 1) {
              const a = (s / segs) * Math.PI * 2;
              pts.push([p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r]);
            }
            drawPolyline(pts, p.color, p.dashed, p.kind === 'safe_zone_ring' ? 2.6 : 1.8);
          } else if (p.kind === 'lkp_diamond') {
            const d = 0.45;
            drawPolyline(
              [
                [p.x, p.y, p.z - d],
                [p.x + d, p.y, p.z],
                [p.x, p.y, p.z + d],
                [p.x - d, p.y, p.z],
                [p.x, p.y, p.z - d],
              ],
              p.color,
              true,
              2.2
            );
          } else if (p.kind === 'combat_slot_marker') {
            const r = p.roleCode === 0 ? 0.55 : 0.42;
            const pts = [];
            for (let s = 0; s <= 12; s += 1) {
              const a = (s / 12) * Math.PI * 2;
              pts.push([p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r]);
            }
            drawPolyline(pts, p.color, p.dashed, 2.0);
          } else if (p.kind === 'attack_token_beam') {
            drawPolyline(
              [
                [p.x0, p.y0, p.z0],
                [p.x1, p.y1, p.z1],
              ],
              p.color,
              false,
              3.0
            );
          } else if (p.kind === 'rvo_velocity_arrow') {
            drawPolyline(
              [
                [p.x, p.y, p.z],
                [p.x + p.actualVx * 0.7, p.y, p.z + p.actualVz * 0.7],
              ],
              p.color,
              false,
              2.4
            );
            drawPolyline(
              [
                [p.x, p.y + 0.04, p.z],
                [p.x + p.prefVx * 0.7, p.y + 0.04, p.z + p.prefVz * 0.7],
              ],
              p.prefColor,
              true,
              1.8
            );
          }
        }
      }
    }
    return primitives.length;
  }

  function mountAiDebugViewportUi(workbench) {
    if (!workbench?.root || typeof document === 'undefined') return;
    const vpWrap = workbench.root.querySelector('.ft-ed-viewport-wrap');
    if (!vpWrap) return;

    if (!aiDebugOverlayCanvas || !vpWrap.contains(aiDebugOverlayCanvas)) {
      aiDebugOverlayCanvas = document.createElement('canvas');
      aiDebugOverlayCanvas.id = 'ftEdAiDebugCanvas';
      aiDebugOverlayCanvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;';
      vpWrap.appendChild(aiDebugOverlayCanvas);
    }

    if (!aiDebugDockEl || !vpWrap.contains(aiDebugDockEl)) {
      aiDebugDockEl = document.createElement('div');
      aiDebugDockEl.id = 'ftEdAiDebugDock';
      aiDebugDockEl.style.cssText =
        'position:absolute;left:12px;bottom:12px;z-index:6;background:rgba(13,18,24,0.88);' +
        'border:1px solid rgba(56,189,248,0.45);border-radius:8px;padding:8px 10px;' +
        'color:#e2e8f0;font:12px/1.45 "Microsoft YaHei",system-ui,sans-serif;min-width:215px;' +
        'box-shadow:0 4px 16px rgba(0,0,0,0.45);backdrop-filter:blur(4px);';

      const layerColors = {
        [AI_GIZMO_LAYER_IDS.L1_PERCEPTION_AND_SAFEZONE]: AI_GIZMO_COLORBLIND_PALETTE.perceptionCone,
        [AI_GIZMO_LAYER_IDS.L2_COMBAT_RINGS_AND_TOKENS]: AI_GIZMO_COLORBLIND_PALETTE.attackTokenBeam,
        [AI_GIZMO_LAYER_IDS.L3_RVO_AND_NARROW_DOOR]: AI_GIZMO_COLORBLIND_PALETTE.rvoActualVelocity,
        [AI_GIZMO_LAYER_IDS.L4_AI_LOD_BUCKETS]: AI_GIZMO_COLORBLIND_PALETTE.lodMid,
      };
      const shortLabels = {
        [AI_GIZMO_LAYER_IDS.L1_PERCEPTION_AND_SAFEZONE]: 'L1 感知视野 / 安全区',
        [AI_GIZMO_LAYER_IDS.L2_COMBAT_RINGS_AND_TOKENS]: 'L2 攻防双环 / 令牌线',
        [AI_GIZMO_LAYER_IDS.L3_RVO_AND_NARROW_DOOR]: 'L3 RVO 矢量 / 窄门',
        [AI_GIZMO_LAYER_IDS.L4_AI_LOD_BUCKETS]: 'L4 AI LOD 三环分桶',
      };

      const renderDock = () => {
        const st = aiDebugGizmosOverlay.getState();
        const summary = st.lastBuildSummary || {};
        aiDebugDockEl.innerHTML =
          `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px;">` +
          `<strong style="color:#38bdf8;font-size:12px;">AI Gizmos (L4 色盲友好)</strong>` +
          `<span id="ftEdAiDebugCountBadge" style="font-size:11px;color:#94a3b8;">${st.activeLayerCount}/4 层 · ${summary.primitiveCount || 0} 图元</span>` +
          `</div>` +
          Object.values(AI_GIZMO_LAYER_IDS)
            .map((layerId) => {
              const checked = st.layers[layerId] ? 'checked' : '';
              const swatch = layerColors[layerId];
              return (
                `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin:3px 0;">` +
                `<input type="checkbox" data-ai-layer="${layerId}" ${checked} style="accent-color:${swatch};margin:0;" />` +
                `<span style="width:9px;height:9px;border-radius:2px;background:${swatch};display:inline-block;flex:0 0 auto;"></span>` +
                `<span>${shortLabels[layerId] || AI_GIZMO_LAYER_SPECS[layerId]?.label}</span>` +
                `</label>`
              );
            })
            .join('');

        aiDebugDockEl.querySelectorAll('input[data-ai-layer]').forEach((inputEl) => {
          inputEl.addEventListener('change', () => {
            const lid = inputEl.getAttribute('data-ai-layer');
            aiDebugGizmosOverlay.setLayerEnabled(lid, inputEl.checked);
            renderAiDebugGizmosFrame(workbench);
            renderDock();
          });
        });
      };

      renderDock();
      vpWrap.appendChild(aiDebugDockEl);
      aiDebugDockEl._refreshBadge = () => {
        const badge = aiDebugDockEl.querySelector('#ftEdAiDebugCountBadge');
        if (badge) {
          const st = aiDebugGizmosOverlay.getState();
          badge.textContent = `${st.activeLayerCount}/4 层 · ${st.lastBuildSummary?.primitiveCount || 0} 图元`;
        }
      };
    }

    simulation?.setAiDebugEnabled?.(true);
    renderAiDebugGizmosFrame(workbench);
    aiDebugDockEl?._refreshBadge?.();

    if (typeof requestAnimationFrame === 'function' && !aiDebugRafId) {
      const tickOverlay = () => {
        if (!handle.isMounted()) {
          aiDebugRafId = 0;
          simulation?.setAiDebugEnabled?.(false);
          return;
        }
        renderAiDebugGizmosFrame(handle.getWorkbench());
        aiDebugDockEl?._refreshBadge?.();
        aiDebugRafId = requestAnimationFrame(tickOverlay);
      };
      aiDebugRafId = requestAnimationFrame(tickOverlay);
    }
  }

  // 决策 #57 Phase J-1：已退役旧 SP-28 临时 MutationObserver 与 CSS 覆盖，全面切回 FTEngine v0.2.0.1 原生 editor/FtEditorWorkbench 布局引擎
  function syncNativeViewportAfterLayoutChange(workbench) {
    workbench?.viewport?.resize?.();
    if (typeof window !== 'undefined' && typeof Event === 'function') {
      window.dispatchEvent(new Event('resize'));
    }
    workbench?.viewport?.stepAndRender?.(1 / 60);
    renderAiDebugGizmosFrame(workbench);
  }

  const handle = mountFtEditorIfDev({
    autoOpen,
    silentOnMissingModule: true,
    initialLayoutPreset,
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

  if (autoOpen) {
    const workbench = await handle.mountNow();
    if (workbench) {
      workbench.setLayout?.(initialLayoutPreset);
      mountAiDebugViewportUi(workbench);
      syncNativeViewportAfterLayoutChange(workbench);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => syncNativeViewportAfterLayoutChange(workbench));
      }
    }
    // 扩展 window.__ftEditor 暴露 FTEditor v2.0 原生布局探针 / UE 虚拟目录大纲 / 体积盒探针 / L4 AI Debug Gizmos API（v0.3.4.0 原生 FtEditorWorkbenchQaProbe 已内置 commandBridge，零本地垫片）
    if (globalThis.__ftEditor) {
      globalThis.__ftEditor.v2Enabled = true;
      globalThis.__ftEditor.nativeEngineEditor = true;
      globalThis.__ftEditor.aiDebugGizmos = {
        getState: () => aiDebugGizmosOverlay.getState(),
        setLayerEnabled: (layerId, flag) => {
          const applied = aiDebugGizmosOverlay.setLayerEnabled(layerId, flag);
          renderAiDebugGizmosFrame(handle.getWorkbench());
          aiDebugDockEl?._refreshBadge?.();
          return applied;
        },
        toggleLayer: (layerId) => {
          const applied = aiDebugGizmosOverlay.toggleLayer(layerId);
          renderAiDebugGizmosFrame(handle.getWorkbench());
          aiDebugDockEl?._refreshBadge?.();
          return applied;
        },
        setVisible: (flag) => {
          const applied = aiDebugGizmosOverlay.setVisible(flag);
          renderAiDebugGizmosFrame(handle.getWorkbench());
          aiDebugDockEl?._refreshBadge?.();
          return applied;
        },
        refreshNow: () => renderAiDebugGizmosFrame(handle.getWorkbench()),
        getSnapshotSummary: () => {
          const snap = simulation?.getAiDebugSnapshot?.() || null;
          if (!snap) return null;
          return {
            debugEnabled: snap.debugEnabled,
            allocated: snap.allocated,
            memoryBytes: snap.memoryBytes,
            frameId: snap.frameId,
            counts: { ...snap.counts },
          };
        },
      };
      const nativeSetLayout = globalThis.__ftEditor.setLayout?.bind(globalThis.__ftEditor);
      globalThis.__ftEditor.setLayout = (preset) => {
        const wb = handle.getWorkbench();
        const next = nativeSetLayout ? nativeSetLayout(preset) : wb?.setLayout?.(preset);
        syncNativeViewportAfterLayoutChange(wb);
        return next;
      };
      globalThis.__ftEditor.getLayoutMetrics = () => {
        const wb = handle.getWorkbench();
        const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const h = typeof window !== 'undefined' ? window.innerHeight : 800;
        const nativeVpMetrics = wb?.getViewportMetrics?.() || null;
        const stateSnap = wb?.layoutManager?.getState?.() || { preset: initialLayoutPreset };
        const baseMetrics = computeLayoutMetrics(stateSnap, w, h);
        const canvasEl = wb?.root?.querySelector?.('#ftEdCanvas');
        let domCanvasRect = null;
        let domCanvasRatio = nativeVpMetrics?.viewportAreaRatio ?? baseMetrics.viewportAreaRatio;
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
          ...(nativeVpMetrics || {}),
          domCanvasRect,
          domCanvasRatio,
          toggleBtnPresent: Boolean(wb?.root?.querySelector?.('[data-act="toggle-layout"]')),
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
      // 默认聚焦选中东大门（VILLAGE_EAST_GATE）并激活 W 3D 实心圆锥箭头直拖 Gizmo
      globalThis.__ftEditor.selectById?.('VILLAGE_EAST_GATE');
      globalThis.__ftEditor.setGizmoMode?.('translate');
      globalThis.__ftEditor.focusSelected?.(true);
    }
  }
  return handle;
}
