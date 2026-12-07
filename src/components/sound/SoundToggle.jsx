import { useSound } from "@/hooks/useSound";
import { SpeakerIcon } from "@/components/ui/icons";

/**
 * Global mute switch. Silences UI effects and ambient beds together by
 * ramping the shared master gain, and remembers the choice across visits.
 */
export default function SoundToggle() {
  const { muted, toggleMuted } = useSound();

  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-pressed={muted}
      aria-label={muted ? "အသံဖွင့်ရန်" : "အသံပိတ်ရန်"}
      title={muted ? "အသံဖွင့်ရန်" : "အသံပိတ်ရန်"}
      className={`
        w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 cramped:size-[44px] cramped:[&>svg]:size-[20px] rounded-full
        ${muted ? "text-ink-soft dark:text-moon-soft" : "text-plum dark:text-moon"}
        flex items-center justify-center
        transition-[transform,background-color,color] duration-200
        hover:bg-blush/15 active:scale-90
        focus-ring
      `}
    >
      <SpeakerIcon muted={muted} />
    </button>
  );
}
