import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { MotionValue } from "framer-motion";
import { Check, TriangleAlert } from "lucide-react";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { focusRing } from "../styles/focusRing";
import { FLOW_COLORS, FLOW_SHAPES, UnsFlow } from "./UnsFlow";
import { BROKEN, buildGeometry, COMPACT, mixPoints, morphOf, onCurve, PER_SIDE, STAGES, stateAt, stepFill, STEPS, toPath, WIDE } from "./unsGeometry";
import { sceneText, type Lang } from "./text";

const SENSOR = 3; // where the followed value comes from
const SLOW_LINKS = [0, 6, 10, 16, 21]; // links with a value crawling along them in the "before" picture

type UnsSceneProps = {
  lang: Lang;
  playing: boolean;
  /** 0 = scattered systems, 1 = everything runs through the hub; unsGeometry.stateAt says what happens in between */
  progress: MotionValue<number>;
  /** Asks to go to another progress value */
  onJump: (progress: number) => void;
};

export default function UnsScene({ lang, playing, progress, onJump }: UnsSceneProps) {
  const t = sceneText[lang].uns;
  const isWide = useMediaQuery("(min-width: 640px)");
  const g = isWide ? WIDE : COMPACT;
  const { nodes, tangled, hub, flow } = useMemo(() => buildGeometry(g), [g]);
  const [centerX, centerY] = [g.w / 2, g.h / 2];

  const [{ stage, step, connections, solved, levels, isConnected, isDelivered }, setState] = useState(() => stateAt(progress.get()));
  const stepsRef = useRef<HTMLOListElement>(null);
  const tangleRef = useRef<SVGGElement>(null);
  const linesRef = useRef<SVGGElement>(null);
  const hubRef = useRef<SVGGElement>(null);
  const valueRef = useRef<SVGGElement>(null);
  const copiesRef = useRef<SVGGElement>(null);

  // The address structure inside the hub; the followed value stops in front of its last level
  const tree = useMemo(() => ({ x: isWide ? centerX - 80 : centerX - 40, y: centerY - 40, indent: isWide ? 24 : 9, line: isWide ? 27 : 28 }), [isWide, centerX, centerY]);
  const levelNames = t.address.split("/");

  // Whatever follows the scrollbar is written straight to the DOM; React only hears about new stages and counts.
  useEffect(() => {
    const draw = (p: number) => {
      const next = stateAt(p);
      setState((now) => (now.stage === next.stage && now.connections === next.connections && String(now.solved) === String(next.solved) && now.levels === next.levels && now.isConnected === next.isConnected && now.isDelivered === next.isDelivered ? now : next));
      stepsRef.current!.querySelectorAll<HTMLElement>("[data-fill]").forEach((bar, i) => (bar.style.transform = `scaleX(${stepFill(i, p)})`));
      const { morph, arriving, leaving } = next;
      const tangle = tangleRef.current!;
      tangle.style.stroke = `color-mix(in oklch, var(--color-accent) ${Math.round(morph * 100)}%, var(--color-danger))`;
      tangle.style.opacity = String(Math.min((1 - morph) * 6, 1));
      tangled.forEach(({ halves, targets }, k) => {
        const amount = morphOf(k, morph);
        halves.forEach((half, side) => tangle.children[k * 2 + side].setAttribute("d", toPath(mixPoints(half, targets[side], amount))));
      });
      linesRef.current!.style.opacity = String(Math.max(morph - 0.8, 0) * 5 * 0.7);
      const shown = Math.min(Math.max((morph - 0.25) / 0.5, 0), 1);
      hubRef.current!.style.opacity = String(shown);
      hubRef.current!.style.transform = `scale(${0.5 + 0.5 * shown})`;

      const inner = flow.links[SENSOR];
      const inside = Math.max(arriving - 0.75, 0) * 4;
      const [goalX, goalY] = [isWide ? centerX - 50 : inner.hubX + 14, tree.y + 3 * tree.line - 5];
      const [x, y] = inside === 0 ? onCurve(inner, arriving / 0.75) : [inner.hubX + (goalX - inner.hubX) * inside, inner.hubY + (goalY - inner.hubY) * inside];
      valueRef.current!.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      flow.links.slice(PER_SIDE).forEach((link, i) => {
        const [cx, cy] = onCurve(link, 1 - leaving);
        copiesRef.current!.children[i].setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
      });
    };
    draw(progress.get());
    return progress.on("change", draw);
  }, [progress, tangled, flow, isWide, centerX, tree]);

  const at = STAGES.indexOf(stage);
  const isBefore = stage === "before";
  const caption = stage === "morph" && isConnected ? t.captions.address : t.captions[stage];
  const isFlowing = stage === "flow";
  const view = isConnected ? "after" : "before";
  const names = [...t.sources, ...t.consumers];
  const activeStep = at - STAGES.indexOf("name"); // name, check, publish
  const isInHub = activeStep >= 0 && !isFlowing;
  const fade = { transition: "opacity .35s" };

  return (
    <div>
      <div className="mb-2 sm:mb-3 sm:flex sm:items-end sm:gap-10">
        <ol ref={stepsRef} aria-label={t.stepsLabel} className="grid flex-1 grid-cols-4 gap-2 sm:gap-3">
          {t.steps.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                aria-current={i === step ? "step" : undefined}
                onClick={() => onJump(STEPS[i].target)}
                className={`group block w-full cursor-pointer rounded-md text-left text-sm max-sm:-my-2 max-sm:py-5 sm:py-1 ${focusRing} ${
                  i === step ? "font-semibold text-(--color-accent)" : i < step ? "text-(--color-text)" : "text-(--color-text-muted) hover:text-(--color-text)"
                }`}
              >
                <span className="max-sm:sr-only">
                  {i + 1}. {name}
                </span>
                <span aria-hidden="true" className="block h-1 overflow-hidden rounded-full bg-(--color-surface-2) group-hover:bg-(--color-border) sm:mt-1.5">
                  <span data-fill className="block h-full origin-left rounded-full bg-(--color-accent)" style={{ transform: "scaleX(0)" }} />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex items-baseline justify-between text-sm text-(--color-text-muted)">
          {/* Phones have no room for four names, so they show the current one */}
          <span aria-hidden="true" className="font-semibold text-(--color-accent) sm:hidden">
            {step + 1}. {t.steps[step]}
          </span>
          <p>
            {t.connections}: <strong className={`inline-block min-w-7 text-right font-heading text-2xl leading-none tabular-nums ${isConnected ? "text-(--color-accent)" : "text-(--color-danger)"}`}>{connections}</strong>
          </p>
        </div>
      </div>

      {/* Narrower in low windows, so that the pinned card always fits */}
      <svg
        viewBox={`0 0 ${g.w} ${g.h}`}
        role="img"
        aria-label={t.labels[view]}
        className="mx-auto block w-full max-w-[calc((100svh-25rem)*1.03)] min-w-60 select-none motion-reduce:max-w-none sm:max-w-[calc((100svh-20rem)*2.78)]"
      >
        <g ref={tangleRef} fill="none" strokeWidth="1.5" strokeLinejoin="round">
          {tangled.flatMap(({ halves }, k) =>
            halves.map((half, side) => (
              <path key={`${k}-${side}`} d={toPath(half)} opacity="0.55" className={isBefore && BROKEN.includes(k) ? "scene-blink" : undefined} style={{ animationDelay: `${k * 0.13}s` }} />
            )),
          )}
        </g>
        <g ref={linesRef} fill="none" stroke="var(--color-accent)" strokeWidth="2" opacity="0">
          {hub.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        {/* The trouble with scattered systems: values crawl, and some links are down */}
        <g opacity={isBefore ? 1 : 0} style={fade}>
          {SLOW_LINKS.map((k, i) => (
            <circle key={k} r="4.5" fill="var(--color-danger)" className="scene-packet" style={{ offsetPath: `path("${tangled[k].path}")`, animationDuration: `${6 + i * 1.3}s`, animationDelay: `${-i * 2.1}s` }} />
          ))}
          {BROKEN.map((k) => (
            <g key={k} transform={`translate(${tangled[k].middle.join(" ")})`}>
              <circle r="11" fill="var(--color-surface)" stroke="var(--color-danger)" strokeWidth="1.5" />
              <path d="M-4 -4L4 4M4 -4L-4 4" stroke="var(--color-danger)" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          ))}
        </g>

        {nodes.map((n, i) => {
          const consumer = i - PER_SIDE;
          const hasReading = consumer >= 0;
          const second = hasReading ? (isDelivered ? t.value : t.readings[consumer]) : isWide ? t.sourceHints[i] : null;
          // The first reading is the right one, but nobody can tell: it is not marked as wrong
          const box = { x: n.x, y: n.y - g.pillH / 2, width: g.pillW, height: g.pillH, rx: 12 };
          return (
            <g key={i}>
              {hasReading && isDelivered && <rect {...box} fill="var(--color-accent)" className="scene-halo" />}
              {/* Once connected, the boxes turn green one after another, from the top down */}
              <rect
                {...box}
                fill="var(--color-surface-2)"
                stroke={isConnected ? "var(--color-accent)" : "var(--color-border)"}
                strokeWidth="1.5"
                style={{ transition: "stroke .4s", transitionDelay: isConnected ? `${0.15 + (i % PER_SIDE) * 0.11}s` : "0s" }}
              />
              <text x={n.x + g.pillW / 2} y={n.y + (second ? -3 : 5)} textAnchor="middle" fontSize={g.font} fontWeight="600" fill="var(--color-text)">
                {names[i]}
              </text>
              {second && (
                <text
                  key={second}
                  x={n.x + g.pillW / 2}
                  y={n.y + 15}
                  textAnchor="middle"
                  fontSize={hasReading ? (isWide ? 13.5 : 14.5) : 12}
                  fontWeight={hasReading ? 600 : 400}
                  fill={hasReading ? (isDelivered ? "var(--color-accent)" : consumer === 0 ? "var(--color-text)" : "var(--color-danger)") : "var(--color-text-muted)"}
                  className={hasReading ? "scene-pop" : undefined}
                >
                  {second}
                </text>
              )}
            </g>
          );
        })}

        {/* The last link is in: a wave of light leaves the hub */}
        {isConnected &&
          [0, 0.25].map((delay) => (
            <rect
              key={delay}
              x={centerX - g.hubW / 2}
              y={centerY - g.hubH / 2}
              width={g.hubW}
              height={g.hubH}
              rx="20"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="3"
              className="scene-halo"
              style={{ "--halo": 1.75, animationDuration: "1.3s", animationDelay: `${delay}s` } as CSSProperties}
            />
          ))}
        <g ref={hubRef} opacity="0" style={{ transformOrigin: `${centerX}px ${centerY}px` }}>
          <rect x={centerX - g.hubW / 2} y={centerY - g.hubH / 2} width={g.hubW} height={g.hubH} rx="20" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="2.5" />
          <text x={centerX} y={centerY - g.hubH / 2 + 30} textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--color-accent)" className="font-heading">
            {isWide ? "Unified Namespace" : "UNS"}
          </text>
          {!isInHub &&
            !isFlowing &&
            levelNames.slice(0, levels).map((name, i) => {
              const [x, y] = [tree.x + i * tree.indent, tree.y + i * tree.line];
              const isLeaf = i === levelNames.length - 1;
              return (
                <g key={name} className="scene-pop">
                  {i > 0 && <path d={`M${x - tree.indent + 3} ${y - tree.line + 6}V${y - 5}H${x - 3}`} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" opacity="0.6" />}
                  <text x={x} y={y} fontSize={isWide ? 16 : 14.5} fontWeight={isLeaf ? 700 : 500} fill={isLeaf ? "var(--color-accent)" : "var(--color-text)"}>
                    {name}
                  </text>
                </g>
              );
            })}
          {/* The three things that happen to every value inside; the middle line is the check */}
          <path
            d={`M${centerX} ${centerY - g.hubH / 2 + 44}V${centerY + g.hubH / 2 - (isWide ? 30 : 12)}`}
            stroke="var(--color-accent)"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            opacity={isFlowing ? 1 : 0}
            style={fade}
          />
          {isWide &&
            t.stages.map((step, i) => (
              <text
                key={step}
                x={centerX + (i - 1) * 105}
                y={centerY + g.hubH / 2 - 14}
                textAnchor="middle"
                fontSize="13"
                fontWeight={i === activeStep ? 700 : 400}
                fill={i === activeStep ? "var(--color-accent)" : "var(--color-text-muted)"}
              >
                {step}
              </text>
            ))}
        </g>

        {/* One value: raw on its way in, then named, checked and passed on to everyone */}
        <g ref={valueRef} opacity={stage === "raw" ? 1 : 0} style={fade}>
          <path d={FLOW_SHAPES.raw} fill="var(--color-text)" transform="scale(1.5)" />
          <text y="-14" textAnchor="middle" fontSize={isWide ? 17 : 15} fontWeight="700" fill="var(--color-text)" stroke="var(--color-surface)" strokeWidth="5" paintOrder="stroke">
            {t.raw}
          </text>
        </g>
        {isInHub && (
          <g textAnchor="middle" fill="var(--color-text)">
            <text x={centerX} y={centerY - (isWide ? 10 : 18)} fontSize={isWide ? 32 : 21} fontWeight="700" fill={activeStep > 0 ? "var(--color-accent)" : undefined} className="scene-pop font-heading">
              {t.value}
            </text>
            {(isWide ? [t.meaning.join(" · ")] : t.meaning).map((word, i) => (
              <text key={word} x={centerX} y={centerY + (isWide ? 16 : 6 + i * 17)} fontSize={isWide ? 15 : 14.5} className="scene-pop">
                {word}
              </text>
            ))}
            {isWide && (
              <text x={centerX} y={centerY + 42} fontSize="13" fill="var(--color-text-muted)" className="scene-pop font-mono">
                {t.address}
              </text>
            )}
            {activeStep > 0 && (
              <g transform={isWide ? `translate(${centerX + 98} ${centerY - 21})` : `translate(${centerX} ${centerY + 54})`}>
                <g className="scene-pop">
                  <circle r="13" fill="var(--color-accent)" />
                  <path d="M-5.5 0.5L-1.5 4.5L6 -4" fill="none" stroke="var(--color-bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
            )}
          </g>
        )}
        <g ref={copiesRef} opacity={stage === "publish" && !isDelivered ? 1 : 0}>
          {t.consumers.map((name) => (
            <g key={name}>
              <path d={FLOW_SHAPES.ok} fill="var(--color-accent)" transform="scale(1.5)" />
            </g>
          ))}
        </g>
        {isFlowing && <UnsFlow geometry={flow} playing={playing} />}
      </svg>

      <div className="mt-3 grid min-h-10 items-center text-center sm:min-h-6">
        <p key={caption} className={`scene-pop col-start-1 row-start-1 text-sm font-medium ${isFlowing ? "sr-only" : ""}`}>
          {caption}
        </p>
        {isFlowing && (
          <ul className="col-start-1 row-start-1 mx-auto grid grid-cols-[auto_auto] gap-x-5 gap-y-1 text-left text-xs text-(--color-text-muted) sm:flex">
            {(["raw", "ok", "bad", "command"] as const).map((kind) => (
              <li key={kind} className="flex items-center gap-1.5">
                <svg viewBox="-8 -8 16 16" width="13" height="13" aria-hidden="true" className="shrink-0">
                  <path d={FLOW_SHAPES[kind]} fill={FLOW_COLORS[kind]} />
                </svg>
                {t.legend[kind]}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Each problem next to what solves it */}
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 border-t border-(--color-border) pt-3 text-xs sm:grid-cols-2 sm:text-sm lg:grid-cols-4">
        {t.problems.map((problem, i) => {
          const isSolved = solved[i];
          return (
            <li key={problem} className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-1">
              <span className={`flex items-start gap-1.5 transition-opacity duration-500 ${isSolved ? "text-(--color-text-muted) line-through decoration-(--color-text-muted)/60" : ""}`}>
                <TriangleAlert size={15} aria-hidden="true" className={`mt-0.5 shrink-0 ${isSolved ? "" : "text-(--color-danger)"}`} />
                {problem}
              </span>
              <span className={`flex items-start gap-1.5 font-medium transition-[opacity,translate] duration-500 ${isSolved ? "" : "translate-y-1 opacity-0"}`}>
                <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-(--color-accent)" />
                {t.solutions[i]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
