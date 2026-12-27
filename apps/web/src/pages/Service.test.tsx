import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { publicationsBySlug } from "../data/publications";
import { servicePages, servicePath } from "../data/servicePages";
import { uiText } from "../i18n/ui";
import { buildLlmsFullTxt, buildLlmsTxt, buildServiceHead, buildSitemap, serviceUrl } from "../seo/site";
import { renderWithProviders } from "../test/test-utils";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

describe("Service pages", () => {
  afterEach(() => window.localStorage.clear());

  it("has one page per service, with the same structure in both languages", () => {
    for (const { services } of [en, tr]) expect(servicePages.map((p) => p.icon)).toEqual(services.map((s) => s.icon));
    for (const { en: a, tr: b, publication } of servicePages) {
      for (const key of ["signs", "steps", "project", "questions"] as const) expect(b[key]).toHaveLength(a[key].length);
      expect(b.metric.replace("%", "")).toBe(a.metric.replace("%", ""));
      if (publication) expect(publicationsBySlug.has(publication)).toBe(true);
    }
  });

  it.each(servicePages.flatMap((page) => [["en", page, en], ["tr", page, tr]] as const))("shows the %s page", (lang, page, c) => {
    const { container } = renderWithProviders(<App />, { route: servicePath(page, lang) });
    expect(screen.getByRole("heading", { level: 1, name: c.services.find((s) => s.icon === page.icon)!.title })).toBeInTheDocument();
    for (const text of [page[lang].intro, ...page[lang].signs, ...page[lang].steps, ...page[lang].project]) expect(container.textContent).toContain(text);
    expect(within(screen.getByRole("article")).getByRole("link", { name: uiText[lang].servicePage.back })).toBeInTheDocument();
  });

  it("switches to the same service in the other language", async () => {
    const page = servicePages[2];
    renderWithProviders(<App />, { route: servicePath(page, "en") });
    await userEvent.click(screen.getByRole("link", { name: /Türkçe/ }));
    expect(screen.getByRole("heading", { level: 1, name: tr.services[2].title })).toBeInTheDocument();
  });

  it("says so when a service does not exist", () => {
    renderWithProviders(<App />, { route: "/tr/hizmetler/olmayan" });
    expect(screen.getByRole("heading", { level: 1, name: uiText.tr.notFound.title })).toBeInTheDocument();
  });

  it("points search engines to both languages", () => {
    for (const page of servicePages) {
      expect(buildLlmsTxt()).toContain(serviceUrl(page, "en"));
      expect(buildLlmsFullTxt()).toContain(page.en.intro);
      for (const lang of ["en", "tr"] as const) {
        const head = buildServiceHead(servicePath(page, lang));
        expect(head).toContain(`<link rel="canonical" href="${serviceUrl(page, lang)}" />`);
        expect(head).toContain(`hreflang="${lang === "en" ? "tr" : "en"}" href="${serviceUrl(page, lang === "en" ? "tr" : "en")}"`);
        expect(buildSitemap()).toContain(`<loc>${serviceUrl(page, lang)}</loc>`);
      }
    }
  });
});
