import { PARTNER_NAME } from "../data/messages";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return `Good morning, ${PARTNER_NAME}`;
  if (hour >= 12 && hour < 17) return `Good afternoon, ${PARTNER_NAME}`;
  if (hour >= 17 && hour < 21) return `Good evening, ${PARTNER_NAME}`;
  return `Late night thoughts, ${PARTNER_NAME}?`;
}

function getSubGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Start your day with a little love 🌸";
  if (hour >= 12 && hour < 17) return "Taking a break? I've got something for you 💝";
  if (hour >= 17 && hour < 21) return "Wind down with something sweet 🌅";
  return "Can't sleep? I'm here for you 🌙";
}

export default function Greeting() {
  return (
    <div className="text-center py-4 px-4 animate-[fade-in_1s_ease-out]">
      <h1
        className="font-logo text-3xl sm:text-4xl md:text-5xl mb-2 leading-tight bg-clip-text text-transparent"
        style={{
          backgroundImage: "linear-gradient(90deg, #6B4C5A, #D4818A, #D4A574, #6B4C5A)",
          backgroundSize: "200% auto",
          animation: "shimmer 4s linear infinite",
        }}
      >
        {getGreeting()}
      </h1>
      <p className="font-body text-base sm:text-lg text-taupe animate-[fade-in_1.5s_ease-out]">
        {getSubGreeting()}
      </p>
    </div>
  );
}
