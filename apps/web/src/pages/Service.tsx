import { Link, useLocation } from "react-router-dom";
import { Check } from "lucide-react";
import { BackLink, ContactButton, DetailSection, NumberedSteps, PageLinks } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { ProcessSteps } from "../components/ProcessSteps";
import { QuestionList } from "../components/QuestionList";
import { StarSteps } from "../components/StarSteps";
import { articlePath, articles } from "../data/articles";
import { projectPages, projectPath } from "../data/projectPages";
import { listPage } from "../data/listPages";
import { publicationPath, publicationsBySlug } from "../data/publications";
import { serviceAt, servicePages, servicePath, type ServicePage } from "../data/servicePages";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import { sceneText } from "../scenes/text";
import { focusRing } from "../styles/focusRing";
import { NotFound } from "./NotFound";

const ServiceScene = lazyScene(() => import("../scenes/ServiceScene"));

export function Service() {
  const found = serviceAt(useLocation().pathname);
  return found ? <ServiceArticle page={found.page} /> : <NotFound />;
}

function ServiceArticle({ page }: { page: ServicePage }) {
  const { services, ui, lang } = useContent();
  const t = ui.servicePage;
  const text = page[lang];
  const titleOf = (icon: string) => services.find((s) => s.icon === icon)!.title;
  const title = titleOf(page.icon);
  const paper = page.publication && publicationsBySlug.get(page.publication);
  const modules = ui.platform.groups.flatMap((group) => [...group.modules]);
  const projects = projectPages.filter(({ service }) => service === page.icon);
  const related = lang === "tr" ? articles.filter(({ service }) => service === page.icon) : [];
  useDetailPage(page, text.seoTitle);

  return (
    <>
      <article className="mx-auto max-w-6xl space-y-16 px-6 py-24">
        <header>
          <BackLink to={listPage("services")[lang].path}>{t.back}</BackLink>
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
              <p className="mt-5 mb-7 text-lg leading-relaxed text-(--color-text-muted)">{text.intro}</p>
              <ContactButton subject={title}>{ui.services.talk}</ContactButton>
            </div>
            <div className="h-60 overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface-2) md:h-72">
              <Stage label={sceneText[lang].services[page.icon]} className="mx-auto h-full max-w-md">
                {(playing) => <ServiceScene name={page.icon} lang={lang} playing={playing} />}
              </Stage>
            </div>
          </div>
        </header>

        <div className="grid gap-12 md:grid-cols-2 md:gap-8">
          <DetailSection title={t.signs}>
            <ul className="space-y-3">
              {text.signs.map((sign) => (
                <li key={sign} className="flex gap-3">
                  <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-(--color-accent)" />
                  {sign}
                </li>
              ))}
            </ul>
          </DetailSection>
          <DetailSection title={t.steps}>
            <NumberedSteps steps={text.steps} />
          </DetailSection>
        </div>

        <DetailSection title={t.project}>
          <div className="rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-6">
            <StarSteps steps={text.project} metric={text.metric} />
          </div>
          <p className="mt-3 text-xs text-(--color-text-muted)">{ui.services.note}</p>
          {paper && (
            <p className="mt-5 text-sm">
              <span className="font-semibold">{t.publication}</span>{" "}
              <Link to={publicationPath(paper.slug)} className={`rounded text-(--color-accent) underline underline-offset-2 ${focusRing}`}>
                {lang === "en" ? (paper.titleEn ?? paper.title) : paper.title}
              </Link>
            </p>
          )}
        </DetailSection>

        {related.length > 0 && (
          <DetailSection title={ui.article.related}>
            <PageLinks links={related.map((article) => ({ to: articlePath(article), label: article.title }))} />
          </DetailSection>
        )}

        {projects.length > 0 && (
          <DetailSection title={t.projects}>
            <PageLinks links={projects.map((project) => ({ to: projectPath(project, lang), label: modules.find(({ id }) => id === project.id)!.name }))} />
          </DetailSection>
        )}

        <DetailSection title={ui.services.processTitle}>
          <ProcessSteps heading="h3" />
        </DetailSection>

        <DetailSection title={ui.faq.title}>
          <QuestionList questions={text.questions} />
        </DetailSection>

        <DetailSection title={t.others}>
          <div className="space-y-8">
            <PageLinks links={servicePages.filter((other) => other !== page).map((other) => ({ to: servicePath(other, lang), label: titleOf(other.icon) }))} />
            <ContactButton subject={title}>{ui.services.talk}</ContactButton>
          </div>
        </DetailSection>
      </article>
      <Footer />
    </>
  );
}
