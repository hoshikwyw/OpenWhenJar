import { useCallback, useEffect, useSyncExternalStore } from "react";
import { isMuted, onMuteChange, setMuted, unlockAudio } from "../audio/engine";
import { playSfx } from "../audio/sfx";

/** Server snapshot — there is no audio during SSR, so treat it as muted. */
const getServerSnapshot = () => true;

/**
 * Access to UI sound effects and the global mute switch.
 *
 * `play` is a stable module-level function, so it is safe to use directly in
 * event handlers and dependency arrays.
 *
 * @returns {{ play: (name: string) => void, muted: boolean, toggleMuted: () => void }}
 */
export function useSound() {
  const muted = useSyncExternalStore(onMuteChange, isMuted, getServerSnapshot);

  const toggleMuted = useCallback(() => {
    const next = !isMuted();
    setMuted(next);
    // Play the confirmation *after* unmuting so it is actually audible.
    if (!next) playSfx("toggleOn");
  }, []);

  return { play: playSfx, muted, toggleMuted };
}

/**
 * Resumes the AudioContext on the first user gesture.
 *
 * Browsers block audio until the page has been interacted with; without this
 * the very first click would animate but stay silent. Mount once, near the
 * root of the app.
 */
export function useAudioUnlock() {
  useEffect(() => {
    const events = ["pointerdown", "keydown", "touchstart"];
    const unlock = () => {
      unlockAudio();
      events.forEach((event) => window.removeEventListener(event, unlock));
    };

    events.forEach((event) => window.addEventListener(event, unlock, { passive: true }));
    return () => events.forEach((event) => window.removeEventListener(event, unlock));
  }, []);
}
