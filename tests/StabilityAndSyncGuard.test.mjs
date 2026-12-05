// StabilityAndSyncGuard.test.mjs — 验证 T-20261205-023 / T-20261204-003 稳定性、相对路径与 FTCommonTools v0.0.1.9 同步基线。

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { createWindowInputGuard } from '../src/core/WindowInputGuard.js';
import { createDeterministicRandomGenerator } from '../vendor/FTCommonTools/core-math/DeterministicRandomGenerator.js';
import { createAlignedStructLayout } from '../vendor/FTCommonTools/data-memory/AlignedStructLayout.js';
import { createResourceRegistry } from '../vendor/FTCommonTools/data-memory/ResourceRegistry.js';
import {
  WORLD_STREAMING_GRID_MODES,
  createWorldStreamingConfig,
  planQuad2x2StreamingDelta,
} from '../vendor/FTCommonTools/world-streaming/WorldStreamingMath.js';

const testDirectory = fileURLToPath(new URL('./', import.meta.url));
const projectRoot = path.resolve(testDirectory, '..');

function createMockEventTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    dispatch(type) {
      for (const listener of listeners.get(type) || []) {
        listener();
      }
    },
  };
}

test('WindowInputGuard 在 window blur、visibilitychange(hidden) 与 pointercancel 时彻底清空卡键与拖拽态', () => {
  const inputGuard = createWindowInputGuard();
  const mockWindow = createMockEventTarget();
  const mockDocument = Object.assign(createMockEventTarget(), { hidden: false });
  const unbind = inputGuard.bindWindowFocusGuards(mockWindow, mockDocument);

  // 1) 模拟玩家按住 W + D 移动并触发翻滚 + 右键拖拽视角后 Alt+Tab 失焦
  inputGuard.handleKeyDown('KeyW');
  inputGuard.handleKeyDown('KeyD');
  inputGuard.handleKeyDown('Space');
  inputGuard.isOrbitDragging = true;

  assert.deepEqual(inputGuard.readLocalDirectionalAxes(), { localRight: 1, localForward: 1 });
  assert.equal(inputGuard.edgePressQueue.rollPressed, true);
  assert.equal(inputGuard.isOrbitDragging, true);

  mockWindow.dispatch('blur');
  assert.equal(inputGuard.heldKeyCodes.size, 0, 'window blur 后必须清空全部按住键');
  assert.deepEqual(inputGuard.readLocalDirectionalAxes(), { localRight: 0, localForward: 0 });
  assert.equal(inputGuard.edgePressQueue.rollPressed, false, 'window blur 后必须清空待消费边缘按键');
  assert.equal(inputGuard.isOrbitDragging, false, 'window blur 后必须释放鼠标视角拖拽');
  assert.equal(inputGuard.lastClearReason, 'window_blur');

  // 2) 模拟切标签页（document.hidden = true）防卡键；切回前台（hidden = false）不误清
  inputGuard.handleKeyDown('KeyA');
  mockDocument.hidden = false;
  mockDocument.dispatch('visibilitychange');
  assert.equal(inputGuard.heldKeyCodes.has('KeyA'), true, '前台可见态不应误清按键');

  mockDocument.hidden = true;
  mockDocument.dispatch('visibilitychange');
  assert.equal(inputGuard.heldKeyCodes.size, 0, '后台隐藏态必须清空按键防卡键');
  assert.equal(inputGuard.lastClearReason, 'visibility_hidden');

  // 3) 模拟系统打断 pointercancel
  inputGuard.handleKeyDown('KeyS');
  inputGuard.isOrbitDragging = true;
  mockWindow.dispatch('pointercancel');
  assert.equal(inputGuard.heldKeyCodes.size, 0);
  assert.equal(inputGuard.isOrbitDragging, false);
  assert.equal(inputGuard.lastClearReason, 'pointer_cancel');

  unbind();
});

test('src/main.js 已接入 WindowInputGuard 与 expand 视口模式（防止竖屏/SteamDeck 拉伸）', async () => {
  const mainSource = await readFile(path.join(projectRoot, 'src/main.js'), 'utf8');
  assert.ok(mainSource.includes('createWindowInputGuard'), 'main.js 必须使用 WindowInputGuard');
  assert.ok(mainSource.includes('bindWindowFocusGuards(window, document)'), 'main.js 必须绑定失焦与切页防卡键');
  assert.ok(mainSource.includes("mode: 'expand'"), "ViewportListener 应使用合法 mode: 'expand'");
});

test('tools/export-synty-assets.mjs 与 sync-common-tools.mjs 无硬编码绝对盘符路径且清单校验通过', async () => {
  // 匹配 Windows 盘符绝对路径（如 C:\ 或 H:/），避免误匹配 http:// 协议前缀
  const driveLetterPattern = /(?:^|['"`\s])[A-Za-z]:[\\/]/;
  for (const relativeScript of ['tools/export-synty-assets.mjs', 'tools/sync-common-tools.mjs', 'tools/dev-server.mjs']) {
    const scriptContent = await readFile(path.join(projectRoot, relativeScript), 'utf8');
    assert.equal(
      driveLetterPattern.test(scriptContent),
      false,
      `${relativeScript} 不得硬编码 Windows 盘符绝对路径`
    );
  }

  const output = execFileSync(
    process.execPath,
    [path.join(projectRoot, 'tools/export-synty-assets.mjs'), '--validate-only'],
    { encoding: 'utf8' }
  );
  assert.ok(output.includes('清单校验通过'), `期望校验通过提示，实际输出: ${output}`);
});

test('FTCommonTools v0.0.1.9 全部 12 个运行期模块已同步且 core-math / data-memory / quad2x2 可正常调用', () => {
  const requiredModules = [
    'anim-texture',
    'audio-mixer',
    'core-math',
    'csv-binary-table',
    'data-memory',
    'floating-joystick',
    'input-actions',
    'procedural-audio',
    'responsive-viewport',
    'static-dev-server',
    'structured-logger',
    'world-streaming',
  ];
  for (const moduleName of requiredModules) {
    assert.ok(
      existsSync(path.join(projectRoot, 'vendor/FTCommonTools', moduleName)),
      `缺少同步模块 vendor/FTCommonTools/${moduleName}`
    );
  }

  // 验证 M1.1 core-math 确定性 PRNG
  const rngA = createDeterministicRandomGenerator(20261205);
  const rngB = createDeterministicRandomGenerator(20261205);
  assert.equal(rngA.nextFloat(), rngB.nextFloat());

  // 验证 M1.1 world-streaming 田字 2x2 最多 4 块规划
  const quadConfig = createWorldStreamingConfig({
    chunkSizeMeters: 100,
    gridMode: WORLD_STREAMING_GRID_MODES.QUAD_2X2,
    minChunkX: -2,
    maxChunkX: 2,
    minChunkZ: -2,
    maxChunkZ: 2,
  });
  const quadPlan = planQuad2x2StreamingDelta(
    { x: 65, y: 0, z: 65 },
    { chunkX: 0, chunkZ: 0 },
    new Set(),
    null,
    quadConfig
  );
  assert.equal(quadPlan.chunksToLoad.length, 4, '田字 2x2 流式窗口必须精确维持 4 个区块');

  // 验证 M1.2 data-memory 16 字节对齐布局与资源注册表
  const layout = createAlignedStructLayout([
    { name: 'worldPosAndScale', type: 'vec4' },
    { name: 'stateFlags', type: 'vec4' },
  ]);
  assert.equal(layout.strideBytes % 16, 0, 'GPU 结构体步长必须满足 16 字节对齐');

  const registry = createResourceRegistry({ maxUnreferencedEntries: 8 });
  assert.equal(typeof registry.acquireAsync, 'function');
  assert.equal(typeof registry.releaseByTag, 'function');
  assert.equal(typeof registry.evictUnusedByLru, 'function');
});
