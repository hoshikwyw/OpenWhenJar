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
  const activeSound = AMBIENT_SOUNDS.find((sound) => sound.id === activeId);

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
        aria-label={activeSound ? `နောက်ခံအသံ: ${activeSound.label}` : "နောက်ခံအသံများ"}
        title="နောက်ခံအသံများ"
        className={`
          w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-full
          ${activeId ? "bg-blush text-white shadow-soft" : "text-ink-soft dark:text-moon-soft hover:bg-blush/15"}
          flex items-center justify-center text-lg leading-none
          transition-[transform,background-color,color] duration-200
          active:scale-90
          focus-ring
        `}
      >
        <span className={activeId ? "inline-block animate-note-dance" : ""}>
          {activeId ? "♪" : "♫"}
        </span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="နောက်ခံအသံများ"
          className="
            absolute right-0 top-full mt-3 w-60 p-2
            rounded-2xl bg-warm-white border border-blush/20 shadow-float
            dark:bg-night-surface dark:border-white/10
            origin-top-right animate-menu-in
          "
        >
          <div className="flex items-center justify-between gap-2 px-1.5 pb-2 mb-1.5 border-b border-blush/15">
            <span aria-hidden="true" className="font-body text-xs text-ink-soft dark:text-moon-soft">
              နောက်ခံအသံများ
            </span>
            {activeId && (
              <button
                type="button"
                role="menuitem"
                onClick={stopAll}
                className="px-2 py-0.5 rounded-full text-xs font-body text-plum dark:text-moon hover:bg-blush/15 transition-colors focus-ring"
              >
                ရပ်ရန်
              </button>
            )}
          </div>

          {/* Two columns keep all seven sounds in a short panel on phones */}
          <div role="group" className="grid grid-cols-2 gap-1">
            {AMBIENT_SOUNDS.map((sound, i) => {
              const isActive = activeId === sound.id;
              return (
                <button
                  key={sound.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  onClick={() => selectSound(sound.id)}
                  style={{ animation: `fade-up 0.3s var(--ease-smooth) ${i * 0.025}s both` }}
                  className={`
                    flex items-center gap-2 px-2.5 py-2 pointer-coarse:min-h-11 rounded-xl text-sm font-body text-left
                    transition-colors duration-200
                    ${isActive
                      ? "bg-blush/25 text-plum-deep dark:bg-blush/20 dark:text-moon"
                      : "text-ink-soft hover:bg-cream hover:text-plum-deep dark:text-moon-soft dark:hover:bg-white/8 dark:hover:text-moon"}
                    focus-ring
                  `}
                >
                  <span aria-hidden="true" className={isActive ? "animate-bounce" : ""}>
                    {sound.icon}
                  </span>
                  <span className="truncate">{sound.label}</span>
                  {isActive && (
                    <span aria-hidden="true" className="ml-auto w-1.5 h-1.5 shrink-0 rounded-full bg-dusty-rose animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
