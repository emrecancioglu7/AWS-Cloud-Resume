import { useLocation } from "react-router-dom";
import { BackLink, ContactButton, DetailSection, NumberedSteps, PageLinks } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { QuestionList } from "../components/QuestionList";
import { StarSteps } from "../components/StarSteps";
import { listPage } from "../data/listPages";
import { projectAt, projectPages, projectPath, type ProjectPage } from "../data/projectPages";
import { servicePages, servicePath } from "../data/servicePages";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { Stage } from "../scenes/Stage";
import { lazyScene } from "../scenes/lazyScene";
import { NotFound } from "./NotFound";

const PlatformScene = lazyScene(() => import("../scenes/platform"));

export function Project() {
  const found = projectAt(useLocation().pathname);
  return found ? <ProjectArticle key={found.page.id} page={found.page} /> : <NotFound />;
}

function ProjectArticle({ page }: { page: ProjectPage }) {
  const { services, ui, lang } = useContent();
  const t = ui.projectPage;
  const text = page[lang];
  const modules = ui.platform.groups.flatMap((group) => [...group.modules]);
  const nameOf = (id: string) => modules.find((module) => module.id === id)!.name;
  const title = nameOf(page.id);
  const { tryIt } = ui.platform;
  const service = servicePages.find(({ icon }) => icon === page.service)!;
  useDetailPage(page, text.seoTitle);

  return (
    <>
      <article className="mx-auto max-w-6xl space-y-16 px-6 py-24">
        <header>
          <BackLink to={listPage("projects")[lang].path}>{t.back}</BackLink>
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold text-(--color-accent)">{title}</p>
              <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{text.seoTitle}</h1>
              <p className="mt-5 text-lg leading-relaxed text-(--color-text-muted)">{text.intro}</p>
              <p className="mt-6 border-l-2 border-(--color-accent) pl-4 text-sm">
                <span className="block font-semibold text-(--color-accent)">{t.role}</span>
                {text.role}
              </p>
            </div>
            <div>
              {/* The scene lies on top of the box: in the flow, Safari lets the drawing stretch the box */}
              <div className={`relative rounded-2xl border border-(--color-border) bg-(--color-surface-2) lg:aspect-[8/6] ${page.id in tryIt ? "aspect-[6/6]" : "aspect-[8/6.5]"}`}>
                <div className="absolute inset-3 bottom-14 md:inset-5 md:bottom-14">
                  <Stage isPausable className="h-full [&>button]:-bottom-11 [&>button]:right-0">
                    {(playing) => <PlatformScene id={page.id} lang={lang} playing={playing} />}
                  </Stage>
                </div>
              </div>
              {page.id in tryIt && <p className="mt-2 text-center text-sm font-medium text-(--color-text-muted)">{tryIt[page.id as keyof typeof tryIt]}</p>}
            </div>
          </div>
        </header>

        <DetailSection title={t.project}>
          <div className="rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-6">
            <StarSteps steps={text.project} metric={text.metric} />
          </div>
          <p className="mt-3 text-xs text-(--color-text-muted)">{t.note}</p>
        </DetailSection>

        <div className="grid gap-12 md:grid-cols-2 md:gap-8">
          <DetailSection title={t.steps}>
            <NumberedSteps steps={text.steps} />
          </DetailSection>
          <DetailSection title={t.decisions}>
            <dl className="space-y-5">
              {text.decisions.map((decision) => (
                <div key={decision.title} className="border-l-2 border-(--color-border) pl-4">
                  <dt className="font-semibold">{decision.title}</dt>
                  <dd className="mt-1 text-(--color-text-muted)">{decision.text}</dd>
                </div>
              ))}
            </dl>
          </DetailSection>
        </div>

        <DetailSection title={ui.faq.title}>
          <QuestionList questions={text.questions} />
        </DetailSection>

        <DetailSection title={t.service}>
          <div className="space-y-8">
            <PageLinks links={[{ to: servicePath(service, lang), label: services.find(({ icon }) => icon === page.service)!.title }]} />
            <ContactButton subject={title}>{t.talk}</ContactButton>
          </div>
        </DetailSection>

        <DetailSection title={t.others}>
          <PageLinks links={projectPages.filter((other) => other !== page).map((other) => ({ to: projectPath(other, lang), label: nameOf(other.id) }))} />
        </DetailSection>
      </article>
      <Footer />
    </>
  );
}
