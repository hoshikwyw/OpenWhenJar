import { PARTNER_NAME } from "@/data/messages";
import { usePeriod } from "@/hooks/usePeriod";

/** What to say in each part of the day (see lib/timeOfDay). The title is
 *  followed by her name. */
const GREETINGS = {
  morning: {
    title: "မင်္ဂလာနံနက်ခင်းပါ",
    subtitle: "အချစ်လေးနဲ့ နေ့သစ်ကို စလိုက်ပါ 🌸",
  },
  afternoon: {
    title: "မင်္ဂလာနေ့လယ်ခင်းပါ",
    subtitle: "ခဏနားနေတာလား? မင်းအတွက် တစ်ခုခု ရှိတယ် 💝",
  },
  evening: {
    title: "မင်္ဂလာညနေခင်းပါ",
    subtitle: "ချိုမြိန်တဲ့ တစ်ခုခုနဲ့ အနားယူလိုက်ပါ 🌅",
  },
  night: {
    title: "ညနက်နေပြီနော်",
    subtitle: "အိပ်မပျော်ဘူးလား? ကိုယ် ဒီမှာ ရှိတယ် 🌙",
  },
};

export default function Greeting() {
  const { title, subtitle } = GREETINGS[usePeriod().id];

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
            breaking mid-way. With very large text on a narrow phone, a word
            wider than the screen still breaks rather than being cut off, and
            the heading is capped at 14vw so that is rare. */}
        <span className="inline-block max-w-full">{title}</span> <span className="inline-block max-w-full">{PARTNER_NAME}</span>
      </h1>
      <p className="font-body text-fluid-lead text-ink-soft dark:text-moon-soft animate-fade-up [animation-delay:150ms] text-balance wrap-anywhere">
        {subtitle}
      </p>
    </div>
  );
}
