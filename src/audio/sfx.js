// ============================================================
// One-shot UI sound effects
// ------------------------------------------------------------
// Every effect is synthesised on the fly with oscillators and
// noise — no audio files to download, and the whole palette
// stays tonally consistent with the ambient beds.
//
// Usage: playSfx("select")
// ============================================================

import { getAudioContext, getMasterGain, isMuted } from "./engine";

/** Softest audible gain — exponential ramps cannot reach exactly 0. */
const SILENCE = 0.0001;

/**
 * Plays a single enveloped oscillator.
 *
 * @param {AudioContext} ctx
 * @param {AudioNode} dest
 * @param {object} options
 * @param {number} options.freq      Starting frequency in Hz.
 * @param {number} [options.toFreq]  Glides to this frequency across the note.
 * @param {string} [options.type]    Oscillator waveform.
 * @param {number} [options.at]      Delay before the note starts, in seconds.
 * @param {number} [options.duration]
 * @param {number} [options.peak]    Gain at the top of the attack.
 * @param {number} [options.attack]
 */
function tone(ctx, dest, { freq, toFreq, type = "sine", at = 0, duration = 0.16, peak = 0.12, attack = 0.006 }) {
  const startAt = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  if (toFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(toFreq, 1), startAt + duration);

  gain.gain.setValueAtTime(SILENCE, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + attack);
  gain.gain.exponentialRampToValueAtTime(SILENCE, startAt + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

/**
 * Plays a short filtered noise burst — used for papery and airy textures.
 */
function noise(ctx, dest, { at = 0, duration = 0.2, peak = 0.06, frequency = 2000, type = "bandpass", q = 1 }) {
  const startAt = ctx.currentTime + at;
  const length = Math.max(1, Math.floor(duration * ctx.sampleRate));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, startAt);
  gain.gain.exponentialRampToValueAtTime(SILENCE, startAt + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  source.start(startAt);
  source.stop(startAt + duration + 0.02);
}

// Pentatonic-ish palette so overlapping effects never clash.
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const G5 = 783.99;
const A5 = 880;
const C6 = 1046.5;

const EFFECTS = {
  /** Barely-there tick for hover and neutral taps. */
  hover: (ctx, dest) => {
    tone(ctx, dest, { freq: A5, type: "sine", duration: 0.06, peak: 0.025 });
  },

  /** Generic button press. */
  tap: (ctx, dest) => {
    tone(ctx, dest, { freq: G5, toFreq: C6, type: "sine", duration: 0.09, peak: 0.09 });
  },

  /** Mood card chosen — a bright little pop. */
  select: (ctx, dest) => {
    tone(ctx, dest, { freq: E5, toFreq: C6, type: "triangle", duration: 0.13, peak: 0.1 });
    tone(ctx, dest, { freq: C6, type: "sine", at: 0.05, duration: 0.18, peak: 0.05 });
  },

  /** The jar opening — lid pop, airy whoosh, then a rising sparkle arpeggio. */
  jarOpen: (ctx, dest) => {
    tone(ctx, dest, { freq: 220, toFreq: 90, type: "sine", duration: 0.18, peak: 0.14 });
    noise(ctx, dest, { duration: 0.5, peak: 0.05, frequency: 1400, q: 0.7 });
    [C5, E5, G5, C6].forEach((freq, i) => {
      tone(ctx, dest, {
        freq,
        type: "triangle",
        at: 0.1 + i * 0.075,
        duration: 0.42,
        peak: 0.085,
      });
    });
  },

  /** Modal dismissed — a gentle two-step descent. */
  close: (ctx, dest) => {
    tone(ctx, dest, { freq: G5, type: "sine", duration: 0.11, peak: 0.075 });
    tone(ctx, dest, { freq: C5, type: "sine", at: 0.07, duration: 0.2, peak: 0.06 });
  },

  /** Shuffling to another message — paper riffle plus a tick. */
  shuffle: (ctx, dest) => {
    noise(ctx, dest, { duration: 0.16, peak: 0.05, frequency: 3200, q: 0.8 });
    noise(ctx, dest, { at: 0.07, duration: 0.14, peak: 0.035, frequency: 2400, q: 0.8 });
    tone(ctx, dest, { freq: D5, toFreq: A5, type: "sine", at: 0.04, duration: 0.14, peak: 0.06 });
  },

  /** "I was here" ping — a warm, affectionate fifth. */
  heart: (ctx, dest) => {
    tone(ctx, dest, { freq: C5, type: "sine", duration: 0.5, peak: 0.09 });
    tone(ctx, dest, { freq: G5, type: "sine", at: 0.11, duration: 0.55, peak: 0.07 });
    tone(ctx, dest, { freq: C6, type: "sine", at: 0.22, duration: 0.6, peak: 0.045 });
  },

  /** Panel or switch turning on. */
  toggleOn: (ctx, dest) => {
    tone(ctx, dest, { freq: E5, toFreq: A5, type: "sine", duration: 0.12, peak: 0.075 });
  },

  /** Panel or switch turning off. */
  toggleOff: (ctx, dest) => {
    tone(ctx, dest, { freq: A5, toFreq: E5, type: "sine", duration: 0.12, peak: 0.065 });
  },
};

export const SFX_NAMES = Object.keys(EFFECTS);

/**
 * Plays a named effect. Silently does nothing when muted or when the browser
 * has no Web Audio support, so callers never need to guard.
 *
 * @param {keyof typeof EFFECTS} name
 */
export function playSfx(name) {
  if (isMuted()) return;

  const effect = EFFECTS[name];
  if (!effect) {
    if (import.meta.env.DEV) console.warn(`[sfx] unknown effect "${name}"`);
    return;
  }

  const ctx = getAudioContext();
  const dest = getMasterGain();
  if (!ctx || !dest) return;

  try {
    effect(ctx, dest);
  } catch {
    // A failed sound should never break an interaction.
  }
}
