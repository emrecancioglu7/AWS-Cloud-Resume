import { Fragment, useState } from "react";
import { FileText, Mail, MapPin } from "lucide-react";
import { HOURS_SAVED } from "../data/timeSaved";
import { useContent } from "../data/useContent";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { LinkedinIcon } from "../components/BrandIcons";
import { PillarCards } from "../components/PillarCards";
import { Portrait } from "../components/Portrait";
import { Reveal } from "../components/Reveal";
import { RevealGroup, RevealItem } from "../components/RevealGroup";
import { SectionHeading } from "../components/SectionHeading";
import type { PillarId } from "../scenes/PillarScene";
import { focusRing } from "../styles/focusRing";

// Which words around the photo belong to a card (places in ui.about.orbit)
const orbitOf: Record<PillarId, readonly number[]> = { field: [0, 1], software: [2, 3, 4], people: [4] };
// Where each figure is explained, in the order of `figures`
const figureTargets = ["#experience", "#platform", "#platform", "#platform", "#publications", "#awards"];

const linkClass = `inline-flex h-11 items-center gap-2 rounded-full border border-(--color-border) px-4 text-sm hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`;

const headingClass = "mb-4 font-heading text-xl font-semibold";

export function About() {
  const { profile, highlights, safetyRecord, ui, lang } = useContent();
  const text = ui.about;
  const [pointed, setPointed] = useState<PillarId | null>(null);
  // The intro and the "people" card already give the plants and the team size, so two other figures take their places.
  const hours = { metric: HOURS_SAVED.toLocaleString(lang === "tr" ? "tr-TR" : "en-US"), label: text.hoursLabel };
  const figures = [highlights[0], hours, safetyRecord, ...highlights.slice(3)];

  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={text.title} description={text.description} gathers />

      <div data-spot className="grid items-center gap-8 md:grid-cols-[328px_1fr] md:gap-12">
        <Reveal className="flex justify-center">
          <Portrait name={profile.name} fields={text.orbit} lit={pointed ? orbitOf[pointed] : undefined} />
        </Reveal>
        <Reveal delay={0.1}>
          <h3 className="mb-4 text-(--color-accent)">{profile.title}</h3>
          <p className="mb-7 font-heading text-2xl leading-snug font-medium text-balance sm:text-3xl">{text.intro}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={`mailto:${profile.email}`} className={linkClass}>
              <Mail size={16} aria-hidden="true" /> {profile.email}
            </a>
            <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <LinkedinIcon size={16} /> LinkedIn
            </a>
            <a href={profile.resumePdfUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <FileText size={16} aria-hidden="true" /> {ui.hero.resumeButton}
            </a>
            <span className="inline-flex h-11 items-center gap-2 px-1 text-sm text-(--color-text-muted)">
              <MapPin size={16} aria-hidden="true" /> {profile.city}
            </span>
          </div>
        </Reveal>
      </div>

      <h3 className={`mt-14 ${headingClass}`}>{text.pillarsTitle}</h3>
      <p className="mb-6 max-w-3xl text-(--color-text-muted)">{text.pillarsText}</p>
      <PillarCards onPoint={setPointed} />

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <h3 className={headingClass}>{text.story.title}</h3>
          <div className="space-y-4 text-(--color-text-muted)">
            {text.story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-6 border-l-2 border-(--color-accent) pl-4 font-heading text-lg leading-snug">{text.story.proud}</p>
        </Reveal>

        <Reveal delay={0.1} className="space-y-10">
          <div>
            <h3 className={headingClass}>{text.difference.title}</h3>
            <p className="mb-5 text-(--color-text-muted)">{text.difference.text}</p>
            <ol className="about-chain flex items-center">
              {text.difference.chain.map((step, i) => (
                <Fragment key={step}>
                  {i > 0 && <li aria-hidden="true" className="about-link relative h-0.5 min-w-2 grow bg-(--color-scene-line)" />}
                  <li className="rounded-full border border-(--color-accent)/40 bg-(--color-surface) px-2 py-1.5 text-xs whitespace-nowrap sm:px-3 sm:text-sm">{step}</li>
                </Fragment>
              ))}
            </ol>
          </div>
          <div>
            <h3 className={headingClass}>{text.now.title}</h3>
            <ul className="space-y-3 text-sm text-(--color-text-muted)">
              {text.now.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="scene-blink mt-1.5 size-2 shrink-0 rounded-full bg-(--color-accent) [animation-duration:3s]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <h3 className={`mt-16 ${headingClass}`}>{text.principles.title}</h3>
      <RevealGroup className="grid gap-8 md:grid-cols-3">
        {text.principles.items.map(({ title, text: body }) => (
          <RevealItem key={title} className="border-t-2 border-(--color-accent)/40 pt-4">
            <h4 className="mb-1.5 font-heading font-semibold">{title}</h4>
            <p className="text-sm text-(--color-text-muted)">{body}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal delay={0.1}>
        <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {figures.map((h, i) => (
            <li key={h.label}>
              <a
                href={figureTargets[i]}
                className={`block h-full rounded-2xl border border-(--color-border) px-3 py-5 text-center transition hover:-translate-y-1 hover:border-(--color-accent) ${focusRing}`}
              >
                <span className="block font-heading text-3xl">
                  <CountUpMetric value={h.metric} />
                </span>
                <span className="mt-1 block text-sm text-(--color-text-muted)">{h.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 text-xs text-(--color-text-muted)">
          <p>{text.hoursNote}</p>
          <p>{text.costNote}</p>
          <p>{text.safetyNote}</p>
        </div>
      </Reveal>
    </section>
  );
}
