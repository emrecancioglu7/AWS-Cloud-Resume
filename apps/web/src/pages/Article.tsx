import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { BackLink, ContactButton, DetailSection, EntryList, NumberedSteps, PageLinks } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { QuestionList } from "../components/QuestionList";
import { articleAt, articleList, articlePath, articles, type Article as ArticleData, type ArticleBlock } from "../data/articles";
import { publicationPath, publicationsBySlug } from "../data/publications";
import { servicePages, servicePath } from "../data/servicePages";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { focusRing } from "../styles/focusRing";
import { NotFound } from "./NotFound";

const formatDate = (date: string) => new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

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

function Block({ block, label }: { block: ArticleBlock; label: string }) {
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
  if ("steps" in block) return <NumberedSteps steps={block.steps} render={rich} />;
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
  const article = articleAt(useLocation().pathname);
  return article ? <ArticleText key={article.slug} article={article} /> : <NotFound />;
}

function ArticleText({ article }: { article: ArticleData }) {
  const { profile, services, ui, lang } = useContent();
  const t = ui.article;
  const service = servicePages.find(({ icon }) => icon === article.service)!;
  const serviceTitle = services.find(({ icon }) => icon === article.service)!.title;
  const paper = article.publication && publicationsBySlug.get(article.publication);
  useDetailPage(article, article.seoTitle);

  return (
    <>
      <article className="mx-auto max-w-3xl space-y-12 px-6 py-24">
        <header>
          <BackLink to={articleList.path}>{t.back}</BackLink>
          <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{article.title}</h1>
          <p className="mt-4 text-sm text-(--color-text-muted)">
            <Link to={{ pathname: "/tr", hash: "#about" }} className={`rounded font-semibold text-(--color-text) hover:text-(--color-accent) ${focusRing}`}>
              {profile.name}
            </Link>
            {" · "}
            <time dateTime={article.published}>{formatDate(article.published)}</time>
            {article.updated !== article.published && (
              <>
                {` · ${t.updated}: `}
                <time dateTime={article.updated}>{formatDate(article.updated)}</time>
              </>
            )}
          </p>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-(--color-text-muted)">
            {article.intro.map((text) => (
              <p key={text}>{rich(text)}</p>
            ))}
          </div>
        </header>

        {article.sections.map(({ title, blocks }) => (
          <DetailSection key={title} title={title}>
            <div className="space-y-4 leading-relaxed text-(--color-text-muted)">
              {blocks.map((block, i) => (
                <Block key={i} block={block} label={title} />
              ))}
            </div>
          </DetailSection>
        ))}

        <DetailSection title={ui.faq.title}>
          <QuestionList questions={article.questions} />
        </DetailSection>

        <DetailSection title={ui.publication.related}>
          <div className="space-y-8">
            <PageLinks
              links={[
                { to: servicePath(service, lang), label: serviceTitle },
                ...(paper ? [{ to: publicationPath(paper.slug), label: paper.title }] : []),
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

export function ArticleList() {
  const { ui } = useContent();
  useDetailPage(articleList, articleList.title);
  return (
    <>
      <div className="mx-auto max-w-4xl px-6 py-24">
        <BackLink to={{ hash: "" }}>{ui.listPage.back}</BackLink>
        <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{articleList.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-(--color-text-muted)">{articleList.intro}</p>
        <EntryList entries={articles.map((article) => ({ to: articlePath(article), title: article.title, text: article.description, note: formatDate(article.published) }))} />
      </div>
      <Footer />
    </>
  );
}
