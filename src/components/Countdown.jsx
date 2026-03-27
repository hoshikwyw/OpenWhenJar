import { useState, useEffect } from "react";
import { COUNTDOWN_DATE, COUNTDOWN_LABEL } from "../data/messages";

function calculateTimeLeft() {
  const target = new Date(COUNTDOWN_DATE + "T00:00:00");
  const now = new Date();
  const diff = target - now;

  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!timeLeft) return null;

  return (
    <div className="text-center py-3 px-4">
      <div className="inline-flex items-center gap-2 sm:gap-3 bg-white/50 backdrop-blur-sm rounded-full px-4 sm:px-6 py-2 border border-blush/20">
        {Object.entries(timeLeft).map(([unit, value]) => (
          <div key={unit} className="flex flex-col items-center">
            <span className="font-heading text-xl sm:text-2xl text-plum leading-none">
              {String(value).padStart(2, "0")}
            </span>
            <span className="font-body text-[10px] text-taupe uppercase tracking-wider">
              {unit}
            </span>
          </div>
        ))}
      </div>
      <p className="font-body text-xs text-taupe mt-1.5">
        {COUNTDOWN_LABEL}
      </p>
    </div>
  );
}
