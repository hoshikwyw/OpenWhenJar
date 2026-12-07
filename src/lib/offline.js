/**
 * The Latin and Myanmar files of every web font. A font downloads only when
 * something first uses it, so after one visit that never opened a letter,
 * the letter's handwriting would be missing offline. (Other alphabets fall
 * back to the system's fonts, as they do online.)
 */
function latinFontFiles() {
  return [...document.styleSheets]
    .flatMap((sheet) => {
      try {
        return [...sheet.cssRules];
      } catch {
        return []; // another site's stylesheet
      }
    })
    .filter((rule) => rule instanceof CSSFontFaceRule)
    .map((rule) => /url\("?([^")]+)"?\)/.exec(rule.style.getPropertyValue("src"))?.[1])
    .filter((url) => url && /-(latin|myanmar)-\d/.test(url));
}

/**
 * Turns on offline support (public/sw.js) so the home-screen app opens with
 * no signal. Production only: in development the worker would serve stale
 * copies of files the dev server is changing.
 */
export function registerOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker
      // Relative: next to the page, wherever the site is served from.
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        // Files this visit loaded before the worker was running (all of
        // them, the first time), so one visit is enough to work offline.
        const loaded = performance.getEntriesByType("resource").map((entry) => entry.name);
        registration.active?.postMessage({ type: "cache-urls", urls: [...loaded, ...latinFontFiles()] });
      })
      .catch(() => {
        // No offline copy (private browsing, say): the app still works online.
      });
  });
}
