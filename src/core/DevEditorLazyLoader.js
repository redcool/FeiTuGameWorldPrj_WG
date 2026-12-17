// DevEditorLazyLoader.js — 严格受 window.__FT_RELEASE_BUNDLE__ 守卫的开发态 FTEditor 按需加载器（<= 100L）。
// 职责：隔离开发态编辑器动态加载、URL 开关与 F1 单口唤醒，确保离线发布包 0-404 且主输入编排器严守 KISS <= 400L。

export function createDevEditorLazyLoader({
  windowObj = null,
  documentObj = null,
  bootUrlParams = null,
  simulation,
  sceneRenderer,
  playerInput,
  touchOverlay,
  timeManager = null,
  getDeclarativeConfigs = () => null,
  waitForDeclarativeConfigs = async () => null,
} = {}) {
  const isReleaseBundle =
    Boolean(windowObj?.__FT_RELEASE_BUNDLE__ === true) ||
    Boolean(documentObj?.querySelector?.('script[type="importmap"]')?.textContent?.includes('./_ft_engine/'));
  const isLocalDevHost =
    !isReleaseBundle &&
    Boolean(windowObj) &&
    ['127.0.0.1', 'localhost', '::1'].includes(String(windowObj.location?.hostname || '').toLowerCase());
  const isNarrowMobileViewport = Boolean(windowObj && windowObj.innerWidth <= 860);
  const isDualGameWindow = Boolean(bootUrlParams?.get('dualRole') === 'game');
  const hasExplicitEditorUrlFlag = Boolean(
    bootUrlParams && (bootUrlParams.get('ftEditor') === '1' || bootUrlParams.get('editor') === '1')
  );
  const hasNoEditorFlag = Boolean(
    (bootUrlParams && ['editor', 'ftEditor'].some((k) => bootUrlParams.get(k) === '0')) ||
      bootUrlParams?.get('clean') === '1' ||
      bootUrlParams?.get('noEditor') === '1'
  );
  const hasNoStatsFlag = Boolean(
    bootUrlParams && (bootUrlParams.get('stats') === '0' || bootUrlParams.get('clean') === '1')
  );

  let devEditorHandle = null;
  let devEditorLoadingPromise = null;

  async function ensureDevEditorMounted(autoOpen = true, mode = 'workbench') {
    if (windowObj?.__FT_RELEASE_BUNDLE__ === true || !isLocalDevHost) return null;
    if (devEditorHandle) {
      if (mode === 'workbench' && (devEditorHandle.mode === 'playtest-dock' || devEditorHandle.mode === 'dev-resident')) {
        await devEditorHandle.mountFullWorkbench?.();
        return devEditorHandle;
      }
      if (autoOpen) await devEditorHandle.mountNow();
      return devEditorHandle;
    }
    if (!devEditorLoadingPromise) {
      devEditorLoadingPromise = (async () => {
        if (windowObj?.__FT_RELEASE_BUNDLE__ === true) return null;
        const configs = getDeclarativeConfigs() || (await waitForDeclarativeConfigs());
        const mod = await import('../editor/FeiTuEditorHost.ft-editor.dev.js');
        devEditorHandle = await mod.bootstrapFeiTuEditorDevHost({
          simulation,
          sceneRenderer,
          configs,
          playerInput,
          touchOverlay,
          timeManager,
          dualWindowRole: 'game',
          autoOpen,
          mode,
        });
        if (hasNoStatsFlag && devEditorHandle?.statisticsOverlay?.setVisible) {
          devEditorHandle.statisticsOverlay.setVisible(false);
        }
        return devEditorHandle;
      })().catch(() => {
        devEditorLoadingPromise = null;
        return null;
      });
    }
    return devEditorLoadingPromise;
  }

  if (isLocalDevHost && windowObj) {
    const animEditorBtn = documentObj?.getElementById?.('btn-open-anim-editor');
    if (animEditorBtn) {
      animEditorBtn.addEventListener('click', () => {
        windowObj.open(['.', 'tools', 'anim-blend-editor.html'].join('/'), '_blank', 'noopener');
      });
    }
    if (hasExplicitEditorUrlFlag) {
      ensureDevEditorMounted(true, 'workbench');
    } else if (isDualGameWindow) {
      // 双屏主游戏窗：保持纯净 3D 视口（隐藏编辑抽屉），仅挂轻量 DualWindowEditorBridge 实时接收副屏 Editor 同步
      ensureDevEditorMounted(false, 'dual-game-sync');
    } else if (!isNarrowMobileViewport && !hasNoEditorFlag) {
      ensureDevEditorMounted(true, 'dev-resident');
    }
    windowObj.addEventListener('keydown', (event) => {
      if (event.key === 'F1') {
        event.preventDefault();
        if (!devEditorHandle) ensureDevEditorMounted(true, 'dev-resident');
      }
    });
  }

  return {
    ensureDevEditorMounted,
    getDevEditorHandle: () => devEditorHandle,
  };
}
