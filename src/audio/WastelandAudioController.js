// WastelandAudioController.js — 废土轻魂空间音频、4 区混响、Ducking 与 8 类打击感程序化音效（v0.4.0.0 · <= 480L）。
// 约束：复用 FTCommonTools WebAudioMixer 唯一 AudioContext 注入 SpatialAudioEngine（全局 AudioContext <= 1），无头/无手势静默回退 0 报错。

import { WebAudioMixer } from '@ft/common/audio-mixer/WebAudioMixer.js';
import { AUDIO_BUS_IDS, REVERB_ZONE_PRESETS } from '@ft/engine/audio/AudioContracts.js';
import { computeDistanceAttenuation, createSpatialAudioEngine } from '@ft/engine/audio/SpatialAudioEngine.js';
import { createAmbientReverbZoneAdapter, createAudioBusMixer } from '@ft/engine/audio/DopplerAndReverbBus.js';

export const WASTELAND_REVERB_PRESETS = Object.freeze({
  OUTDOOR_WASTELAND: REVERB_ZONE_PRESETS.OUTDOOR_WASTELAND,
  B01_CONCRETE_BUNKER: Object.freeze({ ...REVERB_ZONE_PRESETS.CONCRETE_BUNKER, id: 'b01_concrete_bunker' }),
  B02_SHEETMETAL_SHED: Object.freeze({ ...REVERB_ZONE_PRESETS.INDOOR_WORKSHOP, id: 'b02_sheetmetal_shed' }),
  B05_WATCHTOWER_WIND: Object.freeze({
    id: 'b05_watchtower_wind',
    wetGain: 0.16,
    dryGain: 0.92,
    decaySeconds: 0.72,
    lowpassHz: 14200,
    preDelayMs: 9,
  }),
});

export const EIGHT_CORE_AUDIO_CUE_IDS = Object.freeze([
  'ambient_wasteland_wind',
  'ambient_basement_drip',
  'footstep_dirt',
  'footstep_concrete',
  'footstep_metal',
  'weapon_swing',
  'flesh_slash_hit',
  'metal_guard_clang',
  'giant_rat_roar',
  'pillar_crash_boom',
  'shortcut_bolt_open',
]);

export function resolveWastelandAudioZoneId({ activeBuildingId = null, playerY = 0 } = {}) {
  if ((Number(playerY) || 0) <= -2.2 || activeBuildingId === 'B01') return 'b01_concrete_bunker';
  if (activeBuildingId === 'B02' || activeBuildingId === 'B03' || activeBuildingId === 'B04') {
    return 'b02_sheetmetal_shed';
  }
  if (activeBuildingId === 'B05' || (Number(playerY) || 0) >= 2.2) return 'b05_watchtower_wind';
  return 'outdoor_wasteland';
}

export function resolveFootstepCueForZone({ activeBuildingId = null, playerY = 0 } = {}) {
  if ((Number(playerY) || 0) <= -2.2 || activeBuildingId === 'B01' || activeBuildingId === 'B04') {
    return 'footstep_concrete';
  }
  if (activeBuildingId === 'B02' || activeBuildingId === 'B03' || activeBuildingId === 'B05') {
    return 'footstep_metal';
  }
  return 'footstep_dirt';
}

const EFFECT_CUE_SPECS = Object.freeze({
  ambient_wasteland_wind: { cooldownMilliseconds: 3600, volume: 0.14, pitchJitter: 0.08, fallbackSynth: { waveform: 'sine', startFrequencyHz: 140, endFrequencyHz: 95, durationSeconds: 0.9, noiseMix: 0.85, noiseCenterHz: 380 } },
  ambient_basement_drip: { cooldownMilliseconds: 2600, volume: 0.18, pitchJitter: 0.16, fallbackSynth: { waveform: 'sine', startFrequencyHz: 920, endFrequencyHz: 1380, durationSeconds: 0.09, noiseMix: 0.05, noiseCenterHz: 2400 } },
  footstep_dirt: { cooldownMilliseconds: 260, volume: 0.19, pitchJitter: 0.14, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 120, endFrequencyHz: 68, durationSeconds: 0.08, noiseMix: 0.78, noiseCenterHz: 520 } },
  footstep_concrete: { cooldownMilliseconds: 260, volume: 0.22, pitchJitter: 0.11, fallbackSynth: { waveform: 'square', startFrequencyHz: 220, endFrequencyHz: 115, durationSeconds: 0.06, noiseMix: 0.48, noiseCenterHz: 1280 } },
  footstep_metal: { cooldownMilliseconds: 260, volume: 0.24, pitchJitter: 0.1, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 420, endFrequencyHz: 185, durationSeconds: 0.09, noiseMix: 0.42, noiseCenterHz: 2100 } },
  weapon_swing: { cooldownMilliseconds: 120, volume: 0.42, pitchJitter: 0.1, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 390, endFrequencyHz: 130, durationSeconds: 0.15, noiseMix: 0.55, noiseCenterHz: 950 } },
  flesh_slash_hit: { cooldownMilliseconds: 60, volume: 0.56, pitchJitter: 0.12, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 260, endFrequencyHz: 78, durationSeconds: 0.14, noiseMix: 0.62, noiseCenterHz: 760 } },
  metal_guard_clang: { cooldownMilliseconds: 70, volume: 0.58, pitchJitter: 0.1, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 1320, endFrequencyHz: 540, durationSeconds: 0.22, noiseMix: 0.3, noiseCenterHz: 3200 } },
  giant_rat_roar: { cooldownMilliseconds: 420, volume: 0.68, pitchJitter: 0.08, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 210, endFrequencyHz: 74, durationSeconds: 0.54, noiseMix: 0.52, noiseCenterHz: 620 } },
  pillar_crash_boom: { cooldownMilliseconds: 360, volume: 0.78, pitchJitter: 0.05, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 105, endFrequencyHz: 32, durationSeconds: 0.64, noiseMix: 0.8, noiseCenterHz: 260 } },
  shortcut_bolt_open: { cooldownMilliseconds: 300, volume: 0.54, pitchJitter: 0.04, fallbackSynth: { waveform: 'square', startFrequencyHz: 640, endFrequencyHz: 210, durationSeconds: 0.28, noiseMix: 0.35, noiseCenterHz: 1950 } },
  door_heavy_open: { cooldownMilliseconds: 400, volume: 0.48, pitchJitter: 0.03, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 96, endFrequencyHz: 62, durationSeconds: 0.45, noiseMix: 0.5, noiseCenterHz: 260 } },
  enemy_hit_metal: { cooldownMilliseconds: 60, volume: 0.52, pitchJitter: 0.12, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 840, endFrequencyHz: 240, durationSeconds: 0.17, noiseMix: 0.45, noiseCenterHz: 1800 } },
  enemy_killed: { cooldownMilliseconds: 90, volume: 0.56, pitchJitter: 0.08, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 480, endFrequencyHz: 72, durationSeconds: 0.34, noiseMix: 0.35, noiseCenterHz: 600 } },
  player_damaged: { cooldownMilliseconds: 140, volume: 0.6, pitchJitter: 0.07, fallbackSynth: { waveform: 'square', startFrequencyHz: 145, endFrequencyHz: 48, durationSeconds: 0.24, noiseMix: 0.4, noiseCenterHz: 420 } },
  player_roll: { cooldownMilliseconds: 180, volume: 0.32, pitchJitter: 0.1, fallbackSynth: { waveform: 'sine', startFrequencyHz: 210, endFrequencyHz: 110, durationSeconds: 0.17, noiseMix: 0.7, noiseCenterHz: 520 } },
  scavenge_loot: { cooldownMilliseconds: 120, volume: 0.5, pitchJitter: 0.04, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 587, endFrequencyHz: 988, durationSeconds: 0.28, noiseMix: 0.12, noiseCenterHz: 2200 } },
  player_death: { cooldownMilliseconds: 250, volume: 0.62, pitchJitter: 0.02, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 196, endFrequencyHz: 78, durationSeconds: 0.55, noiseMix: 0.18, noiseCenterHz: 320 } },
  player_revive: { cooldownMilliseconds: 250, volume: 0.55, pitchJitter: 0.03, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 320, endFrequencyHz: 660, durationSeconds: 0.42, noiseMix: 0.08, noiseCenterHz: 1600 } },
  boss_encounter_start: { cooldownMilliseconds: 500, volume: 0.62, pitchJitter: 0.02, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 110, endFrequencyHz: 82, durationSeconds: 0.52, noiseMix: 0.2, noiseCenterHz: 300 } },
  warning_gong_chime: { cooldownMilliseconds: 320, volume: 0.58, pitchJitter: 0.04, fallbackSynth: { waveform: 'triangle', startFrequencyHz: 312, endFrequencyHz: 186, durationSeconds: 0.62, noiseMix: 0.22, noiseCenterHz: 1120 } },
  barrel_explosion: { cooldownMilliseconds: 180, volume: 0.78, pitchJitter: 0.06, fallbackSynth: { waveform: 'sawtooth', startFrequencyHz: 120, endFrequencyHz: 36, durationSeconds: 0.58, noiseMix: 0.82, noiseCenterHz: 340 } },
});

export class WastelandAudioController {
  constructor() {
    this.mixer = new WebAudioMixer({
      masterVolume: 0.8,
      musicVolume: 0.45,
      effectsVolume: 0.85,
      maximumPolyphony: 14,
    });
    this.busMixer = createAudioBusMixer({
      initialGains: { master: 0.8, sfx: 0.85, ambient: 0.75, voice: 1.0, music: 0.45, ui: 0.9 },
    });
    // 严格注入唯一 WebAudioMixer，保证全局 AudioContext <= 1
    this.spatialAudio = createSpatialAudioEngine({
      maxActiveVoices: 16,
      audioMixer: this.mixer,
      enableProceduralFallback: true,
      busGainProvider: (busId) => this.busMixer.getBusGain(busId),
    });
    this.currentZoneId = 'outdoor_wasteland';
    this.reverbAdapter = createAmbientReverbZoneAdapter({
      blendSpeedPerSec: 2.86,
      zoneResolver: () => ({
        zoneId: this.currentZoneId,
        isInterior: this.currentZoneId === 'b01_concrete_bunker' || this.currentZoneId === 'b02_sheetmetal_shed',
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
    this.footstepAccumulatorSec = 0;
    this.ambientPulseAccumulatorSec = 0;
    this.registerAllWastelandCues();
  }

  registerAllWastelandCues() {
    for (const [cueId, spec] of Object.entries(EFFECT_CUE_SPECS)) {
      this.mixer.registerEffectCue(cueId, spec);
    }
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
    } catch (error) {
      this.lastAudioFallbackReason = error?.message || 'reverb_filter_unsupported';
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
      playerSpeedMetersPerSec = 0,
      isGrounded = true,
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

    // 1) 3 材质动态脚步节拍（仅解锁音频后播放，无头 0 噪音）
    const speed = Number(playerSpeedMetersPerSec) || 0;
    if (isGrounded && speed > 0.65 && this.mixer.audioContext && !this.mixer.muted) {
      this.footstepAccumulatorSec += dt * (speed > 4.8 ? 1.4 : 1.0);
      if (this.footstepAccumulatorSec >= 0.42) {
        this.footstepAccumulatorSec = 0;
        const stepCue = resolveFootstepCueForZone({ activeBuildingId, playerY });
        this.playCue(stepCue, speed > 4.8 ? 1.0 : 0.78);
      }
    } else {
      this.footstepAccumulatorSec = 0;
    }

    // 2) 环境底噪周期脉冲（室外荒原干风 / 地下室回响水滴）
    if (this.mixer.audioContext && !this.mixer.muted) {
      this.ambientPulseAccumulatorSec += dt;
      const inBasement = (Number(playerY) || 0) <= -2.2;
      if (this.ambientPulseAccumulatorSec >= (inBasement ? 3.8 : 5.2)) {
        this.ambientPulseAccumulatorSec = 0;
        this.playCue(inBasement ? 'ambient_basement_drip' : 'ambient_wasteland_wind', 0.65);
      }
    }

    const ctx = this.mixer.audioContext;
    if (ctx && this.reverbFilterNode?.frequency?.setTargetAtTime) {
      try {
        this.reverbFilterNode.frequency.setTargetAtTime(
          Math.max(800, Math.min(20000, reverbState.lowpassHz || 18500)),
          ctx.currentTime || 0,
          0.12
        );
      } catch (error) {
        this.lastAudioFallbackReason = error?.message || 'reverb_param_skip';
      }
    }
    if (ctx && this.mixer.effectsGainNode?.gain?.setTargetAtTime && !this.mixer.muted) {
      try {
        const targetFx = this.busMixer.getBusGain(AUDIO_BUS_IDS.SFX);
        this.mixer.effectsGainNode.gain.setTargetAtTime(targetFx, ctx.currentTime || 0, 0.1);
      } catch (error) {
        this.lastAudioFallbackReason = error?.message || 'gain_param_skip';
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
    const dist = Math.hypot(sx - this.listenerPosition.x, sy - this.listenerPosition.y, sz - this.listenerPosition.z);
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
    this.lastSpatialVoice = {
      cueName,
      voiceId,
      distanceMeters: Number(dist.toFixed(2)),
      attenuation: Number(atten.toFixed(4)),
    };
    if (atten > 0.02) this.playCue(cueName, volumeScale * atten);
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
      registeredCueCount: Object.keys(EFFECT_CUE_SPECS).length,
      eightCoreCuesRegistered: EIGHT_CORE_AUDIO_CUE_IDS.every((id) => Boolean(EFFECT_CUE_SPECS[id])),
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
      try {
        this.reverbFilterNode.disconnect();
      } catch (error) {
        this.lastAudioFallbackReason = error?.message || 'disconnect_skip';
      }
      this.reverbFilterNode = null;
      this.reverbFilterWired = false;
    }
  }

  bindSimulationEvents(simulation) {
    simulation.on('weaponSwing', () => this.playCue('weapon_swing'));
    simulation.on('enemyDamaged', ({ wasFrontShieldDeflect, enemy }) => {
      if (wasFrontShieldDeflect) {
        this.playCue('metal_guard_clang', 1.0);
      } else if (enemy?.isArmoredMechBot) {
        this.playCue('enemy_hit_metal', 1.0);
      } else {
        this.playCue('flesh_slash_hit', 1.0);
      }
    });
    simulation.on('playerGuardClang', () => this.playCue('metal_guard_clang', 0.95));
    simulation.on('bossRoar', ({ position }) => {
      this.playSpatialCue('giant_rat_roar', position, { volumeScale: 1.15, priority: 2.3, refDistance: 6, maxDistance: 60 });
    });
    simulation.on('bossPillarCrashed', ({ position }) => {
      this.playSpatialCue('pillar_crash_boom', position, { volumeScale: 1.2, priority: 2.5, refDistance: 6, maxDistance: 65 });
    });
    simulation.on('latheTemperUpgrade', () => this.playCue('metal_guard_clang', 1.1));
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
    simulation.on('doorStateChanged', ({ action }) => {
      this.playCue(action === 'unlock_shortcut' ? 'shortcut_bolt_open' : 'door_heavy_open');
    });
    simulation.on('livingPropInteracted', ({ prop }) => {
      this.playCue(prop?.effectKind === 'gong_chime' ? 'warning_gong_chime' : 'scavenge_loot', 0.88);
    });
    simulation.on('barrelDetonated', ({ position }) => {
      this.playSpatialCue('barrel_explosion', position, { volumeScale: 1.15, priority: 2.5, refDistance: 6, maxDistance: 80, durationSeconds: 0.7 });
    });
    simulation.on('originShifted', ({ renderTranslationOffset }) => {
      if (renderTranslationOffset) this.applyOriginShift(renderTranslationOffset.x, renderTranslationOffset.z);
    });
    simulation.on('playerDied', () => this.playCue('player_death'));
    simulation.on('playerRevived', () => this.playCue('player_revive'));
    simulation.on('bossEncounterStarted', ({ boss }) => {
      this.playSpatialCue('giant_rat_roar', boss?.position, { volumeScale: 1.1, priority: 2.2, refDistance: 8, maxDistance: 80 });
    });
  }
}
