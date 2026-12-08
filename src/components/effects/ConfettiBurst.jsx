import { useEffect, useMemo, useState } from "react";
import { randomBetween } from "@/lib/random";

const CONFETTI = ["💖", "🩷", "💕", "✨", "🌸", "💫", "🎀", "🦋", "💗", "🌷", "🫧", "💝"];
const PIECE_COUNT = 24;
const BURST_LIFETIME_MS = 3000;

/* Every piece is drawn at this one size and shrunk with `scale`. Colour emoji
   at many different font sizes each had to be shaped and drawn from scratch:
   on a slow phone that froze the jar opening for over a second. */
const PIECE_FONT_PX = 26;

/** Where the burst starts when no origin is given: upper middle of the screen. */
function defaultOrigin() {
  const spread = Math.min(window.innerWidth, window.innerHeight) * 0.35;
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.4, spread };
}

/**
 * Lays out one burst around `origin`. Deterministic per trigger, so
 * re-renders never reshuffle pieces mid-flight.
 *
 * @param {number} trigger
 * @param {{ x: number, y: number, spread: number }} origin Viewport px;
 *   `spread` is the farthest a piece travels in the burst.
 */
function createBurst(trigger, origin) {
  return Array.from({ length: PIECE_COUNT }, (_, i) => {
    const seed = trigger * 100 + i;
    // Evenly spaced around the circle, then jittered so it is not a ring.
    const angle = ((i + randomBetween(seed + 3, -0.4, 0.4)) / PIECE_COUNT) * Math.PI * 2;
    const distance = randomBetween(seed, 0.35, 1) * origin.spread;

    return {
      id: i,
      emoji: CONFETTI[i % CONFETTI.length],
      // 14–26px, as a scale of the one drawn size
      scale: randomBetween(seed + 1, 14, 26) / PIECE_FONT_PX,
      style: {
        position: "absolute",
        left: `${origin.x}px`,
        top: `${origin.y}px`,
        // Centre on the origin with `translate`; the keyframes own `transform`.
        translate: "-50% -50%",
        fontSize: `${PIECE_FONT_PX}px`,
        "--dx": `${Math.cos(angle) * distance}px`,
        // Biased upward, so the burst reads as thrown out of the jar.
        "--dy": `${Math.sin(angle) * distance * 0.8 - origin.spread * 0.25}px`,
        "--fall": `${randomBetween(seed + 4, 90, 180)}px`,
        "--spin": `${randomBetween(seed + 5, -540, 540)}deg`,
        animation: `confetti-burst ${randomBetween(seed + 2, 1.6, 2.4)}s ${randomBetween(seed + 6, 0, 0.12)}s both`,
      },
    };
  });
}

/**
 * Fires a confetti burst each time `trigger` changes to a new truthy value.
 *
 * @param {{ trigger: number, origin?: { x: number, y: number, spread: number } | null }} props
 */
export default function ConfettiBurst({ trigger, origin }) {
  const [spentTrigger, setSpentTrigger] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    const timer = setTimeout(() => setSpentTrigger(trigger), BURST_LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [trigger]);

  const pieces = useMemo(
    () => (trigger && trigger !== spentTrigger ? createBurst(trigger, origin ?? defaultOrigin()) : []),
    [trigger, spentTrigger, origin],
  );

  if (pieces.length === 0) return null;

  // Hidden in high contrast mode (Windows), like the floating emoji: each
  // piece is text there and is drawn on a solid box. The jar opening and
  // the moods appearing still say what happened. (Pieces leave on a timer,
  // so hidden ones are not left behind.)
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden forced-colors:hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <span key={piece.id} style={piece.style}>
          {/* Sized on an inner span: on the piece itself, `scale` would also
              shrink the distance its keyframes throw it */}
          <span className="inline-block" style={{ scale: piece.scale }}>
            {piece.emoji}
          </span>
        </span>
      ))}
    </div>
  );
}
