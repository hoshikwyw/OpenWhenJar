import { memo } from "react";
import { randomBetween } from "../lib/random";

/** Contents drifting inside the jar. Coordinates are in the 100x130 viewBox. */
const FLOATING_ITEMS = [
  { type: "heart", x: 25, y: 40, size: 14, delay: 0, duration: 4 },
  { type: "star", x: 55, y: 30, size: 12, delay: 0.5, duration: 5 },
  { type: "heart", x: 70, y: 55, size: 10, delay: 1, duration: 3.5 },
  { type: "star", x: 35, y: 65, size: 11, delay: 1.5, duration: 4.5 },
  { type: "paper", x: 60, y: 45, size: 13, delay: 2, duration: 5.5 },
  { type: "heart", x: 45, y: 35, size: 9, delay: 0.8, duration: 3.8 },
  { type: "star", x: 30, y: 50, size: 10, delay: 2.5, duration: 4.2 },
  { type: "paper", x: 50, y: 60, size: 12, delay: 1.2, duration: 5 },
];

/** Size at which an item renders at its natural scale. */
const BASE_SIZE = 12;

/** Outline of the jar body, shared by the silhouette and the interior clip. */
const JAR_BODY_PATH =
  "M25,28 C20,35 18,45 18,55 L18,105 C18,115 25,120 50,120 C75,120 82,115 82,105 L82,55 C82,45 80,35 75,28 Z";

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

function FloatingHeart({ x, y, size, delay, duration }) {
  const s = size / BASE_SIZE;

  return (
    <g style={{ animation: `float ${duration}s ease-in-out ${delay}s infinite`, transformOrigin: `${x}% ${y}%` }}>
      <path
        d={`M${x},${y + 2 * s} C${x - 3 * s},${y - 2 * s} ${x - 6 * s},${y + 2 * s} ${x},${y + 6 * s} C${x + 6 * s},${y + 2 * s} ${x + 3 * s},${y - 2 * s} ${x},${y + 2 * s}Z`}
        fill="#F4B6C2"
        opacity="0.7"
        style={{ filter: "blur(0.3px)" }}
      />
    </g>
  );
}

function FloatingStar({ x, y, size, delay, duration }) {
  const s = size / 3;

  return (
    <g style={{ animation: `float-delayed ${duration}s ease-in-out ${delay}s infinite`, transformOrigin: `${x}% ${y}%` }}>
      <polygon
        points={`${x},${y - s} ${x + s * 0.4},${y - s * 0.3} ${x + s},${y - s * 0.3} ${x + s * 0.5},${y + s * 0.2} ${x + s * 0.7},${y + s} ${x},${y + s * 0.5} ${x - s * 0.7},${y + s} ${x - s * 0.5},${y + s * 0.2} ${x - s},${y - s * 0.3} ${x - s * 0.4},${y - s * 0.3}`}
        fill="#D4A574"
        opacity="0.6"
      />
    </g>
  );
}

function FloatingPaper({ x, y, size, delay, duration }) {
  const s = size / BASE_SIZE;
  const rotation = `rotate(${delay * 15}, ${x}, ${y})`;

  return (
    <g style={{ animation: `float ${duration}s ease-in-out ${delay}s infinite`, transformOrigin: `${x}% ${y}%` }}>
      <rect
        x={x - 3 * s}
        y={y - 2 * s}
        width={6 * s}
        height={5 * s}
        rx={0.5}
        fill="#FFE0CC"
        opacity="0.7"
        transform={rotation}
      />
      {/* Two lines of "handwriting" on the folded note. */}
      <line x1={x - 1.5 * s} y1={y - 0.5 * s} x2={x + 1.5 * s} y2={y - 0.5 * s} stroke="#D4A574" strokeWidth="0.4" opacity="0.5" transform={rotation} />
      <line x1={x - 1.5 * s} y1={y + 0.5 * s} x2={x + s} y2={y + 0.5 * s} stroke="#D4A574" strokeWidth="0.4" opacity="0.5" transform={rotation} />
    </g>
  );
}

const ITEM_COMPONENTS = {
  heart: FloatingHeart,
  star: FloatingStar,
  paper: FloatingPaper,
};

/**
 * The tappable "Open When..." jar.
 *
 * Rendered as a real <button> so it is reachable by keyboard and announced
 * to screen readers.
 */
function JarSvg({ isGlowing, isOpen, onClick }) {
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
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-4 focus-visible:ring-offset-cream
      "
      style={{
        filter: "drop-shadow(0 4px 12px rgba(107, 76, 90, 0.15))",
      }}
    >
      {/* Warm pool of light behind the jar once it is open. A blurred element
          whose opacity and scale animate, rather than an animated drop-shadow
          on the jar itself — that could not be composited. */}
      {isGlowing && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 w-[85%] h-[70%] rounded-[50%] bg-blush/40 blur-2xl -z-10"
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

      {/*
        Sized in vmin so the jar responds to whichever axis is scarcer — it
        shrinks on short landscape phones, not just narrow ones. Height comes
        from the viewBox aspect ratio.
      */}
      <svg
        viewBox="0 0 100 130"
        className="w-[clamp(8rem,38vmin,16rem)] h-auto"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="jarClip">
            <path d={JAR_BODY_PATH} />
          </clipPath>
        </defs>

        {/* Lid — lifts and tilts away when the jar opens */}
        <g style={{ animation: isOpen ? "lid-open 0.6s ease-out forwards" : "none", transformOrigin: "30% 15%" }}>
          <rect x="28" y="5" width="44" height="8" rx="3" fill="#C9A87C" stroke="#B8956A" strokeWidth="0.8" />
          <rect x="25" y="13" width="50" height="6" rx="1" fill="#D4A574" stroke="#C9A87C" strokeWidth="0.5" />
          {[30, 40, 50, 60, 70].map((x) => (
            <line key={x} x1={x} y1="14" x2={x} y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
          ))}
        </g>

        {/* Neck */}
        <path d="M27,19 L25,28 L75,28 L73,19" fill="rgba(255,255,255,0.3)" stroke="rgba(200,180,160,0.4)" strokeWidth="0.8" />

        {/* Glass body */}
        <path d={JAR_BODY_PATH} fill="rgba(255,250,245,0.4)" stroke="rgba(200,185,170,0.5)" strokeWidth="1" />

        {/* Highlights */}
        <path
          d="M25,35 C23,45 22,60 23,80 C23,90 24,100 28,110"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="30" cy="38" rx="2" ry="4" fill="rgba(255,255,255,0.5)" transform="rotate(-15, 30, 38)" />

        {/* Contents, clipped to the inside of the glass */}
        <g clipPath="url(#jarClip)">
          {FLOATING_ITEMS.map((item, i) => {
            const Item = ITEM_COMPONENTS[item.type];
            return <Item key={i} {...item} />;
          })}
        </g>

        {/* Label */}
        <rect x="30" y="70" width="40" height="25" rx="3" fill="#FFF5E4" stroke="#D4A574" strokeWidth="0.8" opacity="0.9" />
        <text x="50" y="81" textAnchor="middle" fontSize="5" fontFamily="'Dancing Script', cursive" fill="#6B4C5A" fontWeight="600">
          Open When...
        </text>
        <text x="50" y="89" textAnchor="middle" fontSize="3.5" fontFamily="'Kalam', cursive" fill="#B8A9A0">
          tap to explore
        </text>

        {/* Ribbon bow */}
        <path d="M38,65 Q50,60 62,65" fill="none" stroke="#F4B6C2" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="63" r="2" fill="#F4B6C2" />
        <path d="M48,63 Q42,58 44,65" fill="none" stroke="#F4B6C2" strokeWidth="1" strokeLinecap="round" />
        <path d="M52,63 Q58,58 56,65" fill="none" stroke="#F4B6C2" strokeWidth="1" strokeLinecap="round" />
      </svg>

      {isGlowing &&
        SPARKLES.map((sparkle) => (
          <span key={sparkle.id} className="absolute text-gold pointer-events-none" style={sparkle.style} aria-hidden="true">
            ✦
          </span>
        ))}
    </button>
  );
}

/* Memoised: the SVG is a large static tree, and without this it re-rendered
   every time the app opened or closed a message modal. */
export default memo(JarSvg);
