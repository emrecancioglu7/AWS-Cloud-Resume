import { useEffect, useRef } from "react";
import { cssColor } from "../three/support";

const PIECES = 150;
const LIFE_MS = 3200;

// One burst from `origin` (viewport pixels) over the whole page. Mount with a new key to fire again.
export function Confetti({ origin, onDone }: { origin: { x: number; y: number }; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      onDone();
      return;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx.scale(ratio, ratio);
    const colors = [cssColor("--color-accent"), "#ffc23d", "#38bdf8", "#f472b6", cssColor("--color-text")];
    const pieces = Array.from({ length: PIECES }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 380 + Math.random() * 620;
      return { x: origin.x, y: origin.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, spin: Math.random() * 6, rate: 4 + Math.random() * 9, w: 5 + Math.random() * 6, color: colors[i % colors.length] };
    });

    const start = performance.now();
    let last = start;
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const age = (now - start) / LIFE_MS;
      if (age >= 1) return onDone();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalAlpha = Math.min(1, (1 - age) * 3);
      for (const p of pieces) {
        p.vx *= 1 - 1.4 * dt;
        p.vy = p.vy * (1 - 1.4 * dt) + 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.spin += p.rate * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.scale(1, Math.cos(p.spin * 1.7)); // tumbling
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.w / 3, p.w, p.w / 1.5);
        ctx.restore();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [origin, onDone]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}
