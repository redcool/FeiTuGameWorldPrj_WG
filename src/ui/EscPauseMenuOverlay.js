// EscPauseMenuOverlay.js — 废土中的正义 v0.4.2.0 全平台 ESC 暂停菜单（FtTime 驱动，零 backdrop-filter，<= 140L）。
// 铁律：仅在游玩暂停态（esc_menu/modal 且非 editor_pause）显示，与 PauseBoxBlurPass（BoxBlur+Vignette）同步淡入；
// FTEditor 暂停排障态严格隐藏本菜单且 0 模糊豁免。

export function createEscPauseMenuOverlay({
  documentObj = typeof document !== 'undefined' ? document : null,
  timeManager = null,
  onResume = null,
  onQuickSave = null,
  onQuickLoad = null,
  onToggleFeelPreset = null,
} = {}) {
  let rootEl = null;
  let statusEl = null;
  let visible = false;
  let disposed = false;

  function syncVisibility() {
    if (!rootEl || !timeManager) return;
    const shouldShow = Boolean(timeManager.hasPauseReason?.('esc_menu') && !timeManager.isEditorPaused?.());
    visible = shouldShow;
    rootEl.style.display = shouldShow ? 'flex' : 'none';
    rootEl.setAttribute('data-esc-pause-visible', shouldShow ? 'true' : 'false');
    if (statusEl && shouldShow) {
      statusEl.textContent = `暂停原因：${(timeManager.getPauseReasons?.() || []).join(', ') || 'esc_menu'}`;
    }
  }

  function mount(host = documentObj?.body) {
    if (!documentObj || !host || rootEl || disposed) return false;
    rootEl = documentObj.createElement('div');
    rootEl.id = 'esc-pause-overlay';
    rootEl.setAttribute('data-esc-pause-menu', '1');
    rootEl.setAttribute('data-esc-pause-visible', 'false');
    rootEl.className = 'esc-pause-overlay';
    rootEl.style.display = 'none';

    const card = documentObj.createElement('div');
    card.className = 'esc-pause-card';

    const title = documentObj.createElement('h2');
    title.className = 'esc-pause-title';
    title.textContent = '行动暂停 · 钢骨村';
    card.appendChild(title);

    const sub = documentObj.createElement('p');
    sub.className = 'esc-pause-subtitle';
    sub.textContent = '按 ESC 或点击下方继续返回战斗 · 点击 3D 画布即可锁定鼠标直控视角';
    card.appendChild(sub);

    statusEl = documentObj.createElement('div');
    statusEl.className = 'esc-pause-status';
    statusEl.textContent = 'PAUSE · FtTime = 0.00';
    card.appendChild(statusEl);

    const btnGrid = documentObj.createElement('div');
    btnGrid.className = 'esc-pause-actions';
    const addBtn = (id, label, primary, handler) => {
      const btn = documentObj.createElement('button');
      btn.type = 'button';
      btn.id = id;
      btn.className = primary ? 'esc-pause-btn is-primary' : 'esc-pause-btn';
      btn.textContent = label;
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        handler?.();
      });
      btnGrid.appendChild(btn);
      return btn;
    };

    addBtn('btn-esc-resume', '继续行动 [ESC]', true, () => {
      timeManager?.resumeFromEscPause?.();
      onResume?.();
    });
    addBtn('btn-esc-save', '快速存档 [F5]', false, () => onQuickSave?.());
    addBtn('btn-esc-load', '读取存档 [F9]', false, () => onQuickLoad?.());
    addBtn('btn-esc-feel', '切换手感预设（魂系 / 战术）', false, () => {
      const next = onToggleFeelPreset?.();
      if (statusEl && next?.presetId) statusEl.textContent = `手感预设已切换：${next.presetId}`;
    });

    card.appendChild(btnGrid);
    rootEl.appendChild(card);
    host.appendChild(rootEl);
    syncVisibility();
    return true;
  }

  const unsub = timeManager?.subscribe ? timeManager.subscribe(() => syncVisibility()) : null;

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsub?.();
    if (rootEl && rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
    rootEl = null;
    statusEl = null;
    visible = false;
  }

  return {
    mount,
    syncVisibility,
    isVisible: () => visible,
    dispose,
  };
}
