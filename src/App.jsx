import { useCallback, useEffect, useRef, useState } from 'react'
import { useAudioUnlock, useSound } from './hooks/useSound'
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
    <div className="min-h-screen bg-cream flex flex-col items-center justify-start py-6 px-4 relative overflow-x-hidden">
      <FloatingParticles active />

      {/* Sound controls */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <SoundToggle />
        <AmbientToggle />
      </div>

      <ConfettiBurst trigger={confettiKey} />

      <header className="animate-[bounce-in_0.8s_ease-out] relative z-10">
        <Greeting />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-6 w-full max-w-lg relative z-10">
        {/* The jar keeps a soft breathing glow once it has been opened */}
        <div
          className="transition-all duration-700"
          style={{ animation: jarOpen ? 'jar-breathe 3s ease-in-out infinite' : 'none' }}
        >
          <JarSvg isGlowing={jarOpen} isOpen={jarOpen} onClick={handleJarClick} />
        </div>

        {!showMoods && (
          <p className="font-body text-sm text-taupe text-center animate-[fade-in_2s_ease-out]">
            <span className="inline-block animate-[float_3s_ease-in-out_infinite]">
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

        <div className="pb-6">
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
