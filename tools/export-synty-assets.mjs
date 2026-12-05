// export-synty-assets.mjs — 《废土中的正义》Synty 商业资产一键解包与 GLB 导出薄入口。
// 用法：
//   node tools/export-synty-assets.mjs --validate-only   仅校验清单契约
//   node tools/export-synty-assets.mjs                   解包并批量导出 GLB 到 .gitignore 隔离目录

import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const currentDirectory = fileURLToPath(new URL('./', import.meta.url));
const projectRoot = path.resolve(currentDirectory, '..');
const manifestPath = path.join(currentDirectory, 'synty-assets.manifest.json');
// 默认基于项目根目录解析同级相对路径 ../FTCommonTools，避免硬编码盘符导致整体迁移失效
const commonToolsDirectory = process.env.FT_COMMON_TOOLS_DIR
  ? path.resolve(process.env.FT_COMMON_TOOLS_DIR)
  : path.resolve(projectRoot, '..', 'FTCommonTools');
const pipelineDirectory = path.join(commonToolsDirectory, 'unitypackage-fbx-glb-pipeline');

const { validatePipelineManifest } = await import(
  pathToFileURL(path.join(pipelineDirectory, 'ManifestContract.js')).href
);

const manifestObject = JSON.parse(await readFile(manifestPath, 'utf8'));
const validation = validatePipelineManifest(manifestObject);
if (!validation.valid) {
  process.stderr.write(`资产清单校验失败：\n- ${validation.errors.join('\n- ')}\n`);
  process.exit(1);
}

process.stdout.write(
  `清单校验通过：资源包 ${validation.summary.packageCount} · 贴图 ${validation.summary.textureCount} · 角色 ${validation.summary.characterCount} · 静态道具/武器 ${validation.summary.staticAssetCount}\n`
);

if (process.argv.includes('--validate-only')) {
  process.exit(0);
}

execFileSync('python', [path.join(pipelineDirectory, 'unitypackage_extractor.py'), '--manifest', manifestPath], {
  stdio: 'inherit',
});
execFileSync(
  'blender',
  ['--background', '--python', path.join(pipelineDirectory, 'fbx_to_glb_exporter.py'), '--', '--manifest', manifestPath],
  { stdio: 'inherit' }
);
