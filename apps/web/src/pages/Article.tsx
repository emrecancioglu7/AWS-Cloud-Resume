import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { CountUpMetric } from "../components/AnimatedMetrics";
import { BackLink, ContactButton, DetailSection, NumberedSteps, PageLinks } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { QuestionList } from "../components/QuestionList";
import { articleAt, articleList, type Article as ArticleData, type ArticleSceneName } from "../data/articles";
import { articleTexts, type ArticleBlock } from "../data/articleTexts";
import { publicationPath, publicationsBySlug } from "../data/publications";
import { servicePages, servicePath } from "../data/servicePages";
import { useContent } from "../data/useContent";
import { langPath } from "../i18n/LanguageContext";
import { useDetailPage } from "../hooks/useDetailPage";
import { lazyScene } from "../scenes/lazyScene";
import { Stage } from "../scenes/Stage";
import { articleDate } from "../lib/articleDate";
import { focusRing } from "../styles/focusRing";
import { NotFound } from "./NotFound";

const ArticleScene = lazyScene(() => import("../scenes/article"));

const FRAME = "overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface-2)";

// Nothing moves by itself in these, so there is nothing to pause
const STILL: readonly ArticleSceneName[] = ["calculator", "threshold"];

// Room for each scene before it is loaded, so that the text below does not move. The wide ones reach beyond the text.
const SCENE_ROOM: Partial<Record<ArticleSceneName, string>> = {
  temperature: "min-h-[46rem] sm:min-h-[34rem] xl:-mx-28",
  connections: "min-h-[25rem] sm:min-h-[30rem]",
  methods: "min-h-[48rem] sm:min-h-[34rem]",
  value: "min-h-[35.5rem] md:min-h-[20rem]",
  network: "min-h-[33rem] sm:min-h-[30.5rem]",
  lines: "min-h-[39rem] md:min-h-[21.75rem]",
  calculator: "min-h-[45.75rem] md:min-h-[24.25rem]",
  spread: "min-h-[30rem] sm:min-h-[30.75rem]",
  links: "min-h-[45rem] sm:min-h-[34.75rem]",
  strategies: "min-h-[33.5rem] sm:min-h-[32.25rem]",
  threshold: "min-h-[33rem] sm:min-h-[31.75rem]",
  payload: "min-h-[52.25rem] sm:min-h-[36.25rem]",
  readers: "min-h-[23.25rem] sm:min-h-[30.75rem]",
  questions: "min-h-[45.25rem] sm:min-h-[27.4375rem]",
  orderflow: "min-h-[40rem] sm:min-h-[39.1875rem]",
};

/** **bold**, `code` and [links](/address) in a text of an article */
function rich(text: string): ReactNode[] {
  return text.split(/(\*\*.+?\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-(--color-text)">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`")) {
      return (
        <code key={i} className="rounded bg-(--color-surface-2) px-1.5 py-0.5 text-[0.9em] text-(--color-text)">
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    return (
      <Link key={i} to={link[2]} className={`rounded text-(--color-accent) underline underline-offset-2 ${focusRing}`}>
        {link[1]}
      </Link>
    );
  });
}

/** Numbered steps on a line that fills up while the visitor reads on */
function StepLine({ steps }: { steps: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 45%"] });
  return (
    <div ref={ref} className="relative isolate">
      <span aria-hidden="true" className="absolute top-3 bottom-6 left-[13px] -z-10 w-0.5 bg-(--color-border)">
        <motion.span className="block size-full origin-top bg-(--color-accent)" style={{ scaleY: prefersReducedMotion ? 1 : scrollYProgress }} />
      </span>
      <NumberedSteps steps={steps} render={rich} />
    </div>
  );
}

function Block({ block, label }: { block: ArticleBlock; label: string }) {
  const { lang } = useContent();
  if (typeof block === "string") return <p>{rich(block)}</p>;
  if ("code" in block) {
    return (
      <pre className="rounded-xl border border-(--color-border) bg-(--color-surface-2) p-4 text-sm break-words whitespace-pre-wrap text-(--color-text)">
        <code>{block.code}</code>
      </pre>
    );
  }
  if ("list" in block) {
    return (
      <ul className="list-disc space-y-2 pl-5 marker:text-(--color-accent)">
        {block.list.map((item) => (
          <li key={item}>{rich(item)}</li>
        ))}
      </ul>
    );
  }
  if ("steps" in block) return <StepLine steps={block.steps} />;
  if ("scene" in block) {
    return (
      <figure className="py-4">
        {/* On phones the pause button goes left: the back-to-top button would cover it */}
        <Stage isPausable={!STILL.includes(block.scene)} className={`${FRAME} p-4 pb-14 max-sm:[&>button]:right-auto max-sm:[&>button]:left-3 sm:p-6 sm:pb-14 ${SCENE_ROOM[block.scene]}`}>
          {(playing) => <ArticleScene name={block.scene} lang={lang} playing={playing} />}
        </Stage>
        <figcaption className="mt-3 text-center text-sm">{block.caption}</figcaption>
      </figure>
    );
  }
  if ("figures" in block) {
    return (
      <ul className="grid grid-cols-2 gap-3 py-2 md:grid-cols-4">
        {block.figures.map(({ metric, label }) => (
          <li key={label} className="rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-4 text-center text-sm">
            <span className="mb-1 block font-heading text-3xl">
              <CountUpMetric value={metric} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    );
  }
  return (
    // On phones every row becomes a block with the column names inside, so that no column is out of sight.
    // The roles keep it a table for screen readers although its parts are no longer laid out as one.
    <div className="overflow-hidden rounded-xl border border-(--color-border)">
      <table role="table" aria-label={label} className="w-full text-left text-sm max-md:block">
        <thead role="rowgroup" className="bg-(--color-surface-2) text-(--color-text) max-md:sr-only">
          <tr role="row">
            {block.head.map((cell) => (
              <th key={cell} role="columnheader" scope="col" className="px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-md:block">
          {block.rows.map(([name, ...cells]) => (
            <tr key={name} role="row" className="border-t border-(--color-border) align-top max-md:block max-md:pb-3 max-md:first:border-t-0">
              <th role="rowheader" scope="row" className="px-4 py-3 font-semibold text-(--color-text) max-md:mb-3 max-md:block max-md:bg-(--color-surface-2)">
                {name}
              </th>
              {cells.map((cell, i) => (
                <td key={cell} role="cell" className="px-4 py-3 max-md:block max-md:py-1.5">
                  <span aria-hidden="true" className={`block text-xs font-semibold md:hidden ${i === cells.length - 1 ? "text-(--color-accent)" : "text-(--color-text)"}`}>
                    {block.head[i + 1]}
                  </span>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Article() {
  const found = articleAt(useLocation().pathname);
  return found ? <ArticleText key={found.article.id} article={found.article} /> : <NotFound />;
}

function ArticleText({ article }: { article: ArticleData }) {
  const { profile, services, ui, lang } = useContent();
  const t = ui.article;
  const { title: heading, seoTitle, coverLabel } = article[lang];
  const text = articleTexts[lang][article.id];
  const service = servicePages.find(({ icon }) => icon === article.service)!;
  const serviceTitle = services.find(({ icon }) => icon === article.service)!.title;
  const paper = article.publication && publicationsBySlug.get(article.publication);
  useDetailPage(article, seoTitle);

  return (
    <>
      <article className="mx-auto max-w-3xl space-y-12 px-6 py-24">
        <header>
          <BackLink to={articleList[lang].path}>{t.back}</BackLink>
          <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{heading}</h1>
          <p className="mt-4 text-sm text-(--color-text-muted)">
            <Link to={{ pathname: langPath(lang), hash: "#about" }} className={`rounded font-semibold text-(--color-text) hover:text-(--color-accent) ${focusRing}`}>
              {profile.name}
            </Link>
            {" · "}
            <time dateTime={article.published}>{articleDate(article.published, lang)}</time>
            {article.updated !== article.published && (
              <>
                {` · ${t.updated}: `}
                <time dateTime={article.updated}>{articleDate(article.updated, lang)}</time>
              </>
            )}
          </p>
          <Stage label={coverLabel} className={`mt-8 aspect-[6/5] sm:aspect-[24/11] ${FRAME}`}>
            {(playing) => <ArticleScene name={article.cover} lang={lang} playing={playing} />}
          </Stage>
          <div className="mt-8 space-y-4 text-lg leading-relaxed text-(--color-text-muted)">
            {text.intro.map((paragraph) => (
              <p key={paragraph}>{rich(paragraph)}</p>
            ))}
          </div>
        </header>

        {text.sections.map(({ title, blocks }) => (
          <DetailSection key={title} title={title}>
            <div className="space-y-4 leading-relaxed text-(--color-text-muted)">
              {blocks.map((block, i) => (
                <Block key={i} block={block} label={title} />
              ))}
            </div>
          </DetailSection>
        ))}

        <DetailSection title={ui.faq.title}>
          <QuestionList questions={text.questions} />
        </DetailSection>

        <DetailSection title={ui.publication.related}>
          <div className="space-y-8">
            <PageLinks
              links={[
                { to: servicePath(service, lang), label: serviceTitle },
                ...(paper ? [{ to: publicationPath(paper.slug), label: lang === "en" ? (paper.titleEn ?? paper.title) : paper.title }] : []),
              ]}
            />
            <ContactButton subject={serviceTitle}>{ui.services.talk}</ContactButton>
          </div>
        </DetailSection>
      </article>
      <Footer />
    </>
  );
}
