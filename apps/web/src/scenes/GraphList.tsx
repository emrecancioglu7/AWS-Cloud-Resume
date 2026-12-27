import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { buildGraph } from "../data/graph";
import { publicationPath } from "../data/publications";
import { focusRing } from "../styles/focusRing";
import { sceneText, type Lang } from "./text";

// The map for phones: pick a position or a publication, oldest first, and see its technologies.
// The ones that came in with it stand out, so the list tells the same story of growth.
export default function GraphList({ lang }: { lang: Lang }) {
  const t = sceneText[lang].graph;
  const { nodes, links } = useMemo(() => buildGraph(lang), [lang]);
  const sources = nodes.flatMap((node, i) => (node.kind === "topic" ? [] : [{ node, i }])).reverse();
  const jobs = sources.filter(({ node }) => node.kind === "job");
  const [active, setActive] = useState(jobs[jobs.length - 1].i);
  const node = nodes[active];
  const known = links.filter(([a]) => a === active).map(([, b]) => nodes[b]);

  return (
    <div>
      {(["job", "publication"] as const).map((kind) => (
        <div key={kind} className="mb-4">
          <p className="mb-2 text-xs font-semibold tracking-wide text-(--color-text-muted) uppercase">{t.groups[kind]}</p>
          <div className="flex flex-wrap gap-2">
            {sources
              .filter((s) => s.node.kind === kind)
              .map((s) => (
                <button
                  key={s.node.id}
                  type="button"
                  aria-pressed={s.i === active}
                  onClick={() => setActive(s.i)}
                  className={`min-h-11 cursor-pointer rounded-full border px-3 text-sm ${focusRing} ${s.i === active ? "border-(--color-accent) bg-(--color-accent-soft) font-medium" : "border-(--color-border) text-(--color-text-muted)"}`}
                >
                  {s.node.label}
                </button>
              ))}
          </div>
        </div>
      ))}
      <div key={active} className="panel-in border-t border-(--color-border) pt-4">
        <p className="font-heading text-lg leading-snug font-semibold">
          <Link
            to={node.slug ? publicationPath(node.slug) : { hash: `#${node.id}` }}
            className={`rounded underline decoration-(--color-accent) underline-offset-4 ${focusRing}`}
          >
            {node.title} <ArrowUpRight size={16} className="inline" />
          </Link>
        </p>
        <p className="mt-1 text-sm text-(--color-text-muted)">{node.meta}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {known.map((topic, i) => {
            const isNew = topic.since === node.since && topic.from === node.id;
            return (
              <li
                key={topic.id}
                className={`scene-pop rounded-full border px-2.5 py-1 text-sm ${isNew ? "border-(--color-accent) bg-(--color-accent-soft)" : "border-(--color-border) text-(--color-text-muted)"}`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                {topic.label}
              </li>
            );
          })}
        </ul>
        {known.some((topic) => topic.from === node.id) && (
          <p className="mt-3 flex items-center gap-2 text-xs text-(--color-text-muted)">
            <span aria-hidden="true" className="h-3 w-5 rounded-full border border-(--color-accent) bg-(--color-accent-soft)" />
            {t.firstUse}
          </p>
        )}
      </div>
    </div>
  );
}
