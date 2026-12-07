/**
 * "Tap the jar" caption shown until the jar is opened. A light caption rather
 * than a button-like pill: it points at the jar, and should not look like
 * something to tap itself.
 */
export default function TapHint() {
  return (
    <p className="animate-fade-up [animation-delay:400ms] text-center">
      <span className="inline-flex items-center gap-2 font-body text-fluid-lead text-ink-soft dark:text-moon-soft animate-bob">
        <span aria-hidden="true" className="text-blush">✦</span>
        ပုလင်းလေးကို နှိပ်ပြီး ဖွင့်ကြည့်ပါ
        <span aria-hidden="true" className="text-blush">✦</span>
      </span>
    </p>
  );
}
