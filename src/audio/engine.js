// ============================================================
// Shared Web Audio plumbing
// ------------------------------------------------------------
// A single AudioContext is shared by every sound in the app so
// browsers only ever see one audio graph. Everything routes
// through `masterGain`, which is also how muting works — one
// ramp silences UI clicks and ambient beds together.
// ============================================================

const MASTER_VOLUME = 0.9;
const MUTE_STORAGE_KEY = "openjar:muted";
const MUTE_FADE = 0.12;
/* Ambient level while a voice note plays: low enough that the voice is
   clearly in front, still there so the mood does not drop out. */
const DUCKED_LEVEL = 0.2;
const DUCK_FADE = 0.4;

let audioContext = null;
let masterGain = null;
let ambientBus = null;
let muted = readStoredMute();
let ducked = false;
const listeners = new Set();

function readStoredMute() {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    // Private browsing / storage disabled — default to sound on.
    return false;
  }
}

function persistMute(value) {
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(value));
  } catch {
    // Not being able to remember the choice is not worth crashing over.
  }
}

/**
 * Lazily builds the AudioContext. Returns `null` when the browser has no
 * Web Audio support, so every caller can bail out with `if (!ctx) return`.
 */
export function getAudioContext() {
  if (audioContext) {
    resumeAudio();
    return audioContext;
  }

  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;

  audioContext = new Ctor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = muted ? 0 : MASTER_VOLUME;
  masterGain.connect(audioContext.destination);
  ambientBus = audioContext.createGain();
  ambientBus.gain.value = ducked ? DUCKED_LEVEL : 1;
  ambientBus.connect(masterGain);
  return audioContext;
}

/**
 * Wakes the context if the browser has paused it, without creating one.
 * Chrome reports a backgrounded or locked page as "suspended"; Safari on
 * iPhone as "interrupted" — checking only for the first left the sound dead
 * after unlocking the phone, while the menu still showed it playing.
 */
export function resumeAudio() {
  if (audioContext && audioContext.state !== "running" && audioContext.state !== "closed") {
    audioContext.resume().catch(() => {});
  }
}

/** The node every sound source should connect to. */
export function getMasterGain() {
  const ctx = getAudioContext();
  return ctx ? masterGain : null;
}

/** Where ambient beds connect: through the master, but duckable on its own. */
export function getAmbientBus() {
  const ctx = getAudioContext();
  return ctx ? ambientBus : null;
}

/**
 * Turns the ambient bed down while something should be heard over it (a voice
 * note), and back up after. UI sounds are not affected.
 */
export function duckAmbient(on) {
  if (ducked === on) return;
  ducked = on;
  if (!ambientBus || !audioContext) return;

  const now = audioContext.currentTime;
  ambientBus.gain.cancelScheduledValues(now);
  ambientBus.gain.setValueAtTime(ambientBus.gain.value, now);
  ambientBus.gain.linearRampToValueAtTime(on ? DUCKED_LEVEL : 1, now + DUCK_FADE);
}

/**
 * Autoplay policies keep the context suspended until a real user gesture.
 * Call this from pointer/key events so the very first click is audible
 * rather than silently swallowed (getAudioContext resumes it).
 */
export function unlockAudio() {
  getAudioContext();
}

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  if (muted === next) return;
  muted = next;
  persistMute(next);

  if (masterGain && audioContext) {
    const target = next ? 0 : MASTER_VOLUME;
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, audioContext.currentTime);
    masterGain.gain.linearRampToValueAtTime(target, audioContext.currentTime + MUTE_FADE);
  }

  listeners.forEach((listener) => listener(next));
}

/** Subscribe to mute changes. Returns an unsubscribe function. */
export function onMuteChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
