import type { CSSProperties } from "react";

export type PillarId = "field" | "software" | "people";

const line = { fill: "none", stroke: "var(--color-scene-line)", strokeWidth: 1.5 };
const accent = { fill: "none", stroke: "var(--color-accent)", strokeWidth: 2, strokeLinecap: "round" } as const;
const box = { fill: "var(--color-surface-2)", stroke: "var(--color-scene-line)", strokeWidth: 1.5 };
const after = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

// A PLC rack with working lights, driving a motor
function Field() {
  return (
    <>
      <rect x="20" y="16" width="132" height="64" rx="6" {...box} />
      {[0, 1, 2, 3].map((module) => (
        <g key={module} transform={`translate(${30 + module * 30} 24)`}>
          <rect width="22" height="48" rx="3" fill="var(--color-surface)" stroke="var(--color-scene-line)" />
          {[0, 1, 2].map((light) => (
            <circle key={light} className="scene-blink" style={after(((module * 5 + light * 3) % 7) * 0.23)} cx="11" cy={11 + light * 12} r="3" fill="var(--color-accent)" />
          ))}
        </g>
      ))}
      <path d="M152 48H222" {...line} />
      <path d="M152 48H222" className="journey-flow" strokeDasharray="6 10" {...accent} />
      <circle cx="250" cy="48" r="28" {...box} />
      <g className="story-spin">
        <circle cx="250" cy="48" r="20" {...line} />
        {[0, 120, 240].map((angle) => (
          <path key={angle} d="M250 48V31" transform={`rotate(${angle} 250 48)`} {...accent} strokeWidth="5" />
        ))}
      </g>
      <circle cx="250" cy="48" r="4" fill="var(--color-accent)" />
    </>
  );
}

// A live reading passing under its limit; the wave repeats every 64 units, the distance journey-belt moves it
function Software() {
  const wave = `M-64 56${"q8 -30 16 0t16 0q8 -12 16 0t16 0".repeat(6)}`;
  return (
    <>
      <clipPath id="pillar-screen">
        <rect x="20" y="10" width="260" height="76" rx="6" />
      </clipPath>
      <rect x="20" y="10" width="260" height="76" rx="6" {...box} />
      <g clipPath="url(#pillar-screen)">
        {[29, 48, 67].map((y) => (
          <path key={y} d={`M20 ${y}H280`} stroke="var(--color-border)" />
        ))}
        <path d="M20 27H280" stroke="var(--color-warning)" strokeWidth="1.5" strokeDasharray="5 5" />
        <path d={wave} className="journey-belt" {...accent} />
      </g>
    </>
  );
}

const PEOPLE = [[40, 26], [40, 72], [104, 48], [196, 48], [260, 26], [260, 72]];

// People linked through one point in the middle
function People() {
  return (
    <>
      {PEOPLE.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x} ${y}L150 48`} {...line} />
          <path d={`M${x} ${y}L150 48`} className="journey-flow" strokeDasharray="4 12" {...accent} />
        </g>
      ))}
      {[...PEOPLE, [150, 48]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={i === 6 ? 20 : 14} fill="var(--color-surface-2)" stroke={i === 6 ? "var(--color-accent)" : "var(--color-scene-line)"} strokeWidth="1.5" />
          <g transform={i === 6 ? "scale(1.4)" : undefined} fill={i === 6 ? "var(--color-accent)" : "var(--color-text-muted)"}>
            <circle cy="-4" r="3.6" />
            <path d="M-7 7a7 6 0 0 1 14 0z" />
          </g>
        </g>
      ))}
    </>
  );
}

const drawings = { field: Field, software: Software, people: People };

export function PillarScene({ id }: { id: PillarId }) {
  const Drawing = drawings[id];
  return (
    <svg viewBox="0 0 300 96" className="h-full w-full">
      <Drawing />
    </svg>
  );
}
