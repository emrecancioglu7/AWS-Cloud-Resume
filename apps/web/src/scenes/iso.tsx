import type { ReactNode } from "react";

// Isometric drawing helpers. x runs down-right, y down-left, z up; one unit is one SVG unit.
export function iso(x: number, y: number, z = 0) {
  return [(x - y) * 0.866, (x + y) * 0.5 - z] as const;
}

/** The place on the floor that the viewer sees at (px, py) of the drawing */
export const floorAt = (px: number, py: number) => ({ x: py + px / 1.732, y: py - px / 1.732 });

type Point = readonly [x: number, y: number, z?: number];

export const isoPoints = (points: readonly Point[]) => points.map((p) => iso(...p).map((n) => n.toFixed(1)).join(",")).join(" ");
export const isoPath = (points: readonly Point[]) => `M${points.map((p) => iso(...p).map((n) => n.toFixed(1)).join(" ")).join("L")}`;

const shade = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, var(--color-surface))`;

export function IsoBox({ x, y, z = 0, w, d, h, color = "var(--color-text-muted)", strength = 1 }: { x: number; y: number; z?: number; w: number; d: number; h: number; color?: string; strength?: number }) {
  const top = z + h;
  return (
    <g stroke={color} strokeWidth="1.2" strokeLinejoin="round">
      <polygon points={isoPoints([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, top], [x, y + d, top]])} fill={shade(color, 14 * strength)} />
      <polygon points={isoPoints([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, top], [x + w, y, top]])} fill={shade(color, 26 * strength)} />
      <polygon points={isoPoints([[x, y, top], [x + w, y, top], [x + w, y + d, top], [x, y + d, top]])} fill={shade(color, 40 * strength)} />
    </g>
  );
}

/** Faint tiles of a workshop floor behind a whole drawing */
export const Tiles = () => (
  <IsoPlane>
    <path d={Array.from({ length: 24 }, (_, i) => `M${i * 34 - 300} -500V700M-500 ${i * 34 - 400}H700`).join("")} stroke="var(--color-text-muted)" strokeWidth="0.8" opacity="0.16" />
  </IsoPlane>
);

// Children drawn in flat (x, y) coordinates, laid onto the plane at height z.
export function IsoPlane({ z = 0, children }: { z?: number; children: ReactNode }) {
  return <g transform={`matrix(0.866 0.5 -0.866 0.5 0 ${-z})`}>{children}</g>;
}
