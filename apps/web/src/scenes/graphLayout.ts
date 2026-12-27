import type { Graph } from "../data/graph";

// Small force-directed layout (Fruchterman-Reingold), run once. Starts from a fixed spiral, so the
// same data always gives the same picture.
export function layoutGraph({ nodes, links }: Graph, width: number, height: number, margin: { x: number; y: number }) {
  const n = nodes.length;
  const ideal = Math.sqrt((width * height) / n) * 0.66;
  // Labels are wide: treat horizontal distance as shorter than it is, so neighbours spread sideways.
  const squeeze = 0.62;
  // Every node keeps enough distance from the sides for its own label.
  const sides = nodes.map(({ label }) => Math.max(margin.x, label.length * 3.9 + 8));
  const at = nodes.map((_, i) => {
    const r = Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996;
    return { x: width / 2 + Math.cos(a) * r * width * 0.4, y: height / 2 + Math.sin(a) * r * height * 0.4 };
  });

  const rounds = 420;
  for (let round = 0; round < rounds; round++) {
    const heat = (1 - round / rounds) * ideal * 0.35 + 0.5;
    const push = at.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = (at[i].x - at[j].x) * squeeze;
        const dy = at[i].y - at[j].y;
        const d = Math.max(Math.hypot(dx, dy), 1);
        const force = (ideal * ideal) / (d * d);
        push[i].x += dx * force;
        push[i].y += dy * force;
        push[j].x -= dx * force;
        push[j].y -= dy * force;
      }
    }
    for (const [a, b] of links) {
      const dx = at[a].x - at[b].x;
      const dy = at[a].y - at[b].y;
      const force = Math.hypot(dx, dy) / ideal / 3.2;
      push[a].x -= dx * force;
      push[a].y -= dy * force;
      push[b].x += dx * force;
      push[b].y += dy * force;
    }
    at.forEach((p, i) => {
      const { x, y } = push[i];
      const d = Math.max(Math.hypot(x, y), 0.01);
      p.x = Math.min(Math.max(p.x + (x / d) * Math.min(d, heat), sides[i]), width - sides[i]);
      p.y = Math.min(Math.max(p.y + (y / d) * Math.min(d, heat), margin.y), height - margin.y);
    });
  }

  // Finally nudge apart anything that still overlaps, counting the label below each dot.
  const boxes = nodes.map(({ label, kind }) => ({ w: label.length * 7.4 + 14, h: kind === "topic" ? 46 : 64 }));
  const clamp = () => {
    for (const [i, p] of at.entries()) {
      p.x = Math.min(Math.max(p.x, sides[i]), width - sides[i]);
      p.y = Math.min(Math.max(p.y, margin.y), height - margin.y);
    }
  };
  for (let round = 0; round < 400; round++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = at[i].x - at[j].x;
        const dy = at[i].y - at[j].y;
        const overX = (boxes[i].w + boxes[j].w) / 2 - Math.abs(dx);
        const overY = (boxes[i].h + boxes[j].h) / 2 - Math.abs(dy);
        if (overX <= 0 || overY <= 0) continue;
        const axis = overX < overY ? "x" : "y";
        const shift = (Math.min(overX, overY) / 4) * ((axis === "x" ? dx : dy) < 0 ? -1 : 1);
        at[i][axis] += shift;
        at[j][axis] -= shift;
      }
    }
    clamp();
  }
  return at;
}
