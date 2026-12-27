import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { buildGraph, type GraphNode, type TopicArea } from "../data/graph";
import { publicationPath } from "../data/publications";
import { focusRing } from "../styles/focusRing";
import { AREA_COLORS, AREAS, careerTotals, FONT, LABEL_GAP, layoutCareer, nameLines, WIDTH } from "./graphLayout";
import { sceneText, type Lang } from "./text";

const YEAR_MS = 2600;
const EASE = "cubic-bezier(.4,0,.2,1)";
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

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

/** A line that is drawn from its start to its end; needs pathLength={1} */
const drawn = (isDrawn: boolean, delay = 0): CSSProperties => ({
  strokeDasharray: 1,
  strokeDashoffset: isDrawn ? 0 : 1,
  transition: `stroke-dashoffset .8s ${EASE} ${isDrawn ? delay : 0}s, opacity .5s`,
});

// The career as a stream: years from left to right, one lane per area. Each year brings its jobs and publications,
// and light runs from them to the technologies they used; new ones begin a line, known ones light up again.
// The last stop shows the whole picture with its totals.
export default function GraphScene({ lang, playing, picked: pickedId, onPick, isPinned, growth, onJump }: GraphSceneProps) {
  const t = sceneText[lang].graph;
  const prefersReducedMotion = useReducedMotion();
  const graph = useMemo(() => buildGraph(lang), [lang]);
  const { nodes, links } = graph;
  const { places, topics, lanes, years, order, step: columnWidth, height } = useMemo(() => layoutCareer(graph), [graph]);
  const totals = useMemo(() => careerTotals(graph), [graph]);
  const usesTopic = useMemo(() => new Set(links.map(([source, topic]) => `${source}-${topic}`)), [links]);

  const finale = years.length; // one stop after the last year
  const [chosenArea, setArea] = useState<TopicArea | "all">("all");
  const [chosenStep, setStep] = useState(prefersReducedMotion ? finale : 0);
  const [isHeld, setIsHeld] = useState(false); // the visitor chose a year, so the map stays there

  // While the card is pinned, every year is one stop of the scroll way
  const lastStop = useRef(0);
  const isPickedHere = useRef(false); // not among the skills above; ends when the visitor scrolls on
  useMotionValueEvent(growth, "change", (progress) => {
    const stop = Math.min(Math.floor(progress * (finale + 1)), finale);
    if (!isPinned || stop === lastStop.current) return;
    lastStop.current = stop;
    setStep(stop);
    setIsHeld(false);
    setHovered(null);
    if (isPickedHere.current) onPick(null);
    isPickedHere.current = false;
  });

  // Pointing at something wins over a clicked point, which wins over the year
  const [hovered, setHovered] = useState<number | null>(null);
  const pickedIndex = nodes.findIndex(({ id }) => id === pickedId);
  const picked = pickedIndex === -1 ? null : pickedIndex;
  // A technology chosen among the skills is always shown, whatever year or filter is set
  const pickedNode = picked === null ? undefined : nodes[picked];
  const step = pickedNode && chosenStep < finale && pickedNode.since > years[chosenStep].year ? finale : chosenStep;
  const area = pickedNode?.area && pickedNode.area !== chosenArea ? "all" : chosenArea;
  const yearIndex = Math.min(step, finale - 1);
  const { year } = years[yearIndex];
  const chosen = hovered ?? picked;
  const isFinale = step === finale && chosen === null;

  const isShown = (node: GraphNode) => node.since <= year;
  const isInArea = (node: GraphNode) => area === "all" || node.kind !== "topic" || node.area === area;
  // Without a chosen point: everything that began in the year on show
  const focus = chosen !== null ? [chosen] : isFinale ? [] : order.filter((i) => nodes[i].since === year);
  const isLitUse = (source: number, topic: number) => isFinale || focus.includes(topic) || (focus.includes(source) && usesTopic.has(`${source}-${topic}`));
  const isLitTopic = (topic: number) => isFinale || focus.some((f) => f === topic || usesTopic.has(`${f}-${topic}`));

  const isRunning = playing && !isPinned && !prefersReducedMotion && chosen === null && !isHeld && step < finale;
  useEffect(() => {
    if (!isRunning) return;
    const id = setTimeout(() => setStep((s) => s + 1), YEAR_MS);
    return () => clearTimeout(id);
  }, [isRunning, step]);

  function goTo(next: number, hold: boolean) {
    onPick(null);
    setHovered(null);
    setStep(next);
    setIsHeld(hold);
    if (isPinned) {
      lastStop.current = next;
      onJump((next + 0.5) / (finale + 1));
    }
  }

  function pick(i: number) {
    isPickedHere.current = true;
    onPick(picked === i ? null : nodes[i].id);
  }

  // One tab stop for the whole map; the arrow keys lead to the nearest point in their direction
  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const canReach = (i: number) => isShown(nodes[i]) && isInArea(nodes[i]);
  const [lastFocused, setLastFocused] = useState(order[0]);
  const tabStop = canReach(lastFocused) ? lastFocused : order[0];
  function handleKey(e: KeyboardEvent, i: number) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(i);
      return;
    }
    const direction = ARROWS[e.key];
    if (!direction) return;
    e.preventDefault();
    const [dx, dy] = direction;
    let next: number | null = null;
    let shortest = Infinity;
    places.forEach((place, k) => {
      if (k === i || !canReach(k)) return;
      const [x, y] = [place.x - places[i].x, place.y - places[i].y];
      const ahead = x * dx + y * dy;
      const distance = ahead + 3 * Math.abs(x * dy + y * dx);
      if (ahead > 1 && distance < shortest) [next, shortest] = [k, distance];
    });
    if (next !== null) nodeRefs.current[next]?.focus();
  }
  const nodeProps = (i: number) => ({
    ref: (el: SVGGElement | null) => void (nodeRefs.current[i] = el),
    role: "button",
    tabIndex: i === tabStop ? 0 : -1,
    "aria-label": `${t.kinds[nodes[i].kind]}: ${nodes[i].label}`,
    "aria-pressed": picked === i,
    "aria-hidden": canReach(i) ? undefined : true,
    className: "career-node cursor-pointer outline-none",
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHovered(i),
    onFocus: (e: React.FocusEvent) => {
      setLastFocused(i);
      if (e.currentTarget.matches(":focus-visible")) setHovered(i);
    },
    onBlur: () => setHovered(null),
    onClick: () => pick(i),
    onKeyDown: (e: KeyboardEvent) => handleKey(e, i),
  });

  const topicsShown = nodes.filter((node) => node.kind === "topic" && isShown(node) && isInArea(node));
  const newTopics = topicsShown.filter((node) => node.since === year);
  const chosenNode = chosen === null ? undefined : nodes[chosen];
  const usedAgain = nodes.filter((node, i) => node.kind === "topic" && node.since < year && isInArea(node) && focus.some((f) => usesTopic.has(`${f}-${i}`)));
  const names = (list: GraphNode[]) => list.map(({ label }) => label).join(" · ");
  const front = step === finale ? WIDTH - 8 : years[yearIndex].end;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div role="group" aria-label={t.filter} className="flex flex-wrap items-center gap-2">
          {(["all", ...AREAS] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === area}
              onClick={() => {
                if (pickedNode?.kind === "topic") onPick(null);
                setArea(id);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${focusRing} ${id === area ? "border-(--color-accent) bg-(--color-accent-soft) font-medium" : "border-(--color-border) text-(--color-text-muted) hover:border-(--color-accent)"}`}
            >
              {id !== "all" && <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: AREA_COLORS[id] }} />}
              {t.areas[id]}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--color-text-muted)">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-full bg-(--color-text)" />
            {t.kinds.job}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rotate-45 border-2 border-(--color-text)" />
            {t.kinds.publication}
          </li>
          <li className="flex items-center gap-1.5">
            <svg aria-hidden="true" width="34" height="10">
              <path d="M5 5H29" stroke="var(--color-text-muted)" strokeWidth="2" opacity="0.5" />
              <circle cx="5" cy="5" r="4" fill="var(--color-text-muted)" />
              <circle cx="29" cy="5" r="4" fill="var(--color-text-muted)" />
            </svg>
            {t.reuse}
          </li>
        </ul>
      </div>

      <div className="grid gap-x-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="mx-auto w-full lg:max-w-[calc((100svh-13.5rem)*1.36)] lg:min-w-[42rem]">
          <svg viewBox={`0 0 ${WIDTH} ${height}`} role="group" aria-label={t.label} className="block w-full select-none" onPointerLeave={() => setHovered(null)}>
            <defs>
              <linearGradient id="career-front">
                <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0" />
                <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0.16" />
              </linearGradient>
            </defs>

            {lanes.map(({ area: lane, top, height: laneHeight }) => (
              <g key={lane} opacity={area === "all" || area === lane ? 1 : 0.35} style={{ transition: "opacity .4s" }}>
                <rect x="1" y={top} width={WIDTH - 2} height={laneHeight} rx="10" fill={AREA_COLORS[lane]} opacity="0.055" />
                <text x="12" y={top + laneHeight - 11} fontSize="12.5" fontWeight="700" fill={AREA_COLORS[lane]}>
                  {t.areas[lane]}
                </text>
              </g>
            ))}

            {/* Today's place in the story, moving to the right */}
            <g opacity={step === finale ? 0 : 1} style={{ transform: `translateX(${front}px)`, transition: `transform .9s ${EASE}, opacity .6s` }}>
              <rect x={-columnWidth} y="8" width={columnWidth} height={height - 12} fill="url(#career-front)" />
              <path d={`M0 8V${height - 4}`} stroke="var(--color-accent)" strokeWidth="1.5" opacity="0.7" />
            </g>

            {/* Light from a job (above) or a publication (below) to what it used */}
            {order.map((source) => {
              const { x, y } = places[source];
              const reached = links.filter(([s, topic]) => s === source && isLitUse(source, topic) && isInArea(nodes[topic])).map(([, topic]) => places[topic].y);
              const isLit = !isFinale && isShown(nodes[source]) && reached.length > 0;
              const end = nodes[source].kind === "job" ? Math.max(...reached, y) : Math.min(...reached, y);
              return <path key={source} d={`M${x} ${y}V${end}`} pathLength={1} fill="none" stroke="var(--color-text)" strokeWidth="1.5" opacity={isLit ? 0.45 : 0} style={drawn(isLit)} />;
            })}

            {[...topics].map(([i, topic]) => {
              const node = nodes[i];
              const color = AREA_COLORS[node.area!];
              const isVisible = isShown(node);
              const isLit = isLitTopic(i);
              const last = topic.uses.at(-1)!.x;
              return (
                <g key={node.id} {...nodeProps(i)} opacity={!isVisible ? 0 : !isInArea(node) ? 0.1 : isLit ? 1 : 0.6} style={{ transition: "opacity .45s", pointerEvents: canReach(i) ? undefined : "none" }}>
                  <rect className="career-ring" x={topic.x - LABEL_GAP - topic.labelWidth - 4} y={topic.y - 10} width={last - topic.x + topic.labelWidth + LABEL_GAP + 14} height="20" rx="6" fill="transparent" />
                  {topic.uses.slice(1).map((use, k) => {
                    const from = topic.uses[k].x;
                    const isReached = isShown(nodes[use.source]);
                    // The way up to a chosen job or publication shows that the technology was brought along
                    const isWay = isFinale || focus.includes(i) || focus.some((f) => usesTopic.has(`${f}-${i}`) && places[f].x >= use.x);
                    return <path key={use.source} d={`M${from} ${topic.y}H${use.x}`} pathLength={1} fill="none" stroke={color} strokeWidth={isWay ? 2.5 : 2} opacity={isWay ? 0.6 : 0.3} style={drawn(isReached, 0.15)} />;
                  })}
                  {isFinale && !prefersReducedMotion && topic.uses.length > 1 && (
                    <path d={`M${topic.x} ${topic.y}H${last}`} pathLength={1} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" className="career-pulse" style={{ animationDelay: `${(topic.x / WIDTH) * 1.4}s` }} />
                  )}
                  {topic.uses.map((use) => {
                    const isReached = isShown(nodes[use.source]);
                    const isNow = isLitUse(use.source, i);
                    return (
                      <circle
                        key={use.source}
                        cx={use.x}
                        cy={topic.y}
                        r={isNow && !isFinale ? 6 : 4.5}
                        fill={color}
                        stroke="var(--color-surface)"
                        strokeWidth="2"
                        style={{
                          transformBox: "fill-box",
                          transformOrigin: "center",
                          transform: isReached ? "none" : "scale(0)",
                          transition: `transform .45s cubic-bezier(.3,1.6,.6,1) ${isReached ? 0.35 : 0}s, r .3s`,
                        }}
                      />
                    );
                  })}
                  <text x={topic.x - LABEL_GAP} y={topic.y + 4.5} textAnchor="end" fontSize={FONT} fontWeight={isLit && !isFinale ? 650 : 500} fill="var(--color-text)" stroke="var(--color-surface)" strokeWidth="4" paintOrder="stroke">
                    {node.label}
                  </text>
                </g>
              );
            })}

            {order.map((i) => {
              const node = nodes[i];
              const { x, y } = places[i];
              const isJob = node.kind === "job";
              const lines = nameLines(node.label.replace(/ \d{4}$/, ""));
              const isActive = focus.includes(i);
              const isLit = isActive || isFinale || focus.some((f) => usesTopic.has(`${i}-${f}`));
              return (
                <g key={node.id} {...nodeProps(i)} opacity={!isShown(node) ? 0 : isLit ? 1 : 0.6} style={{ transition: "opacity .45s", pointerEvents: isShown(node) ? undefined : "none" }}>
                  <rect className="career-ring" x={x - columnWidth / 2 + 1} y={isJob ? 2 : y - 12} width={columnWidth - 2} height={isJob ? y + 11 : 67} rx="8" fill="transparent" />
                  {isActive && <circle cx={x} cy={y} r="13" fill="var(--color-accent)" opacity="0.22" />}
                  {isJob ? (
                    <circle cx={x} cy={y} r="8" fill={isActive ? "var(--color-accent)" : "var(--color-text)"} stroke="var(--color-surface)" strokeWidth="2" />
                  ) : (
                    <rect x={x - 5.5} y={y - 5.5} width="11" height="11" transform={`rotate(45 ${x} ${y})`} fill={isActive ? "var(--color-accent)" : "var(--color-surface)"} stroke={isActive ? "var(--color-accent)" : "var(--color-text)"} strokeWidth="2" />
                  )}
                  {lines.map((line, k) => (
                    <text key={k} x={x} y={isJob ? y - 14 - (lines.length - 1 - k) * 14 : y + 23 + k * 13.5} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-text)" stroke="var(--color-surface)" strokeWidth="4" paintOrder="stroke">
                      {line}
                    </text>
                  ))}
                </g>
              );
            })}
          </svg>

          {/* Every year stands under its own columns */}
          <ol aria-label={t.years} className="relative mt-1 h-10">
            <li aria-hidden="true" className="absolute inset-x-0 top-[13px] h-0.5 bg-(--color-scene-line)">
              <span className="block h-full origin-left bg-(--color-accent)" style={{ transform: `scaleX(${front / WIDTH})`, transition: `transform .9s ${EASE}` }} />
            </li>
            {years.map(({ year: label, x }, i) => (
              <li key={label} className="absolute top-0 -translate-x-1/2" style={{ left: `${(x / WIDTH) * 100}%` }}>
                <button
                  type="button"
                  aria-current={i === yearIndex ? "step" : undefined}
                  onClick={() => goTo(i, true)}
                  className={`flex w-10 cursor-pointer flex-col items-center gap-0.5 rounded pt-1.5 text-xs ${focusRing} ${i === yearIndex ? "font-semibold text-(--color-text)" : "text-(--color-text-muted) hover:text-(--color-text)"}`}
                >
                  <span className={`size-4 rounded-full border-2 transition-colors duration-500 ${i <= yearIndex ? "border-(--color-accent) bg-(--color-accent)" : "border-(--color-scene-line) bg-(--color-surface)"} ${i === yearIndex ? "ring-4 ring-(--color-accent-soft)" : ""}`} />
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="min-h-[26rem] max-lg:mt-3 max-lg:border-t max-lg:border-(--color-border) max-lg:pt-4 lg:min-h-[27rem] lg:border-l lg:border-(--color-border) lg:pl-6">
          {isFinale ? (
            <div key="finale" className="panel-in">
              <p className="font-heading text-3xl leading-tight font-bold text-(--color-accent) tabular-nums">
                {years[0].year}–{year}
              </p>
              <p className="mt-3 font-heading text-lg leading-snug font-semibold">{t.finale}</p>
              <ul className="mt-5 space-y-3">
                {totals.areas.map(({ area: id, count }) => (
                  <li key={id} className="text-sm">
                    <span className="flex justify-between">
                      {t.areas[id]} <strong className="tabular-nums">{count}</strong>
                    </span>
                    <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-(--color-surface-2)">
                      <span className="scene-grow block h-full rounded-full" style={{ width: `${(count / Math.max(...totals.areas.map((a) => a.count))) * 100}%`, background: AREA_COLORS[id] }} />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-(--color-text-muted)">{t.growth.replace("{total}", String(topicsShown.length))}</p>
              {totals.always.length > 0 && (
                <p className="mt-1 text-sm text-(--color-text-muted)">
                  {t.always}: <span className="text-(--color-text)">{names(totals.always)}</span>
                </p>
              )}
            </div>
          ) : chosenNode?.kind === "topic" ? (
            <div key={chosenNode.id} className="panel-in">
              <p className="text-sm font-semibold" style={{ color: AREA_COLORS[chosenNode.area!] }}>
                {t.areas[chosenNode.area!]}
              </p>
              <p className="font-heading text-2xl leading-tight font-bold">{chosenNode.label}</p>
              <p className="mt-1 text-sm text-(--color-text-muted)">{t.since.replace("{year}", String(chosenNode.since))}</p>
              <ol className="mt-4 space-y-2.5 border-l-2 pl-4" style={{ borderColor: AREA_COLORS[chosenNode.area!] }}>
                {topics.get(chosen!)!.uses.map(({ source }) => (
                  <li key={source} className="text-sm leading-snug">
                    <span className="text-(--color-text-muted) tabular-nums">{nodes[source].since}</span> <SourceLink node={nodes[source]} />
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div key={chosenNode?.id ?? year} className="panel-in">
              <p className="font-heading text-5xl leading-none font-bold text-(--color-accent) tabular-nums">{chosenNode?.since ?? year}</p>
              {!chosenNode && <p className="mt-2 text-sm font-medium">{t.growth.replace("{total}", String(topicsShown.length))}</p>}
              <ul className="mt-5 space-y-4">
                {focus.map((i) => (
                  <li key={nodes[i].id}>
                    <p className="text-xs font-semibold text-(--color-text-muted)">{t.kinds[nodes[i].kind]}</p>
                    <p className="font-heading leading-snug font-semibold">
                      <SourceLink node={nodes[i]} />
                    </p>
                    {nodes[i].meta && <p className="mt-0.5 text-sm text-(--color-text-muted)">{nodes[i].meta}</p>}
                  </li>
                ))}
              </ul>
              {chosenNode ? (
                <p className="mt-4 text-sm text-(--color-text-muted)">
                  {t.connected}: <span className="text-(--color-text)">{names(nodes.filter((node, i) => usesTopic.has(`${chosen}-${i}`) && isInArea(node)))}</span>
                </p>
              ) : (
                <>
                  {newTopics.length > 0 && (
                    <p className="mt-4 text-sm text-(--color-text-muted)">
                      {t.newTopics}: <span className="text-(--color-text)">{names(newTopics)}</span>
                    </p>
                  )}
                  {usedAgain.length > 0 && (
                    <p className="mt-2 text-sm text-(--color-text-muted)">
                      {t.usedAgain}: <span className="text-(--color-text)">{names(usedAgain)}</span>
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 flex min-h-6 items-center gap-5 pr-12">
        <p className="text-xs text-(--color-text-muted)">{t.hint}</p>
        {!prefersReducedMotion && !isPinned && (
          <button type="button" onClick={() => goTo(0, false)} className={`touch-target inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}>
            <RotateCcw size={14} aria-hidden="true" />
            {t.replay}
          </button>
        )}
      </div>
    </div>
  );
}

/** To the job in the resume or to the page of the publication */
function SourceLink({ node }: { node: GraphNode }) {
  const Icon = node.kind === "job" ? ArrowRight : ArrowUpRight;
  return (
    <Link to={node.slug ? publicationPath(node.slug) : { hash: `#${node.id}` }} className={`rounded underline decoration-(--color-accent) underline-offset-4 ${focusRing}`}>
      {node.title} <Icon size={14} aria-hidden="true" className="inline" />
    </Link>
  );
}
