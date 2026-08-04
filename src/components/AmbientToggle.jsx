import { useEffect, useRef, useState } from "react";
import { AMBIENT_SOUNDS, startAmbient } from "../audio/ambient";
import { useSound } from "../hooks/useSound";

export default function AmbientToggle() {
  const [activeId, setActiveId] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const ambientRef = useRef(null);
  const containerRef = useRef(null);
  const { play } = useSound();

  const stopAmbient = () => {
    ambientRef.current?.stop();
    ambientRef.current = null;
  };

  const selectSound = (soundId) => {
    stopAmbient();

    if (activeId === soundId) {
      setActiveId(null);
      play("toggleOff");
      return;
    }

    ambientRef.current = startAmbient(soundId);
    setActiveId(soundId);
    play("toggleOn");
  };

  const stopAll = () => {
    stopAmbient();
    setActiveId(null);
    play("toggleOff");
  };

  // Tear the audio graph down if the component ever unmounts.
  useEffect(() => stopAmbient, []);

  // Close the panel on outside click or Escape.
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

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
          w-9 h-9 rounded-full
          ${activeId ? "bg-blush text-white shadow-soft" : "text-taupe hover:bg-blush/15"}
          flex items-center justify-center text-lg leading-none
          transition-[transform,background-color,color] duration-200
          active:scale-90
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum
        `}
      >
        <span className={activeId ? "inline-block animate-[note-dance_1.2s_ease-in-out_infinite]" : ""}>
          {activeId ? "♪" : "♫"}
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-12 min-w-[158px] p-1.5 flex flex-col gap-0.5 rounded-2xl bg-warm-white/95 backdrop-blur-md shadow-float border border-white/80 animate-[slide-up_0.2s_ease-out]"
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
                  flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-body text-left
                  transition-colors duration-200
                  ${isActive ? "bg-blush/20 text-plum" : "text-taupe hover:bg-cream"}
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush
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
              className="mt-1 px-3 py-1.5 border-t border-blush/10 text-xs font-body text-taupe hover:text-plum transition-colors"
            >
              Stop all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
