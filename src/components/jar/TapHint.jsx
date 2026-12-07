/** Floating "Tap the jar" prompt shown until the jar is opened. */
export default function TapHint() {
  return (
    <p className="animate-[fade-in_2s_ease-out] text-center">
      <span
        className="
          inline-flex items-center gap-2 rounded-full
          border border-white/70 bg-white/70 px-4 py-1.5
          font-body text-sm text-ink-soft shadow-soft
          animate-[float_3s_ease-in-out_infinite]
        "
      >
        <span aria-hidden="true">👆</span>
        Tap the jar to open it
      </span>
    </p>
  );
}
