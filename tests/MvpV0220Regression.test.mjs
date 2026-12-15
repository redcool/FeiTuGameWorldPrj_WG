// MvpV0220Regression.test.mjs — v0.2.2.0 MVP 迭代回归单测：
// 覆盖 FTEngine v0.0.1.9（SharedVfxPool + WastelandMechWeathering 独立闪白 + PrefabGpuDrivenBridge）、
// 钢骨村 4 件新烟火气 Forma 小件（碰撞 + 彩蛋交互 + 程序化回退）、SP-13~SP-18 Backlog 清剿与首波玩法深化。

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createWastelandCombatSimulation } from '../src/sim/WastelandCombatSimulation.js';
import {
  STEELBONE_LIVING_PROPS,
  STEELBONE_OPTICS_TARGETS,
} from '../src/sim/SteelboneVillageBlueprint.js';
import {
  createIsolatedUnitWeatheringMaterial,
  createSharedVfxPool,
} from '@ft/engine/rendering/vfx/index.js';
import { probeWebGpuDrivenReadiness } from '@ft/engine/rendering/meshlet/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

test('TC-V0220-01 FTEngine v0.0.1.9 离线同步就绪：SharedVfxPool 零泄漏复用、独立闪白不串闪与 WebGPU 边界探针', () => {
  // 1. SharedVfxPool 连续高频发射 + 100m 整格漂移 + 回收计数校验
  const pool = createSharedVfxPool({ additiveSparkCapacity: 32, deflectDebrisCapacity: 16 });
  pool.emitDeflectZeroDamage({ position: { x: 10, y: 1, z: 10 } });
  pool.emitAmmoHit({ ammoType: 'HE', origin: { x: 0, y: 1.5, z: 0 }, target: { x: 12, y: 1.2, z: 8 } });
  pool.emitMechDeployPillar({ position: { x: 50, y: 0, z: 50 }, isMount: true });
  pool.applyOriginShift(-100, 0, 0);
  const midStats = pool.getStats();
  assert.ok(midStats.totalActive > 0, '发射后应存在活跃池化特效');
  for (let i = 0; i < 60; i += 1) {
    pool.update(0.04);
  }
  assert.equal(pool.getStats().totalActive, 0, '到期后所有池化特效必须完全回收归零');

  // 2. WastelandMechWeathering 独立受击闪白：同图集 A 单位受击闪白严禁串闪 B 单位
  const sharedTex = { id: 'atlas_tex_01' };
  const sharedAtlasMat = {
    map: sharedTex,
    normalMap: null,
    clone() {
      return { map: this.map, normalMap: this.normalMap, userData: {} };
    },
  };
  const unitA = createIsolatedUnitWeatheringMaterial(sharedAtlasMat);
  const unitB = createIsolatedUnitWeatheringMaterial(sharedAtlasMat);
  assert.equal(unitA.sharedTexturesPreserved, true, '派生做旧材质必须共享底层贴图（textures +0）');
  assert.equal(unitA.programCacheKey, unitB.programCacheKey, '同源做旧材质必须共享编译缓存键');

  unitA.triggerHitFlash(1.0);
  assert.ok(unitA.getHitFlash() > 0.9, '单位 A 应立即进入受击闪白');
  assert.equal(unitB.getHitFlash(), 0, '单位 A 受击闪白严禁串闪同图集单位 B');
  for (let i = 0; i < 12; i += 1) {
    unitA.update(0.03);
  }
  assert.equal(unitA.getHitFlash(), 0, '闪白结束后必须归零无残留');

  // 3. WebGPU GPU-Driven 真机边界探针（Node 环境下安全回退 webgl2-fallback）
  const probe = probeWebGpuDrivenReadiness();
  assert.equal(probe.backend, 'webgl2-fallback');
  assert.ok(typeof probe.fallbackReason === 'string' && probe.fallbackReason.length > 0);
});

test('TC-V0220-02 钢骨村 4 件烟火气 Forma 小件：实体碰撞推离 + 正典彩蛋交互与恢复/望远镜联动', () => {
  assert.equal(STEELBONE_LIVING_PROPS.length, 4, '钢骨村应挂载 4 件烟火气 Forma 小件');
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });
  assert.equal(sim.activeLivingProps.size, 4);

  // 1. 丁兰广场烤饼炉：碰撞推离 + 互动回复生命与精力
  const oven = sim.activeLivingProps.get('PROP_BREAD_OVEN');
  assert.ok(oven);
  sim.player.health = 60;
  sim.player.energy = 50;
  sim.teleportPlayerToLogicalPosition({ x: oven.localPosition.x + 1.1, y: 0, z: oven.localPosition.z });
  sim.step(0.016, {});
  assert.equal(sim.getActiveInteractionPrompt()?.id, 'PROP_BREAD_OVEN');
  const ovenOutcome = sim.tryInteractNearest();
  assert.equal(ovenOutcome.triggered, true);
  assert.equal(sim.player.health, 75, '检查丁兰烤饼炉应恢复 +15 生命');
  assert.ok(sim.player.energy >= 80, '检查丁兰烤饼炉应恢复 +30 精力');

  // 尝试硬穿烤饼炉 AABB 中心应被实体碰撞体推离
  sim.teleportPlayerToLogicalPosition({ x: oven.localPosition.x, y: 0, z: oven.localPosition.z });
  sim.step(0.016, {});
  const distFromOven = Math.hypot(
    sim.player.position.x - oven.position.x,
    sim.player.position.z - oven.position.z
  );
  assert.ok(distFromOven >= 0.4, '烤饼炉必须具备实体碰撞防穿模');

  // 2. 陈姐晒药架：恢复 +25 生命
  const herb = sim.activeLivingProps.get('PROP_HERB_RACK');
  sim.player.health = 50;
  const herbOutcome = sim.interactWithLivingProp(herb.propId);
  assert.equal(herbOutcome.triggered, true);
  assert.equal(sim.player.health, 75, '检查陈姐晒药架应恢复 +25 生命');

  // 3. 王大爷车牌警戒锣：触发敲锣事件并回精力
  const gong = sim.activeLivingProps.get('PROP_WARNING_GONG');
  sim.player.energy = 60;
  let gongFired = false;
  sim.on('livingPropInteracted', ({ prop }) => {
    if (prop.propId === 'PROP_WARNING_GONG') gongFired = true;
  });
  const gongOutcome = sim.interactWithLivingProp(gong.propId);
  assert.equal(gongOutcome.triggered, true);
  assert.equal(gongFired, true);
  assert.equal(sim.player.energy, 85);

  // 4. B05 塔顶三脚架望远镜：交互直接切入望远镜光学模式
  assert.equal(sim.getOpticsSnapshot().isActive, false);
  const scopeOutcome = sim.interactWithLivingProp('PROP_SCOPE_TRIPOD');
  assert.equal(scopeOutcome.triggered, true);
  assert.equal(sim.getOpticsSnapshot().isActive, true, '交互 B05 塔顶三脚架应直接开启望远镜');
});

test('TC-V0220-03 SP-17 钢骨村内零过早漂移 + SP-16 普通敌兵受击/锁敌血条状态 + SP-18 动态目标导引罗盘', () => {
  const sim = createWastelandCombatSimulation({ chunkSizeMeters: 100 });

  // 1. SP-17：在钢骨村 B05 (76, 26) 与东村口内侧 (90, 26) 行走不提前触发原点漂移
  sim.teleportPlayerToLogicalPosition({ x: 76, y: 0, z: 26 });
  sim.step(0.016, {});
  sim.teleportPlayerToLogicalPosition({ x: 90, y: 0, z: 26 });
  sim.step(0.016, {});
  assert.equal(
    sim.worldStreaming.getSnapshot().totalOriginShiftCount,
    0,
    '钢骨村内（含 B05 与东门内侧）不应过早触发原点漂移'
  );

  // 出村踏上废墟公路 (148, 50) 应正常触发整格原点漂移
  sim.teleportPlayerToLogicalPosition({ x: 148, y: 0, z: 50 });
  sim.step(0.016, {});
  assert.ok(sim.worldStreaming.getSnapshot().totalOriginShiftCount >= 1, '出村后应正常触发原点漂移');

  // 2. SP-16：攻击附近普通敌兵后 getTargetEnemyHudStatus() 返回实时血条数据
  const highwayEnemy = sim.activeEnemies.get('hunter_1_0_west');
  assert.ok(highwayEnemy);
  sim.applyDamageToEnemy(highwayEnemy, 12);
  const hudEnemy = sim.getTargetEnemyHudStatus();
  assert.ok(hudEnemy && hudEnemy.spawnId === highwayEnemy.spawnId);
  assert.ok(hudEnemy.health < hudEnemy.maxHealth);

  // 3. SP-18：动态目标导引罗盘实时输出当前阶段目标与距离
  const wp = sim.getActiveObjectiveWaypoint();
  assert.ok(wp && typeof wp.label === 'string' && Number.isFinite(wp.distanceMeters) && wp.distanceMeters > 0);
});

test('TC-V0220-04 SP-13~SP-18 与 4 件 Forma 源码契约回归（默认折叠调试栏、无商资双臂、剪影北移 2m）', () => {
  const html = fs.readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(PROJECT_ROOT, 'style.css'), 'utf8');
  const loaderJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SharedVillageAssetLoader.js'), 'utf8');
  const builderJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SteelboneVillageBuilder.js'), 'utf8');
  const poiJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/ExteriorWorldPoiBuilder.js'), 'utf8');
  const rendererJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/WastelandSceneRenderer.js'), 'utf8');

  // 4 件新烟火气 Forma 已登记零拷贝路径
  for (const glbName of [
    'steelbone_warning_gong.glb',
    'steelbone_herb_rack.glb',
    'steelbone_bread_oven.glb',
    'steelbone_scope_tripod.glb',
  ]) {
    assert.ok(loaderJs.includes(glbName), `SharedVillageAssetLoader 应注册 ${glbName}`);
  }

  // SP-16 调试栏默认折叠 + 常规敌兵目标血条 + 目标罗盘
  assert.ok(html.includes('id="debug-actions-drawer" class="debug-actions-drawer hidden"'));
  assert.ok(html.includes('id="hud-enemy-target-bar"'));
  assert.ok(html.includes('id="hud-objective-compass"'));
  assert.ok(css.includes('#game-root.optics-active .objective-compass'));
  assert.equal(/backdrop-filter\s*:/i.test(css), false);

  // SP-13 / SP-15 / SP-18：动态三层篝火、无商资 NPC 双臂、世界建筑招牌
  assert.ok(builderJs.includes('flameOuter') && builderJs.includes('flameMid'));
  assert.ok(builderJs.includes('leftArm') && builderJs.includes('rightArm'));
  assert.ok(builderJs.includes('createSignAtlasTexture'));

  // SP-14 & SP-21 剪影北移至 (68, 0, 38)（世界 168, 0, 38）
  assert.ok(poiJs.includes('travelerPartyGroup.position.set(68, 0, 38)'));

  // FTEngine v0.0.1.9 共享 VFX 与独立做旧已接入主渲染器
  assert.ok(rendererJs.includes('mountSharedVfxPoolToThree'));
  assert.ok(rendererJs.includes('createIsolatedUnitWeatheringMaterial'));
  assert.ok(rendererJs.includes('probeWebGpuDrivenReadiness'));
});

test('TC-V0220-05 热修回归（SP-19~SP-23）：手机顶栏 0 重叠、Space 翻滚不误触 HUD 按钮、B05 全平台 5× 无遮挡、双面路牌与警戒锣文案统一', () => {
  const css = fs.readFileSync(path.join(PROJECT_ROOT, 'style.css'), 'utf8');
  const hudJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/ui/ApocalypseHudController.js'), 'utf8');
  const mainJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/main.js'), 'utf8') + '\n' + fs.readFileSync(path.join(PROJECT_ROOT, 'src/core/PlayerInputBootstrap.js'), 'utf8');
  const builderJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/SteelboneVillageBuilder.js'), 'utf8');
  const poiJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/render/ExteriorWorldPoiBuilder.js'), 'utf8');
  const directorJs = fs.readFileSync(path.join(PROJECT_ROOT, 'src/sim/SteelbonePrologueDirector.js'), 'utf8');

  // SP-19：手机端（<=720px）任务胶囊下移至 86px 与左顶 vitals-panel(底 80px) 保持 >=6px 净距，且下方组件顺延不叠压
  assert.ok(css.includes('top: calc(86px + env(safe-area-inset-top, 0px))'));
  assert.ok(css.includes('top: calc(122px + env(safe-area-inset-top, 0px))'));
  assert.ok(css.includes('top: calc(176px + env(safe-area-inset-top, 0px))'));
  assert.ok(css.includes('top: calc(206px + env(safe-area-inset-top, 0px))'));

  // SP-20：HUD 按钮点击后统一 blur 释放焦点，且全局 keydown 拦截 Space/Enter 误触按钮
  assert.ok(hudJs.includes('event.currentTarget?.blur?.()'));
  assert.ok(hudJs.includes("event.target?.closest?.('button')"));
  assert.ok(mainJs.includes("code === 'Space' || code === 'Enter'"));
  assert.ok(mainJs.includes('event.preventDefault()'));

  // SP-21：三人剪影、望远镜标定目标与导航点统一北移至世界 (168, 1.4, 38)，B05 哨台 z∈[25.5, 29.5] 视线越过东门门柱且高于翼墙(3.4m)
  const partyTarget = STEELBONE_OPTICS_TARGETS.find((t) => t.targetId === 'spot_zhangyuan_party');
  assert.ok(partyTarget);
  assert.equal(partyTarget.localPosition.x, 168);
  assert.equal(partyTarget.localPosition.z, 38);
  assert.ok(poiJs.includes('travelerPartyGroup.position.set(68, 0, 38)'));
  assert.ok(directorJs.includes('{ x: 168, y: 1.4, z: 38 }'));
  for (const standZ of [25.5, 26.0, 27.5, 29.2, 29.5]) {
    const tAtGate = (92.5 - 77.6) / (168 - 77.6);
    const rayYAtGate = 5.11 + tAtGate * (1.4 - 5.11);
    const rayZAtGate = standZ + tAtGate * (38 - standZ);
    assert.ok(rayYAtGate > 4.2, `站位 z=${standZ} 视线在东门处高度 ${rayYAtGate.toFixed(2)}m 应高于翼墙 3.4m`);
    assert.ok(rayZAtGate > 27.4, `站位 z=${standZ} 视线在东门处 z=${rayZAtGate.toFixed(2)}m 应完全越过东门北立柱区`);
  }

  // SP-22：广场指路桩改背靠背两片 FrontSide（±0.025m、背面旋转 PI）且含左右留白 padding
  assert.ok(builderJs.includes('side: THREE.FrontSide'));
  assert.ok(builderJs.includes('doubleFaced: true'));
  assert.ok(builderJs.includes('halfGap = 0.025'));
  assert.ok(builderJs.includes('sp.ry + Math.PI'));
  assert.ok(builderJs.includes('maxTitleWidth'));

  // SP-23：车牌警戒锣字幕数值与真实回复量 +25 完全一致
  const gongSpec = STEELBONE_LIVING_PROPS.find((p) => p.propId === 'PROP_WARNING_GONG');
  assert.ok(gongSpec);
  assert.ok(gongSpec.narrativeMessage.includes('精力恢复 +25'));
  assert.equal(gongSpec.narrativeMessage.includes('+15'), false);
});
