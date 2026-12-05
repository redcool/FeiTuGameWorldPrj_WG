// dev-server.mjs — 《废土中的正义》零依赖本地静态开发服务器（支持 /shared-assets/* 零拷贝挂载与 --no-commercial 洁净回退验证）。

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const sharedAssetsRoot = path.resolve(projectRoot, '..', 'SharedAssets');
const port = Number(process.env.PORT || 4173);
const disableCommercialAssets = process.argv.includes('--no-commercial');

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
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

// 按相对路径尝试接入 FTCommonTools v0.0.1.9 的 /shared-assets/* 挂载器；独立克隆缺失兄弟目录时安静跳过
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

const server = http.createServer(async (request, response) => {
  const rawUrlPath = decodeURIComponent((request.url || '/').split('?')[0]);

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

server.listen(port, '127.0.0.1', () => {
  const modeLabel = disableCommercialAssets ? ' [NO-COMMERCIAL FALLBACK]' : '';
  console.log(`FEITU_DEV_SERVER_READY: http://127.0.0.1:${port}${modeLabel}`);
});
