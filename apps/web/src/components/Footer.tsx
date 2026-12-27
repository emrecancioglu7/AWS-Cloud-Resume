import { useEffect, useState } from "react";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { Link } from "react-router-dom";
import { articleList } from "../data/articles";
import { listPages } from "../data/listPages";
import { useContent } from "../data/useContent";
import { fetchVisitorCount } from "../lib/visitorCounter";
import { LAST_UPDATED } from "../data/site";
import { focusRing } from "../styles/focusRing";

export function Footer() {
  const { profile, ui, lang } = useContent();
  const lastUpdated = new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(LAST_UPDATED),
  );
  const [views, setViews] = useState<string>("");

  useEffect(() => {
    fetchVisitorCount()
      .then((count) => setViews(`${ui.footer.viewsPrefix}: ${count}`))
      .catch(() => setViews(ui.footer.viewsError));
  }, [ui.footer.viewsPrefix, ui.footer.viewsError]);

  return (
    <footer className="border-t border-(--color-border) bg-(--color-surface) pt-12 pb-24 text-center sm:pb-12">
      <h3 className="font-heading text-lg font-semibold">{profile.name}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm italic text-(--color-text-muted)">"{profile.quote}"</p>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 px-6 text-sm">
        {[...listPages.map((page) => page[lang]), ...(lang === "tr" ? [articleList] : [])].map(({ path, title }) => (
          <li key={path}>
            <Link to={path} className={`touch-target inline-flex items-center rounded text-(--color-text-muted) hover:text-(--color-accent) max-md:min-h-11 ${focusRing}`}>
              {title}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex justify-center gap-4">
        <a
          href={profile.social.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-(--color-border) text-(--color-text-muted) transition-colors hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`}
        >
          <LinkedinIcon size={16} />
        </a>
        <a
          href={profile.social.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-(--color-border) text-(--color-text-muted) transition-colors hover:border-(--color-accent) hover:text-(--color-accent) ${focusRing}`}
        >
          <GithubIcon size={16} />
        </a>
      </div>

      <p className="mt-6 text-xs text-(--color-text-muted)">
        {ui.footer.lastUpdated}: <time dateTime={LAST_UPDATED}>{lastUpdated}</time>
      </p>
      <p className="mt-1 text-xs text-(--color-text-muted)">{views}</p>
      <p className="mt-1 text-xs text-(--color-text-muted)">{ui.footer.copyright}</p>
      <p className="mt-1 text-xs text-(--color-text-muted)">
        {ui.footer.designedBy}{" "}
        <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="touch-target inline-block text-(--color-accent) underline underline-offset-2">
          {profile.name}
        </a>{" "}
        | {ui.footer.hostedOn}
      </p>
    </footer>
  );
}
