// Warm electric/acoustic piano Web Audio API engine with comping patterns & metronome

export type CompingPattern = 'block' | 'ballad' | 'bossa' | 'swing';

class PianoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeVoices = new Map<number, { stop: () => void }>();
  private scheduledTimers: number[] = [];
  private volume = 0.75;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private schedule(fn: () => void, delayMs: number) {
    if (delayMs <= 0) {
      fn();
      return;
    }
    const id = window.setTimeout(() => {
      this.scheduledTimers = this.scheduledTimers.filter((t) => t !== id);
      fn();
    }, delayMs);
    this.scheduledTimers.push(id);
  }

  public clearScheduled() {
    this.scheduledTimers.forEach((id) => window.clearTimeout(id));
    this.scheduledTimers = [];
  }

  public playMetronomeClick(accent = false) {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 660 : 440, now + 0.035);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(accent ? 0.18 : 0.1, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playNote(midi: number, durationSec = 1.6, velocity = 0.8) {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const freq = this.midiToFreq(midi);

    const existing = this.activeVoices.get(midi);
    if (existing) {
      existing.stop();
      this.activeVoices.delete(midi);
    }

    const voiceGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5400, freq * 7.5), now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(400, freq * 2.1),
      now + Math.min(durationSec, 1.4),
    );

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const gain2 = ctx.createGain();
    gain2.gain.value = 0.28;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);
    const gain3 = ctx.createGain();
    gain3.gain.value = 0.07;

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    osc3.connect(gain3);
    gain3.connect(filter);

    filter.connect(voiceGain);
    voiceGain.connect(this.masterGain);

    const peak = 0.24 * Math.max(0.2, Math.min(1, velocity));
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(peak, now + 0.011);
    voiceGain.gain.exponentialRampToValueAtTime(peak * 0.42, now + 0.22);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);

    const stopAt = now + durationSec + 0.05;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);

    let stopped = false;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        voiceGain.gain.cancelScheduledValues(t);
        voiceGain.gain.setTargetAtTime(0.0001, t, 0.035);
        osc1.stop(t + 0.14);
        osc2.stop(t + 0.14);
        osc3.stop(t + 0.14);
      } catch {
        // already stopped
      }
    };

    this.activeVoices.set(midi, { stop });
    osc1.onended = () => {
      if (this.activeVoices.get(midi)?.stop === stop) {
        this.activeVoices.delete(midi);
      }
    };
  }

  public playChord(
    midis: number[],
    options?: { arpeggioMs?: number; durationSec?: number; velocity?: number },
  ) {
    const arpeggioMs = options?.arpeggioMs ?? 28;
    const durationSec = options?.durationSec ?? 2.1;
    const velocity = options?.velocity ?? 0.72;
    const sorted = [...midis].sort((a, b) => a - b);

    sorted.forEach((midi, idx) => {
      this.schedule(() => {
        this.playNote(midi, durationSec, velocity);
      }, idx * arpeggioMs);
    });
  }

  public playCompingStep(
    midis: number[],
    options: {
      pattern: CompingPattern;
      bpm: number;
      beats: number;
      metronome?: boolean;
    },
  ) {
    this.clearScheduled();
    const sorted = [...midis].sort((a, b) => a - b);
    if (sorted.length === 0) return;

    const beatMs = (60 / options.bpm) * 1000;
    const totalSec = (beatMs * options.beats) / 1000;
    const bassMidi = sorted[0] >= 55 ? sorted[0] - 12 : sorted[0];

    if (options.metronome) {
      for (let b = 0; b < options.beats; b++) {
        this.schedule(() => this.playMetronomeClick(b === 0), b * beatMs);
      }
    }

    if (options.pattern === 'block') {
      // Beat 1 full warm chord + soft re-strike on beat 3 (if 4 beats)
      this.playChord([bassMidi, ...sorted], {
        arpeggioMs: 18,
        durationSec: Math.min(2.2, totalSec * 0.9),
        velocity: 0.75,
      });
      if (options.beats >= 4) {
        this.schedule(() => {
          this.playChord(sorted, {
            arpeggioMs: 14,
            durationSec: (beatMs * 1.9) / 1000,
            velocity: 0.52,
          });
        }, beatMs * 2);
      }
      return;
    }

    if (options.pattern === 'ballad') {
      // 8th-note ballad arpeggio wave: bass on 1, flowing chord tones upward/downward
      const eighthMs = beatMs / 2;
      const stepsCount = Math.max(4, options.beats * 2);
      const patternPool = [bassMidi, ...sorted, ...sorted.slice(0, -1).reverse()];
      this.playNote(bassMidi, totalSec * 0.95, 0.75);
      for (let i = 0; i < stepsCount; i++) {
        const note = patternPool[i % patternPool.length];
        const vel = i === 0 ? 0.72 : i % 2 === 0 ? 0.62 : 0.48;
        this.schedule(() => {
          this.playNote(note, Math.max(0.8, (eighthMs * 3.5) / 1000), vel);
        }, i * eighthMs);
      }
      return;
    }

    if (options.pattern === 'bossa') {
      // Bossa nova clave-inspired comping: bass on 1 & 3, syncopated chord hits
      this.playNote(bassMidi, (beatMs * 1.9) / 1000, 0.76);
      this.playChord(sorted, { arpeggioMs: 12, durationSec: (beatMs * 0.9) / 1000, velocity: 0.64 });

      if (options.beats >= 2) {
        this.schedule(() => {
          this.playChord(sorted, { arpeggioMs: 8, durationSec: (beatMs * 0.75) / 1000, velocity: 0.56 });
        }, beatMs * 1.5);
      }
      if (options.beats >= 4) {
        this.schedule(() => {
          this.playNote(bassMidi, (beatMs * 1.8) / 1000, 0.7);
        }, beatMs * 2);
        this.schedule(() => {
          this.playChord(sorted, { arpeggioMs: 10, durationSec: (beatMs * 0.85) / 1000, velocity: 0.6 });
        }, beatMs * 3);
      }
      return;
    }

    // Swing jazz comping: beat 1 + swung upbeat of beat 2 (Charleston feel)
    this.playNote(bassMidi, (beatMs * 1.8) / 1000, 0.75);
    this.playChord(sorted, { arpeggioMs: 15, durationSec: (beatMs * 1.1) / 1000, velocity: 0.72 });
    if (options.beats >= 3) {
      this.schedule(() => {
        this.playChord(sorted, { arpeggioMs: 10, durationSec: (beatMs * 0.65) / 1000, velocity: 0.58 });
      }, beatMs * 1.66);
    }
    if (options.beats >= 4) {
      this.schedule(() => {
        this.playNote(bassMidi, (beatMs * 1.4) / 1000, 0.68);
        this.playChord(sorted, { arpeggioMs: 12, durationSec: (beatMs * 0.9) / 1000, velocity: 0.6 });
      }, beatMs * 3);
    }
  }

  public stopAll() {
    this.clearScheduled();
    this.activeVoices.forEach((v) => v.stop());
    this.activeVoices.clear();
  }
}

export const pianoAudio = new PianoAudioEngine();
