import { useCallback, useState } from "react";
import { useJarReveal } from "@/hooks/useJarReveal";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useAudioUnlock } from "@/hooks/useSound";
import ConfettiBurst from "@/components/effects/ConfettiBurst";
import FloatingParticles from "@/components/effects/FloatingParticles";
import Jar from "@/components/jar/Jar";
import TapHint from "@/components/jar/TapHint";
import MessageModal from "@/components/message/MessageModal";
import MoodGrid from "@/components/moods/MoodGrid";
import Countdown from "@/components/sections/Countdown";
import Greeting from "@/components/sections/Greeting";
import HeartPing from "@/components/sections/HeartPing";
import SoundControls from "@/components/sound/SoundControls";

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { isOpen, showMoods, confettiTrigger, burstOrigin, handleJarClick } = useJarReveal();
  const reducedMotion = usePrefersReducedMotion();

  const isLetterOpen = Boolean(selectedCategory);

  useAudioUnlock();

  // Stable so the modal's focus-trap effect does not re-run on every render.
  const handleCloseModal = useCallback(() => setSelectedCategory(null), []);

  return (
    <div
      className="
        relative flex flex-col items-center justify-start
        min-h-dvh overflow-x-hidden
        px-4 py-6 compact:py-3
        pt-[max(1.5rem,env(safe-area-inset-top))]
        pb-[max(1.5rem,env(safe-area-inset-bottom))]
      "
    >
      <FloatingParticles active={!reducedMotion} paused={isLetterOpen} />
      {/* While a letter is open the page behind it is inert: out of reach of
          the keyboard, and of a screen reader's swipe, which aria-modal alone
          does not stop everywhere. */}
      <div inert={isLetterOpen}>
        <SoundControls />
      </div>
      <ConfettiBurst trigger={reducedMotion ? 0 : confettiTrigger} origin={burstOrigin} />

      {/* Top padding drops the headline below the fixed sound controls until
          the screen is wide enough for the two to sit side by side */}
      <header inert={isLetterOpen} className="relative z-10 w-full pt-14 md:pt-2 animate-fade-up">
        <Greeting />
      </header>

      <main
        inert={isLetterOpen}
        className="
          relative z-10 flex-1 w-full
          flex flex-col items-center
          max-w-lg sm:max-w-3xl lg:max-w-4xl
        "
      >
        {/* Spare height is shared 2:3 above and below, so the content sits a
            little above the middle — exactly centred, it looks as if it is
            sinking. When the content fills the screen the spacers collapse to
            nothing, so they never add scrolling. */}
        <div aria-hidden="true" className="flex-[2]" />

        <div className="w-full flex flex-col items-center gap-4 sm:gap-6 compact:gap-3">
          <Jar isOpen={isOpen} onClick={handleJarClick} />

          {showMoods ? (
            <div className="animate-fade-up w-full">
              <MoodGrid onSelect={setSelectedCategory} selectedId={selectedCategory?.id} />
            </div>
          ) : (
            <TapHint />
          )}

          <Countdown />

          {/* "I was here" tells them the jar was opened, so it arrives with the
              moods. Before that the closed jar has a single call to action. */}
          {showMoods && (
            <div className="pb-4 sm:pb-6 animate-fade-up [animation-delay:350ms]">
              <HeartPing />
            </div>
          )}
        </div>

        <div aria-hidden="true" className="flex-[3]" />
      </main>

      {selectedCategory && (
        <MessageModal key={selectedCategory.id} category={selectedCategory} onClose={handleCloseModal} />
      )}
    </div>
  );
}
