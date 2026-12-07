import { useCallback, useState } from "react";
import { useSound } from "./useSound";
import { useTimers } from "./useTimers";

/** Lets the lid finish lifting before the mood grid slides in. */
const MOODS_REVEAL_DELAY_MS = 600;

/**
 * The jar's one-way opening sequence: first tap pops the lid and fires the
 * confetti, then the mood grid appears once the lid is out of the way. Later
 * taps just give a little click.
 *
 * @returns {{
 *   isOpen: boolean,
 *   showMoods: boolean,
 *   confettiTrigger: number,
 *   handleJarClick: () => void,
 * }} `confettiTrigger` becomes truthy once, when the jar opens.
 *   `handleJarClick` only changes identity when the jar opens, so the
 *   memoised Jar stays stable while modals open and close.
 */
export function useJarReveal() {
  const [isOpen, setIsOpen] = useState(false);
  const [showMoods, setShowMoods] = useState(false);
  const { setTimer } = useTimers();
  const { play } = useSound();

  const handleJarClick = useCallback(() => {
    if (isOpen) {
      play("tap");
      return;
    }

    play("jarOpen");
    setIsOpen(true);
    setTimer(() => setShowMoods(true), MOODS_REVEAL_DELAY_MS);
  }, [isOpen, play, setTimer]);

  return { isOpen, showMoods, confettiTrigger: isOpen ? 1 : 0, handleJarClick };
}
