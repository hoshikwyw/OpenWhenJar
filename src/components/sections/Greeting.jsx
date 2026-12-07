import { PARTNER_NAME } from "@/data/messages";
import { usePeriod } from "@/hooks/usePeriod";

/** What to say in each part of the day (see lib/timeOfDay). */
const GREETINGS = {
  morning: {
    title: (name) => `Good morning, ${name}`,
    subtitle: "Start your day with a little love 🌸",
  },
  afternoon: {
    title: (name) => `Good afternoon, ${name}`,
    subtitle: "Taking a break? I've got something for you 💝",
  },
  evening: {
    title: (name) => `Good evening, ${name}`,
    subtitle: "Wind down with something sweet 🌅",
  },
  night: {
    title: (name) => `Late night thoughts, ${name}?`,
    subtitle: "Can't sleep? I'm here for you 🌙",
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
