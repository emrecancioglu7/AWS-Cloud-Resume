import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

// Loops through timed phases while `playing`. The last phase must be the scene's finished picture:
// it is what visitors who prefer reduced motion see, without any looping.
// `durations` must be a stable (module-level) array.
export function usePhase(durations: readonly number[], playing: boolean) {
  const prefersReducedMotion = useReducedMotion();
  const [tick, setTick] = useState(0);
  const phase = tick % durations.length;

  useEffect(() => {
    if (!playing || prefersReducedMotion) return;
    const id = setTimeout(() => setTick((t) => t + 1), durations[phase]);
    return () => clearTimeout(id);
  }, [durations, phase, playing, prefersReducedMotion, tick]);

  if (prefersReducedMotion) return { phase: durations.length - 1, cycle: 0 };
  return { phase, cycle: Math.floor(tick / durations.length) };
}
