import type { BuiltInMelodyId, MusicTrack } from '../types/gift';

let sharedCtx: AudioContext | null = null;
let sfxMuted = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay lock until next user gesture
    });
  }
  return sharedCtx;
}

export function setSfxMuted(muted: boolean): void {
  sfxMuted = muted;
}

export function isSfxMuted(): boolean {
  return sfxMuted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
): void {
  if (sfxMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playClickSfx(): void {
  playTone(520, 0.06, 'triangle', 0.05);
}

export function playLetterOpenSfx(): void {
  playTone(392, 0.14, 'triangle', 0.06, 0);
  playTone(493.88, 0.16, 'triangle', 0.06, 0.06);
  playTone(587.33, 0.24, 'sine', 0.06, 0.13);
}

export function playLockedSfx(): void {
  playTone(190, 0.11, 'sawtooth', 0.04, 0);
  playTone(150, 0.15, 'sawtooth', 0.04, 0.09);
}

export function playKeyFoundSfx(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.26, 'sine', 0.08, i * 0.08));
}

export function playDoorUnlockSfx(): void {
  playTone(293.66, 0.12, 'triangle', 0.07, 0);
  playTone(369.99, 0.14, 'triangle', 0.07, 0.09);
  playTone(440, 0.24, 'sine', 0.08, 0.18);
}

export function playShutterSfx(): void {
  playTone(880, 0.045, 'square', 0.04, 0);
  playTone(220, 0.09, 'triangle', 0.05, 0.03);
}

export function playCandleBlowSfx(): void {
  if (sfxMuted) return;
  const ctx = getCtx();
  if (!ctx) return;
  // Soft filtered noise puff
  const bufferSize = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(620, ctx.currentTime);
  filter.Q.setValueAtTime(1.1, ctx.currentTime);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  // Warm birthday chord fanfare
  const fanfare = [392.0, 440.0, 392.0, 523.25, 493.88];
  fanfare.forEach((f, idx) => {
    playTone(f, 0.42, 'sine', 0.07, 0.35 + idx * 0.2);
  });
  playTone(523.25, 0.9, 'triangle', 0.07, 1.4);
  playTone(659.25, 0.9, 'sine', 0.06, 1.4);
  playTone(783.99, 0.9, 'sine', 0.05, 1.4);
}

// ==================================================
// Cassette Music Player (Built-in + Custom Audio)
// ==================================================

const MELODIES: Record<BuiltInMelodyId, { tempoMs: number; notes: number[]; bass: number[] }> = {
  senja_lullaby: {
    tempoMs: 520,
    notes: [523.25, 493.88, 440, 392, 440, 493.88, 523.25, 659.25, 587.33, 523.25, 493.88, 440, 392, 0, 440, 523.25],
    bass: [130.81, 0, 0, 0, 174.61, 0, 0, 0, 196.0, 0, 0, 0, 130.81, 0, 0, 0],
  },
  kotak_musik: {
    tempoMs: 440,
    notes: [659.25, 587.33, 523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 493.88, 523.25, 0, 587.33, 659.25, 523.25, 0],
    bass: [261.63, 0, 196.0, 0, 220.0, 0, 174.61, 0, 196.0, 0, 130.81, 0, 174.61, 0, 196.0, 0],
  },
  hujan_hangat: {
    tempoMs: 620,
    notes: [392.0, 440.0, 523.25, 587.33, 523.25, 0, 440.0, 392.0, 329.63, 392.0, 440.0, 0, 392.0, 493.88, 523.25, 0],
    bass: [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 164.81, 0, 246.94, 0, 174.61, 0, 196.0, 0],
  },
};

export interface CassettePlayerController {
  play: (track: MusicTrack, volume: number) => void;
  pause: () => void;
  setVolume: (volume: number) => void;
  getElapsed: () => number;
  getDuration: () => number;
}

class CassetteEngine implements CassettePlayerController {
  private timerId: number | null = null;
  private step = 0;
  private elapsed = 0;
  private duration = 120;
  private volume = 0.45;
  private audioEl: HTMLAudioElement | null = null;
  private currentTrackId: string | null = null;

  private stopSynth(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private stopAudioEl(): void {
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  play(track: MusicTrack, volume: number): void {
    this.volume = volume;
    const isSameTrack = this.currentTrackId === track.id;
    this.currentTrackId = track.id;
    this.duration = Math.max(10, track.durationSec || 120);

    if (track.audioUrl) {
      this.stopSynth();
      if (!this.audioEl || this.audioEl.src !== track.audioUrl) {
        this.stopAudioEl();
        this.audioEl = new Audio(track.audioUrl);
        this.audioEl.loop = true;
      }
      this.audioEl.volume = Math.max(0, Math.min(1, volume));
      this.audioEl.play().catch(() => {
        // Autoplay restriction handled gracefully
      });
      return;
    }

    this.stopAudioEl();
    this.stopSynth();
    if (!isSameTrack) {
      this.step = 0;
      this.elapsed = 0;
    }
    const melody = MELODIES[track.builtInMelody ?? 'senja_lullaby'];
    const tick = () => {
      const ctx = getCtx();
      if (!ctx) return;
      const n = melody.notes[this.step % melody.notes.length];
      const b = melody.bass[this.step % melody.bass.length];
      const now = ctx.currentTime;
      const v = Math.max(0, Math.min(1, this.volume));

      if (n > 0 && v > 0.01) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = track.builtInMelody === 'hujan_hangat' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(n, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(v * 0.14, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + melody.tempoMs / 1000 * 1.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + melody.tempoMs / 1000 * 1.55);
      }

      if (b > 0 && v > 0.01) {
        const oscB = ctx.createOscillator();
        const gainB = ctx.createGain();
        oscB.type = 'sine';
        oscB.frequency.setValueAtTime(b, now);
        gainB.gain.setValueAtTime(0.0001, now);
        gainB.gain.exponentialRampToValueAtTime(v * 0.08, now + 0.05);
        gainB.gain.exponentialRampToValueAtTime(0.0001, now + melody.tempoMs / 1000 * 2.2);
        oscB.connect(gainB);
        gainB.connect(ctx.destination);
        oscB.start(now);
        oscB.stop(now + melody.tempoMs / 1000 * 2.3);
      }

      this.step += 1;
      this.elapsed = (this.elapsed + melody.tempoMs / 1000) % this.duration;
    };

    tick();
    this.timerId = window.setInterval(tick, melody.tempoMs);
  }

  pause(): void {
    this.stopSynth();
    this.stopAudioEl();
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
  }

  getElapsed(): number {
    if (this.audioEl && !this.audioEl.paused && Number.isFinite(this.audioEl.currentTime)) {
      return this.audioEl.currentTime;
    }
    return this.elapsed;
  }

  getDuration(): number {
    if (this.audioEl && Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
      return this.audioEl.duration;
    }
    return this.duration;
  }
}

export const cassettePlayer: CassettePlayerController = new CassetteEngine();
