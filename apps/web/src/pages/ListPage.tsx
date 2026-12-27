import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BackLink } from "../components/DetailParts";
import { Footer } from "../components/Footer";
import { listAt, listEntries, type ListPage as ListPageData } from "../data/listPages";
import { useContent } from "../data/useContent";
import { useDetailPage } from "../hooks/useDetailPage";
import { focusRing } from "../styles/focusRing";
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
        <ul className="mt-12 space-y-4">
          {listEntries(page.id, lang, { services, publications }).map((entry) => (
            <li key={entry.to} className="relative rounded-2xl border border-(--color-border) bg-(--color-surface)/80 p-6 hover:border-(--color-accent)">
              <h2 className="font-heading text-xl font-semibold">
                {/* The link covers the whole card */}
                <Link to={entry.to} className={`flex items-start justify-between gap-4 rounded after:absolute after:inset-0 after:rounded-2xl ${focusRing}`}>
                  {entry.title}
                  <ArrowRight size={18} aria-hidden="true" className="mt-1 shrink-0 text-(--color-accent)" />
                </Link>
              </h2>
              {entry.note && <p className="mt-2 text-sm text-(--color-accent)">{entry.note}</p>}
              <p className="mt-2 leading-relaxed text-(--color-text-muted)">{entry.text}</p>
            </li>
          ))}
        </ul>
      </article>
      <Footer />
    </>
  );
}
