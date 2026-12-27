import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const LINK_DISTANCE = 150;
const POINTER_DISTANCE = 190;
const AREA_PER_NODE = 15000;
const PACKET_SPEED = 90; // px per second

type Node = { x: number; y: number; vx: number; vy: number; r: number };
type Packet = { from: Node; to: Node; travelled: number };

function createNode(width: number, height: number): Node {
  const angle = Math.random() * Math.PI * 2;
  const speed = 6 + Math.random() * 10;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: Math.random() < 0.15 ? 3.5 : 2, // a few "hub" nodes stand out
  };
}

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

// Decorative live network behind the hero: drifting nodes, links between close ones, and data
// packets hopping along the links. Stops while off-screen; with reduced motion it's a still picture.
export function NetworkBackground({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let accent = "";
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const readColor = () => {
      accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim();
    };

    const line = (a: { x: number; y: number }, b: { x: number; y: number }, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    const dot = (x: number, y: number, r: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1;
      nodes.forEach((a, i) => {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = distance(a, nodes[j]);
          if (d < LINK_DISTANCE) line(a, nodes[j], (1 - d / LINK_DISTANCE) * 0.4);
        }
        if (pointer) {
          const d = distance(a, pointer);
          if (d < POINTER_DISTANCE) line(a, pointer, (1 - d / POINTER_DISTANCE) * 0.7);
        }
        dot(a.x, a.y, a.r, 0.65);
      });
      for (const { from, to, travelled } of packets) {
        const t = Math.min(travelled / (distance(from, to) || 1), 1);
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        dot(x, y, 6, 0.2);
        dot(x, y, 2.5, 1);
      }
    };

    const nextHop = (from: Node, previous?: Node) => {
      const options = nodes.filter((n) => n !== from && n !== previous && distance(n, from) < LINK_DISTANCE * 0.85);
      return options[Math.floor(Math.random() * options.length)];
    };

    const step = (dt: number) => {
      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0 || n.x > width) n.vx = Math.abs(n.vx) * (n.x < 0 ? 1 : -1);
        if (n.y < 0 || n.y > height) n.vy = Math.abs(n.vy) * (n.y < 0 ? 1 : -1);
      }
      packets = packets.filter((p) => {
        p.travelled += PACKET_SPEED * dt;
        const d = distance(p.from, p.to);
        if (d > LINK_DISTANCE) return false; // its link has just dissolved
        if (p.travelled < d) return true;
        const next = nextHop(p.to, p.from);
        if (!next) return false;
        p.from = p.to;
        p.to = next;
        p.travelled = 0;
        return true;
      });
      if (nodes.length > 0 && packets.length < nodes.length / 6) {
        const from = nodes[Math.floor(Math.random() * nodes.length)];
        const to = nextHop(from);
        if (to) packets.push({ from, to, travelled: 0 });
      }
    };

    const tick = (now: number) => {
      step(Math.min((now - last) / 1000, 0.05));
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || prefersReducedMotion) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const newWidth = canvas.clientWidth;
      const newHeight = canvas.clientHeight;
      if (!newWidth || !newHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = newWidth * ratio;
      canvas.height = newHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const n of nodes) {
        n.x *= newWidth / width;
        n.y *= newHeight / height;
      }
      width = newWidth;
      height = newHeight;
      const count = Math.round(Math.min(Math.max((width * height) / AREA_PER_NODE, 24), 110));
      nodes = nodes.slice(0, count);
      while (nodes.length < count) nodes.push(createNode(width, height));
      packets = packets.filter((p) => nodes.includes(p.from) && nodes.includes(p.to));
      draw();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onPointerLeave = () => {
      pointer = null;
    };

    readColor();
    resize();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(canvas);
    // The theme toggles a class on <html>; pick up the new accent colour right away.
    const themeObserver = new MutationObserver(() => {
      readColor();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      stop();
      sizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [prefersReducedMotion]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
