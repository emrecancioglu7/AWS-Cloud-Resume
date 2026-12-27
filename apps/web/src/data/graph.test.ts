import { describe, expect, it } from "vitest";
import { buildGraph } from "./graph";
import { experience, publications } from "./content.en";
import { LABEL_GAP, layoutCareer, nameLines, WIDTH } from "../scenes/graphLayout";

describe("knowledge graph", () => {
  it("contains every job and publication, each linked to at least one topic, alike in both languages", () => {
    const graph = buildGraph("en");
    const sources = graph.nodes.filter((n) => n.kind !== "topic");
    expect(sources).toHaveLength(experience.length + publications.length);
    sources.forEach((source, i) => expect(graph.links.some(([a]) => a === i), source.label).toBe(true));
    expect(buildGraph("tr").links).toEqual(graph.links);
  });

  it("grows year by year: a topic joins with the first job or publication that mentions it", () => {
    const { nodes, links } = buildGraph("en");
    nodes.forEach((node, i) => {
      if (node.kind !== "topic") return;
      const years = links.filter(([, b]) => b === i).map(([a]) => nodes[a].since);
      expect(node.since, node.label).toBe(Math.min(...years));
      expect(nodes.find(({ id }) => id === node.from)?.since).toBe(node.since);
    });
  });

  it("breaks names so that neighbours do not touch", () => {
    expect(nameLines("DİMES")).toEqual(["DİMES"]);
    expect(nameLines("Doğuş Vana")).toEqual(["Doğuş", "Vana"]);
    expect(nameLines("Process Fault Detection")).toEqual(["Process", "Fault", "Detection"]);
    for (const lang of ["en", "tr"] as const)
      for (const { kind, label } of buildGraph(lang).nodes) if (kind === "publication") for (const line of nameLines(label)) expect(line.length, label).toBeLessThanOrEqual(12);
  });

  it.each(["en", "tr"] as const)("gives every technology a line of its own in the lane of its area (%s)", (lang) => {
    const graph = buildGraph(lang);
    const { topics, lanes, places, height, order } = layoutCareer(graph);
    const years = order.map((i) => graph.nodes[i].since);
    expect(years).toEqual([...years].sort());
    const boxes = [...topics].map(([i, { x, y, labelWidth, uses }]) => ({ node: graph.nodes[i], y, from: x - LABEL_GAP - labelWidth, to: uses.at(-1)!.x, uses }));
    boxes.forEach((a, i) => {
      const lane = lanes.find(({ area }) => area === a.node.area)!;
      expect(a.y).toBeGreaterThan(lane.top);
      expect(a.y).toBeLessThan(lane.top + lane.height);
      expect(a.from, a.node.label).toBeGreaterThanOrEqual(0);
      expect(a.uses[0].x).toBe(places[order.find((s) => graph.nodes[s].id === a.node.from)!].x);
      boxes.slice(i + 1).forEach((b) => expect(a.y !== b.y || a.to < b.from || b.to < a.from, `${a.node.label} / ${b.node.label}`).toBe(true));
    });
    places.forEach(({ x, y }) => expect(x > 0 && x < WIDTH && y > 0 && y < height).toBe(true));
  });
});
