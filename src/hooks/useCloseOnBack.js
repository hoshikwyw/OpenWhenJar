import { useCallback, useEffect } from "react";

/** Marks the history entry a modal adds, so it is only ever undone by us. */
const KEY = "openjarModal";

// A reload with a modal open keeps that entry's mark, though the page now
// starts with nothing open. Cleared here, or closing the next modal would
// step back past it and leave the site.
if (window.history.state?.[KEY]) {
  window.history.replaceState({ ...window.history.state, [KEY]: undefined }, "");
}

/**
 * Lets the phone's Back button (or a back swipe) close a modal instead of
 * leaving the site: opening it adds one history entry, and Back removes it
 * and calls `close`.
 *
 * @param {() => void} close Closes the modal. Must be referentially stable
 *   (useCallback) and safe to call twice.
 * @returns {() => void} `dismiss`, for every other way of closing (the close
 *   button, the backdrop, Escape): it takes the entry back out of history,
 *   so leaving a modal never leaves an extra Back step behind, then closes.
 */
export function useCloseOnBack(close) {
  useEffect(() => {
    // Not twice for one modal (React runs effects twice in development).
    if (!window.history.state?.[KEY]) {
      window.history.pushState({ ...window.history.state, [KEY]: true }, "");
    }

    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [close]);

  return useCallback(() => {
    // Its popstate calls `close` again; that second call must be a no-op.
    if (window.history.state?.[KEY]) window.history.back();
    close();
  }, [close]);
}
