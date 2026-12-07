import { useEffect } from "react";

/**
 * Calls `onDismiss` when the user clicks outside `containerRef` or presses
 * Escape — the usual way to close a popover. Listens only while `active`.
 *
 * @param {React.RefObject<HTMLElement>} containerRef
 * @param {boolean} active
 * @param {() => void} onDismiss
 */
export function useDismiss(containerRef, active, onDismiss) {
  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) onDismiss();
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onDismiss();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [containerRef, active, onDismiss]);
}
