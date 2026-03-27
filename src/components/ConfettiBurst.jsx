import { useState, useEffect } from "react";

const CONFETTI = ["💖", "🩷", "💕", "✨", "🌸", "💫", "🎀", "🦋", "💗", "🌷", "🫧", "💝"];

export default function ConfettiBurst({ trigger }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!trigger) return;

    const burst = Array.from({ length: 24 }, (_, i) => {
      const emoji = CONFETTI[i % CONFETTI.length];
      const angle = (i / 24) * 360;
      const distance = 60 + Math.random() * 140;
      const x = Math.cos((angle * Math.PI) / 180) * distance;
      const y = Math.sin((angle * Math.PI) / 180) * distance - 80;
      const size = 14 + Math.random() * 14;
      const duration = 1 + Math.random() * 1.5;

      return {
        id: i,
        emoji,
        style: {
          position: "absolute",
          left: "50%",
          top: "40%",
          fontSize: `${size}px`,
          animation: `confetti-fall ${duration}s ease-out forwards`,
          transform: `translate(${x}px, ${y}px)`,
          marginLeft: `${x}px`,
          marginTop: `${y}px`,
          opacity: 0,
          animationDelay: `${i * 0.03}s`,
        },
      };
    });

    setPieces(burst);

    const timer = setTimeout(() => setPieces([]), 3000);
    return () => clearTimeout(timer);
  }, [trigger]);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((p) => (
        <span key={p.id} style={p.style}>
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
