// ApocalypseHudController.js — 《废土中的正义》Apocalypse 工业铆钉风 DOM HUD、180° 军用方位罗盘、世界头顶名牌与死亡双模式弹窗编排器。

import { createWorldOverheadHudOverlay } from '@ft/engine/ui/world-overhead-ui/index.js';
import { STEELBONE_COMPASS_LANDMARKS } from '../sim/SteelboneVillageBlueprint.js';
import { projectMilitaryCompass } from './MilitaryCompassProjector.js';

export class ApocalypseHudController {
  constructor(simulation, audioController, sceneRenderer = null) {
    this.simulation = simulation;
    this.audioController = audioController;
    this.sceneRenderer = sceneRenderer;

    this.healthFillElement = document.getElementById('hud-health-fill');
    this.healthLabelElement = document.getElementById('hud-health-label');
    this.energyFillElement = document.getElementById('hud-energy-fill');
    this.energyLabelElement = document.getElementById('hud-energy-label');
    this.alloyValueElement = document.getElementById('hud-alloy-value');
    this.villageProgressElement = document.getElementById('hud-village-progress');
    this.mechStatusElement = document.getElementById('hud-mech-status');
    this.regionBannerElement = document.getElementById('hud-region-banner');
    this.regionTitleElement = document.getElementById('hud-region-title');
    this.objectiveCompassElement = document.getElementById('hud-objective-compass');
    this.compassTicksContainer = document.getElementById('hud-compass-ticks');
    this.compassLandmarksContainer = document.getElementById('hud-compass-landmarks');
    this.compassObjectivePin = document.getElementById('hud-compass-objective-pin');
    this.compassEdgeLeft = document.getElementById('hud-compass-edge-left');
    this.compassEdgeRight = document.getElementById('hud-compass-edge-right');
    this.compassArrowElement = document.getElementById('hud-compass-arrow');
    this.compassBearingElement = document.getElementById('hud-compass-bearing');
    this.compassLabelElement = document.getElementById('hud-compass-label');
    this.enemyTargetBarElement = document.getElementById('hud-enemy-target-bar');
    this.enemyTargetNameElement = document.getElementById('hud-enemy-target-name');
    this.enemyTargetBadgeElement = document.getElementById('hud-enemy-target-badge');
    this.enemyTargetFillElement = document.getElementById('hud-enemy-target-fill');
    this.enemyTargetHpElement = document.getElementById('hud-enemy-target-hp');
    this.debugDrawerButton = document.getElementById('btn-toggle-debug-drawer');
    this.debugDrawerElement = document.getElementById('debug-actions-drawer');
    this.narrativeSubtitleElement = document.getElementById('hud-narrative-subtitle');
    this.narrativeTitleElement = document.getElementById('hud-narrative-title');
    this.narrativeTextElement = document.getElementById('hud-narrative-text');
    this.lootToastElement = document.getElementById('hud-loot-toast');
    this.lootToastStripeElement = document.getElementById('hud-loot-toast-stripe');
    this.lootToastTierElement = document.getElementById('hud-loot-toast-tier');
    this.lootToastPityElement = document.getElementById('hud-loot-toast-pity');
    this.lootToastItemElement = document.getElementById('hud-loot-toast-item');
    this.lootToastNoteElement = document.getElementById('hud-loot-toast-note');
    this.bossPanelElement = document.getElementById('hud-boss-panel');
    this.bossTitleElement = document.getElementById('hud-boss-title');
    this.bossFillElement = document.getElementById('hud-boss-fill');
    this.scavengePromptElement = document.getElementById('hud-scavenge-prompt');
    this.scavengePromptTextElement = document.getElementById('hud-scavenge-prompt-text');
    this.hitVignetteElement = document.getElementById('hud-hit-vignette');
    this.perfMetricsElement = document.getElementById('hud-perf-metrics');
    this.muteButtonElement = document.getElementById('btn-toggle-mute');
    this.muteButtonLabelElement = document.getElementById('btn-toggle-mute-label');

    // v0.2.0.0：钢骨村学习关追踪条与纯矢量 SVG 望远镜覆盖层
    this.prologueProgressElement = document.getElementById('hud-prologue-progress');
    this.worldCarryElement = document.getElementById('hud-world-carry');
    this.prologueObjectiveElement = document.getElementById('hud-prologue-objective');
    this.gameRootElement = document.getElementById('game-root');
    this.opticsOverlayElement = document.getElementById('hud-optics-overlay');
    this.opticsZoomElement = document.getElementById('hud-optics-zoom');
    this.opticsHeadingElement = document.getElementById('hud-optics-heading');
    this.opticsSpotCountElement = document.getElementById('hud-optics-spot-count');
    this.opticsTargetLabelElement = document.getElementById('hud-optics-target-label');
    this.opticsTargetMetaElement = document.getElementById('hud-optics-target-meta');
    this.opticsReticleDiamondElement = document.getElementById('hud-optics-reticle-diamond');

    this.deathModalElement = document.getElementById('death-modal-overlay');
    this.deathTitleElement = document.getElementById('death-modal-title');
    this.deathPrimaryButton = document.getElementById('btn-death-option-1');
    this.deathPrimaryDesc = document.getElementById('death-option-1-desc');
    this.deathSecondaryButton = document.getElementById('btn-death-option-2');
    this.deathSecondaryDesc = document.getElementById('death-option-2-desc');

    this.regionBannerRemainingSeconds = 3.4;
    this.narrativeRemainingSeconds = 0;
    this.lootToastRemainingSeconds = 0;
    this.hitVignetteAlpha = 0;
    this.boundDeathOptions = [];

    this.bindButtons();
    this.bindSimulationEvents();
    this.initCompassElementPools();
    this.overheadOverlay =
      typeof document !== 'undefined'
        ? createWorldOverheadHudOverlay({
            container: this.gameRootElement || document.body,
            poolSize: 16,
          })
        : null;
    this.showRegionBanner(simulation.getCurrentRegionTitle());
  }

  /**
   * 预分配 180° 军用罗盘刻度槽与地标槽，运行期严格零 DOM 创建/销毁。
   */
  initCompassElementPools() {
    this.compassTickPool = [];
    this.compassLandmarkPool = [];
    if (this.compassTicksContainer) {
      for (let i = 0; i < 16; i += 1) {
        const el = document.createElement('div');
        el.className = 'compass-tick';
        el.style.display = 'none';
        el.innerHTML = '<span class="compass-tick-mark"></span><span class="compass-tick-text"></span>';
        this.compassTicksContainer.appendChild(el);
        this.compassTickPool.push({
          root: el,
          textEl: el.querySelector('.compass-tick-text'),
        });
      }
    }
    if (this.compassLandmarksContainer) {
      for (let i = 0; i < STEELBONE_COMPASS_LANDMARKS.length; i += 1) {
        const el = document.createElement('div');
        el.className = 'compass-landmark-pin';
        el.style.display = 'none';
        this.compassLandmarksContainer.appendChild(el);
        this.compassLandmarkPool.push(el);
      }
    }
  }

  bindButtons() {
    // SP-20：统一在 HUD 任意 <button> 点击后主动 blur 交还焦点，彻底杜绝随后按 Space 翻滚误触发按钮点击
    const bindHudClick = (element, handler) => {
      element?.addEventListener('click', (event) => {
        handler(event);
        event.currentTarget?.blur?.();
      });
    };

    this.gameRootElement?.addEventListener('click', (event) => {
      const clickedBtn = event.target?.closest?.('button');
      if (clickedBtn) {
        clickedBtn.blur();
      }
    });

    bindHudClick(this.muteButtonElement, () => {
      this.audioController.unlock();
      const muted = this.audioController.toggleMute();
      if (this.muteButtonLabelElement) {
        this.muteButtonLabelElement.textContent = muted ? '静音' : '音效';
      }
    });

    bindHudClick(this.deathPrimaryButton, () => {
      if (this.boundDeathOptions[0]) {
        this.simulation.trySelectDeathOption(this.boundDeathOptions[0].option);
      }
    });

    bindHudClick(this.deathSecondaryButton, () => {
      if (this.boundDeathOptions[1]) {
        this.simulation.trySelectDeathOption(this.boundDeathOptions[1].option);
      }
    });

    bindHudClick(this.debugDrawerButton, () => {
      if (!this.debugDrawerElement) return;
      const isHidden = this.debugDrawerElement.classList.toggle('hidden');
      this.debugDrawerButton.setAttribute('aria-expanded', String(!isHidden));
      this.debugDrawerButton.textContent = isHidden ? '调试 ▾' : '调试 ▴';
    });

    bindHudClick(document.getElementById('btn-toggle-feel-preset'), () => {
      const btn = document.getElementById('btn-toggle-feel-preset');
      const res = this.sceneRenderer?.ue5Feel?.togglePreset?.();
      if (btn && res?.presetId) {
        btn.textContent = res.presetId === 'tactical_lyra' ? '手感: 跟手' : '手感: 沉稳';
      }
      if (res?.presetId) {
        this.showNarrativeSubtitle(
          'UE5 移动手感',
          res.presetId === 'tactical_lyra'
            ? '已切换至【跟手战术 (tactical_lyra)】0ms 实时生效'
            : '已切换至【沉稳厚重 (souls_weighty)】0ms 实时生效',
          'info'
        );
      }
    });
    bindHudClick(document.getElementById('btn-toggle-optics'), () => {
      this.audioController.unlock();
      this.simulation.toggleOpticsMode();
    });
    bindHudClick(document.getElementById('btn-mech-arena'), () => {
      this.audioController.unlock();
      this.simulation.enterMechTestingArena();
    });
    bindHudClick(document.getElementById('btn-optics-zoom'), () => {
      this.audioController.unlock();
      this.simulation.cycleOpticsZoom();
    });
    bindHudClick(document.getElementById('btn-optics-spot'), () => {
      this.audioController.unlock();
      const forwardDir = this.sceneRenderer?.getCameraForwardDirection?.() || null;
      this.simulation.trySpotOpticsAtForward(forwardDir);
    });
    bindHudClick(document.getElementById('btn-optics-exit'), () => {
      if (this.simulation.getOpticsSnapshot().isActive) {
        this.simulation.toggleOpticsMode();
      }
    });

    bindHudClick(document.getElementById('btn-warp-shelter'), () => {
      this.simulation.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 50 });
    });
    bindHudClick(document.getElementById('btn-warp-highway'), () => {
      this.simulation.teleportPlayerToLogicalPosition({ x: 148, y: 0, z: 50 });
    });
    bindHudClick(document.getElementById('btn-warp-boss'), () => {
      this.simulation.teleportPlayerToLogicalPosition({ x: 250, y: 0, z: 140 });
    });
  }

  bindSimulationEvents() {
    this.simulation.on('regionChanged', ({ regionTitle }) => {
      this.showRegionBanner(regionTitle);
    });

    this.simulation.on('narrativeToast', ({ title, message, tone }) => {
      this.showNarrativeSubtitle(title, message, tone);
    });

    this.simulation.on('containerClaimed', ({ container, result }) => {
      this.showLootRewardToast(container, result);
    });

    this.simulation.on('playerDamaged', ({ damageAmount }) => {
      this.hitVignetteAlpha = Math.min(0.8, Math.max(this.hitVignetteAlpha, 0.36 + damageAmount / 80));
    });

    this.simulation.on('playerRevived', () => {
      this.hitVignetteAlpha = 0;
      this.hideDeathModal();
    });

    this.simulation.on('deathDecisionOpened', (modalState) => {
      this.showDeathModal(modalState);
    });

    this.simulation.on('deathDecisionResolved', () => {
      this.hideDeathModal();
    });
  }

  showRegionBanner(title) {
    if (this.regionTitleElement) {
      this.regionTitleElement.textContent = title;
    }
    this.regionBannerRemainingSeconds = 3.4;
    if (this.regionBannerElement) {
      this.regionBannerElement.style.opacity = '1';
    }
  }

  showNarrativeSubtitle(title, message, tone = 'info') {
    if (!this.narrativeSubtitleElement) {
      return;
    }
    if (this.narrativeTitleElement) {
      this.narrativeTitleElement.textContent = title ? `[${title}]` : '';
    }
    if (this.narrativeTextElement) {
      this.narrativeTextElement.textContent = message || '';
    }
    this.narrativeSubtitleElement.classList.remove('hidden', 'tone-warning', 'tone-rare', 'tone-safe');
    if (tone === 'warning' || tone === 'rare' || tone === 'safe') {
      this.narrativeSubtitleElement.classList.add(`tone-${tone}`);
    }
    this.narrativeSubtitleElement.style.opacity = '1';
    this.narrativeRemainingSeconds = 3.6;
  }

  showLootRewardToast(container, result) {
    if (!this.lootToastElement || !result) {
      return;
    }
    const rarityMeta = result.rarityMeta || { displayName: '物资搜刮', colorHex: '#9CA3AF' };
    if (this.lootToastStripeElement) {
      this.lootToastStripeElement.style.background = rarityMeta.colorHex;
    }
    if (this.lootToastTierElement) {
      this.lootToastTierElement.textContent = `${rarityMeta.displayName} · ${container?.displayName || ''}`;
      this.lootToastTierElement.style.color = rarityMeta.colorHex;
    }
    if (this.lootToastPityElement) {
      this.lootToastPityElement.classList.toggle('hidden', !result.pityTriggered);
    }

    const parts = [];
    if (Array.isArray(result.items) && result.items.length > 0) {
      for (const item of result.items) {
        parts.push(`${item.displayName} ×${item.quantity}`);
      }
    }
    if (result.alloyReward > 0) {
      parts.push(`+${result.alloyReward} 高熵合金`);
    }
    if (parts.length === 0) {
      parts.push('空箱残渣（保底计数 +1）');
    }

    if (this.lootToastItemElement) {
      this.lootToastItemElement.textContent = parts.join(' · ');
    }
    if (this.lootToastNoteElement) {
      this.lootToastNoteElement.textContent = result.flavorNote || '';
    }

    this.lootToastElement.style.borderColor = rarityMeta.colorHex;
    this.lootToastElement.classList.remove('hidden');
    this.lootToastElement.style.opacity = '1';
    this.lootToastRemainingSeconds = 4.2;
  }

  showDeathModal(modalState) {
    if (!this.deathModalElement) {
      return;
    }
    this.boundDeathOptions = modalState.options || [];
    this.deathModalElement.classList.remove('hidden');

    if (this.deathTitleElement) {
      this.deathTitleElement.textContent =
        modalState.encounterMode === 'BossChallenge'
          ? `Boss 挑战受挫：${modalState.bossDisplayName}`
          : '你在废土野外陷入昏迷';
    }

    this.renderDeathOptionSlot(
      0,
      this.boundDeathOptions[0],
      this.deathPrimaryButton,
      this.deathPrimaryDesc
    );
    this.renderDeathOptionSlot(
      1,
      this.boundDeathOptions[1],
      this.deathSecondaryButton,
      this.deathSecondaryDesc
    );
  }

  renderDeathOptionSlot(index, option, buttonElement, descriptionElement) {
    if (!buttonElement || !descriptionElement) {
      return;
    }
    if (!option) {
      buttonElement.classList.add('hidden');
      descriptionElement.classList.add('hidden');
      return;
    }

    buttonElement.classList.remove('hidden');
    descriptionElement.classList.remove('hidden');
    buttonElement.disabled = !option.isAvailable;
    buttonElement.textContent = `[${index + 1}] ${option.displayTitle}`;
    descriptionElement.textContent = option.isAvailable
      ? option.description
      : `不可用：${option.unavailableReason}`;
    descriptionElement.classList.toggle('unavailable', !option.isAvailable);
  }

  hideDeathModal() {
    this.boundDeathOptions = [];
    this.deathModalElement?.classList.add('hidden');
  }

  update(deltaSeconds, renderMetrics) {
    const player = this.simulation.player;

    if (this.healthFillElement && this.healthLabelElement) {
      const hpRatio = Math.max(0, Math.min(1, player.health / Math.max(1, player.maxHealth)));
      this.healthFillElement.style.width = `${(hpRatio * 100).toFixed(1)}%`;
      this.healthLabelElement.textContent = `生命 ${Math.round(player.health)} / ${player.maxHealth}`;
    }

    if (this.energyFillElement && this.energyLabelElement) {
      const energyRatio = Math.max(0, Math.min(1, player.energy / Math.max(1, player.maxEnergy)));
      this.energyFillElement.style.width = `${(energyRatio * 100).toFixed(1)}%`;
      this.energyLabelElement.textContent = `精力 ${Math.round(player.energy)} / ${player.maxEnergy}`;
    }

    if (this.alloyValueElement) {
      this.alloyValueElement.textContent = `高熵合金 ${player.highEntropyAlloyBalance}`;
    }

    if (this.villageProgressElement) {
      const progress = this.simulation.getExplorationProgress();
      const atmosphere = this.simulation.getAtmosphereSnapshot();
      const zoneSuffix = atmosphere?.activeBuildingId ? ` · ${atmosphere.activeBuildingName}` : '';
      this.villageProgressElement.textContent = `钢骨村探索 ${progress.claimedLootCount}/${progress.totalLootCount} · 保底 ${progress.pityCounter}/3${zoneSuffix}`;
    }

    if (this.mechStatusElement) {
      const prologue = this.simulation.getPrologueSnapshot();
      const traversal = this.simulation.getTraversalSnapshot();
      const mvpSnapForMech = this.simulation.getSoulsMvpSnapshot?.() || null;
      if (traversal?.isClimbing) {
        this.mechStatusElement.textContent = '姿态：梯子攀爬中（W/S 升降 · Shift 速降）';
      } else if (player.isPilotingMech) {
        this.mechStatusElement.textContent = '形态：东风-07 机甲驾驶中（防御+6）';
      } else if (mvpSnapForMech?.isSoulsMvpMode && !this.simulation.isMechPilotAllowed()) {
        // SP-36：souls_10min 模式未解锁机甲时无论东门是否开启，严禁误导显示「按 M 切换东风-07」
        this.mechStatusElement.textContent = '形态：纯人类单兵（机甲赴 719 基地获取）';
      } else if (prologue?.flags?.FLAG_VILLAGE_EXIT_UNLOCKED || this.simulation.isMechPilotAllowed()) {
        this.mechStatusElement.textContent = '形态：废土徒步（按 M 切换东风-07）';
      } else {
        this.mechStatusElement.textContent = '形态：钢骨村徒步值守（演武场可试驾）';
      }
      this.mechStatusElement.classList.toggle('mech-active', player.isPilotingMech);
    }

    // v0.3.1.0（GD-GW-SOULS-MVP-072）：10 分钟真 MVP 唯一目标、武器槽 [1/2]、盐水止血瓶 [R] 与 Boss 韧性/锁点显式呈现
    const mvpSnap = this.simulation.getSoulsMvpSnapshot?.() || null;
    const prologue = this.simulation.getPrologueSnapshot();
    const heroProfile = this.simulation.heroProfile;
    const worldSave = this.simulation.worldSave;
    if (mvpSnap?.isSoulsMvpMode) {
      if (this.prologueProgressElement) {
        this.prologueProgressElement.textContent = mvpSnap.hasEastGateKey
          ? '钢骨村 MVP · 已持有大门钥匙'
          : `钢骨村 MVP · 药瓶 ${mvpSnap.flaskCount}/${mvpSnap.maxFlaskCount} · 防御 +${mvpSnap.bonusDefense}`;
      }
      if (this.worldCarryElement) {
        this.worldCarryElement.textContent = `当前：${mvpSnap.activeWeapon?.displayName || '徒手'}`;
      }
      if (this.prologueObjectiveElement) {
        this.prologueObjectiveElement.textContent = mvpSnap.objective?.title || '找村口大门钥匙（在周村长处）';
      }
      const slot1El = document.getElementById('hud-weapon-slot-1');
      const slot2El = document.getElementById('hud-weapon-slot-2');
      if (slot1El) {
        const hasCrowbar = mvpSnap.unlockedWeaponIds.includes('wep_scrap_crowbar');
        slot1El.textContent = hasCrowbar ? '[1] 废铁撬棍' : '[1] 徒手 / B05撬棍';
      }
      if (slot2El) {
        const hasMachete = mvpSnap.unlockedWeaponIds.includes('wep_spring_steel_machete');
        slot2El.textContent = hasMachete ? '[2] 弹簧钢砍刀' : `[R] 盐水瓶 ×${mvpSnap.flaskCount}`;
      }
    } else {
      if (this.prologueProgressElement && prologue) {
        this.prologueProgressElement.textContent = `${worldSave?.worldName || '钢骨村'} · 学习 ${prologue.completedActionCount}/${prologue.totalActionCount}`;
      }
      if (this.worldCarryElement && heroProfile) {
        this.worldCarryElement.textContent = `负重 ${Number(heroProfile.carryWeightKg || 0).toFixed(1)}/${Number(heroProfile.maxCarryWeightKg || 10).toFixed(1)} kg`;
      }
      if (this.prologueObjectiveElement && prologue) {
        this.prologueObjectiveElement.textContent = prologue.objectiveText;
      }
    }

    // v0.2.0.0：纯矢量 SVG 望远镜标定覆盖层（1x/2.5x/5x + MIL-05 观测遥测）
    const optics = this.simulation.getOpticsSnapshot();
    if (this.gameRootElement && optics) {
      this.gameRootElement.classList.toggle('optics-active', Boolean(optics.isActive));
    }
    if (this.opticsOverlayElement && optics) {
      this.opticsOverlayElement.classList.toggle('hidden', !optics.isActive);
      if (optics.isActive) {
        const forwardDir = this.sceneRenderer?.getCameraForwardDirection?.() || {
          x: Math.sin(player.facingYawRadians),
          y: 0,
          z: Math.cos(player.facingYawRadians),
        };
        const headingDeg = ((Math.atan2(forwardDir.x, -forwardDir.z) * 180) / Math.PI + 360) % 360;
        if (this.opticsZoomElement) {
          this.opticsZoomElement.textContent = `倍率 ${optics.zoomFactor.toFixed(1)}x`;
        }
        if (this.opticsHeadingElement) {
          this.opticsHeadingElement.textContent = `方位 ${headingDeg.toFixed(1).padStart(5, '0')}°`;
        }
        if (this.opticsSpotCountElement && prologue) {
          this.opticsSpotCountElement.textContent = `远景标定 ${prologue.spottedCount}/${prologue.totalRequiredSpots}`;
        }
        const candidate = optics.reticleCandidate;
        if (this.opticsReticleDiamondElement) {
          this.opticsReticleDiamondElement.setAttribute(
            'stroke',
            candidate ? '#ffe07c' : '#5ef0cc'
          );
        }
        if (this.opticsTargetLabelElement && this.opticsTargetMetaElement) {
          if (candidate) {
            // 修复 QA G-02 主循环未捕获异常：OpticsSpotterRig.reticleCandidate 的距离/方位/标签嵌套在 candidate.preview 中
            const preview = candidate.preview || candidate;
            const distText = Number.isFinite(preview.distanceMeters)
              ? `${preview.distanceMeters.toFixed(1)}m`
              : '--';
            const azText = Number.isFinite(preview.azimuthDeg)
              ? `${preview.azimuthDeg.toFixed(1)}°`
              : '--';
            const threatTag = preview.threatTag || 'landmark';
            this.opticsTargetLabelElement.textContent = `锁定远景：${candidate.label}（按 [F] 或左键标定）`;
            this.opticsTargetMetaElement.textContent = `距离 ${distText} · 方位 ${azText} · 威胁标签 ${threatTag}`;
          } else if (optics.activeSpots?.length > 0) {
            const latest = optics.activeSpots[optics.activeSpots.length - 1];
            const distText = Number.isFinite(latest.distanceMeters)
              ? `${latest.distanceMeters.toFixed(1)}m`
              : '--';
            const elevVal = Number.isFinite(latest.elevationMeters) ? latest.elevationMeters : 0;
            const chunkX = latest.worldChunk?.x ?? 0;
            const chunkZ = latest.worldChunk?.z ?? 0;
            this.opticsTargetLabelElement.textContent = `最近标定：${latest.label}`;
            this.opticsTargetMetaElement.textContent = `距离 ${distText} · 高差 ${elevVal >= 0 ? '+' : ''}${elevVal.toFixed(1)}m · MIL-05 弹道 ${latest.estimatedBallisticFlightSeconds ?? '--'}s · 区块(${chunkX},${chunkZ})`;
          } else {
            this.opticsTargetLabelElement.textContent = '右键拖拽巡视东/东北方向远景，对准后按 [F] 标定';
            this.opticsTargetMetaElement.textContent = 'MIL-05 观测协议就绪 · [Z] 切换 1.0x / 2.5x / 5.0x';
          }
        }
      }
    }

    // 顶部区域横幅平滑淡出
    if (this.regionBannerElement) {
      if (this.regionBannerRemainingSeconds > 0) {
        this.regionBannerRemainingSeconds = Math.max(0, this.regionBannerRemainingSeconds - deltaSeconds);
        const alpha = Math.min(1, this.regionBannerRemainingSeconds / 0.8);
        this.regionBannerElement.style.opacity = alpha.toFixed(3);
      } else {
        this.regionBannerElement.style.opacity = '0';
      }
    }

    // 顶部叙事字幕淡出
    if (this.narrativeSubtitleElement && this.narrativeRemainingSeconds > 0) {
      this.narrativeRemainingSeconds = Math.max(0, this.narrativeRemainingSeconds - deltaSeconds);
      if (this.narrativeRemainingSeconds <= 0) {
        this.narrativeSubtitleElement.classList.add('hidden');
      } else {
        const alpha = Math.min(1, this.narrativeRemainingSeconds / 0.6);
        this.narrativeSubtitleElement.style.opacity = alpha.toFixed(3);
      }
    }

    // 开箱奖励卡片淡出
    if (this.lootToastElement && this.lootToastRemainingSeconds > 0) {
      this.lootToastRemainingSeconds = Math.max(0, this.lootToastRemainingSeconds - deltaSeconds);
      if (this.lootToastRemainingSeconds <= 0) {
        this.lootToastElement.classList.add('hidden');
      } else {
        const alpha = Math.min(1, this.lootToastRemainingSeconds / 0.7);
        this.lootToastElement.style.opacity = alpha.toFixed(3);
      }
    }

    // 受击红闪衰减
    if (this.hitVignetteElement) {
      if (this.hitVignetteAlpha > 0) {
        this.hitVignetteAlpha = Math.max(0, this.hitVignetteAlpha - deltaSeconds * 1.9);
      }
      this.hitVignetteElement.style.opacity = this.hitVignetteAlpha.toFixed(3);
    }

    // v0.2.4.0（GD-GW-SB-H3-001 §4.1）：实时更新 180° 滚动军用方位罗盘（零 DOM 分配池化渲染）
    const waypoint = this.simulation.getActiveObjectiveWaypoint?.() || null;
    if (this.objectiveCompassElement) {
      const forwardDir = this.sceneRenderer?.getCameraForwardDirection?.() || null;
      const camYaw = this.sceneRenderer?.getCameraOrbitYawRadians?.() ?? player.facingYawRadians;
      const logicalPos = this.simulation.getPlayerLogicalPosition();
      const stripWidthPx = this.compassTicksContainer?.clientWidth || 348;
      const compass = projectMilitaryCompass({
        playerLogicalPos: logicalPos,
        cameraForward: forwardDir,
        cameraYawRadians: camYaw,
        objectiveWaypoint: waypoint,
        landmarks: STEELBONE_COMPASS_LANDMARKS,
        stripWidthPx,
      });

      for (let i = 0; i < this.compassTickPool.length; i += 1) {
        const slot = this.compassTickPool[i];
        const tick = compass.ticks[i];
        if (!tick) {
          slot.root.style.display = 'none';
          continue;
        }
        slot.root.style.display = 'flex';
        slot.root.style.left = `${(tick.u * 100).toFixed(2)}%`;
        slot.root.classList.toggle('is-major', tick.isMajor);
        slot.textEl.textContent = tick.label;
        slot.textEl.style.opacity = String(tick.labelOpacity ?? 1);
      }

      for (let i = 0; i < this.compassLandmarkPool.length; i += 1) {
        const el = this.compassLandmarkPool[i];
        const lm = compass.landmarks[i];
        if (!lm) {
          el.style.display = 'none';
          continue;
        }
        el.style.display = 'block';
        el.style.left = `${(lm.u * 100).toFixed(2)}%`;
        el.style.opacity = String(lm.opacity);
        el.textContent = lm.label;
      }

      if (compass.objective) {
        if (this.compassObjectivePin) {
          this.compassObjectivePin.style.display = 'inline-flex';
          this.compassObjectivePin.style.left = `${(compass.objective.u * 100).toFixed(2)}%`;
        }
        this.compassEdgeLeft?.classList.toggle('hidden', compass.objective.clampedSide !== 'left');
        this.compassEdgeRight?.classList.toggle('hidden', compass.objective.clampedSide !== 'right');
        if (this.compassLabelElement) {
          this.compassLabelElement.textContent = compass.objective.label;
        }
        if (this.compassBearingElement) {
          this.compassBearingElement.textContent = `${compass.objective.directionText} · ${compass.objective.distanceMeters}m`;
        }
      } else if (this.compassObjectivePin) {
        this.compassObjectivePin.style.display = 'none';
      }
    }

    // v0.2.4.0（GD-GW-SB-H3-001 §4.2）：直连 FTEngine/world-overhead-ui 零 GC 池化渲染村民头顶小名字框与 ?/! 状态图标
    if (this.overheadOverlay && this.sceneRenderer?.getCameraViewProjectionState) {
      const hideAllOverhead =
        Boolean(optics?.isActive) || Boolean(this.simulation.getDeathDecisionState?.().isOpen);
      if (hideAllOverhead) {
        this.overheadOverlay.syncFrame([], { viewportWidth: 1280, viewportHeight: 800 });
      } else {
        const descriptors = this.simulation.getOverheadMarkerDescriptors?.() || [];
        const inLockCombat = Boolean(player.lockedEnemySpawnId);
        const filtered = inLockCombat
          ? descriptors.filter((d) => !d.isAmbient || d.questState !== 'none')
          : descriptors;
        const projState = this.sceneRenderer.getCameraViewProjectionState();
        this.overheadOverlay.syncFrame(filtered, {
          ...projState,
          overlapThresholdXPx: 72,
          overlapThresholdYPx: 28,
        });
      }
    }

    // SP-16：常规敌兵锁定/受击头顶血条（与白河 Boss 底部血条互斥互补）
    const targetEnemy = this.simulation.getTargetEnemyHudStatus?.() || null;
    if (this.enemyTargetBarElement) {
      if (targetEnemy && !this.simulation.getActiveBossStatus()) {
        this.enemyTargetBarElement.classList.remove('hidden');
        const hpRatio = Math.max(0, Math.min(1, targetEnemy.health / Math.max(1, targetEnemy.maxHealth)));
        if (this.enemyTargetNameElement) {
          this.enemyTargetNameElement.textContent = targetEnemy.displayName;
        }
        if (this.enemyTargetBadgeElement) {
          this.enemyTargetBadgeElement.textContent = targetEnemy.isLocked
            ? targetEnemy.hasFrontArmorShield
              ? '已锁定 · 绕背破甲'
              : '已锁定 [Q]'
            : targetEnemy.hasFrontArmorShield
              ? '正面厚甲'
              : '交战中';
        }
        if (this.enemyTargetFillElement) {
          this.enemyTargetFillElement.style.width = `${(hpRatio * 100).toFixed(1)}%`;
        }
        if (this.enemyTargetHpElement) {
          this.enemyTargetHpElement.textContent = `${Math.round(targetEnemy.health)} / ${targetEnemy.maxHealth}`;
        }
      } else {
        this.enemyTargetBarElement.classList.add('hidden');
      }
    }

    // Boss 专属血条（含地下室变异巨鼠韧性条与 Tab 胸/头锁点指示）
    const bossStatus = this.simulation.getActiveBossStatus();
    if (this.bossPanelElement) {
      if (bossStatus) {
        this.bossPanelElement.classList.remove('hidden');
        const poiseSuffix =
          Number.isFinite(bossStatus.poise) && bossStatus.maxPoise
            ? ` · 韧性 ${bossStatus.poise}/${bossStatus.maxPoise}`
            : '';
        const lockSuffix = bossStatus.activeLockPoint?.label
          ? ` · [Tab] 锁点：${bossStatus.activeLockPoint.label}`
          : '';
        this.bossTitleElement.textContent = `${bossStatus.displayName} ${Math.round(bossStatus.health)} / ${bossStatus.maxHealth}${poiseSuffix}${lockSuffix}`;
        const bossRatio = Math.max(0, Math.min(1, bossStatus.health / Math.max(1, bossStatus.maxHealth)));
        this.bossFillElement.style.width = `${(bossRatio * 100).toFixed(1)}%`;
      } else {
        this.bossPanelElement.classList.add('hidden');
      }
    }

    // 门扇/探索点/搜刮统一交互提示条（对齐 TC-IO-02 防爆门推门禁用态）
    const activePrompt = this.simulation.getActiveInteractionPrompt();
    if (this.scavengePromptElement) {
      if (activePrompt && !this.simulation.getDeathDecisionState().isOpen) {
        this.scavengePromptElement.classList.remove('hidden');
        this.scavengePromptElement.classList.toggle('is-disabled', Boolean(activePrompt.disabled));
        this.scavengePromptElement.style.borderColor = activePrompt.disabled
          ? '#6b6459'
          : activePrompt.rarityColorHex || '#d8a24a';
        if (this.scavengePromptTextElement) {
          this.scavengePromptTextElement.textContent = activePrompt.promptText;
        } else {
          this.scavengePromptElement.textContent = activePrompt.promptText;
        }
      } else {
        this.scavengePromptElement.classList.add('hidden');
      }
    }

    // 轻量性能与大世界漂移探针（v0.1.2.1：精简紧凑排版，确保 1280x800 下尾部零省略号截断）
    if (this.perfMetricsElement && renderMetrics) {
      const logical = this.simulation.getPlayerLogicalPosition();
      const snapshot = this.simulation.worldStreaming.getSnapshot();
      const sharedInfo = renderMetrics.sharedVillageAssets;
      const assetModeTag = sharedInfo?.isLoaded
        ? `Shared(${sharedInfo.formaLoadedCount}F/${sharedInfo.syntyPropLoadedCount}S)`
        : renderMetrics.syntyLoaded
          ? 'Synty'
          : '程序化低模';
      this.perfMetricsElement.textContent =
        `坐标(${logical.x.toFixed(0)},${logical.z.toFixed(0)}) · ${snapshot.loadedChunkKeys.length}块 · 漂移${snapshot.totalOriginShiftCount} · DC ${renderMetrics.drawCalls} · ${assetModeTag}`;
    }
  }
}
