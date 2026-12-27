import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useContent } from "../data/useContent";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { PillarScene, type PillarId } from "../scenes/PillarScene";
import { Stage } from "../scenes/Stage";
import { focusRing } from "../styles/focusRing";
import { Reveal } from "./Reveal";
import { StarSteps } from "./StarSteps";

// Three cards, each with a finished project told as STAR+X behind a button; one example is open at a time, under the
// whole row. Wide screens start with the first one open. On phones the cards lie side by side and are swiped, and an
// open example follows the card in the middle. `onPoint` tells which card is pointed at, for the words around the photo.
export function PillarCards({ onPoint }: { onPoint: (id: PillarId | null) => void }) {
  const { pillars, exampleLabel, pillarsTitle } = useContent().ui.about;
  const isWide = useMediaQuery("(min-width: 768px)");
  const isPrerender = typeof window === "undefined"; // crawlers read the first example too
  const [open, setOpen] = useState<PillarId | null>(isWide || isPrerender ? "field" : null);
  const [middle, setMiddle] = useState(0);
  const rowRef = useRef<HTMLUListElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId();
  const shown = pillars.find(({ id }) => id === open);

  function handleScroll() {
    const row = rowRef.current;
    if (!row || isWide) return;
    const way = row.scrollWidth - row.clientWidth;
    const index = way > 0 ? Math.round((row.scrollLeft / way) * (pillars.length - 1)) : 0;
    if (index === middle) return;
    setMiddle(index);
    if (open) setOpen(pillars[index].id);
  }

  function showCard(index: number) {
    const row = rowRef.current!;
    row.scrollTo({ left: (index / (pillars.length - 1)) * (row.scrollWidth - row.clientWidth), behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  return (
    <Reveal>
      <ul
        ref={rowRef}
        onScroll={handleScroll}
        aria-label={pillarsTitle}
        className="grid gap-4 max-md:-mx-6 max-md:snap-x max-md:snap-mandatory max-md:auto-cols-[86%] max-md:grid-flow-col max-md:gap-3 max-md:overflow-x-auto max-md:px-6 max-md:pb-2 max-md:[scrollbar-width:none] md:grid-cols-3"
      >
        {pillars.map(({ id, title, text, tags }) => {
          const isOpen = open === id;
          return (
            <li
              key={id}
              onPointerEnter={() => onPoint(id)}
              onPointerLeave={() => onPoint(null)}
              className={`flex snap-center flex-col rounded-2xl border bg-(--color-surface)/80 p-6 transition-colors ${isOpen ? "border-(--color-accent)" : "border-(--color-border) hover:border-(--color-accent)/50"}`}
            >
              <div aria-hidden="true">
                <Stage className="mb-5 h-24">{() => <PillarScene id={id} />}</Stage>
              </div>
              <h4 className="mb-2 font-heading text-lg font-semibold">{title}</h4>
              <p className="mb-4 text-sm text-(--color-text-muted)">{text}</p>
              <ul className="mb-4 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-(--color-surface-2) px-2.5 py-1 text-xs">{tag}</li>
                ))}
              </ul>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? `${baseId}-${id}` : undefined}
                aria-label={`${exampleLabel}: ${title}`}
                onClick={() => setOpen(isOpen ? null : id)}
                onFocus={() => onPoint(id)}
                onBlur={() => onPoint(null)}
                className={`mt-auto inline-flex min-h-11 cursor-pointer items-center gap-1.5 self-start rounded text-sm font-medium text-(--color-accent) ${focusRing}`}
              >
                {exampleLabel}
                <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </li>
          );
        })}
      </ul>
      {/* Where the swiped row stands */}
      <div className="mt-1 flex justify-center md:hidden">
        {pillars.map(({ id, title }, i) => (
          <button key={id} type="button" aria-label={title} aria-current={i === middle} onClick={() => showCard(i)} className={`group grid h-11 w-9 place-items-center rounded ${focusRing}`}>
            <span className={`h-1.5 rounded-full transition-all ${i === middle ? "w-6 bg-(--color-accent)" : "w-3 bg-(--color-text-muted)/50"}`} />
          </button>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {shown && (
          <motion.div
            key={shown.id}
            id={`${baseId}-${shown.id}`}
            role="region"
            aria-label={`${exampleLabel}: ${shown.title}`}
            className="overflow-hidden rounded-2xl border border-(--color-accent)/40 bg-(--color-accent-soft) md:mt-4"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            // The next example takes the place at once; two open panels would make the page jump
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: "easeOut" }}
          >
            <div className="p-6">
              <h5 className="mb-5 font-heading font-semibold">{shown.example.name}</h5>
              <StarSteps steps={shown.example.steps} metric={shown.example.metric} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reveal>
  );
}
