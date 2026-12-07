/**
 * Parts of the day. Each covers hours >= `from` until the next one starts;
 * the last wraps around through the small hours.
 *
 * The greeting picks its words from these, and the page picks its light
 * (see `data-time` in styles/base.css), so the two always agree.
 */
export const PERIODS = [
  { id: "morning", from: 5, themeColor: "#FFF5E4", themeColorDark: "#221B1F" },
  { id: "afternoon", from: 12, themeColor: "#FFF3E0", themeColorDark: "#221D19" },
  { id: "evening", from: 17, themeColor: "#FDEFE6", themeColorDark: "#231B1F" },
  { id: "night", from: 21, themeColor: "#F7EEF3", themeColorDark: "#1B1924" },
];

/** The period an hour (0–23) falls in. */
export function getPeriod(hour = new Date().getHours()) {
  // Before 5am belongs to the night that started the evening before.
  return PERIODS.findLast((period) => hour >= period.from) ?? PERIODS[PERIODS.length - 1];
}

const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");

let current = getPeriod();
const listeners = new Set();

/** The part of the day the page is showing now. */
export const currentPeriod = () => current;

/** Calls `listener` when the part of the day changes; returns an unsubscribe. */
export function onPeriodChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * The page's light for the current period: the `data-time` attribute the
 * background reads, and the browser's theme colour to match (dark if the
 * device is in dark mode).
 */
function paint() {
  document.documentElement.dataset.time = current.id;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", darkScheme.matches ? current.themeColorDark : current.themeColor);
}

/**
 * Looks at the clock again. Only when the page comes back into view: an
 * app on the home screen can sit in the background for hours, and should
 * not wake up at midnight saying "Good morning". While it is being looked
 * at, nothing shifts under the reader.
 */
function recheck() {
  if (document.hidden) return;
  const next = getPeriod();
  if (next.id === current.id) return;
  current = next;
  paint();
  listeners.forEach((listener) => listener());
}

/**
 * Sets the page's light and keeps it in step with the clock and the
 * device's dark mode. Call before the first render so the page never paints
 * in the wrong light.
 */
export function applyTimeOfDay() {
  paint();
  darkScheme.addEventListener("change", paint);
  document.addEventListener("visibilitychange", recheck);
  // Back to the page from another site, restored as it was left.
  window.addEventListener("pageshow", recheck);
}
