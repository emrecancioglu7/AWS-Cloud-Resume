import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";

export function PauseButton({ isPaused, onClick, className = "" }: { isPaused: boolean; onClick: () => void; className?: string }) {
  const { ui } = useContent();
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null; // nothing is moving

  return (
    <button
      type="button"
      aria-label={isPaused ? ui.scenes.play : ui.scenes.pause}
      onClick={onClick}
      className={`touch-target flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-(--color-border) bg-(--color-surface-2) text-(--color-text-muted) hover:text-(--color-accent) ${focusRing} ${className}`}
    >
      {isPaused ? <Play size={15} /> : <Pause size={15} />}
    </button>
  );
}
