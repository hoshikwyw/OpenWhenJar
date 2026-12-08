import { useEffect, useRef, useState } from "react";
import { duckAmbient } from "@/audio/engine";
import { useSound } from "@/hooks/useSound";
import { randomBetween } from "@/lib/random";
import { assetUrl } from "@/lib/assetUrl";
import { warnMissing } from "@/lib/warnMissing";
import { PlayPauseIcon } from "@/components/ui/icons";

/**
 * Bar heights for the waveform, in px.
 *
 * Fixed at module load: these used to be randomised during render, so the
 * whole waveform reshuffled every time playback was toggled.
 */
const WAVEFORM_BARS = Array.from({ length: 32 }, (_, i) => randomBetween(i + 1, 6, 24));

/** 75 → "1:15". */
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/**
 * Play/pause control for a recorded voice note. The waveform fills in as the
 * recording plays, so it doubles as the progress bar.
 *
 * Give it a `key` per message: a fresh instance per recording means playback
 * state can never carry over from the previous one.
 */
export default function VoiceNote({ src }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(NaN);
  // A file that will not load hides the player, as a missing photo does,
  // rather than leaving a play button that does nothing.
  const [failed, setFailed] = useState(false);
  const audioRef = useRef(null);
  const { play } = useSound();

  // Stop the recording when the note goes away (shuffle or modal close),
  // and bring the ambient sound back up if it was playing under it.
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      duckAmbient(false);
    };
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

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleError = () => {
    warnMissing("Voice note", src);
    setFailed(true);
  };

  if (failed) return null;

  const progress = duration > 0 ? currentTime / duration : 0;
  const playedBars = Math.round(progress * WAVEFORM_BARS.length);
  // Before playback starts, show how long the note is; during it, how far in.
  // Nothing until the file reports its length, rather than a misleading 0:00.
  const hasDuration = Number.isFinite(duration);
  const timeLabel = !hasDuration ? null : currentTime > 0 ? `${formatTime(currentTime)} / ${formatTime(duration)}` : formatTime(duration);

  return (
    <div className="flex items-center gap-3 cramped:gap-[10px] rounded-2xl border border-gold/20 bg-cream p-3 cramped:p-[10px] shadow-soft [--ring-surface:var(--color-cream)]">
      {/* Plum, not blush: a white icon on blush was about 1.6:1 and hard to see */}
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "အသံစာကို ခဏရပ်ရန်" : "အသံစာကို ဖွင့်ရန်"}
        className="
          w-11 h-11 cramped:size-[44px] cramped:[&>svg]:size-[18px] shrink-0 rounded-full bg-plum text-white shadow-soft
          flex items-center justify-center
          transition-[background-color,transform] duration-200 ease-smooth
          hover:bg-plum-deep active:scale-95 focus-ring focus-ring-offset
        "
      >
        <PlayPauseIcon playing={isPlaying} size="1.125rem" />
      </button>

      <div className="flex-1 min-w-0">
        {/* Wraps rather than truncating (with large text it shrank to "🎤 ."),
            and the time drops below it when both do not fit */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <p className="min-w-0 font-body text-[0.8125rem] leading-normal text-ink-soft">🎤 ကိုယ့်ဆီက အသံစာ</p>
          {timeLabel && (
            <span className="ml-auto shrink-0 whitespace-nowrap font-body text-xs text-ink-soft tabular-nums">{timeLabel}</span>
          )}
        </div>
        {/* The waveform spans the row and fills from the left as it plays.
            Bars are capped in width and spread out, so they stay slim in the
            wider modal on desktop. */}
        <div className="flex items-center justify-between gap-[2px] h-6 mt-1" aria-hidden="true">
          {WAVEFORM_BARS.map((height, i) => (
            <div
              key={i}
              className={`flex-1 max-w-1 rounded-full transition-colors duration-300 ${
                i < playedBars ? "bg-dusty-rose" : "bg-dusty-rose/30"
              }`}
              style={{ height: `${height}px` }}
            />
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={assetUrl(src)}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={handleEnded}
        onError={handleError}
        // Rain or music turns down while the voice plays, so it is heard
        onPlay={() => duckAmbient(true)}
        onPause={() => duckAmbient(false)}
      />
    </div>
  );
}
