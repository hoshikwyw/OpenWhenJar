import { useCallback, useEffect, useState } from "react";
import { randomBetween, randomPick } from "@/lib/random";
import { currentPeriod } from "@/lib/timeOfDay";

/**
 * What drifts up the page in each part of the day, matching its light:
 * blossoms in the morning, sunny yellows in the afternoon, warm sunset tones
 * in the evening, and stars and moons late at night.
 */
const EMOJIS_BY_PERIOD = {
  morning: ["💕", "💗", "🌸", "✨", "💫", "🦋", "🌷", "💖", "🫧", "🩷"],
  afternoon: ["🌼", "💛", "✨", "🌸", "🦋", "💕", "🫧", "🌻", "💖"],
  evening: ["💕", "🌸", "✨", "🧡", "💫", "🌷", "🦋", "💖", "🩷"],
  night: ["✨", "⭐", "🌙", "💫", "🌟", "💜", "🫧", "✨", "💤"],
};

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
    // New ones follow the clock (see lib/timeOfDay); those in the air finish rising.
    emoji: randomPick(seed, EMOJIS_BY_PERIOD[currentPeriod().id]),
    // Outer element rises; inner element sways. Both animate `transform`, and
    // two such animations on one element do not combine — the last one wins.
    riseStyle: {
      left: `${randomBetween(seed + 10, 5, 95)}%`,
      bottom: "-30px",
      fontSize: `${randomBetween(seed + 20, 12, 30)}px`,
      opacity: 0.6,
      willChange: "transform, opacity",
      animation: `${RISE_ANIMATION} ${duration}s linear ${delay}s forwards`,
    },
    swayStyle: {
      willChange: "transform",
      animation: `sway ${sway}s var(--ease-gentle) ${delay}s infinite`,
    },
  };
}

const createInitialBatch = () =>
  Array.from({ length: INITIAL_COUNT }, () => createParticle(true));

/**
 * Ambient background of small emoji drifting up the page, chosen to suit the
 * time of day.
 *
 * Particles retire themselves when their rise animation ends, so there is no
 * timestamp bookkeeping and nothing accumulates off-screen.
 */
export default function FloatingParticles({ active = true, paused = false }) {
  const [particles, setParticles] = useState(createInitialBatch);

  useEffect(() => {
    // No point spawning particles that are frozen the moment they appear.
    if (!active || paused) return;

    const interval = setInterval(() => {
      setParticles((prev) =>
        prev.length >= MAX_PARTICLES ? prev : [...prev, createParticle()],
      );
    }, SPAWN_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [active, paused]);

  const retireParticle = useCallback((event, id) => {
    // The sway animation loops forever; only the rise marks the end of life.
    if (event.animationName !== RISE_ANIMATION) return;
    setParticles((prev) => prev.filter((particle) => particle.id !== id));
  }, []);

  if (!active) return null;

  // Hidden in high contrast mode (Windows), where the emoji draw as black
  // outlines drifting over the jar: moving clutter in a mode chosen for
  // clarity. (They stop at MAX_PARTICLES there, never retiring unseen.)
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden forced-colors:hidden ${paused ? "animations-paused" : ""}`}
    >
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="fixed pointer-events-none select-none"
          style={particle.riseStyle}
          onAnimationEnd={(event) => retireParticle(event, particle.id)}
        >
          <span className="block" style={particle.swayStyle}>
            {particle.emoji}
          </span>
        </div>
      ))}
    </div>
  );
}
