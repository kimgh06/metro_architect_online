/**
 * Web Audio API based sound system.
 * All sounds are procedurally generated (no external files needed).
 * Style: mechanical / urban infrastructure / digital UI tone.
 */

type SfxCategory = 'ui' | 'build' | 'economy' | 'alert' | 'end';

interface VolumeSettings {
  ui: number;
  economy: number;
  alert: number;
}

const VOLUME_KEY = 'metro_volume_settings';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private volumes: VolumeSettings = { ui: 70, economy: 70, alert: 70 };
  private lastPlayTime: Map<string, number> = new Map();
  private throttleMs = 80;

  constructor() {
    this.loadVolumes();
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private loadVolumes(): void {
    try {
      const saved = localStorage.getItem(VOLUME_KEY);
      if (saved) this.volumes = JSON.parse(saved);
    } catch { /* ignore */ }
  }

  private getVolume(category: SfxCategory): number {
    switch (category) {
      case 'ui':
      case 'build':
        return this.volumes.ui / 100;
      case 'economy':
        return this.volumes.economy / 100;
      case 'alert':
      case 'end':
        return this.volumes.alert / 100;
    }
  }

  /** Throttle: prevent same sound playing too frequently */
  private canPlay(id: string): boolean {
    const now = Date.now();
    const last = this.lastPlayTime.get(id) || 0;
    if (now - last < this.throttleMs) return false;
    this.lastPlayTime.set(id, now);
    return true;
  }

  /** Random pitch/gain variation for organic feel */
  private vary(base: number, pct: number): number {
    return base * (1 + (Math.random() * 2 - 1) * pct / 100);
  }

  // === Sound Generators ===

  /** UI click - short digital blip */
  playClick(): void {
    if (!this.canPlay('click')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('ui');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = this.vary(800, 3);
    gain.gain.setValueAtTime(this.vary(0.08, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  /** Track built - metallic clank */
  playBuildTrack(): void {
    if (!this.canPlay('buildTrack')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('build');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = this.vary(150, 3);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(this.vary(0.12, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);

    // Add noise burst for metallic feel
    const bufferSize = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }
    const noise = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    noise.buffer = buffer;
    noiseGain.gain.setValueAtTime(0.06 * vol, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    noise.connect(noiseGain).connect(ctx.destination);
    noise.start();
  }

  /** Station built - deeper confirmation tone */
  playBuildStation(): void {
    if (!this.canPlay('buildStation')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('build');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = this.vary(220, 3);
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(this.vary(0.1, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  /** Build rejected - low buzz */
  playBuildError(): void {
    if (!this.canPlay('buildError')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('alert');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = this.vary(100, 3);
    gain.gain.setValueAtTime(this.vary(0.08, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  /** Economy surplus - gentle rising tone */
  playEconomySurplus(): void {
    if (!this.canPlay('econSurplus')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('economy');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.vary(400, 3), ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(this.vary(0.05, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  /** Economy deficit - descending tone */
  playEconomyDeficit(): void {
    if (!this.canPlay('econDeficit')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('economy');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.vary(300, 3), ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(this.vary(0.06, 5) * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  /** Trust warning - pulsing low alarm */
  playTrustWarning(): void {
    if (!this.canPlay('trustWarn')) return;
    const ctx = this.ensureContext();
    const vol = this.getVolume('alert');
    if (vol === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = this.vary(180, 3);
    gain.gain.setValueAtTime(this.vary(0.06, 5) * vol, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.06 * vol, ctx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }

  /** Game over - heavy descending chord */
  playGameOver(): void {
    const ctx = this.ensureContext();
    const vol = this.getVolume('end');
    if (vol === 0) return;

    [110, 138, 165].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + 1.5);
      gain.gain.setValueAtTime(0.05 * vol, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + 1.5);
    });
  }
}
