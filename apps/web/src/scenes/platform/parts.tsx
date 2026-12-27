import { useEffect, useState, type CSSProperties, type ReactNode, type SVGProps } from "react";
import { useReducedMotion } from "framer-motion";
import type { Lang } from "../text";
import { usePhase } from "../usePhase";

/** The line of the module's text that the picture is telling: problem, solution or result */
export type Step = 0 | 1 | 2;

export type PlatformSceneProps = {
  lang: Lang;
  playing: boolean;
  /** Called when the visitor uses a control inside the scene, so the section stops moving on. */
  onInteract?: () => void;
  /** Must be stable, for example a state setter */
  onStep?: (step: Step) => void;
};

export const ACCENT = "var(--color-accent)";
export const SOFT = "var(--color-accent-soft)";
export const DANGER = "var(--color-danger)";
export const DANGER_SOFT = "var(--color-danger-soft)";
export const WARNING = "var(--color-warning)";
export const INFO = "var(--color-info)";
export const MUTED = "var(--color-text-muted)";
export const TEXT = "var(--color-text)";
export const LINE = "var(--color-scene-line)";
export const SURFACE = "var(--color-surface)";

export function Svg({ height = 300, children }: { height?: number; children: ReactNode }) {
  return <svg viewBox={`0 0 480 ${height}`} className="h-full w-full">{children}</svg>;
}

export function T({ children, ...props }: SVGProps<SVGTextElement>) {
  return <text fontSize="14" fill={TEXT} {...props}>{children}</text>;
}

/** Appears with a small bounce. Never put a `transform` on it: the animation would override it. */
export function Pop({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  return <g className="scene-pop" style={{ animationDelay: `${delay}s` }}>{children}</g>;
}

export function Box(props: SVGProps<SVGRectElement>) {
  return <rect rx="8" fill={SURFACE} stroke={LINE} {...props} />;
}

export function Pill({ x, y, width, color = ACCENT, children }: { x: number; y: number; width: number; color?: string; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="26" rx="13" fill={SURFACE} stroke={color} strokeWidth="1.5" />
      <T x={x + width / 2} y={y + 18} textAnchor="middle" fontSize="13" fontWeight="600" fill={color}>{children}</T>
    </g>
  );
}

export function Tick({ x, y, color = ACCENT }: { x: number; y: number; color?: string }) {
  return <path d={`M${x - 5} ${y}l4 4l7 -8`} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />;
}

export const moveTo = (x: number, y: number, seconds = 0.8, delay = 0): CSSProperties => ({
  transform: `translate(${x}px, ${y}px)`,
  transition: `transform ${seconds}s ease-in-out ${delay}s, opacity .4s ${delay}s`,
});

/** Counts up while playing; stays at `start` for visitors who prefer reduced motion. */
export function useTicker(ms: number, playing: boolean, start = 0) {
  const prefersReducedMotion = useReducedMotion();
  const [tick, setTick] = useState(start);
  useEffect(() => {
    if (!playing || prefersReducedMotion) return;
    const id = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms, playing, prefersReducedMotion]);
  return tick;
}

export function useStep(step: Step, onStep?: (step: Step) => void) {
  useEffect(() => onStep?.(step), [step, onStep]);
}

/** `usePhase` for a scene that tells its module's text along the way: `steps[phase]` is the line on show. */
export function useStory(durations: readonly number[], steps: readonly Step[], { playing, onStep }: PlatformSceneProps) {
  const state = usePhase(durations, playing);
  useStep(steps[state.phase], onStep);
  return state;
}

/** A labelled slider under a scene. It belongs to the visitor, so a swipe on it never changes the module. */
export function Slider({ label, unit, value, min, max, color, onChange }: { label: string; unit: string; value: number; min: number; max: number; color: string; onChange: (value: number) => void }) {
  return (
    <label className="flex items-center gap-3 pt-2 text-sm text-(--color-text-muted)">
      {label}
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 min-w-0 flex-1 cursor-pointer" style={{ accentColor: color }} />
      <span className="w-16 text-right font-semibold tabular-nums" style={{ color }}>{value} {unit}</span>
    </label>
  );
}
