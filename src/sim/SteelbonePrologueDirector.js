// SteelbonePrologueDirector.js — 《废土中的正义》v0.2.0.0 钢骨村 3~5 分钟「7 动作快节奏学习关」纯逻辑编排器。
// 严格对齐圆桌会议 M-20261207-002 决议：
//   - 零强制长弹窗，7 大基础动作连贯串联：
//     ① 房间探索 (roomExplore) ② 搜刮 (scavenge) ③ 攀爬 (climbTower) ④ 登高远眺标定 (opticsSpot)
//     ⑤ 对话 (dialogue) ⑥ 整备 (loadout) ⑦ 精准翻滚躲避 (perfectRoll)
//   - 正典铁律：张远一行（含灰瞳婴儿石头）仅在哨塔望远镜标定后抵达；村后 17 座石坟林烈碑沉默致意后东门大开启程。

export const PROLOGUE_STAGES = Object.freeze({
  STAGE_1_EXPLORE_LOOT: 'STAGE_1_EXPLORE_LOOT',
  STAGE_2_TALK_LOADOUT: 'STAGE_2_TALK_LOADOUT',
  STAGE_3_ROLL_COMBAT: 'STAGE_3_ROLL_COMBAT',
  STAGE_4_CLIMB_OPTICS: 'STAGE_4_CLIMB_OPTICS',
  STAGE_5_ARRIVAL_DEPART: 'STAGE_5_ARRIVAL_DEPART',
  STAGE_COMPLETE: 'STAGE_COMPLETE',
});

export const REQUIRED_OPTICS_SPOT_IDS = Object.freeze([
  'spot_east_traps',
  'spot_ne_smoke_recon',
  'spot_zhangyuan_party',
]);

/**
 * 创建钢骨村快节奏学习关状态机（零 DOM 依赖，支持顺序推进与自由探索提前打卡防卡死）。
 */
export function createSteelbonePrologueDirector(worldSave) {
  const completedActions = {
    roomExplore: false,
    scavenge: false,
    dialogue: false,
    loadout: false,
    perfectRoll: false,
    climbTower: false,
    opticsSpot: false,
  };

  const spottedMilestones = new Set();
  const mil05SpotRecords = new Map();
  let stage = PROLOGUE_STAGES.STAGE_1_EXPLORE_LOOT;
  let arrivalCueIndex = 0;

  function recomputeStage() {
    if (worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED) {
      stage = PROLOGUE_STAGES.STAGE_COMPLETE;
      return;
    }
    if (worldSave.flags.FLAG_ZHANGYUAN_ARRIVED) {
      stage = PROLOGUE_STAGES.STAGE_5_ARRIVAL_DEPART;
      return;
    }
    if (!completedActions.roomExplore || !completedActions.scavenge) {
      stage = PROLOGUE_STAGES.STAGE_1_EXPLORE_LOOT;
      return;
    }
    if (!completedActions.dialogue || !completedActions.loadout) {
      stage = PROLOGUE_STAGES.STAGE_2_TALK_LOADOUT;
      return;
    }
    if (!completedActions.perfectRoll) {
      stage = PROLOGUE_STAGES.STAGE_3_ROLL_COMBAT;
      return;
    }
    stage = PROLOGUE_STAGES.STAGE_4_CLIMB_OPTICS;
  }

  function recordRoomEntered(buildingId) {
    if (!buildingId) return false;
    const changed = !completedActions.roomExplore;
    completedActions.roomExplore = true;
    recomputeStage();
    return changed;
  }

  function recordContainerLooted() {
    const changed = !completedActions.scavenge;
    completedActions.scavenge = true;
    recomputeStage();
    return changed;
  }

  function recordNpcDialogue(npcId) {
    const changed = !completedActions.dialogue;
    completedActions.dialogue = true;

    // 张远抵达后的 60 秒精炼连贯启程链（边走边听零弹窗）
    let storyEvent = null;
    if (worldSave.flags.FLAG_ZHANGYUAN_ARRIVED && !worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED) {
      if (
        (npcId === 'npc_zhang_yuan' || npcId === 'npc_chen_doc' || npcId === 'npc_wang_guard') &&
        !worldSave.flags.FLAG_SHITOU_RESCUED
      ) {
        worldSave.flags.FLAG_SHITOU_RESCUED = true;
        arrivalCueIndex = 1;
        storyEvent = {
          type: 'zhangyuan_rescue_warning',
          title: '东门抢救 · 天启苏醒',
          message:
            '陈姐接过灰瞳婴儿石头滴入淡盐水稳住呼吸；张远嘶哑警告：「北边天启的生产线醒了，三百台杀人机械从地下爬出来，二十多个村子一夜烧光！」请回 B01 找周村长！',
          tone: 'warning',
        };
      } else if (npcId === 'npc_zhou_chief' && !worldSave.flags.FLAG_OILCLOTH_RECEIVED) {
        worldSave.flags.FLAG_SHITOU_RESCUED = true;
        worldSave.flags.FLAG_OILCLOTH_RECEIVED = true;
        arrivalCueIndex = 2;
        storyEvent = {
          type: 'zhou_handover_oilcloth',
          title: '周村长交托遗物',
          message:
            '周村长交出旧地图与油布包（母亲若楠照片 + 耐辐射高熵合金存储片）：「躲着活，能活多久？去把你爹没走完的路走完。」请前往村后 17 座石坟林烈碑前致意！',
          tone: 'rare',
        };
      }
    }

    recomputeStage();
    return { changed, storyEvent };
  }

  function recordLoadoutEquipped() {
    const changed = !completedActions.loadout;
    completedActions.loadout = true;
    recomputeStage();
    return changed;
  }

  function recordPerfectRoll() {
    const changed = !completedActions.perfectRoll;
    completedActions.perfectRoll = true;
    recomputeStage();
    return changed;
  }

  function recordTowerClimbed() {
    const changed = !completedActions.climbTower;
    completedActions.climbTower = true;
    recomputeStage();
    return changed;
  }

  function recordOpticsSpot(spotRecord) {
    if (!spotRecord || !spotRecord.targetId) {
      return { newlySpotted: false, zhangYuanTriggered: false };
    }
    const targetId = spotRecord.targetId;
    const isNew = !spottedMilestones.has(targetId);
    spottedMilestones.add(targetId);
    mil05SpotRecords.set(targetId, { ...spotRecord });
    if (!worldSave.spottedTargetIds.includes(targetId)) {
      worldSave.spottedTargetIds.push(targetId);
    }

    let zhangYuanTriggered = false;
    if (targetId === 'spot_zhangyuan_party' && !worldSave.flags.FLAG_ZHANGYUAN_ARRIVED) {
      worldSave.flags.FLAG_ZHANGYUAN_ARRIVED = true;
      completedActions.opticsSpot = true;
      zhangYuanTriggered = true;
    } else if (spottedMilestones.size >= REQUIRED_OPTICS_SPOT_IDS.length) {
      completedActions.opticsSpot = true;
    }

    recomputeStage();
    return {
      newlySpotted: isNew,
      zhangYuanTriggered,
      spottedCount: spottedMilestones.size,
      totalRequiredSpots: REQUIRED_OPTICS_SPOT_IDS.length,
    };
  }

  /**
   * 村后 17 座石坟林烈衣冠冢沉默致意（全村无人说“再见”）→ 打开东村口隔离门启程！
   */
  function recordMemorialSalute() {
    if (!worldSave.flags.FLAG_ZHANGYUAN_ARRIVED) {
      return {
        unlockedExit: false,
        title: '林烈衣冠冢',
        message: '林烈与十六位同乡的石碑静立村后。先登 B05 哨塔值守远眺后再来辞行。',
        tone: 'info',
      };
    }

    if (worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED) {
      return {
        unlockedExit: false,
        alreadyUnlocked: true,
        title: '东村口已开放',
        message: '东村口钢筋栅栏已打开，沿废墟公路向青岩镇与白河断桥启程！',
        tone: 'safe',
      };
    }

    worldSave.flags.FLAG_SHITOU_RESCUED = true;
    worldSave.flags.FLAG_OILCLOTH_RECEIVED = true;
    worldSave.flags.FLAG_MEMORIAL_SALUTED = true;
    worldSave.flags.FLAG_VILLAGE_EXIT_UNLOCKED = true;
    // SP-12：辞坟启程即标志钢骨村 7 项基础学习闭环封口（7/7），防止 HUD 长期卡在 4/7 或 5/7
    for (const actionKey of Object.keys(completedActions)) {
      completedActions[actionKey] = true;
    }
    arrivalCueIndex = 3;
    recomputeStage();

    return {
      unlockedExit: true,
      title: '沉默辞坟 · 东门大开',
      message:
        '你在林烈石碑前停步致意，身后全村人沉默目送，无人说“再见”。东村口钢筋栅栏已打开，背上 15 斤行囊冲入废土大世界！',
      tone: 'safe',
    };
  }

  function getObjectiveSummary() {
    switch (stage) {
      case PROLOGUE_STAGES.STAGE_1_EXPLORE_LOOT:
        return '① 推开 B01 周村长棚屋防爆门并搜刮应急补给箱 [E]';
      case PROLOGUE_STAGES.STAGE_2_TALK_LOADOUT:
        return '② 前往 B02 旧车床修械棚与罗拓对话并整备砍刀 [E]';
      case PROLOGUE_STAGES.STAGE_3_ROLL_COMBAT:
        return '③ 前往 B03 废品库外院：用 [Space] 精准翻滚躲避残腿探测犬扑咬';
      case PROLOGUE_STAGES.STAGE_4_CLIMB_OPTICS:
        return !completedActions.climbTower
          ? '④ 前往 B05 东村口哨塔：按 [E] 攀爬锈蚀铁梯登顶（3.56m）'
          : `④ 哨塔按 [V] 开望远镜 + [F] 标定远景（${spottedMilestones.size}/3）发现东侧旅行者`;
      case PROLOGUE_STAGES.STAGE_5_ARRIVAL_DEPART:
        if (!worldSave.flags.FLAG_SHITOU_RESCUED) {
          return '⑤ 速降下塔至东门与张远/陈姐汇合（抢救灰瞳婴儿石头）[E]';
        }
        if (!worldSave.flags.FLAG_OILCLOTH_RECEIVED) {
          return '⑤ 返回 B01 找周村长领取若楠照片与耐辐射高熵合金存储片 [E]';
        }
        return '⑤ 前往村后 17 座石坟林烈碑前致意 [E]，开启东村口大门启程！';
      default:
        return '学习完成 7/7 · 东门已开，沿废墟公路向青岩镇与白河断桥启程！';
    }
  }

  /**
   * 返回当前学习关/启程阶段的 3D 目标导引锚点（供 HUD 方向罗盘与距离提示零迷路引导，SP-18 / GD-GW-MVP-001）。
   */
  function getActiveObjectiveWaypoint() {
    switch (stage) {
      case PROLOGUE_STAGES.STAGE_1_EXPLORE_LOOT:
        return {
          buildingTag: 'B01',
          label: 'B01 周村长棚屋 · 防爆门',
          logicalPosition: { x: 50, y: 0, z: 60 },
        };
      case PROLOGUE_STAGES.STAGE_2_TALK_LOADOUT:
        return {
          buildingTag: 'B02',
          label: 'B02 罗拓修械棚',
          logicalPosition: { x: 32, y: 0, z: 52 },
        };
      case PROLOGUE_STAGES.STAGE_3_ROLL_COMBAT:
        return {
          buildingTag: 'B03',
          label: 'B03 废品库外院（演练探测犬）',
          logicalPosition: { x: 82.5, y: 0, z: 42 },
        };
      case PROLOGUE_STAGES.STAGE_4_CLIMB_OPTICS:
        return !completedActions.climbTower
          ? {
              buildingTag: 'B05',
              label: 'B05 哨塔锈蚀铁梯',
              logicalPosition: { x: 70.65, y: 0, z: 29.2 },
            }
          : {
              buildingTag: 'B05 塔顶',
              label: '东废墟方向 [V] 望远镜标定',
              logicalPosition: { x: 168, y: 1.4, z: 38 },
            };
      case PROLOGUE_STAGES.STAGE_5_ARRIVAL_DEPART:
        if (!worldSave.flags.FLAG_SHITOU_RESCUED) {
          return {
            buildingTag: '东村口',
            label: '东门 · 张远与灰瞳石头',
            logicalPosition: { x: 85.6, y: 0, z: 25.2 },
          };
        }
        if (!worldSave.flags.FLAG_OILCLOTH_RECEIVED) {
          return {
            buildingTag: 'B01',
            label: 'B01 门前 · 周村长',
            logicalPosition: { x: 52.8, y: 0, z: 58.6 },
          };
        }
        return {
          buildingTag: '村后石坟',
          label: '林烈石碑（17 座石坟）',
          logicalPosition: { x: 50, y: 0, z: 86.2 },
        };
      default:
        return {
          buildingTag: '废墟公路',
          label: '东出村口 · 废墟公路与白河断桥',
          logicalPosition: { x: 148, y: 0, z: 50 },
        };
    }
  }

  function getSnapshot() {
    const doneCount = Object.values(completedActions).filter(Boolean).length;
    return {
      stage,
      objectiveText: getObjectiveSummary(),
      activeWaypoint: getActiveObjectiveWaypoint(),
      completedActions: { ...completedActions },
      completedActionCount: doneCount,
      totalActionCount: 7,
      spottedCount: spottedMilestones.size,
      totalRequiredSpots: REQUIRED_OPTICS_SPOT_IDS.length,
      spottedIds: Array.from(spottedMilestones),
      mil05SpotRecords: Array.from(mil05SpotRecords.values()),
      flags: { ...worldSave.flags },
      arrivalCueIndex,
    };
  }

  return {
    recordRoomEntered,
    recordContainerLooted,
    recordNpcDialogue,
    recordLoadoutEquipped,
    recordPerfectRoll,
    recordTowerClimbed,
    recordOpticsSpot,
    recordMemorialSalute,
    getActiveObjectiveWaypoint,
    getSnapshot,
  };
}
