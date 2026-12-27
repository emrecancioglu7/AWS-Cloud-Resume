import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { Activity, ArrowLeft, ArrowRight, Bell, Bot, Cctv, ChartNoAxesColumn, ChevronLeft, ChevronRight, FileCheck, Gauge, HandCoins, Landmark, MailOpen, MonitorCheck, PiggyBank, Pointer, Radar, ShoppingCart, Star, Sunrise, Wind, Zap, type LucideIcon } from "lucide-react";
import { projectPages, projectPath } from "../data/projectPages";
import { useContent } from "../data/useContent";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { Reveal } from "../components/Reveal";
import { DEPARTMENTS, formatMinutes, HOURS_SAVED, moduleSavings, PROJECTS, type Saving } from "../data/timeSaved";
import { SkipSection } from "../components/SkipSection";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePinnedScroll } from "../hooks/usePinnedScroll";
import { PlatformMap } from "./PlatformMap";
import { SHOW_MODULE } from "../components/MachineCard";
import { SectionHeading } from "../components/SectionHeading";
import { PauseButton } from "../scenes/PauseButton";
import { lazyScene } from "../scenes/lazyScene";
import type { Step } from "../scenes/platform/parts";
import type { ModuleId } from "../scenes/platform/text";
import { usePlayback } from "../scenes/usePlayback";
import { focusRing } from "../styles/focusRing";

const PlatformScene = lazyScene(() => import("../scenes/platform"));

const icons: Record<ModuleId, LucideIcon> = {
  alarm: Bell,
  maintenance: Activity,
  shift: MonitorCheck,
  morning: Sunrise,
  capacity: Gauge,
  margin: ChartNoAxesColumn,
  receivables: HandCoins,
  payables: Landmark,
  savings: PiggyBank,
  purchasing: ShoppingCart,
  contract: FileCheck,
  agents: Bot,
  invoice: MailOpen,
  radar: Radar,
  vision: Cctv,
  particles: Wind,
  energy: Zap,
};

// One project of each group. The tour shows only these, with the map before them.
const FEATURED: ModuleId[] = ["maintenance", "savings", "agents", "vision"];
const TOUR: (ModuleId | null)[] = [null, ...FEATURED];
const TOUR_SECONDS = { map: 7, module: 11 };
const GROUP_COLORS = ["var(--color-accent)", "var(--color-info)", "var(--color-violet)", "var(--color-warning)"];
const STEP_COLORS = ["var(--color-danger)", "var(--color-info)", "var(--color-accent)"];
const SWIPE = 50; // px

// The factory platform: a map of all modules around their shared data, and every module as a small
// animated scene that lights up its problem, solution and result as it goes. Scrolling leads through the
// tour while the card stays pinned; what the visitor picks stays until they scroll to the next stop. Where the
// card does not fit into the window, the tour moves on by itself until something is picked or used. Phones have
// no tour: the card changes its height there, which would move the page under the visitor.
export function Platform() {
  const { ui, lang } = useContent();
  const text = ui.platform;
  const { title, description, groups } = text;
  const modules = useMemo(() => groups.flatMap((group) => [...group.modules]), [groups]);
  const ref = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const isNear = useInView(ref, { once: true, margin: "300px 0px" });
  const isWide = useMediaQuery("(min-width: 768px)");
  const { playing, isPaused, toggle } = usePlayback(ref);
  const prefersReducedMotion = useReducedMotion();
  const [isMap, setIsMap] = useState(true);
  // Kept while the map is on show, so that the scene can shrink back into it
  const [active, setActive] = useState<ModuleId>(FEATURED[0]);
  const [isAuto, setIsAuto] = useState(true);
  const [step, setStep] = useState<Step>(0);
  const [hasTried, setHasTried] = useState(false);
  const index = modules.findIndex(({ id }) => id === active);
  const groupIndex = groups.findIndex((group) => group.modules.some(({ id }) => id === active));
  const litStep = prefersReducedMotion ? 2 : step;

  // The module's box on the map grows into its scene, and the scene shrinks back into the box
  function morph(id: ModuleId, isOpening: boolean) {
    const ghost = ghostRef.current;
    const box = ref.current?.querySelector(`[data-module="${id}"]`);
    if (prefersReducedMotion || !ghost?.animate || !box || !sceneRef.current) return;
    const card = ref.current!.getBoundingClientRect();
    const [small, large] = [box, sceneRef.current].map((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { left: `${left - card.left}px`, top: `${top - card.top}px`, width: `${width}px`, height: `${height}px` };
    });
    const [from, to] = isOpening ? [small, large] : [large, small];
    ghost.animate([{ ...from, opacity: 1 }, { ...to, opacity: 1, offset: 0.75 }, { ...to, opacity: 0 }], { duration: 640, easing: "cubic-bezier(.3,0,.2,1)" });
  }

  function open(id: ModuleId | null) {
    if (isMap !== (id === null)) morph(id ?? active, id !== null);
    setIsMap(id === null);
    if (id && id !== active) {
      setActive(id);
      setStep(0);
      setHasTried(false);
    }
  }

  const stop = useRef(0);
  const tourFill = useMotionValue(0);
  const { trackRef, cardRef, isPinned, goTo, trackStyle, frameStyle } = usePinnedScroll({
    screens: 2.2,
    isAllowed: isWide,
    onScroll(progress, isJump) {
      tourFill.set(progress);
      const next = Math.min(Math.floor(progress * TOUR.length), TOUR.length - 1);
      if (next === stop.current) return;
      stop.current = next;
      if (!isJump) open(TOUR[next]);
    },
  });

  function choose(id: ModuleId | null) {
    setIsAuto(false);
    open(id);
    // A stop of the tour: scrolling on continues from there
    if (TOUR.includes(id)) goTo((TOUR.indexOf(id) + 0.5) / TOUR.length);
  }

  // The button that was pressed may disappear with its view, so the keyboard focus moves along
  function switchView(id: ModuleId | null) {
    flushSync(() => choose(id));
    const card = ref.current!;
    card.querySelector<HTMLElement>(id ? "[data-back]" : `[data-module="${active}"]`)?.focus({ preventScroll: true });
    if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  const neighbor = (offset: number) => modules[(index + offset + modules.length) % modules.length].id;

  function handleTouchEnd(e: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const x = e.changedTouches[0].clientX - start.x;
    const y = e.changedTouches[0].clientY - start.y;
    if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(y) * 1.5) choose(neighbor(x < 0 ? 1 : -1));
  }

  // A machine card in the hero links to the module that belongs to it
  useEffect(() => {
    const onShow = (e: Event) => {
      setIsAuto(false);
      setIsMap(false);
      setActive((e as CustomEvent<ModuleId>).detail);
    };
    window.addEventListener(SHOW_MODULE, onShow);
    return () => window.removeEventListener(SHOW_MODULE, onShow);
  }, []);

  // One view is gone before the other comes, so their texts never overlap
  const view = (isShown: boolean): CSSProperties => ({
    opacity: isShown ? 1 : 0,
    visibility: isShown ? "visible" : "hidden",
    transition: isShown ? "opacity .3s .3s" : "opacity .2s, visibility 0s .2s",
    // On phones a module is much taller than the map, so there the card follows the view on show
    ...(!isWide && !isShown && { position: "absolute", insetInline: 0, top: 0 }),
  });

  const roundButton = `touch-target flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-(--color-border) hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`;

  const groupButtons = (
    <div role="group" aria-label={text.nav.groups} className="grid grid-cols-4 gap-1.5 md:mt-6 md:grid-cols-1 md:border-t md:border-(--color-border) md:pt-4">
      {groups.map((group, g) => (
        <button
          key={group.name}
          type="button"
          aria-pressed={g === groupIndex}
          onClick={() => choose((group.modules.find(({ id }) => FEATURED.includes(id)) ?? group.modules[0]).id)}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-1 py-2 text-xs font-medium max-md:min-h-11 md:justify-start md:px-3 ${focusRing} ${
            g === groupIndex ? "border-(--group) bg-(--color-surface-2)" : "border-(--color-border) text-(--color-text-muted) hover:text-(--color-text)"
          }`}
          style={{ "--group": GROUP_COLORS[g] } as CSSProperties}
        >
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-(--group) max-md:hidden" />
          <span className="md:hidden">{group.short}</span>
          <span className="max-md:hidden">{group.name}</span>
        </button>
      ))}
    </div>
  );

  const moduleButtons = (
    <div role="group" aria-label={text.nav.inGroup} style={{ "--group": GROUP_COLORS[groupIndex] } as CSSProperties}>
      <p aria-hidden="true" className="mb-2 text-xs font-semibold text-(--group) md:px-3">
        <span className="md:hidden">{text.nav.inGroup}</span>
        <span className="max-md:hidden">{groups[groupIndex].name}</span>
      </p>
      <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1 md:gap-1">
        {groups[groupIndex].modules.map(({ id, name }) => {
          const Icon = icons[id];
          const isActive = id === active;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => (isWide ? choose(id) : switchView(id))}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-2 text-left text-xs leading-tight max-md:min-h-11 md:px-3 md:text-sm ${focusRing} ${
                isActive ? "border-(--group) bg-(--color-surface-2) font-semibold" : "border-(--color-border) text-(--color-text-muted) hover:text-(--color-text) md:border-transparent"
              }`}
            >
              <Icon size={15} aria-hidden="true" className="shrink-0 text-(--group)" />
              <span className="min-w-0 flex-1">{name}</span>
              {FEATURED.includes(id) && <Star size={12} aria-hidden="true" className="shrink-0 fill-(--color-warning) text-(--color-warning)" />}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section id="platform" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={title} description={description} />
      <Reveal>
        <ul className="mb-8 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-2 text-center text-(--color-text-muted)">
          {[PROJECTS, DEPARTMENTS, HOURS_SAVED].map((value, i) => {
            const [before, after] = text.totals[i].split("{n}");
            return (
              <li key={value}>
                {before}
                <span className="font-heading text-3xl">
                  <CountUpMetric value={value.toLocaleString(lang === "tr" ? "tr-TR" : "en-US")} />
                </span>
                {after}
              </li>
            );
          })}
        </ul>
      </Reveal>
      <div ref={trackRef} className="relative" style={trackStyle}>
        <div style={frameStyle}>
          <div ref={cardRef}>
            {/* Map and module share one grid cell, so on wide screens switching never changes the height */}
            <div ref={ref} data-playing={playing} className="scene relative grid scroll-mt-16 overflow-hidden md:scroll-mt-5 rounded-2xl border border-(--color-border) bg-(--color-surface)/80">
              {isPinned && <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-(--color-accent)" style={{ scaleX: tourFill }} />}
              {isAuto && isWide && !isPinned && !prefersReducedMotion && (
                <span
                  key={isMap ? "map" : active}
                  className="tab-fill absolute inset-x-0 top-0 z-10 h-0.5 bg-(--color-accent)"
                  style={{ animationDuration: `${isMap ? TOUR_SECONDS.map : TOUR_SECONDS.module}s` }}
                  onAnimationEnd={() => open(TOUR[(TOUR.indexOf(isMap ? null : active) + 1) % TOUR.length])}
                />
              )}
              <div ref={ghostRef} aria-hidden="true" className="pointer-events-none absolute z-20 rounded-xl border-2 bg-(--color-surface-2) opacity-0" style={{ borderColor: GROUP_COLORS[groupIndex] }} />

              <div role="group" aria-label={text.map.name} className="col-start-1 row-start-1 h-[47rem] min-w-0 p-4 pb-16 md:h-auto md:min-h-[38rem] md:p-8 md:pb-14" style={view(isMap)}>
                <PlatformMap groups={groups} colors={GROUP_COLORS} icons={icons} featured={FEATURED} text={text.map} lang={lang} isWide={isWide} isShown={isMap} onPick={switchView} />
              </div>

              <div
                className="col-start-1 row-start-1 flex min-w-0 flex-col gap-4 p-4 pb-16 md:p-6"
                style={view(!isMap)}
                onTouchStart={(e) => {
                  // Sliders and things to drag keep their own gestures
                  const isControl = (e.target as Element).closest("input, [data-control]");
                  touchStart.current = isControl || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }}
                onTouchEnd={handleTouchEnd}
              >
                <div className="flex items-center justify-between gap-2 text-sm">
                  <button type="button" data-back onClick={() => switchView(null)} className={`touch-target inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-(--color-border) px-2.5 font-medium whitespace-nowrap md:px-3 hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`}>
                    <ArrowLeft size={15} aria-hidden="true" />
                    {text.map.back}
                  </button>
                  <div className="flex items-center gap-1 md:gap-2">
                    <button type="button" aria-label={text.nav.previous} onClick={() => choose(neighbor(-1))} className={roundButton}>
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <span className="min-w-12 text-center whitespace-nowrap text-(--color-text-muted) tabular-nums max-md:text-xs">
                      {index + 1} / {modules.length}
                    </span>
                    <button type="button" aria-label={text.nav.next} onClick={() => choose(neighbor(1))} className={roundButton}>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid min-w-0 gap-4 md:grid-cols-[12.5rem_minmax(0,1fr)] md:gap-6">
                  {isWide ? (
                    <div>
                      {moduleButtons}
                      {groupButtons}
                    </div>
                  ) : (
                    groupButtons
                  )}

                  <div className="flex min-w-0 flex-col gap-5">
                    <div ref={sceneRef} className={`relative mx-auto w-full max-w-2xl rounded-xl bg-(--color-surface-2) p-3 md:aspect-[8/5] md:p-5 ${active in text.tryIt ? "aspect-[6/5]" : "aspect-[8/5]"}`}>
                      {isNear && (
                        <Suspense fallback={null}>
                          <PlatformScene
                            key={active}
                            id={active}
                            lang={lang}
                            playing={playing && !isMap}
                            onStep={setStep}
                            onInteract={() => {
                              setIsAuto(false);
                              setHasTried(true);
                            }}
                          />
                        </Suspense>
                      )}
                      {active in text.tryIt && !hasTried && (
                        <p className="scene-pop pointer-events-none absolute -bottom-3 left-1/2 inline-flex w-max -translate-x-1/2 items-center gap-1.5 rounded-full bg-(--color-warning) px-3 py-1 text-xs font-semibold text-black">
                          <Pointer size={13} aria-hidden="true" />
                          {text.tryIt[active as keyof typeof text.tryIt]}
                        </p>
                      )}
                    </div>

                    {/* Every module's text is in the page; on wide screens they share one cell to keep the height */}
                    <div className="grid">
                      {modules.map(({ id, name, story }) => {
                        const saving = moduleSavings[id];
                        const page = projectPages.find((project) => project.id === id);
                        const isActive = id === active;
                        return (
                          <article
                            key={id}
                            className={`col-start-1 row-start-1 grid content-start gap-x-6 gap-y-4 ${saving ? "lg:grid-cols-[minmax(0,1fr)_12.5rem]" : ""} ${isActive ? "" : "max-md:hidden"}`}
                            // Not the class: a hidden parent has to win over the chosen module
                            style={isActive ? undefined : { visibility: "hidden" }}
                          >
                            <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-heading text-xl font-semibold lg:col-span-full">
                              {name}
                              {FEATURED.includes(id) && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-(--color-border) px-2 py-0.5 font-sans text-xs font-medium text-(--color-text-muted)">
                                  <Star size={11} aria-hidden="true" className="fill-(--color-warning) text-(--color-warning)" />
                                  {text.map.featured}
                                </span>
                              )}
                              {page && (
                                <Link to={projectPath(page, lang)} className={`touch-target inline-flex items-center gap-1.5 rounded font-sans text-sm font-medium text-(--color-accent) hover:underline md:ml-auto ${focusRing}`}>
                                  {text.map.details} <ArrowRight size={15} aria-hidden="true" />
                                </Link>
                              )}
                            </h3>
                            {saving && <SavingBars saving={saving} isActive={isActive && !isMap} />}
                            <ol className="grid content-start gap-3 text-sm lg:order-first lg:row-start-2 lg:grid-cols-3">
                              {story.map((line, i) => {
                                const isLit = isActive && litStep === i;
                                const isReached = isActive && litStep >= i;
                                return (
                                  <li key={line} style={{ "--step": STEP_COLORS[i] } as CSSProperties}>
                                    <div aria-hidden="true" className="h-0.5 overflow-hidden rounded-full bg-(--color-border)">
                                      <div className={`h-full origin-left bg-(--step) ${isReached ? "transition-transform duration-500" : ""}`} style={{ transform: `scaleX(${isReached ? 1 : 0})` }} />
                                    </div>
                                    <p className="mt-2 font-semibold text-(--step)">{text.steps[i]}</p>
                                    <p className={`mt-0.5 leading-snug transition-colors duration-300 ${isLit || prefersReducedMotion ? "text-(--color-text)" : "text-(--color-text-muted)"}`}>{line}</p>
                                  </li>
                                );
                              })}
                            </ol>
                          </article>
                        );
                      })}
                    </div>
                    {!isWide && moduleButtons}
                  </div>
                </div>
              </div>
              <PauseButton isPaused={isPaused} onClick={toggle} className="absolute bottom-4 left-4 z-10" />
            </div>
          </div>
          {isPinned && <SkipSection to="security" />}
        </div>
      </div>
      <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-(--color-text-muted)">{text.note}</p>
    </section>
  );
}

/** How long a task took and takes, as text and as two bars that share one scale */
function SavingBars({ saving, isActive }: { saving: Saving; isActive: boolean }) {
  const { ui, lang } = useContent();
  const { task, before, after } = saving;
  return (
    <div className="self-start rounded-xl bg-(--color-accent-soft) px-4 py-3">
      <p className="text-xs text-(--color-text-muted)">{task[lang]}</p>
      <p className="mt-2 flex items-baseline justify-between gap-2 text-sm text-(--color-text-muted)">
        {ui.platform.before} <span className="tabular-nums">{formatMinutes(before, lang)}</span>
      </p>
      <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-(--color-text-muted)/50" />
      <p className="mt-2 flex items-baseline justify-between gap-2 text-sm">
        {ui.platform.after} <strong className="font-heading text-2xl leading-none text-(--color-accent)">{formatMinutes(after, lang)}</strong>
      </p>
      <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--color-text-muted)/15">
        <div
          className="h-full origin-left rounded-full bg-(--color-accent) transition-transform duration-1000 ease-in-out"
          style={{ transform: `scaleX(${isActive ? Math.max(after / before, 0.02) : 1})`, transitionDelay: isActive ? "0.5s" : "0s" }}
        />
      </div>
    </div>
  );
}
