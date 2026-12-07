import { useSyncExternalStore } from "react";
import { currentPeriod, onPeriodChange } from "@/lib/timeOfDay";

/** The part of the day (see lib/timeOfDay), re-rendering when it changes. */
export function usePeriod() {
  return useSyncExternalStore(onPeriodChange, currentPeriod);
}
