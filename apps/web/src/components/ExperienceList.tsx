import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useContent } from "../data/useContent";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import type { JourneySceneName } from "../scenes/text";
import { focusRing, focusRingInset } from "../styles/focusRing";
import { AnimatedMetrics, CountUpMetric } from "./AnimatedMetrics";
import { StarSteps } from "./StarSteps";
import { Timeline, TimelineItem } from "./Timeline";

const JourneyScene = lazyScene(() => import("../scenes/JourneyScene"));

type Job = {
  title: string;
  date: string;
  company: string;
  summary: string;
  scene: JourneySceneName;
  results: readonly { value: string; label: string }[];
  star: { name: string; metric: string; steps: readonly string[] };
  bullets: readonly string[];
};

// Every job as a card: a small scene, one sentence and its strongest results. One project as STAR+X and the full list open on
// request but is always in the page, so that search engines read it.
export function ExperienceList({ linkedJob }: { linkedJob: number | null }) {
  const { experience } = useContent();
  const jobs: readonly Job[] = experience;
  return (
    <Timeline hasLight>
      {jobs.map((job, i) => (
        <TimelineItem key={job.date}>
          <JobCard id={`job-${i}`} job={job} isLinked={i === linkedJob} isOpenAtFirst={i === 0} />
        </TimelineItem>
      ))}
    </Timeline>
  );
}

function JobCard({ id, job, isLinked, isOpenAtFirst }: { id: string; job: Job; isLinked: boolean; isOpenAtFirst: boolean }) {
  const { ui } = useContent();
  const [isOpen, setIsOpen] = useState(isOpenAtFirst || isLinked);
  const [showsScope, setShowsScope] = useState(false);
  const [wasLinked, setWasLinked] = useState(isLinked);
  const detailsId = useId();
  if (isLinked !== wasLinked) {
    setWasLinked(isLinked);
    if (isLinked) setIsOpen(true);
  }

  return (
    <article id={id} className={`scroll-mt-20 overflow-hidden rounded-2xl border transition-colors md:scroll-mt-10 ${isLinked ? "border-(--color-accent)" : "border-(--color-border)"} bg-(--color-surface)/80`}>
      <div className="grid gap-5 p-4 md:grid-cols-[17rem_minmax(0,1fr)] md:gap-7 md:p-6">
        <Stage className="aspect-[320/150] self-start overflow-hidden rounded-xl bg-(--color-surface-2)">{() => <JourneyScene name={job.scene} />}</Stage>
        <div>
          <p className="text-sm font-semibold text-(--color-accent)">{job.date}</p>
          <h4 className="font-heading text-xl font-semibold">{job.title}</h4>
          <p className="mb-3 text-sm italic text-(--color-text-muted)">{job.company}</p>
          <p>{job.summary}</p>
          {job.results.length > 0 && (
            <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-3">
              {job.results.map(({ value, label }) => (
                <li key={label} className="flex items-baseline gap-3 sm:block">
                  <span className="font-heading text-2xl whitespace-nowrap max-sm:min-w-20">
                    <CountUpMetric value={value} />
                  </span>
                  <span className="block text-sm leading-snug text-(--color-text-muted)">{label}</span>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            onClick={() => setIsOpen(!isOpen)}
            className={`touch-target mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}
          >
            {isOpen ? ui.resume.hideDetails : ui.resume.showDetails}
            <span className="sr-only">: {job.title}</span>
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {/* Hidden rather than removed; `invisible` keeps it away from screen readers and the tab order */}
      <div id={detailsId} className={`grid transition-[grid-template-rows,visibility] duration-300 ${isOpen ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="border-t border-(--color-border) bg-(--color-accent-soft) p-5 md:p-6">
            <h5 className="mb-5 font-heading font-semibold">
              <span className="text-(--color-accent)">{ui.about.exampleLabel}:</span> {job.star.name}
            </h5>
            <StarSteps steps={job.star.steps} metric={job.star.metric} />
          </div>
          {/* On phones the long list waits behind a button of its own */}
          <button
            type="button"
            aria-expanded={showsScope}
            aria-controls={`${detailsId}-scope`}
            onClick={() => setShowsScope(!showsScope)}
            className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 border-t border-(--color-border) px-5 text-left text-sm font-medium text-(--color-accent) md:hidden ${focusRingInset}`}
          >
            {showsScope ? ui.resume.hideScope : ui.resume.showScope}
            <span className="sr-only">: {job.title}</span>
            <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform duration-300 ${showsScope ? "rotate-180" : ""}`} />
          </button>
          <h5 className="border-t border-(--color-border) px-5 pt-5 font-heading font-semibold max-md:hidden md:px-6">{ui.resume.scope}</h5>
          <ul id={`${detailsId}-scope`} className={`${showsScope ? "" : "max-md:hidden "}list-disc space-y-2 py-4 pr-5 pl-9 text-sm text-(--color-text-muted) md:pr-8 md:pl-11`}>
            {job.bullets.map((bullet) => (
              <li key={bullet}>
                <AnimatedMetrics text={bullet} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
