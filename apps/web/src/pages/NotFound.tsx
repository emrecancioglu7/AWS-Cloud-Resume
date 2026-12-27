import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useContent } from "../data/useContent";
import { langPath } from "../i18n/LanguageContext";
import { focusRingOnAccent } from "../styles/focusRing";

/** Prerendered as dist/404.html, which CloudFront serves with the status 404 for every unknown address */
export function NotFound() {
  const { ui, lang } = useContent();
  const text = ui.notFound;
  useEffect(() => {
    document.title = `${text.title} | Emre Çancıoğlu`;
  }, [text]);

  return (
    <section className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="font-heading text-7xl font-bold text-(--color-accent)">404</p>
      <h1 className="mt-4 font-heading text-3xl font-semibold">{text.title}</h1>
      <p className="mt-3 text-(--color-text-muted)">{text.text}</p>
      {/* A full page load, so that the home page brings its own title and metadata */}
      <a href={langPath(lang)} className={`mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-(--color-accent) px-6 font-medium text-(--color-bg) hover:bg-(--color-accent-strong) ${focusRingOnAccent}`}>
        <ArrowLeft size={18} aria-hidden="true" />
        {text.home}
      </a>
    </section>
  );
}
