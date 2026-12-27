import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { onCurve } from "./unsGeometry";

export type FlowGeometry = {
  /** Outer end, hub end and height of each system's connection; sources first, then consumers. */
  links: { anchor: number; y: number; hubX: number; hubY: number; isLeft: boolean }[];
  checkX: number;
};

type Packet = { from: number; to: number; travelled: number; isBad: boolean; isCommand: boolean };

const POOL = 34;
const SPEED = 130; // SVG units per second
export const FLOW_COLORS = { raw: "var(--color-text-muted)", ok: "var(--color-accent)", bad: "var(--color-warning)", command: "var(--color-info)" };
export const FLOW_SHAPES = {
  raw: "M-4.5 -4.5H4.5V4.5H-4.5Z",
  ok: "M-5 0A5 5 0 1 0 5 0A5 5 0 1 0 -5 0Z",
  bad: "M0 -6.5L6.5 5H-6.5Z",
  command: "M0 -7L7 0L0 7L-7 0Z",
};

// Data on its way through the hub: raw squares come in from the shop floor, turn into trusted dots
// once checked, bad values are held back, and commands travel the other way.
export function UnsFlow({ geometry, playing }: { geometry: FlowGeometry; playing: boolean }) {
  const layer = useRef<SVGGElement>(null);
  const packets = useRef<Packet[]>([]);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    packets.current = [];
  }, [geometry]);

  useEffect(() => {
    const shapes = layer.current?.children;
    if (!shapes || !playing || prefersReducedMotion) return;
    const { links, checkX } = geometry;
    const half = links.length / 2;
    let frame = 0;
    let last = performance.now();
    let untilNext = 0;
    let count = 0;

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      untilNext -= dt;
      if (untilNext <= 0 && packets.current.length < POOL) {
        untilNext = 0.16 + Math.random() * 0.12;
        count++;
        const source = Math.floor(Math.random() * half);
        const consumer = half + Math.floor(Math.random() * half);
        const isCommand = count % 9 === 0;
        packets.current.push({ from: isCommand ? consumer : source, to: isCommand ? source : consumer, travelled: 0, isBad: !isCommand && count % 11 === 0, isCommand });
      }

      let used = 0;
      packets.current = packets.current.filter((p) => {
        p.travelled += SPEED * dt;
        const a = links[p.from];
        const b = links[p.to];
        const inLength = Math.hypot(a.hubX - a.anchor, a.hubY - a.y);
        const hubLength = Math.abs(b.hubX - a.hubX);
        const outLength = Math.hypot(b.hubX - b.anchor, b.hubY - b.y);
        let point: { x: number; y: number };
        const along = (link: typeof a, t: number) => {
          const [x, y] = onCurve(link, t);
          return { x, y };
        };
        if (p.travelled < inLength) point = along(a, p.travelled / inLength);
        else if (p.travelled < inLength + hubLength) {
          const t = (p.travelled - inLength) / hubLength;
          const eased = t * t * (3 - 2 * t);
          point = { x: a.hubX + (b.hubX - a.hubX) * t, y: a.hubY + (b.hubY - a.hubY) * eased };
        } else if (p.travelled < inLength + hubLength + outLength) point = along(b, 1 - (p.travelled - inLength - hubLength) / outLength);
        else return false;

        const isChecked = point.x >= checkX;
        let opacity = 1;
        if (p.isBad && isChecked) {
          // Held back: fades out just behind the check
          opacity = 1 - (point.x - checkX) / 46;
          if (opacity <= 0) return false;
        }
        const kind = p.isCommand ? "command" : !isChecked ? "raw" : p.isBad ? "bad" : "ok";
        const shape = shapes[used++];
        shape.setAttribute("d", FLOW_SHAPES[kind]);
        (shape as SVGPathElement).style.fill = FLOW_COLORS[kind];
        shape.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
        shape.setAttribute("opacity", opacity.toFixed(2));
        return true;
      });
      for (let i = used; i < shapes.length; i++) shapes[i].setAttribute("opacity", "0");
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [geometry, playing, prefersReducedMotion]);

  return (
    <g ref={layer}>
      {Array.from({ length: POOL }, (_, i) => (
        <path key={i} opacity="0" style={{ transition: "none" }} />
      ))}
    </g>
  );
}
