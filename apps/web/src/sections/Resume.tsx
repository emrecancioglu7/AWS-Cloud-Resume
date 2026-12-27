import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRight, Award, BriefcaseBusiness, Download, GraduationCap, Newspaper, ScrollText, Trophy, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useContent } from "../data/useContent";
import { publicationPath } from "../data/publications";
import { ExperienceList } from "../components/ExperienceList";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { Timeline, TimelineItem } from "../components/Timeline";
import { AwardMoment } from "../components/AwardMoment";
import { focusRing } from "../styles/focusRing";

// Also the ids of the panels, so "#awards" links to an open tab
const TABS = ["experience", "awards", "publications", "education", "certifications"] as const;
type Tab = (typeof TABS)[number];
const TAB_ICONS: Record<Tab, LucideIcon> = { experience: BriefcaseBusiness, awards: Trophy, publications: Newspaper, education: GraduationCap, certifications: ScrollText };

const hashId = () => (typeof window === "undefined" ? "" : window.location.hash.slice(1));
const jobIn = (id: string) => (/^job-\d+$/.test(id) ? Number(id.slice(4)) : null);
const tabInHash = () => (jobIn(hashId()) === null ? TABS.find((tab) => tab === hashId()) : "experience");

// The complete record in five tabs. All of them are always in the page, so crawlers read everything.
export function Resume() {
  const { awards, awardsNote, certifications, education, profile, publications, ui } = useContent();
  const text = ui.resume;
  const [active, setActive] = useState<Tab>(() => tabInHash() ?? "experience");
  const [linkedJob, setLinkedJob] = useState(() => jobIn(hashId())); // "#job-2" opens that job
  const listRef = useRef<HTMLDivElement>(null);

  // A link to a tab opens it; the browser itself cannot scroll to a panel that was hidden
  useEffect(() => {
    const onHashChange = () => {
      const tab = tabInHash();
      if (!tab) return;
      const id = hashId();
      flushSync(() => {
        setActive(tab);
        setLinkedJob(jobIn(id));
      });
      document.getElementById(id)?.scrollIntoView();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function handleKeyDown(e: KeyboardEvent) {
    const index = TABS.indexOf(active);
    const next = { ArrowRight: (index + 1) % TABS.length, ArrowLeft: (index + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(TABS[next]);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  const panel = (tab: Tab, title: string, children: ReactNode) => (
    <div role="tabpanel" id={tab} aria-labelledby={`resume-tab-${tab}`} hidden={active !== tab} className="panel-in scroll-mt-56 md:scroll-mt-28">
      <h3 className="sr-only">{title}</h3>
      {children}
    </div>
  );

  return (
    <section id="resume" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={text.title} description={text.description} />
      <Reveal>
        <p className="mb-8 text-center">
          <a href={profile.resumePdfUrl} download className={`inline-flex items-center gap-2 rounded-full bg-(--color-accent) px-5 py-2.5 font-medium text-(--color-bg) hover:bg-(--color-accent-strong) ${focusRing}`}>
            <Download size={17} aria-hidden="true" />
            {text.download}
          </a>
        </p>
        <div ref={listRef} data-spot role="tablist" aria-label={text.title} onKeyDown={handleKeyDown} className="mb-10 flex flex-wrap justify-center gap-2">
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab];
            const isActive = tab === active;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`resume-tab-${tab}`}
                aria-selected={isActive}
                aria-controls={tab}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(tab)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm max-md:min-h-11 font-medium transition-colors md:px-4 ${focusRing} ${isActive ? "border-(--color-accent) bg-(--color-accent-soft)" : "border-(--color-border) text-(--color-text-muted) hover:border-(--color-accent) hover:text-(--color-text)"}`}
              >
                <Icon size={16} aria-hidden="true" className={isActive ? "text-(--color-accent)" : ""} />
                {text.tabs[tab]}
              </button>
            );
          })}
        </div>
      </Reveal>

      {panel("experience", text.professionalExperience, <ExperienceList linkedJob={linkedJob} />)}
      {panel(
        "awards",
        text.honorsAwards,
        <div className="grid items-start gap-x-12 md:grid-cols-2">
          <div className="md:sticky md:top-24">
            <AwardMoment label={text.celebrate} />
            <p className="mb-6 text-center text-sm italic text-(--color-text-muted)">{awardsNote}</p>
          </div>
          <Timeline>
            {awards.map((a, i) => (
              <TimelineItem key={i}>
                <h4 className="font-semibold">{a.title}</h4>
                <p className="text-sm text-(--color-accent)">{a.date}</p>
                <p className="mb-2 text-sm italic text-(--color-text-muted)">{a.place}</p>
                <ul className="space-y-1 text-sm text-(--color-text-muted)">
                  {a.items.map((item, j) => (
                    <li key={j} className="flex items-center gap-2">
                      <Award size={14} className="text-(--color-accent)" /> {item}
                    </li>
                  ))}
                </ul>
              </TimelineItem>
            ))}
          </Timeline>
        </div>,
      )}
      {panel(
        "publications",
        text.presentationsPublications,
        <div className="mx-auto max-w-3xl">
          <Timeline>
            {publications.map((p, i) => (
              <TimelineItem key={i}>
                <Link
                  to={publicationPath(p.slug)}
                  className={`inline-flex items-center gap-1 rounded font-semibold underline decoration-(--color-accent) underline-offset-2 ${focusRing}`}
                >
                  {p.title} <ArrowUpRight size={14} className="shrink-0" />
                </Link>
                <p className="text-sm text-(--color-accent)">{p.date}</p>
                <p className="text-sm italic text-(--color-text-muted)">{p.place}</p>
                <p className="text-sm text-(--color-text-muted)">{p.role}</p>
                <p className="text-sm text-(--color-text-muted)">
                  <strong className="text-(--color-text)">{ui.resume.topic}: </strong>
                  {p.topic}
                </p>
              </TimelineItem>
            ))}
          </Timeline>
        </div>,
      )}
      {panel(
        "education",
        text.education,
        <div className="mx-auto max-w-3xl">
          <Timeline>
            {education.map((ed, i) => (
              <TimelineItem key={i}>
                <h4 className="font-semibold">{ed.title}</h4>
                <p className="text-sm text-(--color-accent)">{ed.date}</p>
                <p className="mb-2 text-sm italic text-(--color-text-muted)">{ed.school}</p>
                <p className="text-sm text-(--color-text-muted)">
                  <strong className="text-(--color-text)">{ui.resume.gpa}: </strong>
                  {ed.gpa}
                </p>
                <p className="text-sm text-(--color-text-muted)">
                  <strong className="text-(--color-text)">{ui.resume.coursework}: </strong>
                  {ed.coursework}
                </p>
                <p className="text-sm text-(--color-text-muted)">
                  <strong className="text-(--color-text)">{ui.resume.thesis}: </strong>
                  {"thesisUrl" in ed ? (
                    <a
                      href={ed.thesisUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`rounded underline decoration-(--color-accent) underline-offset-2 hover:text-(--color-accent) ${focusRing}`}
                    >
                      {ed.thesis}
                    </a>
                  ) : (
                    ed.thesis
                  )}
                </p>
              </TimelineItem>
            ))}
          </Timeline>
        </div>,
      )}
      {panel(
        "certifications",
        text.certifications,
        <div className="mx-auto max-w-3xl">
          <Timeline>
            {certifications.map((c, i) => (
              <TimelineItem key={i}>
                <h4 className="font-semibold">{c.title}</h4>
                <p className="text-sm text-(--color-accent)">{c.date}</p>
                <p className="text-sm italic text-(--color-text-muted)">{c.issuer}</p>
              </TimelineItem>
            ))}
          </Timeline>
        </div>,
      )}
    </section>
  );
}
