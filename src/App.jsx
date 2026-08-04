import { useState } from 'react'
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

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [jarOpen, setJarOpen] = useState(false)
  const [showMoods, setShowMoods] = useState(false)
  const [confettiKey, setConfettiKey] = useState(0)
  const { play } = useSound()

  useAudioUnlock()

  const handleJarClick = () => {
    if (jarOpen) {
      play('tap')
      return
    }

    play('jarOpen')
    setJarOpen(true)
    setConfettiKey((k) => k + 1)
    setTimeout(() => setShowMoods(true), 600)
  }

  const handleMoodSelect = (category) => {
    setSelectedCategory(category)
  }

  const handleCloseModal = () => {
    setSelectedCategory(null)
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-start py-6 px-4 relative overflow-x-hidden">
      {/* Background floating hearts & sparkles */}
      <FloatingParticles active />

      {/* Sound controls */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <SoundToggle />
        <AmbientToggle />
      </div>

      <ConfettiBurst trigger={confettiKey} />

      <div className="animate-[bounce-in_0.8s_ease-out] relative z-10">
        <Greeting />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6 w-full max-w-lg relative z-10">
        {/* Jar with breathing glow after open */}
        <div
          className="transition-all duration-700"
          style={{
            animation: jarOpen ? 'jar-breathe 3s ease-in-out infinite' : 'none',
          }}
        >
          <JarSvg
            isGlowing={jarOpen}
            isOpen={jarOpen}
            onClick={handleJarClick}
          />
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
            <MoodTags
              onSelect={handleMoodSelect}
              selectedId={selectedCategory?.id}
            />
          </div>
        )}

        <Countdown />

        <div className="pb-6">
          <HeartPing />
        </div>
      </div>

      {selectedCategory && (
        <MessageModal
          category={selectedCategory}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default App
