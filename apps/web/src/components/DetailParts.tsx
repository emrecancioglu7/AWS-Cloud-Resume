import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { useContent } from "../data/useContent";
import { langPath } from "../i18n/LanguageContext";
import { mailto } from "../lib/mailto";
import { focusRing, focusRingOnAccent } from "../styles/focusRing";

// Shared by the service and project pages

/** Back to a page, or to a section of the home page */
export function BackLink({ to, children }: { to: string | { hash: string }; children: ReactNode }) {
  const { lang } = useContent();
  return (
    <Link to={typeof to === "string" ? to : { pathname: langPath(lang), ...to }} className={`touch-target mb-8 inline-flex items-center gap-2 rounded text-sm text-(--color-text-muted) hover:text-(--color-accent) ${focusRing}`}>
      <ArrowLeft size={16} aria-hidden="true" /> {children}
    </Link>
  );
}

export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 font-heading text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function NumberedSteps({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => (
        <li key={step} className="flex gap-3">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-(--color-accent-soft) text-sm font-semibold text-(--color-accent)">
            {i + 1}
          </span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function PageLinks({ links }: { links: readonly { to: string; label: string }[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {links.map(({ to, label }) => (
        <li key={to}>
          <Link to={to} className={`flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface)/80 px-5 py-3 font-medium hover:border-(--color-accent) ${focusRing}`}>
            {label}
            <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-(--color-accent)" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Starts an e-mail about the page's subject */
export function ContactButton({ subject, children }: { subject: string; children: ReactNode }) {
  const { profile, ui } = useContent();
  return (
    <a
      href={mailto(profile.email, `${ui.contact.subject}: ${subject}`, ui.contact.body)}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-(--color-accent) px-5 py-2.5 text-sm font-semibold text-(--color-bg) hover:bg-(--color-accent-strong) ${focusRingOnAccent}`}
    >
      <Mail size={16} aria-hidden="true" />
      {children}
    </a>
  );
}
