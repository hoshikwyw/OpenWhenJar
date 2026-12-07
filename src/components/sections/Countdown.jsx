import { useEffect, useState } from "react";
import { COUNTDOWN_DATE, COUNTDOWN_LABEL } from "@/data/messages";

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

/** Returns the remaining time, or `null` once the date has passed. */
function calculateTimeLeft() {
  const diff = new Date(`${COUNTDOWN_DATE}T00:00:00`) - new Date();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / MS_PER_DAY),
    hours: Math.floor((diff / MS_PER_HOUR) % 24),
    minutes: Math.floor((diff / MS_PER_MINUTE) % 60),
    seconds: Math.floor((diff / MS_PER_SECOND) % 60),
  };
}

/** Live countdown to the next anniversary or meetup. */
export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = calculateTimeLeft();
      setTimeLeft(next);
      // Stop ticking once the date has passed.
      if (!next) clearInterval(timer);
    }, MS_PER_SECOND);

    return () => clearInterval(timer);
  }, []);

  if (!timeLeft) return null;

  return (
    <div className="text-center py-2 sm:py-3 compact:py-1 px-4">
      {/* Opaque enough to read without a backdrop-filter — one less surface to
          re-blur every frame as particles drift past behind it */}
      <div className="inline-flex items-center gap-1 rounded-2xl border border-white/70 bg-white/75 dark:border-white/12 dark:bg-white/8 px-2 py-1.5 shadow-soft">
        {Object.entries(timeLeft).map(([unit, value], i) => (
          <div key={unit} className="flex items-center gap-1">
            {/* Separator between tiles, not before the first */}
            {i > 0 && <span aria-hidden="true" className="w-px h-6 bg-blush/25" />}
            <div className="flex flex-col items-center rounded-xl px-2 py-0.5 min-w-11">
              <span className="font-heading text-xl sm:text-2xl leading-none text-plum dark:text-moon tabular-nums">
                {String(value).padStart(2, "0")}
              </span>
              <span className="font-body text-[9px] uppercase tracking-[0.14em] text-ink-soft dark:text-moon-soft">
                {unit}
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="font-body text-xs text-ink-soft dark:text-moon-soft mt-2">{COUNTDOWN_LABEL}</p>
    </div>
  );
}
