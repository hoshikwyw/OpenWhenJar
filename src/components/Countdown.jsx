import { useEffect, useState } from "react";
import { COUNTDOWN_DATE, COUNTDOWN_LABEL } from "../data/messages";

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
    <div className="text-center py-2 sm:py-3 px-4">
      <div className="inline-flex items-center gap-2.5 sm:gap-3 bg-white/50 backdrop-blur-sm rounded-full px-4 sm:px-6 py-2 border border-blush/20">
        {Object.entries(timeLeft).map(([unit, value]) => (
          <div key={unit} className="flex flex-col items-center">
            <span className="font-heading text-xl sm:text-2xl text-plum leading-none tabular-nums">
              {String(value).padStart(2, "0")}
            </span>
            <span className="font-body text-[10px] text-taupe uppercase tracking-wider">{unit}</span>
          </div>
        ))}
      </div>
      <p className="font-body text-xs text-taupe mt-1.5">{COUNTDOWN_LABEL}</p>
    </div>
  );
}
