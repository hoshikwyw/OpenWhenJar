import { useCallback, useEffect, useState } from "react";
import { randomBetween, randomPick } from "../lib/random";

const EMOJIS = ["💕", "💗", "🌸", "✨", "💫", "🦋", "🌷", "💖", "🫧", "🩷"];
const INITIAL_COUNT = 8;
const MAX_PARTICLES = 12;
const SPAWN_INTERVAL_MS = 2000;
const RISE_ANIMATION = "heart-rise";

let nextParticleId = 0;

/**
 * Builds one drifting particle. Each gets a unique seed, so the layout is
 * varied but stable for the life of that particle.
 *
 * @param {boolean} staggered Spread start times so the first batch does not
 *   launch as a single wave.
 */
function createParticle(staggered = false) {
  const seed = nextParticleId++;
  const duration = randomBetween(seed + 30, 8, 20);
  const delay = staggered ? randomBetween(seed + 40, 0, 8) : 0;
  const sway = randomBetween(seed + 50, 3, 7);

  return {
    id: seed,
    emoji: randomPick(seed, EMOJIS),
    style: {
      left: `${randomBetween(seed + 10, 5, 95)}%`,
      bottom: "-30px",
      fontSize: `${randomBetween(seed + 20, 12, 30)}px`,
      opacity: 0.6,
      animation: `${RISE_ANIMATION} ${duration}s ease-out ${delay}s forwards, sway ${sway}s ease-in-out ${delay}s infinite`,
    },
  };
}

const createInitialBatch = () =>
  Array.from({ length: INITIAL_COUNT }, () => createParticle(true));

/**
 * Ambient background of hearts and sparkles drifting up the page.
 *
 * Particles retire themselves when their rise animation ends, so there is no
 * timestamp bookkeeping and nothing accumulates off-screen.
 */
export default function FloatingParticles({ active = true }) {
  const [particles, setParticles] = useState(createInitialBatch);

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      setParticles((prev) =>
        prev.length >= MAX_PARTICLES ? prev : [...prev, createParticle()],
      );
    }, SPAWN_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [active]);

  const retireParticle = useCallback((event, id) => {
    // The sway animation loops forever; only the rise marks the end of life.
    if (event.animationName !== RISE_ANIMATION) return;
    setParticles((prev) => prev.filter((particle) => particle.id !== id));
  }, []);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="fixed pointer-events-none select-none"
          style={particle.style}
          onAnimationEnd={(event) => retireParticle(event, particle.id)}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  );
}
