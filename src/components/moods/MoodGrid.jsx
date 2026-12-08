import { memo } from "react";
import { moods } from "@/lib/moods";
import { useSound } from "@/hooks/useSound";

/** Stagger the entrance, but cap it so later cards do not lag noticeably. */
const STAGGER_STEP_S = 0.06;
const MAX_STAGGER_S = 0.5;

/**
 * A label as phrases, each kept whole on a line when it fits: split at its
 * spaces, and before a closing "အခါ" or "ချိန်မှာ" ("when"). On a tablet,
 * labels written without spaces, like အဖက်ခံချင်တဲ့အခါ, are a few px too
 * wide for the card; the browser then broke them mid-word (အဖက်ခံ /
 * ချင်တဲ့အခါ) where အဖက်ခံချင်တဲ့ / အခါ reads naturally.
 *
 * @returns {{ text: string, spaceBefore: boolean }[]}
 */
function labelPhrases(label) {
  return label.split(" ").flatMap((word, i) =>
    word
      .split(/(?=(?:အခါ|ချိန်မှာ)$)/)
      .filter(Boolean)
      .map((text, j) => ({ text, spaceBefore: i > 0 && j === 0 })),
  );
}

/** Each phrase is an inline-block: a line breaks between phrases first, and
 *  inside one (wrap-anywhere) only when that phrase alone is too wide. */
function Label({ text }) {
  return (
    <span>
      {labelPhrases(text).map((phrase, i) => (
        <span key={i}>
          {phrase.spaceBefore && " "}
          <span className="inline-block max-w-full">{phrase.text}</span>
        </span>
      ))}
    </span>
  );
}

function MoodGrid({ onSelect, selectedId }) {
  const { play } = useSound();

  const handleSelect = (category) => {
    play("select");
    onSelect(category);
  };

  return (
    <section className="w-full px-1 sm:px-4" aria-label="ခံစားချက်များ">
      {/* Hairlines either side of the heading, fading out at the edges */}
      <div className="flex items-center gap-3 mb-3 sm:mb-4 compact:mb-2">
        <span aria-hidden="true" className="flex-1 h-px bg-linear-to-r from-transparent to-blush/50" />
        <h2 className="font-heading text-fluid-heading text-plum dark:text-moon text-center">
          အခု ဘယ်လို ခံစားနေရလဲ…
        </h2>
        <span aria-hidden="true" className="flex-1 h-px bg-linear-to-l from-transparent to-blush/50" />
      </div>

      {/* 2 per row on phones, 5 from sm up — 10 moods make whole rows either way */}
      <div className="mood-grid">
        {moods.map((category, i) => {
          const isSelected = selectedId === category.id;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => handleSelect(category)}
              onPointerEnter={(event) => event.pointerType === "mouse" && play("hover")}
              aria-pressed={isSelected}
              style={{
                animationDelay: `${Math.min(i * STAGGER_STEP_S, MAX_STAGGER_S)}s`,
                boxShadow: isSelected ? `0 0 24px ${category.glowColor}` : undefined,
              }}
              className={`
                mood-grid-item animate-pop-in group relative overflow-hidden isolate
                ${category.color} ${category.textColor}
                min-h-24 sm:min-h-[6.5rem] sm:compact:min-h-22
                flex flex-col items-center justify-center
                rounded-2xl p-2.5 sm:px-2 sm:py-4 md:px-3 lg:px-4 sm:compact:py-3
                cramped:min-h-0 cramped:flex-row cramped:justify-start cramped:gap-[12px] cramped:px-[16px] cramped:py-3 cramped:text-left
                border ${category.borderColor}
                font-body
                shadow-soft inset-shadow-[0_1px_0_rgb(255_255_255/0.6)]
                transition-[transform,box-shadow] duration-300 ease-smooth
                motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.03] hover:shadow-lift
                active:scale-[0.96] active:translate-y-0
                focus-ring focus-ring-offset
                ${isSelected ? "ring-2 ring-(--focus-color) ring-offset-2 ring-offset-(--sky-base) forced-colors:outline-2 forced-colors:outline-offset-2" : ""}
              `}
            >
              {/* Light falling from above, and a touch of shade at the base —
                  turns the flat colour block into a lit surface */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-b from-white/35 via-white/5 to-plum/10"
              />

              <span
                className="block mb-1.5 cramped:mb-0 shrink-0 text-[1.75rem] sm:text-2xl md:text-3xl leading-none drop-shadow-sm forced-colors:drop-shadow-none transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6"
                aria-hidden="true"
              >
                {category.emoji}
              </span>
              {/* 1.5, not tighter: Burmese marks above and below reach into the next line.
                  Allowed to shrink beside the emoji (min-w-0), and a word too
                  long for the card breaks rather than being cut off. Very large
                  text (cramped) keeps the card padding in px for the same reason.
                  Always two lines tall (3em at 1.5), a one-line label centred
                  within: the emoji then line up across a row, where a card
                  with a two-line label used to push its emoji up. The cards'
                  minimum height already held two lines, so none grows.
                  Tablets pad the card 12px at the sides, not 16: the longest
                  word, ပြည့်လျှံနေတဲ့အခါ, then fits on a line and its label
                  takes two lines instead of three. */}
              <span className="grid place-items-center min-h-[3em] cramped:min-h-0 cramped:justify-items-start min-w-0 wrap-anywhere text-sm leading-normal text-balance">
                <Label text={category.label} />
              </span>

              {/* Shimmer sweep on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-r from-transparent via-white/25 to-transparent -translate-x-full motion-safe:group-hover:translate-x-full transition-transform duration-700 ease-smooth"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* Memoised so opening or closing a message does not re-render all 10 cards. */
export default memo(MoodGrid);
