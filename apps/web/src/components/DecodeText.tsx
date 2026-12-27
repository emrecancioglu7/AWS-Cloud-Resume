import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const GLYPHS = "01<>/#*+=[]";
const DURATION_MS = 1100;
const FRAME_MS = 45;

// Headline that decodes itself letter by letter, once, on scrolling into view. Scrambled letters
// are an overlay on the real (transparent) ones, so the layout never shifts and assistive tech
// and crawlers always get the plain text.
export function DecodeText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const prefersReducedMotion = useReducedMotion();
  const [resolved, setResolved] = useState<number | null>(null); // letters already decoded; null = plain text
  const length = useRef(text.length);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;
    const start = performance.now();
    const id = setInterval(() => {
      const progress = (performance.now() - start) / DURATION_MS;
      if (progress >= 1) clearInterval(id);
      setResolved(progress >= 1 ? null : Math.floor(progress * length.current));
    }, FRAME_MS);
    return () => {
      clearInterval(id);
      setResolved(null);
    };
  }, [isInView, prefersReducedMotion]);

  let offset = 0;
  return (
    <span ref={ref}>
      {resolved === null
        ? text
        : text.split(/( )/).map((word, i) => {
            const start = offset;
            offset += word.length;
            if (word === " " || start + word.length <= resolved) return word;
            const shown = [...word].map((c, k) => (start + k < resolved ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
            return (
              <span key={i} className="relative">
                <span className="opacity-0">{word}</span>
                <span aria-hidden="true" className="absolute left-0 top-0 whitespace-nowrap text-(--color-accent)">
                  {shown}
                </span>
              </span>
            );
          })}
    </span>
  );
}
