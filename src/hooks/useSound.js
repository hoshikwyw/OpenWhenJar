import { useCallback, useEffect, useSyncExternalStore } from "react";
import { isMuted, onMuteChange, resumeAudio, setMuted, unlockAudio } from "@/audio/engine";
import { playSfx } from "@/audio/sfx";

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
 * Keeps the AudioContext awake. Mount once, near the root of the app.
 *
 * Browsers block audio until the page has been interacted with, so it is
 * unlocked on user gestures — every one, not just the first: locking the
 * phone or switching apps pauses it again. Coming back to the page also
 * resumes it, so an ambient bed carries on by itself where the browser
 * allows that.
 */
export function useAudioUnlock() {
  useEffect(() => {
    const events = ["pointerdown", "keydown", "touchstart"];
    const handleVisibility = () => {
      if (document.visibilityState === "visible") resumeAudio();
    };

    events.forEach((event) => window.addEventListener(event, unlockAudio, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      events.forEach((event) => window.removeEventListener(event, unlockAudio));
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);
}
