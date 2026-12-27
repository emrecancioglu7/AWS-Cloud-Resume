import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// Matches both "19%" (English) and "%19" / "%25,76" (Turkish percent-first, comma-decimal convention), plus "$200k" / "3x".
const METRIC_PATTERN = /(?<![\w.])(?:%\d+(?:[.,]\d+)?(?!\w)|\$?\d+(?:\.\d+)?(?:%|x|K|k)(?!\w))/g;

function parseNumber(raw: string) {
  const separator = raw.includes(",") ? "," : ".";
  const decimals = raw.split(separator)[1]?.length ?? 0;
  return { target: parseFloat(raw.replace(",", ".")), decimals, separator };
}

function parseMetric(value: string) {
  // "3,500" / "3.500": a whole number with a thousands separator
  const thousands = value.match(/^\d{1,3}([.,])\d{3}$/)?.[1];
  if (thousands) {
    return { prefix: "", target: Number(value.replace(thousands, "")), decimals: 0, separator: "", suffix: "", thousands };
  }
  if (value.startsWith("%")) {
    return { prefix: "%", ...parseNumber(value.slice(1)), suffix: "", thousands: "" };
  }
  const match = value.match(/^(\$)?(\d+(?:\.\d+)?)(%|x|K|k|\+)?$/);
  return { prefix: match?.[1] ?? "", ...parseNumber(match?.[2] ?? "0"), suffix: match?.[3] ?? "", thousands: "" };
}

export function CountUpMetric({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // No margin at the top: after a jump down the page, a number at the very top must not stay at 0
  const isInView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const prefersReducedMotion = useReducedMotion();

  const { prefix, target, decimals, separator, suffix, thousands } = parseMetric(value);
  // Prerendered HTML (no window) shows the real value so crawlers never index "0%".
  const [display, setDisplay] = useState(typeof window === "undefined" || prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;
    const duration = 1100;
    const start = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isInView, target, prefersReducedMotion]);

  const formatted = thousands
    ? display.toFixed(0).replace(/\B(?=\d{3}$)/, thousands)
    : display.toFixed(decimals).replace(".", separator);

  return (
    <strong ref={ref} className="font-semibold text-(--color-accent) tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </strong>
  );
}

export function AnimatedMetrics({ text }: { text: string }) {
  const parts: Array<{ text: string; isMetric: boolean }> = [];
  let lastIndex = 0;

  for (const match of text.matchAll(METRIC_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) parts.push({ text: text.slice(lastIndex, index), isMetric: false });
    parts.push({ text: match[0], isMetric: true });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex), isMetric: false });

  return (
    <>
      {parts.map((part, i) => (part.isMetric ? <CountUpMetric key={i} value={part.text} /> : <span key={i}>{part.text}</span>))}
    </>
  );
}
