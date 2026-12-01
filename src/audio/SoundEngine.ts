import type { GameConfig } from '../config';
import type { FinaleDoorMode, SceneEchoTag } from '../core/types';

export type AmbientKind =
  | 'empty_room'
  | 'lecture'
  | 'party'
  | 'corridor'
  | 'cold_room'
  | 'arena'
  | 'silence';

/**
 * Cinematic Procedural Web Audio Engine for 《别看我》 (M1b & M3).
 * Zero external audio assets — 100% physical modeling, filtered noise, modal synthesis,
 * and synthetic room convolution reverbs.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private worldLowpass: BiquadFilterNode | null = null;
  private dryFinaleBus: GainNode | null = null;
  private roomConvolver: ConvolverNode | null = null;
  private roomWetGain: GainNode | null = null;
  private memoryConvolver: ConvolverNode | null = null;
  private memoryWetGain: GainNode | null = null;

  // Continuous modulated layers
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private humGain: GainNode | null = null;
  private chargeOsc1: OscillatorNode | null = null;
  private chargeOsc2: OscillatorNode | null = null;
  private chargeFilter: BiquadFilterNode | null = null;
  private chargeGain: GainNode | null = null;
  private epilogueBreezeSource: AudioBufferSourceNode | null = null;
  private epilogueBreezeGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private initialized = false;
  private masterVolume = 0.8;
  private isStealthed = false;
  private currentAmbient: AmbientKind = 'silence';
  private heartbeatTimer = 0;
  private stepTimer = 0;
  private chargeFlutterPhase = 0;
  private config: GameConfig;

  constructor(config: GameConfig) {
    this.config = config;
  }

  public setConfig(config: GameConfig): void {
    this.config = config;
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.03);
    }
  }

  /**
   * Unlock and initialize Web Audio graph on first user gesture.
   * Safe to call repeatedly and gracefully degrades in headless browsers without audio hardware.
   */
  public unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return;
      }
      this.buildGraph();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildGraph(): void {
    if (!this.ctx || this.initialized) return;
    const ctx = this.ctx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.masterVolume;

    // Subtle soft compressor to prevent clipping during multi-layer peaks
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 12;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.005;
    limiter.release.value = 0.14;

    this.masterGain.connect(limiter);
    limiter.connect(ctx.destination);

    // World bus with 0.08s underwater stealth low-pass filter
    this.worldLowpass = ctx.createBiquadFilter();
    this.worldLowpass.type = 'lowpass';
    this.worldLowpass.frequency.value = this.config.NORMAL_LOWPASS_HZ;
    this.worldLowpass.Q.value = 0.85;
    this.worldLowpass.connect(this.masterGain);

    // Dry unmuffled finale/UI bus (bypasses stealth low-pass)
    this.dryFinaleBus = ctx.createGain();
    this.dryFinaleBus.gain.value = 1.0;
    this.dryFinaleBus.connect(this.masterGain);

    // Shared noise buffers
    this.noiseBuffer = this.createWhiteNoiseBuffer(ctx, 3.0);
    this.pinkNoiseBuffer = this.createPinkNoiseBuffer(ctx, 4.0);

    // Architectural room reverb IR (1.6s warm dark hall)
    this.roomConvolver = ctx.createConvolver();
    this.roomConvolver.buffer = this.createRoomIR(ctx, 1.65, 2.4, 3400);
    this.roomWetGain = ctx.createGain();
    this.roomWetGain.gain.value = 0.34;
    this.roomConvolver.connect(this.roomWetGain);
    this.roomWetGain.connect(this.worldLowpass);

    // Distant memory reverb IR for D-018 scene echoes (2.6s far-corridor wash)
    this.memoryConvolver = ctx.createConvolver();
    this.memoryConvolver.buffer = this.createRoomIR(ctx, 2.6, 1.75, 2100);
    const memBand = ctx.createBiquadFilter();
    memBand.type = 'bandpass';
    memBand.frequency.value = 1350;
    memBand.Q.value = 0.7;
    this.memoryWetGain = ctx.createGain();
    this.memoryWetGain.gain.value = 0.72;
    this.memoryConvolver.connect(memBand);
    memBand.connect(this.memoryWetGain);
    this.memoryWetGain.connect(this.dryFinaleBus);

    // Ambient bed loop
    this.ambientSource = ctx.createBufferSource();
    this.ambientSource.buffer = this.pinkNoiseBuffer;
    this.ambientSource.loop = true;
    this.ambientFilter = ctx.createBiquadFilter();
    this.ambientFilter.type = 'bandpass';
    this.ambientFilter.frequency.value = 340;
    this.ambientFilter.Q.value = 0.65;
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.0001;
    this.ambientSource.connect(this.ambientFilter);
    this.ambientFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.worldLowpass);
    this.ambientSource.start();

    // Red-gaze exclusive oppressive low-frequency hum
    this.humOsc1 = ctx.createOscillator();
    this.humOsc2 = ctx.createOscillator();
    this.humOsc1.type = 'sawtooth';
    this.humOsc2.type = 'triangle';
    this.humOsc1.frequency.value = 57.5;
    this.humOsc2.frequency.value = 60.8;

    this.humFilter = ctx.createBiquadFilter();
    this.humFilter.type = 'lowpass';
    this.humFilter.frequency.value = 175;
    this.humFilter.Q.value = 2.4;

    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.0001;

    this.humOsc1.connect(this.humFilter);
    this.humOsc2.connect(this.humFilter);
    this.humFilter.connect(this.humGain);
    this.humGain.connect(this.worldLowpass);
    this.humOsc1.start();
    this.humOsc2.start();

    // Continuous tactile Light Charge Resonance (rises G3 -> G4, trembles under gaze/stammer, sags under >=2 cones)
    this.chargeOsc1 = ctx.createOscillator();
    this.chargeOsc2 = ctx.createOscillator();
    this.chargeOsc1.type = 'sine';
    this.chargeOsc2.type = 'triangle';
    this.chargeOsc1.frequency.value = 196.0;
    this.chargeOsc2.frequency.value = 293.66;

    this.chargeFilter = ctx.createBiquadFilter();
    this.chargeFilter.type = 'lowpass';
    this.chargeFilter.frequency.value = 950;
    this.chargeFilter.Q.value = 1.6;

    this.chargeGain = ctx.createGain();
    this.chargeGain.gain.value = 0.0001;

    this.chargeOsc1.connect(this.chargeFilter);
    this.chargeOsc2.connect(this.chargeFilter);
    this.chargeFilter.connect(this.chargeGain);
    this.chargeGain.connect(this.worldLowpass);
    if (this.roomConvolver) {
      this.chargeGain.connect(this.roomConvolver);
    }
    this.chargeOsc1.start();
    this.chargeOsc2.start();

    this.initialized = true;
    this.setAmbient(this.currentAmbient);
  }

  private createWhiteNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buf;
  }

  private createRoomIR(
    ctx: AudioContext,
    duration: number,
    decay: number,
    dampingHz: number
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(2, length, ctx.sampleRate);
    const lpCoeff = Math.exp((-2 * Math.PI * dampingHz) / ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const raw = (Math.random() * 2 - 1) * env;
        prev = raw * (1 - lpCoeff) + prev * lpCoeff;
        data[i] = prev * 0.65;
      }
    }
    return buf;
  }

  public setAmbient(kind: AmbientKind): void {
    this.currentAmbient = kind;
    if (!this.ctx || !this.ambientFilter || !this.ambientGain) return;
    const now = this.ctx.currentTime;

    const presets: Record<AmbientKind, { freq: number; q: number; gain: number }> = {
      empty_room: { freq: 260, q: 0.7, gain: 0.055 },
      lecture: { freq: 440, q: 0.55, gain: 0.075 },
      party: { freq: 620, q: 0.45, gain: 0.11 },
      corridor: { freq: 310, q: 0.85, gain: 0.065 },
      cold_room: { freq: 185, q: 1.8, gain: 0.07 },
      arena: { freq: 380, q: 0.75, gain: 0.085 },
      silence: { freq: 300, q: 0.7, gain: 0.0001 },
    };

    const p = presets[kind];
    this.ambientFilter.frequency.setTargetAtTime(p.freq, now, 0.25);
    this.ambientFilter.Q.setTargetAtTime(p.q, now, 0.25);
    this.ambientGain.gain.setTargetAtTime(p.gain, now, kind === 'silence' ? 0.06 : 0.28);
  }

  public cutToAbsoluteSilence(): void {
    this.setAmbient('silence');
    this.stopEpilogueBreeze(0.02);
    if (!this.ctx || !this.humGain || !this.worldLowpass) return;
    const now = this.ctx.currentTime;
    this.humGain.gain.cancelScheduledValues(now);
    this.humGain.gain.setTargetAtTime(0.0001, now, 0.03);
    if (this.chargeGain) {
      this.chargeGain.gain.cancelScheduledValues(now);
      this.chargeGain.gain.setTargetAtTime(0.0001, now, 0.02);
    }
    this.worldLowpass.frequency.setTargetAtTime(this.config.NORMAL_LOWPASS_HZ, now, 0.05);
  }

  /**
   * Per-frame continuous soundscape update:
   * - 0.08s smooth underwater lowpass filter when stealthed
   * - Red gaze oppressive low hum
   * - Continuous Light Charge harmonic tension (clean / Act 1 stammer->surge / 1-gaze grit / >=2-gaze drain)
   * - Heartbeat escalation during charge under pressure
   * - Footstep cadence (100% silent while stealthed)
   */
  public updateContinuous(params: {
    dt: number;
    stealthed: boolean;
    gazeCount: number;
    gazeIntensity: number;
    chargingLight: boolean;
    lightCharge: number;
    act1CallMode?: boolean;
    moveSpeed: number;
    squeezingGap: boolean;
    inSilenceBeat: boolean;
  }): void {
    if (!this.ctx || !this.initialized || !this.worldLowpass || !this.humGain || !this.humFilter) {
      return;
    }
    const now = this.ctx.currentTime;

    // 1. Stealth 0.08s exponential ramp lowpass (underwater muffled feel + soft hoodie cloth rustle)
    if (params.stealthed !== this.isStealthed) {
      this.isStealthed = params.stealthed;
      if (params.stealthed) {
        this.playStealthClothRustle();
      }
      const targetHz = params.stealthed
        ? this.config.STEALTH_LOWPASS_HZ
        : this.config.NORMAL_LOWPASS_HZ;
      this.worldLowpass.frequency.cancelScheduledValues(now);
      this.worldLowpass.frequency.setValueAtTime(
        Math.max(120, this.worldLowpass.frequency.value),
        now
      );
      this.worldLowpass.frequency.exponentialRampToValueAtTime(
        targetHz,
        now + this.config.STEALTH_LOWPASS_RAMP_SEC
      );
    }

    if (params.inSilenceBeat) {
      this.humGain.gain.setTargetAtTime(0.0001, now, 0.04);
      if (this.chargeGain) this.chargeGain.gain.setTargetAtTime(0.0001, now, 0.03);
      return;
    }

    // 2. Red gaze oppressive low-frequency hum
    const exposed = !params.stealthed && params.gazeCount > 0;
    const targetHum = exposed
      ? Math.min(0.24, 0.09 + params.gazeIntensity * 0.09 + (params.gazeCount > 1 ? 0.07 : 0))
      : 0.0001;
    this.humGain.gain.setTargetAtTime(targetHum, now, 0.08);
    this.humFilter.frequency.setTargetAtTime(
      exposed ? 155 + params.gazeIntensity * 140 + (params.gazeCount > 1 ? 90 : 0) : 130,
      now,
      0.08
    );

    // 3. Continuous Light Charge tactile resonance
    if (this.chargeOsc1 && this.chargeOsc2 && this.chargeFilter && this.chargeGain) {
      if (params.chargingLight && params.lightCharge > 0.015) {
        this.chargeFlutterPhase += params.dt * (params.gazeCount >= 2 ? 26 : params.gazeCount === 1 ? 15 : 12);
        const stammerFirstHalf = Boolean(params.act1CallMode && params.lightCharge < 0.5);
        const confidentSecondHalf = Boolean(params.act1CallMode && params.lightCharge >= 0.5);

        const baseHz = 196.0 * Math.pow(2, params.lightCharge * 0.96); // G3 -> near G4
        const vibrato =
          params.gazeCount >= 2
            ? Math.sin(this.chargeFlutterPhase) * 14.0
            : params.gazeCount === 1 || stammerFirstHalf
              ? Math.sin(this.chargeFlutterPhase) * 6.5
              : Math.sin(this.chargeFlutterPhase * 0.45) * 1.2;

        // Under >=2 red gazes, second oscillator clashes in a strained minor second; otherwise warm fifth!
        const ratio2 = params.gazeCount >= 2 ? 1.06 : 1.498;
        this.chargeOsc1.frequency.setTargetAtTime(Math.max(110, baseHz + vibrato), now, 0.04);
        this.chargeOsc2.frequency.setTargetAtTime(Math.max(120, (baseHz + vibrato) * ratio2), now, 0.04);

        const cutoff = confidentSecondHalf
          ? 1650 + params.lightCharge * 900
          : params.gazeCount >= 2
            ? 520 + params.lightCharge * 420
            : 780 + params.lightCharge * 950;
        this.chargeFilter.frequency.setTargetAtTime(cutoff, now, 0.05);

        const ampMod = stammerFirstHalf ? 0.65 + 0.35 * Math.sin(this.chargeFlutterPhase * 1.2) : 1.0;
        const targetChargeAmp = (0.024 + params.lightCharge * 0.062) * ampMod;
        this.chargeGain.gain.setTargetAtTime(targetChargeAmp, now, 0.04);
      } else {
        this.chargeGain.gain.setTargetAtTime(0.0001, now, 0.05);
      }
    }

    // 4. Heartbeat while charging light or exposed to gaze
    if ((params.chargingLight && (params.gazeCount > 0 || params.lightCharge > 0.15)) || exposed) {
      const intensity = Math.max(
        params.lightCharge * (params.gazeCount > 0 ? 1.0 : 0.45),
        exposed ? 0.35 + params.gazeIntensity * 0.45 : 0
      );
      const interval = Math.max(0.36, 0.88 - intensity * 0.46);
      this.heartbeatTimer -= params.dt;
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = interval;
        this.playHeartbeatThump(0.14 + intensity * 0.24);
      }
    } else {
      this.heartbeatTimer = Math.min(this.heartbeatTimer, 0.18);
    }

    // 5. Footsteps (completely silent when stealthed!)
    if (!params.stealthed && params.moveSpeed > 28) {
      const cadence = params.squeezingGap ? 0.56 : Math.max(0.28, 0.48 - params.moveSpeed / 1400);
      this.stepTimer -= params.dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = cadence;
        this.playFootstep(params.squeezingGap);
      }
    } else {
      this.stepTimer = 0.08;
    }
  }

  private playHeartbeatThump(gainLevel: number): void {
    if (!this.ctx || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const triggerBeat = (offset: number, startHz: number, endHz: number, amp: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + offset + 0.11);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(amp, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.15);

      osc.connect(gain);
      gain.connect(this.worldLowpass!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    };

    // Physical lub-dub double membrane beat
    triggerBeat(0, 74, 35, gainLevel);
    triggerBeat(0.15, 60, 32, gainLevel * 0.65);
  }

  /**
   * Tender skipped half-beat heartbeat near TA (D-008: zero crack!).
   */
  public playTASkippedBeat(): void {
    if (!this.ctx || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const beat = (offset: number, f0: number, amp: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.12);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(amp, now + offset + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
      osc.connect(g);
      g.connect(this.worldLowpass!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    };
    // Hesitation pause, then quick flutter double-beat
    beat(0.0, 68, 0.18);
    beat(0.32, 78, 0.22);
    beat(0.45, 62, 0.14);
  }

  private playFootstep(squeezing: boolean): void {
    if (!this.ctx || !this.noiseBuffer || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = squeezing ? 520 : 280 + Math.random() * 90;
    filter.Q.value = squeezing ? 1.8 : 1.1;

    const gain = ctx.createGain();
    const dur = squeezing ? 0.11 : 0.048;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(squeezing ? 0.08 : 0.042, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.worldLowpass);
    src.start(now, Math.random() * 1.5, dur + 0.02);
  }

  public playStealthDenied(): void {
    if (!this.ctx || !this.dryFinaleBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.055);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    g.connect(this.dryFinaleBus);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /**
   * Modal piano/glass harmonic chime on light breakthrough (paired with 0.06s hitstop).
   */
  public playBreakthroughChime(warmLift = 0): void {
    if (!this.ctx || !this.worldLowpass || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const baseHz = 392.0 * Math.pow(2, warmLift / 12); // G4 warm modal fundamental
    const partials: Array<[number, number, number]> = [
      [1.0, 0.2, 1.35],
      [2.0, 0.09, 0.95],
      [3.005, 0.045, 0.65],
      [5.01, 0.02, 0.35],
    ];

    for (const [ratio, amp, decay] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseHz * ratio, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(g);
      g.connect(this.worldLowpass);
      g.connect(this.roomConvolver);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    }
  }

  public playWarmThanks(): void {
    if (!this.ctx || !this.worldLowpass || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88]; // G4 -> B4 gentle felt piano interval
    notes.forEach((hz, i) => {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(g);
      g.connect(this.worldLowpass!);
      g.connect(this.roomConvolver!);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public playMultiGazeBreak(): void {
    if (!this.ctx || !this.noiseBuffer || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Collapsing harmonic drop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.24);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(640, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.24);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.worldLowpass);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playRejectSting(): void {
    if (!this.ctx || !this.worldLowpass || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Sharp cold dissonant sting (brief and honest)
    const freqs = [311.13, 329.63]; // Eb4 + E4 minor second chill
    for (const hz of freqs) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = hz;
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.worldLowpass);
      g.connect(this.roomConvolver);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  }

  /**
   * Act 2 0.9s struggle-sputter sounds (D-019):
   * hopeful little flame breath -> sharp fizzle crackle -> extinguished silence.
   */
  public playSputterIgnite(): void {
    if (!this.ctx || !this.noiseBuffer || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(700, now);
    bp.frequency.linearRampToValueAtTime(1400, now + 0.35);
    bp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.worldLowpass);
    src.start(now, Math.random(), 0.44);
  }

  public playSputterCrackle(): void {
    if (!this.ctx || !this.noiseBuffer || !this.worldLowpass) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2900 + Math.random() * 700;
    hp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.worldLowpass);
    src.start(now, Math.random() * 1.5, 0.07);
  }

  public playPoliteApplause(): void {
    if (!this.ctx || !this.noiseBuffer || !this.worldLowpass || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    // Sparse polite claps across ~2.0 seconds
    const clapTimes = [
      0.08, 0.16, 0.25, 0.33, 0.41, 0.52, 0.61, 0.74, 0.85, 0.99, 1.15, 1.32, 1.54, 1.78,
    ];
    for (const offset of clapTimes) {
      const t = now + offset + (Math.random() - 0.5) * 0.03;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + Math.random() * 550;
      bp.Q.value = 1.5;
      const g = ctx.createGain();
      const fade = Math.max(0.3, 1 - offset / 2.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.095 * fade, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.worldLowpass);
      g.connect(this.roomConvolver);
      src.start(t, Math.random() * 1.5, 0.1);
    }
  }

  /**
   * MASTER SOURCE `sfx_crack_seed` (D-004, D-013, D-018):
   * Fine porcelain / thin-ice hairline fracture snap.
   * - mode 'buried': played at CRACK_SEED_DB_OFFSET (-16 dB default) beneath active noise
   * - mode 'finale': crystal-clear in absolute silence during door crack reveal
   * - mode 'epilogue': tiny, pure, completely unmasked single 'ka' cutting to black
   */
  public playCrackSeed(mode: 'buried' | 'finale' | 'epilogue', pitchOffset = 0): void {
    if (!this.ctx || !this.noiseBuffer || !this.dryFinaleBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    let masterAmp = 1.0;
    if (mode === 'buried') {
      // Exact dB conversion: -16 dB -> ~0.158 linear gain
      masterAmp = Math.pow(10, this.config.CRACK_SEED_DB_OFFSET / 20) * 0.72;
    } else if (mode === 'finale') {
      masterAmp = 0.92;
    } else {
      // Epilogue: tiny, intimate, utterly crisp
      masterAmp = 0.56;
    }

    const outBus = ctx.createGain();
    outBus.gain.value = masterAmp;
    outBus.connect(this.dryFinaleBus);
    if (mode === 'finale' && this.roomConvolver) {
      const revSend = ctx.createGain();
      revSend.gain.value = 0.25;
      outBus.connect(revSend);
      revSend.connect(this.roomConvolver);
    }

    const pitchScale = 1 + pitchOffset * 0.015;

    // Layer 1: Ultra-crisp 4ms hairline fracture impulse
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = this.noiseBuffer;
    const snapHp = ctx.createBiquadFilter();
    snapHp.type = 'highpass';
    snapHp.frequency.value = 3200;
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.65, now);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
    snapSrc.connect(snapHp);
    snapHp.connect(snapGain);
    snapGain.connect(outBus);
    snapSrc.start(now, Math.random() * 1.2, 0.02);

    // Layer 2: Three ceramic/thin-ice high-Q modal pings (unmistakable identical signature)
    const ceramicModes: Array<[number, number, number]> = [
      [3480 * pitchScale, 0.24, 0.042],
      [5920 * pitchScale, 0.16, 0.032],
      [8410 * pitchScale, 0.09, 0.022],
    ];
    for (const [hz, amp, decay] of ceramicModes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.94, now + decay);
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(g);
      g.connect(outBus);
      osc.start(now);
      osc.stop(now + decay + 0.01);
    }

    // Layer 3: Fine hairline crackle micro-tail (18ms)
    const tailSrc = ctx.createBufferSource();
    tailSrc.buffer = this.noiseBuffer;
    const tailBp = ctx.createBiquadFilter();
    tailBp.type = 'bandpass';
    tailBp.frequency.value = 5100;
    tailBp.Q.value = 4.5;
    const tailG = ctx.createGain();
    tailG.gain.setValueAtTime(0.0001, now + 0.006);
    tailG.gain.linearRampToValueAtTime(0.18, now + 0.01);
    tailG.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    tailSrc.connect(tailBp);
    tailBp.connect(tailG);
    tailG.connect(outBus);
    tailSrc.start(now + 0.006, Math.random() * 1.2, 0.04);
  }

  /**
   * D-018 Finale Synchronized Original-Scene Echo Fragment (0.15–0.20s):
   * Appends a tiny, restrained, distant high-reverb whisper right after each finale 'ka'.
   */
  public playFinaleCrackWithEcho(tag: SceneEchoTag, index: number): void {
    // 1. Crystal-clear master 'ka'
    this.playCrackSeed('finale', (index % 3) - 1);

    if (!this.ctx || !this.noiseBuffer || !this.memoryConvolver) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.03; // tucked gently right on the tail of 'ka'
    const dur = Math.max(0.15, Math.min(0.2, this.config.REVEAL_ECHO_FRAGMENT_SEC));

    if (tag === 'act1_classroom') {
      // Faint distant chalk scratch / paper page rustle
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, t0);
      bp.frequency.linearRampToValueAtTime(2950, t0 + dur);
      bp.Q.value = 2.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.16, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.memoryConvolver);
      src.start(t0, Math.random() * 1.2, dur + 0.02);
    } else if (tag === 'act2_party') {
      // Two distant sparse polite handclaps
      [0, 0.095].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = idx === 0 ? 1280 : 1480;
        bp.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0 + offset);
        g.gain.linearRampToValueAtTime(0.22, t0 + offset + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.075);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.memoryConvolver!);
        src.start(t0 + offset, Math.random() * 1.2, 0.09);
      });
    } else if (tag === 'act3_corridor') {
      // Soft distant door latch click + single retreating footstep
      const clickOsc = ctx.createOscillator();
      const clickG = ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(620, t0);
      clickOsc.frequency.exponentialRampToValueAtTime(180, t0 + 0.04);
      clickG.gain.setValueAtTime(0.16, t0);
      clickG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
      clickOsc.connect(clickG);
      clickG.connect(this.memoryConvolver);
      clickOsc.start(t0);
      clickOsc.stop(t0 + 0.06);

      const stepSrc = ctx.createBufferSource();
      stepSrc.buffer = this.noiseBuffer;
      const stepBp = ctx.createBiquadFilter();
      stepBp.type = 'bandpass';
      stepBp.frequency.value = 420;
      stepBp.Q.value = 1.4;
      const stepG = ctx.createGain();
      stepG.gain.setValueAtTime(0.0001, t0 + 0.08);
      stepG.gain.linearRampToValueAtTime(0.15, t0 + 0.095);
      stepG.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      stepSrc.connect(stepBp);
      stepBp.connect(stepG);
      stepG.connect(this.memoryConvolver);
      stepSrc.start(t0 + 0.08, Math.random(), 0.1);
    } else {
      // act4_arena: three quiet hurried mechanical keyboard ticks
      [0, 0.055, 0.115].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2200 + idx * 240;
        bp.Q.value = 3.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.18, t0 + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.032);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.memoryConvolver!);
        src.start(t0 + offset, Math.random() * 1.2, 0.04);
      });
    }
  }

  /**
   * Realistic metallic door latch pop + physical hinge swing (D-013):
   * - 'narrow': short frictional wooden creak stopping tight ("吱呀一顿")
   * - 'full': expansive airy full door swing ("哗——推开")
   */
  public playDoorOpen(mode: FinaleDoorMode): void {
    if (!this.ctx || !this.noiseBuffer || !this.dryFinaleBus || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Metallic bolt / latch release click
    const latchFreqs = [940, 2180, 380];
    latchFreqs.forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.65, now + 0.055);
      g.gain.setValueAtTime(i === 0 ? 0.24 : 0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
      osc.connect(g);
      g.connect(this.dryFinaleBus!);
      g.connect(this.roomConvolver!);
      osc.start(now);
      osc.stop(now + 0.08);
    });

    const hingeStart = now + 0.2;
    if (mode === 'narrow') {
      // Short tight frictional creak stopping abruptly
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(215, hingeStart);
      osc.frequency.linearRampToValueAtTime(365, hingeStart + 0.45);
      osc.frequency.linearRampToValueAtTime(280, hingeStart + 0.62);

      mod.type = 'sine';
      mod.frequency.value = 26;
      modG.gain.value = 34;
      mod.connect(modG);
      modG.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.value = 640;
      bp.Q.value = 2.4;

      g.gain.setValueAtTime(0.0001, hingeStart);
      g.gain.linearRampToValueAtTime(0.16, hingeStart + 0.09);
      g.gain.setValueAtTime(0.14, hingeStart + 0.54);
      g.gain.exponentialRampToValueAtTime(0.0001, hingeStart + 0.66);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.dryFinaleBus);
      g.connect(this.roomConvolver);
      osc.start(hingeStart);
      mod.start(hingeStart);
      osc.stop(hingeStart + 0.7);
      mod.stop(hingeStart + 0.7);
    } else {
      // Expansive, relieving heavy door swing + rush of open corridor air
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = this.pinkNoiseBuffer!;
      const airBp = ctx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.setValueAtTime(260, hingeStart);
      airBp.frequency.exponentialRampToValueAtTime(840, hingeStart + 0.65);
      airBp.frequency.exponentialRampToValueAtTime(340, hingeStart + 1.35);
      airBp.Q.value = 0.85;
      const airG = ctx.createGain();
      airG.gain.setValueAtTime(0.0001, hingeStart);
      airG.gain.linearRampToValueAtTime(0.28, hingeStart + 0.28);
      airG.gain.exponentialRampToValueAtTime(0.0001, hingeStart + 1.4);

      airSrc.connect(airBp);
      airBp.connect(airG);
      airG.connect(this.dryFinaleBus);
      airG.connect(this.roomConvolver);
      airSrc.start(hingeStart, 0, 1.45);

      // Gentle low wooden door body resonance
      const bodyOsc = ctx.createOscillator();
      const bodyG = ctx.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(118, hingeStart);
      bodyOsc.frequency.exponentialRampToValueAtTime(88, hingeStart + 0.9);
      bodyG.gain.setValueAtTime(0.0001, hingeStart);
      bodyG.gain.linearRampToValueAtTime(0.14, hingeStart + 0.12);
      bodyG.gain.exponentialRampToValueAtTime(0.0001, hingeStart + 1.0);
      bodyOsc.connect(bodyG);
      bodyG.connect(this.dryFinaleBus);
      bodyOsc.start(hingeStart);
      bodyOsc.stop(hingeStart + 1.05);
    }
  }

  public playDoorShutClick(): void {
    if (!this.ctx || !this.dryFinaleBus || !this.roomConvolver) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.dryFinaleBus);
    g.connect(this.roomConvolver);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Ultra-subtle hoodie / jacket cloth rustle when bowing head into stealth cocoon.
   */
  private playStealthClothRustle(): void {
    if (!this.ctx || !this.pinkNoiseBuffer || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 0.085);
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 1.8, 0.1);
  }

  /**
   * Intimate, heavily dampened procedural Felt Piano voice (Nils Frahm / Ryuichi Sakamoto aesthetic):
   * Used sparingly as solitary single notes or open fifths at key emotional breaths—never melodramatic.
   */
  public playFeltPianoNote(midi: number, amp = 0.13, decaySec = 2.8, delaySec = 0): void {
    if (!this.ctx || !this.noiseBuffer || !this.dryFinaleBus || !this.roomConvolver) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delaySec;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);

    // Warm low-pass felt hammer filter
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2600, freq * 3.8), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.4), t0 + decaySec * 0.65);
    lp.Q.value = 0.55;

    const noteBus = ctx.createGain();
    noteBus.gain.setValueAtTime(0.0001, t0);
    noteBus.gain.linearRampToValueAtTime(amp, t0 + 0.022);
    noteBus.gain.exponentialRampToValueAtTime(amp * 0.36, t0 + decaySec * 0.35);
    noteBus.gain.exponentialRampToValueAtTime(0.0001, t0 + decaySec);

    lp.connect(noteBus);
    noteBus.connect(this.dryFinaleBus);
    noteBus.connect(this.roomConvolver);

    // Three warm piano string partials (slightly detuned chorus for authentic upright piano intimacy)
    const partials: Array<[number, number, number]> = [
      [1.0, 0.68, 0],
      [1.0012, 0.34, 0],
      [2.001, 0.2, 0],
      [3.004, 0.06, 0],
    ];
    for (const [ratio, gain, _] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = ratio < 1.5 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * ratio, t0);
      g.gain.value = gain;
      osc.connect(g);
      g.connect(lp);
      osc.start(t0);
      osc.stop(t0 + decaySec + 0.06);
    }

    // Soft muffled felt hammer thud (8ms micro-transient)
    const thud = ctx.createBufferSource();
    thud.buffer = this.noiseBuffer;
    const thudLp = ctx.createBiquadFilter();
    thudLp.type = 'lowpass';
    thudLp.frequency.value = 420;
    const thudG = ctx.createGain();
    thudG.gain.setValueAtTime(amp * 0.25, t0);
    thudG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
    thud.connect(thudLp);
    thudLp.connect(thudG);
    thudG.connect(this.dryFinaleBus);
    thud.start(t0, Math.random() * 1.2, 0.035);
  }

  public playFeltPianoInterval(midis: number[], amp = 0.11, spacingSec = 0.32, decaySec = 3.2): void {
    midis.forEach((m, i) => {
      this.playFeltPianoNote(m, amp, decaySec, i * spacingSec);
    });
  }

  /**
   * Soft evening twilight corridor air after the Monumental Door swings open.
   * Stops dead-silent on the exact frame of the spontaneous epilogue 'ka' cut (D-013).
   */
  public startEpilogueBreeze(): void {
    if (!this.ctx || !this.pinkNoiseBuffer || !this.dryFinaleBus) return;
    this.stopEpilogueBreeze(0.02);
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 390;
    bp.Q.value = 0.75;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.048, now + 1.4);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.dryFinaleBus);
    src.start(now);

    this.epilogueBreezeSource = src;
    this.epilogueBreezeGain = g;

    // Solitary hushed open-fifth felt piano breath welcoming the open corridor
    this.playFeltPianoInterval([57, 64], 0.085, 0.55, 4.2);
  }

  public stopEpilogueBreeze(fadeSec = 0.015): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.epilogueBreezeGain) {
      this.epilogueBreezeGain.gain.cancelScheduledValues(now);
      this.epilogueBreezeGain.gain.setTargetAtTime(0.0001, now, fadeSec);
      this.epilogueBreezeGain = null;
    }
    if (this.epilogueBreezeSource) {
      const old = this.epilogueBreezeSource;
      this.epilogueBreezeSource = null;
      setTimeout(() => {
        try {
          old.stop();
        } catch {
          // already stopped
        }
      }, Math.max(40, fadeSec * 4000));
    }
  }
}
