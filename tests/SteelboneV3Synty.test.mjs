import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeSnappedTransform,
  planSyntyV3Placements,
  validateSyntyV3PlacementPlan,
} from '../src/world/synty-v3/SyntyBoundarySnapper.js';

const PROJECT_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const BOUNDARIES_PATH = path.resolve(PROJECT_ROOT, '..', 'SharedAssets', 'synty-boundaries.json');

test('TC-SYNTY-V3-01 决策#95 战线3B：synty-boundaries.json 54件解析、1:1贴地吸附 0悬空/0堵门、--no-commercial 降级、KISS<=420L 与 startSyntyV3.bat 规范', () => {
  // 1) src/world/synty-v3/ 全部模块严格 <= 420L 且 0 空 catch {}
  const syntyDir = path.join(PROJECT_ROOT, 'src/world/synty-v3');
  const files = fs.readdirSync(syntyDir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 4, `src/world/synty-v3 应含 >=4 模块，实测 ${files.length}`);
  for (const f of files) {
    const txt = fs.readFileSync(path.join(syntyDir, f), 'utf8');
    const lines = txt.split(/\r?\n/).length;
    assert.ok(lines <= 420, `src/world/synty-v3/${f} 行数 ${lines} 超出 420L`);
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(txt), false, `src/world/synty-v3/${f} 严禁空 catch {}`);
  }

  // 2) startSyntyV3.bat 纯 CRLF / 0 BOM / 0 盘符 / 指向 ?scene=steelbone_v3_synty
  const batBuf = fs.readFileSync(path.join(PROJECT_ROOT, 'startSyntyV3.bat'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startSyntyV3.bat 禁 UTF-8 BOM');
  const batTxt = batBuf.toString('utf8');
  assert.equal(/(?<!\r)\n/.test(batTxt), false, 'startSyntyV3.bat 必须纯 CRLF');
  assert.equal(/[A-Za-z]:\\/.test(batTxt), false, 'startSyntyV3.bat 禁硬编码盘符');
  assert.equal(batTxt.includes('scene=steelbone_v3_synty'), true);

  // 3) 贴地数学精确性：任意负 minY 资产吸附后 snappedBottomY === floorY
  const sampleSnap = computeSnappedTransform(
    { id: 'test/rock', aabb: { size: [10, 8, 10] }, minY: -2.67, pivotOffset: [0, 3.89, 0] },
    { x: 50, floorY: 1.6, planZ: 60, rotY: 0.5, scale: [1.2, 1.2, 1.2] }
  );
  assert.ok(Math.abs(sampleSnap.snappedBottomY - 1.6) < 1e-3, `底面贴地误差超限: ${sampleSnap.snappedBottomY}`);

  // 4) --no-commercial / 空边界输入安全降级（零抛错，输出 0 实例回退白盒）
  const fallbackPlan = planSyntyV3Placements({ assets: [] });
  assert.equal(fallbackPlan.abovegroundCount, 0);
  assert.equal(fallbackPlan.undergroundCount, 0);
  assert.equal(validateSyntyV3PlacementPlan(fallbackPlan).ok, true);

  // 5) 真实 SharedAssets/synty-boundaries.json (54 件) 解析与 1:1 吸附校验（存在即严检 0 悬空/0 堵门/覆盖 3 包）
  if (fs.existsSync(BOUNDARIES_PATH)) {
    const boundaries = JSON.parse(fs.readFileSync(BOUNDARIES_PATH, 'utf8'));
    assert.ok(boundaries.assetCount >= 54, `synty-boundaries.json 至少应含 54 件资产，实测 ${boundaries.assetCount}`);
    const plan = planSyntyV3Placements(boundaries);
    assert.equal(plan.anchorCount, 43);
    assert.ok(plan.uniqueAssetCount >= 22, `应至少使用 >=22 种商业模块覆盖 3 大资源包，实测 ${plan.uniqueAssetCount}`);
    assert.ok(plan.abovegroundCount >= 90, `地上商业实例过少: ${plan.abovegroundCount}`);
    assert.ok(plan.undergroundCount >= 24, `地下 Dungeons 实例过少: ${plan.undergroundCount}`);
    assert.ok(plan.uniqueAssetIds.some((id) => id.startsWith('nature/')), '缺少 Nature 断崖巨岩枯树');
    assert.ok(plan.uniqueAssetIds.some((id) => id.startsWith('apocalypse/')), '缺少 APOCALYPSE 建筑掩体');
    assert.ok(plan.uniqueAssetIds.some((id) => id.startsWith('dungeons/')), '缺少 Dungeons 地下拱廊');
    const check = validateSyntyV3PlacementPlan(plan);
    assert.equal(check.ok, true, `Synty 吸附校验失败: ${check.issues.join(', ')}`);
  }

  // 6) src/main.js 零侵入隔离默认 v0.5.3.0 与 [V] 键切换存在
  const mainSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8');
  assert.equal(mainSrc.includes("urlParams?.get('scene') === 'steelbone_v3_synty'"), true);
  const appSrc = fs.readFileSync(path.join(PROJECT_ROOT, 'src/world/synty-v3/SteelboneV3SyntySandboxApp.js'), 'utf8');
  assert.equal(appSrc.includes("e.code === 'KeyV'"), true);
});
