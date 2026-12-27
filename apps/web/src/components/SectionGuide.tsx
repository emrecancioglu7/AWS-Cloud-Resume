import { useEffect, useRef, useState } from "react";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";

/** A thin line at the right edge of wide screens: every section is a dot, the line fills up to where the visitor is.
    Pointing at a dot shows the section's name. Phones have the bar at the top instead. */
export function SectionGuide() {
  const { ui } = useContent();
  const approach = ui.approach.title as string;
  // The menu's sections, with the two that are not in the menu in their place on the page. The menu calls
  // approach and layers together "Method"; here each has its own title.
  const sections = ui.nav.links.flatMap(({ href, label }) => [
    { id: href.slice(1), label: href === "#approach" ? approach : (label as string) },
    ...(href === "#approach" ? [{ id: "layers", label: ui.layers.title as string }] : []),
    ...(href === "#services" ? [{ id: "faq", label: ui.faq.title as string }] : []),
  ]);
  const ids = sections.map(({ id }) => id).join();
  const fillRef = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    const elements = ids.split(",").map((id) => document.getElementById(id));
    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      const index = Math.max(elements.findLastIndex((element) => element && element.getBoundingClientRect().top <= middle), 0);
      const box = elements[index]?.getBoundingClientRect();
      const inside = box?.height ? Math.min(Math.max((middle - box.top) / box.height, 0), 1) : 0;
      const isAtEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      fillRef.current!.style.transform = `scaleY(${isAtEnd ? 1 : Math.min((index + inside) / (elements.length - 1), 1)})`;
      setCurrent(index);
    };
    const onScroll = () => void (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return (
    // The hero has its own controls at this edge
    <nav aria-label={ui.nav.sections} className={`fixed top-1/2 right-0 z-30 -translate-y-1/2 transition-[opacity,visibility] duration-300 max-lg:hidden ${current === 0 ? "invisible opacity-0" : ""}`}>
      <span aria-hidden="true" className="absolute inset-y-3.5 right-[0.6875rem] w-0.5 rounded-full bg-(--color-scene-line)">
        <span ref={fillRef} className="block h-full origin-top rounded-full bg-(--color-accent)" style={{ transform: "scaleY(0)" }} />
      </span>
      <ol>
        {sections.map(({ id, label }, i) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={i === current ? "true" : undefined} className={`group relative flex h-7 w-6 items-center justify-center rounded ${focusRing}`}>
              <span aria-hidden="true" className={`rounded-full border-2 transition-all group-hover:scale-125 ${i === current ? "size-3 border-(--color-accent) bg-(--color-bg)" : i < current ? "size-2 border-(--color-accent) bg-(--color-accent)" : "size-2 border-(--color-text-muted) bg-(--color-bg)"}`} />
              <span className="pointer-events-none absolute right-full mr-1.5 rounded-lg border border-(--color-border) bg-(--color-surface) px-2.5 py-1 text-xs font-medium whitespace-nowrap opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {label}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
