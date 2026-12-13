// Stage6SyntyAndBlendEditor.test.mjs — 验证 v0.1.1.0 Synty 资产隔离清单与 GPU BoneTexture 多动作混合编辑器预设逻辑。

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  createBoneTextureAtlas,
  writeColumnMajorMatrixToAtlas,
} from '../vendor/FTCommonTools/anim-texture/BoneTextureCodec.js';
import {
  createMultiClipBlendState,
  packMultiClipBlendBuffer,
  sampleMultiClipBoneMatrix,
} from '../vendor/FTCommonTools/anim-texture/MultiClipBlendTree.js';
import {
  applyBlendPresetToState,
  buildDefaultBlendPresets,
  normalizeBlendPreset,
  parseBlendPresetFromJson,
  serializeBlendPresetToJson,
} from '../src/editor/AnimBlendPresetCodec.js';
import {
  DEFAULT_CHARACTER_SOCKET_SPECS,
  buildGpuSocketComputeWgslSnippet,
  buildGpuSocketVertexGlslSnippet,
  composeSocketLocalMatrixColumnMajor,
  createCharacterSocketRegistry,
} from '../src/render/CharacterSocketSystem.js';

const testDirectory = fileURLToPath(new URL('./', import.meta.url));
const projectRoot = path.resolve(testDirectory, '..');

function makeTranslationMatrix(tx, ty, tz) {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    tx, ty, tz, 1,
  ]);
}

function createMockSixClipAtlas() {
  const boneNames = ['Hips', 'Leg_L', 'Spine', 'Hand_R'];
  const clipNames = ['Idle', 'Crouch', 'Walk', 'Run', 'Sprint', 'Jump'];
  const framesPerClip = 4;
  const totalFrames = clipNames.length * framesPerClip;

  const clips = clipNames.map((name, index) => ({
    name,
    startFrame: index * framesPerClip,
    endFrame: (index + 1) * framesPerClip - 1,
    durationSeconds: framesPerClip / 30,
    sampleFrameRate: 30,
    isLooping: true,
  }));

  const floatData = new Float32Array(boneNames.length * totalFrames * 12);

  // 为每条剪辑写入清晰可辨的平移量：clipIndex + 1，便于数学精确断言
  clipNames.forEach((_name, clipIndex) => {
    const startFrame = clipIndex * framesPerClip;
    const tx = clipIndex + 1;
    for (let frameOffset = 0; frameOffset < framesPerClip; frameOffset += 1) {
      const frame = startFrame + frameOffset;
      for (let boneIndex = 0; boneIndex < boneNames.length; boneIndex += 1) {
        writeColumnMajorMatrixToAtlas(
          floatData,
          boneNames.length,
          frame,
          boneIndex,
          makeTranslationMatrix(tx, boneIndex * 0.5, 0)
        );
      }
    }
  });

  const atlas = createBoneTextureAtlas({
    boneCount: boneNames.length,
    totalFrames,
    sampleFrameRate: 30,
    precision: 'float16',
    boneNames,
    clips,
    floatData,
  });

  return atlas;
}

test('Synty 导出清单产物严格受 .gitignore 商业素材隔离保护', async () => {
  const manifestText = await readFile(path.join(projectRoot, 'tools/synty-assets.manifest.json'), 'utf8');
  const gitignoreText = await readFile(path.join(projectRoot, '.gitignore'), 'utf8');
  const manifest = JSON.parse(manifestText);

  assert.ok(gitignoreText.includes('assets/models/synty/'), '.gitignore 必须忽略 assets/models/synty/');
  assert.ok(gitignoreText.includes('assets/textures/synty/'), '.gitignore 必须忽略 assets/textures/synty/');

  assert.equal(manifest.characters.length, 3);
  assert.equal(manifest.staticAssets.length, 15);
  assert.equal(manifest.textures.length, 1);

  for (const textureEntry of manifest.textures) {
    assert.ok(
      textureEntry.output.startsWith('assets/textures/synty/'),
      `贴图输出必须位于商业隔离目录: ${textureEntry.output}`
    );
  }
  for (const characterEntry of manifest.characters) {
    assert.ok(
      characterEntry.outputGlb.startsWith('assets/models/synty/'),
      `角色 GLB 必须位于商业隔离目录: ${characterEntry.outputGlb}`
    );
  }
  for (const staticEntry of manifest.staticAssets) {
    assert.ok(
      staticEntry.outputGlb.startsWith('assets/models/synty/'),
      `静态道具 GLB 必须位于商业隔离目录: ${staticEntry.outputGlb}`
    );
  }
});

test('AnimBlendPresetCodec 默认预设生成、清洗与 JSON 往返无损', () => {
  const clips = ['Idle', 'Crouch', 'Walk', 'Run', 'Sprint', 'Jump'];
  const presets = buildDefaultBlendPresets(clips);
  assert.equal(presets.length, 5);

  const combatRush = presets.find((entry) => entry.presetId === 'combat_rush');
  assert.ok(combatRush);
  assert.equal(combatRush.layers.length, 3);

  const jsonText = serializeBlendPresetToJson(combatRush, clips);
  const restored = parseBlendPresetFromJson(jsonText, clips);
  assert.deepEqual(restored, combatRush);

  // 清洗非法剪辑与越界权重
  const dirty = normalizeBlendPreset(
    {
      presetId: 'dirty_case',
      globalPlaybackSpeed: 99,
      hitFlashWeight: -5,
      layers: [
        { clipName: 'NonExistentClip', weight: 0.9 },
        { clipName: 'Run', weight: 2.5, playbackSpeed: -1, layerMode: 'masked' },
      ],
    },
    clips
  );
  assert.equal(dirty.globalPlaybackSpeed, 3);
  assert.equal(dirty.hitFlashWeight, 0);
  assert.equal(dirty.layers.length, 1);
  assert.equal(dirty.layers[0].clipName, 'Run');
  assert.equal(dirty.layers[0].weight, 1);
  assert.equal(dirty.layers[0].playbackSpeed, 0);
  assert.equal(dirty.layers[0].layerMode, 'masked');
});

test('applyBlendPresetToState 驱动 MultiClipBlendTree：3动作归一化与上半身遮罩精确生效', () => {
  const atlas = createMockSixClipAtlas();
  const clips = atlas.clips.map((clip) => clip.name);
  const presets = buildDefaultBlendPresets(clips);
  const blendState = createMultiClipBlendState(atlas, [{ clipName: 'Idle', weight: 1 }], {
    maxActiveClips: 10,
  });

  // 1) 验证战斗突进 3 动作混合（Walk=0.2, Run=0.5, Sprint=0.3）
  const combatRush = presets.find((entry) => entry.presetId === 'combat_rush');
  applyBlendPresetToState(blendState, atlas, combatRush);
  const packed = packMultiClipBlendBuffer(blendState, atlas, new Float32Array(40));
  assert.equal(packed.activeClipCount, 3);

  const totalNormalizedWeight =
    packed.buffer[3] + packed.buffer[7] + packed.buffer[11];
  assert.ok(Math.abs(totalNormalizedWeight - 1.0) < 1e-5);

  // 期望平移 X = Walk(3)*0.2 + Run(4)*0.5 + Sprint(5)*0.3 = 0.6 + 2.0 + 1.5 = 4.1
  const hipsMatrix = sampleMultiClipBoneMatrix(blendState, atlas, 0);
  assert.ok(Math.abs(hipsMatrix[12] - 4.1) < 1e-4, `期望 4.1，实际 ${hipsMatrix[12]}`);

  // 2) 验证奔跑+上半身遮罩（Run=base tx=4, Jump=masked weight=0.72 tx=6）
  const upperMaskPreset = presets.find((entry) => entry.presetId === 'run_upper_mask');
  applyBlendPresetToState(blendState, atlas, upperMaskPreset);

  // Leg_L（索引 1）不属于上半身，应完全保持 Run(4.0)
  const legMatrix = sampleMultiClipBoneMatrix(blendState, atlas, 1);
  assert.ok(Math.abs(legMatrix[12] - 4.0) < 1e-4, `腿部应为 4.0，实际 ${legMatrix[12]}`);

  // Hand_R（索引 3）属于上半身，应为 4*(1-0.72) + 6*0.72 = 5.44
  const handMatrix = sampleMultiClipBoneMatrix(blendState, atlas, 3);
  assert.ok(Math.abs(handMatrix[12] - 5.44) < 1e-4, `右手应为 5.44，实际 ${handMatrix[12]}`);

  // 3) 验证 6 动作全混压测槽位数量
  const stressPreset = presets.find((entry) => entry.presetId === 'full_multi_clip_stress');
  applyBlendPresetToState(blendState, atlas, stressPreset);
  const stressPacked = packMultiClipBlendBuffer(blendState, atlas, new Float32Array(40));
  assert.equal(stressPacked.activeClipCount, 6);
});

test('CharacterSocketSystem 显式挂点解析、矩阵数学与 WebGL2/WebGPU 着色器算子校验', async () => {
  const mockAtlas = {
    boneNames: ['Root', 'Hips', 'Spine_02', 'Spine_03', 'Head', 'Hand_L', 'Hand_R'],
  };

  const registry = createCharacterSocketRegistry(mockAtlas, DEFAULT_CHARACTER_SOCKET_SPECS);
  assert.equal(registry.entries.length, 5);
  assert.equal(registry.getSocket('Socket_Hand_R')?.boneIndex, 6);
  assert.equal(registry.getSocket('Socket_Hand_L')?.boneIndex, 5);
  assert.equal(registry.getSocket('Socket_Back')?.boneIndex, 3);
  assert.equal(registry.getSocket('Socket_Head')?.boneIndex, 4);
  assert.equal(registry.alignedWorldMatrixBuffer.byteLength % 16, 0);

  // 校验右手砍刀旋转矩阵 [215°, -32°, 0°]：保持单位正交旋转、刀尖朝前外下自然垂持身侧（mat[10]<-0.65, mat[8]<-0.4, mat[9]>0.35）且平移落入右掌心 +0.032
  const rightMatrix = composeSocketLocalMatrixColumnMajor(DEFAULT_CHARACTER_SOCKET_SPECS.Socket_Hand_R);
  const col0Len = Math.hypot(rightMatrix[0], rightMatrix[1], rightMatrix[2]);
  const col2Len = Math.hypot(rightMatrix[8], rightMatrix[9], rightMatrix[10]);
  assert.ok(Math.abs(col0Len - 1) < 1e-5 && Math.abs(col2Len - 1) < 1e-5);
  assert.ok(rightMatrix[10] < -0.65 && rightMatrix[8] < -0.4 && rightMatrix[9] > 0.35);
  assert.ok(Math.abs(rightMatrix[12] - 0.032) < 1e-5);

  // 校验热调挂点偏移并导出 JSON
  registry.updateSocketTransform('Socket_Hand_R', { offset: [-0.08, 0.03, -0.02] });
  const exported = JSON.parse(registry.exportSpecsJson());
  assert.deepEqual(exported.Socket_Hand_R.offset, [-0.08, 0.03, -0.02]);

  // 校验 WebGL2 GLSL 与 WebGPU WGSL Compute 挂点算子生成
  const glslSnippet = buildGpuSocketVertexGlslSnippet(12);
  assert.ok(glslSnippet.includes('evaluateGpuSocketTransform'));
  assert.ok(glslSnippet.includes('uSocketBakedMatrix'));

  const wgslCompute = buildGpuSocketComputeWgslSnippet(12);
  assert.ok(wgslCompute.includes('@compute @workgroup_size(64)'));
  assert.ok(wgslCompute.includes('outSocketWorldMatrices'));

  // 校验清单中的 11 条主角动作（含 5 条 RPG 战斗剪辑）与 11 剪辑自动战斗预设生成
  const manifestText = await readFile(path.join(projectRoot, 'tools/synty-assets.manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestText);
  const heroClips = manifest.characters[0].animations.map((entry) => entry.name);
  for (const requiredCombatClip of ['AttackLight', 'AttackHeavy', 'Roll', 'HitReact', 'Death']) {
    assert.ok(heroClips.includes(requiredCombatClip), `主角清单缺少战斗动作 ${requiredCombatClip}`);
  }
  const combatPresets = buildDefaultBlendPresets(heroClips);
  assert.ok(combatPresets.some((preset) => preset.presetId === 'combat_attack_light'));
  assert.ok(combatPresets.some((preset) => preset.presetId === 'combat_roll'));
  assert.ok(combatPresets.some((preset) => preset.presetId === 'combat_hit_react'));
});
