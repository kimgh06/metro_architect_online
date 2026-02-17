/**
 * AudioManager - Handles all game sounds and music
 */

export type SoundEffect =
  | 'station_build'
  | 'track_build'
  | 'train_add'
  | 'revenue_gain'
  | 'revenue_loss'
  | 'turn_end'
  | 'ui_click'
  | 'warning'
  | 'game_over';

export type MusicTrack = 'bgm_main' | 'bgm_tension';

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private music: Map<MusicTrack, HTMLAudioElement> = new Map();
  private currentMusic: HTMLAudioElement | null = null;

  private sfxVolume = 0.5;
  private musicVolume = 0.3;
  private muted = false;
  private initialized = false;

  constructor() {
    console.log('[Audio] AudioManager initialized');
  }

  /**
   * Initialize Web Audio API (must be called after user interaction)
   */
  private ensureInitialized(): void {
    if (this.initialized) return;

    try {
      this.audioContext = new AudioContext();
      this.initialized = true;
      console.log('[Audio] AudioContext created');
    } catch (err) {
      console.warn('[Audio] Failed to create AudioContext:', err);
    }
  }

  /**
   * Play a sound effect using Web Audio API
   */
  playSFX(effect: SoundEffect): void {
    if (this.muted) return;

    // Initialize on first use (requires user interaction)
    this.ensureInitialized();
    if (!this.audioContext) return;

    // Resume audio context if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(err => {
        console.warn('[Audio] Failed to resume AudioContext:', err);
      });
    }

    // Play the appropriate sound
    switch (effect) {
      case 'station_build':
        this.playBeep(800, 0.1, 'sine').then(() => this.playBeep(1000, 0.1, 'sine'));
        break;
      case 'track_build':
        this.playBeep(600, 0.05, 'square');
        break;
      case 'train_add':
        this.playBeep(400, 0.08, 'sine')
          .then(() => this.playBeep(600, 0.08, 'sine'))
          .then(() => this.playBeep(800, 0.08, 'sine'));
        break;
      case 'revenue_gain':
        this.playBeep(1200, 0.15, 'sine');
        break;
      case 'revenue_loss':
        this.playBeep(300, 0.2, 'sine');
        break;
      case 'turn_end':
        this.playBeep(900, 0.1, 'triangle').then(() => this.playBeep(1100, 0.1, 'triangle'));
        break;
      case 'ui_click':
        this.playBeep(1000, 0.03, 'square');
        break;
      case 'warning':
        this.playBeep(400, 0.15, 'sawtooth').then(() => this.playBeep(350, 0.15, 'sawtooth'));
        break;
      case 'game_over':
        this.playBeep(800, 0.2, 'sine')
          .then(() => this.playBeep(600, 0.2, 'sine'))
          .then(() => this.playBeep(400, 0.3, 'sine'));
        break;
    }
  }

  /**
   * Play a beep sound using Web Audio API
   */
  private playBeep(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine'
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.audioContext) {
        resolve();
        return;
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;

      const volume = this.sfxVolume * 0.3; // Scale down to prevent distortion
      gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);

      setTimeout(() => {
        oscillator.disconnect();
        gainNode.disconnect();
        resolve();
      }, duration * 1000);
    });
  }

  /**
   * Play background music
   */
  playMusic(track: MusicTrack, loop = true): void {
    if (this.muted) return;

    // Stop current music
    if (this.currentMusic) {
      this.currentMusic.pause();
      this.currentMusic.currentTime = 0;
    }

    const music = this.music.get(track);
    if (!music) {
      console.warn('[Audio] Music track not found:', track);
      return;
    }

    music.volume = this.musicVolume;
    music.loop = loop;
    music.play().catch(err => {
      console.warn('[Audio] Failed to play music:', track, err);
    });

    this.currentMusic = music;
    console.log('[Audio] Playing music:', track);
  }

  /**
   * Stop current music
   */
  stopMusic(): void {
    if (this.currentMusic) {
      this.currentMusic.pause();
      this.currentMusic.currentTime = 0;
      this.currentMusic = null;
    }
  }

  /**
   * Set SFX volume (0-1)
   */
  setSFXVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    console.log('[Audio] SFX volume:', this.sfxVolume);
  }

  /**
   * Set music volume (0-1)
   */
  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.music.forEach(music => {
      music.volume = this.musicVolume;
    });
    if (this.currentMusic) {
      this.currentMusic.volume = this.musicVolume;
    }
    console.log('[Audio] Music volume:', this.musicVolume);
  }

  /**
   * Toggle mute
   */
  toggleMute(): void {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusic();
    }
    console.log('[Audio] Muted:', this.muted);
  }

  /**
   * Check if muted
   */
  isMuted(): boolean {
    return this.muted;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.stopMusic();
    this.music.clear();
    if (this.audioContext) {
      this.audioContext.close().catch(err => {
        console.warn('[Audio] Failed to close AudioContext:', err);
      });
      this.audioContext = null;
    }
    this.initialized = false;
    console.log('[Audio] AudioManager destroyed');
  }
}

/**
 * Generate a simple beep sound using Web Audio API
 */
export function generateBeep(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine'
): Promise<void> {
  return new Promise((resolve) => {
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);

    setTimeout(() => {
      audioContext.close();
      resolve();
    }, duration * 1000);
  });
}

/**
 * Helper function to create simple sound effects
 */
export class SoundGenerator {
  /**
   * Station build sound - rising tone
   */
  static stationBuild(): void {
    generateBeep(800, 0.1, 'sine').then(() => {
      generateBeep(1000, 0.1, 'sine');
    });
  }

  /**
   * Track build sound - short blip
   */
  static trackBuild(): void {
    generateBeep(600, 0.05, 'square');
  }

  /**
   * Train add sound - ascending tones
   */
  static trainAdd(): void {
    generateBeep(400, 0.08, 'sine').then(() => {
      generateBeep(600, 0.08, 'sine').then(() => {
        generateBeep(800, 0.08, 'sine');
      });
    });
  }

  /**
   * Revenue gain - pleasant chime
   */
  static revenueGain(): void {
    generateBeep(1200, 0.15, 'sine');
  }

  /**
   * Revenue loss - low tone
   */
  static revenueLoss(): void {
    generateBeep(300, 0.2, 'sine');
  }

  /**
   * Turn end - notification sound
   */
  static turnEnd(): void {
    generateBeep(900, 0.1, 'triangle').then(() => {
      generateBeep(1100, 0.1, 'triangle');
    });
  }

  /**
   * UI click - short blip
   */
  static uiClick(): void {
    generateBeep(1000, 0.03, 'square');
  }

  /**
   * Warning - harsh sound
   */
  static warning(): void {
    generateBeep(400, 0.15, 'sawtooth').then(() => {
      generateBeep(350, 0.15, 'sawtooth');
    });
  }

  /**
   * Game over - descending tones
   */
  static gameOver(): void {
    generateBeep(800, 0.2, 'sine').then(() => {
      generateBeep(600, 0.2, 'sine').then(() => {
        generateBeep(400, 0.3, 'sine');
      });
    });
  }
}
