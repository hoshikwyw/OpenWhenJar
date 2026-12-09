import { useState } from "react";
import { WEBHOOK_URL } from "@/data/messages";
import { useSound } from "@/hooks/useSound";
import { useTimers } from "@/hooks/useTimers";
import BurmeseText from "@/components/ui/BurmeseText";

/** The heart beats at least this long, however fast Discord answers. */
const ANIMATION_MS = 1500;
/** How long "ခိုင် knows you're here!" stays before the button resets. */
const RESET_MS = 6000;
/** Give up on a send that hangs (a weak signal), rather than beat forever. */
const SEND_TIMEOUT_MS = 10000;

const LABELS = {
  idle: "ဒီကို ရောက်ခဲ့တယ်",
  sending: "ခိုင့်ဆီ ပို့နေတယ်…",
  sent: "ရောက်နေတာ ခိုင် သိသွားပြီ!",
  failed: "မပို့နိုင်ဘူး · ထပ်စမ်းပါ",
};

/** Said aloud by screen readers, which do not re-read a focused button. */
const ANNOUNCEMENTS = {
  sent: "ပို့ပြီးပြီ။ မမ ဒီမှာ ရောက်နေတာ ခိုင် သိသွားပြီ။",
  failed: "မပို့နိုင်ဘူး။ အင်တာနက်ကို စစ်ပြီး ထပ်စမ်းကြည့်ပါ။",
};

/** Posts to the Discord webhook; true only if Discord accepted it. */
async function notify() {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // To ခိုင်, who wrote the jar: "မမ opened the jar and misses you".
        // <t:…:f> is Discord's timestamp: it shows in the reader's own time
        // zone and language, not in her phone's.
        content: `💕 မမ ပုလင်းလေးကို ဖွင့်လိုက်ပြီ၊ ခိုင့်ကို သတိရနေတယ်! (<t:${Math.floor(Date.now() / 1000)}:f>)`,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * "I was here" button — tells you, through a Discord webhook, that the jar
 * was opened. Only shown when a webhook is set (see App), and only says
 * "They know you're here!" once Discord has accepted the message: before,
 * it said so even when nothing had been sent.
 */
export default function HeartPing() {
  /** "idle" | "sending" | "sent" | "failed" */
  const [status, setStatus] = useState("idle");
  const { setTimer } = useTimers();
  const { play } = useSound();

  const isSending = status === "sending";
  const sent = status === "sent";

  const sendPing = async () => {
    // Ignored mid-send rather than `disabled`: disabling the focused button
    // threw keyboard and screen reader focus back to the page.
    if (isSending) return;
    setStatus("sending");
    play("heart");

    const startedAt = Date.now();
    const delivered = await notify();

    // Finish the heartbeat before showing the outcome.
    setTimer(
      () => {
        setStatus(delivered ? "sent" : "failed");
        // Reset so it can be sent again later. A failure stays until retried.
        if (delivered) setTimer(() => setStatus("idle"), RESET_MS);
      },
      Math.max(0, ANIMATION_MS - (Date.now() - startedAt)),
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={sendPing}
        aria-disabled={isSending}
        title="ဒီမှာ ရောက်နေကြောင်း အသိပေးရန်"
        className={`
          group relative
          flex items-center gap-2 max-w-full
          px-4 cramped:px-[16px] py-2 rounded-full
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
        {/* Never wider than the screen: with very large text the words wrap */}
        <span className="min-w-0 text-sm leading-normal text-balance">
          <BurmeseText text={LABELS[status]} />
        </span>

        {isSending && <span className="absolute inset-0 rounded-full border-2 border-blush animate-ping" aria-hidden="true" />}
      </button>

      <p role="status" className="sr-only">
        {ANNOUNCEMENTS[status] ?? ""}
      </p>
    </>
  );
}
