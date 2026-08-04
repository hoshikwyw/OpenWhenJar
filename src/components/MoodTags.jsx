import { memo } from "react";
import { categories } from "../data/messages";
import { useSound } from "../hooks/useSound";

/** Stagger the entrance, but cap it so later cards do not lag noticeably. */
const STAGGER_STEP_S = 0.06;
const MAX_STAGGER_S = 0.5;

function MoodTags({ onSelect, selectedId }) {
  const { play } = useSound();

  const handleSelect = (category) => {
    play("select");
    onSelect(category);
  };

  return (
    <section className="w-full px-1 sm:px-4" aria-label="Mood categories">
      {/* Hairlines either side of the heading, fading out at the edges */}
      <div className="flex items-center gap-3 mb-3 sm:mb-4">
        <span aria-hidden="true" className="flex-1 h-px bg-gradient-to-r from-transparent to-blush/50" />
        <h2 className="font-heading text-fluid-heading text-plum text-center">
          Choose how you feel...
        </h2>
        <span aria-hidden="true" className="flex-1 h-px bg-gradient-to-l from-transparent to-blush/50" />
      </div>

      {/* 10 categories: 2 up on phones, 3 on tablets, 5 on desktop (two clean rows) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-4">
        {categories.map((category, i) => {
          const isSelected = selectedId === category.id;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => handleSelect(category)}
              onPointerEnter={(event) => event.pointerType === "mouse" && play("hover")}
              aria-pressed={isSelected}
              style={{
                animation: `bounce-in 0.5s ease-out ${Math.min(i * STAGGER_STEP_S, MAX_STAGGER_S)}s both`,
                boxShadow: isSelected ? `0 0 24px ${category.glowColor}` : undefined,
              }}
              className={`
                group relative overflow-hidden isolate
                ${category.color} ${category.textColor}
                min-h-[5.5rem] sm:min-h-[6.5rem]
                flex flex-col items-center justify-center
                rounded-2xl p-2.5 sm:p-4
                border ${category.borderColor}
                font-body
                shadow-soft transition-[transform,box-shadow] duration-300 ease-out
                hover:-translate-y-1 hover:scale-[1.03] hover:shadow-lift
                active:scale-[0.96] active:translate-y-0
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream
                ${isSelected ? "ring-2 ring-plum ring-offset-2 ring-offset-cream" : ""}
              `}
            >
              {/* Light falling from above, and a touch of shade at the base —
                  turns the flat colour block into a lit surface */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-b from-white/35 via-white/5 to-plum/10"
              />

              <span
                className="block mb-1 text-xl sm:text-2xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
                aria-hidden="true"
              >
                {category.emoji}
              </span>
              <span className="block text-xs sm:text-sm leading-snug text-balance">
                {category.label.replace("Open when... ", "")}
              </span>

              {/* Shimmer sweep on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* Memoised so opening or closing a message does not re-render all 10 cards. */
export default memo(MoodTags);
