import { PARTNER_NAME, SPECIAL_DAYS } from "@/data/messages";
import { usePeriod } from "@/hooks/usePeriod";
import BurmeseText from "@/components/ui/BurmeseText";
import PhraseText from "@/components/ui/PhraseText";

/** What to say in each part of the day (see lib/timeOfDay). The title is
 *  followed by her name; under it, one of the lines below, a different one
 *  each time she opens the jar. */
const GREETINGS = {
  morning: {
    title: "မင်္ဂလာနံနက်ခင်းပါ",
    subtitles: [
      "အချစ်လေးနဲ့ နေ့သစ်ကို စလိုက်ပါ 🌸",
      "နိုးလာပြီလား? ခိုင် မမကို သတိရနေတယ် ☀️",
      "ဒီနေ့လည်း မမ ပြုံးနေပါစေ 🌷",
      "မနက်တိုင်း မမကို အရင်ဆုံး သတိရတယ် 💕",
    ],
  },
  afternoon: {
    title: "မင်္ဂလာနေ့လယ်ခင်းပါ",
    subtitles: [
      "ခဏနားနေတာလား? မမအတွက် တစ်ခုခု ရှိတယ် 💝",
      "နေ့လယ်စာ စားပြီးပြီလား မမ? 🍱",
      "ခဏ နားလိုက်ဦး၊ မမ ကြိုးစားနေတာ သိတယ် 💛",
      "နေ့တစ်ဝက် ရောက်ပြီ၊ မမ တော်လိုက်တာ ✨",
    ],
  },
  evening: {
    title: "မင်္ဂလာညနေခင်းပါ",
    subtitles: [
      "ချိုမြိန်တဲ့ တစ်ခုခုနဲ့ အနားယူလိုက်ပါ 🌅",
      "ပင်ပန်းခဲ့လား? ခိုင့်ဆီမှာ ခဏ နားပါ 🫶",
      "နေဝင်ချိန်တိုင်း မမကို လွမ်းတယ် 🧡",
      "ဒီည မမ စိတ်အေးအေး နေပါစေ 🌸",
    ],
  },
  night: {
    title: "ညနက်နေပြီနော်",
    subtitles: [
      "အိပ်မပျော်ဘူးလား? ခိုင် ဒီမှာ ရှိတယ် 🌙",
      "ကြယ်တွေထက် မမက ပိုလင်းတယ် ✨",
      "အိပ်မက်လှလှ မက်ပါစေ မမ 💜",
      "အိပ်ခါနီး မမကို ချစ်တယ်လို့ ပြောချင်တယ် 🌙",
    ],
  },
};

/** The line shown last time, per part of the day, so the next visit differs. */
const LAST_LINE_KEY = "openjar-greeting";

/** Chosen once per part of the day per visit: steady while she is here. */
const chosenLines = {};

/**
 * This visit's line for a part of the day: picked at random, never the one
 * she saw last time. Kept on her device only; if storage is unavailable
 * (private browsing), any line will do.
 */
function subtitleFor(periodId) {
  const lines = GREETINGS[periodId].subtitles;
  if (!(periodId in chosenLines)) {
    let last = {};
    try {
      last = JSON.parse(window.localStorage.getItem(LAST_LINE_KEY)) ?? {};
    } catch {
      // Unreadable or blocked: no memory of last time.
    }
    const choices = lines.map((_, i) => i).filter((i) => lines.length < 2 || i !== last[periodId]);
    chosenLines[periodId] = choices[Math.floor(Math.random() * choices.length)];
    try {
      window.localStorage.setItem(LAST_LINE_KEY, JSON.stringify({ ...last, [periodId]: chosenLines[periodId] }));
    } catch {
      // Blocked: next time may repeat, which is fine.
    }
  }
  return lines[chosenLines[periodId]];
}

/**
 * Today's entry in SPECIAL_DAYS (messages.js), if any. An entry whose date
 * is not a real "MM-DD" is skipped, with a warning while developing.
 */
const VALID_DAYS = (Array.isArray(SPECIAL_DAYS) ? SPECIAL_DAYS : []).filter((day) => {
  const match = /^(\d{2})-(\d{2})$/.exec(day?.date ?? "");
  // Checked against a leap year, so "02-29" counts
  const real = match && new Date(2024, match[1] - 1, match[2]).getDate() === Number(match[2]);
  const ok = Boolean(real && typeof day.title === "string" && day.title.trim());
  if (!ok && import.meta.env.DEV) {
    console.warn(`SPECIAL_DAYS: ${JSON.stringify(day)} needs a date like "02-14" and a title, so it is skipped. Check src/data/messages.js.`);
  }
  return ok;
});

function specialDay(now = new Date()) {
  const today = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return VALID_DAYS.find((day) => day.date === today);
}

export default function Greeting() {
  const periodId = usePeriod().id;
  // Looked up as the greeting renders, which it does again when the page is
  // reopened in a new part of the day
  const special = specialDay();
  const title = special?.title ?? GREETINGS[periodId].title;
  const subtitle = special?.subtitle || subtitleFor(periodId);

  return (
    <div className="text-center py-2 sm:py-4 compact:py-1 px-4 animate-fade-in">
      {/* Tighter on short screens so a laptop fits without scrolling (one
          line there), but not with very large text, where the title wraps */}
      <h1
        className="reduce-motion-safe-text font-logo text-fluid-hero cramped:text-[min(var(--text-fluid-hero),14vw)] -mt-1 mb-3 compact:mb-2 leading-[1.55] compact:leading-[1.45] cramped:leading-[1.55] bg-clip-text text-transparent text-balance wrap-anywhere"
        style={{
          backgroundImage: "var(--title-gradient)", // light and dark versions in base.css
          backgroundSize: "200% auto",
          animation: "shimmer 4s linear infinite",
        }}
      >
        {/* Lines tall enough for the marks Burmese stacks above and below
            its letters (tighter, they ran into the line underneath). Burmese
            sits low in the line, so the heading is nudged up and the space
            given back below it. Each phrase is kept whole: on a narrow
            phone the name moves to a line of its own instead of the greeting
            breaking mid-way, and a title of two words (ချစ်သူများနေ့
            မင်္ဂလာပါ) breaks between them. With very large text on a narrow phone, a word
            wider than the screen still breaks rather than being cut off, and
            the heading is capped at 14vw so that is rare. */}
        <span className="inline-block max-w-full">
          <PhraseText text={title} />
        </span> <span className="inline-block max-w-full">{PARTNER_NAME}</span>
      </h1>
      <p className="font-body text-fluid-lead text-ink-soft dark:text-moon-soft animate-fade-up [animation-delay:150ms] text-balance wrap-anywhere">
        {/* Never split mid-syllable: ခိုင့် could break as ခို / င့် */}
        <BurmeseText text={subtitle} />
      </p>
    </div>
  );
}
