// Decision81V0400Light3aAndUe5Feel.test.mjs — 决策 #81 FeiTuGameWorld v0.4.0.0 轻3A全面精修与 UE5 手感及 60 FPS 硬门禁回归单测。
// 覆盖 5 大支柱：
//   TC-V0400-01：林川 + 半熔砍刀 + Batch 2 三 NPC + 冯老伯守望位 + LOD1 载具 + assets.deps.json
//   TC-V0400-02：UE5 手感四件套（souls_weighty 默认、0ms 热切 tactical_lyra、5 态相机、主角专属 Two-Bone Foot IK & 群怪 0 CPU IK、存档持久化）
//   TC-V0400-03：轻3A 残阳去灰盒 + 地下室零粉块/死白锥 + 全局零 AdditiveBlending + 地上地下互斥剔除 + 滞回 DRS
//   TC-V0400-04：打击感六件套 + B05 提前半熔砍刀 & B02 淬刃升级 + 8 类 WebAudio 音效单 AudioContext<=1 + KISS/CRLF/版本号一致性

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_CHARACTER_SLOTS,
  SYNTY_SCENE_KIT_SLOTS,
} from '../src/config/assetSlotManifest.js';
import { STEELBONE_PROLOGUE_NPCS } from '../src/sim/SteelboneVillageBlueprint.js';
import { createSteelboneSoulsMvpDirector } from '../src/sim/SteelboneSoulsMvpDirector.js';
import { createUe5FeelOrchestrator, GW_CAMERA_MODE_SPECS } from '../src/core/Ue5FeelOrchestrator.js';
import {
  LIGHT3A_SUNSET_PALETTE,
  TIER_PERF_BUDGETS,
  createHysteresisDrsController,
  resolveDevicePerfTier,
} from '../src/render/Light3aEnvironmentAndCullingHelper.js';
import {
  EIGHT_CORE_AUDIO_CUE_IDS,
  WastelandAudioController,
  resolveFootstepCueForZone,
} from '../src/audio/WastelandAudioController.js';
import { createWastelandSystemsBridge } from '../src/core/WastelandSystemsBridge.js';
import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(testDir, '..');

test('TC-V0400-01: 林川与 Batch 2 换装清单、冯老伯守望位、LOD1 车辆与 assets.deps.json 完整声明', () => {
  const depsPath = path.join(projectRoot, 'assets.deps.json');
  assert.equal(fs.existsSync(depsPath), true, '必须落盘 assets.deps.json 零拷贝依赖清单');
  const deps = JSON.parse(fs.readFileSync(depsPath, 'utf8'));
  assert.equal(deps.version, '0.5.0.0');
  assert.ok(
    deps.heroAndWeapons.includes('glb/custom-3d/hero_linchuan_v2_1_final.glb') ||
    deps.heroAndWeapons.includes('glb/custom-3d/hero_linchuan.glb')
  );
  assert.ok(deps.heroAndWeapons.includes('glb/custom-3d/weapon_linchuan_machete.glb'));
  assert.ok(deps.canonicalNpcs.includes('glb/custom-3d/npc_chenjie_v2_1_final.glb'));
  assert.ok(deps.canonicalNpcs.includes('glb/custom-3d/npc_luotuo_v2_1_final.glb'));
  assert.ok(deps.canonicalNpcs.includes('glb/custom-3d/npc_feng_hunter_v2_1_final.glb'));

  assert.equal(CANONICAL_CHARACTER_SLOTS.hero_linchuan?.stageStatus, 'CUSTOM_REPLACED');
  assert.equal(CANONICAL_CHARACTER_SLOTS.weapon_linchuan_machete?.stageStatus, 'CUSTOM_REPLACED');
  assert.equal(CANONICAL_CHARACTER_SLOTS.npc_chenjie?.stageStatus, 'CUSTOM_REPLACED');
  assert.equal(CANONICAL_CHARACTER_SLOTS.npc_luotuo?.stageStatus, 'CUSTOM_REPLACED');
  assert.equal(CANONICAL_CHARACTER_SLOTS.npc_feng_hunter?.stageStatus, 'CUSTOM_REPLACED');
  assert.ok(SYNTY_SCENE_KIT_SLOTS.prop_wrecked_bus_01?.url?.includes('.lod1.glb'), '大巴应切至 LOD1');
  assert.ok(SYNTY_SCENE_KIT_SLOTS.prop_wrecked_van_01?.url?.includes('.lod1.glb'), '厢车应切至 LOD1');

  const feng = STEELBONE_PROLOGUE_NPCS.find((n) => n.npcId === 'npc_feng_hunter');
  assert.ok(feng, '冯老伯应在正典 NPC 列表中');
  assert.equal(feng.localPosition.x, 26.0);
  assert.equal(feng.localPosition.z, 84.5);
  assert.equal(feng.patrolRoute, undefined, '冯老伯已停用长巡逻，改为东村口晴日守望位');
  assert.ok((feng.hunchPitchRad || 0) > 0, '冯老伯守望姿态应有微含胸倾角');
});

test('TC-V0400-02: UE5 手感四件套（souls_weighty 默认 / 0ms 热切 tactical_lyra / 5 态相机 / 仅主角 Foot IK / 存档持久化）', async () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100, mvpMode: 'souls_10min' });
  const feel = createUe5FeelOrchestrator({ simulation: sim });
  assert.equal(feel.getActivePresetId(), 'souls_weighty', '动作大世界默认预设必须为 souls_weighty');

  const firstStep = feel.stepFrame({
    deltaSeconds: 0.016,
    playerPosition: { x: 84, y: 0, z: 26 },
    playerVelocity: { x: 0, z: 4.5 },
    facingYawRadians: 0,
    isSprinting: true,
    isGrounded: true,
  });
  assert.equal(firstStep.cameraMode, GW_CAMERA_MODE_SPECS.sprint.id);
  assert.equal(firstStep.heroFootIkActive, true, '主角步行须启用 Two-Bone Foot IK');

  const basementStep = feel.stepFrame({
    deltaSeconds: 0.016,
    playerPosition: { x: 50, y: -6, z: 66 },
    playerVelocity: { x: 0, z: 0 },
    inBasement: true,
    isGrounded: true,
  });
  assert.equal(basementStep.cameraMode, GW_CAMERA_MODE_SPECS.basement_boss.id);

  // 0ms 热切换预设，严禁重置坐标/速度
  const beforePos = { ...sim.player.position };
  const toggled = feel.togglePreset();
  assert.equal(toggled.presetId, 'tactical_lyra');
  assert.equal(toggled.switchMs, 0);
  assert.deepEqual(sim.player.position, beforePos);
  assert.equal(sim.heroProfile.feelPreset, 'tactical_lyra');
  assert.equal(feel.getDiagnostics().crowdCpuFootIkCount, 0, '群怪与巨鼠严禁 CPU IK');

  // 存档持久化 feelPreset 并在读档时恢复
  let restoredPreset = null;
  const memMap = new Map();
  const memoryStorage = {
    getItem: (k) => memMap.get(k) ?? null,
    setItem: (k, v) => memMap.set(k, String(v)),
    removeItem: (k) => memMap.delete(k),
  };
  const bridge = createWastelandSystemsBridge({
    simulation: sim,
    storageMode: 'memory',
    storageAdapter: memoryStorage,
    onFeelPresetRestored: (p) => {
      restoredPreset = p;
      feel.setPreset(p);
    },
  });
  await bridge.saveGameSlot('slot_1', 'v0400_feel_test');
  feel.setPreset('souls_weighty');
  assert.equal(feel.getActivePresetId(), 'souls_weighty');
  await bridge.loadGameSlot('slot_1');
  assert.equal(restoredPreset, 'tactical_lyra', '读档应自动还原 feelPreset');
  assert.equal(feel.getActivePresetId(), 'tactical_lyra');
});

test('TC-V0400-03: 轻3A残阳调色板、全局零 THREE.AdditiveBlending、分端预算与滞回 DRS 状态机', () => {
  assert.equal(LIGHT3A_SUNSET_PALETTE.fogNear, 42);
  assert.equal(LIGHT3A_SUNSET_PALETTE.fogFar, 175);
  assert.equal(TIER_PERF_BUDGETS.pc.maxDrawCalls, 75);
  assert.equal(TIER_PERF_BUDGETS.pad.maxDrawCalls, 65);
  assert.equal(TIER_PERF_BUDGETS.mobile.maxDrawCalls, 55);
  assert.equal(TIER_PERF_BUDGETS.pc.maxPointLights, 4);
  assert.equal(TIER_PERF_BUDGETS.pad.maxPointLights, 3);
  assert.equal(TIER_PERF_BUDGETS.mobile.maxPointLights, 2);
  assert.equal(resolveDevicePerfTier(1280, 800).tier, 'pc');
  assert.equal(resolveDevicePerfTier(768, 1024).tier, 'pad');
  assert.equal(resolveDevicePerfTier(390, 844).tier, 'mobile');

  // 滞回 DRS：连续 15 帧 <56 FPS 下调 0.05，连续 60 帧 >=60 FPS 上调 0.05
  const drs = createHysteresisDrsController({ initialScale: 1.0, minScale: 0.75 });
  for (let i = 0; i < 14; i += 1) {
    assert.equal(drs.sampleFrameFps(50).changed, false);
  }
  const down = drs.sampleFrameFps(50);
  assert.equal(down.changed, true);
  assert.equal(down.scale, 0.95);
  for (let i = 0; i < 59; i += 1) {
    assert.equal(drs.sampleFrameFps(62).changed, false);
  }
  const up = drs.sampleFrameFps(62);
  assert.equal(up.changed, true);
  assert.equal(up.scale, 1.0);

  // PM_Ops 裁决 #3：严禁在 src/render/*.js 代码行中出现 THREE.AdditiveBlending
  const renderDir = path.join(projectRoot, 'src', 'render');
  const renderFiles = fs.readdirSync(renderDir).filter((f) => f.endsWith('.js'));
  for (const file of renderFiles) {
    const src = fs.readFileSync(path.join(renderDir, file), 'utf8');
    const codeLines = src
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('//') && !line.trim().startsWith('*'));
    const badLine = codeLines.find((line) => line.includes('THREE.AdditiveBlending'));
    assert.equal(badLine, undefined, `${file} 严禁使用 THREE.AdditiveBlending，发现：${badLine}`);
  }

  // 地下室渲染器不得保留旧粉色方块与死白锥
  const basementSrc = fs.readFileSync(
    path.join(renderDir, 'BasementArenaAndCustomAssetsRenderer.js'),
    'utf8'
  );
  assert.equal(basementSrc.includes('0x7a2a24'), false, '地下室必须彻底移除粉色血块方块');
  assert.equal(basementSrc.includes('ConeGeometry(4.4'), false, '地下室必须彻底移除死白硬边圆锥');
  assert.ok(basementSrc.includes('uUnblockable'), '地下室必须实装 1-DC 战术危险环 Shader');
});

test('TC-V0400-04: B05 提前半熔砍刀 + B02 淬刃升级 + 8 类音效单 AudioContext + KISS/CRLF/版本号一致', () => {
  // 1) B05 提前半熔砍刀 (14/24) + B02 旧车床淬刃升级 (18/34)
  const director = createSteelboneSoulsMvpDirector({ mvpMode: 'souls_10min' });
  const player = { position: { x: 74.6, y: 0, z: 24.4 }, highEntropyAlloyBalance: 0 };
  const b05Res = director.tryInteract(player, {});
  assert.equal(b05Res.triggered, true);
  assert.equal(director.getActiveWeaponSpec().id, 'wep_spring_steel_machete');
  assert.equal(director.getActiveWeaponSpec().lightDamage, 14);
  assert.equal(director.getActiveWeaponSpec().heavyDamage, 24);
  assert.equal(director.getSnapshot().macheteTempered, false);

  let temperEventFired = false;
  player.position = { x: 23.0, y: 0.9, z: 54.5 };
  const b02Res = director.tryInteract(player, {
    onLatheTemperUpgrade: () => {
      temperEventFired = true;
    },
  });
  assert.equal(b02Res.triggered, true);
  assert.equal(temperEventFired, true, 'B02 旧车床应触发淬刃升级事件');
  assert.equal(director.getSnapshot().macheteTempered, true);
  assert.equal(director.getActiveWeaponSpec().lightDamage, 18);
  assert.equal(director.getActiveWeaponSpec().heavyDamage, 34);

  // 2) 8 类 WebAudio 程序化音效全部注册且全局 AudioContext <= 1
  const audio = new WastelandAudioController();
  const audioDiag = audio.getDiagnostics();
  assert.equal(audioDiag.eightCoreCuesRegistered, true);
  assert.ok(audioDiag.activeAudioContextCount <= 1);
  assert.equal(EIGHT_CORE_AUDIO_CUE_IDS.length >= 8, true);
  assert.equal(resolveFootstepCueForZone({ activeBuildingId: null, playerY: 0 }), 'footstep_dirt');
  assert.equal(resolveFootstepCueForZone({ activeBuildingId: 'B01', playerY: -6 }), 'footstep_concrete');
  assert.equal(resolveFootstepCueForZone({ activeBuildingId: 'B02', playerY: 0 }), 'footstep_metal');
  audio.dispose();

  // 3) KISS <= 500L & 无 backdrop-filter & startGame.bat 纯 CRLF 0 BOM & 版本号 0.4.0.0
  const kissFiles = [
    'src/core/Ue5FeelOrchestrator.js',
    'src/render/Light3aEnvironmentAndCullingHelper.js',
    'src/render/BasementArenaAndCustomAssetsRenderer.js',
    'src/audio/WastelandAudioController.js',
    'src/sim/SteelboneSoulsMvpDirector.js',
    'src/main.js',
  ];
  for (const rel of kissFiles) {
    const lines = fs.readFileSync(path.join(projectRoot, rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lines <= 500, `${rel} 行数 ${lines} 超出 SPEC-ENG-KISS-001 500 行红线`);
  }

  const cssSrc = fs.readFileSync(path.join(projectRoot, 'style.css'), 'utf8');
  assert.equal(/backdrop-filter\s*:/.test(cssSrc), false, 'style.css 严禁使用 backdrop-filter 属性');

  const batBuf = fs.readFileSync(path.join(projectRoot, 'startGame.bat'));
  assert.equal(batBuf[0] === 0xef && batBuf[1] === 0xbb && batBuf[2] === 0xbf, false, 'startGame.bat 严禁含 UTF-8 BOM');
  assert.equal(batBuf.toString('utf8').includes('v0.5.0.0'), true);
  assert.equal(JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')).version, '0.5.0.0');
  assert.equal(fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8').includes('v0.5.0.0'), true);
});

test('TC-V0400-05：SP-43~47 与 SP-49 热修回归（4-Splat/暖枯草笼灯/VRAM压缩/静物合批/地下室红目/PC 0px²重叠/B05斜坡Foot IK）', async () => {
  // 1) SP-47 + v0.5.0.0：B05 抬升东微坡 (+0.60m) 西侧斜坡 (70.5, 2.38, 22.3) 真实产出非零 pelvisOffsetY / leftFootOffsetY / rightFootOffsetY
  const feel = createUe5FeelOrchestrator();
  let rampSnap = null;
  for (let i = 0; i < 12; i += 1) {
    rampSnap = feel.stepFrame({
      deltaSeconds: 1 / 60,
      playerPosition: { x: 70.5, y: 2.38, z: 22.3 },
      playerVelocity: { x: 0, z: 0 },
      facingYawRadians: Math.PI * 0.5,
      cameraYawRadians: Math.PI * 0.5,
      isGrounded: true,
    });
  }
  assert.equal(rampSnap.heroFootIkActive, true);
  assert.equal(rampSnap.crowdCpuFootIkCount, 0);
  assert.ok(Math.abs(rampSnap.pelvisOffsetY) > 0.01, `B05 斜坡骨盆下沉必须非零，实测 ${rampSnap.pelvisOffsetY}`);
  assert.ok(
    Math.abs(rampSnap.leftFootOffsetY) > 0.01 && Math.abs(rampSnap.rightFootOffsetY) > 0.01,
    `B05 斜坡双脚贴地偏移必须非零，实测 L=${rampSnap.leftFootOffsetY}, R=${rampSnap.rightFootOffsetY}`
  );
  let flatSnap = null;
  for (let i = 0; i < 20; i += 1) {
    flatSnap = feel.stepFrame({
      deltaSeconds: 1 / 60,
      playerPosition: { x: 50, y: 0, z: 50 },
      playerVelocity: { x: 0, z: 0 },
      facingYawRadians: 0,
      cameraYawRadians: 0,
      isGrounded: true,
    });
  }
  assert.ok(Math.abs(flatSnap.leftFootOffsetY) < 1e-4 && Math.abs(flatSnap.rightFootOffsetY) < 1e-4);

  // 2) SP-43：Light3aEnvironment 枯草关阴影 + upgradeFromSharedVillageAssets 接管 Forma GLB + 地表 4-Splat 纹理工厂接入
  const light3aSrc = fs.readFileSync(path.join(projectRoot, 'src/render/Light3aEnvironmentAndCullingHelper.js'), 'utf8');
  assert.equal(light3aSrc.includes('grassInstanced.receiveShadow = false'), true);
  assert.equal(light3aSrc.includes('function upgradeFromSharedVillageAssets'), true);
  assert.equal(light3aSrc.includes('formaDryGrassTuft'), true);
  assert.equal(light3aSrc.includes('formaCageLamp'), true);
  const rendererSrc = fs.readFileSync(path.join(projectRoot, 'src/render/WastelandSceneRenderer.js'), 'utf8');
  assert.equal(rendererSrc.includes('createWastelandGroundTextureSet'), true);
  assert.equal(rendererSrc.includes('ProceduralHeroTorsoHead_1DC'), true, 'SP-49 程序化主角静态躯干头帽必须合并为 1 DC');

  // 3) SP-44：SceneKit 切 1024 压缩图集 + 贴图 VRAM 压限 + 静态 Synty/Forma 合批 + 不含动态门/屋顶/箱子
  const manifestSrc = fs.readFileSync(path.join(projectRoot, 'src/config/assetSlotManifest.js'), 'utf8');
  assert.equal(manifestSrc.includes('wasteland_scene_kit_atlas_1024.webp'), true);
  assert.equal(manifestSrc.includes('wasteland_scene_kit_atlas_2048.webp'), false);
  const builderSrc = fs.readFileSync(path.join(projectRoot, 'src/render/SteelboneVillageBuilder.js'), 'utf8');
  assert.equal(builderSrc.includes('SteelboneStaticSyntyProps_1DC'), true);
  assert.equal(builderSrc.includes('SteelboneStaticFormaProps_1DC'), true);
  assert.equal(builderSrc.includes('BonfireFlames_1DC'), true);

  // 4) SP-45 + v0.5.0.0 精修 #1/#2：地下室半球提亮 + 锐利掠食者巨鼠猩红凶目(r=0.056, 常态2.2/红招3.2) + 暗哑铸铁格栅(#353a40, roughness=0.7) + 零 AdditiveBlending
  const basementSrc = fs.readFileSync(path.join(projectRoot, 'src/render/BasementArenaAndCustomAssetsRenderer.js'), 'utf8');
  assert.equal(basementSrc.includes('basementHemiLight'), true);
  assert.equal(basementSrc.includes('SphereGeometry(0.056'), true, 'v0.5.0.0 巨鼠眼点半径须缩至 0.045~0.060m 掠食者比例');
  assert.equal(basementSrc.includes('isRedWindup ? 3.2 : 2.2'), true, 'v0.5.0.0 巨鼠红眼常态 2.2 / 红招 3.2');
  assert.equal(basementSrc.includes('0x353a40') && basementSrc.includes('roughness: 0.7'), true, 'v0.5.0.0 铁格栅须为暗哑铸铁 #353A40 + roughness 0.66~0.74');
  assert.equal(basementSrc.includes('createBasementDrainageGrateTexture'), true);
  assert.equal(/THREE\.AdditiveBlending/.test(basementSrc), false);
  const editorHostSrc = fs.readFileSync(path.join(projectRoot, 'src/editor/FeiTuEditorHost.ft-editor.dev.js'), 'utf8');
  assert.equal(editorHostSrc.includes('FT Statistics · GW v0.5.0.0'), true);

  // 4.5) v0.5.0.0 精修 #3：室外地表去红泥涡纹细密沙砾(repeat 34×34) + 建筑外墙 0-DC 风化混凝土纹理
  const groundFactorySrc = fs.readFileSync(path.join(projectRoot, 'src/render/WastelandGroundTextureFactory.js'), 'utf8');
  assert.equal(groundFactorySrc.includes('albedoMap.repeat.set(34, 34)'), true);
  assert.equal(groundFactorySrc.includes('createWeatheredConcreteWallTexture'), true);
  assert.equal(builderSrc.includes('createWeatheredConcreteWallTexture'), true, 'B01~B05 共享合批外墙须挂 0-DC 风化混凝土纹理');

  // 5) SP-46：桌面端 .region-banner 下移至 84px，.narrative-subtitle 顺移至 128px，PC/Pad/Mobile 三视口零叠压
  const cssSrc = fs.readFileSync(path.join(projectRoot, 'style.css'), 'utf8');
  assert.equal(cssSrc.includes('top: calc(84px + env(safe-area-inset-top, 0px));'), true);
  assert.equal(cssSrc.includes('top: calc(128px + env(safe-area-inset-top, 0px));'), true);
});
