import type { CSSProperties } from "react";
import { STAR_X } from "../data/starX";
import { useContent } from "../data/useContent";

/** The five steps every project follows. `heading` is the level of the step titles. */
export function ProcessSteps({ heading: Heading }: { heading: "h3" | "h4" }) {
  const { process } = useContent().ui.services;
  return (
    <ol className="grid gap-6 md:grid-cols-5">
      {process.map((step, i) => (
        <li key={step.title} className="relative max-md:pl-14">
          {i < process.length - 1 && (
            <span aria-hidden="true" className="process-line absolute top-5 -right-3 left-13 h-0.5 bg-(--color-scene-line) max-md:hidden" style={{ "--signal-delay": `${i * 0.95}s` } as CSSProperties} />
          )}
          <span className="flex size-10 items-center justify-center rounded-full border border-(--color-accent) bg-(--color-accent-soft) font-heading font-semibold text-(--color-accent) max-md:absolute max-md:top-0 max-md:left-0">
            <span aria-hidden="true">{STAR_X[i]}</span>
          </span>
          <Heading className="font-heading font-semibold md:mt-3">{step.title}</Heading>
          <p className="mt-1 text-sm text-(--color-text-muted)">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
