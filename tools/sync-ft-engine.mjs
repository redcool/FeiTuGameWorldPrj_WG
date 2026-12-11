// sync-ft-engine.mjs — 薄入口包装器：统一委托官方 FTCommonTools/sync-ft-engine/sync-ft-engine.mjs
// 根据项目根目录 ft-engine.sync.json 递归同步 FTEngine 模块并校验 .ft-engine-sync-lock.json（支持透传 --check / --dry-run）。

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const officialSyncCli = path.resolve(
  projectRoot,
  '..',
  'FTCommonTools',
  'sync-ft-engine',
  'sync-ft-engine.mjs'
);

if (!fs.existsSync(officialSyncCli)) {
  console.error(`[sync-ft-engine] 未找到官方同步工具：${officialSyncCli}`);
  process.exit(1);
}

const forwardedArgs = process.argv.slice(2);
const result = spawnSync(
  process.execPath,
  [officialSyncCli, '--project', projectRoot, ...forwardedArgs],
  { stdio: 'inherit' }
);

process.exit(result.status ?? 0);
