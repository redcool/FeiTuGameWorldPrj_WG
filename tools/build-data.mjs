// build-data.mjs — 将 content/data/*.csv 编译为二进制 .bin 与零异步冻结 ESM 模块。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compileCsvTableWithSchema,
  formatCompiledTablesAsEsm,
} from '../vendor/FTCommonTools/csv-binary-table/CsvModuleCompiler.js';
import { parseCsvTable } from '../vendor/FTCommonTools/csv-binary-table/CsvParser.js';
import { encodeBinaryTable } from '../vendor/FTCommonTools/csv-binary-table/BinaryTableCodec.js';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const csvSourceDirectory = path.join(projectRoot, 'content', 'data');
const generatedDirectory = path.join(projectRoot, 'src', 'data', 'generated');

fs.mkdirSync(generatedDirectory, { recursive: true });

function normalizeUnityThreeRowHeaderCsv(csvText) {
  // Unity 端 PowerUtilities/CsvBinaryTable 采用“第1行中文标题 + 第2行字段名 + 第3行类型(int/float/bool/string)”，
  // 这里剥离第1行中文标题并将第3行 Unity 类型映射为 FTCommonTools 识别的类型行（或跳过），确保零冗余数据行。
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  if (lines.length >= 3 && !/^[a-zA-Z_]/.test(lines[0].trim()) && /^[a-zA-Z_]/.test(lines[1].trim())) {
    const headerLine = lines[1];
    const thirdLineTokens = lines[2].split(',').map((token) => token.trim().toLowerCase());
    const isUnityTypeRow = thirdLineTokens.every((token) =>
      ['int', 'float', 'double', 'bool', 'boolean', 'string', 'number'].includes(token)
    );
    const dataLines = isUnityTypeRow ? lines.slice(3) : lines.slice(2);
    return [headerLine, ...dataLines].join('\n');
  }
  return cleaned;
}

function loadAndCompileTable(csvFileName, schema) {
  const csvPath = path.join(csvSourceDirectory, csvFileName);
  const rawCsvText = fs.readFileSync(csvPath, 'utf8');
  const csvText = normalizeUnityThreeRowHeaderCsv(rawCsvText);

  // 同步产出二进制 FTBT 文件供校验或离线分发使用
  const parsedRaw = parseCsvTable(csvText);
  const binaryBytes = encodeBinaryTable(parsedRaw);
  const binaryName = csvFileName.replace(/\.csv$/i, '.bin');
  fs.writeFileSync(path.join(generatedDirectory, binaryName), binaryBytes);

  return compileCsvTableWithSchema(csvText, schema);
}

const enemyRows = loadAndCompileTable('EnemyCombatTable.csv', {
  numberDefaults: {
    id: 0,
    maxHealth: 60,
    attackPower: 15,
    defencePower: 1,
    detectionRadiusMeters: 14,
    attackWindupSeconds: 0.65,
    dropHighEntropyAlloy: 10,
  },
  booleanColumns: ['isBoss'],
  trimmedStringColumns: ['enemyDisplayName'],
});

const scavengeRows = loadAndCompileTable('ScavengeLootTable.csv', {
  numberDefaults: {
    id: 0,
    highEntropyAlloyReward: 25,
  },
  trimmedStringColumns: ['lootDisplayName', 'flavorNote'],
});

const lootRewardRows = loadAndCompileTable('LootRewardTable.csv', {
  numberDefaults: {
    id: 0,
    weight: 0,
    minQty: 1,
    maxQty: 1,
    alloyBonus: 0,
  },
  trimmedStringColumns: ['rarityTier', 'rewardCategory', 'itemCode', 'displayName', 'flavorNote'],
});

// 构建期强校验：每个品质档位池内权重之和必须严格等于 100
const weightSumsByTier = new Map();
for (const row of lootRewardRows) {
  weightSumsByTier.set(row.rarityTier, (weightSumsByTier.get(row.rarityTier) || 0) + row.weight);
}
for (const requiredTier of ['COMMON', 'UNCOMMON', 'RARE', 'EPIC']) {
  const sum = weightSumsByTier.get(requiredTier) || 0;
  if (sum !== 100) {
    throw new Error(`LootRewardTable.csv 品质档位 ${requiredTier} 权重和必须为 100，当前为 ${sum}`);
  }
}

const esmSource = formatCompiledTablesAsEsm(
  {
    enemies: enemyRows,
    scavengeNodes: scavengeRows,
    lootRewards: lootRewardRows,
  },
  {
    exportName: 'WASTELAND_DATA_TABLES',
    bannerComment: '// 自动生成产物，请勿手改。唯一真源位于 content/data/*.csv（与 Unity 端共用）。',
  }
);

const outputEsmPath = path.join(generatedDirectory, 'WastelandTables.js');
fs.writeFileSync(outputEsmPath, esmSource, 'utf8');
console.log(
  `编译完成：enemies=${enemyRows.length} 行, scavengeNodes=${scavengeRows.length} 行, lootRewards=${lootRewardRows.length} 行 -> ${outputEsmPath}`
);
