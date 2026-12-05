// AnimBlendPresetCodec.js — GPU BoneTexture 多动作混合树预设编解码与校验器（纯逻辑，可在 Node 与浏览器通用）。
// 设计目的：让动作混合编辑器的预设能够无损导出/导入 JSON，并在自动化单测中验证 N 动作权重与骨骼遮罩合法性。

import { createBoneMaskFromNames, upsertBlendLayer } from '../../vendor/FTCommonTools/anim-texture/MultiClipBlendTree.js';

export const DEFAULT_UPPER_BODY_BONE_KEYWORDS = Object.freeze([
  'spine',
  'chest',
  'neck',
  'head',
  'shoulder',
  'arm',
  'elbow',
  'hand',
  'clavicle',
  'torso',
]);

/**
 * 为给定动画剪辑清单生成一组开箱即用的内置混合预设（兼容 Synty 6 动作与程序化回退 4 动作）。
 */
export function buildDefaultBlendPresets(availableClipNames) {
  const clipNames = Array.isArray(availableClipNames) ? availableClipNames : [];
  const pickClip = (candidates, fallbackIndex = 0) => {
    for (const candidate of candidates) {
      const exact = clipNames.find((name) => name.toLowerCase() === candidate.toLowerCase());
      if (exact) {
        return exact;
      }
    }
    for (const candidate of candidates) {
      const partial = clipNames.find((name) => name.toLowerCase().includes(candidate.toLowerCase()));
      if (partial) {
        return partial;
      }
    }
    return clipNames[Math.min(fallbackIndex, Math.max(0, clipNames.length - 1))] || '';
  };

  const idleClip = pickClip(['Idle', 'Stand'], 0);
  const crouchClip = pickClip(['Crouch', 'Sneak', 'Idle'], 1);
  const walkClip = pickClip(['Walk', 'Patrol'], 2);
  const runClip = pickClip(['Run', 'Jog'], 3);
  const sprintClip = pickClip(['Sprint', 'Dash', 'Run'], 4);
  const jumpClip = pickClip(['Jump', 'Slash', 'Attack'], 5);

  const presets = [
    {
      presetId: 'idle_guard',
      displayName: '站立警戒',
      description: '单动作待机基线，验证静态骨骼贴图零抖动。',
      globalPlaybackSpeed: 1.0,
      hitFlashWeight: 0.0,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: [{ clipName: idleClip, weight: 1.0, playbackSpeed: 1.0, layerMode: 'base' }],
    },
    {
      presetId: 'stealth_patrol',
      displayName: '潜行巡逻 (2动混)',
      description: '潜行 + 行走双动作平滑融合，模拟废土摸哨姿态。',
      globalPlaybackSpeed: 1.0,
      hitFlashWeight: 0.0,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: [
        { clipName: crouchClip, weight: 0.55, playbackSpeed: 1.0, layerMode: 'base' },
        { clipName: walkClip, weight: 0.45, playbackSpeed: 1.0, layerMode: 'base' },
      ],
    },
    {
      presetId: 'combat_rush',
      displayName: '战斗突进 (3动混)',
      description: '行走 + 奔跑 + 冲刺三层实时混合，模拟加速冲刺过渡。',
      globalPlaybackSpeed: 1.15,
      hitFlashWeight: 0.0,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: [
        { clipName: walkClip, weight: 0.2, playbackSpeed: 1.0, layerMode: 'base' },
        { clipName: runClip, weight: 0.5, playbackSpeed: 1.05, layerMode: 'base' },
        { clipName: sprintClip, weight: 0.3, playbackSpeed: 1.1, layerMode: 'base' },
      ],
    },
    {
      presetId: 'run_upper_mask',
      displayName: '奔跑+上半身遮罩',
      description: '下半身奔跑驱动，上半身按骨骼遮罩叠加动作（用于验证 CPU 挂点与骨骼遮罩）。',
      globalPlaybackSpeed: 1.0,
      hitFlashWeight: 0.15,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: [
        { clipName: runClip, weight: 1.0, playbackSpeed: 1.0, layerMode: 'base' },
        { clipName: jumpClip, weight: 0.72, playbackSpeed: 1.0, layerMode: 'masked' },
      ],
    },
    {
      presetId: 'full_multi_clip_stress',
      displayName: `${Math.min(10, clipNames.length)}动作全混压测`,
      description: '同时激活当前图集全部动作采样槽位，验证 GPU 多采样混合吞吐与归一化稳定性。',
      globalPlaybackSpeed: 1.0,
      hitFlashWeight: 0.0,
      upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
      layers: clipNames.slice(0, 10).map((clipName, index) => ({
        clipName,
        weight: Number((1 / Math.max(1, Math.min(10, clipNames.length)) + (index === 0 ? 0.12 : 0)).toFixed(3)),
        playbackSpeed: Number((0.85 + index * 0.08).toFixed(2)),
        layerMode: 'base',
      })),
    },
  ];

  // 若图集包含 RPG 战斗 5 动作，自动追加一键检视预设
  const combatClipDefinitions = [
    ['AttackLight', 'combat_attack_light', '轻斩 AttackLight', '验证单手砍刀快斩与右手 GPU 挂点同步。'],
    ['AttackHeavy', 'combat_attack_heavy', '重劈 AttackHeavy', '验证重斩挥砍轨迹与手部握持方向。'],
    ['Roll', 'combat_roll', '前滚翻 Roll', '验证原地团身前滚翻（已剥离水平根运动）。'],
    ['HitReact', 'combat_hit_react', '受击 HitReact', '验证受击后仰硬直与闪白叠加。'],
    ['Death', 'combat_death', '倒地 Death', '验证击倒倒地与手部武器同步落地。'],
  ];
  const clipSet = new Set(clipNames);
  for (const [clipName, presetId, displayName, description] of combatClipDefinitions) {
    if (clipSet.has(clipName)) {
      presets.push({
        presetId,
        displayName,
        description,
        globalPlaybackSpeed: 1.0,
        hitFlashWeight: clipName === 'HitReact' ? 0.65 : 0.0,
        upperBodyMaskKeywords: [...DEFAULT_UPPER_BODY_BONE_KEYWORDS],
        layers: [{ clipName, weight: 1.0, playbackSpeed: 1.0, layerMode: 'base' }],
      });
    }
  }

  // 去重同剪辑层并清洗无效预设项
  return presets.map((preset) => normalizeBlendPreset(preset, clipNames));
}

/**
 * 清洗并规范化一个动作混合预设，确保所有权重、倍速、剪辑名称均处于安全边界内。
 */
export function normalizeBlendPreset(rawPreset, availableClipNames = []) {
  const validClipSet = availableClipNames.length > 0 ? new Set(availableClipNames) : null;
  const deduplicatedLayers = new Map();

  for (const rawLayer of Array.isArray(rawPreset?.layers) ? rawPreset.layers : []) {
    const clipName = String(rawLayer?.clipName || '').trim();
    if (!clipName) {
      continue;
    }
    if (validClipSet && !validClipSet.has(clipName)) {
      continue;
    }
    const clampedWeight = Math.max(0, Math.min(1, Number(rawLayer.weight ?? 0)));
    const clampedSpeed = Math.max(0, Math.min(3, Number(rawLayer.playbackSpeed ?? 1)));
    const layerMode = rawLayer.layerMode === 'masked' ? 'masked' : 'base';

    const existing = deduplicatedLayers.get(clipName);
    if (existing) {
      existing.weight = Math.max(existing.weight, clampedWeight);
      existing.layerMode = layerMode;
    } else {
      deduplicatedLayers.set(clipName, {
        clipName,
        weight: clampedWeight,
        playbackSpeed: clampedSpeed,
        layerMode,
      });
    }
  }

  // 如果清洗后没有任何层，自动回退到第一个可用动作避免角色僵直
  if (deduplicatedLayers.size === 0 && availableClipNames.length > 0) {
    deduplicatedLayers.set(availableClipNames[0], {
      clipName: availableClipNames[0],
      weight: 1.0,
      playbackSpeed: 1.0,
      layerMode: 'base',
    });
  }

  const maskKeywords = Array.isArray(rawPreset?.upperBodyMaskKeywords) && rawPreset.upperBodyMaskKeywords.length > 0
    ? rawPreset.upperBodyMaskKeywords.map((keyword) => String(keyword).trim()).filter(Boolean)
    : [...DEFAULT_UPPER_BODY_BONE_KEYWORDS];

  return {
    schemaVersion: 1,
    presetId: String(rawPreset?.presetId || 'custom_preset'),
    displayName: String(rawPreset?.displayName || '自定义混合预设'),
    description: String(rawPreset?.description || ''),
    globalPlaybackSpeed: Math.max(0, Math.min(3, Number(rawPreset?.globalPlaybackSpeed ?? 1))),
    hitFlashWeight: Math.max(0, Math.min(1, Number(rawPreset?.hitFlashWeight ?? 0))),
    upperBodyMaskKeywords: maskKeywords,
    layers: Array.from(deduplicatedLayers.values()),
  };
}

/**
 * 将规范化后的预设直接应用到 MultiClipBlendTree 状态对象上。
 */
export function applyBlendPresetToState(blendState, atlas, preset) {
  const normalized = normalizeBlendPreset(
    preset,
    atlas.clips.map((clip) => clip.name)
  );
  const upperBodyBoneMask = createBoneMaskFromNames(atlas, normalized.upperBodyMaskKeywords, 0, 1);

  // 先将全部已有层权重清零，再写入目标预设权重，确保不残留旧预设
  for (const existingLayer of blendState.layers) {
    existingLayer.weight = 0;
    existingLayer.layerMode = 'base';
    existingLayer.boneMask = null;
  }

  for (const layerSpec of normalized.layers) {
    upsertBlendLayer(blendState, atlas, {
      layerId: layerSpec.clipName,
      clipName: layerSpec.clipName,
      weight: layerSpec.weight,
      playbackSpeed: layerSpec.playbackSpeed * normalized.globalPlaybackSpeed,
      layerMode: layerSpec.layerMode,
      boneMask: layerSpec.layerMode === 'masked' ? upperBodyBoneMask : null,
    });
  }

  blendState.customEffectWeight = normalized.hitFlashWeight;
  return {
    normalizedPreset: normalized,
    upperBodyBoneMask,
  };
}

/**
 * 序列化预设为易读 JSON 字符串。
 */
export function serializeBlendPresetToJson(preset, availableClipNames = []) {
  const normalized = normalizeBlendPreset(preset, availableClipNames);
  return JSON.stringify(normalized, null, 2);
}

/**
 * 从 JSON 字符串反序列化并校验预设。
 */
export function parseBlendPresetFromJson(jsonText, availableClipNames = []) {
  const parsed = JSON.parse(String(jsonText || '{}'));
  return normalizeBlendPreset(parsed, availableClipNames);
}
