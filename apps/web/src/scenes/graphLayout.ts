import type { Graph, GraphNode, TopicArea } from "../data/graph";

export const AREAS: TopicArea[] = ["ot", "ai", "dev"];
export const AREA_COLORS: Record<TopicArea, string> = { ot: "var(--color-accent)", ai: "var(--color-violet)", dev: "var(--color-warning)" };

export const WIDTH = 860;
export const FONT = 13.5;
const LEFT = 104; // room for the names of the lanes and the first technologies
const RIGHT = 44;
const JOBS_Y = 46;
const ROW = 21;
const LANE_TITLE = 8;
const LANE_GAP = 9;
/** Between the end of a name and its first point */
export const LABEL_GAP = 11;
const CHAR = 7.3;

/** The jobs and publications in the order they began; jobs first within a year. Positions in `graph.nodes`. */
export function sourceOrder({ nodes }: Graph) {
  return nodes
    .flatMap((node, i) => (node.kind === "topic" ? [] : [i]))
    .sort((a, b) => nodes[a].since - nodes[b].since || Number(nodes[a].kind === "publication") - Number(nodes[b].kind === "publication") || b - a);
}

type Topic = { x: number; y: number; labelWidth: number; uses: { source: number; x: number }[] };

// Time runs to the right: every job and publication has a column, every technology a line from its first use to its
// last, in the lane of its area. So each point is one use that the resume names.
export function layoutCareer(graph: Graph) {
  const { nodes, links } = graph;
  const order = sourceOrder(graph);
  const step = (WIDTH - LEFT - RIGHT) / (order.length - 1);
  const xOf = new Map(order.map((source, slot) => [source, LEFT + slot * step]));

  const topics = new Map<number, Topic>();
  nodes.forEach((node, i) => {
    if (node.kind !== "topic") return;
    const uses = links.flatMap(([source, topic]) => (topic === i ? [{ source, x: xOf.get(source)! }] : [])).sort((a, b) => a.x - b.x);
    topics.set(i, { x: uses[0].x, y: 0, labelWidth: node.label.length * CHAR, uses });
  });

  let y = JOBS_Y + 30;
  const lanes = AREAS.map((area) => {
    const top = y;
    // Early and long lines first; each goes into the first row with room for its name
    const inLane = [...topics].filter(([i]) => nodes[i].area === area).sort(([, a], [, b]) => a.x - b.x || b.uses.at(-1)!.x - a.uses.at(-1)!.x);
    const rowEnds: number[] = [];
    for (const [, topic] of inLane) {
      const start = topic.x - LABEL_GAP - topic.labelWidth;
      let row = rowEnds.findIndex((end) => end + 12 <= start);
      if (row === -1) row = rowEnds.length;
      rowEnds[row] = topic.uses.at(-1)!.x;
      topic.y = top + LANE_TITLE + (row + 0.5) * ROW;
    }
    const height = LANE_TITLE + rowEnds.length * ROW + 5;
    y = top + height + LANE_GAP;
    return { area, top, height };
  });
  const papersY = y + 13;

  const places = nodes.map((node, i) => {
    if (node.kind === "topic") return { x: topics.get(i)!.x, y: topics.get(i)!.y };
    return { x: xOf.get(i)!, y: node.kind === "job" ? JOBS_Y : papersY };
  });
  const years = [...new Set(order.map((i) => nodes[i].since))].map((year) => {
    const xs = order.filter((i) => nodes[i].since === year).map((i) => xOf.get(i)!);
    return { year, x: (xs[0] + xs.at(-1)!) / 2, end: Math.min(xs.at(-1)! + step / 2, WIDTH - 8) };
  });
  return { places, topics, lanes, years, order, step, height: papersY + 57 };
}

const LINE = 12; // characters that fit into a column

/** A name in as few lines as fit into its column, three at most, of similar length */
export function nameLines(name: string) {
  const words = name.split(" ");
  const longest = (lines: string[]) => Math.max(...lines.map((line) => line.length));
  const split = (from: number, count: number): string[][] =>
    count === 1 ? [[words.slice(from).join(" ")]] : words.slice(from + 1).flatMap((_, k) => split(from + 1 + k, count - 1).map((rest) => [words.slice(from, from + 1 + k).join(" "), ...rest]));
  let best = [name];
  for (let count = 2; count <= 3 && longest(best) > (count === 2 ? 6 : LINE); count++) {
    for (const lines of split(0, count)) if (longest(lines) < longest(best)) best = lines;
  }
  return best;
}

/** What the end of the story says: the technologies by area, and those that were part of every job */
export function careerTotals({ nodes, links }: Graph) {
  const jobs = nodes.filter(({ kind }) => kind === "job").length;
  const areas = AREAS.map((area) => ({ area, count: nodes.filter((node) => node.area === area).length }));
  const always = nodes.filter((node: GraphNode, i) => node.kind === "topic" && links.filter(([source, topic]) => topic === i && nodes[source].kind === "job").length === jobs);
  return { areas, always };
}
