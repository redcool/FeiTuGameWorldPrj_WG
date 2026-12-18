// dev-server.mjs — 《废土中的正义》三层零拷贝本地开发服务器（原生复用 FTCommonTools/static-dev-server）。
// 支持：
//   - /@ft-engine/* -> ../FTEngine 与 /@ft-common/* -> ../FTCommonTools 零拷贝虚拟挂载 + 无损 HTML importmap 注入
//   - /shared-assets/* 零拷贝挂载与 /__asset-availability.json 零 404 门禁
//   - /__ft-editor/health & /__ft-editor/save 回环白名单安全写回端点
//   - --port <N>（默认 5171，遇端口占用自动 +1 顺延，最多尝试 32 次）
//   - --open（监听就绪后自动拉起系统默认浏览器）
//   - --no-commercial（洁净无商业素材程序化回退验证）

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const engineRoot = path.resolve(projectRoot, '..', 'FTEngine');
const commonToolsRoot = path.resolve(projectRoot, '..', 'FTCommonTools');
const sharedAssetsRoot = path.resolve(projectRoot, '..', 'SharedAssets');
const DEFAULT_PORT = 5171;
const MAX_PORT_SCAN_ATTEMPTS = 32;

// R1 零拷贝前置诊断：缺兄弟仓时输出清晰中文指引，绝不静默 404
const missingSiblings = [];
if (!fs.existsSync(engineRoot)) missingSiblings.push(`../FTEngine (${engineRoot})`);
if (!fs.existsSync(commonToolsRoot)) missingSiblings.push(`../FTCommonTools (${commonToolsRoot})`);
if (missingSiblings.length > 0) {
  console.error(
    `[FEITU_DEV_SERVER_MISSING_WORKSPACE] 三层零拷贝模式缺少同级兄弟仓：${missingSiblings.join('、')}。\n` +
      '请先在同一工作区目录并列克隆 FTEngine 与 FTCommonTools 仓库后再启动 dev-server。'
  );
  process.exit(1);
}

const virtualMountModuleUrl = pathToFileURL(
  path.join(commonToolsRoot, 'static-dev-server', 'VirtualMountAndImportMap.js')
).href;
const {
  normalizeVirtualMounts,
  resolveVirtualMountFilePath,
  buildInjectedImportMapEntries,
  injectOrMergeImportMapIntoHtml,
} = await import(virtualMountModuleUrl);

function parseCliOptions(argv) {
  let requestedPort = Number(process.env.PORT || DEFAULT_PORT);
  let openBrowser = false;
  let openDualEditor = false;
  let openPath = '/';
  let disableCommercialAssets = false;
  let enableEditorSave = false;
  let enableEditorSync = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--no-commercial') {
      disableCommercialAssets = true;
    } else if (token === '--open') {
      openBrowser = true;
    } else if (token === '--open-editor') {
      openDualEditor = true;
    } else if (token === '--open-path' && argv[index + 1]) {
      openPath = argv[index + 1].startsWith('/') ? argv[index + 1] : `/${argv[index + 1]}`;
      index += 1;
    } else if (token.startsWith('--open-path=')) {
      const raw = token.slice('--open-path='.length);
      openPath = raw.startsWith('/') ? raw : `/${raw}`;
    } else if (token === '--enable-editor-save') {
      enableEditorSave = true;
    } else if (token === '--enable-editor-sync') {
      enableEditorSync = true;
    } else if (token === '--port' && argv[index + 1]) {
      const parsed = Number(argv[index + 1]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        requestedPort = parsed;
      }
      index += 1;
    } else if (token.startsWith('--port=')) {
      const parsed = Number(token.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        requestedPort = parsed;
      }
    }
  }

  return {
    requestedPort,
    openBrowser,
    openDualEditor,
    openPath,
    disableCommercialAssets,
    enableEditorSave,
    enableEditorSync: true,
  };
}

const {
  requestedPort,
  openBrowser,
  openDualEditor,
  openPath,
  disableCommercialAssets,
  enableEditorSave,
  enableEditorSync,
} = parseCliOptions(process.argv.slice(2));

const normalizedVirtualMounts = normalizeVirtualMounts(
  {
    '/@ft-engine': engineRoot,
    '/@ft-common': commonToolsRoot,
  },
  projectRoot
);
const injectedImportMapEntries = buildInjectedImportMapEntries(true, normalizedVirtualMounts);

const COMMERCIAL_RELATIVE_PREFIXES = Object.freeze([
  'assets/models/synty/',
  'assets/textures/synty/',
  'assets/audio/commercial/',
]);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.ktx2': 'application/octet-stream',
  '.bin': 'application/octet-stream',
  '.wgsl': 'text/plain; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

let handleSharedAssetsMount = null;
const staticAssetMountScript = path.join(
  commonToolsRoot,
  'unitypackage-fbx-glb-pipeline',
  'StaticAssetMount.js'
);
if (!disableCommercialAssets && fs.existsSync(staticAssetMountScript)) {
  const { createSharedAssetsMountHandler } = await import(pathToFileURL(staticAssetMountScript).href);
  handleSharedAssetsMount = createSharedAssetsMountHandler({
    sharedRootDirectory: sharedAssetsRoot,
    urlPrefix: '/shared-assets',
  });
}

let handleEditorSaveEndpoint = null;
const editorSaveEndpointScript = path.join(
  commonToolsRoot,
  'static-dev-server',
  'EditorSaveEndpoint.js'
);
if (fs.existsSync(editorSaveEndpointScript)) {
  const { createEditorSaveHandler, DEFAULT_EDITOR_SAVE_PREFIXES } = await import(
    pathToFileURL(editorSaveEndpointScript).href
  );
  handleEditorSaveEndpoint = createEditorSaveHandler({
    rootDirectory: projectRoot,
    enableEditorSave,
    allowedPrefixes: DEFAULT_EDITOR_SAVE_PREFIXES,
  });
}

// v0.4.2.0（决策 #86）：接入 FTCommonTools v0.1.6.0 EditorSyncRouter（双屏 SSE 广播 + 4 道安全回环 JSON 写回 /api/editor/save-json）
let editorSyncRouter = null;
const editorSyncRouterScript = path.join(
  commonToolsRoot,
  'static-dev-server',
  'EditorSyncRouter.js'
);
if (enableEditorSync && fs.existsSync(editorSyncRouterScript)) {
  const { createEditorSyncRouter } = await import(pathToFileURL(editorSyncRouterScript).href);
  editorSyncRouter = createEditorSyncRouter({
    rootDirectory: projectRoot,
    bindHost: '127.0.0.1',
    enableEditorSync: true,
    enableEditorSaveJson: Boolean(enableEditorSave),
  });
}

function isCommercialRelativePath(relativePath) {
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  return COMMERCIAL_RELATIVE_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

function buildAssetAvailabilityPayload() {
  const checkLocalAsset = (relativeFile) =>
    !disableCommercialAssets && fs.existsSync(path.join(projectRoot, relativeFile));
  return {
    commercialDisabled: disableCommercialAssets,
    hasSyntyAtlas: checkLocalAsset('assets/textures/synty/apocalypse_atlas.png'),
    hasHeroGlb: checkLocalAsset('assets/models/synty/hero_linchuan.glb'),
    hasMacheteGlb: checkLocalAsset('assets/models/synty/weapon_machete.glb'),
    hasWrenchGlb: checkLocalAsset('assets/models/synty/weapon_wrench.glb'),
    hasSharedAssets: !disableCommercialAssets && fs.existsSync(sharedAssetsRoot),
    zeroCopyWorkspace: {
      engineMounted: true,
      commonMounted: true,
    },
  };
}

function openUrlInDefaultBrowser(targetUrl) {
  try {
    let child = null;
    if (process.platform === 'win32') {
      child = spawn('cmd', ['/c', 'start', '', targetUrl], { detached: true, stdio: 'ignore' });
    } else if (process.platform === 'darwin') {
      child = spawn('open', [targetUrl], { detached: true, stdio: 'ignore' });
    } else {
      child = spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' });
    }
    child?.unref();
  } catch {
    // 无法拉起浏览器时不阻塞开发服务器运行
  }
}

function serveFileResponse(request, response, targetFile, { allowHtmlImportMapInjection = false } = {}) {
  if (!fs.existsSync(targetFile)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`Not found: ${request.url || '/'}`);
    return;
  }
  const stat = fs.statSync(targetFile);
  const resolvedTarget = stat.isDirectory() ? path.join(targetFile, 'index.html') : targetFile;
  if (!fs.existsSync(resolvedTarget)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`Not found: ${request.url || '/'}`);
    return;
  }

  const extension = path.extname(resolvedTarget).toLowerCase();
  const contentType = mimeTypes[extension] || 'application/octet-stream';

  if (allowHtmlImportMapInjection && (extension === '.html' || extension === '.htm') && injectedImportMapEntries) {
    const rawHtml = fs.readFileSync(resolvedTarget, 'utf8');
    const injectedHtml = injectOrMergeImportMapIntoHtml(rawHtml, injectedImportMapEntries);
    const buffer = Buffer.from(injectedHtml, 'utf8');
    response.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': buffer.byteLength,
      'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : buffer);
    return;
  }

  const targetStat = fs.statSync(resolvedTarget);
  response.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': targetStat.size,
    'Cache-Control': 'no-store',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  fs.createReadStream(resolvedTarget).pipe(response);
}

const server = http.createServer(async (request, response) => {
  const rawUrlPath = decodeURIComponent((request.url || '/').split('?')[0]);

  if (
    editorSyncRouter &&
    (rawUrlPath === '/api/editor/sync' || rawUrlPath === '/api/editor/save-json')
  ) {
    if (await editorSyncRouter.handleRequest(request, response)) {
      return;
    }
  }

  if (
    handleEditorSaveEndpoint &&
    (rawUrlPath === '/__ft-editor/health' || rawUrlPath === '/__ft-editor/save')
  ) {
    if (await handleEditorSaveEndpoint(request, response)) {
      return;
    }
  }

  if (rawUrlPath === '/__asset-availability.json') {
    const jsonBuffer = Buffer.from(JSON.stringify(buildAssetAvailabilityPayload()), 'utf8');
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': jsonBuffer.byteLength,
      'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : jsonBuffer);
    return;
  }

  // 三层零拷贝虚拟挂载：/@ft-engine/* -> ../FTEngine 与 /@ft-common/* -> ../FTCommonTools（含路径穿越 403 守门）
  const virtualMountHit = resolveVirtualMountFilePath(rawUrlPath, normalizedVirtualMounts);
  if (virtualMountHit.matched) {
    if (virtualMountHit.forbidden) {
      response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Forbidden: virtual mount path traversal rejected');
      return;
    }
    serveFileResponse(request, response, virtualMountHit.resolvedPath, {
      allowHtmlImportMapInjection: false,
    });
    return;
  }

  if (rawUrlPath.startsWith('/shared-assets/')) {
    if (handleSharedAssetsMount && (await handleSharedAssetsMount(request, response))) {
      return;
    }
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('SharedAssets Not Available');
    return;
  }

  const relativePath = rawUrlPath === '/' ? 'index.html' : rawUrlPath.replace(/^\/+/, '');
  if (disableCommercialAssets && isCommercialRelativePath(relativePath)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`Commercial asset disabled: ${rawUrlPath}`);
    return;
  }

  const resolvedPath = path.resolve(projectRoot, relativePath);
  const withinProjectRoot =
    resolvedPath === projectRoot || resolvedPath.startsWith(`${projectRoot}${path.sep}`);
  if (!withinProjectRoot || !fs.existsSync(resolvedPath)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`Not found: ${rawUrlPath}`);
    return;
  }

  serveFileResponse(request, response, resolvedPath, { allowHtmlImportMapInjection: true });
});

let activePort = requestedPort;
let retryCount = 0;

server.on('error', (error) => {
  if (error && error.code === 'EADDRINUSE' && retryCount < MAX_PORT_SCAN_ATTEMPTS) {
    retryCount += 1;
    activePort = requestedPort + retryCount;
    server.listen(activePort, '127.0.0.1');
    return;
  }
  console.error(`[FEITU_DEV_SERVER_ERROR] ${error?.message || error}`);
  process.exit(1);
});

server.on('listening', () => {
  const modeLabel = disableCommercialAssets ? ' [NO-COMMERCIAL FALLBACK]' : '';
  const url = `http://127.0.0.1:${activePort}`;
  console.log(`FEITU_DEV_SERVER_READY: ${url}${modeLabel} [ZERO-COPY: @ft/engine & @ft/common]`);
  if (openBrowser) {
    if (openDualEditor) {
      openUrlInDefaultBrowser(`${url}/?dualRole=game`);
      setTimeout(() => openUrlInDefaultBrowser(`${url}/?editorWindow=1`), 450);
    } else {
      openUrlInDefaultBrowser(`${url}${openPath}`);
    }
  }
});

server.listen(activePort, '127.0.0.1');
