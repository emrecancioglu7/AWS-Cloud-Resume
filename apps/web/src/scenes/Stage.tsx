import { Suspense, useRef, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { PauseButton } from "./PauseButton";
import { usePlayback } from "./usePlayback";

type StageProps = {
  /** Describes a purely decorative scene as one image. Leave out for scenes with their own controls. */
  label?: string;
  /** Adds a pause button in the bottom right corner; not for stages with a `label`. */
  isPausable?: boolean;
  className?: string;
  children: (playing: boolean) => ReactNode;
};

// Holds the space for an animated scene, mounts it shortly before it scrolls into view and tells it
// to pause while off-screen. Nothing renders server-side, so the scenes' sample values never reach
// the prerendered HTML that crawlers index.
export function Stage({ label, isPausable = false, className = "", children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isNear = useInView(ref, { once: true, margin: "300px 0px" });
  const { playing, isPaused, toggle } = usePlayback(ref);

  return (
    <div
      ref={ref}
      role={label ? "img" : undefined}
      aria-label={label}
      data-playing={playing}
      className={`scene ${isPausable ? "relative" : ""} ${className}`}
    >
      {isNear && <Suspense fallback={null}>{children(playing)}</Suspense>}
      {isPausable && <PauseButton isPaused={isPaused} onClick={toggle} className="absolute right-3 bottom-3 z-10" />}
    </div>
  );
}
