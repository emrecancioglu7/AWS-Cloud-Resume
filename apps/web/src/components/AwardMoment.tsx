import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useInView, useReducedMotion } from "framer-motion";
import { Trophy } from "lucide-react";
import { lazyScene } from "../scenes/lazyScene";
import { focusRing } from "../styles/focusRing";
import { canRender3D } from "../three/support";
import { Confetti } from "./Confetti";

const TrophyScene = lazyScene(() => import("../three/TrophyScene"));

// Spinning trophy above the awards list: confetti once on arrival, and again on every click.
export function AwardMoment({ label }: { label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isNear = useInView(ref, { once: true, margin: "400px 0px" });
  const isInView = useInView(ref, { once: true, amount: 0.8 });
  const [show3D, setShow3D] = useState(false);
  const [burst, setBurst] = useState<{ x: number; y: number } | null>(null);

  const celebrate = useCallback(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect && !prefersReducedMotion) setBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }, [prefersReducedMotion]);
  const handleDone = useCallback(() => setBurst(null), []);

  useEffect(() => {
    if (isNear && !prefersReducedMotion) setShow3D(canRender3D());
  }, [isNear, prefersReducedMotion]);
  useEffect(() => {
    if (isInView) celebrate();
  }, [isInView, celebrate]);

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        onClick={celebrate}
        className={`mb-6 flex h-56 w-full cursor-pointer items-center justify-center rounded-xl ${focusRing}`}
        style={{ background: "radial-gradient(closest-side, var(--color-accent-soft), transparent)" }}
      >
        {show3D ? (
          <Suspense fallback={null}>
            <TrophyScene />
          </Suspense>
        ) : (
          <Trophy size={96} strokeWidth={1.2} className="text-(--color-accent)" />
        )}
      </button>
      {burst && createPortal(<Confetti key={`${burst.x}-${burst.y}`} origin={burst} onDone={handleDone} />, document.body)}
    </>
  );
}
