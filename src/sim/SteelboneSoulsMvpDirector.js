// SteelboneSoulsMvpDirector.js — 《废土中的正义》v0.3.1.0 钢骨村 10 分钟真 MVP 魂系箱庭纯逻辑编排器（<= 380L）。
// 严格遵循 GD-GW-SOULS-MVP-072（决策 #73）：
//   1. 东村口苏醒 (84, 0, 26) -> 锁死的东大门 (92.5, 26) -> 10 秒立住唯一目标「找村口大门钥匙（在周村长处）」；
//   2. 暖光笼灯单线绕行：B05 撬棍/盐水瓶 -> B04 护腕/碎纸#1/伏击鼠#1 -> B02 弹簧钢砍刀/单向捷径门 -> B03 伏击鼠#2/磨刀石/碎纸#2 -> B01 周村长30字交代 -> 20m 地下室巨鼠 Boss -> 取钥匙经捷径返东门远眺 719 基地；
//   3. 前期严格锁死纯人类单兵装备（M 键呼唤机甲提示「机甲须前往 719 基地获取」，保留开发调试接口）。

export const SOULS_MVP_WAKE_POSITION = Object.freeze({ x: 84.0, y: 0.0, z: 26.0 });
export const SOULS_MVP_EAST_GATE_POS = Object.freeze({ x: 92.5, y: 0.0, z: 26.0 });
// v0.4.3.0（决策 #87）：将原误悬村子中间 (62, 34) 的东向单向铁门归位至村最东侧围墙北翼通道 (91.2, 36.0)，彻底消除村中浮空大门
export const SOULS_MVP_SHORTCUT_DOOR_POS = Object.freeze({ x: 91.2, y: 0.0, z: 36.0 });
export const SOULS_MVP_HORIZON_719_POS = Object.freeze({ x: 240.0, y: 0.0, z: 55.0 });

export const ZHOU_CHIEF_MINIMAL_DIALOGUE = '钥匙掉进屋后地下室了。下面有只大畜生，活下来就拿走吧。';
export const ENDING_719_CAPTION = '前方：废土与 719 基地 · 未完待续';

export const HUMAN_WEAPON_SPECS = Object.freeze({
  wep_bare_hands: Object.freeze({
    id: 'wep_bare_hands',
    slot: 0,
    displayName: '徒手防身',
    lightDamage: 8,
    heavyDamage: 14,
    staggerMultiplier: 0.85,
    weightKg: 0.0,
    hasTrail: false,
  }),
  wep_scrap_crowbar: Object.freeze({
    id: 'wep_scrap_crowbar',
    slot: 1,
    displayName: '废铁撬棍',
    lightDamage: 12,
    heavyDamage: 22,
    staggerMultiplier: 1.0,
    weightKg: 1.8,
    hasTrail: false,
  }),
  wep_spring_steel_machete_untempered: Object.freeze({
    id: 'wep_spring_steel_machete',
    slot: 2,
    displayName: '半熔弹簧钢砍刀（未淬刃）',
    lightDamage: 14,
    heavyDamage: 24,
    staggerMultiplier: 1.15,
    weightKg: 2.4,
    hasTrail: true,
    isTempered: false,
  }),
  wep_spring_steel_machete: Object.freeze({
    id: 'wep_spring_steel_machete',
    slot: 2,
    displayName: '改造半熔弹簧钢砍刀（淬刃）',
    lightDamage: 18,
    heavyDamage: 34,
    staggerMultiplier: 1.4,
    weightKg: 2.4,
    hasTrail: true,
    isTempered: true,
  }),
});

export const SOULS_MVP_PICKUPS = Object.freeze([
  Object.freeze({
    id: 'mvp_b05_crowbar', code: 'M-01', buildingId: 'B05', kind: 'weapon', weaponId: 'wep_spring_steel_machete',
    alsoUnlockWeaponId: 'wep_scrap_crowbar', isUntemperedMachete: true,
    displayName: '半熔弹簧钢砍刀（未淬刃）', position: Object.freeze({ x: 74.6, y: 0.0, z: 24.4 }), interactRadiusMeters: 2.5,
    toastTitle: '拾取主武器（B05 哨塔）', toastMessage: '拎起「半熔砍刀（未淬刃）」（轻 14 / 重 24）· 赴 B02 车床可淬刃升级！',
  }),
  Object.freeze({
    id: 'mvp_b05_flask', code: 'M-02', buildingId: 'B05', kind: 'flask', flaskCount: 1,
    displayName: '盐水止血瓶 ×1', position: Object.freeze({ x: 78.4, y: 0.0, z: 28.8 }), interactRadiusMeters: 2.5,
    toastTitle: '获得补给（B05 哨塔）', toastMessage: '拾取「盐水止血瓶」×1（按 [R] 回复 45 HP）。',
  }),
  Object.freeze({
    id: 'mvp_b04_bracer', code: 'M-03', buildingId: 'B04', kind: 'armor', defenseBonus: 2,
    displayName: '旧皮护腕（+2 防御）', position: Object.freeze({ x: 30.0, y: 0.8, z: 30.8 }), interactRadiusMeters: 2.6,
    toastTitle: '穿戴防具（B04 诊所）', toastMessage: '装备「旧皮护腕」（DEF +2，减轻变异鼠撕咬伤害）。',
  }),
  Object.freeze({
    id: 'mvp_b04_herbs', code: 'M-04', buildingId: 'B04', kind: 'flask', flaskCount: 2,
    displayName: '止血草药 ×2', position: Object.freeze({ x: 28.2, y: 0.0, z: 25.5 }), interactRadiusMeters: 2.5,
    toastTitle: '补充药瓶（B04 诊所）', toastMessage: '补充「盐水止血瓶」×2（按 [R] 回复 45 HP）。',
  }),
  Object.freeze({
    id: 'mvp_b04_note1', code: 'M-09', buildingId: 'B04', kind: 'note',
    displayName: '染血碎纸 #1', position: Object.freeze({ x: 34.8, y: 0.8, z: 31.6 }), interactRadiusMeters: 2.6,
    noteText: '东门钥匙在周村长那。别走大路，铁网封死了。',
    toastTitle: '碎纸残页 #1', toastMessage: '「东门钥匙在周村长那。别走大路，铁网封死了。」',
  }),
  Object.freeze({
    id: 'mvp_b02_machete', code: 'M-05', buildingId: 'B02', kind: 'weapon', weaponId: 'wep_spring_steel_machete',
    isLatheTemperUpgrade: true,
    displayName: 'B02 旧车床 · 半熔砍刀淬刃升级', position: Object.freeze({ x: 23.0, y: 0.9, z: 54.5 }), interactRadiusMeters: 2.8,
    toastTitle: '车床淬刃升级（B02 修械棚）', toastMessage: '半熔砍刀完成淬刃！（轻 18 / 重 34 / 削韧 +40% / 解锁熔铁橙重劈刀光）',
  }),
  Object.freeze({
    id: 'mvp_b02_roof_stash', code: 'M-06', buildingId: 'B02', kind: 'stash', flaskCount: 1, alloyReward: 15,
    displayName: '高架应急药包（+1 瓶 / +15 合金）', position: Object.freeze({ x: 20.9, y: 1.35, z: 54.5 }), interactRadiusMeters: 2.6,
    toastTitle: '跳台探索奖励（B02）', toastMessage: '拾取止血瓶 ×1 与高熵合金 ×15！',
  }),
  Object.freeze({
    id: 'mvp_b03_whetstone', code: 'M-08', buildingId: 'B03', kind: 'whetstone', alloyReward: 20, bossDamageBonus: 0.1,
    displayName: '军用磨刀石（对 Boss 伤害 +10%）', position: Object.freeze({ x: 74.0, y: 0.0, z: 53.5 }), interactRadiusMeters: 2.6,
    toastTitle: '武器开刃（B03 零件仓库）', toastMessage: '拾取磨刀石与合金 ×20，对地下室巨鼠 Boss 伤害提升 10%！',
  }),
  Object.freeze({
    id: 'mvp_b03_note2', code: 'M-09b', buildingId: 'B03', kind: 'note',
    displayName: '染血碎纸 #2', position: Object.freeze({ x: 67.2, y: 0.5, z: 55.2 }), interactRadiusMeters: 2.6,
    noteText: '地窖里那东西越长越大，村长没法下去拿钥匙。',
    toastTitle: '碎纸残页 #2', toastMessage: '「地窖里那东西越长越大，村长没法下去拿钥匙。」',
  }),
]);

export const SOULS_MVP_GUIDING_LAMPS = Object.freeze([
  Object.freeze({ id: 'lamp_b05_entry', buildingId: 'B05', position: Object.freeze({ x: 81.2, y: 2.6, z: 26.0 }) }),
  Object.freeze({ id: 'lamp_b04_entry', buildingId: 'B04', position: Object.freeze({ x: 35.5, y: 2.6, z: 28.0 }) }),
  Object.freeze({ id: 'lamp_b02_entry', buildingId: 'B02', position: Object.freeze({ x: 26.5, y: 2.6, z: 52.0 }) }),
  Object.freeze({ id: 'lamp_shortcut_east', buildingId: 'SHORTCUT', position: Object.freeze({ x: 62.0, y: 2.7, z: 34.0 }) }),
  Object.freeze({ id: 'lamp_b03_entry', buildingId: 'B03', position: Object.freeze({ x: 66.2, y: 2.6, z: 53.5 }) }),
  Object.freeze({ id: 'lamp_b01_entry', buildingId: 'B01', position: Object.freeze({ x: 50.0, y: 2.9, z: 62.5 }) }),
]);

function distXZ(a, b) {
  return Math.hypot((a.x || 0) - (b.x || 0), (a.z || 0) - (b.z || 0));
}

export function createSteelboneSoulsMvpDirector({ mvpMode = 'sandbox' } = {}) {
  const isSoulsMvpMode = mvpMode === 'souls_10min';
  const collectedPickupIds = new Set();
  const readNoteIds = new Set();
  const unlockedWeaponIds = new Set(isSoulsMvpMode ? ['wep_bare_hands'] : ['wep_scrap_crowbar', 'wep_spring_steel_machete']);

  let activeWeaponId = isSoulsMvpMode ? 'wep_bare_hands' : 'wep_spring_steel_machete';
  let macheteTempered = !isSoulsMvpMode;
  const consumableSlots = Object.freeze([
    Object.freeze({ id: 'saline_flask', displayName: '盐水止血瓶' }),
    Object.freeze({ id: 'whetstone_oil', displayName: '废土磨刀膏' }),
  ]);
  let activeConsumableIndex = 0;
  let flaskCount = isSoulsMvpMode ? 1 : 2;
  const maxFlaskCount = 4;
  let flaskCooldownSeconds = 0;
  let bonusDefense = 0;
  let bossDamageBonusRatio = 0;
  let shortcutEastGateUnlocked = false;
  let zhouDialogueCompleted = false;
  let basementHatchUnlocked = !isSoulsMvpMode;
  let hasEastGateKey = false;
  let eastGateOpened = false;
  let ending719Triggered = false;
  let mechDebugUnlocked = false;

  function getActiveWeaponSpec() {
    if (activeWeaponId === 'wep_spring_steel_machete' && !macheteTempered) {
      return HUMAN_WEAPON_SPECS.wep_spring_steel_machete_untempered;
    }
    return HUMAN_WEAPON_SPECS[activeWeaponId] || HUMAN_WEAPON_SPECS.wep_bare_hands;
  }

  function switchWeaponSlot(slotIndex) {
    if (slotIndex === 1 && unlockedWeaponIds.has('wep_scrap_crowbar')) {
      activeWeaponId = 'wep_scrap_crowbar';
      return { switched: true, weapon: getActiveWeaponSpec() };
    }
    if (slotIndex === 2 && unlockedWeaponIds.has('wep_spring_steel_machete')) {
      activeWeaponId = 'wep_spring_steel_machete';
      return { switched: true, weapon: getActiveWeaponSpec() };
    }
    return { switched: false, weapon: getActiveWeaponSpec() };
  }

  function cycleHumanWeapon(direction = 1) {
    const ordered = Array.from(unlockedWeaponIds);
    if (ordered.length <= 1) {
      return { switched: false, weapon: getActiveWeaponSpec() };
    }
    const curIdx = Math.max(0, ordered.indexOf(activeWeaponId));
    const step = direction < 0 ? -1 : 1;
    activeWeaponId = ordered[(curIdx + step + ordered.length) % ordered.length];
    return { switched: true, weapon: getActiveWeaponSpec() };
  }

  function getActiveConsumableSlot() {
    return consumableSlots[activeConsumableIndex] || consumableSlots[0];
  }

  function cycleActiveConsumable(direction = 1) {
    const step = direction < 0 ? -1 : 1;
    activeConsumableIndex = (activeConsumableIndex + step + consumableSlots.length) % consumableSlots.length;
    const activeSlot = getActiveConsumableSlot();
    return {
      cycled: true,
      slot: activeSlot,
      toastTitle: '切换快捷道具',
      toastMessage: `当前快捷栏：${activeSlot.displayName}（轻按 [R] 使用 · 长按 ≥0.35s 切换）`,
    };
  }

  function step(deltaSeconds) {
    if (flaskCooldownSeconds > 0) {
      flaskCooldownSeconds = Math.max(0, flaskCooldownSeconds - Math.max(0, Number(deltaSeconds || 0)));
    }
  }

  function tryUseSalineFlask(player) {
    if (!player || player.health <= 0) return { used: false, reason: 'dead' };
    if (flaskCooldownSeconds > 0) return { used: false, reason: 'cooldown' };
    if (flaskCount <= 0) return { used: false, reason: 'empty', toastMessage: '盐水止血瓶已耗尽！' };
    if (player.health >= player.maxHealth) return { used: false, reason: 'full_hp', toastMessage: '生命值已满，无需饮用止血瓶。' };
    flaskCount -= 1;
    flaskCooldownSeconds = 0.85;
    const before = player.health;
    player.health = Math.min(player.maxHealth, player.health + 45);
    return {
      used: true,
      healedAmount: player.health - before,
      remainingFlasks: flaskCount,
      toastTitle: '饮用盐水止血瓶',
      toastMessage: `回复 ${Math.round(player.health - before)} HP（剩余 ${flaskCount}/${maxFlaskCount} 瓶）`,
    };
  }

  function findNearestInteractable(playerPos) {
    if (!playerPos || (playerPos.y || 0) < -2.0) return null;

    // 1. 东村口大门（锁闭提示 / 持钥匙开启触发 719 远眺结局）
    if (!eastGateOpened && distXZ(playerPos, SOULS_MVP_EAST_GATE_POS) <= 4.0) {
      return {
        kind: 'mvp_east_gate',
        id: 'VILLAGE_EAST_GATE_MVP',
        position: SOULS_MVP_EAST_GATE_POS,
        disabled: false,
        promptText: hasEastGateKey
          ? '[E] 用村口大门钥匙开启东门（前往废土）'
          : '[E] 检查东村口大门（已锁死 · 找周村长拿钥匙）',
        rarityColorHex: hasEastGateKey ? '#F59E0B' : '#94A3B8',
      };
    }

    // 2. B02 -> 东村口单向捷径门 SHORTCUT_EAST_GATE (62, 34)
    if (!shortcutEastGateUnlocked && distXZ(playerPos, SOULS_MVP_SHORTCUT_DOOR_POS) <= 3.0) {
      const canUnboltFromNorth = playerPos.z >= SOULS_MVP_SHORTCUT_DOOR_POS.z - 0.5;
      return {
        kind: 'mvp_shortcut_door',
        id: 'SHORTCUT_EAST_GATE',
        position: SOULS_MVP_SHORTCUT_DOOR_POS,
        disabled: !canUnboltFromNorth,
        promptText: canUnboltFromNorth
          ? '[E] 拔开门闩 · 打通东村口单向捷径'
          : '单向铁门（从另一侧反锁 · 绕行 B05→B04→B02）',
        rarityColorHex: canUnboltFromNorth ? '#F59E0B' : '#94A3B8',
      };
    }

    // 3. MVP 拾取物（M-01 ~ M-09b）
    let bestPickup = null;
    let bestDist = Infinity;
    for (const pickup of SOULS_MVP_PICKUPS) {
      if (collectedPickupIds.has(pickup.id)) continue;
      const d = distXZ(playerPos, pickup.position);
      const dy = Math.abs((playerPos.y || 0) - (pickup.position.y || 0));
      if (d <= pickup.interactRadiusMeters && dy <= 1.8 && d < bestDist) {
        bestDist = d;
        bestPickup = pickup;
      }
    }
    if (bestPickup) {
      return {
        kind: 'mvp_pickup',
        id: bestPickup.id,
        pickup: bestPickup,
        position: bestPickup.position,
        disabled: false,
        promptText: `[E] 拾取 ${bestPickup.displayName}`,
        rarityColorHex: bestPickup.kind === 'weapon' ? '#F59E0B' : '#38BDF8',
      };
    }
    return null;
  }

  function tryInteract(player, callbacks = {}) {
    const hit = findNearestInteractable(player.position);
    if (!hit) return { triggered: false, kind: 'none' };

    if (hit.kind === 'mvp_east_gate') {
      if (!hasEastGateKey) {
        callbacks.onToast?.({
          title: '东村口大门已锁死',
          message: '唯一目标：沿着暖光笼灯绕行钢骨村，向周村长找回村口大门钥匙！',
          tone: 'warning',
        });
        return { triggered: true, kind: 'mvp_east_gate', unlocked: false };
      }
      eastGateOpened = true;
      ending719Triggered = true;
      callbacks.onEastGateUnlocked?.();
      callbacks.onToast?.({
        title: '东村口大门开启',
        message: ENDING_719_CAPTION,
        tone: 'rare',
      });
      return { triggered: true, kind: 'mvp_east_gate', unlocked: true, ending719Triggered: true };
    }

    if (hit.kind === 'mvp_shortcut_door') {
      if (hit.disabled) {
        callbacks.onToast?.({
          title: '单向捷径门反锁',
          message: '此门从北侧（B02 修械棚方向）反锁，请从南侧 B05→B04→B02 绕行后拔闩。',
          tone: 'warning',
        });
        return { triggered: false, kind: 'mvp_shortcut_door', reason: 'locked_from_other_side' };
      }
      shortcutEastGateUnlocked = true;
      callbacks.onShortcutUnlocked?.();
      callbacks.onToast?.({
        title: '单向捷径已打通',
        message: '已拔开东村口捷径门闩！现可 20 秒直通东门与周村长处。',
        tone: 'rare',
      });
      return { triggered: true, kind: 'mvp_shortcut_door', unlocked: true };
    }

    if (hit.kind === 'mvp_pickup') {
      const p = hit.pickup;
      collectedPickupIds.add(p.id);
      if (p.kind === 'weapon' && p.weaponId) {
        unlockedWeaponIds.add(p.weaponId);
        if (p.alsoUnlockWeaponId) unlockedWeaponIds.add(p.alsoUnlockWeaponId);
        activeWeaponId = p.weaponId;
        if (p.isLatheTemperUpgrade) {
          macheteTempered = true;
          callbacks.onLatheTemperUpgrade?.({ position: p.position, weapon: getActiveWeaponSpec() });
        }
      } else if (p.kind === 'flask') {
        flaskCount = Math.min(maxFlaskCount, flaskCount + (p.flaskCount || 1));
      } else if (p.kind === 'armor') {
        bonusDefense += p.defenseBonus || 2;
      } else if (p.kind === 'stash') {
        flaskCount = Math.min(maxFlaskCount, flaskCount + (p.flaskCount || 1));
        player.highEntropyAlloyBalance = (player.highEntropyAlloyBalance || 0) + (p.alloyReward || 15);
      } else if (p.kind === 'whetstone') {
        bossDamageBonusRatio += p.bossDamageBonus || 0.1;
        player.highEntropyAlloyBalance = (player.highEntropyAlloyBalance || 0) + (p.alloyReward || 20);
      } else if (p.kind === 'note') {
        readNoteIds.add(p.id);
      }
      callbacks.onToast?.({
        title: p.toastTitle,
        message: p.toastMessage,
        tone: p.kind === 'weapon' || p.kind === 'whetstone' ? 'rare' : 'info',
      });
      return { triggered: true, kind: 'mvp_pickup', pickup: p };
    }
    return { triggered: false, kind: 'none' };
  }

  function recordZhouChiefSpoken() {
    zhouDialogueCompleted = true;
    basementHatchUnlocked = true;
    return {
      dialogueText: ZHOU_CHIEF_MINIMAL_DIALOGUE,
      charLength: ZHOU_CHIEF_MINIMAL_DIALOGUE.length,
      basementHatchUnlocked: true,
    };
  }

  function grantEastGateKey() {
    hasEastGateKey = true;
    return {
      itemId: 'prop_east_gate_key',
      displayName: '村口大门钥匙',
      hasEastGateKey: true,
    };
  }

  function checkMechPilotGate() {
    if (!isSoulsMvpMode || mechDebugUnlocked) {
      return { allowed: true };
    }
    return {
      allowed: false,
      title: '纯人类单兵探索阶段',
      message: '机甲须前往 719 基地获取',
    };
  }

  function setMechDebugUnlocked(flag) {
    mechDebugUnlocked = Boolean(flag);
  }

  function getCurrentObjective() {
    if (ending719Triggered) {
      return {
        stageId: 'ending_719',
        title: ENDING_719_CAPTION,
        logicalPosition: { ...SOULS_MVP_HORIZON_719_POS },
        label: '719 基地远景',
      };
    }
    if (hasEastGateKey) {
      return {
        stageId: 'unlock_east_gate',
        title: '持村口大门钥匙返回东村口，开启大门',
        logicalPosition: { ...SOULS_MVP_EAST_GATE_POS },
        label: '东村口大门',
      };
    }
    if (zhouDialogueCompleted) {
      return {
        stageId: 'basement_boss',
        title: '下 B01 地下室击败变异巨鼠，夺回村口大门钥匙',
        logicalPosition: { x: 50, y: -6, z: 72 },
        label: 'B01 地下室',
      };
    }
    if (!unlockedWeaponIds.has('wep_scrap_crowbar') && !unlockedWeaponIds.has('wep_spring_steel_machete')) {
      return {
        stageId: 'b05_weapon',
        title: '找村口大门钥匙（在周村长处）· 先沿暖灯进 B05 取武器',
        logicalPosition: { x: 74.6, y: 0, z: 24.4 },
        label: 'B05 哨塔',
      };
    }
    if (!macheteTempered) {
      return {
        stageId: 'b02_machete',
        title: '找村口大门钥匙（在周村长处）· 穿 B04 赴 B02 车床淬刃',
        logicalPosition: { x: 23.0, y: 0.9, z: 54.5 },
        label: 'B02 修械棚',
      };
    }
    return {
      stageId: 'b01_zhou_chief',
      title: '找村口大门钥匙（在周村长处）· 经 B03 赴 B01 找周村长',
      logicalPosition: { x: 50.0, y: 0, z: 68.0 },
      label: 'B01 周村长家',
    };
  }

  function getSnapshot() {
    return {
      isSoulsMvpMode,
      activeWeapon: getActiveWeaponSpec(),
      macheteTempered,
      activeConsumable: getActiveConsumableSlot(),
      unlockedWeaponIds: Array.from(unlockedWeaponIds),
      flaskCount,
      maxFlaskCount,
      bonusDefense,
      bossDamageBonusRatio,
      collectedPickupIds: Array.from(collectedPickupIds),
      readNoteCount: readNoteIds.size,
      shortcutEastGateUnlocked,
      zhouDialogueCompleted,
      basementHatchUnlocked,
      hasEastGateKey,
      eastGateOpened,
      ending719Triggered,
      endingCaption: ending719Triggered ? ENDING_719_CAPTION : '',
      objective: getCurrentObjective(),
      pickups: SOULS_MVP_PICKUPS.map((p) => ({
        ...p,
        collected: collectedPickupIds.has(p.id),
      })),
    };
  }

  return {
    isSoulsMvpMode,
    step,
    getActiveWeaponSpec,
    switchWeaponSlot,
    cycleHumanWeapon,
    getActiveConsumableSlot,
    cycleActiveConsumable,
    tryUseSalineFlask,
    findNearestInteractable,
    tryInteract,
    recordZhouChiefSpoken,
    grantEastGateKey,
    checkMechPilotGate,
    setMechDebugUnlocked,
    getCurrentObjective,
    getSnapshot,
    getBonusDefense: () => bonusDefense,
    getBossDamageBonusRatio: () => bossDamageBonusRatio,
    isShortcutUnlocked: () => shortcutEastGateUnlocked,
    isEastGateOpened: () => eastGateOpened,
    hasEastGateKey: () => hasEastGateKey,
    isBasementHatchUnlocked: () => basementHatchUnlocked,
  };
}
