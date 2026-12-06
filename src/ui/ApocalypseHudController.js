// ApocalypseHudController.js — 《废土中的正义》Apocalypse 工业铆钉风 DOM HUD、开箱奖励提示与死亡双模式弹窗编排器。

export class ApocalypseHudController {
  constructor(simulation, audioController) {
    this.simulation = simulation;
    this.audioController = audioController;

    this.healthFillElement = document.getElementById('hud-health-fill');
    this.healthLabelElement = document.getElementById('hud-health-label');
    this.energyFillElement = document.getElementById('hud-energy-fill');
    this.energyLabelElement = document.getElementById('hud-energy-label');
    this.alloyValueElement = document.getElementById('hud-alloy-value');
    this.villageProgressElement = document.getElementById('hud-village-progress');
    this.mechStatusElement = document.getElementById('hud-mech-status');
    this.regionBannerElement = document.getElementById('hud-region-banner');
    this.regionTitleElement = document.getElementById('hud-region-title');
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
    this.showRegionBanner(simulation.getCurrentRegionTitle());
  }

  bindButtons() {
    this.muteButtonElement?.addEventListener('click', () => {
      this.audioController.unlock();
      const muted = this.audioController.toggleMute();
      if (this.muteButtonLabelElement) {
        this.muteButtonLabelElement.textContent = muted ? '静音' : '音效';
      }
    });

    this.deathPrimaryButton?.addEventListener('click', () => {
      if (this.boundDeathOptions[0]) {
        this.simulation.trySelectDeathOption(this.boundDeathOptions[0].option);
      }
    });

    this.deathSecondaryButton?.addEventListener('click', () => {
      if (this.boundDeathOptions[1]) {
        this.simulation.trySelectDeathOption(this.boundDeathOptions[1].option);
      }
    });

    document.getElementById('btn-warp-shelter')?.addEventListener('click', () => {
      this.simulation.teleportPlayerToLogicalPosition({ x: 50, y: 0, z: 50 });
    });
    document.getElementById('btn-warp-highway')?.addEventListener('click', () => {
      this.simulation.teleportPlayerToLogicalPosition({ x: 148, y: 0, z: 50 });
    });
    document.getElementById('btn-warp-boss')?.addEventListener('click', () => {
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
      this.mechStatusElement.textContent = player.isPilotingMech
        ? '机甲：驾驶中（防御+6 · 可野外合金复活）'
        : '机甲：徒步（按 M 切换机甲）';
      this.mechStatusElement.classList.toggle('mech-active', player.isPilotingMech);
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

    // Boss 专属血条
    const bossStatus = this.simulation.getActiveBossStatus();
    if (this.bossPanelElement) {
      if (bossStatus) {
        this.bossPanelElement.classList.remove('hidden');
        this.bossTitleElement.textContent = `${bossStatus.displayName} ${Math.round(bossStatus.health)} / ${bossStatus.maxHealth}`;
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
