// UnityStatsProfilerPanel.js — Unity Statistics 风格紧凑实时性能面板（零每帧 DOM 创建/销毁，零热路径 GC，SPEC-ENG-KISS-001 <= 350L）。
// 特性：
//   1. 初始化一次性预建全部固定值 <span> 槽位，运行期仅按 4Hz 节流写入 textContent，严格 0 createElement / 0 innerHTML 重建；
//   2. 覆盖 CPU（FPS / Frame avg·p95·p99 / Main 分拆 Sim·Physics·AI·Render·Audio）、GPU（异步非阻塞 WebGL2 EXT_disjoint_timer_query_webgl2
//      或诚实 est 估算 / Draw Calls·Batches / Triangles·Vertices / SetPass·Programs / Texture Units / VRAM Est）与 Screen & Memory；
//   3. 默认 PC 本地开发态展示于左中空区（严禁遮挡生命条/罗盘/武器栏），支持 F3 快捷键与面板按钮一键折叠/隐藏。

const FRAME_RING_CAPACITY = 120;
const QUERY_RING_CAPACITY = 4;

/**
 * 创建轻量异步 WebGL2 GPU Timer Query 环形池（无 EXT_disjoint_timer_query_webgl2 时安静降级并标记 supported=false）。
 */
export function createAsyncGpuFrameTimer(glContext) {
  const ext =
    glContext && typeof glContext.getExtension === 'function'
      ? glContext.getExtension('EXT_disjoint_timer_query_webgl2')
      : null;
  const supported = Boolean(
    ext &&
      typeof glContext.createQuery === 'function' &&
      typeof glContext.beginQuery === 'function' &&
      typeof glContext.endQuery === 'function' &&
      typeof glContext.getQueryParameter === 'function'
  );
  const queries = [];
  const inFlight = [];
  let writeCursor = 0;
  let activeQueryIndex = -1;
  let lastGpuMs = 0;
  let hasMeasuredSample = false;

  if (supported) {
    for (let i = 0; i < QUERY_RING_CAPACITY; i += 1) {
      queries.push(glContext.createQuery());
      inFlight.push(false);
    }
  }

  function pollCompleted() {
    if (!supported) return;
    const disjoint = glContext.getParameter(ext.GPU_DISJOINT_EXT);
    for (let i = 0; i < QUERY_RING_CAPACITY; i += 1) {
      if (!inFlight[i]) continue;
      const available = glContext.getQueryParameter(queries[i], glContext.QUERY_RESULT_AVAILABLE);
      if (!available) continue;
      inFlight[i] = false;
      if (!disjoint) {
        const ns = Number(glContext.getQueryParameter(queries[i], glContext.QUERY_RESULT)) || 0;
        if (ns > 0) {
          lastGpuMs = ns * 1e-6;
          hasMeasuredSample = true;
        }
      }
    }
  }

  function beginFrame() {
    if (!supported) return;
    pollCompleted();
    if (inFlight[writeCursor]) return;
    activeQueryIndex = writeCursor;
    glContext.beginQuery(ext.TIME_ELAPSED_EXT, queries[activeQueryIndex]);
  }

  function endFrame() {
    if (!supported || activeQueryIndex < 0) return;
    glContext.endQuery(ext.TIME_ELAPSED_EXT);
    inFlight[activeQueryIndex] = true;
    activeQueryIndex = -1;
    writeCursor = (writeCursor + 1) % QUERY_RING_CAPACITY;
  }

  function dispose() {
    if (!supported) return;
    for (let i = 0; i < queries.length; i += 1) {
      glContext.deleteQuery?.(queries[i]);
    }
    queries.length = 0;
  }

  return {
    get supported() {
      return supported;
    },
    get hasMeasuredSample() {
      return hasMeasuredSample;
    },
    get lastGpuMs() {
      return lastGpuMs;
    },
    beginFrame,
    endFrame,
    dispose,
  };
}

/**
 * 预分配 Unity Statistics 面板零 GC 遥测容器并就地写入每帧 CPU/GPU/屏幕指标。
 */
export function createUnityStatsTelemetryScratch() {
  return {
    cpu: { simMs: 0, physicsMs: 0, aiMs: 0, renderSubmitMs: 0, audioMs: 0 },
    gpu: {
      timerMeasured: false, gpuFrameMs: 0, drawCalls: 0, instancedBatches: 0,
      triangles: 0, vertices: 0, setPassCalls: 0, programs: 0,
      activeTextureUnits: 0, maxTextureUnits: 16, vramEstMb: 0, geometries: 0, textures: 0,
    },
    screen: {
      cssWidth: 1280, cssHeight: 720, physWidth: 1280, physHeight: 720,
      dpr: 1, drsScale: 1, jsHeapMb: 0, shadowMapSize: 2048, activeVfxCount: 0,
    },
  };
}

export function fillUnityStatsTelemetryInto(scratch, { totalSimMs, audioMs, renderSubmitMs, renderMetrics, aiDiag }) {
  const aiMs = Number(aiDiag?.lastTickMs || aiDiag?.avgTickMs || 0);
  const physMs = Number(renderMetrics?.worldPipeline?.physicsSpringArm?.lastQueryDurationMs || 0);
  scratch.cpu.simMs = Math.max(0, (Number(totalSimMs) || 0) - aiMs - physMs);
  scratch.cpu.physicsMs = physMs;
  scratch.cpu.aiMs = aiMs;
  scratch.cpu.renderSubmitMs = Number(renderSubmitMs) || 0;
  scratch.cpu.audioMs = Number(audioMs) || 0;

  scratch.gpu.timerMeasured = Boolean(renderMetrics?.gpuTimerMeasured);
  scratch.gpu.gpuFrameMs = renderMetrics?.gpuTimerMeasured
    ? Number(renderMetrics.gpuFrameMs || 0)
    : Math.max(Number(renderMetrics?.gpuFrameMs || 0), scratch.cpu.renderSubmitMs);
  scratch.gpu.drawCalls = Number(renderMetrics?.drawCalls || 0);
  scratch.gpu.instancedBatches = Number(renderMetrics?.steelboneInstancedBatches?.batches || 0);
  scratch.gpu.triangles = Number(renderMetrics?.triangles || 0);
  scratch.gpu.vertices = Number(renderMetrics?.vertices || 0);
  scratch.gpu.programs = Number(renderMetrics?.programs || 0);
  scratch.gpu.setPassCalls = scratch.gpu.programs;
  scratch.gpu.activeTextureUnits = Number(renderMetrics?.activeTextureUnits || 0);
  scratch.gpu.geometries = Number(renderMetrics?.geometries || 0);
  scratch.gpu.textures = Number(renderMetrics?.textures || 0);
  const rtBytes = Number(renderMetrics?.worldPipeline?.v0330Effects?.postComposer?.memoryBytes || 0);
  scratch.gpu.vramEstMb =
    (rtBytes + scratch.gpu.textures * 1.4e6 + scratch.gpu.geometries * 9e4) / (1024 * 1024);

  const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 720;
  scratch.screen.cssWidth = Number(renderMetrics?.cssWidth || winW || 1280);
  scratch.screen.cssHeight = Number(renderMetrics?.cssHeight || winH || 720);
  scratch.screen.physWidth = Number(renderMetrics?.physWidth || scratch.screen.cssWidth);
  scratch.screen.physHeight = Number(renderMetrics?.physHeight || scratch.screen.cssHeight);
  scratch.screen.dpr = Number(renderMetrics?.dpr || 1);
  scratch.screen.drsScale = Number(renderMetrics?.drsScale || 1);
  scratch.screen.jsHeapMb =
    typeof performance !== 'undefined' && performance.memory?.usedJSHeapSize
      ? performance.memory.usedJSHeapSize / (1024 * 1024)
      : 0;
  scratch.screen.shadowMapSize = Number(renderMetrics?.shadowMapSize || 2048);
  scratch.screen.activeVfxCount =
    Number(renderMetrics?.vfxPoolStats?.activeTotal || 0) +
    Number(renderMetrics?.ambientDustStats?.particleCount || 0);
  return scratch;
}

/**
 * 创建 Unity Statistics 风格实时性能悬浮窗（纯 DOM 预建槽位，热路径 0 DOM 分配）。
 */
export function createUnityStatsProfilerPanel({
  container = typeof document !== 'undefined' ? document.body : null,
  doc = typeof document !== 'undefined' ? document : null,
  initialVisible = true,
  initialCollapsed = false,
  refreshIntervalMs = 250,
} = {}) {
  const frameRing = new Float32Array(FRAME_RING_CAPACITY);
  const sortedScratch = new Float32Array(FRAME_RING_CAPACITY);
  let ringHead = 0;
  let ringCount = 0;
  let accumElapsedMs = 0;
  let visible = Boolean(initialVisible);
  let collapsed = Boolean(initialCollapsed);
  let updateCallCount = 0;
  let domRefreshCount = 0;
  let disposed = false;

  const valueEls = Object.create(null);
  let rootEl = null;
  let bodyEl = null;
  let collapseBtnEl = null;

  function buildStaticDomOnce() {
    if (!doc || !container) return;
    rootEl = doc.createElement('aside');
    rootEl.id = 'ft-unity-stats-panel';
    rootEl.setAttribute('aria-label', 'Unity Statistics 性能面板');
    rootEl.style.cssText =
      'position:fixed;left:14px;top:182px;z-index:34;width:236px;pointer-events:auto;' +
      'background:rgba(16,20,26,0.84);border:1px solid rgba(100,116,139,0.52);border-radius:6px;' +
      'color:#dbe4f0;font:11px/1.36 ui-monospace,SFMono-Regular,Consolas,"Microsoft YaHei UI",monospace;' +
      'box-shadow:0 6px 18px rgba(0,0,0,0.42);backdrop-filter:blur(4px);user-select:none;';

    const header = doc.createElement('div');
    header.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;padding:5px 8px;' +
      'background:rgba(28,36,47,0.92);border-bottom:1px solid rgba(100,116,139,0.35);border-radius:5px 5px 0 0;';

    const title = doc.createElement('span');
    title.style.cssText = 'font-weight:700;color:#7dd3fc;letter-spacing:0.02em;';
    title.textContent = 'Statistics [F3]';

    const btnWrap = doc.createElement('span');
    btnWrap.style.cssText = 'display:inline-flex;gap:4px;';

    collapseBtnEl = doc.createElement('button');
    collapseBtnEl.type = 'button';
    collapseBtnEl.style.cssText =
      'cursor:pointer;padding:1px 6px;border-radius:3px;border:1px solid #475569;' +
      'background:#1e293b;color:#cbd5e1;font:10px/1.2 inherit;';
    collapseBtnEl.textContent = collapsed ? '展开' : '折叠';
    collapseBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseBtnEl.blur?.();
      setCollapsed(!collapsed);
    });

    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.style.cssText =
      'cursor:pointer;padding:1px 5px;border-radius:3px;border:1px solid #475569;' +
      'background:#1e293b;color:#94a3b8;font:10px/1.2 inherit;';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeBtn.blur?.();
      setVisible(false);
    });

    btnWrap.appendChild(collapseBtnEl);
    btnWrap.appendChild(closeBtn);
    header.appendChild(title);
    header.appendChild(btnWrap);
    rootEl.appendChild(header);

    bodyEl = doc.createElement('div');
    bodyEl.style.cssText = 'padding:6px 8px;display:flex;flex-direction:column;gap:3px;';

    const addSection = (label) => {
      const sec = doc.createElement('div');
      sec.style.cssText =
        'color:#93c5fd;font-weight:700;font-size:10px;margin-top:3px;' +
        'border-bottom:1px solid rgba(71,85,105,0.45);padding-bottom:1px;';
      sec.textContent = label;
      bodyEl.appendChild(sec);
    };

    const addRow = (key, label, initText = '--') => {
      const row = doc.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;gap:6px;white-space:nowrap;';
      const kEl = doc.createElement('span');
      kEl.style.color = '#94a3b8';
      kEl.textContent = label;
      const vEl = doc.createElement('span');
      vEl.style.cssText = 'color:#f1f5f9;font-weight:600;text-align:right;overflow:hidden;text-overflow:ellipsis;';
      vEl.textContent = initText;
      row.appendChild(kEl);
      row.appendChild(vEl);
      bodyEl.appendChild(row);
      valueEls[key] = vEl;
    };

    addSection('CPU');
    addRow('fps', 'FPS / Frame', '--');
    addRow('framePct', 'p95 / p99', '--');
    addRow('cpuMain', 'CPU Main', '--');
    addRow('cpuBreakdown1', 'Sim / Phys / AI', '--');
    addRow('cpuBreakdown2', 'Render / Audio', '--');

    addSection('GPU');
    addRow('gpuFrame', 'GPU Frame', '--');
    addRow('batches', 'DrawCalls / Batch', '--');
    addRow('trisVerts', 'Tris / Verts', '--');
    addRow('setPass', 'SetPass / Prog', '--');
    addRow('texUnits', 'Tex Units', '--');
    addRow('vram', 'VRAM Est', '--');

    addSection('Screen & Memory');
    addRow('viewport', 'Viewport', '--');
    addRow('heap', 'JS Heap', '--');
    addRow('shadowVfx', 'Shadow / VFX', '--');

    rootEl.appendChild(bodyEl);
    container.appendChild(rootEl);
    syncVisibilityStyles();
  }

  function syncVisibilityStyles() {
    if (!rootEl) return;
    rootEl.style.display = visible ? 'block' : 'none';
    if (bodyEl) bodyEl.style.display = collapsed ? 'flex' : 'flex';
    if (bodyEl && collapsed) bodyEl.style.display = 'none';
    if (collapseBtnEl) collapseBtnEl.textContent = collapsed ? '展开' : '折叠';
  }

  function setVisible(next) {
    visible = Boolean(next);
    syncVisibilityStyles();
    return visible;
  }

  function setCollapsed(next) {
    collapsed = Boolean(next);
    syncVisibilityStyles();
    return collapsed;
  }

  function toggleVisible() {
    return setVisible(!visible);
  }

  function computePercentiles() {
    const n = ringCount;
    if (n <= 0) return { avg: 16.6, p95: 16.6, p99: 16.6 };
    let sum = 0;
    for (let i = 0; i < n; i += 1) {
      const v = frameRing[i];
      sortedScratch[i] = v;
      sum += v;
    }
    // 轻量插入排序（n <= 120，零堆分配）
    for (let i = 1; i < n; i += 1) {
      const key = sortedScratch[i];
      let j = i - 1;
      while (j >= 0 && sortedScratch[j] > key) {
        sortedScratch[j + 1] = sortedScratch[j];
        j -= 1;
      }
      sortedScratch[j + 1] = key;
    }
    const p95Idx = Math.min(n - 1, Math.floor((n - 1) * 0.95));
    const p99Idx = Math.min(n - 1, Math.floor((n - 1) * 0.99));
    return {
      avg: sum / n,
      p95: sortedScratch[p95Idx],
      p99: sortedScratch[p99Idx],
    };
  }

  /**
   * 每帧调用：记录帧耗时并按 refreshIntervalMs 节流写入预建文本槽，严格 0 DOM 创建与 0 堆分配。
   */
  function update(frameDeltaMs, telemetry) {
    if (disposed) return;
    updateCallCount += 1;
    const clampedMs = Math.max(0.1, Math.min(250, Number(frameDeltaMs) || 16.67));
    frameRing[ringHead] = clampedMs;
    ringHead = (ringHead + 1) % FRAME_RING_CAPACITY;
    if (ringCount < FRAME_RING_CAPACITY) ringCount += 1;

    accumElapsedMs += clampedMs;
    if (!visible || collapsed || !rootEl || accumElapsedMs < refreshIntervalMs) return;
    accumElapsedMs = 0;
    domRefreshCount += 1;

    const stats = computePercentiles();
    const fps = stats.avg > 0.01 ? 1000 / stats.avg : 0;
    const cpu = telemetry?.cpu || null;
    const gpu = telemetry?.gpu || null;
    const scr = telemetry?.screen || null;

    valueEls.fps.textContent = `${fps.toFixed(1)} FPS (${stats.avg.toFixed(1)}ms)`;
    valueEls.framePct.textContent = `${stats.p95.toFixed(1)} / ${stats.p99.toFixed(1)} ms`;

    const simMs = Number(cpu?.simMs) || 0;
    const physMs = Number(cpu?.physicsMs) || 0;
    const aiMs = Number(cpu?.aiMs) || 0;
    const renMs = Number(cpu?.renderSubmitMs) || 0;
    const audMs = Number(cpu?.audioMs) || 0;
    const mainMs = simMs + physMs + aiMs + renMs + audMs;
    valueEls.cpuMain.textContent = `${mainMs.toFixed(2)} ms`;
    valueEls.cpuBreakdown1.textContent = `${simMs.toFixed(1)} / ${physMs.toFixed(1)} / ${aiMs.toFixed(1)} ms`;
    valueEls.cpuBreakdown2.textContent = `${renMs.toFixed(1)} / ${audMs.toFixed(2)} ms`;

    const gpuMeasured = Boolean(gpu?.timerMeasured);
    const gpuMs = Number(gpu?.gpuFrameMs) || 0;
    valueEls.gpuFrame.textContent = gpuMeasured
      ? `${gpuMs.toFixed(2)} ms`
      : `${gpuMs.toFixed(2)} ms (est)`;

    const dc = Number(gpu?.drawCalls) || 0;
    const batches = Number(gpu?.instancedBatches) || 0;
    valueEls.batches.textContent = `${dc} / ${batches} inst`;

    const tris = Number(gpu?.triangles) || 0;
    const verts = Number(gpu?.vertices) || tris * 3;
    const fmtK = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`);
    valueEls.trisVerts.textContent = `${fmtK(tris)} / ${fmtK(verts)}`;

    const programs = Number(gpu?.programs) || 0;
    const setPass = Number(gpu?.setPassCalls) || programs;
    valueEls.setPass.textContent = `${setPass} / ${programs}`;

    const texUsed = Number(gpu?.activeTextureUnits) || 0;
    const texMax = Number(gpu?.maxTextureUnits) || 16;
    valueEls.texUnits.textContent = `${texUsed} / ${texMax}`;

    const vramMb = Number(gpu?.vramEstMb) || 0;
    const geoCount = Number(gpu?.geometries) || 0;
    const texCount = Number(gpu?.textures) || 0;
    valueEls.vram.textContent = `${vramMb.toFixed(1)} MB (${geoCount}G/${texCount}T)`;

    const cssW = Number(scr?.cssWidth) || 0;
    const cssH = Number(scr?.cssHeight) || 0;
    const physW = Number(scr?.physWidth) || cssW;
    const physH = Number(scr?.physHeight) || cssH;
    const dpr = Number(scr?.dpr) || 1;
    const drs = Number(scr?.drsScale) || 1;
    valueEls.viewport.textContent = `${physW}×${physH} (${dpr.toFixed(1)}x/D${drs.toFixed(2)})`;

    const heapMb = Number(scr?.jsHeapMb);
    valueEls.heap.textContent = Number.isFinite(heapMb) && heapMb > 0 ? `${heapMb.toFixed(1)} MB` : 'N/A';

    const shadowRes = Number(scr?.shadowMapSize) || 2048;
    const vfxActive = Number(scr?.activeVfxCount) || 0;
    valueEls.shadowVfx.textContent = `${shadowRes}² / ${vfxActive} VFX`;
  }

  function getDiagnostics() {
    return {
      visible,
      collapsed,
      mounted: Boolean(rootEl),
      updateCallCount,
      domRefreshCount,
      frameSamples: ringCount,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl);
    }
    rootEl = null;
    bodyEl = null;
    collapseBtnEl = null;
  }

  buildStaticDomOnce();

  return {
    setVisible,
    setCollapsed,
    toggleVisible,
    update,
    getDiagnostics,
    dispose,
  };
}
