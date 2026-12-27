import { useCallback, useState, type RefObject } from "react";
import { useInView } from "framer-motion";

// A scene plays while it is on screen, unless the visitor paused it.
export function usePlayback(ref: RefObject<HTMLElement | null>) {
  const isVisible = useInView(ref, { amount: 0.25 });
  const [isPaused, setIsPaused] = useState(false);
  const toggle = useCallback(() => setIsPaused((p) => !p), []);
  const pause = useCallback(() => setIsPaused(true), []);
  return { playing: isVisible && !isPaused, isPaused, toggle, pause };
}
