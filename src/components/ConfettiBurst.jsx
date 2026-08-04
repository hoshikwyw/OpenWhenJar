import { useEffect, useMemo, useState } from "react";
import { randomBetween } from "../lib/random";

const CONFETTI = ["💖", "🩷", "💕", "✨", "🌸", "💫", "🎀", "🦋", "💗", "🌷", "🫧", "💝"];
const PIECE_COUNT = 24;
const BURST_LIFETIME_MS = 3000;

/**
 * Lays out one radial burst. Pure — the same trigger always produces the
 * same burst, so re-renders never reshuffle mid-flight.
 */
function createBurst(trigger) {
  return Array.from({ length: PIECE_COUNT }, (_, i) => {
    const seed = trigger * 100 + i;
    const angleRad = ((i / PIECE_COUNT) * 360 * Math.PI) / 180;
    const distance = randomBetween(seed, 60, 200);

    return {
      id: i,
      emoji: CONFETTI[i % CONFETTI.length],
      style: {
        position: "absolute",
        left: "50%",
        top: "40%",
        // Margins place the piece; the keyframes own `transform`.
        marginLeft: `${Math.cos(angleRad) * distance}px`,
        marginTop: `${Math.sin(angleRad) * distance - 80}px`,
        fontSize: `${randomBetween(seed + 1, 14, 28)}px`,
        opacity: 0,
        animation: `confetti-fall ${randomBetween(seed + 2, 1, 2.5)}s ease-out ${i * 0.03}s forwards`,
      },
    };
  });
}

/**
 * Fires a confetti burst each time `trigger` changes to a new truthy value.
 */
export default function ConfettiBurst({ trigger }) {
  const [spentTrigger, setSpentTrigger] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    const timer = setTimeout(() => setSpentTrigger(trigger), BURST_LIFETIME_MS);
    return () => clearTimeout(timer);
  }, [trigger]);

  const pieces = useMemo(
    () => (trigger && trigger !== spentTrigger ? createBurst(trigger) : []),
    [trigger, spentTrigger],
  );

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <span key={piece.id} style={piece.style}>
          {piece.emoji}
        </span>
      ))}
    </div>
  );
}
