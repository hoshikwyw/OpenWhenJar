import { useEffect, useRef, useState } from "react";
import { useSound } from "@/hooks/useSound";
import { randomBetween } from "@/lib/random";
import { PlayPauseIcon } from "@/components/ui/icons";

/**
 * Bar heights for the waveform.
 *
 * Fixed at module load: these used to be randomised during render, so the
 * whole waveform reshuffled every time playback was toggled.
 */
const WAVEFORM_BARS = Array.from({ length: 20 }, (_, i) => randomBetween(i + 1, 8, 24));

/**
 * Play/pause control for a recorded voice note.
 *
 * Give it a `key` per message: a fresh instance per recording means playback
 * state can never carry over from the previous one.
 */
export default function VoiceNote({ src }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const { play } = useSound();

  // Stop the recording when the note goes away (shuffle or modal close).
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;

    play("tap");
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      // play() rejects if the browser blocks it — keep the icon truthful.
      audio.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false),
      );
    }
  };

  return (
    <div className="flex items-center gap-3 bg-cream rounded-xl p-3">
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "Pause voice note" : "Play voice note"}
        className="w-10 h-10 shrink-0 rounded-full bg-blush flex items-center justify-center text-white transition-colors hover:bg-dusty-rose focus-ring"
      >
        <PlayPauseIcon playing={isPlaying} />
      </button>

      <div className="flex-1 min-w-0">
        <p className="font-body text-xs text-ink-soft">🎤 Voice note from me</p>
        <div className="flex gap-0.5 mt-1" aria-hidden="true">
          {WAVEFORM_BARS.map((height, i) => (
            <div
              key={i}
              className="w-1 rounded-full bg-blush/60 transition-opacity duration-300"
              style={{ height: `${height}px`, opacity: isPlaying ? 1 : 0.5 }}
            />
          ))}
        </div>
      </div>

      <audio ref={audioRef} src={src} onEnded={() => setIsPlaying(false)} />
    </div>
  );
}
