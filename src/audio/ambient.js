// ============================================================
// Ambient sound beds
// ------------------------------------------------------------
// Seven looping soundscapes generated entirely in the browser.
// Each factory receives a destination gain node and returns a
// teardown function; `startAmbient` wraps that with fade in/out
// so switching sounds never clicks.
// ============================================================

import { getAmbientBus, getAudioContext } from "./engine";

export const AMBIENT_SOUNDS = [
  // Names in Burmese only: a Latin name ("Lo-fi") fell back to the slanted
  // handwriting font and stood out among the Burmese ones.
  { id: "rain", label: "မိုးသံ", icon: "🌧️" },
  { id: "ocean", label: "လှိုင်းသံ", icon: "🌊" },
  { id: "lofi", label: "ဂီတသံ", icon: "🎵" },
  { id: "lullaby", label: "တေးချော့", icon: "🌙" },
  { id: "fire", label: "မီးပုံ", icon: "🔥" },
  { id: "birds", label: "ငှက်သံ", icon: "🐦" },
  { id: "chimes", label: "ခြူသံ", icon: "🎐" },
];

/** Per-sound levels, tuned by ear so switching never jumps in volume. */
const LEVELS = {
  rain: 0.08,
  fire: 0.08,
  ocean: 0.1,
  birds: 0.12,
  chimes: 0.1,
  lullaby: 0.12,
  lofi: 0.06,
};

const FADE_IN = 0.8;
const FADE_OUT = 0.5;

/**
 * Builds a looping noise buffer source.
 *
 * `damping` controls how brown the noise is — smaller values roll off more
 * high end, which is what separates rain (crisp) from fire (rumbly).
 */
function createNoiseLoop(ctx, { seconds = 2, damping = 0.02, boost = 3.5, envelopeHz = 0 }) {
  const length = Math.floor(seconds * ctx.sampleRate);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + damping * white) / (1 + damping);
    data[i] = last * boost;

    if (envelopeHz) {
      // Slow swell and retreat, which reads as waves rolling in.
      const wave = Math.sin((i / ctx.sampleRate) * envelopeHz * Math.PI * 2);
      data[i] *= 0.5 + 0.5 * wave;
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function filteredNoise(ctx, dest, noiseOptions, { type, frequency }) {
  const source = createNoiseLoop(ctx, noiseOptions);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;

  source.connect(filter);
  filter.connect(dest);
  source.start();

  return () => source.stop();
}

/**
 * Runs `task` on a jittered interval and returns a teardown function.
 * Randomised spacing keeps the generative sounds from feeling metronomic.
 */
function repeat(task, baseMs, jitterMs) {
  let timeoutId = null;
  const followUps = new Set();

  const scheduleFollowUp = (fn, delay) => {
    const id = setTimeout(() => {
      followUps.delete(id);
      fn();
    }, delay);
    followUps.add(id);
  };

  const tick = () => {
    task(scheduleFollowUp);
    timeoutId = setTimeout(tick, baseMs + Math.random() * jitterMs);
  };

  tick();

  return () => {
    clearTimeout(timeoutId);
    followUps.forEach(clearTimeout);
    followUps.clear();
  };
}

const FACTORIES = {
  rain: (ctx, dest) =>
    filteredNoise(ctx, dest, { damping: 0.02, boost: 3.5 }, { type: "highpass", frequency: 800 }),

  fire: (ctx, dest) =>
    filteredNoise(ctx, dest, { damping: 0.005, boost: 5 }, { type: "lowpass", frequency: 400 }),

  ocean: (ctx, dest) =>
    filteredNoise(
      ctx,
      dest,
      { seconds: 4, damping: 0.01, boost: 4, envelopeHz: 0.15 },
      { type: "lowpass", frequency: 600 },
    ),

  birds: (ctx, dest) => {
    const chirp = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const base = 1800 + Math.random() * 2400;

      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.linearRampToValueAtTime(base + 400 + Math.random() * 600, now + 0.08);
      osc.frequency.linearRampToValueAtTime(base - 200, now + 0.15);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.03, now + 0.02);
      gain.gain.linearRampToValueAtTime(0, now + 0.18);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.2);
    };

    return repeat(
      (scheduleFollowUp) => {
        if (Math.random() > 0.3) chirp();
        if (Math.random() > 0.6) scheduleFollowUp(chirp, 100 + Math.random() * 200);
      },
      600,
      800,
    );
  },

  chimes: (ctx, dest) => {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

    const strike = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = "triangle";
      osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 2.1);
    };

    return repeat(
      (scheduleFollowUp) => {
        strike();
        if (Math.random() > 0.5) scheduleFollowUp(strike, 200 + Math.random() * 400);
      },
      1200,
      2000,
    );
  },

  lullaby: (ctx, dest) => {
    // Twinkle Twinkle, played on a synthesised music box (0 = rest).
    const melody = [
      261.63, 261.63, 392, 392, 440, 440, 392, 0,
      349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, 0,
      392, 392, 349.23, 349.23, 329.63, 329.63, 293.66, 0,
      392, 392, 349.23, 349.23, 329.63, 329.63, 293.66, 0,
      261.63, 261.63, 392, 392, 440, 440, 392, 0,
      349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, 0,
    ];
    const TEMPO_MS = 320;
    let noteIndex = 0;

    const playNote = () => {
      const freq = melody[noteIndex % melody.length];
      noteIndex++;
      if (freq === 0) return;

      const now = ctx.currentTime;
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.035, now);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      noteGain.connect(dest);

      const fundamental = ctx.createOscillator();
      fundamental.type = "sine";
      fundamental.frequency.value = freq;
      fundamental.connect(noteGain);

      // A quiet third harmonic is what gives a music box its glassy ring.
      const harmonic = ctx.createOscillator();
      const harmonicGain = ctx.createGain();
      harmonic.type = "sine";
      harmonic.frequency.value = freq * 3;
      harmonicGain.gain.value = 0.008;
      harmonic.connect(harmonicGain);
      harmonicGain.connect(noteGain);

      fundamental.start(now);
      harmonic.start(now);
      fundamental.stop(now + 0.65);
      harmonic.stop(now + 0.65);
    };

    const intervalId = setInterval(playNote, TEMPO_MS);
    playNote();
    return () => clearInterval(intervalId);
  },

  lofi: (ctx, dest) => {
    const chords = [
      [261.63, 329.63, 392], // C major
      [220, 277.18, 329.63], // A minor
      [349.23, 440, 523.25], // F major
      [293.66, 369.99, 440], // D minor
    ];
    let chordIndex = 0;

    const playChord = () => {
      const chord = chords[chordIndex % chords.length];
      chordIndex++;

      chord.forEach((freq) => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.linearRampToValueAtTime(0.02, now + 1);
        gain.gain.linearRampToValueAtTime(0.001, now + 3.8);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 4);
      });
    };

    playChord();
    const intervalId = setInterval(playChord, 4000);
    return () => clearInterval(intervalId);
  },
};

/**
 * Starts an ambient bed and returns a handle.
 *
 * The returned `stop()` is safe to call more than once and tears down every
 * scheduled timer immediately, so nothing keeps ticking after unmount.
 *
 * @param {string} type One of the ids in AMBIENT_SOUNDS.
 * @returns {{ stop: () => void } | null}
 */
export function startAmbient(type) {
  const ctx = getAudioContext();
  const bus = getAmbientBus();
  if (!ctx || !bus) return null;

  const factory = FACTORIES[type];
  if (!factory) return null;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(LEVELS[type] ?? 0.08, ctx.currentTime + FADE_IN);
  gain.connect(bus);

  const teardown = factory(ctx, gain);
  let stopped = false;

  return {
    stop() {
      if (stopped) return;
      stopped = true;

      // Kill the schedulers now; let the tail ring out over the fade.
      teardown();
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE_OUT);
      setTimeout(() => gain.disconnect(), (FADE_OUT + 2.5) * 1000);
    },
  };
}
