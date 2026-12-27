import type { ReactNode } from "react";
import {
  ArrowRight, Atom, Blocks, Braces, BrainCircuit, Cable, ChevronDown, Cloud, CloudCog, CodeXml, Container, Cpu, Database, Factory,
  Map as MapIcon, MonitorCog, Network, ScanEye, Server, ShieldCheck, ShipWheel, Sparkles, Terminal, Wrench, type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { publicationPath } from "../data/publications";
import { isUsed, type SkillUse } from "../data/skillUses";
import { useContent } from "../data/useContent";
import { focusRing } from "../styles/focusRing";
import { CountUpMetric } from "./AnimatedMetrics";

export type Area = {
  name: string;
  summary: string;
  proof: { value: string; label: string };
  featured: readonly number[];
  skills: readonly string[];
};

// In the order of the areas and of their featured skills
const AREA_ICONS: LucideIcon[] = [Factory, BrainCircuit, CodeXml, Cloud];
const SKILL_ICONS: LucideIcon[][] = [
  [Cpu, MonitorCog, Cable, Network, ShieldCheck],
  [Wrench, ScanEye, BrainCircuit, Sparkles],
  [Server, Atom, Braces, Terminal, Database],
  [Cloud, CloudCog, Container, ShipWheel, Blocks],
];

type SkillAreaProps = {
  index: number;
  area: Area;
  uses: SkillUse[];
  /** Position of the skill that is open, if it is in this area */
  open: number | null;
  onOpen: (skill: number) => void;
  onShowOnMap: () => void;
};

// One field of work: what it is for, one result, the main skills large and the others small.
// A skill that the resume names somewhere opens the list of those places.
export function SkillArea({ index, area, uses, open, onOpen, onShowOnMap }: SkillAreaProps) {
  const { ui } = useContent();
  const Icon = AREA_ICONS[index];
  const others = area.skills.map((_, i) => i).filter((i) => !area.featured.includes(i));

  const skillBox = (i: number, className: string, content: ReactNode) => {
    if (!isUsed(uses[i])) return <span className={`${className} border-transparent`}>{content}</span>;
    const isOpen = open === i;
    return (
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => onOpen(i)}
        className={`touch-target ${className} cursor-pointer transition-colors hover:border-(--color-accent) ${focusRing} ${isOpen ? "border-(--color-accent) bg-(--color-accent-soft)! text-(--color-text)!" : "border-(--color-border)"}`}
      >
        {content}
        <ChevronDown size={13} aria-hidden="true" className={`shrink-0 text-(--color-accent) transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
    );
  };
  const panelIn = (group: readonly number[]) =>
    open !== null && group.includes(open) && <Uses name={area.skills[open]} use={uses[open]} onShowOnMap={onShowOnMap} />;

  return (
    <article className="h-full rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-5 md:p-6">
      <h3 className="flex items-center gap-3 font-heading text-xl font-semibold">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--color-accent-soft) text-(--color-accent)">
          <Icon size={20} aria-hidden="true" />
        </span>
        {area.name}
      </h3>
      <p className="mt-3 text-(--color-text-muted)">{area.summary}</p>
      <p className="mt-4 flex items-center gap-4 border-l-2 border-(--color-accent) pl-4">
        <span className="font-heading text-2xl whitespace-nowrap">{/\d/.test(area.proof.value) ? <CountUpMetric value={area.proof.value} /> : <span className="text-(--color-accent)">{area.proof.value}</span>}</span>
        <span className="text-sm leading-snug">{area.proof.label}</span>
      </p>

      <ul aria-label={ui.skills.featured} className="mt-5 flex flex-wrap gap-2">
        {area.featured.map((i, k) => {
          const SkillIcon = SKILL_ICONS[index][k];
          const [, name, note] = area.skills[i].match(/^(.*?)(?: \((.*)\))?$/) ?? [];
          return (
            <li key={i}>
              {skillBox(
                i,
                "flex min-h-12 items-center gap-2.5 rounded-xl border bg-(--color-surface-2) px-3 py-2 text-left font-medium",
                <>
                  <SkillIcon size={18} aria-hidden="true" className="shrink-0 text-(--color-accent)" />
                  <span className="leading-tight">
                    {name}
                    {note && <span className="block text-xs font-normal text-(--color-text-muted)"> {note}</span>}
                  </span>
                </>,
              )}
            </li>
          );
        })}
      </ul>
      {panelIn(area.featured)}

      <ul aria-label={ui.skills.others} className="mt-4 flex flex-wrap gap-1.5 max-md:gap-2">
        {others.map((i) => (
          <li key={i}>{skillBox(i, "flex min-h-7 items-center gap-1 rounded-full max-md:min-h-9 border bg-(--color-surface-2) px-2.5 py-1 text-xs text-(--color-text-muted)", area.skills[i])}</li>
        ))}
      </ul>
      {panelIn(others)}
    </article>
  );
}

function Uses({ name, use, onShowOnMap }: { name: string; use: SkillUse; onShowOnMap: () => void }) {
  const { experience, publications, ui } = useContent();
  const text = ui.skills;
  const rowClass = `group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-(--color-surface) ${focusRing}`;
  const row = (kind: string, title: string, meta: string, isLink = true) => (
    <>
      <span className="min-w-0 grow">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-(--color-text-muted)">
          {kind} · {meta}
        </span>
      </span>
      {isLink && <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-(--color-accent) transition-transform group-hover:translate-x-1" />}
    </>
  );

  return (
    <div className="panel-in mt-3 rounded-xl bg-(--color-surface-2) p-3">
      <p className="px-2 text-xs font-semibold tracking-wide text-(--color-accent) uppercase">{text.usedIn}</p>
      <p className="sr-only">{name}</p>
      <ul className="mt-1">
        {use.jobs.map((i) => (
          <li key={`job-${i}`}>
            <a href={`#job-${i}`} className={rowClass}>
              {row(text.job, experience[i].title, `${experience[i].company.split("/")[0].split(",")[0].trim()}, ${experience[i].date}`)}
            </a>
          </li>
        ))}
        {use.papers.map((i) => (
          <li key={`paper-${i}`}>
            <Link to={publicationPath(publications[i].slug)} className={rowClass}>
              {row(text.publication, publications[i].graphLabel, publications[i].date)}
            </Link>
          </li>
        ))}
        {use.isSite && <li className="flex px-2 py-1.5">{row(text.site, text.siteTitle, text.siteText, false)}</li>}
      </ul>
      {use.topic && (
        <button type="button" onClick={onShowOnMap} className={`mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-sm font-medium text-(--color-accent) hover:underline max-md:hidden ${focusRing}`}>
          <MapIcon size={15} aria-hidden="true" />
          {text.showOnMap}
        </button>
      )}
    </div>
  );
}
