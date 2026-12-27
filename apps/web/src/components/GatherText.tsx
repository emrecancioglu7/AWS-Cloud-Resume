import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { sampleText } from "../lib/textPoints";
import { cssColor, onThemeChange } from "../three/support";

const SPREAD = 0.4; // how much later than the first the last particle leaves, as a share of the way
const between = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (value: number) => between(value) ** 2 * (3 - 2 * between(value));

/** A headline made of the light that circles the data centre at the end of the hero: while the
    visitor scrolls on, the particles leave their orbit and settle as its letters. Scrolling back
    reverses it. The real text stays in the page throughout (transparent until it is complete). */
export function GatherText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!element || !ctx || prefersReducedMotion) return;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:20;display:none";
    document.body.append(canvas); // `fixed` would not work inside the moving section

    type Particle = { x: number; y: number; angle: number; orbit: number; delay: number };
    let particles: Particle[] = [];
    let size = 2;
    let colors = { text: "", accent: "" };
    let frame = 0;
    let isDisposed = false;

    const draw = (now: number) => {
      frame = 0;
      const height = window.innerHeight;
      const box = element.getBoundingClientRect();
      const way = between((height * 1.2 - box.top) / (height * 0.62));
      const isActive = particles.length > 0 && way < 1 && box.top < height * 1.32;
      element.style.color = particles.length > 0 && way < 1 ? "transparent" : "";
      canvas.style.display = isActive ? "block" : "none";
      if (!isActive) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = window.innerWidth;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Orbit: around the data centre, which moves up with the hero once the next section comes in
      const middle = box.left + box.width / 2;
      const centre = height * 0.68 - Math.max(height + 96 - box.top, 0);
      const reach = Math.min(width * 0.42, 520);
      const appear = between((height * 1.32 - box.top) / (height * 0.12));
      for (const isSettled of [false, true]) {
        ctx.fillStyle = isSettled ? colors.text : colors.accent;
        ctx.globalAlpha = isSettled ? 1 : appear * 0.85;
        for (const p of particles) {
          const share = smooth((way - p.delay) / (1 - SPREAD));
          if (share > 0.985 !== isSettled) continue;
          const angle = p.angle + now * 0.00035 + share * 1.8;
          const x = middle + Math.cos(angle) * reach * p.orbit;
          const y = centre + Math.sin(angle) * reach * 0.2 * p.orbit;
          ctx.fillRect(x + (box.left + p.x - x) * share, y + (box.top + p.y - y) * share, size, size);
        }
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw); // the orbit keeps turning while the visitor pauses
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const build = () => {
      const sample = sampleText(element, text);
      size = sample?.size ?? size;
      particles = (sample?.points ?? []).map(({ x, y }) => ({ x, y, angle: Math.random() * Math.PI * 2, orbit: 0.72 + Math.random() * 0.34, delay: Math.random() * SPREAD }));
      wake();
    };
    const readColors = () => {
      colors = { text: cssColor("--color-text"), accent: cssColor("--color-accent") };
    };
    const init = () => {
      if (isDisposed) return;
      readColors();
      build();
    };
    if (document.fonts) document.fonts.load(getComputedStyle(element).font, text).then(init, init);
    else init();
    const stopThemeWatch = onThemeChange(readColors);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", build);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frame);
      stopThemeWatch();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", build);
      element.style.color = "";
      canvas.remove();
    };
  }, [text, prefersReducedMotion]);

  return (
    <span ref={ref} className="inline-block">
      {text}
    </span>
  );
}
