import { useCallback, useState } from "react";
import { useSound } from "./useSound";
import { useTimers } from "./useTimers";

/** Lets the lid finish lifting before the mood grid slides in. */
const MOODS_REVEAL_DELAY_MS = 600;

/**
 * Where the confetti should burst from: the top of the jar, where the lid
 * pops, with a reach that suits the screen (smaller on phones).
 */
function burstOriginFrom(element) {
  const rect = element?.getBoundingClientRect?.();
  if (!rect) return null;

  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height * 0.25,
    spread: Math.min(Math.max(shortSide * 0.35, 120), 260),
  };
}

/**
 * The jar's one-way opening sequence: first tap pops the lid and fires the
 * confetti, then the mood grid appears once the lid is out of the way. Later
 * taps just give a little click.
 *
 * @returns {{
 *   isOpen: boolean,
 *   showMoods: boolean,
 *   confettiTrigger: number,
 *   burstOrigin: { x: number, y: number, spread: number } | null,
 *   handleJarClick: (event?: { currentTarget: Element }) => void,
 * }} `confettiTrigger` becomes truthy once, when the jar opens.
 *   `handleJarClick` only changes identity when the jar opens, so the
 *   memoised Jar stays stable while modals open and close.
 */
export function useJarReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [showMoods, setShowMoods] = useState(false);
  const [burstOrigin, setBurstOrigin] = useState(null);
  const { setTimer } = useTimers();
  const { play } = useSound();

  const handleJarClick = useCallback(
    (event) => {
      if (isOpen) {
        play("tap");
        return;
      }

      play("jarOpen");
      setBurstOrigin(burstOriginFrom(event?.currentTarget));
      setIsOpen(true);
      setTimer(() => setShowMoods(true), MOODS_REVEAL_DELAY_MS);
    },
    [isOpen, play, setTimer],
  );

  return { isOpen, showMoods, confettiTrigger: isOpen ? 1 : 0, burstOrigin, handleJarClick };
}
