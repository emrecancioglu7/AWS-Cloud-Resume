import { useEffect, useState } from "react";
import { Check, Copy, Download, Mail } from "lucide-react";
import { LinkedinIcon } from "../components/BrandIcons";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { useContent } from "../data/useContent";
import { mailto } from "../lib/mailto";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import { focusRing, focusRingOnAccent } from "../styles/focusRing";

const ContactScene = lazyScene(() => import("../scenes/ContactScene"));

export function Contact() {
  const { profile, ui } = useContent();
  const text = ui.contact;
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const id = setTimeout(() => setIsCopied(false), 2500);
    return () => clearTimeout(id);
  }, [isCopied]);

  const linkClass = `inline-flex min-h-11 items-center gap-2 rounded-full border border-(--color-border) px-5 text-sm font-medium transition-colors hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`;

  return (
    <section id="contact" className="mx-auto max-w-4xl scroll-mt-8 px-6 pt-20 pb-24 text-center">
      <SectionHeading title={text.title} description={text.description} />
      <Reveal>
        <div aria-hidden="true">
          <Stage className="mx-auto mb-6 aspect-[540/424] max-w-xl">{() => <ContactScene />}</Stage>
        </div>
        <a
          href={mailto(profile.email, text.subject, text.body)}
          className={`inline-flex min-h-12 items-center gap-2.5 rounded-full bg-(--color-accent) px-7 font-medium text-(--color-bg) hover:bg-(--color-accent-strong) ${focusRingOnAccent}`}
        >
          <Mail size={18} aria-hidden="true" />
          {text.send}
        </a>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 text-(--color-text-muted)">
          <span className="select-all">{profile.email}</span>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(profile.email).then(() => setIsCopied(true), () => {})}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded px-2 text-sm font-medium text-(--color-accent) hover:underline ${focusRing}`}
          >
            {isCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span aria-live="polite">{isCopied ? text.copied : text.copy}</span>
          </button>
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
            <LinkedinIcon size={16} />
            LinkedIn
          </a>
          <a href={profile.resumePdfUrl} download className={linkClass}>
            <Download size={16} aria-hidden="true" />
            {ui.resume.download}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
