import { useEffect, useId, useRef } from "react";

export type Mood = "idle" | "typing" | "thinking" | "happy" | "unsure";

/** The assistant itself, a small robot like those of the hero's plant. Its eyes follow the pointer, look at the text
    while the visitor types, search while it thinks and smile over an answer. `isWhole` adds the body and a wave.
    Everything that moves is CSS (`.bot-*` in index.css), so reduced motion leaves a finished picture. */
export function Mascot({ mood = "idle", isWhole = false, className = "" }: { mood?: Mood; isWhole?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let pointer = { x: 0, y: 0 };
    const look = () => {
      frame = 0;
      const svg = ref.current;
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);
      const reach = Math.min(Math.hypot(dx, dy) / 160, 1) / (Math.hypot(dx, dy) || 1);
      svg.style.setProperty("--look-x", (dx * reach).toFixed(2));
      svg.style.setProperty("--look-y", (dy * reach).toFixed(2));
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      frame ||= requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <svg ref={ref} aria-hidden="true" viewBox={isWhole ? "-14 0 128 128" : "8 0 84 84"} className={`bot bot-${mood} overflow-visible ${className}`}>
      <defs>
        <linearGradient id={`${id}shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f6f9" />
          <stop offset="1" stopColor="#a3afbb" />
        </linearGradient>
        <linearGradient id={`${id}visor`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d2a30" />
          <stop offset="1" stopColor="#070b0d" />
        </linearGradient>
      </defs>
      <g className="bot-float">
        {isWhole && (
          <>
            <g className="bot-arm">
              <path d="M76 92q14 0 18-16" fill="none" stroke={`url(#${id}shell)`} strokeWidth="8" strokeLinecap="round" />
              <circle cx="94.5" cy="73" r="6" fill="#34d399" />
            </g>
            <path d="M25 90q-13 5-13 18" fill="none" stroke="#a3afbb" strokeWidth="8" strokeLinecap="round" />
            <circle cx="12" cy="110" r="6" fill="#34d399" />
            <path d="M28 84h44l-5 27q-2 9-17 9t-17-9z" fill={`url(#${id}shell)`} />
            <circle cx="50" cy="99" r="7" fill="#0b1114" />
            <circle className="bot-core" cx="50" cy="99" r="4" fill="#34d399" />
          </>
        )}
        <g className="bot-head">
          <path d="M50 20V10" stroke="#8b96a1" strokeWidth="3" />
          <circle className="bot-wave" cx="50" cy="8" r="5" fill="none" stroke="#34d399" strokeWidth="1.5" />
          <circle className="bot-lamp" cx="50" cy="8" r="5" fill="#34d399" />
          <rect x="10" y="40" width="10" height="20" rx="5" fill="#34d399" />
          <rect x="80" y="40" width="10" height="20" rx="5" fill="#34d399" />
          <rect x="15" y="19" width="70" height="60" rx="22" fill={`url(#${id}shell)`} stroke="#8b96a1" strokeOpacity="0.55" />
          <rect x="22" y="29" width="56" height="40" rx="16" fill={`url(#${id}visor)`} />
          <path d="M31 33h20" stroke="#fff" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />
          <g className="bot-gaze">
            <g className="bot-eyes" fill="#34d399">
              <rect x="34" y="42" width="9" height="13" rx="4.5" />
              <rect x="57" y="42" width="9" height="13" rx="4.5" />
            </g>
            <g className="bot-smile" fill="none" stroke="#34d399" strokeWidth="4" strokeLinecap="round">
              <path d="M33 51q5.5-8 11 0M56 51q5.5-8 11 0" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
