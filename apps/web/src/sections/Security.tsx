import { Suspense, useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { Bug, CloudUpload, Pointer, Skull } from "lucide-react";
import { useContent } from "../data/useContent";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { SkipSection } from "../components/SkipSection";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePinnedScroll } from "../hooks/usePinnedScroll";
import { PauseButton } from "../scenes/PauseButton";
import { lazyScene } from "../scenes/lazyScene";
import { affectedAt, BUILT, isSpreading, phaseCount, phaseSeconds, RUNNING, SCENARIOS, SPREAD, startOf, storyAt } from "../scenes/securityStory";
import { usePlayback } from "../scenes/usePlayback";
import { focusRing } from "../styles/focusRing";

const SecurityScene = lazyScene(() => import("../scenes/SecurityScene"));
const SCENARIO_ICONS = [CloudUpload, Skull, Bug]; // same order as SCENARIOS
const VIRUS = 2;
const TAP_SECONDS = 7;

// A plant network that is built up zone by zone and then put to the test. Scrolling tells the story while
// the card stays pinned. A scenario the visitor picks plays by itself until they scroll on. Where the card
// does not fit into the window, everything runs by the clock. Without the segmentation the same scenarios
// end differently.
export function Security() {
  const { ui, lang } = useContent();
  const text = ui.security;
  const ref = useRef<HTMLDivElement>(null);
  const isNear = useInView(ref, { once: true, margin: "300px 0px" });
  const isWide = useMediaQuery("(min-width: 768px)");
  const { playing, isPaused, toggle } = usePlayback(ref);
  const prefersReducedMotion = useReducedMotion();
  const [chosenStage, setStage] = useState(0);
  const stage = prefersReducedMotion ? RUNNING : chosenStage;
  const built = Math.min(stage, BUILT);
  const [story, setStory] = useState({ scenario: 0, phase: 0 });
  const [round, setRound] = useState(0); // restarts the progress bar when the same scenario is picked again
  const [isAuto, setIsAuto] = useState(true);
  const [isSecured, setIsSecured] = useState(true);
  const [active, setActive] = useState<number | null>(null);
  const { scenario } = story;
  const phase = prefersReducedMotion ? phaseCount(scenario, isSecured) - 1 : story.phase;
  const isRunning = stage === RUNNING;
  const [isPicked, setIsPicked] = useState(false); // plays by the clock although the card is pinned
  const place = useRef("");
  const phaseFill = useMotionValue(0);
  const { trackRef, cardRef, isPinned, goTo, trackStyle, frameStyle } = usePinnedScroll({
    screens: 2.25,
    onScroll(progress, isJump) {
      const next = storyAt(progress, isSecured);
      phaseFill.set(next.fill);
      const nextPlace = `${next.stage}${next.scenario}${next.phase}`;
      if (nextPlace === place.current) return;
      place.current = nextPlace;
      if (isJump) return;
      setIsPicked(false);
      setActive(null);
      setStage(next.stage);
      setStory({ scenario: next.scenario, phase: next.phase });
    },
  });
  const isScrolled = isPinned && !isPicked;
  const current = active ?? (!isSecured ? null : isRunning ? SCENARIOS[scenario].measures[phase] : isPinned && built > 0 ? built - 1 : null);

  // Pointing at a measure holds the story, so that its text can be read
  const isRolling = playing && active === null;

  useEffect(() => {
    if (!playing || isPinned || prefersReducedMotion || isRunning) return;
    const id = setTimeout(() => setStage((s) => s + 1), 750);
    return () => clearTimeout(id);
  }, [playing, isPinned, prefersReducedMotion, isRunning, stage]);

  // A tap has no end like pointing has, so it lets go by itself
  const release = useRef(0);
  useEffect(() => () => clearTimeout(release.current), []);
  function tap(index: number) {
    clearTimeout(release.current);
    setActive(index);
    release.current = window.setTimeout(() => setActive(null), TAP_SECONDS * 1000);
  }

  // Runs when the progress bar of a phase is full
  function advance() {
    if (phase < phaseCount(scenario, isSecured) - 1) setStory({ scenario, phase: phase + 1 });
    else setStory({ scenario: isAuto ? (scenario + 1) % SCENARIOS.length : scenario, phase: 0 });
  }

  function start(next: number, secured: boolean) {
    clearTimeout(release.current);
    setIsAuto(false);
    setActive(null);
    setStage(RUNNING);
    setIsPicked(true);
    setIsSecured(secured);
    setStory({ scenario: next, phase: 0 });
    setRound((r) => r + 1);
    if (isPaused) toggle();
    goTo(startOf(next));
  }

  const events = [
    ...text.building.map((event, i) => ({ event, isShown: isPinned && !isRunning && i === built })),
    ...text.scenarios.flatMap(({ events, openEvents }, s) => [
      ...events.map((event, p) => ({ event, isShown: isRunning && isSecured && s === scenario && p === phase })),
      ...openEvents.map((event, p) => ({ event, isShown: isRunning && !isSecured && s === scenario && p === phase })),
    ]),
  ];
  const isTrouble = !isSecured && phase > 0;
  // Red while something is wrong, green once a measure has dealt with it
  const isAlert = isTrouble || (scenario > 0 && phase === 0) || (!isRunning && built === 0);

  return (
    <section id="security" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={text.title} description={text.description} />
      <Reveal>
        <ul className="mb-8 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-2 text-center text-(--color-text-muted)">
          {text.proof.map(({ value, label }) => (
            <li key={value}>
              <span className="font-heading text-2xl sm:text-3xl">{/^\d/.test(value) ? <CountUpMetric value={value} /> : <strong className="font-semibold text-(--color-accent)">{value}</strong>}</span> {label}
            </li>
          ))}
        </ul>
      </Reveal>

      <div ref={trackRef} className="relative" style={trackStyle}>
        <div style={frameStyle}>
          <div ref={cardRef}>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-6">
              <div ref={ref} data-playing={isRolling} className={`scene relative flex flex-col rounded-2xl border bg-(--color-surface)/80 p-3 transition-colors duration-500 md:p-5 ${isTrouble ? "border-(--color-danger)" : "border-(--color-border)"}`}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isSecured}
                    onClick={() => start(isSecured && isAuto ? VIRUS : scenario, !isSecured)}
                    className={`touch-target inline-flex cursor-pointer items-center gap-2 rounded-full font-medium ${focusRing}`}
                  >
                    <span aria-hidden="true" className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${isSecured ? "bg-(--color-accent)" : "bg-(--color-danger)"}`}>
                      <span className={`h-5 w-5 rounded-full bg-(--color-bg) transition-transform ${isSecured ? "translate-x-5" : ""}`} />
                    </span>
                    {text.segmentation.label}:
                    <strong aria-hidden="true" className={isSecured ? "text-(--color-accent)" : "text-(--color-danger)"}>
                      {isSecured ? text.segmentation.on : text.segmentation.off}
                    </strong>
                  </button>
                  <p className="text-(--color-text-muted)">
                    {text.affected} <AffectedCount key={`${scenario}${phase}${isSecured}${round}`} base={isRunning ? affectedAt(scenario, phase, isSecured) : 0} isGrowing={isRunning && isSpreading(scenario, phase, isSecured)} />
                  </p>
                </div>
                <div className="flex aspect-[725/495] w-full items-center lg:aspect-auto lg:min-h-0 lg:flex-1 lg:basis-[26rem]">
                  {isNear && (
                    <Suspense fallback={null}>
                      <SecurityScene lang={lang} built={built} isSecured={isSecured} scenario={isRunning ? scenario : null} phase={phase} active={active} current={current} isCompact={!isWide} onActivate={setActive} />
                    </Suspense>
                  )}
                </div>

                {/* All events share one cell, so the longest decides the height */}
                <div aria-live={isAuto || isScrolled ? "off" : "polite"} className="mt-2 grid rounded-lg bg-(--color-surface-2) px-4 py-3 text-sm md:text-base">
                  {events.map(({ event, isShown }) => (
                    <p key={event} className={`col-start-1 row-start-1 flex items-center gap-3 ${isShown ? "" : "invisible"}`}>
                      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${isAlert ? "bg-(--color-danger)" : "bg-(--color-accent)"}`} />
                      {event}
                    </p>
                  ))}
                </div>
                {/* The phases of the scenario; the running bar is also its clock */}
                <div aria-hidden="true" className="mt-1.5 flex h-1 gap-1">
                  {isRunning &&
                    Array.from({ length: phaseCount(scenario, isSecured) }, (_, i) => (
                      <span key={i} className="flex-1 overflow-hidden rounded-full bg-(--color-border)">
                        {i === phase && isScrolled ? (
                          <motion.span style={{ scaleX: phaseFill }} className={`block h-full origin-left rounded-full ${isAlert ? "bg-(--color-danger)" : "bg-(--color-accent)"}`} />
                        ) : i <= phase && (
                          <span
                            key={i === phase ? `${scenario}${isSecured}${round}` : "done"}
                            className={`block h-full rounded-full ${isAlert ? "bg-(--color-danger)" : "bg-(--color-accent)"} ${i === phase && !prefersReducedMotion ? "tab-fill" : ""}`}
                            style={{ animationDuration: `${phaseSeconds(scenario, phase, isSecured)}s` }}
                            onAnimationEnd={advance}
                          />
                        )}
                      </span>
                    ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 pr-11">
                  <p className="inline-flex w-full items-center gap-1.5 text-sm font-semibold text-(--color-warning) md:w-auto">
                    <Pointer size={14} aria-hidden="true" />
                    {text.tryIt}
                  </p>
                  {text.scenarios.map(({ name }, i) => {
                    const Icon = SCENARIO_ICONS[i];
                    const isCurrent = isRunning && i === scenario;
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={isCurrent}
                        onClick={() => start(i, isSecured)}
                        className={`touch-target inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium max-md:min-h-9 md:px-3 md:text-sm ${focusRing} ${isCurrent ? "border-(--color-accent) bg-(--color-accent-soft)" : "border-(--color-border) hover:border-(--color-accent)"}`}
                      >
                        <Icon size={14} aria-hidden="true" className="shrink-0 max-md:hidden" />
                        {name}
                      </button>
                    );
                  })}
                </div>
                <PauseButton isPaused={isPaused} onClick={toggle} className="absolute right-3 bottom-3 z-10" />
              </div>

              <div>
                {/* Below the drawing only the numbers have room; the text of the current one follows */}
                <ol className="grid grid-cols-5 gap-2 lg:grid-cols-1 lg:gap-2.5">
                  {text.items.map((item, i) => (
                    <li key={item.title}>
                      <button
                        type="button"
                        onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                        onPointerUp={(e) => e.pointerType !== "mouse" && tap(i)}
                        onFocus={() => setActive(i)}
                        onBlur={() => setActive(null)}
                        className={`flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors lg:items-start lg:justify-start lg:p-3.5 ${focusRing} ${current === i ? "border-(--color-accent)/60 bg-(--color-accent-soft)" : "border-(--color-border) bg-(--color-surface)/80"} ${isSecured ? "" : "opacity-50"}`}
                      >
                        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--color-accent) text-sm font-bold text-(--color-bg)">
                          {i + 1}
                        </span>
                        <span className="max-lg:sr-only">
                          <span className="block font-semibold">{item.title}</span>
                          <span className="block text-sm text-(--color-text-muted)">{item.text}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
                <div aria-hidden="true" className="mt-3 grid px-1 text-sm text-(--color-text-muted) lg:hidden">
                  {text.items.map((item, i) => (
                    <p key={item.title} className={`col-start-1 row-start-1 ${(current ?? 0) === i ? "" : "invisible"}`}>
                      <strong className="text-(--color-text)">{item.title}:</strong> {item.text}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {isPinned && <SkipSection to="skills" />}
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-(--color-text-muted)">{text.note}</p>
    </section>
  );
}

/** Counts along while the trouble spreads over a flat network */
function AffectedCount({ base, isGrowing }: { base: number; isGrowing: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(base);
  useEffect(() => {
    if (!isGrowing || prefersReducedMotion) return;
    const timers = [...SPREAD].sort((a, b) => a - b).map((seconds, i) => setTimeout(() => setCount((c) => Math.max(c, i + 1)), seconds * 1000));
    return () => timers.forEach(clearTimeout);
  }, [isGrowing, prefersReducedMotion]);
  return (
    <strong className={`font-heading text-lg tabular-nums ${count ? "text-(--color-danger)" : "text-(--color-accent)"}`}>
      {count} / {SPREAD.length}
    </strong>
  );
}
