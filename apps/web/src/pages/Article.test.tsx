import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import App from "../App";
import { articleList, articlePath, articles } from "../data/articles";
import { publicationPath, publicationsBySlug } from "../data/publications";
import { servicePages, servicePath } from "../data/servicePages";
import { buildArticleHead, buildArticleJsonLd, buildLlmsTxt, buildSitemap, articleUrl } from "../seo/site";
import { renderWithProviders } from "../test/test-utils";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

describe("Articles", () => {
  it.each(articles)("shows $slug as a whole, without leftover marks", (article) => {
    const { container } = renderWithProviders(<App />, { route: articlePath(article) });
    expect(document.documentElement.lang).toBe("tr");
    expect(screen.getByRole("heading", { level: 1, name: article.title })).toBeInTheDocument();
    for (const { title } of article.sections) expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\*\*|`|\]\(|ONAY/);
    for (const [, path] of JSON.stringify(article).matchAll(/\]\((\/[^)]+)\)/g)) expect(buildSitemap()).toContain(`emrecancioglu.com${path}</loc>`);
  });

  it("are listed, and linked from their service and publication", () => {
    for (const article of articles) {
      const service = servicePages.find(({ icon }) => icon === article.service)!;
      const routes = [articleList.path, servicePath(service, "tr")];
      if (article.publication) {
        expect(publicationsBySlug.has(article.publication)).toBe(true);
        routes.push(publicationPath(article.publication));
      }
      for (const route of routes) {
        const { unmount } = renderWithProviders(<App />, { route });
        expect(screen.getByRole("link", { name: new RegExp(`^${article.title.replace("?", "\\?")}`) })).toHaveAttribute("href", articlePath(article));
        unmount();
      }
    }
  });

  it("have a head of their own, in one language", () => {
    for (const article of articles) {
      const head = buildArticleHead(articlePath(article));
      expect(article.description.length).toBeLessThanOrEqual(160);
      expect(head).toContain(`<link rel="canonical" href="${articleUrl(article)}" />`);
      expect(head).not.toContain("hreflang");
      expect(buildArticleJsonLd(articlePath(article))["@graph"][0]).toMatchObject({ "@type": "Article", datePublished: article.published });
      for (const text of [buildSitemap(), buildLlmsTxt()]) expect(text).toContain(articleUrl(article));
    }
  });
});
