import { PARTNER_NAME } from "@/data/messages";
import { usePeriod } from "@/hooks/usePeriod";

/** What to say in each part of the day (see lib/timeOfDay). */
const GREETINGS = {
  morning: {
    title: (name) => `မင်္ဂလာနံနက်ခင်းပါ ${name}`,
    subtitle: "အချစ်လေးနဲ့ နေ့သစ်ကို စလိုက်ပါ 🌸",
  },
  afternoon: {
    title: (name) => `မင်္ဂလာနေ့လယ်ခင်းပါ ${name}`,
    subtitle: "ခဏနားနေတာလား? မင်းအတွက် တစ်ခုခု ရှိတယ် 💝",
  },
  evening: {
    title: (name) => `မင်္ဂလာညနေခင်းပါ ${name}`,
    subtitle: "ချိုမြိန်တဲ့ တစ်ခုခုနဲ့ အနားယူလိုက်ပါ 🌅",
  },
  night: {
    title: (name) => `ညနက်နေပြီနော် ${name}`,
    subtitle: "အိပ်မပျော်ဘူးလား? ကိုယ် ဒီမှာ ရှိတယ် 🌙",
  },
};

export default function Greeting() {
  const { title, subtitle } = GREETINGS[usePeriod().id];

  return (
    <div className="text-center py-2 sm:py-4 compact:py-1 px-4 animate-fade-in">
      <h1
        className="reduce-motion-safe-text font-logo text-fluid-hero mb-2 compact:mb-1 leading-tight bg-clip-text text-transparent text-balance"
        style={{
          backgroundImage: "var(--title-gradient)", // light and dark versions in base.css
          backgroundSize: "200% auto",
          animation: "shimmer 4s linear infinite",
        }}
      >
        {title(PARTNER_NAME)}
      </h1>
      <p className="font-body text-fluid-lead text-ink-soft dark:text-moon-soft animate-fade-up [animation-delay:150ms] text-balance">
        {subtitle}
      </p>
    </div>
  );
}
