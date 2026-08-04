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

let audioContext = null;
let masterGain = null;
let muted = readStoredMute();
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
    // Browsers suspend the context when a tab is backgrounded.
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    return audioContext;
  }

  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;

  audioContext = new Ctor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = muted ? 0 : MASTER_VOLUME;
  masterGain.connect(audioContext.destination);
  return audioContext;
}

/** The node every sound source should connect to. */
export function getMasterGain() {
  const ctx = getAudioContext();
  return ctx ? masterGain : null;
}

/**
 * Autoplay policies keep the context suspended until a real user gesture.
 * Call this from the first pointer/key event so the very first click is
 * audible rather than silently swallowed.
 */
export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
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
