import { useEffect, useMemo, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { buildGraph, type GraphNode, type TopicArea } from "../data/graph";
import { publicationPath } from "../data/publications";
import { focusRing } from "../styles/focusRing";
import { layoutGraph } from "./graphLayout";
import { sceneText, type Lang } from "./text";

const TOUR_MS = 3600;
const YEAR_MS = 1900;
const [WIDTH, HEIGHT] = [860, 540];
const DRIFT = 5;
const colors: Record<GraphNode["kind"], string> = { job: "var(--color-accent)", publication: "var(--color-info)", topic: "var(--color-text-muted)" };

type GraphSceneProps = {
  lang: Lang;
  playing: boolean;
  picked: string | null;
  onPick: (id: string | null) => void;
  /** The card stays in place and scrolling moves through the years; otherwise they follow a clock */
  isPinned: boolean;
  /** 0 to 1 on the scroll way */
  growth: MotionValue<number>;
  /** Asks to scroll to another place on it */
  onJump: (progress: number) => void;
};

// The map grows from the first job to today. Each year shows what began in it and which technologies were new;
// at the end the map points at one job or publication after another.
export default function GraphScene({ lang, playing, picked: pickedId, onPick, isPinned, growth, onJump }: GraphSceneProps) {
  const t = sceneText[lang].graph;
  const prefersReducedMotion = useReducedMotion();
  const graph = useMemo(() => buildGraph(lang), [lang]);
  const spots = useMemo(() => layoutGraph(graph, WIDTH, HEIGHT, { x: 80, y: 34 }), [graph]);
  const neighbours = useMemo(
    () => graph.nodes.map((_, i) => new Set(graph.links.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])))),
    [graph],
  );
  const tourStops = useMemo(() => graph.nodes.flatMap((node, i) => (node.kind === "topic" ? [] : [i])), [graph]);

  const years = useMemo(() => [...new Set(graph.nodes.map((node) => node.since))].sort((a, b) => a - b), [graph]);

  const [chosenArea, setArea] = useState<TopicArea | "all">("all");
  const [chosenStep, setStep] = useState(prefersReducedMotion ? years.length - 1 : 0);
  const [isHeld, setIsHeld] = useState(false); // the visitor chose a year, so the map stays there

  // While the card is pinned, every year is one stop of the scroll way
  const lastStop = useRef(0);
  const isPickedHere = useRef(false); // not among the skills above; ends when the visitor scrolls on
  useMotionValueEvent(growth, "change", (progress) => {
    const stop = Math.min(Math.floor(progress * years.length), years.length - 1);
    if (!isPinned || stop === lastStop.current) return;
    lastStop.current = stop;
    setStep(stop);
    setTourStep(0);
    setIsHeld(false);
    setHovered(null);
    if (isPickedHere.current) onPick(null);
    isPickedHere.current = false;
  });

  // Hovering wins over a clicked node, which wins over the automatic tour.
  const [hovered, setHovered] = useState<number | null>(null);
  const picked = pickedId === null ? null : graph.nodes.findIndex(({ id }) => id === pickedId);
  // A technology chosen among the skills is always shown, whatever year or filter is set
  const pickedNode = picked === null ? undefined : graph.nodes[picked];
  const step = pickedNode && pickedNode.since > years[chosenStep] ? years.length - 1 : chosenStep;
  const area = pickedNode?.area && pickedNode.area !== chosenArea ? "all" : chosenArea;
  const isComplete = step === years.length - 1;
  const isShown = (node: GraphNode) => node.since <= years[step];
  const isInArea = (node: GraphNode) => area === "all" || node.kind !== "topic" || node.area === area;
  const [tourStep, setTourStep] = useState(0);
  const chosen = hovered ?? picked ?? (isComplete && !isHeld && tourStep > 0 ? tourStops[(tourStep - 1) % tourStops.length] : null);
  // Without a chosen point: everything that began in the year on show
  const focus = chosen === null ? tourStops.filter((i) => graph.nodes[i].since === years[step]) : [chosen];
  const isTouring = playing && !prefersReducedMotion && hovered === null && picked === null && !isHeld;
  useEffect(() => {
    if (!isTouring || (isPinned && !isComplete)) return;
    const id = setTimeout(() => (isComplete ? setTourStep((s) => s + 1) : setStep((s) => s + 1)), isComplete ? TOUR_MS : YEAR_MS);
    return () => clearTimeout(id);
  }, [isTouring, isPinned, tourStep, step, isComplete]);

  function goTo(next: number, hold: boolean) {
    onPick(null);
    setHovered(null);
    setStep(next);
    setTourStep(0);
    setIsHeld(hold);
    if (isPinned) {
      lastStop.current = next;
      onJump((next + 0.5) / years.length);
    }
  }

  // Everything floats a little; positions are written straight to the DOM to keep React out of it.
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const linkRefs = useRef<(SVGPathElement | null)[]>([]);
  const time = useRef(0);
  useEffect(() => {
    const place = () => {
      const now = spots.map((p, i) => ({
        x: p.x + Math.sin(time.current * 0.5 + i * 1.9) * DRIFT,
        y: p.y + Math.cos(time.current * 0.42 + i * 2.7) * DRIFT,
      }));
      now.forEach((p, i) => nodeRefs.current[i]?.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`));
      graph.links.forEach(([a, b], i) => linkRefs.current[i]?.setAttribute("d", `M${now[a].x.toFixed(1)} ${now[a].y.toFixed(1)}L${now[b].x.toFixed(1)} ${now[b].y.toFixed(1)}`));
    };
    place();
    if (!playing || prefersReducedMotion) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      time.current += Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      place();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [graph, spots, playing, prefersReducedMotion]);

  const related = [...neighbours[focus[0]]].map((i) => graph.nodes[i]).filter((item) => isShown(item) && isInArea(item));
  const topicsShown = graph.nodes.filter((item) => item.kind === "topic" && isShown(item) && isInArea(item));
  const newTopics = topicsShown.filter((item) => item.since === years[step]);
  const summary = t.growth.replace("{total}", String(topicsShown.length));

  return (
    <div>
      <div role="group" aria-label={t.filter} className="mb-2 flex flex-wrap items-center gap-2">
        {(["all", "ot", "ai", "dev"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === area}
            onClick={() => {
              if (pickedNode?.kind === "topic") onPick(null);
              setArea(id);
            }}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${focusRing} ${id === area ? "border-(--color-accent) bg-(--color-accent-soft) font-medium" : "border-(--color-border) text-(--color-text-muted) hover:border-(--color-accent)"}`}
          >
            {t.areas[id]}
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t.label} className="mx-auto block w-full select-none lg:max-w-[calc((100svh-15rem)*1.59)] lg:min-w-[42rem]" onPointerLeave={() => setHovered(null)}>
          {graph.links.map(([a, b], i) => {
            const isVisible = [a, b].every((k) => isShown(graph.nodes[k]) && isInArea(graph.nodes[k]));
            const isLit = isVisible && (focus.includes(a) || focus.includes(b));
            return (
              <path
                key={i}
                ref={(el) => {
                  linkRefs.current[i] = el;
                }}
                stroke={isLit ? "var(--color-accent)" : "var(--color-scene-line)"}
                strokeWidth={isLit ? 2 : 1}
                strokeDasharray={isLit ? "3 7" : undefined}
                strokeLinecap="round"
                opacity={isLit ? 1 : isVisible ? 0.45 : 0}
                style={{ transition: "opacity .6s" }}
                className={isLit ? "graph-flow" : undefined}
              />
            );
          })}
          {graph.nodes.map((item, i) => {
            const isVisible = isShown(item);
            const isActive = focus.includes(i);
            const isLit = isInArea(item) && (isActive || focus.some((f) => neighbours[f].has(i)));
            const radius = item.kind === "topic" ? 5 + Math.min(neighbours[i].size, 6) * 0.9 : 13;
            return (
              <g
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                opacity={!isVisible ? 0 : isLit ? 1 : isInArea(item) ? 0.45 : 0.12}
                className="cursor-pointer"
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onClick={() => {
                    isPickedHere.current = true;
                    onPick(picked === i ? null : item.id);
                  }}
                style={{ transition: "opacity .35s", pointerEvents: isVisible ? undefined : "none" }}
              >
                <g style={{ transform: isVisible ? "none" : "scale(0)", transition: "transform .6s cubic-bezier(.3,1.6,.6,1)" }}>
                <circle r={radius + 14} fill="transparent" />
                {isActive && <circle r={radius + 8} fill={colors[item.kind]} opacity="0.2" className="scene-blink" />}
                <circle
                  r={radius}
                  fill={item.kind === "topic" && !isLit ? "var(--color-surface-2)" : colors[item.kind]}
                  stroke={colors[item.kind]}
                  strokeWidth="2"
                />
                  <text
                    y={radius + 16}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={item.kind === "topic" ? 500 : 700}
                    fill="var(--color-text)"
                    stroke="var(--color-surface)"
                    strokeWidth="4"
                    paintOrder="stroke"
                  >
                    {item.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        <div className="max-lg:order-last max-lg:mt-3 min-h-[19rem] max-lg:border-t max-lg:border-(--color-border) max-lg:pt-4 lg:min-h-[27rem] lg:border-l lg:border-(--color-border) lg:pl-6">
          <p key={years[step]} className="scene-pop font-heading text-5xl leading-none font-bold text-(--color-accent) tabular-nums">
            {years[step]}
          </p>
          <p className="mt-2 text-sm font-medium">{summary}</p>
          <ul className="mt-5 space-y-4">
            {focus.map((i) => graph.nodes[i]).map((node) => (
              <li key={node.id}>
                <p className="text-xs font-semibold tracking-wide uppercase" style={{ color: colors[node.kind] }}>
                  {t.kinds[node.kind]}
                </p>
                <p className="font-heading leading-snug font-semibold">
                  {node.slug ? (
                    <Link to={publicationPath(node.slug)} className={`rounded underline decoration-(--color-accent) underline-offset-4 ${focusRing}`}>
                      {node.title} <ArrowUpRight size={15} aria-hidden="true" className="inline" />
                    </Link>
                  ) : (
                    node.title
                  )}
                </p>
                {node.meta && <p className="text-sm text-(--color-text-muted)">{node.meta}</p>}
              </li>
            ))}
          </ul>
          {(chosen !== null || newTopics.length > 0) && (
            <p className="mt-4 text-sm text-(--color-text-muted)">
              {chosen === null ? t.newTopics : t.connected}: <span className="text-(--color-text)">{(chosen === null ? newTopics : related).map(({ label }) => label).join(" · ")}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-5">
        <ol aria-label={t.years} className="relative flex grow justify-between">
          <li aria-hidden="true" className="absolute top-[13px] right-5 left-5 h-0.5 bg-(--color-scene-line)">
            <span className="block h-full origin-left bg-(--color-accent) transition-transform duration-500" style={{ transform: `scaleX(${step / (years.length - 1)})` }} />
          </li>
          {years.map((year, i) => (
            <li key={year} className="relative">
              <button
                type="button"
                aria-current={i === step ? "step" : undefined}
                onClick={() => goTo(i, true)}
                className={`flex w-10 cursor-pointer flex-col items-center gap-0.5 rounded pt-1.5 text-xs ${focusRing} ${i === step ? "font-semibold text-(--color-text)" : "text-(--color-text-muted) hover:text-(--color-text)"}`}
              >
                <span className={`size-4 rounded-full border-2 transition-colors duration-500 ${i <= step ? "border-(--color-accent) bg-(--color-accent)" : "border-(--color-scene-line) bg-(--color-surface)"} ${i === step ? "ring-4 ring-(--color-accent-soft)" : ""}`} />
                {year}
              </button>
            </li>
          ))}
        </ol>
        {!prefersReducedMotion && !isPinned && (
          <button type="button" onClick={() => goTo(0, false)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded pt-1 text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}>
            <RotateCcw size={14} aria-hidden="true" />
            {t.replay}
          </button>
        )}
      </div>
      <p className="mt-2 pr-12 text-xs text-(--color-text-muted)">{t.hint}</p>
    </div>
  );
}
