import AmbientMenu from "./AmbientMenu";
import SoundToggle from "./SoundToggle";

/**
 * Mute switch and ambient picker, pinned top-right as one pill rather than
 * two loose circles, and kept clear of notches and rounded screen corners.
 *
 * `--scrollbar-shift` is set by useModalA11y while a modal locks scrolling,
 * so this fixed element does not jump sideways when the scrollbar goes.
 */
export default function SoundControls() {
  // A landmark of its own, so screen reader users can jump to it like the
  // header and main content.
  return (
    <aside
      aria-label="Sound"
      className="
        fixed z-40 flex items-center gap-0.5 p-1
        rounded-full bg-white/70 backdrop-blur-md
        border border-white/70 shadow-soft
        dark:bg-white/8 dark:border-white/12
        top-[max(1rem,env(safe-area-inset-top))]
        right-[calc(max(1rem,env(safe-area-inset-right))_+_var(--scrollbar-shift,0px))]
      "
    >
      <SoundToggle />
      <span className="w-px h-5 bg-blush/25" aria-hidden="true" />
      <AmbientMenu />
    </aside>
  );
}
