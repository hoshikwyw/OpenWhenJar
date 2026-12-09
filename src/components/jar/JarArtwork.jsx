/**
 * The jar illustration itself: lid, glass, drifting contents, label and bow.
 * Purely decorative — the surrounding <Jar> button carries the semantics.
 * Coordinates are in a 100x130 viewBox.
 */

/** Contents drifting inside the jar. */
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
 * Drift loop for one item. `fill-box` makes the item turn about its own
 * centre — the default SVG origin is the whole drawing's corner, which swung
 * items in wide arcs. A negative delay starts each item part-way through its
 * loop, so nothing waits motionless on load.
 */
function driftStyle(keyframes, duration, delay) {
  return {
    animation: `${keyframes} ${(duration * 0.6).toFixed(2)}s var(--ease-gentle) -${delay}s infinite alternate`,
    transformBox: "fill-box",
    transformOrigin: "center",
  };
}

function FloatingHeart({ x, y, size, delay, duration }) {
  const s = size / BASE_SIZE;

  return (
    <g style={driftStyle("drift", duration, delay)}>
      <path
        d={`M${x},${y + 2 * s} C${x - 3 * s},${y - 2 * s} ${x - 6 * s},${y + 2 * s} ${x},${y + 6 * s} C${x + 6 * s},${y + 2 * s} ${x + 3 * s},${y - 2 * s} ${x},${y + 2 * s}Z`}
        fill="#F4B6C2"
        opacity="0.7"
      />
    </g>
  );
}

function FloatingStar({ x, y, size, delay, duration }) {
  const s = size / 3;

  return (
    <g style={driftStyle("drift-alt", duration, delay)}>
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
    <g style={driftStyle("drift", duration, delay)}>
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

/*
 * Closed, the jar is the hero: it takes the smaller of 56% of the width and
 * ~a quarter of the height, so it fills a tall phone, yet shrinks on short
 * laptops and landscape phones. (At 46% of the width, a phone's jar sat
 * small above 200px of empty screen; every phone still fits at 56%.)
 * At least 6rem: at 8rem a phone turned sideways got a jar taller than a
 * quarter of its screen, and the page scrolled. Height comes from the
 * viewBox aspect ratio.
 * The cap is high enough for a portrait tablet: at 16rem an iPad's jar
 * stopped growing at a quarter of the screen, over empty space.
 *
 * Once open, the jar steps back to make room for the mood cards: it has done
 * its job, and on phones its full size pushed the moods below the fold.
 */
const CLOSED_WIDTH = "w-[clamp(6rem,min(56vw,26svh),22rem)]";
// Open, the moods below are the point: on a short laptop screen the jar
// steps back (14svh) so they, the countdown and "I was here" all fit.
const OPEN_WIDTH = "w-[clamp(4.5rem,min(22vw,14svh),11rem)]";

export default function JarArtwork({ isOpen }) {
  return (
    <svg
      viewBox="0 0 100 130"
      className={`${isOpen ? OPEN_WIDTH : CLOSED_WIDTH} h-auto transition-[width] duration-700 ease-smooth motion-reduce:transition-none`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="jarClip">
          <path d={JAR_BODY_PATH} />
        </clipPath>
        {/* Glass shading across the jar: bright where the light hits the left
            side, a warm shadow down the right, clear in between. On its own
            the flat fill all but vanished against the cream page. */}
        <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#FFF8F2" stopOpacity="0.35" />
          <stop offset="0.75" stopColor="#FBE9E4" stopOpacity="0.45" />
          <stop offset="1" stopColor="#E9CFC6" stopOpacity="0.7" />
        </linearGradient>
        {/* Warm light pooled in the bottom of the jar, behind the contents */}
        <radialGradient id="jarInner" cx="0.5" cy="0.85" r="0.6">
          <stop offset="0" stopColor="#F4B6C2" stopOpacity="0.35" />
          <stop offset="1" stopColor="#F4B6C2" stopOpacity="0" />
        </radialGradient>
        {/* Cork-coloured lid, lit from above */}
        <linearGradient id="jarLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3C196" />
          <stop offset="1" stopColor="#C39769" />
        </linearGradient>
        <linearGradient id="jarBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9AE7E" />
          <stop offset="1" stopColor="#B8895C" />
        </linearGradient>
      </defs>

      {/* Lid — lifts and tilts away when the jar opens */}
      <g style={{ animation: isOpen ? "lid-open 0.7s var(--ease-spring) forwards" : "none", transformOrigin: "30% 15%" }}>
        <rect x="28" y="5" width="44" height="8" rx="3" fill="url(#jarLid)" stroke="#B08560" strokeWidth="0.6" />
        {/* Sheen along the top edge */}
        <path d="M31,7 L69,7" stroke="#FFF1DC" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        <rect x="25" y="13" width="50" height="6" rx="1.5" fill="url(#jarBand)" stroke="#A87D53" strokeWidth="0.5" />
        {[30, 36, 42, 48, 54, 60, 66, 72].map((x) => (
          <line key={x} x1={x - 1} y1="14.5" x2={x - 1} y2="17.5" stroke="#9E7450" strokeWidth="0.45" opacity="0.45" />
        ))}
      </g>

      {/* Neck */}
      <path d="M27,19 L25,28 L75,28 L73,19" fill="rgba(255,255,255,0.3)" stroke="rgba(200,180,160,0.4)" strokeWidth="0.8" />

      {/* Glass body */}
      <path d={JAR_BODY_PATH} fill="url(#jarGlass)" stroke="rgba(190,165,150,0.6)" strokeWidth="1" />
      <path d={JAR_BODY_PATH} fill="url(#jarInner)" />
      {/* Rim where the neck meets the shoulders */}
      <path d="M26,28 Q50,31 74,28" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1" strokeLinecap="round" />

      {/* Highlights */}
      <path
        d="M25,35 C23,45 22,60 23,80 C23,90 24,100 28,110"
        fill="none"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="30" cy="38" rx="2" ry="4" fill="rgba(255,255,255,0.5)" transform="rotate(-15, 30, 38)" />
      {/* Faint reflection down the shaded side */}
      <path d="M77,50 C78,65 78,90 76,104" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeLinecap="round" />

      {/* Contents, clipped to the inside of the glass */}
      <g clipPath="url(#jarClip)">
        {FLOATING_ITEMS.map((item, i) => {
          const Item = ITEM_COMPONENTS[item.type];
          return <Item key={i} {...item} />;
        })}
      </g>

      {/* Label */}
      {/* Paper label with a soft shadow so it sits on the glass, not in it.
          One line, as large as the label holds, and a heart. A second line
          of words ("tap to open") drew at 7px on a phone and under 4px once
          the jar shrinks open, too small to read in Burmese, and the hint
          under the jar already says it. */}
      <rect x="29" y="71" width="42" height="25" rx="3" fill="#B08560" opacity="0.15" />
      <rect x="29" y="70" width="42" height="25" rx="3" fill="#FFF8EC" stroke="#D4A574" strokeWidth="0.8" />
      <rect x="31" y="72" width="38" height="21" rx="2" fill="none" stroke="#E8C9A4" strokeWidth="0.4" strokeDasharray="1.2 1" />
      <text x="50" y="80.5" textAnchor="middle" fontSize="7" fontFamily="'Dancing Script', 'Padauk', cursive" fill="#6B4C5A" fontWeight="600">
        ဖွင့်ဖတ်ရန်…
      </text>
      <path
        d="M50,91.6 C47.6,90 46.4,88.8 46.4,87.8 C46.4,86.8 47.2,86.2 48,86.2 C48.8,86.2 49.6,86.7 50,87.4 C50.4,86.7 51.2,86.2 52,86.2 C52.8,86.2 53.6,86.8 53.6,87.8 C53.6,88.8 52.4,90 50,91.6 Z"
        fill="#F4B6C2"
      />

      {/* Ribbon bow */}
      <path d="M38,65 Q50,60 62,65" fill="none" stroke="#F4B6C2" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="50" cy="63" r="2" fill="#F4B6C2" />
      <path d="M48,63 Q42,58 44,65" fill="none" stroke="#F4B6C2" strokeWidth="1" strokeLinecap="round" />
      <path d="M52,63 Q58,58 56,65" fill="none" stroke="#F4B6C2" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
