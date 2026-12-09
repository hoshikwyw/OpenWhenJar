import { SPECIAL_DAYS, TOGETHER_SINCE } from "@/data/messages";

/**
 * What today is, if it is anything special: a day from SPECIAL_DAYS, the
 * anniversary of TOGETHER_SINCE, or a 100th day together (both in
 * messages.js). The greeting says so instead of its usual words.
 */

const BURMESE_DIGITS = "၀၁၂၃၄၅၆၇၈၉";
/** 500 → ၅၀၀: numbers inside Burmese words are written in Burmese digits. */
const burmeseNumber = (n) => String(n).replace(/\d/g, (d) => BURMESE_DIGITS[d]);

const warn = (message) => {
  if (import.meta.env.DEV) console.warn(`${message} Check src/data/messages.js.`);
};

/** Whether month `m` (1–12) has a day `d`, counting 29 February. */
const isRealDay = (m, d) => m >= 1 && m <= 12 && new Date(2024, m - 1, d).getDate() === d;

const VALID_DAYS = (Array.isArray(SPECIAL_DAYS) ? SPECIAL_DAYS : []).filter((day) => {
  const match = /^(\d{2})-(\d{2})$/.exec(day?.date ?? "");
  const ok = Boolean(match && isRealDay(Number(match[1]), Number(match[2])) && typeof day.title === "string" && day.title.trim());
  if (!ok) warn(`SPECIAL_DAYS: ${JSON.stringify(day)} needs a date like "02-14" and a title, so it is skipped.`);
  return ok;
});

/** TOGETHER_SINCE as [year, month, day], or null if empty or not a real date. */
const SINCE = (() => {
  if (!TOGETHER_SINCE) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(TOGETHER_SINCE);
  const parts = match?.slice(1).map(Number);
  if (!parts || !isRealDay(parts[1], parts[2])) {
    warn(`TOGETHER_SINCE "${TOGETHER_SINCE}" is not a date like "2024-03-21", so there are no milestones.`);
    return null;
  }
  return parts;
})();

/** Whole days from one calendar date to another (UTC, so no clock change shifts it). */
const daysBetween = ([y1, m1, d1], [y2, m2, d2]) => Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);

/** Every 100th day: 100, 200, … 1000, 1100 … */
const MILESTONE_EVERY = 100;

/**
 * Today's occasion as `{ title, subtitle? }`, or null on an ordinary day.
 * A day she set herself comes first, then the anniversary, then a 100th day.
 */
export function todaysOccasion(now = new Date()) {
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  const monthDay = `${String(today[1]).padStart(2, "0")}-${String(today[2]).padStart(2, "0")}`;

  const special = VALID_DAYS.find((day) => day.date === monthDay);
  if (special) return special;
  if (!SINCE) return null;

  // Together since 29 February: in years without one, the 28th
  const [, sinceMonth, sinceDay] = SINCE;
  const isLeapYear = new Date(today[0], 1, 29).getMonth() === 1;
  const anniversaryDay = sinceMonth === 2 && sinceDay === 29 && !isLeapYear ? 28 : sinceDay;
  const years = today[0] - SINCE[0];
  if (years >= 1 && today[1] === sinceMonth && today[2] === anniversaryDay) {
    return {
      title: `${burmeseNumber(years)} နှစ်ပြည့် မင်္ဂလာပါ`,
      subtitle: "ခိုင့်ဘဝထဲ ရောက်လာပေးလို့ ကျေးဇူးပါ မမ 💞",
    };
  }

  const days = daysBetween(SINCE, today);
  if (days > 0 && days % MILESTONE_EVERY === 0) {
    return {
      title: `ရက် ${burmeseNumber(days)} ပြည့်ပြီ`,
      subtitle: "မမနဲ့ အတူရှိရတဲ့ ရက်တိုင်း ပျော်တယ် 💞",
    };
  }
  return null;
}
