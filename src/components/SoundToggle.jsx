import { useSound } from "../hooks/useSound";

/**
 * Global mute switch. Silences UI effects and ambient beds together by
 * ramping the shared master gain, and remembers the choice across visits.
 */
export default function SoundToggle() {
  const { muted, toggleMuted } = useSound();

  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-pressed={muted}
      aria-label={muted ? "Unmute sounds" : "Mute sounds"}
      title={muted ? "Unmute sounds" : "Mute sounds"}
      className={`
        w-10 h-10 sm:w-11 sm:h-11 rounded-full
        ${muted ? "bg-white/80 text-taupe" : "bg-white/80 text-plum"}
        backdrop-blur-sm shadow-md
        flex items-center justify-center
        border border-blush/20
        transition-all duration-200
        hover:scale-110 active:scale-95
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream
      `}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
        {muted ? (
          <>
            <line x1="17" y1="9" x2="22" y2="15" />
            <line x1="22" y1="9" x2="17" y2="15" />
          </>
        ) : (
          <>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M18.36 5.64a9 9 0 0 1 0 12.72" />
          </>
        )}
      </svg>
    </button>
  );
}
