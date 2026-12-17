// WastelandSystemsBridge.js — 《废土中的正义》v0.2.8.3 存档 / 国际化与 SDF 预热 / 动画状态机三合一业务桥接器。
// 严格遵守 SPEC-ENG-KISS-001（<= 450L）与零 DOM 硬依赖设计，Node 单测与浏览器真机同源运行：
//   1. SaveSystem（storageMode:'auto' + 3 手动槽 + autosave + Schema 迁移 + 损坏隔离自愈）；
//   2. LocalizationManager（zh-CN 全量 + en-US 核心词典覆盖 HUD/罗盘/暂停菜单/多槽存档面板 + prewarmSdfTextTarget 首帧零缺字）；
//   3. AnimationStateMachine（林川轻魂动作状态图，含平滑 fadeWeight、翻滚->轻砍取消窗与原生 360° 前肩滚零退化守卫）。

import { createSaveSystem, DEFAULT_AUTOSAVE_SLOT } from '@ft/engine/world/SaveSystem.js';
import { createLocalizationManager } from '@ft/engine/ui/LocalizationManager.js';
import { createAnimationStateMachine } from '@ft/engine/animation/AnimationStateMachine.js';

export const WASTELAND_I18N_DICTIONARIES = Object.freeze({
  'zh-CN': Object.freeze({
    hud: Object.freeze({
      hp: '生命',
      energy: '精力',
      alloy: '高熵合金',
      exploration: '钢骨村探索',
      pity: '保底',
      load: '负重',
      study: '学习',
      weapon_left: '左 · 管钳',
      weapon_right: '右 · 砍刀',
      controls_hint: 'WASD 移动 · Space 翻滚 · E 攀爬/交互 · V 望远镜 · Z 变焦 · F 标定 · J/K 斩击 · Q 锁定 · X 扫描 · F5/F9 存读档',
      save_ok: '存档已写入 [{slot}]（高熵合金 {alloy}）',
      load_ok: '已读取存档 [{slot}]（恢复坐标与主线进度）',
      save_corrupt_recovered: '存档 [{slot}] 已损坏，已自动隔离并恢复安全快照',
      scan_hit: '废土脉冲扫描：32m 内发现 {crates} 处补给点、{enemies} 个敌对目标',
      scan_cooldown: '探测扫描冷却中（剩余 {sec}s）',
      dummy_hit: '试刀靶桩命中：伤害 {dmg}（安全区练手无消耗）',
    }),
    compass: Object.freeze({
      north: '北',
      east: '东',
      south: '南',
      west: '西',
      front: '正前',
      back: '背后',
      left: '左侧',
      right: '右侧',
      b01: 'B01 周村长棚屋',
      b02: 'B02 旧车床修械棚',
      b03: 'B03 废品零件库',
      b04: 'B04 废弃诊所',
      b05: 'B05 东村口哨塔',
      east_gate: '东村口防线大门',
      objective_default: '探索钢骨村并整备出发',
    }),
    menu: Object.freeze({
      title: '废土战术暂停菜单',
      sound_on: '音效：开',
      sound_off: '音效：静音',
      optics: '望远镜',
      debug_drawer: '调试',
      resume: '继续游戏',
      save_panel: '多槽存档',
      settings: '设置',
      language_toggle: '语言：简体中文',
      anim_editor: '动作混合器',
    }),
    savePanel: Object.freeze({
      title: '多槽废土档案管理',
      autosave: '自动存档',
      slot_1: '手动槽位 1',
      slot_2: '手动槽位 2',
      slot_3: '手动槽位 3',
      empty_slot: '空档案槽位',
      btn_save: '写入存档 [F5]',
      btn_load: '读取存档 [F9]',
      saved_at: '保存时间：{time}',
      corrupt_healed: '已隔离坏档并恢复',
    }),
    signs: Object.freeze({
      b01: 'B01 · 周村长棚屋安全区',
      b02: '修械工坊 · 整备台',
      b03: '废品库 · 注意危险',
      b04: '废弃诊所 · 医疗点',
      b05: '东村口哨塔 · 3.56m',
      east_gate: '东门防线 · 外出通道',
    }),
    combat: Object.freeze({
      deflect: '0 装甲弹开',
      crit: '暴击!',
      honed_tier2: '二段淬刃完成：砍刀攻击 +4，破防效率 +15%',
    }),
  }),
  'en-US': Object.freeze({
    hud: Object.freeze({
      hp: 'HP',
      energy: 'STAMINA',
      alloy: 'ALLOY',
      exploration: 'Steelbone',
      pity: 'Pity',
      load: 'Load',
      study: 'Drill',
      weapon_left: 'L · Wrench',
      weapon_right: 'R · Machete',
      controls_hint: 'WASD Move · Space Roll · E Interact · V Optics · Z Zoom · F Mark · J/K Slash · Q Lock · X Scan · F5/F9 Save/Load',
      save_ok: 'Saved [{slot}] (Alloy {alloy})',
      load_ok: 'Loaded [{slot}] (World & Hero restored)',
      save_corrupt_recovered: 'Slot [{slot}] corrupted; quarantined and recovered',
      scan_hit: 'BoxScan 32m: {crates} caches, {enemies} hostiles',
      scan_cooldown: 'Scan cooling down ({sec}s)',
      dummy_hit: 'Practice Dummy hit: {dmg} DMG',
    }),
    compass: Object.freeze({
      north: 'N',
      east: 'E',
      south: 'S',
      west: 'W',
      front: 'Ahead',
      back: 'Behind',
      left: 'Left',
      right: 'Right',
      b01: 'B01 Chief Shelter',
      b02: 'B02 Lathe Shed',
      b03: 'B03 Scrap Depot',
      b04: 'B04 Clinic',
      b05: 'B05 East Tower',
      east_gate: 'East Gate',
      objective_default: 'Explore Steelbone Village',
    }),
    menu: Object.freeze({
      title: 'Tactical Pause Menu',
      sound_on: 'Audio: ON',
      sound_off: 'Audio: MUTE',
      optics: 'Optics',
      debug_drawer: 'Debug',
      resume: 'Resume',
      save_panel: 'Save Slots',
      settings: 'Settings',
      language_toggle: 'Lang: English',
      anim_editor: 'Anim Mixer',
    }),
    savePanel: Object.freeze({
      title: 'Wasteland Save Slots',
      autosave: 'Autosave',
      slot_1: 'Manual Slot 1',
      slot_2: 'Manual Slot 2',
      slot_3: 'Manual Slot 3',
      empty_slot: 'Empty Slot',
      btn_save: 'Save [F5]',
      btn_load: 'Load [F9]',
      saved_at: 'Saved: {time}',
      corrupt_healed: 'Corrupt slot isolated',
    }),
    signs: Object.freeze({
      b01: 'B01 Shelter 03',
      b02: 'B02 Lathe Workshop',
      b03: 'B03 Scrap Depot',
      b04: 'B04 Clinic',
      b05: 'B05 Watchtower',
      east_gate: 'East Gate Perimeter',
    }),
    combat: Object.freeze({
      deflect: '0 DEFLECT',
      crit: 'CRIT!',
      honed_tier2: 'Blade Tier-2 Tempered: +4 ATK',
    }),
  }),
});

/**
 * 创建林川轻魂动作状态机（零 GC evaluate，支持翻滚->轻砍取消窗与死亡霸体保护）。
 */
export function createLinChuanAnimationStateMachine() {
  const sm = createAnimationStateMachine({
    initialState: 'Idle',
    defaultCrossFadeSeconds: 0.1,
    initialParams: { isDead: false, isClimbing: false, isFalling: false, speed: 0 },
    states: [
      { id: 'Idle', clip: 'Idle', duration: 2.0, loop: true },
      { id: 'Walk', clip: 'Walk', duration: 0.9, loop: true },
      { id: 'Run', clip: 'Run', duration: 0.72, loop: true },
      { id: 'Roll', clip: 'Roll', duration: 0.52, loop: false, clampAtEnd: true, autoExitOnFinish: 'Idle' },
      { id: 'AttackLight', clip: 'AttackLight', duration: 0.42, loop: false, clampAtEnd: true, autoExitOnFinish: 'Idle' },
      { id: 'AttackHeavy', clip: 'AttackHeavy', duration: 0.68, loop: false, clampAtEnd: true, autoExitOnFinish: 'Idle' },
      { id: 'Climb', clip: 'Climb', duration: 1.0, loop: true },
      { id: 'Fall', clip: 'Fall', duration: 0.6, loop: true },
      { id: 'Land', clip: 'Land', duration: 0.24, loop: false, clampAtEnd: true, autoExitOnFinish: 'Idle' },
      { id: 'HitReact', clip: 'HitReact', duration: 0.34, loop: false, clampAtEnd: true, autoExitOnFinish: 'Idle' },
      { id: 'Death', clip: 'Death', duration: 1.1, loop: false, clampAtEnd: true, blockAnyState: true },
    ],
    transitions: [
      { from: '*', to: 'Death', priority: 100, crossFadeSeconds: 0.08, bypassBlockAnyState: true, conditions: [{ param: 'isDead', op: '==', value: true }] },
      { from: 'Death', to: 'Idle', priority: 95, crossFadeSeconds: 0.1, conditions: [{ param: 'isDead', op: '==', value: false }] },
      { from: '*', to: 'HitReact', priority: 80, crossFadeSeconds: 0.06, conditions: [{ param: 'hit', op: 'trigger' }, { param: 'isDead', op: '==', value: false }] },
      { from: '*', to: 'Climb', priority: 75, crossFadeSeconds: 0.08, conditions: [{ param: 'isClimbing', op: '==', value: true }] },
      { from: 'Climb', to: 'Idle', priority: 74, crossFadeSeconds: 0.08, conditions: [{ param: 'isClimbing', op: '==', value: false }] },
      { from: '*', to: 'Roll', priority: 70, crossFadeSeconds: 0.06, conditions: [{ param: 'roll', op: 'trigger' }, { param: 'isDead', op: '==', value: false }] },
      // 翻滚末段 (>=0.68) 平滑取消接轻砍，实现魂系连贯手感
      { from: 'Roll', to: 'AttackLight', priority: 72, crossFadeSeconds: 0.08, hasExitTime: true, exitTime: 0.68, conditions: [{ param: 'attackLight', op: 'trigger' }] },
      { from: '*', to: 'AttackHeavy', priority: 65, crossFadeSeconds: 0.08, conditions: [{ param: 'attackHeavy', op: 'trigger' }] },
      { from: '*', to: 'AttackLight', priority: 64, crossFadeSeconds: 0.07, conditions: [{ param: 'attackLight', op: 'trigger' }] },
      { from: '*', to: 'Fall', priority: 60, crossFadeSeconds: 0.08, conditions: [{ param: 'isFalling', op: '==', value: true }] },
      { from: 'Fall', to: 'Land', priority: 62, crossFadeSeconds: 0.06, conditions: [{ param: 'isFalling', op: '==', value: false }] },
      { from: 'Idle', to: 'Run', priority: 20, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '>=', value: 3.2 }] },
      { from: 'Idle', to: 'Walk', priority: 15, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '>', value: 0.25 }] },
      { from: 'Walk', to: 'Run', priority: 20, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '>=', value: 3.2 }] },
      { from: 'Walk', to: 'Idle', priority: 15, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '<=', value: 0.2 }] },
      { from: 'Run', to: 'Walk', priority: 18, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '<', value: 3.0 }, { param: 'speed', op: '>', value: 0.25 }] },
      { from: 'Run', to: 'Idle', priority: 18, crossFadeSeconds: 0.1, conditions: [{ param: 'speed', op: '<=', value: 0.2 }] },
    ],
  });
  sm.setParam('isDead', false);
  sm.setParam('isClimbing', false);
  sm.setParam('isFalling', false);
  sm.setParam('speed', 0);
  return sm;
}

/**
 * 创建存档 / 国际化 / 动画状态机三合一业务桥接器。
 */
export function createWastelandSystemsBridge({
  simulation = null,
  sdfTextRenderer = null,
  eventBus = null,
  storageMode = 'auto',
  storageAdapter = null,
  namespace = 'feitu_gw_v0280',
  onFeelPresetRestored = null,
} = {}) {
  // 1. 多槽安全存档（storageMode:'auto' + 3 手动槽 + autosave + Schema 1->2 迁移）
  const saveSystem = createSaveSystem({
    namespace,
    storageMode,
    storageAdapter,
    maxManualSlots: 3,
    latestVersion: 2,
    minStartVersion: 1,
    eventBus,
    migrations: [
      {
        fromVersion: 1,
        toVersion: 2,
        migrate(oldData) {
          return {
            ...oldData,
            schemaVersion: 2,
            weaponEnhancementLevel: Number(oldData.weaponEnhancementLevel) || (oldData.weaponBladeHoned ? 1 : 0),
          };
        },
      },
    ],
    defaultPayloadFactory: () => captureSimulationPayload(),
  });

  // 2. 多语言与 3D SDF 首帧零缺字预热
  const i18n = createLocalizationManager({
    defaultLocale: 'zh-CN',
    fallbackLocale: 'zh-CN',
    dictionaries: WASTELAND_I18N_DICTIONARIES,
    eventBus,
  });

  let lastPrewarmReport = null;
  function prewarmSdfTarget(target = sdfTextRenderer) {
    if (!target) return null;
    lastPrewarmReport = i18n.prewarmSdfTextTarget(target, {
      namespaces: ['signs', 'combat', 'compass'],
      maxGlyphs: 256,
    });
    return lastPrewarmReport;
  }
  function translateSafe(key, params = null) {
    const out = i18n.t(key, params || undefined);
    if (out === undefined || out === null || out === '') return String(key || '');
    return String(out);
  }
  if (sdfTextRenderer) {
    prewarmSdfTarget(sdfTextRenderer);
  }

  // 3. 林川动画状态机
  const animStateMachine = createLinChuanAnimationStateMachine();
  let lastActionState = 'IDLE';

  function captureSimulationPayload() {
    if (!simulation) {
      return {
        schemaVersion: 2,
        logicalPosition: { x: 50, y: 0, z: 50 },
        playerHealth: 100,
        playerEnergy: 100,
        alloyBalance: 0,
        weaponBladeHoned: false,
        weaponEnhancementLevel: 0,
        worldFlags: {},
        openedContainerIds: [],
        unlockedDoorIds: [],
        spottedTargetIds: [],
      };
    }
    const pos = simulation.getPlayerLogicalPosition();
    return {
      schemaVersion: 2,
      logicalPosition: { x: pos.x, y: pos.y || 0, z: pos.z },
      playerHealth: simulation.player.health,
      playerEnergy: simulation.player.energy,
      alloyBalance: simulation.player.highEntropyAlloyBalance,
      weaponBladeHoned: Boolean(simulation.heroProfile?.weaponBladeHoned),
      weaponEnhancementLevel: Number(simulation.heroProfile?.weaponEnhancementLevel || (simulation.heroProfile?.weaponBladeHoned ? 1 : 0)),
      feelPreset: simulation.heroProfile?.feelPreset || 'souls_weighty',
      worldFlags: { ...(simulation.worldSave?.flags || {}) },
      openedContainerIds: [...(simulation.worldSave?.openedContainerIds || [])],
      unlockedDoorIds: [...(simulation.worldSave?.unlockedDoorIds || [])],
      spottedTargetIds: [...(simulation.worldSave?.spottedTargetIds || [])],
      regionTitle: simulation.getCurrentRegionTitle?.() || '钢骨村',
    };
  }

  function applyLoadedPayloadToSimulation(payload) {
    if (!simulation || !payload || typeof payload !== 'object') return false;
    if (payload.feelPreset && simulation.heroProfile) {
      simulation.heroProfile.feelPreset = payload.feelPreset;
      onFeelPresetRestored?.(payload.feelPreset);
    }
    if (typeof simulation.restoreFromSavePayload === 'function') {
      return simulation.restoreFromSavePayload(payload);
    }
    if (payload.logicalPosition && typeof simulation.teleportPlayerToLogicalPosition === 'function') {
      simulation.teleportPlayerToLogicalPosition({
        x: Number(payload.logicalPosition.x) || 50,
        y: Number(payload.logicalPosition.y) || 0,
        z: Number(payload.logicalPosition.z) || 50,
      });
    }
    if (Number.isFinite(payload.playerHealth)) simulation.player.health = payload.playerHealth;
    if (Number.isFinite(payload.playerEnergy)) simulation.player.energy = payload.playerEnergy;
    if (Number.isFinite(payload.alloyBalance)) simulation.player.highEntropyAlloyBalance = payload.alloyBalance;
    if (payload.worldFlags && simulation.worldSave?.flags) {
      Object.assign(simulation.worldSave.flags, payload.worldFlags);
    }
    return true;
  }

  async function saveGameSlot(slotId = DEFAULT_AUTOSAVE_SLOT, label = '') {
    const payload = captureSimulationPayload();
    const res = await saveSystem.saveSlot(slotId, payload, {
      label: label || (slotId === DEFAULT_AUTOSAVE_SLOT ? '自动存档' : `手动存档 ${slotId}`),
      summary: {
        region: payload.regionTitle || '钢骨村',
        alloy: payload.alloyBalance,
        hp: Math.round(payload.playerHealth),
      },
    });
    return { ...res, message: i18n.t('hud.save_ok', { slot: slotId, alloy: payload.alloyBalance }) };
  }

  async function loadGameSlot(slotId = DEFAULT_AUTOSAVE_SLOT) {
    const res = await saveSystem.loadSlot(slotId);
    if (res?.data) {
      applyLoadedPayloadToSimulation(res.data);
    }
    const recoveredFromCorruption = Boolean(res?.recovered || res?.corrupted);
    const msgKey = recoveredFromCorruption ? 'hud.save_corrupt_recovered' : 'hud.load_ok';
    return { ...res, recoveredFromCorruption, message: i18n.t(msgKey, { slot: slotId }) };
  }

  async function listSaveSlots() {
    return saveSystem.listSlots();
  }

  function stepAnimationStateMachine(dtSeconds, playerSnapshot) {
    if (!playerSnapshot) return animStateMachine.evaluate(dtSeconds);
    const act = String(playerSnapshot.actionState || 'IDLE');
    const speed = Math.hypot(playerSnapshot.velocity?.x || 0, playerSnapshot.velocity?.z || 0);
    animStateMachine.setParam('speed', speed);
    animStateMachine.setParam('isDead', act === 'DEAD' || (playerSnapshot.health ?? 1) <= 0);
    animStateMachine.setParam('isClimbing', act === 'CLIMB');
    animStateMachine.setParam('isFalling', act === 'FALL');
    if (act !== lastActionState) {
      if (act === 'ROLL') animStateMachine.setTrigger('roll');
      else if (act === 'ATTACK_LIGHT') animStateMachine.setTrigger('attackLight');
      else if (act === 'ATTACK_HEAVY') animStateMachine.setTrigger('attackHeavy');
      else if (act === 'HIT_REACT') animStateMachine.setTrigger('hit');
      lastActionState = act;
    }
    return animStateMachine.evaluate(dtSeconds);
  }

  function getDiagnostics() {
    return {
      saveSystem: saveSystem.getDiagnostics(),
      i18n: { ...i18n.getDiagnostics(), lastPrewarmReport },
      animStateMachine: animStateMachine.getDiagnostics(),
    };
  }

  function dispose() {
    saveSystem.dispose();
    i18n.dispose();
  }

  return {
    saveSystem,
    i18n,
    animStateMachine,
    prewarmSdfTarget,
    translateSafe,
    saveGameSlot,
    loadGameSlot,
    listSaveSlots,
    captureSimulationPayload,
    stepAnimationStateMachine,
    getDiagnostics,
    dispose,
  };
}
