import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { ArrowRight, BrainCircuit, ChevronDown, CircleCheck, Cog, Database, FileText, Mail, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { CopyButton } from "./CopyButton";
import { articleList, articlePath, articles } from "../data/articles";
import { listEntries, listPage } from "../data/listPages";
import { projectPages, projectPath } from "../data/projectPages";
import { useContent } from "../data/useContent";
import { langPath } from "../i18n/LanguageContext";
import { fetchVisitorCount } from "../lib/visitorCounter";
import { LAST_UPDATED } from "../data/site";
import { focusRing } from "../styles/focusRing";

const LATEST_ARTICLES = 3;
const linkClass = `group touch-target inline-flex items-center gap-2 rounded transition-colors hover:text-(--color-accent) max-md:min-h-11 ${focusRing}`;

// Seconds after which the light on the top edge is above each column (its way takes 1.8 s, see .footer-light)
const COLUMN_DELAYS = [0.35, 0.75, 1.05, 1.4];
const CHAIN_ICONS = [Cog, Database, BrainCircuit, CircleCheck];
const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

type FooterLink = { to: string; label: string; /** Leads to the whole list */ isAll?: boolean };

/** Every page ends with the ways into the others. The entries come from the data of the pages, so new ones join by themselves. */
export function Footer() {
  const { profile, services, publications, ui, lang } = useContent();
  const text = ui.footer;
  const lastUpdated = new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(LAST_UPDATED),
  );
  const [views, setViews] = useState<string>("");
  const [openColumn, setOpenColumn] = useState<string | null>(null);
  const pathname = useLocation().pathname.replace(/\/$/, "");
  const columnsRef = useRef<HTMLDivElement>(null);
  const isLit = useInView(columnsRef, { once: true, margin: "0px 0px -15% 0px" });
  // Dimmed only in the browser, so that the prerendered page is complete
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    fetchVisitorCount()
      .then((count) => setViews(`${text.viewsPrefix}: ${count}`))
      .catch(() => setViews(text.viewsError));
  }, [text.viewsPrefix, text.viewsError]);

  const modules = ui.platform.groups.flatMap((group) => [...group.modules]);
  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: text.services,
      links: [
        ...listEntries("services", lang, { services, publications }).map(({ to, title }) => ({ to, label: title })),
        { to: listPage("services")[lang].path, label: text.allServices, isAll: true },
      ],
    },
    {
      title: text.projects,
      links: [
        ...projectPages.map((page) => ({ to: projectPath(page, lang), label: modules.find(({ id }) => id === page.id)!.name })),
        { to: listPage("projects")[lang].path, label: text.allProjects, isAll: true },
      ],
    },
    {
      title: text.reading,
      links: [
        ...articles.slice(0, LATEST_ARTICLES).map((article) => ({ to: articlePath(article, lang), label: article[lang].seoTitle })),
        { to: articleList[lang].path, label: text.allArticles, isAll: true },
        { to: listPage("publications")[lang].path, label: listPage("publications")[lang].title, isAll: true },
      ],
    },
  ];

  return (
    <footer data-light={isLit ? "on" : isMounted ? "waiting" : undefined} className="relative border-t border-(--color-border) bg-(--color-surface) pt-12 pb-24 md:pb-20">
      {/* The light that led from section to section runs along the top edge once and wakes the columns below it */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-px overflow-x-clip">
        <div className="footer-light-line absolute inset-0 bg-linear-to-r from-transparent via-(--color-accent) to-transparent" />
        <div className="footer-light-dot absolute top-1/2 size-2 -translate-1/2 rounded-full bg-(--color-accent) shadow-[0_0_14px_3px_var(--color-accent)]" />
      </div>
      <div className="mx-auto max-w-6xl px-6">
        <div className="lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="text-center md:text-left">
            <p className="font-heading text-lg font-semibold">{profile.name}</p>
            <p className="mt-2 text-balance">{ui.hero.tagline}</p>
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-(--color-text-muted) md:justify-start">
              {profile.title.split(" | ")[0]}
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} aria-hidden="true" /> {profile.city}
              </span>
            </p>
          </div>
          <Chain words={ui.about.difference.chain} />
        </div>

        <div ref={columnsRef} className="mt-8 md:mt-10 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10 lg:grid-cols-[1fr_0.8fr_1.1fr_auto]">
          {columns.map(({ title, links }, i) => (
            <Column key={title} title={title} wakesAt={COLUMN_DELAYS[i]} isOpen={openColumn === title} onToggle={() => setOpenColumn(openColumn === title ? null : title)}>
              {links.map(({ to, label, isAll }) => (
                <li key={to}>
                  <Link
                    to={to}
                    aria-current={to === pathname ? "page" : undefined}
                    className={`${linkClass} ${to === pathname ? "font-medium text-(--color-accent)" : isAll ? "font-medium text-(--color-text)" : ""}`}
                  >
                    <Underlined>{label}</Underlined>
                    {isAll && <ArrowRight size={14} aria-hidden="true" className="shrink-0 text-(--color-accent) transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />}
                  </Link>
                </li>
              ))}
            </Column>
          ))}
          <div style={delay(COLUMN_DELAYS[3])} className="border-t border-(--color-border) pt-4 md:border-0 md:pt-0">
            <h2 className="footer-title font-heading text-sm font-semibold">{text.contact}</h2>
            <ul className="footer-links mt-2 flex flex-wrap gap-x-6 text-sm text-(--color-text-muted) md:mt-4 md:block md:space-y-2.5">
              <li className="flex items-center gap-1 max-md:w-full">
                <a href={`mailto:${profile.email}`} className={linkClass}>
                  <Mail size={15} aria-hidden="true" className="shrink-0" /> <Underlined>{profile.email}</Underlined>
                </a>
                <CopyButton value={profile.email} isCompact />
              </li>
              <li>
                <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  <LinkedinIcon size={15} /> <Underlined>LinkedIn</Underlined>
                </a>
              </li>
              <li>
                <a href={profile.social.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  <GithubIcon size={15} /> <Underlined>GitHub</Underlined>
                </a>
              </li>
              <li>
                <Link to={{ pathname: langPath(lang), hash: "#resume" }} className={linkClass}>
                  <FileText size={15} aria-hidden="true" className="shrink-0" /> <Underlined>{text.resume}</Underlined>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-(--color-border) pt-6 text-center text-xs text-(--color-text-muted) md:mt-10 md:flex md:justify-between md:gap-8 md:text-left">
          <div className="space-y-1">
            <p>{text.copyright}</p>
            <p>
              {text.designedBy}{" "}
              <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="touch-target inline-block text-(--color-accent) underline underline-offset-2">
                {profile.name}
              </a>{" "}
              | {text.hostedOn}
            </p>
          </div>
          <div className="space-y-1 max-md:mt-1 md:text-right">
            <p>
              {text.lastUpdated}: <time dateTime={LAST_UPDATED}>{lastUpdated}</time>
            </p>
            <p>{views}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** The line under the words is drawn from left to right */
function Underlined({ children }: { children: ReactNode }) {
  return (
    <span className="bg-linear-to-r from-current to-current bg-[length:0_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_1px] motion-reduce:transition-none">
      {children}
    </span>
  );
}

type ColumnProps = { title: string; wakesAt: number; isOpen: boolean; onToggle: () => void; children: ReactNode };

/** A list of links; on phones it opens from its title, so that the footer stays short. Closed links stay in the page for crawlers. */
function Column({ title, wakesAt, isOpen, onToggle, children }: ColumnProps) {
  const id = useId();
  return (
    <div style={delay(wakesAt)} className="border-t border-(--color-border) md:border-0">
      <h2 className="footer-title font-heading text-sm font-semibold">
        <span className="hidden md:inline">{title}</span>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={onToggle}
          className={`flex min-h-12 w-full cursor-pointer items-center justify-between rounded md:hidden ${focusRing}`}
        >
          {title}
          <ChevronDown size={18} aria-hidden="true" className={`text-(--color-accent) transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div
        id={id}
        className={`max-md:grid max-md:transition-[grid-template-rows,visibility] max-md:duration-300 motion-reduce:transition-none ${isOpen ? "max-md:grid-rows-[1fr]" : "max-md:invisible max-md:grid-rows-[0fr]"}`}
      >
        <ul className="footer-links text-sm text-(--color-text-muted) max-md:-mx-1 max-md:min-h-0 max-md:overflow-hidden max-md:px-1 md:mt-4 md:space-y-2.5">{children}</ul>
      </div>
    </div>
  );
}

/** "From the machine to AI" as a picture, beside the sentence that says it: the light of the top edge passes through once */
function Chain({ words }: { words: readonly string[] }) {
  return (
    <div aria-hidden="true" className="hidden w-[26rem] shrink-0 items-start lg:flex">
      {words.map((word, i) => {
        const Icon = CHAIN_ICONS[i];
        return (
          <Fragment key={word}>
            {i > 0 && (
              <span style={delay(i * 0.5 - 0.3)} className="mt-5 h-px flex-1 bg-(--color-border)">
                <span className="footer-chain-line block h-full bg-(--color-accent)" />
              </span>
            )}
            <span style={delay(i * 0.5)} className="flex w-16 flex-col items-center gap-2 text-xs text-(--color-text-muted)">
              <span className="footer-chain-step grid size-10 place-items-center rounded-full border border-(--color-accent) text-(--color-accent)">
                <Icon size={18} />
              </span>
              <span className="whitespace-nowrap">{word}</span>
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
