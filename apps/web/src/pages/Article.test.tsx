import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import App from "../App";
import { articleList, articlePath, articles } from "../data/articles";
import { articleTexts } from "../data/articleTexts";
import { publicationPath, publicationsBySlug } from "../data/publications";
import { servicePages, servicePath } from "../data/servicePages";
import { articleImage, buildArticleHead, buildArticleJsonLd, buildLlmsTxt, buildSitemap, articleUrl } from "../seo/site";
import { loadArticle } from "./articleRoute";
import { renderWithProviders } from "../test/test-utils";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

const pages = articles.flatMap((article) => (["en", "tr"] as const).map((lang) => ({ article, lang, path: articlePath(article, lang) })));

describe("Articles", () => {
  beforeAll(loadArticle);

  it.each(pages)("shows $path as a whole, without leftover marks", ({ article, lang, path }) => {
    const { container } = renderWithProviders(<App />, { route: path });
    const text = articleTexts[lang][article.id];
    expect(document.documentElement.lang).toBe(lang);
    expect(screen.getByRole("heading", { level: 1, name: article[lang].title })).toBeInTheDocument();
    for (const { title } of text.sections) expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\*\*|`|\]\(|\[\[|ONAY/);
    for (const [, link] of JSON.stringify(text).matchAll(/\]\((\/[^)]+)\)/g)) {
      expect(buildSitemap()).toContain(`emrecancioglu.com${link}</loc>`);
      // Publications exist at one address only
      if (!link.startsWith("/publications/")) expect(link.startsWith("/tr/")).toBe(lang === "tr");
    }
    // The language switch leads to the same article
    const other = lang === "en" ? "tr" : "en";
    expect(container.querySelector(`a[href="${articlePath(article, other)}"]`)).not.toBeNull();
  });

  it("have the same structure in both languages", () => {
    const shape = (lang: "en" | "tr", id: (typeof articles)[number]["id"]) =>
      articleTexts[lang][id].sections.map(({ blocks }) =>
        blocks.map((block) => (typeof block === "string" ? "text" : "scene" in block ? block.scene : Object.entries(block).map(([kind, value]) => (Array.isArray(value) ? `${kind} ${value.length}` : kind)).join())),
      );
    for (const { id } of articles) {
      expect(shape("en", id)).toEqual(shape("tr", id));
      expect(articleTexts.en[id].questions).toHaveLength(articleTexts.tr[id].questions.length);
    }
  });

  it("are listed, and linked from their service and publication", () => {
    for (const { article, lang, path } of pages) {
      const service = servicePages.find(({ icon }) => icon === article.service)!;
      const routes = [articleList[lang].path, servicePath(service, lang)];
      if (article.publication) {
        expect(publicationsBySlug.has(article.publication)).toBe(true);
        if (lang === "en") routes.push(publicationPath(article.publication));
      }
      for (const route of routes) {
        const { container, unmount } = renderWithProviders(<App />, { route });
        expect(container.querySelector(`a[href="${path}"]`)).toHaveTextContent(article[lang].title);
        unmount();
      }
    }
  });

  it("have a share image of their own (npm run article-images)", () => {
    for (const { article, lang, path } of pages) {
      const png = readFileSync(`public/og/${article[lang].slug}.png`);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(buildArticleHead(path)).toContain(`<meta property="og:image" content="${articleImage(article, lang)}" />`);
    }
  });

  it("have a head of their own that names the other language", () => {
    for (const { article, lang, path } of pages) {
      const head = buildArticleHead(path);
      expect(article[lang].description.length).toBeLessThanOrEqual(160);
      expect(head).toContain(`<link rel="canonical" href="${articleUrl(article, lang)}" />`);
      for (const l of ["en", "tr"] as const) expect(head).toContain(`hreflang="${l}" href="${articleUrl(article, l)}"`);
      expect(buildArticleJsonLd(path)["@graph"][0]).toMatchObject({ "@type": "Article", inLanguage: lang, datePublished: article.published });
      expect(buildSitemap()).toContain(`<loc>${articleUrl(article, lang)}</loc>`);
    }
    for (const article of articles) expect(buildLlmsTxt()).toContain(articleUrl(article, "en"));
  });
});
