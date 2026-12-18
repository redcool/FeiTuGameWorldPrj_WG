// Decision89V0510Sh16AndPmremIbl.test.mjs — 决策 #89 Wave 2A（FeiTuGameWorld v0.5.1.0）全局 SH16/SH9 Ambient Probe + 双份昼夜 PMREM IBL + 室内/地下室局部探针盒专项回归单测。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../vendor/three/three.module.js';

import { createThreeSkyAndProbeAdapter } from '@ft/engine/rendering/sky/ThreeSkyAndProbeAdapter.js';
import { createFtConsoleCommandRouter } from '@ft/engine/profiler/FtConsoleCommandRouter.js';
import { createRenderDebugInspectorPanel } from '@ft/engine/editor/RenderDebugInspectorPanel.js';
import { createFtPbrAndAnimIntegration } from '../src/render/FtPbrAndAnimIntegration.js';
import {
  STEELBONE_LOCAL_SH_PRESETS,
  buildSteelboneLocalProbeBoxSpecs,
  createSteelboneAmbientIblController,
} from '../src/render/SteelboneAmbientIblController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function createMockGpuThreeAndRenderer() {
  let createdTargets = 0;
  let disposedTargets = 0;
  let generatorDisposed = 0;

  class MockPmremGenerator {
    constructor() {}
    compileCubemapShader() {}
    fromScene() {
      createdTargets += 1;
      const tex = { isTexture: true, isMockPmrem: true, id: createdTargets };
      return {
        texture: tex,
        dispose() {
          disposedTargets += 1;
        },
      };
    }
    dispose() {
      generatorDisposed += 1;
    }
  }

  const mockThree = {
    ...THREE,
    PMREMGenerator: MockPmremGenerator,
  };
  const mockRenderer = {
    render() {},
    getContext() {
      return {};
    },
    domElement: null,
  };
  return {
    mockThree,
    mockRenderer,
    getCounts: () => ({ createdTargets, disposedTargets, generatorDisposed }),
  };
}

test('TC-V0510-01 默认 SH16_Radiance + 热切 SH9/Off + 旧 HemisphereLight 严格归 0 防双加抬灰', () => {
  const { mockThree, mockRenderer } = createMockGpuThreeAndRenderer();
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.45, metalness: 0.7 })
  );
  scene.add(mesh);

  const hemi = new THREE.HemisphereLight(0xcde4fa, 0x5c5346, 0.88);
  const basementHemi = new THREE.HemisphereLight(0x8cb4db, 0x665240, 0.96);
  const ftPbr = createFtPbrAndAnimIntegration({ THREE, renderer: mockRenderer, scene });
  ftPbr.upgradeSubtreeToFtPbr(scene, 'test_box');

  const skyAndProbes = createThreeSkyAndProbeAdapter({
    THREE: mockThree,
    scene,
    renderer: mockRenderer,
    probeOptions: { pmremFaceSize: 128 },
  });
  const ctrl = createSteelboneAmbientIblController({
    scene,
    renderer: mockRenderer,
    skyAndProbes,
    pbrAdapter: ftPbr.pbrAdapter,
    hemisphereLight: hemi,
    basementHemiLight: basementHemi,
    initialHour: 11.0,
  });

  const diag = ctrl.getDiagnostics();
  assert.equal(diag.shMode, 'SH16_Radiance', '室外默认必须启用 SH16_Radiance');
  assert.equal(diag.shIntensity, 1.0);
  assert.equal(diag.iblIntensity, 1.2, '白天 11:00 默认 PMREM IBL 亮度必须为 1.20');
  assert.equal(diag.hasSceneEnvironment, true, 'scene.environment 必须非空（挂载双份常驻 PMREM）');
  assert.equal(hemi.intensity, 0, '启用 SH16 后旧 HemisphereLight 必须严格归 0');
  assert.equal(basementHemi.intensity, 0, '启用 SH16 后地下室旧 HemisphereLight 必须严格归 0');

  // 热切 SH9 与 Off
  assert.equal(ctrl.setShMode('9'), 'SH9_Irradiance');
  assert.equal(ftPbr.pbrAdapter.getAmbientShDiagnostics().shMode, 'SH9_Irradiance');
  assert.equal(ctrl.setShMode('off'), 'off');
  assert.equal(ftPbr.pbrAdapter.getAmbientShDiagnostics().shMode, 'off');
  assert.equal(ctrl.setShMode('16'), 'SH16_Radiance');

  // 4 昼夜锚点（黎明/正午/黄昏/深夜）切换与持续帧更新严守 hemi === 0
  for (const hr of [6.0, 12.0, 18.0, 0.0]) {
    ctrl.update({ hour: hr, isInterior: false, inBasement: false });
    assert.equal(hemi.intensity, 0);
  }

  ctrl.dispose();
  skyAndProbes.dispose();
  ftPbr.dispose();
});

test('TC-V0510-02 双份昼夜 PMREM 反射探针 4 轮重建/销毁严格 +0/+0 显存不泄漏', () => {
  const { mockThree, mockRenderer, getCounts } = createMockGpuThreeAndRenderer();
  for (let round = 0; round < 4; round += 1) {
    const scene = new THREE.Scene();
    const skyAndProbes = createThreeSkyAndProbeAdapter({
      THREE: mockThree,
      scene,
      renderer: mockRenderer,
      probeOptions: { pmremFaceSize: 128 },
    });
    const ctrl = createSteelboneAmbientIblController({
      scene,
      renderer: mockRenderer,
      skyAndProbes,
      initialHour: 11.0,
    });
    assert.ok(scene.environment, `第 ${round + 1} 轮 scene.environment 必须非空`);
    ctrl.dispose();
    skyAndProbes.dispose();
  }
  const counts = getCounts();
  assert.ok(counts.createdTargets >= 8, `4 轮应至少烘焙 8 个双份 PMREM 目标，实测 ${counts.createdTargets}`);
  assert.equal(
    counts.createdTargets - counts.disposedTargets,
    0,
    `4 轮 PMREM 目标净泄漏必须为 0，实测 created=${counts.createdTargets}, disposed=${counts.disposedTargets}`
  );
});

test('TC-V0510-03 B01~B04 室内 + B01 20m 地下室局部探针盒（2份 daySh/nightSh）注册与地下室 IBL [0.45,0.55]', () => {
  const specs = buildSteelboneLocalProbeBoxSpecs();
  const ids = specs.map((s) => s.id);
  for (const reqId of [
    'local_sh_probe_B01',
    'local_sh_probe_B02',
    'local_sh_probe_B03',
    'local_sh_probe_B04',
    'local_sh_probe_B01_basement_20m',
  ]) {
    assert.equal(ids.includes(reqId), true, `必须注册局部探针盒 ${reqId}`);
  }
  for (const s of specs) {
    assert.equal(s.shSlotCount, 2, `${s.id} 必须为 2 份（daySh/nightSh）`);
  }

  const { mockThree, mockRenderer } = createMockGpuThreeAndRenderer();
  const scene = new THREE.Scene();
  const skyAndProbes = createThreeSkyAndProbeAdapter({
    THREE: mockThree,
    scene,
    renderer: mockRenderer,
  });
  const ftPbr = createFtPbrAndAnimIntegration({ THREE, renderer: mockRenderer, scene });
  const ctrl = createSteelboneAmbientIblController({
    scene,
    renderer: mockRenderer,
    skyAndProbes,
    pbrAdapter: ftPbr.pbrAdapter,
    initialHour: 11.0,
  });

  // 进入 B01 20m 地下室：切换至地下室局部探针盒，IBL 自动落于 [0.45, 0.55]
  const baseDiag = ctrl.update({ hour: 11.0, isInterior: true, activeBuildingId: 'B01', inBasement: true });
  assert.equal(baseDiag.activeLocalProbeId, 'local_sh_probe_B01_basement_20m');
  assert.ok(
    baseDiag.iblIntensity >= 0.45 && baseDiag.iblIntensity <= 0.55,
    `地下室局部探针盒 iblIntensity 必须在 [0.45, 0.55]，实测 ${baseDiag.iblIntensity}`
  );

  // 返回室外：恢复白天 1.20
  const outDiag = ctrl.update({ hour: 11.0, isInterior: false, activeBuildingId: null, inBasement: false });
  assert.equal(outDiag.activeLocalProbeId, null);
  assert.equal(outDiag.iblIntensity, 1.2);
  assert.equal(STEELBONE_LOCAL_SH_PRESETS.basementArena.iblIntensityDay, 0.48);

  ctrl.dispose();
  skyAndProbes.dispose();
  ftPbr.dispose();
});

test('TC-V0510-04 控制台 r.ShMode/r.ShIntensity/r.IblIntensity + RenderDebugInspectorPanel 联动 + KISS <=450L + v0.5.1.0 封版一致性', () => {
  const { mockThree, mockRenderer } = createMockGpuThreeAndRenderer();
  const scene = new THREE.Scene();
  const skyAndProbes = createThreeSkyAndProbeAdapter({
    THREE: mockThree,
    scene,
    renderer: mockRenderer,
  });
  const ftPbr = createFtPbrAndAnimIntegration({ THREE, renderer: mockRenderer, scene });
  const ctrl = createSteelboneAmbientIblController({
    scene,
    renderer: mockRenderer,
    skyAndProbes,
    pbrAdapter: ftPbr.pbrAdapter,
  });

  const router = createFtConsoleCommandRouter({
    skyAndProbes: ctrl,
    pbrAdapter: ftPbr.pbrAdapter,
  });
  assert.equal(router.exec('r.ShMode 9').value, 'SH9_Irradiance');
  assert.equal(router.exec('r.ShMode off').value, 'off');
  assert.equal(router.exec('r.ShMode 16').value, 'SH16_Radiance');
  assert.equal(router.exec('r.ShIntensity 1.45').value, 1.45);
  assert.equal(router.exec('r.IblIntensity 0.00').value, 0);
  assert.equal(scene.environmentIntensity, 0);
  assert.equal(router.exec('r.IblIntensity 1.20').value, 1.2);
  assert.equal(scene.environmentIntensity, 1.2);

  const panel = createRenderDebugInspectorPanel({
    skyAndProbes: ctrl,
    pbrAdapter: ftPbr.pbrAdapter,
    scene,
    renderer: mockRenderer,
    visible: false,
  });
  panel.setParam('shMode', '9');
  assert.equal(ctrl.getDiagnostics().shMode, 'SH9_Irradiance');
  panel.setParam('iblIntensity', 1.35);
  assert.equal(scene.environmentIntensity, 1.35);
  panel.dispose();

  // KISS <= 450L + 0 空 catch + 0 AdditiveBlending
  const ctrlSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SteelboneAmbientIblController.js'), 'utf8');
  assert.ok(ctrlSrc.split(/\r?\n/).length <= 450, 'SteelboneAmbientIblController.js 必须 <= 450L');
  assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(ctrlSrc), false, '严禁空 catch');
  assert.equal(ctrlSrc.includes('AdditiveBlending'), false, '严禁硬件 AdditiveBlending');

  // v0.5.1.0 版本一致性与 bat CRLF/无 BOM/无盘符
  const pkg = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  const deps = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'assets.deps.json'), 'utf8'));
  assert.equal(pkg.version, '0.5.1.0');
  assert.equal(deps.version, '0.5.1.0');
  for (const batName of ['startGame.bat', 'startEditor.bat']) {
    const buf = fs.readFileSync(path.join(PROJECT_ROOT, batName));
    const txt = buf.toString('utf8');
    assert.equal(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, false, `${batName} 禁 BOM`);
    assert.equal(/(?<!\r)\n/.test(txt), false, `${batName} 必须纯 CRLF`);
    assert.equal(/[A-Za-z]:\\/.test(txt), false, `${batName} 严禁硬编码盘符`);
    assert.ok(txt.includes('v0.5.1.0'), `${batName} 必须标注 v0.5.1.0`);
  }

  ctrl.dispose();
  skyAndProbes.dispose();
  ftPbr.dispose();
});
