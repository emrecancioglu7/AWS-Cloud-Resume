import { BackLink, EntryList } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { articleList, articlePath, articles } from "../data/articles";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { articleDate } from "../lib/articleDate";
import { lazyScene } from "../scenes/lazyScene";
import { Stage } from "../scenes/Stage";

const ArticleScene = lazyScene(() => import("../scenes/article"));

export function ArticleList() {
  const { ui, lang } = useContent();
  const { title, intro } = articleList[lang];
  useDetailPage(articleList, title);
  return (
    <>
      <div className="mx-auto max-w-4xl px-6 py-24">
        <BackLink to={{ hash: "" }}>{ui.listPage.back}</BackLink>
        <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-(--color-text-muted)">{intro}</p>
        <EntryList
          entries={articles.map((article) => ({
            to: articlePath(article, lang),
            title: article[lang].title,
            text: article[lang].description,
            note: articleDate(article.published, lang),
            picture: (
              <Stage className="aspect-[6/5] h-full w-full">{(playing) => <ArticleScene name={article.cover} lang={lang} playing={playing} isSmall />}</Stage>
            ),
          }))}
        />
      </div>
      <Footer />
    </>
  );
}
