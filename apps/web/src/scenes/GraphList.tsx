import { useMemo, useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { buildGraph } from "../data/graph";
import { publicationPath } from "../data/publications";
import { focusRing } from "../styles/focusRing";
import { AREA_COLORS, AREAS, careerTotals, sourceOrder } from "./graphLayout";
import { sceneText, type Lang } from "./text";

// The map for phones: the same years from top to bottom. Each job or publication shows the technologies it brought
// along; the ones used before are one quiet line. Tapping a technology lights it up wherever it was used.
export default function GraphList({ lang, picked: pickedId, onPick }: { lang: Lang; picked: string | null; onPick: (id: string | null) => void }) {
  const t = sceneText[lang].graph;
  const prefersReducedMotion = useReducedMotion();
  const graph = useMemo(() => buildGraph(lang), [lang]);
  const { nodes, links } = graph;
  const order = useMemo(() => sourceOrder(graph), [graph]);
  const totals = useMemo(() => careerTotals(graph), [graph]);
  const pickedIndex = nodes.findIndex(({ id }) => id === pickedId);
  const picked = pickedIndex === -1 ? null : pickedIndex;
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.6", "end 0.6"] });
  const topicsOf = (source: number) => links.flatMap(([s, topic]) => (s === source ? [topic] : []));

  const chip = (topic: number) => (
    <button
      key={topic}
      type="button"
      aria-pressed={picked === topic}
      onClick={() => onPick(picked === topic ? null : nodes[topic].id)}
      className={`touch-target inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-sm transition-colors ${focusRing} ${picked === topic ? "border-(--color-accent) bg-(--color-accent-soft) font-medium" : "border-(--color-border)"}`}
    >
      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: AREA_COLORS[nodes[topic].area!] }} />
      {nodes[topic].label}
    </button>
  );

  return (
    <div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-(--color-text-muted)">
        {AREAS.map((area) => (
          <li key={area} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: AREA_COLORS[area] }} />
            {t.areas[area]}
          </li>
        ))}
      </ul>
      <p className="mt-1.5 mb-5 text-sm text-(--color-text-muted)">{t.listHint}</p>
      <ol ref={listRef} aria-label={t.label} className="relative space-y-6 pl-7">
        <li aria-hidden="true" className="absolute inset-y-1 left-[7px] m-0 w-0.5 bg-(--color-scene-line)">
          <motion.span className="block h-full origin-top bg-(--color-accent)" style={{ scaleY: prefersReducedMotion ? 1 : scrollYProgress }} />
        </li>
        {order.map((source, position) => {
          const node = nodes[source];
          const known = topicsOf(source);
          const fresh = known.filter((topic) => nodes[topic].from === node.id);
          const again = known.filter((topic) => nodes[topic].from !== node.id);
          const isDimmed = picked !== null && !known.includes(picked);
          const Icon = node.slug ? ArrowUpRight : ArrowRight;
          return (
            <motion.li
              key={node.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="relative"
            >
              <span aria-hidden="true" className={`absolute top-1.5 -left-7 size-4 border-2 border-(--color-accent) bg-(--color-surface) ${node.kind === "job" ? "rounded-full bg-(--color-accent)!" : "scale-75 rotate-45"}`} />
              <div className={`transition-opacity duration-300 ${isDimmed ? "opacity-40" : ""}`}>
                <p className="text-sm text-(--color-text-muted)">
                  {node.since !== nodes[order[position - 1]]?.since && <strong className="mr-2 font-heading text-xl text-(--color-accent) tabular-nums">{node.since}</strong>}
                  {t.kinds[node.kind]}
                </p>
                <p className="font-heading leading-snug font-semibold">
                  <Link to={node.slug ? publicationPath(node.slug) : { hash: `#${node.id}` }} className={`touch-target rounded underline decoration-(--color-accent) underline-offset-4 ${focusRing}`}>
                    {node.title} <Icon size={15} aria-hidden="true" className="inline" />
                  </Link>
                </p>
                {node.kind === "job" && <p className="mt-0.5 text-sm text-(--color-text-muted)">{node.meta}</p>}
                {fresh.length > 0 && (
                  <div role="group" aria-label={t.newTopics} className="mt-2.5 flex flex-wrap gap-x-2 gap-y-3">
                    {fresh.map(chip)}
                  </div>
                )}
                {again.length > 0 && (
                  <p className="mt-2 text-sm text-(--color-text-muted)">
                    {t.usedAgain}:{" "}
                    {again.map((topic, k) => (
                      <span key={topic}>
                        {k > 0 && " · "}
                        <span className={picked === topic ? "font-semibold text-(--color-accent)" : "text-(--color-text)"}>{nodes[topic].label}</span>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
      <div className="mt-7 border-t border-(--color-border) pt-4">
        <p className="font-heading text-lg leading-snug font-semibold">{t.finale}</p>
        <p className="mt-2 text-sm text-(--color-text-muted)">{totals.areas.map(({ area, count }) => `${t.areas[area]}: ${count}`).join(" · ")}</p>
        {totals.always.length > 0 && (
          <p className="mt-1 text-sm text-(--color-text-muted)">
            {t.always}: <span className="text-(--color-text)">{totals.always.map(({ label }) => label).join(" · ")}</span>
          </p>
        )}
      </div>
    </div>
  );
}
