// WorldConfigLoader.js — 声明式配置文件读取器（weapons.prefab.json / steelbone_village.scene.json / ch0_zhangyuan_arrival.story.json）。
// 同时兼容浏览器运行期 fetch 热读与 Node 纯逻辑单测直读，缺失时安全回退内置同步默认值。

export const DEFAULT_WEAPONS_PREFAB_CONFIG = Object.freeze({
  schemaVersion: 1,
  coordinateSystem: 'threejs-right-handed-y-up',
  weapons: Object.freeze({
    weapon_scrap_machete: Object.freeze({
      id: 'weapon_scrap_machete',
      name: '半熔废土砍刀（右手主武器）',
      socketId: 'Socket_Hand_R',
      glbUrl: './assets/models/synty/weapon_machete.glb',
      offset: [0.032, 0.075, -0.015],
      rotationDegrees: [215, -32, 0],
      scale: [1, 1, 1],
    }),
    weapon_pipe_wrench: Object.freeze({
      id: 'weapon_pipe_wrench',
      name: '重型红漆管钳（左手副武器）',
      socketId: 'Socket_Hand_L',
      glbUrl: './assets/models/synty/weapon_wrench.glb',
      offset: [-0.032, 0.075, -0.015],
      rotationDegrees: [0, 180, 0],
      scale: [1, 1, 1],
    }),
  }),
});

export const DEFAULT_STEELBONE_SCENE_CONFIG = Object.freeze({
  schemaVersion: 1,
  sceneId: 'steelbone_village',
  displayName: '钢骨村 · 03 号掩体聚落区',
  coordinateSystem: 'threejs-right-handed-y-up',
  eastExitGate: Object.freeze({
    id: 'VILLAGE_EAST_GATE',
    name: '东村口钢筋隔离大门',
    position: [92.5, 0, 26.0],
    rotationDegrees: [0, 0, 0],
    scale: [1.0, 0.88, 1.8],
    openSlideDeltaZ: 9.2,
  }),
  storyAnchors: Object.freeze({
    B04_door: [34.4, 0, 34.2],
    B04_north_threshold: [32.0, 0, 34.2],
    village_east_lane_mid: [68.0, 0, 35.5],
    B05_north_corner: [83.2, 0, 34.0],
    east_gate_handover: [85.0, 0, 27.0],
    B04_clinic_inside: [35.4, 0, 29.3],
    B04_clinic_spot_chen: [35.4, 0, 29.3],
    B04_clinic_spot_woman: [36.2, 0, 31.0],
    B04_clinic_spot_zhangyuan: [31.8, 0, 29.5],
    B04_clinic_spot_thin_man: [34.2, 0, 31.0],
  }),
  objects: [],
});

export const DEFAULT_ZHANGYUAN_ARRIVAL_STORY = Object.freeze({
  schemaVersion: 1,
  id: 'ch0_zhangyuan_arrival',
  title: '东村口：张远三人抵达与陈姐接应',
  trigger: {
    type: 'after_dialogue',
    npcId: 'npc_zhangyuan',
    once: true,
    requireFlags: ['FLAG_ZHANGYUAN_ARRIVED'],
    forbidFlags: ['zhangyuan_in_clinic'],
  },
  actors: ['npc_chenjie', 'npc_zhangyuan', 'npc_thin_man', 'npc_woman_baby'],
  steps: [
    {
      id: 'step_chenjie_arrive',
      type: 'parallel',
      waitMode: 'all',
      tracks: [
        {
          id: 'track_chenjie_jog_east',
          type: 'actor_move',
          actor: 'npc_chenjie',
          from: 'B04_door',
          to: 'east_gate_handover',
          speed: 'jog',
          faceTarget: 'npc_woman_baby',
          stopDistance: 0.35,
        },
        {
          id: 'track_chenjie_shout',
          type: 'dialogue',
          mode: 'bark',
          speaker: '陈姐',
          actor: 'npc_chenjie',
          text: '开门！这娃脱水又烧得厉害，快递给我！',
          durationSec: 2.6,
        },
      ],
    },
    {
      id: 'step_handover_cue',
      type: 'cue',
      actor: 'npc_chenjie',
      anim: 'interact_receive',
      lookAt: 'npc_woman_baby',
      sfx: 'ui_interact',
      durationSec: 1.4,
    },
    {
      id: 'step_chenjie_diagnose',
      type: 'dialogue',
      mode: 'bark',
      speaker: '陈姐',
      actor: 'npc_chenjie',
      text: '嘴唇都干裂了，再不喂盐水半个时辰就没命。',
      durationSec: 2.6,
    },
    {
      id: 'step_zhangyuan_thanks',
      type: 'dialogue',
      mode: 'bark',
      speaker: '张远',
      actor: 'npc_zhangyuan',
      text: '多谢大姐……走了一路，拜托你救救孩子。',
      durationSec: 2.4,
    },
    {
      id: 'step_guide_chief_zhou',
      type: 'dialogue',
      mode: 'bark',
      speaker: '陈姐',
      actor: 'npc_chenjie',
      text: '林川，北边出大事了，快去屋里找周村长！',
      durationSec: 2.6,
    },
    {
      id: 'step_escort_to_clinic',
      type: 'parallel',
      waitMode: 'lead',
      tracks: [
        {
          id: 'track_chenjie_lead_b04',
          type: 'actor_move',
          actor: 'npc_chenjie',
          to: 'B04_clinic_spot_chen',
          speed: 'walk',
          stopDistance: 0.35,
        },
        {
          id: 'track_woman_follow_chenjie',
          type: 'actor_move',
          actor: 'npc_woman_baby',
          follow: 'npc_chenjie',
          offset: [1.45, 0, 0.2],
          speed: 'walk',
          stopDistance: 1.4,
        },
        {
          id: 'track_zhangyuan_follow_chenjie',
          type: 'actor_move',
          actor: 'npc_zhangyuan',
          follow: 'npc_chenjie',
          offset: [2.85, 0, -0.4],
          speed: 'walk',
          stopDistance: 2.7,
        },
        {
          id: 'track_thin_man_follow_chenjie',
          type: 'actor_move',
          actor: 'npc_thin_man',
          follow: 'npc_chenjie',
          offset: [4.2, 0, 0.4],
          speed: 'walk',
          stopDistance: 4.0,
        },
        {
          id: 'track_chenjie_escort_bark',
          type: 'dialogue',
          mode: 'bark',
          speaker: '陈姐',
          actor: 'npc_chenjie',
          text: '都跟紧进诊所，屋里小铁锅正烧着温盐水。',
          durationSec: 2.6,
        },
      ],
    },
    {
      id: 'step_settle_clinic_spots',
      type: 'parallel',
      waitMode: 'all',
      tracks: [
        {
          id: 'track_chenjie_settle_clinic',
          type: 'actor_move',
          actor: 'npc_chenjie',
          to: 'B04_clinic_spot_chen',
          speed: 'walk',
          stopDistance: 0.25,
          faceTarget: 'npc_zhangyuan',
        },
        {
          id: 'track_woman_settle_clinic',
          type: 'actor_move',
          actor: 'npc_woman_baby',
          to: 'B04_clinic_spot_woman',
          speed: 'walk',
          stopDistance: 0.25,
          faceTarget: 'npc_chenjie',
        },
        {
          id: 'track_zhangyuan_settle_clinic',
          type: 'actor_move',
          actor: 'npc_zhangyuan',
          to: 'B04_clinic_spot_zhangyuan',
          speed: 'walk',
          stopDistance: 0.25,
          faceTarget: 'npc_chenjie',
        },
        {
          id: 'track_thin_man_settle_clinic',
          type: 'actor_move',
          actor: 'npc_thin_man',
          to: 'B04_clinic_spot_thin_man',
          speed: 'walk',
          stopDistance: 0.25,
          faceTarget: 'npc_zhangyuan',
        },
        {
          id: 'track_thin_man_settle_bark',
          type: 'dialogue',
          mode: 'bark',
          speaker: '干瘦流民',
          actor: 'npc_thin_man',
          text: '慢点走，留神脚下碎砖，别摔着。',
          durationSec: 2.2,
        },
      ],
    },
    {
      id: 'step_commit_state',
      type: 'state',
      setFlags: {
        zhangyuan_in_clinic: true,
        stone_in_clinic_care: true,
        FLAG_SHITOU_RESCUED: true,
      },
      questAdvance: 'go_see_chief_zhou',
    },
  ],
});

async function fetchJsonOptional(relativeUrl, fallbackValue) {
  if (typeof fetch !== 'function') {
    return structuredClone(fallbackValue);
  }
  try {
    const response = await fetch(relativeUrl, { cache: 'no-store' });
    if (!response.ok) {
      return structuredClone(fallbackValue);
    }
    const parsed = await response.json();
    return parsed && typeof parsed === 'object' ? parsed : structuredClone(fallbackValue);
  } catch {
    return structuredClone(fallbackValue);
  }
}

/**
 * 并行异步拉取全部 3 份声明式配置文件，并平滑合入运行期默认值。
 */
export async function loadDeclarativeWorldConfigs() {
  const [weaponsConfig, sceneConfig, zhangYuanStory] = await Promise.all([
    fetchJsonOptional('./content/data/prefabs/weapons.prefab.json', DEFAULT_WEAPONS_PREFAB_CONFIG),
    fetchJsonOptional('./content/data/scenes/steelbone_village.scene.json', DEFAULT_STEELBONE_SCENE_CONFIG),
    fetchJsonOptional('./content/data/stories/ch0_zhangyuan_arrival.story.json', DEFAULT_ZHANGYUAN_ARRIVAL_STORY),
  ]);

  return {
    weaponsConfig,
    sceneConfig,
    stories: [zhangYuanStory],
  };
}
