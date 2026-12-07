import { useCallback, useEffect, useRef, useState } from "react";
import { startAmbient } from "../audio/ambient";

/**
 * Owns the one ambient bed that may play at a time.
 *
 * @returns {{
 *   activeId: string | null,
 *   toggle: (id: string) => boolean,
 *   stop: () => void,
 * }} `toggle` starts `id`, or stops it if it is already playing, and returns
 *   whether something is now playing.
 */
export function useAmbientSound() {
  const [activeId, setActiveId] = useState(null);
  const handleRef = useRef(null);

  const stopCurrent = () => {
    handleRef.current?.stop();
    handleRef.current = null;
  };

  const stop = useCallback(() => {
    stopCurrent();
    setActiveId(null);
  }, []);

  const toggle = useCallback(
    (id) => {
      stopCurrent();

      if (activeId === id) {
        setActiveId(null);
        return false;
      }

      handleRef.current = startAmbient(id);
      setActiveId(id);
      return true;
    },
    [activeId],
  );

  // Tear the audio graph down if the owner ever unmounts.
  useEffect(() => stopCurrent, []);

  return { activeId, toggle, stop };
}
