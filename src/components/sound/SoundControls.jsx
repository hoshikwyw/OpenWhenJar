import AmbientMenu from "./AmbientMenu";
import SoundToggle from "./SoundToggle";

/**
 * Mute switch and ambient picker, pinned top-right as one pill rather than
 * two loose circles, and kept clear of notches and rounded screen corners.
 *
 * `--scrollbar-shift` is set by useModalA11y while a modal locks scrolling,
 * so this fixed element does not jump sideways when the scrollbar goes.
 *
 * With very large text on a narrow phone (cramped) the pill keeps px sizes:
 * at rem sizes it grew to 250px wide and covered the page as it floated.
 * The buttons stay 44px, a full touch target.
 */
export default function SoundControls() {
  // A landmark of its own, so screen reader users can jump to it like the
  // header and main content.
  return (
    <aside
      aria-label="အသံ"
      className="
        fixed z-40 flex items-center gap-0.5 p-1 cramped:p-[4px]
        rounded-full bg-white/70 backdrop-blur-md
        border border-white/70 shadow-soft
        dark:bg-white/8 dark:border-white/12
        top-[max(1rem,env(safe-area-inset-top))]
        right-[calc(max(1rem,env(safe-area-inset-right))_+_var(--scrollbar-shift,0px))]
        cramped:top-[max(12px,env(safe-area-inset-top))]
        cramped:right-[calc(max(12px,env(safe-area-inset-right))_+_var(--scrollbar-shift,0px))]
      "
    >
      <SoundToggle />
      <span className="w-px h-5 cramped:h-[20px] bg-blush/25" aria-hidden="true" />
      <AmbientMenu />
    </aside>
  );
}
