import type { ReactNode } from "react";
import { focusRing } from "../../styles/focusRing";
import { floorAt, isoPath, isoPoints } from "../iso";
import { Press, Sprite, WeldingRobot, type SpriteName } from "../Sprite";

// Shared by the scenes of the articles. Places are given in the coordinates of the drawing, not of the floor.

export const ACCENT = "var(--color-accent)";
export const DANGER = "var(--color-danger)";
export const WARNING = "var(--color-warning)";
export const TEXT = "var(--color-text)";

export type Spot = readonly [x: number, y: number];

/** A way over the floor from one place to another, along its tiles */
export function floorWay([ax, ay]: Spot, [bx, by]: Spot, yFirst = false) {
  const a = floorAt(ax, ay);
  const b = floorAt(bx, by);
  return isoPath([[a.x, a.y], yFirst ? [a.x, b.y] : [b.x, a.y], [b.x, b.y]]);
}

export function Machine({ name, at: [x, y], unit, isStill }: { name: SpriteName; at: Spot; unit: number; isStill?: boolean }) {
  const place = { ...floorAt(x, y), unit };
  if (name === "press-back") return <Press {...place} isStill={isStill} />;
  if (name === "robot-base") return <WeldingRobot {...place} isStill={isStill} />;
  return <Sprite name={name} {...place} />;
}

export function Way({ d, color = ACCENT, isDashed = true }: { d: string; color?: string; isDashed?: boolean }) {
  return (
    <g fill="none" stroke={color} strokeLinejoin="round" strokeLinecap="round">
      <path d={d} strokeWidth="7" opacity="0.13" />
      <path d={d} strokeWidth="2" opacity="0.75" strokeDasharray={isDashed ? "5 6" : undefined} className={isDashed ? "article-flow" : undefined} />
    </g>
  );
}

/** Values on their way: `kind` raw = still without a meaning (square), ok = named and checked (circle), bad = unwanted */
export function Packets({ d, kind = "ok", count = 2, seconds = 3 }: { d: string; kind?: "raw" | "ok" | "bad"; count?: number; seconds?: number }) {
  return Array.from({ length: count }, (_, i) => (
    <g key={i} className="scene-packet" style={{ offsetPath: `path("${d}")`, animationDuration: `${seconds}s`, animationDelay: `${(i * seconds) / count}s` }}>
      {kind === "ok" ? (
        <>
          <circle r="8" fill={ACCENT} opacity="0.25" />
          <circle r="4.5" fill={ACCENT} />
        </>
      ) : (
        <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" transform="rotate(45)" fill={kind === "raw" ? WARNING : DANGER} />
      )}
    </g>
  ));
}

export function Tag({ at: [x, y], color = "var(--color-border)", size = 14, children }: { at: Spot; color?: string; size?: number; children: string }) {
  const width = children.length * size * 0.56 + size * 1.5;
  return (
    <g>
      <rect x={x - width / 2} y={y - size} width={width} height={size * 1.9} rx={size * 0.6} fill="var(--color-surface)" stroke={color} strokeWidth="1.5" />
      <text x={x} y={y + size * 0.3} textAnchor="middle" fontSize={size} fontWeight="600" fill={TEXT}>
        {children}
      </text>
    </g>
  );
}

/** Buttons of which one is chosen */
export function Choices({ label, names, chosen, onChoose }: { label: string; names: readonly string[]; chosen: number; onChoose: (index: number) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {names.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={i === chosen}
          onClick={() => onChoose(i)}
          className={`min-h-11 cursor-pointer rounded-full border px-4 py-1.5 text-left text-sm font-medium md:min-h-9 ${focusRing} ${
            i === chosen ? "border-(--color-accent) bg-(--color-accent-soft) text-(--color-accent)" : "border-(--color-border) bg-(--color-surface) text-(--color-text-muted) hover:text-(--color-text)"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function Picture({ view, label, children, className = "" }: { view: Spot; label?: string; children: ReactNode; className?: string }) {
  return (
    <svg viewBox={`0 0 ${view[0]} ${view[1]}`} role={label ? "img" : undefined} aria-label={label} className={`block w-full select-none ${className}`}>
      {children}
    </svg>
  );
}

const SHIELD = "M0 -13L11 -9V0C11 7 6 12 0 15C-6 12 -11 7 -11 0V-9Z";

export function Shield({ at: [x, y], scale = 1, isBlocking = false }: { at: Spot; scale?: number; isBlocking?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={SHIELD} fill={isBlocking ? DANGER : ACCENT} stroke="var(--color-surface)" strokeWidth="2" strokeLinejoin="round" />
      <path d={isBlocking ? "M-4 -4L4 5M4 -4L-4 5" : "M-5 0l4 4l6 -8"} fill="none" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** A marked area of the floor around a place */
export function Plate({ at, size, color = ACCENT, isDashed }: { at: Spot; size: number; color?: string; isDashed?: boolean }) {
  const { x, y } = floorAt(...at);
  return (
    <polygon
      points={isoPoints([[x - size, y - size], [x + size, y - size], [x + size, y + size], [x - size, y + size]])}
      fill={color}
      fillOpacity="0.08"
      stroke={color}
      strokeOpacity="0.7"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeDasharray={isDashed ? "5 5" : undefined}
    />
  );
}
