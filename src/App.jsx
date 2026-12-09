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
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { WEBHOOK_URL } from "@/data/messages";

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { isOpen, showMoods, confettiTrigger, burstOrigin, handleJarClick } = useJarReveal();
  const reducedMotion = usePrefersReducedMotion();

  useAudioUnlock();

  // Stable so the modal's focus-trap effect does not re-run on every render.
  const handleCloseModal = useCallback(() => setSelectedCategory(null), []);

  // With very large text on a narrow phone (cramped) the side margins stay
  // 16px instead of growing with the text, leaving the width for words.
  return (
    <div
      className="
        relative flex flex-col items-center justify-start
        min-h-dvh overflow-x-hidden
        px-4 cramped:px-[16px] py-6 compact:py-3
        pt-[max(1.5rem,env(safe-area-inset-top))]
        pb-[max(1.5rem,env(safe-area-inset-bottom))]
      "
    >
      <FloatingParticles active={!reducedMotion} paused={Boolean(selectedCategory)} />
      <SoundControls />
      <ConfettiBurst trigger={reducedMotion ? 0 : confettiTrigger} origin={burstOrigin} />

      {/* Top padding drops the headline below the fixed sound controls until
          the screen is wide enough for the two to sit side by side: from md,
          or a phone turned sideways at 44rem or more (rem, so a larger text
          setting needs a wider screen before the title moves up) */}
      <header className="relative z-10 w-full pt-14 md:pt-2 landscape:min-[44rem]:pt-2 animate-fade-up">
        <Greeting />
      </header>

      <main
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

          {/* Side by side on wide screens, so a laptop shows everything
              without scrolling; stacked on narrow ones. Hidden when empty
              (no countdown, no heart) so it adds no gap. No padding below it
              on a very short screen (a phone turned sideways), so the closed
              page fits there. */}
          <div className="empty:hidden flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 sm:gap-6 compact:gap-3 lg:gap-10 pb-4 sm:pb-6 lg:pb-2 [@media(max-height:30rem)]:pb-0">
            <Countdown />

            {/* "I was here" tells them the jar was opened, so it arrives with the
                moods. Before that the closed jar has a single call to action.
                Only with a webhook set: without one it would say "They know
                you're here!" having told no one. */}
            {showMoods && WEBHOOK_URL && (
              // Side by side, level with the countdown panel rather than with
              // the panel and its caption: the countdown's own top padding,
              // plus half the difference in height (56px panel, 46px button).
              <div className="animate-fade-up [animation-delay:350ms] lg:pt-[calc(0.75rem+5px)] lg:compact:pt-[calc(0.25rem+5px)]">
                <HeartPing />
              </div>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="flex-[3]" />
      </main>

      {/* A letter that cannot be drawn closes instead of blanking the page */}
      {selectedCategory && (
        <ErrorBoundary key={selectedCategory.id} onError={handleCloseModal}>
          <MessageModal category={selectedCategory} onClose={handleCloseModal} />
        </ErrorBoundary>
      )}
    </div>
  );
}
