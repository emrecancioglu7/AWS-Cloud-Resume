import { Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { CornerDownLeft, Layers2 } from "lucide-react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useContent } from "../data/useContent";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { PauseButton } from "../scenes/PauseButton";
import { FINALE, layerIcons, middleOf, phaseAt, RETURN, tabFill } from "../scenes/layerIcons";
import { lazyScene } from "../scenes/lazyScene";
import { usePlayback } from "../scenes/usePlayback";
import { focusRing } from "../styles/focusRing";

const LayersScene = lazyScene(() => import("../scenes/LayersScene"));

const TOP = 3;
const RETURN_SECONDS = 7;
const actionClass = `touch-target inline-flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-2 text-xs font-medium hover:border-(--color-accent) hover:text-(--color-accent) lg:px-4 lg:text-sm ${focusRing}`;

// "How I work" as four floors, each lowered onto the one below, with one example event climbing them and
// coming back down. The card stays pinned while scrolling moves through the phases. With reduced motion
// nothing is pinned and the tabs switch the picture. Phones pin the picture and the event only; the
// details of the four layers follow below.
export function Layers() {
  const { ui, lang } = useContent();
  const { title, description, items, eventLabel, withoutButton, restoreButton, returnButton, returnText, finale } = ui.layers;
  const trackRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const isNear = useInView(ref, { once: true, margin: "300px 0px" });
  const isWide = useMediaQuery("(min-width: 768px)");
  const { playing, isPaused, toggle } = usePlayback(ref);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const [phase, setPhase] = useState(0);
  const [missing, setMissing] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<{ layer: number; point: number } | null>(null);
  const active = Math.min(phase, TOP);
  const isMissing = missing === phase;
  const pinnedPoint = pinned?.layer === phase ? pinned.point : null;

  const show = useCallback(
    (next: number) => {
      if (next === phase) return;
      setPhase(next);
      setHovered(null);
      // Whatever was chosen on a layer ends when the visitor leaves it
      setMissing((now) => (now === phase ? null : now));
      setPinned((now) => (now?.layer === phase ? null : now));
    },
    [phase],
  );

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (prefersReducedMotion) return;
    fillRefs.current.forEach((bar, i) => bar && (bar.style.transform = `scaleX(${tabFill(i, progress)})`));
    show(phaseAt(progress));
  });

  function goTo(next: number) {
    const track = trackRef.current;
    if (prefersReducedMotion || !track) return show(next);
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + middleOf(next) * (track.offsetHeight - window.innerHeight), behavior: "smooth" });
  }

  // Without scrolling, the ending follows by itself once the decision is back in the field
  const isEndingDue = !!prefersReducedMotion && phase === RETURN && playing;
  useEffect(() => {
    if (!isEndingDue) return;
    const timer = setTimeout(() => show(FINALE), RETURN_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [isEndingDue, show]);

  function toggleMissing() {
    setMissing(isMissing ? null : active);
    setPinned(null);
    if (phase > TOP) goTo(TOP);
  }

  function pin(point: number) {
    setPinned(pinnedPoint === point ? null : { layer: active, point });
    if (phase > TOP) goTo(TOP);
  }

  function handleKeyDown(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + items.length) % items.length;
    goTo(next);
    tabRefs.current[next]?.focus({ preventScroll: true });
  }

  const messages = [
    ...items.map((item, i) => ({ label: eventLabel, text: item.event, color: "text-(--color-warning)", isShown: !isMissing && phase === i })),
    ...items.map((item, i) => ({ label: withoutButton, text: item.without, color: "text-(--color-danger)", isShown: isMissing && phase === i })),
    { label: returnButton, text: returnText, color: "text-(--color-info)", isShown: phase === RETURN },
  ];

  return (
    <section id="layers" className="pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading title={title} description={description} />
      </div>
      {/* The negative margins take back most of the empty space around the centered card in tall windows */}
      <div ref={trackRef} className="relative -my-[max(0px,calc((100vh-42rem)/2))] h-[250vh] motion-reduce:my-0 motion-reduce:h-auto">
        <div className="sticky top-0 mx-auto flex h-screen max-w-6xl flex-col justify-center px-6 max-md:pt-8 motion-reduce:static motion-reduce:h-auto motion-reduce:pt-0">
          <div
            ref={ref}
            data-playing={playing}
            className="scene grid gap-x-8 gap-y-4 rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-4 sm:p-5 md:grid-cols-[5fr_6fr] md:grid-rows-[1fr_auto_auto_auto_1fr] md:gap-y-5 md:p-8"
          >
            {/* Phones: tabs, picture, event. Wide screens: the picture on the left, the event below the details. */}
            <div role="tablist" aria-label={title} onKeyDown={handleKeyDown} className="flex gap-1.5 sm:gap-2 md:col-start-2 md:row-start-2">
              {items.map((item, i) => {
                const isLit = i === active || phase === FINALE;
                return (
                  <button
                    key={item.tab}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`layer-tab-${i}`}
                    aria-selected={i === active}
                    aria-controls={`layer-panel-${i}`}
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => goTo(i)}
                    className={`relative flex-auto cursor-pointer overflow-hidden rounded-lg border px-1.5 py-2 text-left text-xs sm:px-3 sm:py-2.5 sm:text-sm ${focusRing} ${
                      isLit ? "border-(--color-accent)/50 bg-(--color-accent-soft) font-semibold" : "border-(--color-border) text-(--color-text-muted) hover:text-(--color-text)"
                    }`}
                  >
                    <span className="mr-2 block font-heading text-xs text-(--color-accent) xl:inline">0{i + 1}</span>
                    {item.tab}
                    {!prefersReducedMotion && (
                      <span
                        ref={(el) => {
                          fillRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-(--color-accent)"
                        style={{ transform: "scaleX(0)" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative self-center md:col-start-1 md:row-span-5 md:row-start-1">
              <div className="mx-auto aspect-[390/500] w-full max-w-[min(20rem,calc((100svh-22rem)*0.78))] md:max-w-[calc((100svh-9rem)*0.78)]">
                {isNear && (
                  <Suspense fallback={null}>
                    <LayersScene
                      lang={lang}
                      phase={phase}
                      built={prefersReducedMotion || isMissing ? TOP : active}
                      isMissing={isMissing}
                      highlight={isMissing ? null : (hovered ?? pinnedPoint)}
                      onSelect={goTo}
                    />
                  </Suspense>
                )}
              </div>
              {/* Beside the picture's empty corner, away from the back-to-top button */}
              <PauseButton isPaused={isPaused} onClick={toggle} className="absolute top-0 right-0" />
            </div>

            <div className="md:col-start-2 md:row-start-4">
              {/* All texts share one grid cell, so nothing below ever moves */}
              <div aria-live={prefersReducedMotion || isMissing ? "polite" : "off"} className="grid rounded-lg bg-(--color-surface-2) px-4 py-3 text-sm">
                {messages.map(({ label, text, color, isShown }) => (
                  <p key={text} className={`col-start-1 row-start-1 ${isShown ? "scene-pop" : "invisible"}`}>
                    <strong className={`block font-semibold ${color}`}>{label}</strong>
                    <span className="break-words">{text}</span>
                  </p>
                ))}
                <p className={`col-start-1 row-start-1 self-center font-heading text-base font-semibold text-(--color-accent) sm:text-lg ${phase === FINALE ? "scene-pop" : "invisible"}`}>{finale}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                <button type="button" onClick={toggleMissing} className={`${actionClass} border-(--color-border)`}>
                  <Layers2 size={16} aria-hidden="true" className="max-sm:hidden" />
                  {isMissing ? restoreButton : withoutButton}
                </button>
                {active === TOP && (
                  <button
                    type="button"
                    aria-pressed={phase === RETURN}
                    onClick={() => goTo(phase === RETURN ? TOP : RETURN)}
                    className={`${actionClass} ${phase === RETURN ? "border-(--color-info) text-(--color-info)" : "border-(--color-border)"}`}
                  >
                    <CornerDownLeft size={16} aria-hidden="true" className="max-sm:hidden" />
                    {returnButton}
                  </button>
                )}
              </div>
            </div>

            {isWide && (
              // All panels share one grid cell, so switching never changes the height
              <div className="grid md:col-start-2 md:row-start-3">
                {items.map((item, i) => (
                  <div key={item.tab} role="tabpanel" id={`layer-panel-${i}`} aria-labelledby={`layer-tab-${i}`} className={`col-start-1 row-start-1 ${i === active ? "" : "invisible"}`}>
                    <LayerSummary item={item} />
                    <ul className="space-y-0.5">
                      {item.points.map((point, k) => {
                        const isPinned = pinnedPoint === k && i === active;
                        return (
                          <li key={point} className={i === active ? "scene-pop" : ""} style={{ animationDelay: `${0.15 + k * 0.15}s` }}>
                            <button
                              type="button"
                              aria-pressed={isPinned}
                              onClick={() => pin(k)}
                              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(k)}
                              onPointerLeave={() => setHovered(null)}
                              className={`-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-(--color-accent-soft) ${focusRing} ${isPinned ? "bg-(--color-accent-soft)" : ""}`}
                            >
                              <PointIcon layer={i} point={k} isFilled={isPinned} />
                              {point}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {!isWide && (
        <ol className="mx-auto mt-6 max-w-6xl space-y-4 px-6">
          {items.map((item, i) => (
            <li key={item.tab} id={`layer-panel-${i}`}>
              <Reveal className="rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-5">
                <p className="mb-1 font-heading text-sm font-semibold text-(--color-accent)">
                  0{i + 1} {item.tab}
                </p>
                <LayerSummary item={item} />
                <ul className="space-y-2">
                  {item.points.map((point, k) => (
                    <li key={point} className="flex items-center gap-3 text-sm">
                      <PointIcon layer={i} point={k} />
                      {point}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

type Summary = { title: string; text: string; fact: string; factLabel: string };
function LayerSummary({ item }: { item: Summary }) {
  return (
    <div className="mb-4 grid gap-x-6 gap-y-3 lg:grid-cols-[1fr_11rem]">
      <div>
        <h3 className="mb-2 font-heading text-xl font-semibold">{item.title}</h3>
        <p className="text-(--color-text-muted)">{item.text}</p>
      </div>
      <p className="flex items-center gap-3 border-l-2 border-(--color-accent) pl-4 lg:block lg:self-start">
        <strong className="font-heading text-2xl whitespace-nowrap text-(--color-accent)">{item.fact}</strong>
        <span className="block text-xs text-(--color-text-muted)">{item.factLabel}</span>
      </p>
    </div>
  );
}

// The same icon marks the matching part of the picture
function PointIcon({ layer, point, isFilled = false }: { layer: number; point: number; isFilled?: boolean }) {
  const Icon = layerIcons[layer][point];
  return (
    <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-(--color-accent) ${isFilled ? "bg-(--color-accent) text-(--color-bg)" : "text-(--color-accent)"}`}>
      <Icon size={15} />
    </span>
  );
}
