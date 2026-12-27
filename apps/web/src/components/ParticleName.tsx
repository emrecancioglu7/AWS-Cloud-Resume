import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useMediaQuery, WIDE } from "../hooks/useMediaQuery";
import { sampleText } from "../lib/textPoints";
import { cssColor, onThemeChange } from "../three/support";

type Particle = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; delay: number };

// The name as an <h1>, drawn with particles that fly together from all over the screen on load. Once they are at rest the real, crisp text takes over; it stays in the DOM throughout
// (transparent while the canvas stands in for it) for screen readers, crawlers and selection.
// Phones show the text at once: hiding it until the particles arrive made the page look slow to load.
export function ParticleName({ text, className = "" }: { text: string; className?: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isWide = useMediaQuery(WIDE);

  useEffect(() => {
    const heading = headingRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!heading || !canvas || !ctx || prefersReducedMotion || !isWide) return;

    let particles: Particle[] = [];
    let size = 2;
    let left = 0; // where the name sits on the canvas, which covers the whole section
    let top = 0;
    let width = 0;
    let height = 0;
    let colors = { text: "", accent: "" };
    let frame = 0;
    let startedAt = 0;
    let lastTick = 0;
    let isDisposed = false;
    const cleanups: (() => void)[] = [];

    const showParticles = (isOn: boolean) => {
      heading.style.transition = "none"; // no colour crossfade while swapping
      heading.style.color = isOn ? "transparent" : "";
      canvas.style.visibility = isOn ? "visible" : "hidden";
    };

    const readColors = () => {
      colors = { text: cssColor("--color-text"), accent: cssColor("--color-accent") };
    };

    const samplePoints = () => {
      const sample = sampleText(heading, text);
      if (!sample) return null;
      size = sample.size;
      const area = (heading.closest("section > *") ?? heading).getBoundingClientRect();
      const name = heading.getBoundingClientRect();
      left = name.left - area.left;
      top = name.top - area.top;
      width = area.width;
      height = area.height;
      return sample.points.map(({ x, y }) => ({ x: x + left, y: y + top }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const isFlying of [false, true]) {
        ctx.fillStyle = isFlying ? colors.accent : colors.text;
        for (const p of particles) {
          if (Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 5 === isFlying) ctx.fillRect(p.x, p.y, size, size);
        }
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      // Same flying time at 30 and 60 frames per second
      const steps = Math.min(Math.max(Math.round((now - lastTick) / 16.7), 1), 4);
      lastTick = now;
      let isMoving = false;
      for (const p of particles) {
        if (elapsed < p.delay) {
          isMoving = true;
          p.x += p.vx;
          p.y += p.vy;
          continue;
        }
        for (let step = 0; step < steps; step++) {
          p.vx = (p.vx + (p.tx - p.x) * 0.045) * 0.82;
          p.vy = (p.vy + (p.ty - p.y) * 0.045) * 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.25 || Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 1) isMoving = true;
      }
      draw();
      if (!isMoving) showParticles(false);
      frame = isMoving ? requestAnimationFrame(tick) : 0; // sleep once settled
    };
    const wake = () => {
      if (frame || particles.length === 0) return;
      showParticles(true);
      frame = requestAnimationFrame(tick);
    };

    const build = (isFirst: boolean) => {
      const points = samplePoints();
      if (!points?.length) {
        particles = [];
        showParticles(false);
        return;
      }
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.left = `${-left}px`;
      canvas.style.top = `${-top}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = points.map(({ x, y }) => ({
        tx: x,
        ty: y,
        x: isFirst ? Math.random() * width : x,
        y: isFirst ? Math.random() * height : y,
        vx: isFirst ? (Math.random() - 0.5) * 1.5 : 0,
        vy: isFirst ? (Math.random() - 0.5) * 1.5 : 0,
        delay: isFirst ? 120 + ((x - left) / heading.offsetWidth) * 350 + Math.random() * 200 : 0,
      }));
      startedAt = performance.now();
      draw();
      wake();
    };

    const init = () => {
      if (isDisposed) return;
      readColors();
      build(true);
      let lastWidth = heading.offsetWidth;
      const sizeObserver = new ResizeObserver(() => {
        if (heading.offsetWidth === lastWidth) return;
        lastWidth = heading.offsetWidth;
        build(false);
      });
      sizeObserver.observe(heading);
      cleanups.push(
        () => sizeObserver.disconnect(),
        onThemeChange(() => {
          readColors();
          draw();
        }),
      );
    };
    // The letters must be sampled in the real web font, not the fallback.
    if (document.fonts) document.fonts.load(getComputedStyle(heading).font, text).then(init, init);
    else init();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frame);
      showParticles(false);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [text, prefersReducedMotion, isWide]);

  return (
    <div className="relative mx-auto mb-4 w-fit">
      <h1 ref={headingRef} className={className}>
        {text}
      </h1>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute max-w-none" />
    </div>
  );
}
