import { memo } from "react";
import { randomBetween } from "@/lib/random";
import JarArtwork from "./JarArtwork";

/**
 * Sparkles shown around the jar once it is open.
 *
 * Computed once at module load rather than per render — previously these
 * re-rolled their position on every render, making them twitch.
 *
 * Placed by hand around the label rather than at random: a random spot put
 * one sparkle in the middle of the label's words, twinkling over them.
 * [top, left] in % of the jar; the label covers roughly 50–76% down and
 * 22–75% across.
 */
const SPARKLE_SPOTS = [
  [16, 24],
  [24, 72],
  [40, 48],
  [58, 12],
  [62, 88],
  [86, 40],
];

const SPARKLES = SPARKLE_SPOTS.map(([top, left], i) => ({
  id: i,
  style: {
    top: `${top}%`,
    left: `${left}%`,
    // The spot is the sparkle's centre, not its corner (`translate`, like
    // `scale` below, combines with the keyframes' `transform`)
    translate: "-50% -50%",
    // 8–16px, drawn once at 16px and shrunk: a different font size per
    // sparkle made the browser lay each one out afresh as the jar opened,
    // a long freeze on slow phones. (`scale` combines with the keyframes'
    // `transform` rather than being replaced by it.)
    fontSize: "16px",
    scale: randomBetween(i * 7 + 3, 8, 16) / 16,
    // `backwards` keeps each sparkle hidden until its turn; without it they all
    // flashed on at once, fully drawn, before their delays ran out.
    animation: `sparkle ${randomBetween(i * 7 + 4, 1.8, 2.8)}s var(--ease-gentle) ${0.4 + i * 0.3}s infinite backwards`,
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
      /* Starts with the words on the jar's label, so someone using voice
         control can say "tap Open When" and it works */
      aria-label={isOpen ? "ဖွင့်ဖတ်ရန်… အချစ်နဲ့ လုပ်ထားတယ်။ ပုလင်း ပွင့်နေပြီ၊ အောက်က ခံစားချက်တစ်ခုကို ရွေးပါ။" : "ဖွင့်ဖတ်ရန်… နှိပ်ပြီး ဖွင့်ကြည့်ပါ"}
      /* Hover wiggle is pure CSS — as React state it re-rendered this entire
         SVG tree on every pointer enter and leave.
         Open, the lifted lid rises above the jar's box; below lg there is no
         spare gap above it, so 8px keeps the lid off the greeting's last line. */
      className={`
        group relative select-none rounded-3xl cursor-pointer
        ${isOpen ? "max-lg:mt-2" : ""}
        origin-bottom hover:animate-wiggle
        focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-(--sky-base)
      `}
      style={{
        filter: "drop-shadow(0 4px 12px rgba(107, 76, 90, 0.15))",
      }}
    >
      {/* Warm pool of light behind the jar once it is open. A blurred element
          whose opacity and scale animate, rather than an animated drop-shadow
          on the jar itself — that could not be composited. The wrapper fades
          it in, since the breathing loop alone would start it abruptly. */}
      {isOpen && (
        <span aria-hidden="true" className="absolute inset-0 -z-10 animate-fade-in">
          <span
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[70%] rounded-[50%] bg-blush/40 blur-2xl"
            style={{
              willChange: "transform, opacity",
              animation: "glow-breathe 3.2s var(--ease-gentle) infinite alternate",
            }}
          />
        </span>
      )}

      {/* In dark mode the frosted glass reads as grey against the night, so
          the closed jar gets a still, faint glow — as if lit from within.
          (Once open, the breathing glow above takes over.) */}
      {!isOpen && (
        <span
          aria-hidden="true"
          className="hidden dark:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[80%] h-[70%] rounded-[50%] bg-blush/25 blur-2xl"
        />
      )}

      {/* Contact shadow — without it the jar floats with nothing beneath it */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 bottom-[7%] -translate-x-1/2 w-[52%] h-2.5 rounded-[50%] bg-plum/20 blur-[5px]"
      />

      <JarArtwork isOpen={isOpen} />

      {/* Not in high contrast mode (Windows): there each sparkle, being
          text, sat on a solid box drawn over the glass */}
      {isOpen &&
        SPARKLES.map((sparkle) => (
          <span key={sparkle.id} className="absolute text-gold pointer-events-none forced-colors:hidden" style={sparkle.style} aria-hidden="true">
            ✦
          </span>
        ))}
    </button>
  );
}

/* Memoised: the artwork is a large SVG tree, and without this it re-rendered
   every time the app opened or closed a message modal. */
export default memo(Jar);
