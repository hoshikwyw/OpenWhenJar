import { memo } from "react";
import { randomBetween } from "@/lib/random";
import JarArtwork from "./JarArtwork";

/**
 * Sparkles shown around the jar once it is open.
 *
 * Computed once at module load rather than per render — previously these
 * re-rolled their position on every render, making them twitch.
 */
const SPARKLES = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  style: {
    top: `${randomBetween(i * 7 + 1, 15, 85)}%`,
    left: `${randomBetween(i * 7 + 2, 10, 90)}%`,
    fontSize: `${randomBetween(i * 7 + 3, 8, 16)}px`,
    animation: `sparkle ${randomBetween(i * 7 + 4, 1.5, 2.5)}s ease-in-out ${i * 0.3}s infinite`,
  },
}));

/**
 * The tappable "Open When..." jar.
 *
 * Rendered as a real <button> so it is reachable by keyboard and announced
 * to screen readers.
 */
function Jar({ isOpen, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "The jar is open. Choose a mood below." : "Open the jar"}
      /* Hover wiggle is pure CSS — as React state it re-rendered this entire
         SVG tree on every pointer enter and leave. */
      className="
        group relative select-none rounded-3xl cursor-pointer
        hover:animate-[wiggle_0.5s_ease-in-out]
        focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-cream
      "
      style={{
        filter: "drop-shadow(0 4px 12px rgba(107, 76, 90, 0.15))",
      }}
    >
      {/* Warm pool of light behind the jar once it is open. A blurred element
          whose opacity and scale animate, rather than an animated drop-shadow
          on the jar itself — that could not be composited. */}
      {isOpen && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[70%] rounded-[50%] bg-blush/40 blur-2xl -z-10"
          style={{
            willChange: "transform, opacity",
            animation: "glow-breathe 3s ease-in-out infinite",
          }}
        />
      )}

      {/* Contact shadow — without it the jar floats with nothing beneath it */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 bottom-[7%] -translate-x-1/2 w-[52%] h-2.5 rounded-[50%] bg-plum/20 blur-[5px]"
      />

      <JarArtwork isOpen={isOpen} />

      {isOpen &&
        SPARKLES.map((sparkle) => (
          <span key={sparkle.id} className="absolute text-gold pointer-events-none" style={sparkle.style} aria-hidden="true">
            ✦
          </span>
        ))}
    </button>
  );
}

/* Memoised: the artwork is a large SVG tree, and without this it re-rendered
   every time the app opened or closed a message modal. */
export default memo(Jar);
