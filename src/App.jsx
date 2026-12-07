import { useCallback, useState } from "react";
import { useAudioUnlock, useSound } from "@/hooks/useSound";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTimers } from "@/hooks/useTimers";
import ConfettiBurst from "@/components/ConfettiBurst";
import Countdown from "@/components/Countdown";
import FloatingParticles from "@/components/FloatingParticles";
import Greeting from "@/components/Greeting";
import HeartPing from "@/components/HeartPing";
import JarSvg from "@/components/JarSvg";
import MessageModal from "@/components/MessageModal";
import MoodTags from "@/components/MoodTags";
import SoundControls from "@/components/SoundControls";
import TapHint from "@/components/TapHint";

/** Lets the lid finish lifting before the mood grid slides in. */
const MOODS_REVEAL_DELAY_MS = 600;

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [jarOpen, setJarOpen] = useState(false);
  const [showMoods, setShowMoods] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const { setTimer } = useTimers();
  const { play } = useSound();
  const reducedMotion = usePrefersReducedMotion();

  useAudioUnlock();

  // Stable so the modal's focus-trap effect does not re-run on every render.
  const handleCloseModal = useCallback(() => setSelectedCategory(null), []);

  // Identity only changes when the jar first opens, so the memoised JarSvg
  // stays stable while modals open and close.
  const handleJarClick = useCallback(() => {
    if (jarOpen) {
      play("tap");
      return;
    }

    play("jarOpen");
    setJarOpen(true);
    setConfettiKey((key) => key + 1);
    setTimer(() => setShowMoods(true), MOODS_REVEAL_DELAY_MS);
  }, [jarOpen, play, setTimer]);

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
      <FloatingParticles active={!reducedMotion} paused={Boolean(selectedCategory)} />
      <SoundControls />
      <ConfettiBurst trigger={reducedMotion ? 0 : confettiKey} />

      {/* Top padding clears the fixed sound controls on narrow screens */}
      <header className="relative z-10 w-full pt-12 sm:pt-2 animate-[bounce-in_0.8s_ease-out]">
        <Greeting />
      </header>

      <main
        className="
          relative z-10 flex-1 w-full
          flex flex-col items-center justify-center
          max-w-lg lg:max-w-4xl
          gap-4 sm:gap-6 compact:gap-3
        "
      >
        <JarSvg isGlowing={jarOpen} isOpen={jarOpen} onClick={handleJarClick} />

        {showMoods ? (
          <div className="animate-[bounce-in_0.5s_ease-out] w-full">
            <MoodTags onSelect={setSelectedCategory} selectedId={selectedCategory?.id} />
          </div>
        ) : (
          <TapHint />
        )}

        <Countdown />

        <div className="pb-4 sm:pb-6">
          <HeartPing />
        </div>
      </main>

      {selectedCategory && (
        <MessageModal key={selectedCategory.id} category={selectedCategory} onClose={handleCloseModal} />
      )}
    </div>
  );
}
