import { categories } from "../data/messages";
import { useSound } from "../hooks/useSound";

/** Stagger the entrance, but cap it so later cards do not lag noticeably. */
const STAGGER_STEP_S = 0.06;
const MAX_STAGGER_S = 0.5;

export default function MoodTags({ onSelect, selectedId }) {
  const { play } = useSound();

  const handleSelect = (category) => {
    play("select");
    onSelect(category);
  };

  return (
    <section className="w-full px-1 sm:px-4" aria-label="Mood categories">
      <h2 className="font-heading text-fluid-heading text-plum text-center mb-3 sm:mb-4">
        Choose how you feel...
      </h2>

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
                boxShadow: isSelected
                  ? `0 0 20px ${category.glowColor}`
                  : "0 2px 8px rgba(107, 76, 90, 0.08)",
              }}
              className={`
                group relative overflow-hidden
                ${category.color} ${category.textColor}
                min-h-[5.5rem] sm:min-h-[6.5rem]
                flex flex-col items-center justify-center
                rounded-2xl p-2.5 sm:p-4
                border-2 ${category.borderColor}
                font-body
                transition-all duration-300
                hover:scale-[1.05] hover:shadow-xl hover:-translate-y-1
                active:scale-[0.95]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum focus-visible:ring-offset-2 focus-visible:ring-offset-cream
                ${isSelected ? "ring-2 ring-plum ring-offset-2 ring-offset-cream" : ""}
              `}
            >
              <span className="block mb-1 text-xl sm:text-2xl group-hover:animate-bounce" aria-hidden="true">
                {category.emoji}
              </span>
              <span className="block text-xs sm:text-sm leading-tight text-balance">
                {category.label.replace("Open when... ", "")}
              </span>

              {/* Shimmer sweep on hover */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
