import { memo } from "react";
import { moods } from "@/lib/moods";
import { useSound } from "@/hooks/useSound";
import { hasNewLetters } from "@/lib/readLetters";
import PhraseText from "@/components/ui/PhraseText";

/** Stagger the entrance, but cap it so later cards do not lag noticeably. */
const STAGGER_STEP_S = 0.06;
const MAX_STAGGER_S = 0.5;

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
          // Checked on every render: the grid re-renders as a letter closes
          const isNew = hasNewLetters(category);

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
                mood-grid-item animate-pop-in group relative overflow-hidden isolate @container
                ${category.color} ${category.textColor}
                min-h-24 sm:min-h-[6.5rem] sm:compact:min-h-22
                flex flex-col items-center justify-center
                rounded-2xl p-2.5 sm:px-2 sm:py-4 md:px-3 lg:px-4 sm:compact:py-3
                cramped:min-h-0 cramped:flex-row cramped:justify-start cramped:gap-[12px] cramped:px-[16px] cramped:py-3 cramped:text-left
                ${isNew ? "cramped:pr-[34px]" : ""}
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
                <PhraseText text={category.label} />
              </span>

              {/* A letter written since she read them all, and part of the
                  card's name for screen readers. The word fits a card at least
                  144px across inside (a container query: the card's own
                  width); on a narrower one it covered the emoji, so a small
                  dot instead. The dot too with very large text: in the card's
                  row, the word squeezed the label to a letter per line. There
                  it is kept small, in px, and the card's right padding makes
                  room for it, so the label wraps before reaching it. */}
              {isNew && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden @max-[143.98px]:block cramped:block absolute top-2 right-2 size-2.5 cramped:top-[14px] cramped:right-[14px] cramped:size-[12px] rounded-full bg-dusty-rose ring-2 ring-white/90 forced-colors:bg-[CanvasText]"
                  />
                  <span className="@max-[143.98px]:sr-only cramped:sr-only absolute top-1.5 right-1.5 rounded-full bg-white/85 px-2 text-xs leading-normal font-body text-plum-deep shadow-soft forced-colors:border">
                    {" "}အသစ်
                  </span>
                </>
              )}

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
