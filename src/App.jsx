import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudioUnlock, useSound } from './hooks/useSound'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import Greeting from './components/Greeting'
import JarSvg from './components/JarSvg'
import MoodTags from './components/MoodTags'
import MessageModal from './components/MessageModal'
import AmbientToggle from './components/AmbientToggle'
import HeartPing from './components/HeartPing'
import Countdown from './components/Countdown'
import FloatingParticles from './components/FloatingParticles'
import ConfettiBurst from './components/ConfettiBurst'
import SoundToggle from './components/SoundToggle'

/** Lets the lid finish lifting before the mood grid slides in. */
const MOODS_REVEAL_DELAY_MS = 600

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [jarOpen, setJarOpen] = useState(false)
  const [showMoods, setShowMoods] = useState(false)
  const [confettiKey, setConfettiKey] = useState(0)

  const revealTimerRef = useRef(null)
  const { play } = useSound()
  const reducedMotion = usePrefersReducedMotion()

  useAudioUnlock()

  useEffect(() => () => clearTimeout(revealTimerRef.current), [])

  // Stable so the modal's focus-trap effect does not re-run on every render.
  const handleCloseModal = useCallback(() => setSelectedCategory(null), [])

  const handleJarClick = () => {
    if (jarOpen) {
      play('tap')
      return
    }

    play('jarOpen')
    setJarOpen(true)
    setConfettiKey((key) => key + 1)
    revealTimerRef.current = setTimeout(() => setShowMoods(true), MOODS_REVEAL_DELAY_MS)
  }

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
      <FloatingParticles active={!reducedMotion} />

      {/* Sound controls — one pill rather than two loose circles, kept clear
          of notches and rounded corners */}
      <div
        className="
          fixed z-40 flex items-center gap-0.5 p-1
          rounded-full bg-white/70 backdrop-blur-md
          border border-white/70 shadow-soft
          top-[max(1rem,env(safe-area-inset-top))]
          right-[max(1rem,env(safe-area-inset-right))]
        "
      >
        <SoundToggle />
        <span className="w-px h-5 bg-blush/25" aria-hidden="true" />
        <AmbientToggle />
      </div>

      <ConfettiBurst trigger={reducedMotion ? 0 : confettiKey} />

      {/* Top padding clears the fixed sound controls on narrow screens */}
      <header className="relative z-10 w-full pt-12 sm:pt-2 animate-[bounce-in_0.8s_ease-out]">
        <Greeting />
      </header>

      <main className="
        relative z-10 flex-1 w-full
        flex flex-col items-center justify-center
        max-w-lg lg:max-w-4xl
        gap-4 sm:gap-6 compact:gap-3
      ">
        {/* The jar keeps a soft breathing glow once it has been opened */}
        <div
          className="transition-all duration-700"
          style={{ animation: jarOpen ? 'jar-breathe 3s ease-in-out infinite' : 'none' }}
        >
          <JarSvg isGlowing={jarOpen} isOpen={jarOpen} onClick={handleJarClick} />
        </div>

        {!showMoods && (
          <p className="animate-[fade-in_2s_ease-out] text-center">
            <span
              className="
                inline-flex items-center gap-2 rounded-full
                border border-white/70 bg-white/50 px-4 py-1.5
                font-body text-sm text-taupe shadow-soft backdrop-blur-sm
                animate-[float_3s_ease-in-out_infinite]
              "
            >
              <span aria-hidden="true">👆</span>
              Tap the jar to open it
            </span>
          </p>
        )}

        {showMoods && (
          <div className="animate-[bounce-in_0.5s_ease-out] w-full">
            <MoodTags onSelect={setSelectedCategory} selectedId={selectedCategory?.id} />
          </div>
        )}

        <Countdown />

        <div className="pb-4 sm:pb-6">
          <HeartPing />
        </div>
      </main>

      {selectedCategory && (
        <MessageModal
          key={selectedCategory.id}
          category={selectedCategory}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default App
