import { useEffect, useRef, useState } from "react";
import { WEBHOOK_URL } from "../data/messages";
import { useSound } from "../hooks/useSound";

const ANIMATION_MS = 1500;
const RESET_MS = 6000;

/**
 * "I was here" button — optionally pings a Discord webhook, and always plays
 * the animation so it feels the same whether or not a webhook is configured.
 */
export default function HeartPing() {
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const timersRef = useRef([]);
  const { play } = useSound();

  // Clear any pending timers so state is never set after unmount.
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const sendPing = async () => {
    setIsSending(true);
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
        // Silent fail — the gesture matters more than the delivery receipt.
      }
    }

    timersRef.current = [
      setTimeout(() => {
        setSent(true);
        setIsSending(false);
      }, ANIMATION_MS),
      // Reset so it can be sent again later.
      setTimeout(() => setSent(false), RESET_MS),
    ];
  };

  return (
    <button
      type="button"
      onClick={sendPing}
      disabled={isSending}
      title="Let them know you're here"
      className={`
        group relative
        flex items-center gap-2
        px-4 py-2 rounded-full
        font-body text-sm
        ${sent
          ? "bg-blush/30 text-dusty-rose border-blush/40"
          : "bg-white/75 text-taupe border-white/70 hover:bg-white/95 hover:text-plum hover:-translate-y-0.5"}
        border shadow-soft
        transition-[transform,box-shadow,background-color,color] duration-300
        hover:shadow-lift active:scale-95 active:translate-y-0
        disabled:cursor-default
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream
      `}
    >
      <span
        aria-hidden="true"
        className={`inline-block text-lg ${isSending ? "animate-[heart-beat_0.6s_ease-in-out_infinite]" : ""}`}
      >
        {sent ? "💗" : "🤍"}
      </span>
      <span className="text-xs sm:text-sm">{sent ? "They know you're here!" : "I was here"}</span>

      {isSending && <span className="absolute inset-0 rounded-full border-2 border-blush animate-ping" aria-hidden="true" />}
    </button>
  );
}
