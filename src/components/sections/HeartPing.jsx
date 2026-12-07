import { useState } from "react";
import { WEBHOOK_URL } from "@/data/messages";
import { useSound } from "@/hooks/useSound";
import { useTimers } from "@/hooks/useTimers";

const ANIMATION_MS = 1500;
const RESET_MS = 6000;

/**
 * "I was here" button — optionally pings a Discord webhook, and always plays
 * the animation so it feels the same whether or not a webhook is configured.
 */
export default function HeartPing() {
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { setTimer } = useTimers();
  const { play } = useSound();

  const sendPing = async () => {
    // Ignored mid-animation rather than `disabled`: disabling the focused
    // button threw keyboard and screen reader focus back to the page.
    if (isSending) return;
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

    setTimer(() => {
      setSent(true);
      setIsSending(false);
    }, ANIMATION_MS);
    // Reset so it can be sent again later.
    setTimer(() => setSent(false), RESET_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={sendPing}
        aria-disabled={isSending}
        title="Let them know you're here"
        className={`
          group relative
          flex items-center gap-2
          px-4 py-2 rounded-full
          font-body text-sm
          ${sent
            ? "bg-blush/35 text-plum-deep border-blush/60 dark:bg-blush/20 dark:text-moon dark:border-blush/40"
            : `bg-white/75 text-ink-soft border-white/70 hover:bg-white/95 hover:text-plum
               dark:bg-white/8 dark:text-moon-soft dark:border-white/12 dark:hover:bg-white/14 dark:hover:text-moon
               motion-safe:hover:-translate-y-0.5`}
          border shadow-soft
          transition-[transform,box-shadow,background-color,color] duration-300 ease-smooth
          hover:shadow-lift active:scale-95 active:translate-y-0
          ${isSending ? "cursor-default" : ""}
          focus-ring focus-ring-offset
        `}
      >
        <span
          aria-hidden="true"
          className={`inline-block text-lg ${isSending ? "animate-heart-beat" : ""}`}
        >
          {sent ? "💗" : "🤍"}
        </span>
        <span className="text-xs sm:text-sm">{sent ? "They know you're here!" : "I was here"}</span>

        {isSending && <span className="absolute inset-0 rounded-full border-2 border-blush animate-ping" aria-hidden="true" />}
      </button>

      {/* The label changes on the button, but most screen readers do not
          re-read a button that is already focused. */}
      <p role="status" className="sr-only">
        {sent ? "Sent. They know you're here." : ""}
      </p>
    </>
  );
}
