// StabilityAndSyncGuard.test.mjs — 验证 T-20261205-023 / T-20261204-003 稳定性、相对路径与 FTCommonTools v0.0.1.9 同步基线。

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { createWindowInputGuard } from '../src/core/WindowInputGuard.js';
import {
  STANDARD_SOCKET_SPECS,
  createSocketMatrixBuffer,
} from '@ft/common/anim-texture/SocketRegistry.js';
import { createBoneSpringChainSolver } from '@ft/common/anim-texture/BoneSpringPhysics.js';
import { createDeterministicRandomGenerator } from '@ft/common/core-math/DeterministicRandomGenerator.js';
import { createAlignedStructLayout } from '@ft/common/data-memory/AlignedStructLayout.js';
import { createResourceRegistry } from '@ft/common/data-memory/ResourceRegistry.js';
import {
  WORLD_STREAMING_GRID_MODES,
  createWorldStreamingConfig,
  planQuad2x2StreamingDelta,
} from '@ft/common/world-streaming/WorldStreamingMath.js';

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

  // 1) 模拟玩家按住 W + D 移动并短按松开 Space 触发翻滚 + 右键拖拽视角后 Alt+Tab 失焦
  inputGuard.handleKeyDown('KeyW', 100);
  inputGuard.handleKeyDown('KeyD', 100);
  inputGuard.handleKeyDown('Space', 100);
  inputGuard.handleKeyUp('Space', 210);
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
  const mainSource = (await readFile(path.join(projectRoot, 'src/main.js'), 'utf8')) + '\n' + (await readFile(path.join(projectRoot, 'src/core/PlayerInputBootstrap.js'), 'utf8'));
  assert.ok(mainSource.includes('createWindowInputGuard'), 'main.js 必须使用 WindowInputGuard');
  assert.ok(mainSource.includes('bindWindowFocusGuards(windowObj, documentObj)'), 'main.js 必须绑定失焦与切页防卡键');
  assert.ok(mainSource.includes("mode: 'expand'"), "ViewportListener 应使用合法 mode: 'expand'");
});

test('tools/export-synty-assets.mjs / dev-server.mjs / build-release.mjs 无硬编码绝对盘符路径且清单校验通过', async () => {
  // 匹配 Windows 盘符绝对路径（如 C:\ 或 H:/），避免误匹配 http:// 协议前缀
  const driveLetterPattern = /(?:^|['"`\s])[A-Za-z]:[\\/]/;
  for (const relativeScript of ['tools/export-synty-assets.mjs', 'tools/dev-server.mjs', 'tools/build-release.mjs']) {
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

test('FTCommonTools 三层零拷贝直引：vendor/FTCommonTools 已软归档退役且 ../FTCommonTools 全部运行期模块可用', () => {
  assert.equal(existsSync(path.join(projectRoot, 'vendor/FTCommonTools')), false, 'Phase M5 必须退役 vendor/FTCommonTools');
  const commonRoot = path.resolve(projectRoot, '..', 'FTCommonTools');
  const requiredModules = [
    'anim-texture',
    'audio-mixer',
    'core-math',
    'csv-binary-table',
    'data-memory',
    'floating-joystick',
    'input-actions',
    'physics-core',
    'procedural-audio',
    'responsive-viewport',
    'scene-graph',
    'structured-logger',
    'world-streaming',
  ];
  for (const moduleName of requiredModules) {
    assert.ok(
      existsSync(path.join(commonRoot, moduleName)),
      `唯一真源 ../FTCommonTools 缺少模块 ${moduleName}`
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

test('根目录 startGame.bat 符合一键启动规范（端口 5171、chcp 65001、--port --open、无绝对盘符路径）', async () => {
  const batPath = path.join(projectRoot, 'startGame.bat');
  assert.equal(existsSync(batPath), true, '根目录必须存在 startGame.bat');
  const batText = await readFile(batPath, 'utf8');
  assert.ok(batText.includes('chcp 65001'), 'startGame.bat 必须启用 UTF-8 控制台编码');
  assert.ok(batText.includes('cd /d "%~dp0"'), 'startGame.bat 必须切换至脚本所在根目录');
  assert.ok(batText.includes('where node'), 'startGame.bat 必须检测 Node.js 可用性');
  assert.ok(batText.includes('FT_PORT=5171'), 'FeiTuGameWorld 专属默认端口必须为 5171');
  assert.ok(
    batText.includes('node tools/dev-server.mjs --port %FT_PORT% --open'),
    'startGame.bat 必须通过 dev-server.mjs --port --open 拉起浏览器'
  );
  assert.equal(/(?:^|['"`\s])[A-Za-z]:[\\/]/.test(batText), false, 'startGame.bat 不得包含绝对盘符路径');
});

test('tools/dev-server.mjs 支持 --port 与端口占用自动 +1 顺延，且 --no-commercial 返回正确可用性标记', async () => {
  // 先在临时随机端口占坑，再启动 dev-server.mjs --port <occupied> 验证自动顺延 +1
  const blocker = net.createServer();
  await new Promise((resolve) => blocker.listen(0, '127.0.0.1', resolve));
  const occupiedPort = blocker.address().port;

  const child = spawn(
    process.execPath,
    [path.join(projectRoot, 'tools/dev-server.mjs'), '--port', String(occupiedPort), '--no-commercial'],
    { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  try {
    const readyLine = await new Promise((resolve, reject) => {
      let stdoutBuffer = '';
      const timer = setTimeout(() => reject(new Error('dev-server 启动超时')), 5000);
      child.stdout.on('data', (chunk) => {
        stdoutBuffer += String(chunk);
        const match = stdoutBuffer.match(/FEITU_DEV_SERVER_READY:\s*(http:\/\/127\.0\.0\.1:(\d+))/);
        if (match) {
          clearTimeout(timer);
          resolve({ url: match[1], boundPort: Number(match[2]) });
        }
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`dev-server 异常退出: code=${code}`));
      });
    });

    assert.equal(readyLine.boundPort, occupiedPort + 1, '端口被占时应自动 +1 顺延监听');

    const payload = await new Promise((resolve, reject) => {
      http
        .get(`${readyLine.url}/__asset-availability.json`, (res) => {
          let body = '';
          res.on('data', (c) => (body += c));
          res.on('end', () => resolve(JSON.parse(body)));
        })
        .on('error', reject);
    });
    assert.equal(payload.commercialDisabled, true);
    assert.equal(payload.hasSharedAssets, false);
  } finally {
    child.kill();
    await new Promise((resolve) => blocker.close(resolve));
  }
});

test('FTCommonTools v0.0.1.14（M2.1 SocketRegistry & BoneSpringPhysics）已同步且钢骨村静物合批与旗杆落地就绪', async () => {
  const socketKeys = Object.keys(STANDARD_SOCKET_SPECS);
  assert.ok(socketKeys.length >= 5, '标准挂点表至少应包含 5 个挂点');
  const socketBuf = createSocketMatrixBuffer(socketKeys.length);
  assert.equal(socketBuf.worldMatrixArrayBuffer.byteLength % 16, 0);
  assert.equal(socketBuf.verifyAlignment().valid, true);

  const springChain = createBoneSpringChainSolver({
    segments: [
      { restLocalOffset: { x: 0, y: -0.35, z: -0.05 } },
      { restLocalOffset: { x: 0, y: -0.35, z: -0.05 } },
    ],
    stiffness: 110,
    dampingRatio: 0.55,
  });
  assert.equal(typeof springChain.step, 'function');
  assert.equal(typeof springChain.applyOriginShift, 'function');

  const villageBuilderSource = await readFile(
    path.join(projectRoot, 'src/render/SteelboneVillageBuilder.js'),
    'utf8'
  );
  assert.ok(villageBuilderSource.includes('queueStaticBox'), '钢骨村静态墙柱/箱体应走按材质分桶合批');
  assert.ok(villageBuilderSource.includes('new THREE.InstancedMesh'), '钢骨村应使用 InstancedMesh 压缩 DrawCalls');
  assert.ok(villageBuilderSource.includes('flagpoleMesh'), '719 深红旗必须绑定落地重钢旗杆');
});
