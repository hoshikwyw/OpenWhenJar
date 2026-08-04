import { categories } from "../data/messages";
import { useSound } from "../hooks/useSound";

export default function MoodTags({ onSelect, selectedId }) {
  const { play } = useSound();

  const handleSelect = (category) => {
    play("select");
    onSelect(category);
  };

  return (
    <div className="w-full max-w-lg mx-auto px-4">
      <h2 className="font-heading text-2xl sm:text-3xl text-plum text-center mb-4">
        Choose how you feel...
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {categories.map((cat, i) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelect(cat)}
            onPointerEnter={(e) => e.pointerType === "mouse" && play("hover")}
            className={`
              group relative overflow-hidden
              ${cat.color} ${cat.textColor}
              rounded-2xl p-3 sm:p-4
              border-2 ${cat.borderColor}
              font-body text-sm sm:text-base
              transition-all duration-300
              hover:scale-[1.05] hover:shadow-xl hover:-translate-y-1
              active:scale-[0.95]
              ${selectedId === cat.id ? "ring-2 ring-plum ring-offset-2 ring-offset-cream" : ""}
            `}
            style={{
              animation: `bounce-in 0.5s ease-out ${i * 0.07}s both`,
              boxShadow:
                selectedId === cat.id
                  ? `0 0 20px ${cat.glowColor}`
                  : "0 2px 8px rgba(107, 76, 90, 0.08)",
            }}
          >
            <span className="text-xl sm:text-2xl block mb-1 group-hover:animate-bounce">{cat.emoji}</span>
            <span className="text-xs sm:text-sm leading-tight block">
              {cat.label.replace("Open when... ", "")}
            </span>

            {/* Subtle shimmer on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          </button>
        ))}
      </div>
    </div>
  );
}
