// WastelandAudioController.js — 废土轻魂空间音频、4 区室内外混响与 Ducking 总线编排器（v0.2.8.3 · E-06 收口）。
// 设计约束：
//   1. 复用既有 FTCommonTools WebAudioMixer 的唯一 AudioContext 注入 FTEngine SpatialAudioEngine（全局 AudioContext 严格 <= 1）；
//   2. 联动钢骨村 4 类声学区域（室外荒原 / B01 掩体混凝土 / B02 铁皮棚 / B05 高台风声）~0.35s 平滑切换无爆音；
//   3. 支持对话/剧情 Ducking 与爆炸/敌吼 3D 距离衰减，无用户手势前与无头 Node 环境静默回退 0 报错 0 警告。

import { WebAudioMixer } from '../../vendor/FTCommonTools/audio-mixer/WebAudioMixer.js';
import { AUDIO_BUS_IDS, REVERB_ZONE_PRESETS } from '../../vendor/FTEngine/audio/AudioContracts.js';
import {
  computeDistanceAttenuation,
  createSpatialAudioEngine,
} from '../../vendor/FTEngine/audio/SpatialAudioEngine.js';
import {
  createAmbientReverbZoneAdapter,
  createAudioBusMixer,
} from '../../vendor/FTEngine/audio/DopplerAndReverbBus.js';

export const WASTELAND_REVERB_PRESETS = Object.freeze({
  OUTDOOR_WASTELAND: REVERB_ZONE_PRESETS.OUTDOOR_WASTELAND,
  B01_CONCRETE_BUNKER: Object.freeze({
    ...REVERB_ZONE_PRESETS.CONCRETE_BUNKER,
    id: 'b01_concrete_bunker',
  }),
  B02_SHEETMETAL_SHED: Object.freeze({
    ...REVERB_ZONE_PRESETS.INDOOR_WORKSHOP,
    id: 'b02_sheetmetal_shed',
  }),
  B05_WATCHTOWER_WIND: Object.freeze({
    id: 'b05_watchtower_wind',
    wetGain: 0.16,
    dryGain: 0.92,
    decaySeconds: 0.72,
    lowpassHz: 14200,
    preDelayMs: 9,
  }),
});

export function resolveWastelandAudioZoneId({ activeBuildingId = null, playerY = 0 } = {}) {
  if (activeBuildingId === 'B01') return 'b01_concrete_bunker';
  if (activeBuildingId === 'B02' || activeBuildingId === 'B03' || activeBuildingId === 'B04') {
    return 'b02_sheetmetal_shed';
  }
  if (activeBuildingId === 'B05' || (Number(playerY) || 0) >= 2.2) {
    return 'b05_watchtower_wind';
  }
  return 'outdoor_wasteland';
}

export class WastelandAudioController {
  constructor() {
    this.mixer = new WebAudioMixer({
      masterVolume: 0.8,
      musicVolume: 0.45,
      effectsVolume: 0.85,
      maximumPolyphony: 14,
    });
    this.busMixer = createAudioBusMixer({
      initialGains: {
        master: 0.8,
        sfx: 0.85,
        ambient: 0.75,
        voice: 1.0,
        music: 0.45,
        ui: 0.9,
      },
    });
    // 严格传入 audioMixer，确保 SpatialAudioEngine 永不自建第二个 AudioContext（全局 AudioContext <= 1）
    this.spatialAudio = createSpatialAudioEngine({
      maxActiveVoices: 16,
      audioMixer: this.mixer,
      enableProceduralFallback: true,
      busGainProvider: (busId) => this.busMixer.getBusGain(busId),
    });
    this.currentZoneId = 'outdoor_wasteland';
    this.reverbAdapter = createAmbientReverbZoneAdapter({
      blendSpeedPerSec: 2.86, // ~0.35s 平滑过渡防爆音
      zoneResolver: () => ({
        zoneId: this.currentZoneId,
        isInterior:
          this.currentZoneId === 'b01_concrete_bunker' || this.currentZoneId === 'b02_sheetmetal_shed',
      }),
      zonePresetMap: {
        outdoor_wasteland: WASTELAND_REVERB_PRESETS.OUTDOOR_WASTELAND,
        b01_concrete_bunker: WASTELAND_REVERB_PRESETS.B01_CONCRETE_BUNKER,
        b02_sheetmetal_shed: WASTELAND_REVERB_PRESETS.B02_SHEETMETAL_SHED,
        b05_watchtower_wind: WASTELAND_REVERB_PRESETS.B05_WATCHTOWER_WIND,
      },
    });
    this.reverbFilterNode = null;
    this.reverbFilterWired = false;
    this.dialogueDuckingActive = false;
    this.listenerPosition = { x: 50, y: 1.6, z: 50 };
    this.lastSpatialVoice = null;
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

    this.mixer.registerEffectCue('barrel_explosion', {
      cooldownMilliseconds: 180,
      volume: 0.78,
      pitchJitter: 0.06,
      fallbackSynth: {
        waveform: 'sawtooth',
        startFrequencyHz: 120,
        endFrequencyHz: 36,
        durationSeconds: 0.58,
        noiseMix: 0.82,
        noiseCenterHz: 340,
      },
    });
  }

  wireSharedReverbFilterIfReady() {
    if (this.reverbFilterWired) return;
    const ctx = this.mixer.audioContext;
    if (!ctx || !this.mixer.effectsGainNode || !this.mixer.masterGainNode) return;
    if (typeof ctx.createBiquadFilter !== 'function') return;
    try {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = this.reverbAdapter.getState().lowpassHz || 18500;
      filter.Q.value = 0.7;
      this.mixer.effectsGainNode.disconnect();
      this.mixer.effectsGainNode.connect(filter);
      filter.connect(this.mixer.masterGainNode);
      this.reverbFilterNode = filter;
      this.reverbFilterWired = true;
    } catch {
      // 无头或受限 WebAudio 实现静默回退
    }
  }

  unlock() {
    const unlocked = this.mixer.unlock();
    if (unlocked) {
      this.spatialAudio.attachAudioMixer(this.mixer);
      this.wireSharedReverbFilterIfReady();
    }
    return unlocked;
  }

  toggleMute() {
    return this.mixer.toggleMute();
  }

  isMuted() {
    return this.mixer.muted;
  }

  setDialogueDucking(active) {
    const next = Boolean(active);
    if (next === this.dialogueDuckingActive) return this.dialogueDuckingActive;
    this.dialogueDuckingActive = next;
    if (next) {
      this.busMixer.pushBusSnapshot(
        'dialogue_story_duck',
        { [AUDIO_BUS_IDS.SFX]: 0.55, [AUDIO_BUS_IDS.AMBIENT]: 0.4, [AUDIO_BUS_IDS.MUSIC]: 0.35 },
        0.3
      );
    } else {
      this.busMixer.popBusSnapshot('dialogue_story_duck', 0.35);
    }
    return this.dialogueDuckingActive;
  }

  update(
    deltaSeconds,
    {
      listenerPosition = null,
      listenerYawRadians = 0,
      activeBuildingId = null,
      playerY = 0,
      isDialogueActive = false,
    } = {}
  ) {
    const dt = Math.max(0, Math.min(0.25, Number(deltaSeconds) || 0.016));
    if (listenerPosition) {
      this.listenerPosition.x = Number(listenerPosition.x) || 0;
      this.listenerPosition.y = (Number(listenerPosition.y) || 0) + 1.6;
      this.listenerPosition.z = Number(listenerPosition.z) || 0;
    }
    const yaw = Number(listenerYawRadians) || 0;
    this.spatialAudio.setListenerPose({
      x: this.listenerPosition.x,
      y: this.listenerPosition.y,
      z: this.listenerPosition.z,
      forwardX: Math.sin(yaw),
      forwardY: 0,
      forwardZ: Math.cos(yaw),
    });

    this.currentZoneId = resolveWastelandAudioZoneId({ activeBuildingId, playerY });
    const reverbState = this.reverbAdapter.update(this.listenerPosition, dt);
    this.setDialogueDucking(isDialogueActive);
    this.busMixer.update(dt);
    this.spatialAudio.update(dt);

    // 同步单 AudioContext 滤波频率与 Ducking 增益（~0.35s 指数平滑，零爆音）
    const ctx = this.mixer.audioContext;
    if (ctx && this.reverbFilterNode?.frequency?.setTargetAtTime) {
      try {
        this.reverbFilterNode.frequency.setTargetAtTime(
          Math.max(800, Math.min(20000, reverbState.lowpassHz || 18500)),
          ctx.currentTime || 0,
          0.12
        );
      } catch {
        // 忽略受限实现
      }
    }
    if (ctx && this.mixer.effectsGainNode?.gain?.setTargetAtTime && !this.mixer.muted) {
      try {
        const targetFx = this.busMixer.getBusGain(AUDIO_BUS_IDS.SFX);
        this.mixer.effectsGainNode.gain.setTargetAtTime(targetFx, ctx.currentTime || 0, 0.1);
      } catch {
        // 忽略受限实现
      }
    }
    return reverbState;
  }

  applyOriginShift(offsetX = 0, offsetZ = 0) {
    this.listenerPosition.x += Number(offsetX) || 0;
    this.listenerPosition.z += Number(offsetZ) || 0;
    this.spatialAudio.applyOriginShift(Number(offsetX) || 0, 0, Number(offsetZ) || 0);
  }

  playCue(cueName, volumeScale = 1) {
    this.lastPlayedCue = cueName;
    this.totalPlayedCount += 1;
    const duckScale = this.dialogueDuckingActive ? 0.6 : 1.0;
    this.mixer.playEffect(cueName, { volumeScale: volumeScale * duckScale });
  }

  playSpatialCue(
    cueName,
    sourcePosition = null,
    { volumeScale = 1, priority = 1.0, refDistance = 3.5, maxDistance = 65.0, durationSeconds = 0.6 } = {}
  ) {
    const sx = Number(sourcePosition?.x ?? this.listenerPosition.x);
    const sy = Number(sourcePosition?.y ?? this.listenerPosition.y);
    const sz = Number(sourcePosition?.z ?? this.listenerPosition.z);
    const dist = Math.hypot(
      sx - this.listenerPosition.x,
      sy - this.listenerPosition.y,
      sz - this.listenerPosition.z
    );
    const atten = computeDistanceAttenuation(dist, { refDistance, maxDistance, rolloffFactor: 1.15 });
    const voiceId = this.spatialAudio.playSpatialVoice({
      busId: AUDIO_BUS_IDS.SFX,
      x: sx,
      y: sy,
      z: sz,
      gain: volumeScale,
      priority,
      refDistance,
      maxDistance,
      durationSeconds,
    });
    this.spatialAudio.update(0);
    this.lastSpatialVoice = { cueName, voiceId, distanceMeters: Number(dist.toFixed(2)), attenuation: Number(atten.toFixed(4)) };
    if (atten > 0.02) {
      this.playCue(cueName, volumeScale * atten);
    }
    return this.lastSpatialVoice;
  }

  getDiagnostics() {
    const spatialDiag = this.spatialAudio.getDiagnostics();
    const reverbState = this.reverbAdapter.getState();
    const busDiag = this.busMixer.getDiagnostics();
    const activeAudioContextCount = this.mixer.audioContext ? 1 : 0;
    return {
      activeAudioContextCount,
      sharingSingleAudioContext:
        !this.mixer.audioContext || Boolean(this.spatialAudio.isSharingExternalAudioContext?.()),
      ownsSeparateSpatialContext: Boolean(spatialDiag.ownsAudioContext),
      reverbZoneId: reverbState.zoneId,
      reverbPresetId: reverbState.presetId,
      reverbLowpassHz: reverbState.lowpassHz,
      reverbWetGain: reverbState.wetGain,
      dialogueDuckingActive: this.dialogueDuckingActive,
      busStackDepth: busDiag.stackDepth,
      effectiveSfxGain: this.busMixer.getBusGain(AUDIO_BUS_IDS.SFX),
      spatialVoiceCount: spatialDiag.totalVoices,
      lastSpatialVoice: this.lastSpatialVoice,
      totalPlayedCount: this.totalPlayedCount,
      lastPlayedCue: this.lastPlayedCue,
    };
  }

  dispose() {
    this.spatialAudio.dispose();
    if (this.reverbFilterNode) {
      try { this.reverbFilterNode.disconnect(); } catch {}
      this.reverbFilterNode = null;
      this.reverbFilterWired = false;
    }
  }

  bindSimulationEvents(simulation) {
    simulation.on('weaponSwing', () => this.playCue('weapon_swing'));
    simulation.on('enemyDamaged', () => this.playCue('enemy_hit_metal'));
    simulation.on('enemyDied', ({ enemy }) => {
      if (enemy?.position) {
        this.playSpatialCue('enemy_killed', enemy.position, { volumeScale: 1.05, priority: 1.4, maxDistance: 55 });
      } else {
        this.playCue('enemy_killed', 1.05);
      }
    });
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
    simulation.on('barrelDetonated', ({ position }) => {
      this.playSpatialCue('barrel_explosion', position, {
        volumeScale: 1.15,
        priority: 2.5,
        refDistance: 6.0,
        maxDistance: 80.0,
        durationSeconds: 0.7,
      });
    });
    simulation.on('originShifted', ({ renderTranslationOffset }) => {
      if (renderTranslationOffset) {
        this.applyOriginShift(renderTranslationOffset.x, renderTranslationOffset.z);
      }
    });
    simulation.on('playerDied', () => this.playCue('player_death'));
    simulation.on('playerRevived', () => this.playCue('player_revive'));
    simulation.on('bossEncounterStarted', ({ boss }) => {
      if (boss?.position) {
        this.playSpatialCue('boss_encounter_start', boss.position, {
          volumeScale: 1.1,
          priority: 2.2,
          refDistance: 8.0,
          maxDistance: 80.0,
        });
      } else {
        this.playCue('boss_encounter_start');
      }
    });
  }
}
