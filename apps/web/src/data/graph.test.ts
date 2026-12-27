import { describe, expect, it } from "vitest";
import { buildGraph } from "./graph";
import { experience, publications } from "./content.en";
import { layoutGraph } from "../scenes/graphLayout";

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

  it("lays nodes out inside the frame without stacking them", () => {
    const graph = buildGraph("tr");
    const spots = layoutGraph(graph, 860, 540, { x: 80, y: 34 });
    spots.forEach((a, i) => {
      expect(a.x).toBeGreaterThanOrEqual(80);
      expect(a.x).toBeLessThanOrEqual(780);
      spots.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(35));
    });
  });
});
