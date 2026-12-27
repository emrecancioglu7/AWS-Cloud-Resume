import type { CSSProperties, ReactNode } from "react";
import { floorAt, iso, isoPath, Tiles } from "./iso";
import { Sprite, WeldingRobot, type SpriteName } from "./Sprite";
import type { JourneySceneName } from "./text";

const ACCENT = "var(--color-accent)";
const SURFACE = "var(--color-surface)";
const LINE = "var(--color-scene-line)";
const INFO = "var(--color-info)";

const CONVEYOR = 11.5; // length of one piece, in units of the models
/** A conveyor through the whole picture, falling towards the right */
const Line = ({ x, y, unit }: { x: number; y: number; unit: number }) => [-1, 0, 1].map((i) => <Sprite key={i} name="conveyor-right" x={x + i * CONVEYOR * unit} y={y} unit={unit} />);
/** The way of something that travels `distance` along the line, for the keyframes in index.css */
const travel = (distance: number) => ({ "--dx": `${(distance * 0.866).toFixed(1)}px`, "--dy": `${(distance * 0.5).toFixed(1)}px` }) as CSSProperties;

/* PET bottles on an automated line: empty before the filling station, full behind it */
function Bottles() {
  const unit = 13.5;
  const { x, y } = floorAt(160, 106);
  const gap = 2.2 * unit;
  const row = (name: SpriteName, from: number, to: number) => (
    <g className="journey-line" style={travel(gap)}>
      {Array.from({ length: to - from }, (_, i) => <Sprite key={i} name={name} x={x + (from + i) * gap} y={y} z={1.15 * unit} unit={unit} />)}
    </g>
  );
  return (
    <>
      <clipPath id="journey-empty"><rect x="-80" y="-20" width="223" height="190" /></clipPath>
      <clipPath id="journey-full"><rect x="143" y="-20" width="257" height="190" /></clipPath>
      <Sprite name="filler-back" x={x} y={y} unit={unit} />
      <Line x={x} y={y} unit={unit} />
      {/* They change behind the near leg of the station */}
      <g clipPath="url(#journey-empty)">{row("bottle-empty", -8, 1)}</g>
      <g clipPath="url(#journey-full)">{row("bottle-full", -1, 6)}</g>
      <Sprite name="filler-front" x={x} y={y} unit={unit} />
    </>
  );
}

/* Autonomous welding robot, watched by its engineer */
function Welder() {
  return (
    <>
      <ellipse cx="136" cy="108" rx="106" ry="44" fill={ACCENT} fillOpacity="0.1" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="7 6" />
      <WeldingRobot {...floorAt(118, 98)} unit={22} />
      <Sprite name="engineer" {...floorAt(266, 116)} unit={17} />
    </>
  );
}

/* Butterfly valve that opens by remote control; the water passes only then */
function Valve() {
  const unit = 15.5;
  const { x, y } = floorAt(136, 102);
  const water = (from: number, to: number) => isoPath([[x + from * unit, y, 2 * unit], [x + to * unit, y, 2 * unit]]);
  const [antennaX, antennaY] = iso(x + 0.6 * unit, y, 5.8 * unit);
  const flow = { stroke: INFO, strokeWidth: 13, strokeOpacity: 0.5, strokeDasharray: "11 5", className: "journey-flow" };
  return (
    <>
      <Sprite name="technician" {...floorAt(256, 78)} unit={14} />
      {([0, 1, 2, 3] as const).map((i) => (
        <g key={i} className={`journey-valve-${i}`}>
          <Sprite name={`valve-${i}` as SpriteName} x={x} y={y} unit={unit} />
        </g>
      ))}
      <path d={water(-3.1, -0.9)} {...flow} />
      <g className="journey-valve-3"><path d={water(1, 3)} {...flow} /></g>
      {[7, 13].map((r, i) => (
        <path key={r} d={`M${antennaX - r} ${antennaY}A${r} ${r} 0 0 1 ${antennaX + r} ${antennaY}`} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" className="scene-blink" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </>
  );
}

/* A labelled parcel traced through every process step */
const READERS = [-6.6, 0, 6.6];
const TRACE_WAY = 12.5; // the parcel travels from this far before the middle reader to this far behind it
function Trace() {
  const unit = 11;
  const { x, y } = floorAt(160, 96);
  return (
    <>
      {READERS.map((offset) => <Sprite key={offset} name="reader-right-back" x={x + offset * unit} y={y} unit={unit} />)}
      <Line x={x} y={y} unit={unit} />
      <g className="journey-carry" style={travel(TRACE_WAY * unit)}>
        <Sprite name="parcel" x={x} y={y} z={1.15 * unit} unit={9.5} />
      </g>
      {READERS.map((offset, i) => {
        const [px, py] = iso(x + offset * unit, y + 1.35 * unit, 4.5 * unit);
        return (
          <g key={offset}>
            <Sprite name="reader-right-front" x={x + offset * unit} y={y} unit={unit} />
            <circle cx={px} cy={py} r="8" fill={SURFACE} stroke={LINE} strokeWidth="1.5" />
            <g className={`journey-check-${i}`}>
              <circle cx={px} cy={py} r="8" fill={ACCENT} />
              <path d={`M${px - 3.6} ${py}l2.6 2.8l4.6 -5.4`} fill="none" stroke={SURFACE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
    </>
  );
}

/* Three plants feeding one AI core */
function Plants() {
  return (
    <>
      <ellipse cx="160" cy="50" rx="62" ry="24" fill={ACCENT} fillOpacity="0.12" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="6 6" />
      {[52, 158, 264].map((x, i) => {
        const route = `M${x} 96C${x} 66,160 84,160 54`;
        return (
          <g key={x}>
            <path d={route} fill="none" stroke={ACCENT} strokeWidth="1.5" strokeDasharray="4 4" />
            <circle r="4" fill={ACCENT} className="scene-packet" style={{ offsetPath: `path("${route}")`, animationDuration: "1.8s", animationDelay: `${i * 0.6}s` }} />
          </g>
        );
      })}
      <Sprite name="racks" {...floorAt(142, 48)} unit={7.5} />
      <Sprite name="agent" {...floorAt(188, 56)} unit={9} />
      {[52, 158, 264].map((x) => <Sprite key={x} name="plant" {...floorAt(x, 122)} unit={8.6} />)}
    </>
  );
}

const scenes: Record<JourneySceneName, () => ReactNode> = { bottles: Bottles, welder: Welder, valve: Valve, trace: Trace, plants: Plants };

export default function JourneyScene({ name }: { name: JourneySceneName }) {
  const Scene = scenes[name];
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full">
      <Tiles />
      <Scene />
    </svg>
  );
}
