import { useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Code, Cpu, Mail, ScanEye, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { useContent } from "../data/useContent";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { servicePages, servicePath } from "../data/servicePages";
import { SHOW_MODULE } from "../components/MachineCard";
import { ProcessSteps } from "../components/ProcessSteps";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { mailto } from "../lib/mailto";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import type { ModuleId } from "../scenes/platform/text";
import { sceneText, type ServiceSceneName } from "../scenes/text";
import { focusRing, focusRingOnAccent } from "../styles/focusRing";

const ServiceScene = lazyScene(() => import("../scenes/ServiceScene"));

const SERVICE_ICONS: Record<ServiceSceneName, LucideIcon> = { cpu: Cpu, "cloud-check": Sparkles, server: ScanEye, book: Zap, code: Code };
// Where the work behind each service is shown: a section, or a module of the platform
const PROOFS: Record<ServiceSceneName, { href: string; module?: ModuleId }> = {
  cpu: { href: "#approach" },
  "cloud-check": { href: "#platform", module: "agents" },
  server: { href: "#platform", module: "vision" },
  book: { href: "#platform", module: "energy" },
  code: { href: "#platform" },
};

// Each service starts from a need of the plant. Wide screens show the needs beside the chosen service,
// phones open it below its need; all five are always in the page for search engines.
export function Services() {
  const { profile, services, ui, lang } = useContent();
  const text = ui.services;
  const [active, setActive] = useState(0);

  function handlePick(e: MouseEvent<HTMLButtonElement>, index: number) {
    const button = e.currentTarget;
    flushSync(() => setActive(index));
    // On phones the service that closes above can carry this one out of sight
    if (button.getBoundingClientRect().top < 0) button.scrollIntoView();
  }

  return (
    <section id="services" className="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading title={text.title} description={text.description} />

      <Reveal>
        <h3 className="mb-4 font-heading text-xl font-semibold">{text.needsTitle}</h3>
        <ul data-spot className="grid gap-2 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-rows-5 md:gap-x-5">
          {services.map((service, i) => {
            const Icon = SERVICE_ICONS[service.icon];
            const proof = PROOFS[service.icon];
            const isActive = i === active;
            return (
              <li key={service.icon} className="md:contents">
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={`service-${service.icon}`}
                  onClick={(e) => handlePick(e, i)}
                  style={{ gridRow: i + 1 }}
                  className={`flex w-full scroll-mt-16 cursor-pointer items-center gap-4 rounded-2xl border p-4 text-left transition-colors md:col-start-1 ${focusRing} ${isActive ? "border-(--color-accent) bg-(--color-accent-soft)" : "border-(--color-border) bg-(--color-surface)/80 hover:border-(--color-accent)"}`}
                >
                  <Icon size={22} aria-hidden="true" className="shrink-0 text-(--color-accent)" />
                  <span className="grow leading-snug font-medium">{service.need}</span>
                  <ChevronDown size={18} aria-hidden="true" className={`shrink-0 text-(--color-accent) transition-transform md:-rotate-90 ${isActive ? "max-md:rotate-180" : ""}`} />
                </button>
                {/* On wide screens all five share one place, which is as tall as the longest */}
                <article
                  id={`service-${service.icon}`}
                  className={`rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-5 max-md:mt-2 md:col-start-2 md:row-span-5 md:row-start-1 md:p-6 ${isActive ? "panel-in" : "max-md:hidden md:invisible"}`}
                >
                  <div className="mb-5 h-54 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface-2) md:h-64">
                    {isActive && (
                      <Stage label={sceneText[lang].services[service.icon]} className="mx-auto h-full max-w-md">
                        {(playing) => <ServiceScene name={service.icon} lang={lang} playing={playing} />}
                      </Stage>
                    )}
                  </div>
                  <h4 className="font-heading text-xl font-semibold">{service.title}</h4>
                  <p className="mt-2 text-(--color-text-muted)">{service.description}</p>
                  <ul aria-label={text.scope} className="mt-4 space-y-1.5 text-sm">
                    {service.scope.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-(--color-accent)" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 flex items-center gap-4 border-l-2 border-(--color-accent) pl-4">
                    <span className="font-heading text-3xl">{isActive ? <CountUpMetric value={service.result.value} /> : service.result.value}</span>
                    <span className="text-sm leading-snug">{service.result.label}</span>
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <a
                      href={mailto(profile.email, `${ui.contact.subject}: ${service.title}`, ui.contact.body)}
                      className={`inline-flex items-center gap-2 rounded-full bg-(--color-accent) px-4 py-2 text-sm font-medium text-(--color-bg) max-md:min-h-11 hover:bg-(--color-accent-strong) ${focusRingOnAccent}`}
                    >
                      <Mail size={16} aria-hidden="true" />
                      {text.talk}
                    </a>
                    <Link to={servicePath(servicePages.find((page) => page.icon === service.icon)!, lang)} className={`touch-target inline-flex items-center gap-1.5 rounded text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}>
                      {text.details} <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <a
                      href={proof.href}
                      onClick={() => proof.module && window.dispatchEvent(new CustomEvent<ModuleId>(SHOW_MODULE, { detail: proof.module }))}
                      className={`touch-target inline-flex items-center gap-1.5 rounded text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}
                    >
                      {text.proof} <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-(--color-text-muted)">{text.note}</p>
      </Reveal>

      <Reveal className="mt-14">
        <h3 className="mb-6 font-heading text-xl font-semibold">{text.processTitle}</h3>
        <ProcessSteps heading="h4" />
      </Reveal>
    </section>
  );
}
