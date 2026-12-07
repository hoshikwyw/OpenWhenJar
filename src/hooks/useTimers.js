import { useCallback, useEffect, useRef } from "react";

/**
 * setTimeout that cleans up after itself: every timer scheduled through
 * `setTimer` is cancelled when the component unmounts, so no callback ever
 * runs against an unmounted component.
 *
 * Both functions are stable, so they are safe in dependency arrays.
 *
 * @returns {{
 *   setTimer: (callback: () => void, delayMs: number) => void,
 *   clearTimers: () => void,
 * }}
 */
export function useTimers() {
  const timersRef = useRef(new Set());

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current.clear();
  }, []);

  const setTimer = useCallback((callback, delayMs) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      callback();
    }, delayMs);
    timersRef.current.add(id);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  return { setTimer, clearTimers };
}
