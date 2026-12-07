import { useCallback, useRef, useState } from "react";
import { AMBIENT_SOUNDS } from "@/audio/ambient";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { useDismiss } from "@/hooks/useDismiss";
import { useSound } from "@/hooks/useSound";

/** Ambient-sound button and its dropdown picker. */
export default function AmbientMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const { activeId, toggle, stop } = useAmbientSound();
  const { play } = useSound();

  const closePanel = useCallback(() => setIsOpen(false), []);
  useDismiss(containerRef, isOpen, closePanel);

  const selectSound = (soundId) => {
    play(toggle(soundId) ? "toggleOn" : "toggleOff");
  };

  const stopAll = () => {
    stop();
    play("toggleOff");
  };

  const togglePanel = () => {
    play(isOpen ? "toggleOff" : "toggleOn");
    setIsOpen((open) => !open);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={togglePanel}
        aria-expanded={isOpen}
        aria-label={activeId ? `Ambient sound: ${activeId}` : "Ambient sounds"}
        title="Ambient sounds"
        className={`
          w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-full
          ${activeId ? "bg-blush text-white shadow-soft" : "text-ink-soft hover:bg-blush/15"}
          flex items-center justify-center text-lg leading-none
          transition-[transform,background-color,color] duration-200
          active:scale-90
          focus-ring
        `}
      >
        <span className={activeId ? "inline-block animate-[note-dance_1.2s_ease-in-out_infinite]" : ""}>
          {activeId ? "♪" : "♫"}
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-3 min-w-[158px] p-1.5 flex flex-col gap-0.5 rounded-2xl bg-warm-white/95 backdrop-blur-md shadow-float border border-white/80 animate-[slide-up_0.2s_ease-out]"
        >
          {AMBIENT_SOUNDS.map((sound, i) => {
            const isActive = activeId === sound.id;
            return (
              <button
                key={sound.id}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => selectSound(sound.id)}
                style={{ animation: `slide-up 0.15s ease-out ${i * 0.04}s both` }}
                className={`
                  flex items-center gap-2 px-3 py-2 pointer-coarse:py-3 rounded-xl text-sm font-body text-left
                  transition-colors duration-200
                  ${isActive ? "bg-blush/20 text-plum" : "text-ink-soft hover:bg-cream"}
                  focus-ring
                `}
              >
                <span className={isActive ? "animate-bounce" : ""}>{sound.icon}</span>
                <span>{sound.label}</span>
                {isActive && <span className="ml-auto text-xs text-blush animate-pulse">●</span>}
              </button>
            );
          })}

          {activeId && (
            <button
              type="button"
              onClick={stopAll}
              className="mt-1 px-3 py-1.5 border-t border-blush/10 text-xs font-body text-ink-soft hover:text-plum transition-colors"
            >
              Stop all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
