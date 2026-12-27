import { useSyncExternalStore, type CSSProperties } from "react";
import { onThemeChange } from "../three/support";
import { iso } from "./iso";
import frames from "./plant/frames.json";

// Pictures of the hero's machines, rendered from the angle of iso.tsx (`npm run sprites`).
const urls = import.meta.glob<string>("./plant/*.webp", { eager: true, query: "?url&no-inline", import: "default" });
export type SpriteName = keyof typeof frames;

const themeNow = () => (document.documentElement.classList.contains("light") ? "day" : "night");

/** Drawing units per unit of the models: a press is 3.6 units wide, a person 3.5 tall */
export const UNIT = 13;

type Place = { x: number; y: number; z?: number; unit?: number };

/** A machine standing on the floor at (x, y), in the coordinates of iso.tsx */
export function Sprite({ name, x, y, z = 0, unit = UNIT }: Place & { name: SpriteName }) {
  const theme = useSyncExternalStore(onThemeChange, themeNow, () => "night" as const);
  const [px, py] = iso(x, y, z);
  const frame = frames[name];
  return <image href={urls[`./plant/${name}-${theme}.webp`]} x={px + frame.x * unit} y={py + frame.y * unit} width={frame.w * unit} height={frame.h * unit} />;
}

/** The hydraulic press; its ram moves while the picture is live (.plant-ram in index.css) */
export function Press({ isStill = false, ...place }: Place & { isStill?: boolean }) {
  return (
    <>
      <Sprite name="press-back" {...place} />
      <g className={isStill ? undefined : "plant-ram"} style={{ "--ram": `${1.3 * (place.unit ?? UNIT)}px` } as CSSProperties}>
        <Sprite name="press-ram" {...place} />
      </g>
      <Sprite name="press-front" {...place} />
    </>
  );
}

// Seen from the robot's origin, in units: the shoulder the arm turns about, and the tip of the torch
const SHOULDER = [-0.849, -1.84];
const TORCH = [1.126, -0.49];

/** The welding robot. `motion` is the class that moves its arm; `sparkClass` the one that lights the arc. */
export function WeldingRobot({ motion = "plant-arm", sparkClass = "plant-spark", isStill = false, unit = UNIT, ...place }: Place & { motion?: string; sparkClass?: string; isStill?: boolean }) {
  const [px, py] = iso(place.x, place.y, place.z);
  const [sx, sy] = [px + SHOULDER[0] * unit, py + SHOULDER[1] * unit];
  return (
    <>
      <Sprite name="robot-base" unit={unit} {...place} />
      {!isStill && <g transform={`translate(${px + TORCH[0] * unit} ${py + TORCH[1] * unit})`}>
        <g className={sparkClass}>
          <circle r={unit * 0.75} fill="#a9d4ff" opacity="0.35" />
          <path d="M0 -8V8M-8 0H8M-5 -5L5 5M-5 5L5 -5" stroke="#e8f4ff" strokeWidth="1.4" strokeLinecap="round" transform={`scale(${unit / UNIT})`} />
          <circle r={unit * 0.17} fill="#fff" />
        </g>
      </g>}
      <g transform={`translate(${sx} ${sy})`}>
        <g className={isStill ? undefined : motion}>
          <g transform={`translate(${-sx} ${-sy})`}>
            <Sprite name="robot-arm" unit={unit} {...place} />
          </g>
        </g>
      </g>
    </>
  );
}

/** A large screen; `children` are drawn on it, 100 wide and 62 high */
export function WallScreen({ children, unit = UNIT, ...place }: Place & { children: React.ReactNode }) {
  // The corners of the glass, see SCREEN in three/plant/props.ts
  const [px, py] = iso(place.x - 2.35 * unit, place.y + 0.13 * unit, (place.z ?? 0) + 4.25 * unit);
  const scale = (4.7 * unit) / 100;
  return (
    <>
      <Sprite name="screen" unit={unit} {...place} />
      <g transform={`matrix(${0.866 * scale} ${0.5 * scale} 0 ${scale} ${px} ${py})`}>{children}</g>
    </>
  );
}
