import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { DecodeText } from "./DecodeText";
import { GatherText } from "./GatherText";
import { Reveal } from "./Reveal";

// Follows the surrounding Reveal's hidden/visible state.
const underline: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.7, delay: 0.25, ease: "easeOut" } },
};

export function SectionHeading({ title, description, gathers = false }: { title: string; description: string; /** Forms from the hero's last picture */ gathers?: boolean }) {
  return (
    <div className="relative">
      {!gathers && <Thread />}
      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="mb-3 font-heading text-3xl font-semibold text-(--color-text) sm:text-4xl">
        {gathers ? <GatherText text={title} /> : <DecodeText text={title} />}
      </h2>
      <motion.div aria-hidden="true" variants={underline} className="mx-auto mb-4 h-0.5 w-16 rounded-full bg-(--color-accent)" />
      <p className="text-(--color-text-muted)">{description}</p>
      </Reveal>
    </div>
  );
}

/** The light of the hero's data runs on from one section down to the title of the next, as far as the visitor has scrolled */
function Thread() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const top = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const clipPath = useTransform(scrollYProgress, (way) => `inset(0 0 ${(1 - way) * 100}% 0)`);
  const opacity = useTransform(scrollYProgress, [0, 0.05, 1], [0, 1, 1]);
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 mb-4 h-28 w-0.5 -translate-x-1/2">
      <div className="absolute inset-0 bg-linear-to-b from-transparent to-(--color-border)" />
      <motion.div style={prefersReducedMotion ? undefined : { clipPath }} className="absolute inset-0 bg-linear-to-b from-transparent to-(--color-accent)" />
      <motion.div style={prefersReducedMotion ? { top: "100%" } : { top, opacity }} className="absolute left-1/2 -mt-1 size-2 -translate-x-1/2 rounded-full bg-(--color-accent) shadow-[0_0_14px_3px_var(--color-accent)]" />
    </div>
  );
}
