import { useEffect, useState } from "react";

/** The section in view. `page` is the address: the menu outlives a change of page, so the sections have to be looked up again. */
export function useScrollSpy(ids: readonly string[], page = "") {
  const [activeId, setActiveId] = useState<string>(ids[0]);

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const ratios = new Map<string, number>(elements.map((el) => [el.id, 0]));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestId: string | null = null;
        let bestRatio = 0;
        for (const [id, ratio] of ratios) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        // Between two of them (a section that is not in the menu): the last one that was scrolled past
        bestId ??= elements.findLast((el) => el.getBoundingClientRect().top < window.innerHeight / 2)?.id ?? null;
        if (bestId) setActiveId(bestId);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "-15% 0px -35% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(","), page]);

  return activeId;
}
