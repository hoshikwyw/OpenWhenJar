import { useEffect, useState } from "react";
import { COUNTDOWN_DATE, COUNTDOWN_LABEL } from "@/data/messages";

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

/** Each tile's label. (Burmese has no plural, so one word each.) */
const UNITS = {
  days: "ရက်",
  hours: "နာရီ",
  minutes: "မိနစ်",
  seconds: "စက္ကန့်",
};

/**
 * COUNTDOWN_DATE as local midnight, or `null` if it is empty (no countdown)
 * or not a real YYYY-MM-DD date. Strict on purpose: "2027-2-14" used to show
 * "NaN" in every tile, and "2027-02-31" quietly counted to 3 March.
 */
function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

const TARGET = parseDate(COUNTDOWN_DATE);

if (COUNTDOWN_DATE && !TARGET && import.meta.env.DEV) {
  console.warn(`COUNTDOWN_DATE "${COUNTDOWN_DATE}" is not a date like "2027-02-14", so the countdown is hidden. Check src/data/messages.js.`);
}

/**
 * Where the countdown stands: the time left, `{ isToday: true }` all through
 * the day itself, or `null` once it has passed (or there is no date).
 */
function getCountdown(now = Date.now()) {
  if (!TARGET) return null;

  const diff = TARGET - now;
  if (diff > 0) {
    return {
      isToday: false,
      parts: {
        days: Math.floor(diff / MS_PER_DAY),
        hours: Math.floor((diff / MS_PER_HOUR) % 24),
        minutes: Math.floor((diff / MS_PER_MINUTE) % 60),
        seconds: Math.floor((diff / MS_PER_SECOND) % 60),
      },
    };
  }

  const dayAfter = new Date(TARGET);
  dayAfter.setDate(dayAfter.getDate() + 1);
  return now < dayAfter ? { isToday: true } : null;
}

const PANEL = "rounded-2xl border border-white/70 bg-white/75 dark:border-white/12 dark:bg-white/8 shadow-soft";

/** Live countdown to the next anniversary or meetup, and a greeting on the day. */
export default function Countdown() {
  const [countdown, setCountdown] = useState(getCountdown);

  useEffect(() => {
    if (!getCountdown()) return;

    const timer = setInterval(() => {
      const next = getCountdown();
      setCountdown(next);
      // Stop ticking once the day has passed.
      if (!next) clearInterval(timer);
    }, MS_PER_SECOND);

    return () => clearInterval(timer);
  }, []);

  if (!countdown) return null;

  if (countdown.isToday) {
    return (
      <div className="text-center py-2 sm:py-3 compact:py-1 px-4 cramped:px-0">
        {/* Opaque enough to read without a backdrop-filter — one less surface
            to re-blur every frame as particles drift past behind it */}
        <p className={`${PANEL} inline-block max-w-full px-5 cramped:px-[16px] py-2 font-heading text-balance text-xl sm:text-2xl leading-normal text-plum dark:text-moon`}>
          ဒီနေ့ပဲ ရောက်ပြီ <span aria-hidden="true">✨</span>
        </p>
      </div>
    );
  }

  return (
    /* The bottom padding is 4px less than the top: it pays for the caption's
       8px gap, so short laptop screens still fit without scrolling. (The top
       padding stays: App.jsx lines the heart button up with the panel.) */
    <div className="text-center pt-2 pb-1 sm:pt-3 sm:pb-2 compact:pt-1 compact:pb-0 px-4 cramped:px-0">
      {/* With very large text on a narrow phone (cramped) the four tiles
          sit two by two; in one row they ran off both sides of the screen */}
      <div className={`${PANEL} inline-flex cramped:grid cramped:grid-cols-2 cramped:gap-y-2 items-center gap-1 px-2 py-1.5 max-w-full`}>
        {Object.entries(countdown.parts).map(([unit, value], i) => (
          <div key={unit} className="flex items-center gap-1">
            {/* Separator between tiles, not before the first */}
            {i > 0 && <span aria-hidden="true" className="w-px h-6 bg-blush/25 cramped:hidden" />}
            {/* Room between digit and label for the vowel marks Burmese puts
                above its letters (they touched the digits); taken from the
                tile padding, so the panel stays the height App.jsx aligns
                the heart button with */}
            <div className="flex flex-col items-center gap-0.5 rounded-xl px-2 min-w-11">
              <span className="font-heading text-xl sm:text-2xl leading-none text-plum dark:text-moon tabular-nums">
                {String(value).padStart(2, "0")}
              </span>
              {/* Not letter-spaced: that pulls Burmese syllables apart. In rem
                  (12px at the usual size: smaller, Burmese marks blur) so it grows
                  with her text setting */}
              <span className="font-body text-xs leading-snug text-ink-soft dark:text-moon-soft">
                {UNITS[unit]}
              </span>
            </div>
          </div>
        ))}
      </div>
      {/* 8px below the panel: at 4px the marks Burmese puts above its letters
          all but touched the panel's edge and shadow */}
      <p className="font-body text-[0.8125rem] text-ink-soft dark:text-moon-soft mt-2 text-balance">{COUNTDOWN_LABEL}</p>
    </div>
  );
}
