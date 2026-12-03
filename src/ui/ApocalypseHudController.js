// ApocalypseHudController.js — 《废土中的正义》Apocalypse 工业铆钉风 DOM HUD 与死亡双模式弹窗编排器。

export class ApocalypseHudController {
  constructor(simulation, audioController) {
    this.simulation = simulation;
    this.audioController = audioController;

    this.healthFillElement = document.getElementById('hud-health-fill');
    this.healthLabelElement = document.getElementById('hud-health-label');
    this.energyFillElement = document.getElementById('hud-energy-fill');
    this.energyLabelElement = document.getElementById('hud-energy-label');
    this.alloyValueElement = document.getElementById('hud-alloy-value');
    this.mechStatusElement = document.getElementById('hud-mech-status');
    this.regionBannerElement = document.getElementById('hud-region-banner');
    this.regionTitleElement = document.getElementById('hud-region-title');
    this.bossPanelElement = document.getElementById('hud-boss-panel');
    this.bossTitleElement = document.getElementById('hud-boss-title');
    this.bossFillElement = document.getElementById('hud-boss-fill');
    this.scavengePromptElement = document.getElementById('hud-scavenge-prompt');
    this.hitVignetteElement = document.getElementById('hud-hit-vignette');
    this.perfMetricsElement = document.getElementById('hud-perf-metrics');
    this.muteButtonElement = document.getElementById('btn-toggle-mute');

    this.deathModalElement = document.getElementById('death-modal-overlay');
    this.deathTitleElement = document.getElementById('death-modal-title');
    this.deathPrimaryButton = document.getElementById('btn-death-option-1');
    this.deathPrimaryDesc = document.getElementById('death-option-1-desc');
    this.deathSecondaryButton = document.getElementById('btn-death-option-2');
    this.deathSecondaryDesc = document.getElementById('death-option-2-desc');

    this.regionBannerRemainingSeconds = 3.4;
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
      this.muteButtonElement.textContent = muted ? '🔇 静音' : '🔊 音效';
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
      this.healthLabelElement.textContent = `生命  ${Math.round(player.health)} / ${player.maxHealth}`;
    }

    if (this.energyFillElement && this.energyLabelElement) {
      const energyRatio = Math.max(0, Math.min(1, player.energy / Math.max(1, player.maxEnergy)));
      this.energyFillElement.style.width = `${(energyRatio * 100).toFixed(1)}%`;
      this.energyLabelElement.textContent = `精力  ${Math.round(player.energy)} / ${player.maxEnergy}`;
    }

    if (this.alloyValueElement) {
      this.alloyValueElement.textContent = `高熵合金  ${player.highEntropyAlloyBalance}`;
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
        this.bossTitleElement.textContent = `${bossStatus.displayName}   ${Math.round(bossStatus.health)} / ${bossStatus.maxHealth}`;
        const bossRatio = Math.max(0, Math.min(1, bossStatus.health / Math.max(1, bossStatus.maxHealth)));
        this.bossFillElement.style.width = `${(bossRatio * 100).toFixed(1)}%`;
      } else {
        this.bossPanelElement.classList.add('hidden');
      }
    }

    // 搜刮提示条
    const promptNode = this.simulation.getNearestScavengePromptNode();
    if (this.scavengePromptElement) {
      if (promptNode && !this.simulation.getDeathDecisionState().isOpen) {
        this.scavengePromptElement.classList.remove('hidden');
        this.scavengePromptElement.textContent = `[E] 搜刮 ${promptNode.lootDisplayName}（+${promptNode.highEntropyAlloyReward} 高熵合金）`;
      } else {
        this.scavengePromptElement.classList.add('hidden');
      }
    }

    // 轻量性能与大世界漂移探针（含 Synty GLB + GPU BoneTexture 状态）
    if (this.perfMetricsElement && renderMetrics) {
      const logical = this.simulation.getPlayerLogicalPosition();
      const snapshot = this.simulation.worldStreaming.getSnapshot();
      const assetModeTag = renderMetrics.syntyLoaded
        ? renderMetrics.boneTextureSummary
          ? `Synty+VAT(${renderMetrics.boneTextureSummary.clipCount}动/${renderMetrics.boneTextureSummary.textureWidth}x${renderMetrics.boneTextureSummary.textureHeight})`
          : 'Synty'
        : '程序化低模';
      this.perfMetricsElement.textContent =
        `坐标 (${logical.x.toFixed(0)}, ${logical.z.toFixed(0)}) · 区块 ${snapshot.loadedChunkKeys.length} · 漂移 ${snapshot.totalOriginShiftCount} · DC ${renderMetrics.drawCalls} · ${assetModeTag}`;
    }
  }
}
