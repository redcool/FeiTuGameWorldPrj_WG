// build-release.mjs — 《废土中的正义》三层零拷贝正式发行包构建入口。
// 直接复用 ../FTCommonTools/cross-platform-shell/WebBundlePackager.js：
//   - 递归追踪 @ft/engine/* 与 @ft/common/* 闭包打入 dist/_ft_engine/ 与 dist/_ft_common/
//   - 物理剥离 editor/、*.ft-editor.dev.js、SimpleFileBrain/ 与未声明 Plugins（保证 editor/ === 0 B）
//   - 输出默认落入 tmp/dist-web-v0300（不覆盖历史构建，零物理删除）

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const commonToolsRoot = path.resolve(projectRoot, '..', 'FTCommonTools');
const engineRoot = path.resolve(projectRoot, '..', 'FTEngine');

const packagerModuleUrl = pathToFileURL(
  path.join(commonToolsRoot, 'cross-platform-shell', 'WebBundlePackager.js')
).href;
const { packageReleaseWebBundle, resolveNonOverwritingOutputDirectory } = await import(
  packagerModuleUrl
);

const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
const argv = process.argv.slice(2);
let requestedOutDir = path.join(projectRoot, 'tmp', `dist-web-v${pkg.version.replace(/\./g, '')}`);
let commercialMode = 'procedural-only';

for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === '--out' && argv[i + 1]) {
    requestedOutDir = path.resolve(projectRoot, argv[i + 1]);
    i += 1;
  } else if (argv[i] === '--commercial') {
    commercialMode = 'commercial-bundled';
  }
}

const outputDirectory = resolveNonOverwritingOutputDirectory(requestedOutDir);
const shellConfig = {
  projectId: 'feitu-game-world',
  productName: '废土中的正义',
  appIdentifier: 'com.feitu.gameworld',
  version: pkg.version,
  semverVersion: '0.5.0',
  commercialMode,
  webRoot: '.',
  entryHtml: 'index.html',
  runtimeEntries: ['index.html', 'style.css', 'src', 'vendor', 'content'],
  includeLocalAssetsDirs: commercialMode === 'commercial-bundled' ? ['assets'] : [],
  enabledPlugins: [],
};

const report = await packageReleaseWebBundle({
  projectRootDirectory: projectRoot,
  engineRootDirectory: engineRoot,
  commonToolsRootDirectory: commonToolsRoot,
  shellConfig,
  outputDirectory,
});

// v0.5.0.0：若开启 --commercial，将 assets.deps.json 声明的 steelbone-v2-kit 与 7 套 V2.1 角色资产打入 dist/shared-assets/
let bundledSharedAssetsCount = 0;
if (commercialMode === 'commercial-bundled') {
  const depsPath = path.join(projectRoot, 'assets.deps.json');
  const sharedRoot = path.resolve(projectRoot, '..', 'SharedAssets');
  if (fs.existsSync(depsPath) && fs.existsSync(sharedRoot)) {
    const deps = JSON.parse(fs.readFileSync(depsPath, 'utf8'));
    const relPaths = [
      ...(deps.heroAndWeapons || []),
      ...(deps.canonicalNpcs || []),
      ...(deps.steelboneV2Kit || []),
      ...(deps.enemiesAndBosses || []),
      ...(deps.environmentAndProps || []),
    ];
    for (const rel of relPaths) {
      const srcFile = path.join(sharedRoot, rel);
      if (!fs.existsSync(srcFile)) continue;
      const dstFile = path.join(report.outputDirectory, 'shared-assets', rel);
      fs.mkdirSync(path.dirname(dstFile), { recursive: true });
      fs.copyFileSync(srcFile, dstFile);
      bundledSharedAssetsCount += 1;
    }
  }
}

// SP-33：向正式离线包入口 index.html 注入发布态标记，避免离线包在本地 127.0.0.1 静态服误触发 dev editor 动态加载 404
const bundledIndexHtml = path.join(report.outputDirectory, shellConfig.entryHtml);
if (fs.existsSync(bundledIndexHtml)) {
  const html = fs.readFileSync(bundledIndexHtml, 'utf8');
  const flagScript = '<script>window.__FT_RELEASE_BUNDLE__ = true;</script>';
  if (!html.includes('__FT_RELEASE_BUNDLE__')) {
    const injected = html.replace(/<head\b[^>]*>/i, (m) => `${m}\n  ${flagScript}`);
    fs.writeFileSync(bundledIndexHtml, injected, 'utf8');
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      version: pkg.version,
      outputDirectory: report.outputDirectory,
      fileCount: report.fileCount,
      totalBytes: report.totalBytes,
      engineClosureFiles: report.zeroCopyClosure.engineFiles.length,
      commonClosureFiles: report.zeroCopyClosure.commonFiles.length,
      rewrittenHtmlFiles: report.zeroCopyClosure.rewrittenHtmlFiles,
      bundledSharedAssetsCount,
    },
    null,
    2
  )
);
