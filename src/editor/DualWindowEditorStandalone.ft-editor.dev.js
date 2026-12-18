// DualWindowEditorStandalone.ft-editor.dev.js — 双屏独立副屏 FTEditor 工作台（?editorWindow=1，正式发包 --release 物理 0 B 剥离，<= 210L）。
// 仅承载 Outliner + Inspector + 渲染/相机调参 + TransportBar + 独占 Save JSON（POST /api/editor/save-json），不重复创建游戏 3D 画布，零 GPU 额外开销。

import {
  DUAL_EDITOR_MSG_TYPES,
  DUAL_EDITOR_ROLES,
  createDualWindowEditorBridge,
} from '@ft/engine/editor/DualWindowEditorBridge.js';

const DEFAULT_FALLBACK_NODES = Object.freeze([
  {
    uuid: 'gw_hero_linchuan',
    name: 'Hero_LinChuan',
    badge: 'SKN',
    visible: true,
    position: [50.0, 0.0, 50.0],
    rotationDeg: [0, 0, 0],
    scale: [1, 1, 1],
    material: { shaderMode: 'FT_PBR', roughness: 0.84, metalness: 0.04, interiorFloor: 0.0 },
    components: [
      { name: 'HeroControllerComponent', enabled: true, fields: { moveSpeed: 5.4, sprintSpeed: 8.6, feelPreset: 'souls_weighty' } },
      { name: 'CharacterAnimationComponent', enabled: true, fields: { mode: 'gpu_anim_texture', boneCount: 50, precision: 'float16' } },
    ],
  },
  {
    uuid: 'gw_steelbone_walls',
    name: 'SteelboneStaticMatteSuperBatch_1DC (B01~B04)',
    badge: 'INS',
    visible: true,
    position: [0.0, 0.0, 0.0],
    rotationDeg: [0, 0, 0],
    scale: [1, 1, 1],
    material: { shaderMode: 'FT_PBR', roughness: 0.89, metalness: 0.05, interiorFloor: 0.0 },
    components: [
      { name: 'BuildingStructureComponent', enabled: true, fields: { buildingCount: 5, weatheredConcrete0Dc: true, castShadow: true } },
      { name: 'PhysicsColliderGroupComponent', enabled: true, fields: { envColliders: 17, doorHeaders: 8, roofs: 6 } },
    ],
  },
  {
    uuid: 'gw_b05_watchtower',
    name: 'SteelboneStaticFormaProps_1DC (B05 Watchtower)',
    badge: 'MSH',
    visible: true,
    position: [76.0, 0.0, 26.0],
    rotationDeg: [0, 0, 0],
    scale: [1, 1, 1],
    material: { shaderMode: 'FT_PBR', roughness: 0.86, metalness: 0.06, interiorFloor: 0.0 },
    components: [
      { name: 'WatchtowerRampComponent', enabled: true, fields: { floorY: 3.56, slopeColliderActive: true } },
    ],
  },
  {
    uuid: 'gw_boss_giant_rat',
    name: 'MutantRatVisual_boss_giant_mutant_rat',
    badge: 'SKN',
    visible: true,
    position: [50.0, -6.0, 72.0],
    rotationDeg: [0, 180, 0],
    scale: [1, 1, 1],
    material: { shaderMode: 'FT_PBR', roughness: 0.78, metalness: 0.08, interiorFloor: 0.0 },
    components: [
      { name: 'BossAiBehaviorComponent', enabled: true, fields: { maxHealth: 420, lockOnHeightMeters: 3.2, softCorridorDeg: 15 } },
      { name: 'GpuVatAnimationComponent', enabled: true, fields: { boneCount: 28, zeroCpuIk: true } },
    ],
  },
]);

export function mountStandaloneDualEditorWindow({
  documentObj = typeof document !== 'undefined' ? document : null,
  windowObj = typeof window !== 'undefined' ? window : null,
  channelName = 'ft-gw-dual-editor-v1',
  syncEndpoint = '/api/editor/sync',
  saveEndpoint = '/api/editor/save-json',
} = {}) {
  if (!documentObj || !documentObj.body) return null;

  // 清空游戏容器，满屏展示副屏独立 Editor 布局（零冗余 WebGL 上下文）
  documentObj.body.innerHTML = '';
  documentObj.title = 'FTEditor Standalone · FeiTuGameWorld v0.5.2.0';
  Object.assign(documentObj.body.style, {
    margin: '0',
    background: '#0b111d',
    color: '#e2e8f0',
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
    overflow: 'hidden',
  });

  let nodes = structuredClone(DEFAULT_FALLBACK_NODES);
  let selectedUuid = nodes[0].uuid;
  let paused = false;
  let syncedWithGame = false;
  let lastStatusText = '等待主屏 Game 窗口握手（BroadcastChannel + SSE /api/editor/sync）...';

  const bridge = createDualWindowEditorBridge({
    role: DUAL_EDITOR_ROLES.EDITOR,
    channelName,
    syncEndpoint,
    saveEndpoint,
    onMessage: (msg) => {
      if (!msg) return;
      syncedWithGame = true;
      if (msg.type === DUAL_EDITOR_MSG_TYPES.SCENE_SNAPSHOT && Array.isArray(msg.payload?.snapshot?.nodes)) {
        nodes = msg.payload.snapshot.nodes;
        if (!nodes.some((n) => n.uuid === selectedUuid) && nodes[0]) selectedUuid = nodes[0].uuid;
        lastStatusText = `已实时同步主屏场景（${nodes.length} 节点 · BroadcastChannel + SSE）`;
        renderAll();
      } else if (msg.type === DUAL_EDITOR_MSG_TYPES.SELECT_OBJECT && msg.payload?.uuid) {
        selectedUuid = msg.payload.uuid;
        const insp = msg.payload.inspection || null;
        const existingIdx = nodes.findIndex((n) => n.uuid === selectedUuid);
        if (insp) {
          const syncedNode = {
            uuid: selectedUuid,
            name: msg.payload.name || insp.name || selectedUuid,
            badge: insp.isInstancedElementProxy ? 'INS' : insp.type === 'SkinnedMesh' ? 'SKN' : 'MSH',
            visible: insp.visible !== false,
            position: insp.transform?.position || [0, 0, 0],
            rotationDeg: insp.transform?.rotationDeg || [0, 0, 0],
            scale: insp.transform?.scale || [1, 1, 1],
            material: insp.material || null,
            components: Array.isArray(insp.components) ? insp.components : [],
          };
          if (existingIdx >= 0) nodes[existingIdx] = { ...nodes[existingIdx], ...syncedNode };
          else nodes.unshift(syncedNode);
        }
        lastStatusText = `主屏点选同步：${msg.payload.name || selectedUuid}`;
        renderAll();
      } else if (msg.type === DUAL_EDITOR_MSG_TYPES.TRANSPORT_STATE) {
        paused = Boolean(msg.payload?.paused);
        lastStatusText = `主屏运行态：${paused ? 'PAUSED' : 'PLAYING'} · F#${msg.payload?.simFrameCount || 0}`;
        renderTopbar();
      } else if (msg.type === DUAL_EDITOR_MSG_TYPES.PONG) {
        lastStatusText = '已与主屏 Game 窗口建立毫秒级双向同步（Editor 独占 JSON 写回）';
        renderTopbar();
      }
    },
  });

  const shell = documentObj.createElement('div');
  shell.setAttribute('data-ft-dual-editor-standalone', '1');
  Object.assign(shell.style, {
    display: 'grid',
    gridTemplateRows: '44px 1fr 30px',
    gridTemplateColumns: '340px 1fr',
    width: '100vw',
    height: '100vh',
  });

  const topbar = documentObj.createElement('header');
  topbar.setAttribute('data-ft-dual-editor-topbar', '1');
  Object.assign(topbar.style, {
    gridColumn: '1 / -1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 14px',
    background: '#111827',
    borderBottom: '1px solid rgba(56, 189, 248, 0.45)',
  });

  const leftPane = documentObj.createElement('aside');
  leftPane.setAttribute('data-ft-dual-editor-outliner', '1');
  Object.assign(leftPane.style, {
    background: '#0f172a',
    borderRight: '1px solid rgba(148, 163, 184, 0.25)',
    overflowY: 'auto',
    padding: '12px',
  });

  const rightPane = documentObj.createElement('main');
  rightPane.setAttribute('data-ft-dual-editor-inspector', '1');
  Object.assign(rightPane.style, {
    background: '#0b111d',
    overflowY: 'auto',
    padding: '14px 18px',
  });

  const footer = documentObj.createElement('footer');
  Object.assign(footer.style, {
    gridColumn: '1 / -1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 14px',
    background: '#0f172a',
    borderTop: '1px solid rgba(148, 163, 184, 0.2)',
    fontSize: '11px',
    color: '#94a3b8',
  });

  shell.append(topbar, leftPane, rightPane, footer);
  documentObj.body.appendChild(shell);

  function mkBtn(label, bg, onClick) {
    const b = documentObj.createElement('button');
    b.type = 'button';
    b.textContent = label;
    Object.assign(b.style, {
      padding: '4px 10px',
      borderRadius: '5px',
      border: '1px solid rgba(56,189,248,0.45)',
      background: bg,
      color: '#f8fafc',
      cursor: 'pointer',
      fontSize: '11.5px',
      fontWeight: '700',
    });
    b.addEventListener('click', onClick);
    return b;
  }

  function renderTopbar() {
    topbar.innerHTML = '';
    const brand = documentObj.createElement('div');
    brand.textContent = 'FTEditor Dual-Screen Standalone · FeiTuGameWorld v0.5.2.0';
    brand.style.color = '#38bdf8';
    brand.style.fontWeight = '700';

    const ctrls = documentObj.createElement('div');
    Object.assign(ctrls.style, { display: 'flex', gap: '6px', alignItems: 'center' });
    ctrls.append(
      mkBtn('▶ Play', !paused ? '#047857' : '#1e293b', () => { paused = false; bridge.sendTransportState({ paused: false }); renderTopbar(); }),
      mkBtn('⏸ Pause', paused ? '#b45309' : '#1e293b', () => { paused = true; bridge.sendTransportState({ paused: true }); renderTopbar(); }),
      mkBtn('⏭ Step', '#1e3a5f', () => { paused = true; bridge.sendTransportState({ paused: true, stepRequested: true }); renderTopbar(); }),
      mkBtn('🎯 聚焦主屏', '#1e3a5f', () => {
        const cur = nodes.find((n) => n.uuid === selectedUuid);
        if (cur) bridge.sendFocusObject?.(cur.uuid, cur.name);
      }),
      mkBtn('↻ 拉取主屏快照', '#1e293b', () => bridge.requestSceneSnapshot()),
      mkBtn('💾 Save JSON (4闸安全写回)', '#0369a1', async () => {
        const res = await bridge.saveSceneJson(
          { version: '0.5.2.0', savedFrom: 'editorWindow', nodes },
          { path: 'content/data/scenes/editor_dual_sync_state.json' }
        );
        lastStatusText = res.ok ? `JSON 写回成功：${res.path}` : `JSON 写回状态：${res.reason || res.status}`;
        renderFooter();
      })
    );
    topbar.append(brand, ctrls);
    renderFooter();
  }

  function renderOutliner() {
    leftPane.innerHTML = '';
    const h = documentObj.createElement('div');
    h.textContent = `SceneGraph Outliner (${nodes.length} · 副屏实时镜像)`;
    Object.assign(h.style, { color: '#38bdf8', fontWeight: '700', marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid rgba(148,163,184,0.25)' });
    leftPane.appendChild(h);
    for (const n of nodes) {
      const row = documentObj.createElement('div');
      const isSel = n.uuid === selectedUuid;
      row.textContent = `[${n.badge || 'OBJ'}] ${n.name}`;
      Object.assign(row.style, {
        padding: '6px 8px',
        marginBottom: '4px',
        borderRadius: '5px',
        cursor: 'pointer',
        background: isSel ? 'rgba(56,189,248,0.24)' : 'rgba(30,41,59,0.55)',
        border: isSel ? '1px solid #38bdf8' : '1px solid transparent',
        color: isSel ? '#f8fafc' : '#cbd5e1',
        fontSize: '12px',
      });
      row.addEventListener('click', () => {
        selectedUuid = n.uuid;
        bridge.sendSelectObject(n.uuid, n.name);
        renderAll();
      });
      leftPane.appendChild(row);
    }
  }

  function renderInspector() {
    rightPane.innerHTML = '';
    const node = nodes.find((n) => n.uuid === selectedUuid) || nodes[0];
    if (!node) return;
    const h = documentObj.createElement('div');
    h.textContent = `Inspector · ${node.name} (UUID: ${node.uuid})`;
    Object.assign(h.style, { color: '#a78bfa', fontWeight: '700', fontSize: '14px', marginBottom: '12px', paddingBottom: '6px', borderBottom: '1px solid rgba(148,163,184,0.25)' });
    rightPane.appendChild(h);

    const addSection = (title, rows) => {
      const card = documentObj.createElement('section');
      Object.assign(card.style, { marginBottom: '12px', padding: '10px 12px', borderRadius: '6px', background: '#111827', border: '1px solid rgba(148,163,184,0.2)' });
      const sh = documentObj.createElement('div');
      sh.textContent = title;
      Object.assign(sh.style, { color: '#34d399', fontWeight: '700', marginBottom: '8px', fontSize: '12px' });
      card.appendChild(sh);
      for (const [k, v] of rows) {
        const line = documentObj.createElement('div');
        Object.assign(line.style, { display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: '12px', borderBottom: '1px dashed rgba(148,163,184,0.1)' });
        line.innerHTML = `<span style="color:#94a3b8">${k}</span><span style="color:#f8fafc">${v}</span>`;
        card.appendChild(line);
      }
      rightPane.appendChild(card);
    };

    addSection('Transform (Live Dual-Window Sync)', [
      ['Position', (node.position || [0, 0, 0]).map((v) => Number(v).toFixed(2)).join(', ')],
      ['Rotation°', (node.rotationDeg || [0, 0, 0]).map((v) => Number(v).toFixed(1)).join(', ')],
      ['Scale', (node.scale || [1, 1, 1]).map((v) => Number(v).toFixed(2)).join(', ')],
      ['Visible', String(node.visible !== false)],
    ]);
    if (node.material) {
      addSection('Material · FT_PBR', Object.entries(node.material).map(([k, v]) => [k, String(v)]));
    }
    for (const comp of node.components || []) {
      addSection(`Component · ${comp.name} (${comp.enabled !== false ? 'Enabled' : 'Disabled'})`, Object.entries(comp.fields || {}).map(([k, v]) => [k, String(v)]));
    }
  }

  function renderFooter() {
    footer.textContent = `${lastStatusText} | Role: EDITOR (Write Allowed) | Channel: ${channelName} | Synced: ${syncedWithGame ? 'LIVE' : 'STANDBY'}`;
  }

  function renderAll() {
    renderTopbar();
    renderOutliner();
    renderInspector();
  }

  renderAll();
  bridge.send(DUAL_EDITOR_MSG_TYPES.PING, { role: DUAL_EDITOR_ROLES.EDITOR });
  bridge.requestSceneSnapshot();

  if (windowObj) {
    windowObj.__ftDualEditorStandalone = {
      role: DUAL_EDITOR_ROLES.EDITOR,
      bridge,
      getDiagnostics: () => ({ role: 'editor', nodeCount: nodes.length, selectedUuid, paused, syncedWithGame, bridge: bridge.getDiagnostics() }),
      dispose: () => bridge.dispose(),
    };
  }
  return { bridge, dispose: () => bridge.dispose() };
}
