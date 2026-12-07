import { PARTNER_NAME } from "@/data/messages";

/**
 * Time-of-day greetings. Each entry covers hours >= `from` until the next
 * entry starts; the final one wraps around through the small hours.
 */
const GREETINGS = [
  {
    from: 5,
    title: (name) => `Good morning, ${name}`,
    subtitle: "Start your day with a little love 🌸",
  },
  {
    from: 12,
    title: (name) => `Good afternoon, ${name}`,
    subtitle: "Taking a break? I've got something for you 💝",
  },
  {
    from: 17,
    title: (name) => `Good evening, ${name}`,
    subtitle: "Wind down with something sweet 🌅",
  },
  {
    from: 21,
    title: (name) => `Late night thoughts, ${name}?`,
    subtitle: "Can't sleep? I'm here for you 🌙",
  },
];

function getGreeting(hour) {
  // Before 5am belongs to the late-night entry that started the evening before.
  const match = [...GREETINGS].reverse().find((entry) => hour >= entry.from);
  return match ?? GREETINGS[GREETINGS.length - 1];
}

export default function Greeting() {
  const { title, subtitle } = getGreeting(new Date().getHours());

  return (
    <div className="text-center py-2 sm:py-4 compact:py-1 px-4 animate-[fade-in_1s_ease-out]">
      <h1
        className="reduce-motion-safe-text font-logo text-fluid-hero mb-2 compact:mb-1 leading-tight bg-clip-text text-transparent text-balance"
        style={{
          backgroundImage: "linear-gradient(90deg, #6B4C5A, #D4818A, #D4A574, #6B4C5A)",
          backgroundSize: "200% auto",
          animation: "shimmer 4s linear infinite",
        }}
      >
        {title(PARTNER_NAME)}
      </h1>
      <p className="font-body text-fluid-lead text-ink-soft animate-[fade-in_1.5s_ease-out] text-balance">
        {subtitle}
      </p>
    </div>
  );
}
