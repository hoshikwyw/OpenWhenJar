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
  const { isOpen, showMoods, confettiTrigger, handleJarClick } = useJarReveal();
  const reducedMotion = usePrefersReducedMotion();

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
      <FloatingParticles active={!reducedMotion} paused={Boolean(selectedCategory)} />
      <SoundControls />
      <ConfettiBurst trigger={reducedMotion ? 0 : confettiTrigger} />

      {/* Top padding drops the headline below the fixed sound controls until
          the screen is wide enough for the two to sit side by side */}
      <header className="relative z-10 w-full pt-14 md:pt-2 animate-[bounce-in_0.8s_ease-out]">
        <Greeting />
      </header>

      <main
        className="
          relative z-10 flex-1 w-full
          flex flex-col items-center justify-center
          max-w-lg sm:max-w-3xl lg:max-w-4xl
          gap-4 sm:gap-6 compact:gap-3
        "
      >
        <Jar isOpen={isOpen} onClick={handleJarClick} />

        {showMoods ? (
          <div className="animate-[bounce-in_0.5s_ease-out] w-full">
            <MoodGrid onSelect={setSelectedCategory} selectedId={selectedCategory?.id} />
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
