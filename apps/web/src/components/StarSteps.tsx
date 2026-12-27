import { useContent } from "../data/useContent";
import { STAR_X } from "../data/starX";
import { CountUpMetric } from "./AnimatedMetrics";

const RESULT = 3; // the step whose text continues `metric`

/** A project told as STAR+X: situation, target, action, result and what makes the result last. Side by side on wide screens. */
export function StarSteps({ steps, metric }: { steps: readonly string[]; metric?: string }) {
  const { exampleSteps } = useContent().ui.about;
  return (
    <ol className="grid gap-5 xl:grid-cols-5">
      {steps.map((step, i) => (
        <li key={step} className="grid content-start gap-x-4 gap-y-2 sm:grid-cols-[11rem_1fr] xl:grid-cols-1">
          <span className="flex items-center gap-2 self-start text-sm font-semibold text-(--color-accent)">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-(--color-accent)/50 text-xs">
              {STAR_X[i]}
            </span>
            {exampleSteps[i]}
          </span>
          <span className="text-sm leading-relaxed text-(--color-text)">
            {i === RESULT && metric && (
              <span className="mr-1.5 font-heading text-2xl leading-none">
                <CountUpMetric value={metric} />
              </span>
            )}
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
