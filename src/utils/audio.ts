import { SoundscapeId } from '../types';

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopFns: Array<() => void> = [];
  private activeId: SoundscapeId = 'silent';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public stop(): void {
    this.stopFns.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore nodes already stopped
      }
    });
    this.stopFns = [];
    this.activeId = 'silent';
  }

  public getActiveId(): SoundscapeId {
    return this.activeId;
  }

  public playWindChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 1.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 1.65);
    });
  }

  public start(id: SoundscapeId, volume = 0.25): void {
    this.stop();
    if (id === 'silent') return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.02, volume), ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;
    this.activeId = id;

    if (id === 'rain') {
      this.startRainNoise(ctx, master);
    } else if (id === 'campfire') {
      this.startCampfireNoise(ctx, master);
    } else if (id === 'piano') {
      this.startWarmPiano(ctx, master);
    }

    this.stopFns.push(() => {
      try {
        master.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.masterGain = null;
    });
  }

  public setVolume(volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const clamped = Math.max(0.0001, Math.min(0.6, volume));
    this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.15);
  }

  private startRainNoise(ctx: AudioContext, destination: GainNode): void {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise for warm rain texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.025) * 0.5;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1150;

    source.connect(filter);
    filter.connect(destination);
    source.start();

    this.stopFns.push(() => source.stop());
  }

  private startCampfireNoise(ctx: AudioContext, destination: GainNode): void {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      // Gentle occasional soft crackle
      const crackle = Math.random() > 0.9992 ? (Math.random() * 2 - 1) * 0.38 : 0;
      data[i] = lastOut * 1.4 + crackle;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 680;

    source.connect(lowpass);
    lowpass.connect(destination);
    source.start();

    this.stopFns.push(() => source.stop());
  }

  private startWarmPiano(ctx: AudioContext, destination: GainNode): void {
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ];
    let chordIndex = 0;

    const playChord = () => {
      const notes = chords[chordIndex % chords.length];
      chordIndex++;
      const now = ctx.currentTime;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);

        gain.gain.setValueAtTime(0.0001, now + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.09, now + i * 0.12 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 4.4);

        osc.connect(gain);
        gain.connect(destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 4.5);
      });
    };

    playChord();
    const timer = window.setInterval(playChord, 4600);
    this.stopFns.push(() => window.clearInterval(timer));
  }
}

export const soundEngine = new AmbientSoundEngine();
