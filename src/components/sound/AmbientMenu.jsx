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
          w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 cramped:size-[44px] rounded-full
          ${activeId ? "bg-blush text-white shadow-soft" : "text-ink-soft dark:text-moon-soft hover:bg-blush/15"}
          flex items-center justify-center text-lg cramped:text-[20px] leading-none
          transition-[transform,background-color,color] duration-200
          active:scale-90
          focus-ring
        `}
      >
        <span className={activeId ? "inline-block animate-note-dance" : ""}>
          {activeId ? "♪" : "♫"}
        </span>
      </button>

      {/* Never wider or taller than the screen: with large text it ran off
          the left edge, hiding half the sounds. Past that it scrolls. The
          cramped sizes match the px pill in SoundControls. */}
      {isOpen && (
        <div
          role="menu"
          aria-label="နောက်ခံအသံများ"
          className="
            absolute right-0 top-full mt-3 cramped:mt-[10px] w-60 p-2
            max-w-[calc(100vw-1.25rem-16px)] cramped:max-w-[calc(100vw-36px)]
            max-h-[calc(100dvh-5.5rem-12px)] cramped:max-h-[calc(100dvh-88px)]
            overflow-y-auto overscroll-contain
            rounded-2xl bg-warm-white border border-blush/20 shadow-float
            dark:bg-night-surface dark:border-white/10
            origin-top-right animate-menu-in
          "
        >
          <div className="flex items-center justify-between gap-2 px-1.5 pb-2 mb-1.5 border-b border-blush/15">
            <span aria-hidden="true" className="font-body text-[0.8125rem] text-ink-soft dark:text-moon-soft">
              နောက်ခံအသံများ
            </span>
            {activeId && (
              <button
                type="button"
                role="menuitem"
                onClick={stopAll}
                className="px-2 py-0.5 rounded-full text-[0.8125rem] font-body text-plum dark:text-moon hover:bg-blush/15 transition-colors focus-ring"
              >
                ရပ်ရန်
              </button>
            )}
          </div>

          {/* Two columns keep all seven sounds in a short panel on phones;
              one with very large text, so no name is cut short */}
          <div role="group" className="grid grid-cols-2 cramped:grid-cols-1 gap-1">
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
                  {/* 16px: at the 14px of the name beside it the emoji were specks */}
                  <span aria-hidden="true" className={`text-base leading-none ${isActive ? "animate-bounce" : ""}`}>
                    {sound.icon}
                  </span>
                  {/* Wraps rather than truncating: "တေး…" told her nothing */}
                  <span className="min-w-0 leading-normal">{sound.label}</span>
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
