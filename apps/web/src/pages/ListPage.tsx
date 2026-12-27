import { useLocation } from "react-router-dom";
import { BackLink, EntryList } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { listAt, listEntries, type ListPage as ListPageData } from "../data/listPages";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { NotFound } from "./NotFound";

export function ListPage() {
  const found = listAt(useLocation().pathname);
  return found ? <List key={found.page.id} page={found.page} /> : <NotFound />;
}

function List({ page }: { page: ListPageData }) {
  const { services, publications, ui, lang } = useContent();
  const { title, intro } = page[lang];
  useDetailPage(page, title);

  return (
    <>
      <article className="mx-auto max-w-4xl px-6 py-24">
        <BackLink to={{ hash: page.hash }}>{ui.listPage.back}</BackLink>
        <h1 className="font-heading text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-(--color-text-muted)">{intro}</p>
        <EntryList entries={listEntries(page.id, lang, { services, publications })} />
      </article>
      <Footer />
    </>
  );
}
