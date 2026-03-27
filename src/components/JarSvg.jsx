import { useState } from "react";

const floatingItems = [
  { type: "heart", x: 25, y: 40, size: 14, delay: 0, duration: 4 },
  { type: "star", x: 55, y: 30, size: 12, delay: 0.5, duration: 5 },
  { type: "heart", x: 70, y: 55, size: 10, delay: 1, duration: 3.5 },
  { type: "star", x: 35, y: 65, size: 11, delay: 1.5, duration: 4.5 },
  { type: "paper", x: 60, y: 45, size: 13, delay: 2, duration: 5.5 },
  { type: "heart", x: 45, y: 35, size: 9, delay: 0.8, duration: 3.8 },
  { type: "star", x: 30, y: 50, size: 10, delay: 2.5, duration: 4.2 },
  { type: "paper", x: 50, y: 60, size: 12, delay: 1.2, duration: 5 },
];

function FloatingHeart({ x, y, size, delay, duration }) {
  return (
    <g
      style={{
        animation: `float ${duration}s ease-in-out ${delay}s infinite`,
        transformOrigin: `${x}% ${y}%`,
      }}
    >
      <path
        d={`M${x},${y + 2} C${x - 3},${y - 2} ${x - 6},${y + 2} ${x},${y + 6} C${x + 6},${y + 2} ${x + 3},${y - 2} ${x},${y + 2}Z`}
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
    <g
      style={{
        animation: `float-delayed ${duration}s ease-in-out ${delay}s infinite`,
        transformOrigin: `${x}% ${y}%`,
      }}
    >
      <polygon
        points={`${x},${y - s} ${x + s * 0.4},${y - s * 0.3} ${x + s},${y - s * 0.3} ${x + s * 0.5},${y + s * 0.2} ${x + s * 0.7},${y + s} ${x},${y + s * 0.5} ${x - s * 0.7},${y + s} ${x - s * 0.5},${y + s * 0.2} ${x - s},${y - s * 0.3} ${x - s * 0.4},${y - s * 0.3}`}
        fill="#D4A574"
        opacity="0.6"
      />
    </g>
  );
}

function FloatingPaper({ x, y, size, delay, duration }) {
  return (
    <g
      style={{
        animation: `float ${duration}s ease-in-out ${delay}s infinite`,
        transformOrigin: `${x}% ${y}%`,
      }}
    >
      <rect
        x={x - 3}
        y={y - 2}
        width={6}
        height={5}
        rx={0.5}
        fill="#FFE0CC"
        opacity="0.7"
        transform={`rotate(${delay * 15}, ${x}, ${y})`}
      />
      <line
        x1={x - 1.5}
        y1={y - 0.5}
        x2={x + 1.5}
        y2={y - 0.5}
        stroke="#D4A574"
        strokeWidth="0.4"
        opacity="0.5"
        transform={`rotate(${delay * 15}, ${x}, ${y})`}
      />
      <line
        x1={x - 1.5}
        y1={y + 0.5}
        x2={x + 1}
        y2={y + 0.5}
        stroke="#D4A574"
        strokeWidth="0.4"
        opacity="0.5"
        transform={`rotate(${delay * 15}, ${x}, ${y})`}
      />
    </g>
  );
}

export default function JarSvg({ isGlowing, isOpen, onClick }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative cursor-pointer select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      style={{
        animation: isHovered ? "wiggle 0.5s ease-in-out" : "none",
        filter: isGlowing
          ? "drop-shadow(0 0 25px rgba(244, 182, 194, 0.8))"
          : "drop-shadow(0 4px 12px rgba(107, 76, 90, 0.15))",
        transition: "filter 0.5s ease",
      }}
    >
      <svg
        viewBox="0 0 100 130"
        className="w-48 h-60 sm:w-56 sm:h-72 md:w-64 md:h-80"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Jar lid */}
        <g
          style={{
            animation: isOpen ? "lid-open 0.6s ease-out forwards" : "none",
            transformOrigin: "30% 15%",
          }}
        >
          {/* Lid top */}
          <rect
            x="28"
            y="5"
            width="44"
            height="8"
            rx="3"
            fill="#C9A87C"
            stroke="#B8956A"
            strokeWidth="0.8"
          />
          {/* Lid band */}
          <rect
            x="25"
            y="13"
            width="50"
            height="6"
            rx="1"
            fill="#D4A574"
            stroke="#C9A87C"
            strokeWidth="0.5"
          />
          {/* Lid thread pattern */}
          <line x1="30" y1="14" x2="30" y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
          <line x1="40" y1="14" x2="40" y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
          <line x1="50" y1="14" x2="50" y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
          <line x1="60" y1="14" x2="60" y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
          <line x1="70" y1="14" x2="70" y2="18" stroke="#C9A87C" strokeWidth="0.5" opacity="0.6" />
        </g>

        {/* Jar neck */}
        <path
          d="M27,19 L25,28 L75,28 L73,19"
          fill="rgba(255,255,255,0.3)"
          stroke="rgba(200,180,160,0.4)"
          strokeWidth="0.8"
        />

        {/* Jar body - glass effect */}
        <path
          d="M25,28 C20,35 18,45 18,55 L18,105 C18,115 25,120 50,120 C75,120 82,115 82,105 L82,55 C82,45 80,35 75,28 Z"
          fill="rgba(255,250,245,0.4)"
          stroke="rgba(200,185,170,0.5)"
          strokeWidth="1"
        />

        {/* Glass shine left */}
        <path
          d="M25,35 C23,45 22,60 23,80 C23,90 24,100 28,110"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Glass shine small */}
        <ellipse
          cx="30"
          cy="38"
          rx="2"
          ry="4"
          fill="rgba(255,255,255,0.5)"
          transform="rotate(-15, 30, 38)"
        />

        {/* Floating items inside jar */}
        <g clipPath="url(#jarClip)">
          {floatingItems.map((item, i) => {
            const Component =
              item.type === "heart"
                ? FloatingHeart
                : item.type === "star"
                ? FloatingStar
                : FloatingPaper;
            return <Component key={i} {...item} />;
          })}
        </g>

        {/* Clip path for jar interior */}
        <defs>
          <clipPath id="jarClip">
            <path d="M25,28 C20,35 18,45 18,55 L18,105 C18,115 25,120 50,120 C75,120 82,115 82,105 L82,55 C82,45 80,35 75,28 Z" />
          </clipPath>
        </defs>

        {/* Label on jar */}
        <rect
          x="30"
          y="70"
          width="40"
          height="25"
          rx="3"
          fill="#FFF5E4"
          stroke="#D4A574"
          strokeWidth="0.8"
          opacity="0.9"
        />
        <text
          x="50"
          y="81"
          textAnchor="middle"
          fontSize="5"
          fontFamily="'Dancing Script', cursive"
          fill="#6B4C5A"
          fontWeight="600"
        >
          Open When...
        </text>
        <text
          x="50"
          y="89"
          textAnchor="middle"
          fontSize="3.5"
          fontFamily="'Kalam', cursive"
          fill="#B8A9A0"
        >
          tap to explore
        </text>

        {/* Ribbon/bow */}
        <path
          d="M38,65 Q50,60 62,65"
          fill="none"
          stroke="#F4B6C2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="50" cy="63" r="2" fill="#F4B6C2" />
        <path
          d="M48,63 Q42,58 44,65"
          fill="none"
          stroke="#F4B6C2"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M52,63 Q58,58 56,65"
          fill="none"
          stroke="#F4B6C2"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      {/* Sparkles around jar when glowing */}
      {isGlowing && (
        <>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute text-gold"
              style={{
                top: `${15 + Math.random() * 70}%`,
                left: `${10 + Math.random() * 80}%`,
                animation: `sparkle ${1.5 + Math.random()}s ease-in-out ${i * 0.3}s infinite`,
                fontSize: `${8 + Math.random() * 8}px`,
              }}
            >
              ✦
            </div>
          ))}
        </>
      )}
    </div>
  );
}
