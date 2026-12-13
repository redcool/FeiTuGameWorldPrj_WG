// dev-server.mjs — 《废土中的正义》零依赖本地静态开发服务器。
// 支持：
//   - /shared-assets/* 零拷贝挂载与 /__asset-availability.json 零 404 门禁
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
const sharedAssetsRoot = path.resolve(projectRoot, '..', 'SharedAssets');
const DEFAULT_PORT = 5171;
const MAX_PORT_SCAN_ATTEMPTS = 32;

function parseCliOptions(argv) {
  let requestedPort = Number(process.env.PORT || DEFAULT_PORT);
  let openBrowser = false;
  let disableCommercialAssets = false;
  let enableEditorSave = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--no-commercial') {
      disableCommercialAssets = true;
    } else if (token === '--open') {
      openBrowser = true;
    } else if (token === '--enable-editor-save') {
      enableEditorSave = true;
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

  return { requestedPort, openBrowser, disableCommercialAssets, enableEditorSave };
}

const { requestedPort, openBrowser, disableCommercialAssets, enableEditorSave } = parseCliOptions(
  process.argv.slice(2)
);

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
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

// 按相对路径尝试接入 FTCommonTools 的 /shared-assets/* 挂载器；独立克隆缺失兄弟目录时安静跳过
let handleSharedAssetsMount = null;
const staticAssetMountScript = path.resolve(
  projectRoot,
  '..',
  'FTCommonTools',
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

// 挂载开发态 FTEditor 安全写回端点（仅 127.0.0.1/::1 回环 + 白名单路径 + 原子写盘；从兄弟仓 FTCommonTools 解析以保 dist-web 0 KB 隔离）
let handleEditorSaveEndpoint = null;
const editorSaveEndpointScript = path.resolve(
  projectRoot,
  '..',
  'FTCommonTools',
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
  };
}

function openUrlInDefaultBrowser(targetUrl) {
  try {
    let child = null;
    if (process.platform === 'win32') {
      child = spawn('cmd', ['/c', 'start', '', targetUrl], {
        detached: true,
        stdio: 'ignore',
      });
    } else if (process.platform === 'darwin') {
      child = spawn('open', [targetUrl], { detached: true, stdio: 'ignore' });
    } else {
      child = spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' });
    }
    child?.unref();
  } catch (_error) {
    // 无法拉起浏览器时不阻塞开发服务器运行
  }
}

const server = http.createServer(async (request, response) => {
  const rawUrlPath = decodeURIComponent((request.url || '/').split('?')[0]);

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

  const stat = fs.statSync(resolvedPath);
  const targetFile = stat.isDirectory() ? path.join(resolvedPath, 'index.html') : resolvedPath;
  if (!fs.existsSync(targetFile)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`Not found: ${rawUrlPath}`);
    return;
  }

  const extension = path.extname(targetFile).toLowerCase();
  const targetStat = fs.statSync(targetFile);
  response.writeHead(200, {
    'Content-Type': mimeTypes[extension] || 'application/octet-stream',
    'Content-Length': targetStat.size,
    'Cache-Control': 'no-store',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  fs.createReadStream(targetFile).pipe(response);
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
  console.log(`FEITU_DEV_SERVER_READY: ${url}${modeLabel}`);
  if (openBrowser) {
    openUrlInDefaultBrowser(`${url}/`);
  }
});

server.listen(activePort, '127.0.0.1');
