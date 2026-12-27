import { useEffect, useRef, useState } from "react";
import { lookAt } from "./orbLight";

export type Spot = { to: string; key: number };

const FIND_MS = 5000; // a page that still loads
const STILL_MS = 180; // no movement for that long: the scrolling is over
const SHOW_MS = 2800; // as long as .chat-spot
const EDGE = 6;

/** The thing itself on the page: the card of a section, or the title of a page */
function findTarget(to: string) {
  const [path, id] = to.split("#");
  if (window.location.pathname.replace(/(.)\/$/, "$1") !== path) return null;
  if (!id) return document.querySelector<HTMLElement>("main h1");
  const section = document.getElementById(id);
  return section && (section.querySelector<HTMLElement>("[data-spot]") ?? section.querySelector<HTMLElement>(".scene") ?? section);
}

/** Shows the place that a link of the assistant leads to: waits until the page has arrived there, then puts a frame
    of light around it for a moment, and the light of the orb leans towards it. */
export function Spotlight({ spot, onDone }: { spot: Spot; onDone: () => void }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isShown, setIsShown] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const start = performance.now();
    let request = 0;
    let lastTop = NaN;
    let stillSince = start;
    let shownAt = 0;
    let hasHelped = false;

    const step = (now: number) => {
      request = requestAnimationFrame(step);
      const target = findTarget(spot.to);
      if (!target) {
        if (now - start > FIND_MS) done.current();
        return;
      }
      const box = target.getBoundingClientRect();
      if (Math.abs(box.top - lastTop) > 1 || Number.isNaN(lastTop)) stillSince = now;
      lastTop = box.top;
      const height = window.innerHeight;

      if (!shownAt) {
        if (now - stillSince < STILL_MS && now - start < FIND_MS) return;
        const isOutside = box.top > height - 120 || box.bottom < 120;
        // A link to the section that the address already names does not scroll by itself
        if (isOutside && !hasHelped) {
          hasHelped = true;
          stillSince = now;
          target.scrollIntoView({ block: box.height > height ? "start" : "center" });
          return;
        }
        if (isOutside) return done.current();
        shownAt = now;
        setIsShown(true);
      }
      if (now - shownAt > SHOW_MS) return done.current();

      const top = Math.max(box.top - 10, EDGE);
      const bottom = Math.min(box.bottom + 10, height - EDGE);
      const left = Math.max(box.left - 10, EDGE);
      const right = Math.min(box.right + 10, document.documentElement.clientWidth - EDGE);
      Object.assign(frameRef.current!.style, { top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${Math.max(bottom - top, 0)}px` });
      lookAt((left + right) / 2, (top + bottom) / 2);
    };
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [spot]);

  return <div ref={frameRef} aria-hidden="true" className={`pointer-events-none fixed z-30 rounded-2xl border-2 border-(--color-accent) ${isShown ? "chat-spot" : "opacity-0"}`} />;
}
