// WastelandAudioController.js — 基于 FTCommonTools/audio-mixer 的废土轻魂战斗与搜刮音效编排器。
// 零外部音频文件即可开箱即响，后续可直接在 urls 槽位挂接轻量化 .ogg 变体无缝升级。

import { WebAudioMixer } from '../../vendor/FTCommonTools/audio-mixer/WebAudioMixer.js';

export class WastelandAudioController {
  constructor() {
    this.mixer = new WebAudioMixer({
      masterVolume: 0.8,
      musicVolume: 0.45,
      effectsVolume: 0.85,
      maximumPolyphony: 14,
    });
    this.totalPlayedCount = 0;
    this.lastPlayedCue = '';
    this.registerAllWastelandCues();
  }

  registerAllWastelandCues() {
    this.mixer.registerEffectCue('weapon_swing', {
      cooldownMilliseconds: 120,
      volume: 0.42,
      pitchJitter: 0.1,
      fallbackSynth: {
        waveform: 'triangle',
        startFrequencyHz: 390,
        endFrequencyHz: 130,
        durationSeconds: 0.15,
        noiseMix: 0.55,
        noiseCenterHz: 950,
      },
    });

    this.mixer.registerEffectCue('enemy_hit_metal', {
      cooldownMilliseconds: 60,
      volume: 0.52,
      pitchJitter: 0.12,
      fallbackSynth: {
        waveform: 'sawtooth',
        startFrequencyHz: 840,
        endFrequencyHz: 240,
        durationSeconds: 0.17,
        noiseMix: 0.45,
        noiseCenterHz: 1800,
      },
    });

    this.mixer.registerEffectCue('enemy_killed', {
      cooldownMilliseconds: 90,
      volume: 0.56,
      pitchJitter: 0.08,
      fallbackSynth: {
        waveform: 'sawtooth',
        startFrequencyHz: 480,
        endFrequencyHz: 72,
        durationSeconds: 0.34,
        noiseMix: 0.35,
        noiseCenterHz: 600,
      },
    });

    this.mixer.registerEffectCue('player_damaged', {
      cooldownMilliseconds: 140,
      volume: 0.6,
      pitchJitter: 0.07,
      fallbackSynth: {
        waveform: 'square',
        startFrequencyHz: 145,
        endFrequencyHz: 48,
        durationSeconds: 0.24,
        noiseMix: 0.4,
        noiseCenterHz: 420,
      },
    });

    this.mixer.registerEffectCue('player_roll', {
      cooldownMilliseconds: 180,
      volume: 0.32,
      pitchJitter: 0.1,
      fallbackSynth: {
        waveform: 'sine',
        startFrequencyHz: 210,
        endFrequencyHz: 110,
        durationSeconds: 0.17,
        noiseMix: 0.7,
        noiseCenterHz: 520,
      },
    });

    this.mixer.registerEffectCue('scavenge_loot', {
      cooldownMilliseconds: 120,
      volume: 0.5,
      pitchJitter: 0.04,
      fallbackSynth: {
        waveform: 'triangle',
        startFrequencyHz: 587,
        endFrequencyHz: 988,
        durationSeconds: 0.28,
        noiseMix: 0.12,
        noiseCenterHz: 2200,
      },
    });

    this.mixer.registerEffectCue('player_death', {
      cooldownMilliseconds: 250,
      volume: 0.62,
      pitchJitter: 0.02,
      fallbackSynth: {
        waveform: 'sawtooth',
        startFrequencyHz: 196,
        endFrequencyHz: 78,
        durationSeconds: 0.55,
        noiseMix: 0.18,
        noiseCenterHz: 320,
      },
    });

    this.mixer.registerEffectCue('player_revive', {
      cooldownMilliseconds: 250,
      volume: 0.55,
      pitchJitter: 0.03,
      fallbackSynth: {
        waveform: 'triangle',
        startFrequencyHz: 320,
        endFrequencyHz: 660,
        durationSeconds: 0.42,
        noiseMix: 0.08,
        noiseCenterHz: 1600,
      },
    });

    this.mixer.registerEffectCue('boss_encounter_start', {
      cooldownMilliseconds: 500,
      volume: 0.62,
      pitchJitter: 0.02,
      fallbackSynth: {
        waveform: 'sawtooth',
        startFrequencyHz: 110,
        endFrequencyHz: 82,
        durationSeconds: 0.52,
        noiseMix: 0.2,
        noiseCenterHz: 300,
      },
    });

    this.mixer.registerEffectCue('door_heavy_open', {
      cooldownMilliseconds: 400,
      volume: 0.48,
      pitchJitter: 0.03,
      fallbackSynth: {
        waveform: 'triangle',
        startFrequencyHz: 96,
        endFrequencyHz: 62,
        durationSeconds: 0.45,
        noiseMix: 0.5,
        noiseCenterHz: 260,
      },
    });

    this.mixer.registerEffectCue('warning_gong_chime', {
      cooldownMilliseconds: 320,
      volume: 0.58,
      pitchJitter: 0.04,
      fallbackSynth: {
        waveform: 'triangle',
        startFrequencyHz: 312,
        endFrequencyHz: 186,
        durationSeconds: 0.62,
        noiseMix: 0.22,
        noiseCenterHz: 1120,
      },
    });
  }

  unlock() {
    return this.mixer.unlock();
  }

  toggleMute() {
    return this.mixer.toggleMute();
  }

  isMuted() {
    return this.mixer.muted;
  }

  playCue(cueName, volumeScale = 1) {
    this.lastPlayedCue = cueName;
    this.totalPlayedCount += 1;
    this.mixer.playEffect(cueName, { volumeScale });
  }

  bindSimulationEvents(simulation) {
    simulation.on('weaponSwing', () => this.playCue('weapon_swing'));
    simulation.on('enemyDamaged', () => this.playCue('enemy_hit_metal'));
    simulation.on('enemyDied', () => this.playCue('enemy_killed', 1.05));
    simulation.on('playerDamaged', () => this.playCue('player_damaged'));
    simulation.on('playerRoll', () => this.playCue('player_roll', 0.85));
    simulation.on('scavengeLooted', () => this.playCue('scavenge_loot'));
    simulation.on('containerClaimed', ({ result }) => {
      const highTier = result?.finalRarityTier === 'RARE' || result?.finalRarityTier === 'EPIC';
      this.playCue('scavenge_loot', highTier ? 1.15 : 0.9);
    });
    simulation.on('doorStateChanged', () => this.playCue('door_heavy_open'));
    simulation.on('livingPropInteracted', ({ prop }) => {
      if (prop?.effectKind === 'gong_chime') {
        this.playCue('warning_gong_chime', 1.0);
      } else {
        this.playCue('scavenge_loot', 0.78);
      }
    });
    simulation.on('playerDied', () => this.playCue('player_death'));
    simulation.on('playerRevived', () => this.playCue('player_revive'));
    simulation.on('bossEncounterStarted', () => this.playCue('boss_encounter_start'));
  }
}
