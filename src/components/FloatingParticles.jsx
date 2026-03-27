import { useState, useEffect } from "react";

const EMOJIS = ["💕", "💗", "🌸", "✨", "💫", "🦋", "🌷", "💖", "🫧", "🩷"];

function Particle({ emoji, style }) {
  return (
    <div
      className="fixed pointer-events-none select-none"
      style={style}
    >
      {emoji}
    </div>
  );
}

export default function FloatingParticles({ active = true }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) return;

    // Spawn initial batch
    const initial = Array.from({ length: 8 }, (_, i) => createParticle(i, true));
    setParticles(initial);

    // Spawn new particles periodically
    const interval = setInterval(() => {
      setParticles((prev) => {
        const now = Date.now();
        const alive = prev.filter((p) => now - p.born < p.lifetime);
        if (alive.length < 12) {
          alive.push(createParticle(now));
        }
        return alive;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((p) => (
        <Particle
          key={p.id}
          emoji={p.emoji}
          style={p.style}
        />
      ))}
    </div>
  );
}

function createParticle(id, staggered = false) {
  const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  const left = 5 + Math.random() * 90;
  const size = 12 + Math.random() * 18;
  const duration = 8 + Math.random() * 12;
  const delay = staggered ? Math.random() * 8 : 0;
  const swayDuration = 3 + Math.random() * 4;
  const lifetime = (duration + delay) * 1000;

  return {
    id: `${id}-${Date.now()}`,
    emoji,
    born: Date.now(),
    lifetime,
    style: {
      left: `${left}%`,
      bottom: `-30px`,
      fontSize: `${size}px`,
      opacity: 0.6,
      animation: `heart-rise ${duration}s ease-out ${delay}s forwards, sway ${swayDuration}s ease-in-out ${delay}s infinite`,
    },
  };
}
