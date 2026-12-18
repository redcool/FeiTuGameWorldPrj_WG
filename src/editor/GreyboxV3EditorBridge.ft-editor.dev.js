// GreyboxV3EditorBridge.ft-editor.dev.js — 白模沙盒开发态 FTEditor 按需挂载桥（--release 发包 0 B 物理剥离）。
// GB-05：严格透传 threeScene / threeCamera / canvas / enableUnityWorkspace 与实时渲染统计更新口，支持暂停单栋点选写回。
import { mountFtDevToolsDefault } from '@ft/engine/editor/mountFtDevToolsDefault.js';

export function mountGreyboxV3DevEditor({
  THREE,
  scene,
  camera,
  renderer,
  physicsWorld = null,
  timeManager = null,
  cameraRig = null,
  sunLight = null,
  ambientLight = null,
  onPauseChange = null,
}) {
  let handle = null;
  handle = mountFtDevToolsDefault({
    isDev: true,
    autoMount: true,
    initialDrawerOpen: false,
    enableUnityWorkspace: true,
    THREE,
    threeScene: scene,
    threeCamera: camera,
    canvas: renderer?.domElement || null,
    physicsWorld,
    timeManager,
    cameraRig,
    sunLight,
    ambientLight,
    initialPaused: false,
    initialOutlinerOpen: false,
    initialInspectorOpen: false,
    initialAutoCollapsed: false,
    initialCameraControlMode: 'unity',
    inspectorTopOffsetPx: 74,
    statisticsTitle: 'FT Statistics · Steelbone v3 Greybox',
    onPauseChange: (isPaused) => {
      if (isPaused) {
        handle?.unityWorkspace?.setWorkspaceVisible?.(true);
        handle?.statisticsOverlay?.setCollapsed?.(true);
      } else {
        handle?.unityWorkspace?.setWorkspaceVisible?.(false);
      }
      onPauseChange?.(Boolean(isPaused));
    },
  });
  return handle;
}
