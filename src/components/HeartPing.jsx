import { useState } from "react";
import { WEBHOOK_URL } from "../data/messages";
import { useSound } from "../hooks/useSound";

export default function HeartPing() {
  const [sent, setSent] = useState(false);
  const [animate, setAnimate] = useState(false);
  const { play } = useSound();

  const sendPing = async () => {
    setAnimate(true);
    play("heart");

    if (WEBHOOK_URL) {
      try {
        await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: `💕 She just opened the jar and is thinking of you! (${new Date().toLocaleString()})`,
          }),
        });
      } catch {
        // Silent fail — the animation is the important part
      }
    }

    setTimeout(() => {
      setSent(true);
      setAnimate(false);
    }, 1500);

    // Reset after 5 seconds so she can send again
    setTimeout(() => setSent(false), 6000);
  };

  return (
    <button
      onClick={sendPing}
      disabled={animate}
      className={`
        group relative
        flex items-center gap-2
        px-4 py-2 rounded-full
        font-body text-sm
        transition-all duration-300
        ${
          sent
            ? "bg-blush/20 text-dusty-rose"
            : "bg-white/60 text-taupe hover:bg-blush/10 hover:text-plum"
        }
        backdrop-blur-sm border border-blush/20
        active:scale-95
      `}
      title="Let them know you're here"
    >
      <span
        className={`text-lg ${animate ? "animate-[heart-beat_0.6s_ease-in-out_infinite]" : ""}`}
        style={{ display: "inline-block" }}
      >
        {sent ? "💗" : "🤍"}
      </span>
      <span className="text-xs sm:text-sm">
        {sent ? "They know you're here!" : "I was here"}
      </span>

      {/* Ripple effect */}
      {animate && (
        <span className="absolute inset-0 rounded-full border-2 border-blush animate-ping" />
      )}
    </button>
  );
}
