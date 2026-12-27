import type { FlowGeometry } from "./UnsFlow";

export type Point = [number, number];

export const PER_SIDE = 5;

// Point-to-point links of the "before" picture. 0-4 are the left column, 5-9 the right one.
export const PAIRS = [
  [0, 5], [0, 1], [0, 7], [1, 5], [1, 8], [2, 0], [2, 6], [3, 7], [3, 9], [3, 1], [4, 6],
  [4, 8], [4, 5], [5, 6], [6, 8], [7, 9], [9, 0], [8, 7], [2, 9], [1, 6], [4, 7], [3, 5],
] as const;
/** Links that keep failing in the "before" picture; all of them end at the historian, which has no data. */
export const BROKEN = [2, 7, 20];

export const WIDE = { w: 1000, h: 360, pillW: 176, pillH: 50, top: 42, gap: 69, hubW: 320, hubH: 200, font: 15 };
// Phones get their own drawing instead of a shrunken wide one, so labels stay readable.
export const COMPACT = { w: 372, h: 360, pillW: 108, pillH: 46, top: 36, gap: 72, hubW: 104, hubH: 190, font: 14.5 };

// What the scroll position means. The stages, in order:
export const STAGES = ["before", "morph", "raw", "name", "check", "publish", "flow"] as const;
export type StageName = (typeof STAGES)[number];
const STARTS = [0, 0.26, 0.56, 0.64, 0.71, 0.77, 0.92];
/** The four steps above the picture: where each begins and ends, and where a click on it goes (its result). */
export const STEPS = [
  { from: 0, to: 0.26, target: 0 },
  { from: 0.26, to: 0.56, target: 0.54 },
  { from: 0.56, to: 0.77, target: 0.74 },
  { from: 0.77, to: 1, target: 1 },
];
// When each of the four problems is solved; inconsistent data only once the verified value has arrived everywhere
const DELIVERED = 0.86;
const SOLVED_AT = [0.4, DELIVERED, 0.45, 0.5];
/** How much of a step is behind the visitor, 0 to 1 */
export const stepFill = (step: number, p: number) => between(p, STEPS[step].from, STEPS[step].to);
const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
const between = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

export function stateAt(p: number) {
  const morph = between(p, 0.28, 0.5);
  return {
    stage: STAGES[STARTS.findLastIndex((start) => p >= start)] ?? STAGES[0],
    /** 0 = tangle, 1 = hub */
    morph,
    isConnected: morph === 1,
    step: Math.max(STEPS.findLastIndex(({ from }) => p >= from), 0),
    connections: Math.round(PAIRS.length + (PER_SIDE * 2 - PAIRS.length) * morph),
    solved: SOLVED_AT.map((at) => p >= at),
    /** How many levels of the address structure have opened inside the hub */
    levels: Math.min(Math.max(Math.ceil((p - 0.41) / 0.03), 0), 4),
    /** The one value that is followed: on its way in, and on its way out to every consumer */
    arriving: between(p, 0.57, 0.635),
    leaving: between(p, 0.78, DELIVERED),
    /** The verified value has replaced the five different readings */
    isDelivered: p >= DELIVERED,
  };
}

/** How far link k is on its way from tangle to hub; the links leave one after another. */
export const morphOf = (k: number, morph: number) => smooth(clamp(morph * 1.6 - (k / PAIRS.length) * 0.6));

export function onCurve(link: FlowGeometry["links"][number], t: number): Point {
  // Same cubic as the drawn line: M anchor,y C mx,y mx,hubY hubX,hubY
  const mx = (link.anchor + link.hubX) / 2;
  const n = 1 - t;
  return [
    n ** 3 * link.anchor + 3 * n * n * t * mx + 3 * n * t * t * mx + t ** 3 * link.hubX,
    (n ** 3 + 3 * n * n * t) * link.y + (3 * n * t * t + t ** 3) * link.hubY,
  ];
}

const HALF = 18; // points per half of a link
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
export const mixPoints = (from: Point[], to: Point[], t: number) => from.map((point, i) => lerp(point, to[i], t));

export function buildGeometry(g: typeof WIDE) {
  const nodes = Array.from({ length: PER_SIDE * 2 }, (_, i) => {
    const isLeft = i < PER_SIDE;
    return { isLeft, y: g.top + (i % PER_SIDE) * g.gap, x: isLeft ? 2 : g.w - g.pillW - 2, anchor: isLeft ? g.pillW + 2 : g.w - g.pillW - 2 };
  });
  const links = nodes.map((n, i) => ({
    anchor: n.anchor,
    y: n.y,
    isLeft: n.isLeft,
    hubX: g.w / 2 + (n.isLeft ? -1 : 1) * (g.hubW / 2),
    hubY: g.h / 2 + 14 + ((i % PER_SIDE) - 2) * (g.hubH / 8),
  }));
  const curves = links.map((link) => Array.from({ length: HALF }, (_, i) => onCurve(link, i / (HALF - 1))));

  const laneStart = g.pillW + 18;
  const laneWidth = g.w - 2 * laneStart;
  // Every link is cut in the middle of its vertical part: each half swings over to its own system's line to the hub.
  const tangled = PAIRS.map(([a, b], k) => {
    const lane = laneStart + ((k * 0.381966) % 1) * laneWidth;
    const from: Point = [nodes[a].anchor, nodes[a].y + ((k % 3) - 1) * 7];
    const to: Point = [nodes[b].anchor, nodes[b].y + ((k % 5) - 2) * 5];
    const middle: Point = [lane, (from[1] + to[1]) / 2];
    const half = (start: Point): Point[] => {
      const r = Math.min(10, Math.abs(middle[1] - start[1]));
      const before: Point = [lane - Math.sign(lane - start[0]) * r, start[1]];
      const corner: Point = [lane, start[1]];
      const behind: Point = [lane, start[1] + Math.sign(middle[1] - start[1]) * r];
      const bend = [0.2, 0.4, 0.6, 0.8].map((t) => lerp(lerp(before, corner, t), lerp(corner, behind, t), t));
      const straight = (p: Point, q: Point, n: number) => Array.from({ length: n }, (_, i) => lerp(p, q, i / (n - 1)));
      return [...straight(start, before, 7), ...bend, ...straight(behind, middle, 7)];
    };
    const halves = [half(from), half(to)];
    return { halves, targets: [curves[a], curves[b]], middle, path: toPath([...halves[0], ...halves[1].toReversed()]) };
  });

  const flow: FlowGeometry = { links, checkX: g.w / 2 };
  return { nodes, tangled, hub: curves.map(toPath), flow };
}
