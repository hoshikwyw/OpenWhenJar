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

/**
 * Sets the page's light for the current time: the `data-time` attribute the
 * background reads, and the browser's theme colour to match (dark if the
 * device is in dark mode, following it if that changes). Call before the
 * first render so the page never paints in the wrong light.
 */
export function applyTimeOfDay(period = getPeriod()) {
  document.documentElement.dataset.time = period.id;
  const setThemeColor = () =>
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", darkScheme.matches ? period.themeColorDark : period.themeColor);
  setThemeColor();
  darkScheme.addEventListener("change", setThemeColor);
}
