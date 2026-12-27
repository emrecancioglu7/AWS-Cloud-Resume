import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

const MIN_ROOM = 16; // px left over around the card
const PHONE_TOP = 56; // px kept free for the menu button, which lies over the page there
const SKIP_LINK = 32; // px, height of SkipSection. Always counted, or the card would fit only without it
const HOLD = 0.3; // window heights the finished story stays before the card lets go
const JUMP_MS = 1500;

type PinnedScrollOptions = {
  /** Height of the track in window heights, without HOLD: how long the story is */
  screens: number;
  isAllowed?: boolean;
  /** `isJump` while the page scrolls by itself to a place the visitor picked */
  onScroll: (progress: number, isJump: boolean) => void;
};

// Keeps a card in place while scrolling tells its story. Only if the whole card fits into the window:
// otherwise, and with reduced motion, `isPinned` is false and the card has to go on by itself.
export function usePinnedScroll({ screens, isAllowed = true, onScroll }: PinnedScrollOptions) {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [space, setSpace] = useState<{ top: number; room: number } | null>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const storyEnd = (screens - 1) / (screens - 1 + HOLD);
  const isPinned = isAllowed && !prefersReducedMotion && space !== null;

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => {
      const top = window.innerWidth < 1024 ? PHONE_TOP : 0;
      const room = document.documentElement.clientHeight - top - card.offsetHeight - SKIP_LINK;
      setSpace((now) => (room < MIN_ROOM ? null : now?.room === room && now.top === top ? now : { top, room }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const jump = useRef<{ to: number; until: number } | null>(null);
  useEffect(() => {
    // The visitor takes over
    const stop = () => void (jump.current = null);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (scrolled) => {
    if (!isPinned) return;
    const progress = Math.min(scrolled / storyEnd, 1);
    if (jump.current && performance.now() > jump.current.until) jump.current = null;
    onScroll(progress, jump.current !== null);
    if (jump.current && Math.abs(progress - jump.current.to) < 0.002) jump.current = null;
  });

  function goTo(progress: number) {
    const track = trackRef.current;
    if (!isPinned || !track) return;
    jump.current = { to: progress, until: performance.now() + JUMP_MS };
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + progress * storyEnd * (track.offsetHeight - window.innerHeight), behavior: "smooth" });
  }

  // The negative margins take back the empty space around the centered card
  const trackStyle: CSSProperties | undefined = isPinned ? { height: `${(screens + HOLD) * 100}svh`, marginTop: -(space.top + space.room / 2), marginBottom: -space.room / 2 } : undefined;
  const frameStyle: CSSProperties | undefined = isPinned ? { position: "sticky", top: 0, height: "100svh", paddingTop: space.top, display: "flex", flexDirection: "column", justifyContent: "center" } : undefined;
  return { trackRef, cardRef, isPinned, goTo, trackStyle, frameStyle };
}
