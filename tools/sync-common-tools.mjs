// sync-common-tools.mjs — 单向同步 FTCommonTools 运行期模块到 vendor/FTCommonTools。

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const synchronizerScript = path.resolve(
  projectRoot,
  '..',
  'FTCommonTools',
  'module-sync',
  'ModuleSynchronizer.js'
);

const result = spawnSync(process.execPath, [synchronizerScript, '--target', projectRoot], {
  stdio: 'inherit',
});
process.exit(result.status ?? 0);
