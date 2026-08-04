import { useCallback, useEffect, useRef, useState } from "react";
import { useModalA11y } from "../hooks/useModalA11y";
import { useSound } from "../hooks/useSound";
import { randomBetween } from "../lib/random";

const CLOSE_ANIMATION_MS = 300;

/**
 * Bar heights for the voice-note waveform.
 *
 * Fixed at module load: these used to be randomised during render, so the
 * whole waveform reshuffled every time playback was toggled.
 */
const WAVEFORM_BARS = Array.from({ length: 20 }, (_, i) => randomBetween(i + 1, 8, 24));

export default function MessageModal({ category, onClose }) {
  const [messageIndex, setMessageIndex] = useState(() =>
    Math.floor(Math.random() * category.messages.length),
  );
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef(null);
  const dialogRef = useRef(null);
  const closeTimerRef = useRef(null);
  const { play } = useSound();

  const message = category.messages[messageIndex];
  const titleId = `mood-${category.id}-title`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleClose = useCallback(() => {
    // Guard against double-dismissal (Escape while the backdrop click lands).
    if (closeTimerRef.current) return;

    play("close");
    setIsVisible(false);
    closeTimerRef.current = setTimeout(onClose, CLOSE_ANIMATION_MS);
  }, [onClose, play]);

  useModalA11y(dialogRef, handleClose);

  const handleShuffle = () => {
    if (category.messages.length < 2) return;

    play("shuffle");
    setMessageIndex((current) => {
      let next = current;
      while (next === current) {
        next = Math.floor(Math.random() * category.messages.length);
      }
      return next;
    });
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    play("tap");
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      // play() rejects if the browser blocks it — keep the icon truthful.
      audio.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false),
      );
    }
  };

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center p-4
        pt-[max(1rem,env(safe-area-inset-top))]
        pb-[max(1rem,env(safe-area-inset-bottom))]
      "
      onClick={handleClose}
    >
      {/*
        Backdrop is its own layer so only its opacity animates. Transitioning
        the blur radius itself re-blurs the whole screen every frame and makes
        the page behind appear to warp.
      */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-plum/40 backdrop-blur-sm transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        /*
          Entrance is the transition alone. It previously also ran a `slide-up`
          keyframe, and an animation and a transition both driving `transform`
          fight each other — the animation wins while it runs, then hands back
          mid-flight.
        */
        className={`
          relative flex flex-col w-full max-w-sm sm:max-w-md
          max-h-[90dvh]
          bg-warm-white rounded-3xl
          shadow-2xl border border-blush/30
          overflow-hidden focus:outline-none
          transition-[opacity,transform] duration-300 ease-out
          ${isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"}
        `}
      >
        {/* Header */}
        <div className={`${category.color} relative shrink-0 px-5 py-3 sm:py-4 flex items-center justify-between gap-3`}>
          {/* Light from above, matching the mood cards */}
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />

          <div className="relative flex items-center gap-2.5 min-w-0">
            <span className="text-2xl shrink-0 drop-shadow-sm" aria-hidden="true">
              {category.emoji}
            </span>
            <h3 id={titleId} className={`font-heading text-lg sm:text-xl ${category.textColor}`}>
              {category.label.replace("Open when... ", "")}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close message"
            className={`${category.textColor} relative shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-xl font-bold leading-none transition-[transform,background-color] hover:bg-white/30 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current`}
          >
            ×
          </button>
        </div>

        {/* Content */}
        {/* min-h-0 lets this shrink inside the flex column instead of forcing
            the footer off the bottom of short screens */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
          {message.photo && (
            <div className="rounded-2xl overflow-hidden shadow-md">
              <img src={message.photo} alt="A memory of us" loading="lazy" className="w-full h-40 sm:h-48 object-cover" />
            </div>
          )}

          {message.audio && (
            <div className="flex items-center gap-3 bg-cream rounded-xl p-3">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isPlaying ? "Pause voice note" : "Play voice note"}
                className="w-10 h-10 shrink-0 rounded-full bg-blush flex items-center justify-center text-white transition-colors hover:bg-dusty-rose focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {isPlaying ? (
                    <>
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </>
                  ) : (
                    <polygon points="5,3 19,12 5,21" />
                  )}
                </svg>
              </button>

              <div className="flex-1 min-w-0">
                <p className="font-body text-xs text-taupe">🎤 Voice note from me</p>
                <div className="flex gap-0.5 mt-1" aria-hidden="true">
                  {WAVEFORM_BARS.map((height, i) => (
                    <div
                      key={i}
                      className="w-1 rounded-full bg-blush/60 transition-opacity duration-300"
                      style={{ height: `${height}px`, opacity: isPlaying ? 1 : 0.5 }}
                    />
                  ))}
                </div>
              </div>

              <audio ref={audioRef} src={message.audio} onEnded={() => setIsPlaying(false)} />
            </div>
          )}

          {/* The letter itself — faint ruled lines so it reads as notepaper */}
          <div
            className="relative rounded-2xl border border-gold/25 bg-cream/70 p-4 sm:p-5 shadow-soft"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent, transparent 1.65rem, rgba(212,165,116,0.14) 1.65rem, rgba(212,165,116,0.14) calc(1.65rem + 1px))",
            }}
          >
            <p className="font-note text-fluid-body text-plum leading-[1.65rem]">{message.text}</p>
          </div>

          {message.note && (
            <div
              className="relative ml-4 mr-1 rounded-lg bg-peach/70 p-3 sm:p-4 shadow-soft"
              style={{ transform: "rotate(-1.2deg)" }}
            >
              {/* Strip of tape holding the note on */}
              <span
                aria-hidden="true"
                className="absolute -top-2 left-6 w-9 h-3.5 rounded-[2px] bg-gold/25 border-x border-gold/20"
                style={{ transform: "rotate(-3deg)" }}
              />
              <p className="font-note text-sm italic text-plum/80">— {message.note}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-4 sm:px-5 py-3 border-t border-blush/20 flex items-center justify-between gap-3 bg-soft-pink/30">
          <button
            type="button"
            onClick={handleShuffle}
            disabled={category.messages.length < 2}
            className="flex items-center gap-2 font-body text-sm text-taupe transition-colors hover:text-plum disabled:opacity-40 disabled:hover:text-taupe focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum rounded"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </svg>
            Another message
          </button>
          <span className="text-xs text-taupe/60 font-body whitespace-nowrap">
            {messageIndex + 1} of {category.messages.length}
          </span>
        </div>
      </div>
    </div>
  );
}
