import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange) {
  const mediaQuery = window.matchMedia(QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;

/** Assume reduced motion during SSR — safer default than animating. */
const getServerSnapshot = () => true;

/**
 * Tracks the user's OS-level "reduce motion" setting, live.
 *
 * CSS handles the decorative animations; this hook is for motion that should
 * not merely be shortened but skipped entirely — drifting particles and
 * confetti bursts, which are pure motion with nothing left once stilled.
 *
 * @returns {boolean}
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
