// sync-ft-engine.mjs — 单向同步 FTEngine v0.0.1.15 跨项目 L3 运行期构件（含 physics-kit / ai-kit / story-runtime / world-overhead-ui / 开发态 ft-editor）至 vendor/FTEngine。
// 遵循离线零 CDN、零盘符硬编码纪律，确保独立克隆与跨端打包壳（WebBundlePackager）零断链；正式发包构建时按门禁剥离 ft-editor/。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const sourceEngineRoot = path.resolve(projectRoot, '..', 'FTEngine');
const targetVendorRoot = path.join(projectRoot, 'vendor', 'FTEngine');

const SYNC_MODULES = Object.freeze([
  'character-camera-rig',
  'character-controller',
  'traversal-optics-kit',
  'prefab-assembly',
  'vfx-runtime',
  'gpu-driven-render',
  'physics-kit',
  'ai-kit',
  'story-runtime',
  'world-overhead-ui',
  'ft-editor',
]);

if (!fs.existsSync(sourceEngineRoot)) {
  console.error(`[sync-ft-engine] 未找到兄弟目录 ../FTEngine（期望路径：${sourceEngineRoot}）`);
  process.exit(1);
}

let copiedCount = 0;

for (const moduleName of SYNC_MODULES) {
  const sourceModuleDir = path.join(sourceEngineRoot, moduleName);
  if (!fs.existsSync(sourceModuleDir)) {
    console.error(`[sync-ft-engine] 缺少源模块：${moduleName}`);
    process.exit(1);
  }
  const targetModuleDir = path.join(targetVendorRoot, moduleName);
  fs.mkdirSync(targetModuleDir, { recursive: true });

  const entries = fs.readdirSync(sourceModuleDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    if (!entry.name.endsWith('.js') && entry.name !== 'README.md') {
      continue;
    }
    const sourceFile = path.join(sourceModuleDir, entry.name);
    const targetFile = path.join(targetModuleDir, entry.name);
    fs.copyFileSync(sourceFile, targetFile);
    copiedCount += 1;
  }
  console.log(`已同步 FTEngine 构件：${moduleName}`);
}

console.log(`同步完成：${targetVendorRoot}（共 ${copiedCount} 文件）`);
