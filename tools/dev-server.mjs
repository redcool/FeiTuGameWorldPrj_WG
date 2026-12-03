// dev-server.mjs — 《废土中的正义》零依赖本地静态开发服务器（用于浏览器试玩与自动化验收）。

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const port = Number(process.env.PORT || 4173);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.ogg': 'audio/ogg',
};

const server = http.createServer((request, response) => {
  const rawUrlPath = decodeURIComponent((request.url || '/').split('?')[0]);
  const relativePath = rawUrlPath === '/' ? 'index.html' : rawUrlPath.replace(/^\/+/, '');
  const resolvedPath = path.resolve(projectRoot, relativePath);

  if (!resolvedPath.startsWith(projectRoot) || !fs.existsSync(resolvedPath)) {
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
  response.writeHead(200, {
    'Content-Type': mimeTypes[extension] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(targetFile).pipe(response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`FEITU_DEV_SERVER_READY: http://127.0.0.1:${port}`);
});
