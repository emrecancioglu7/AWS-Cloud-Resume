import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { listEntries, listPage, listPages } from "../data/listPages";
import { articleList } from "../data/articles";
import { buildListHead, buildLlmsTxt, buildServiceJsonLd, buildSitemap, listAddresses, listUrl } from "../seo/site";
import { renderWithProviders } from "../test/test-utils";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

const content = { en, tr };

describe("List pages", () => {
  afterEach(() => window.localStorage.clear());

  it.each(listPages.flatMap((page) => [["en", page], ["tr", page]] as const))("the %s page links to every entry", (lang, page) => {
    renderWithProviders(<App />, { route: page[lang].path });
    expect(document.documentElement.lang).toBe(lang);
    expect(screen.getByRole("heading", { level: 1, name: page[lang].title })).toBeInTheDocument();
    // The footer has links with the same names
    const inPage = within(screen.getByRole("article"));
    for (const { title, to } of listEntries(page.id, lang, content[lang])) expect(inPage.getByRole("link", { name: title })).toHaveAttribute("href", to);
  });

  it("switches to the same list in the other language", async () => {
    const page = listPage("publications");
    renderWithProviders(<App />, { route: page.en.path });
    await userEvent.click(screen.getByRole("link", { name: /Türkçe/ }));
    expect(screen.getByRole("heading", { level: 1, name: page.tr.title })).toBeInTheDocument();
  });

  it("points search engines to both languages", () => {
    for (const page of listPages) {
      expect(buildLlmsTxt()).toContain(listUrl(page, "en"));
      for (const lang of ["en", "tr"] as const) {
        expect(page[lang].intro.length).toBeLessThanOrEqual(160);
        expect(buildListHead(page[lang].path)).toContain(`<link rel="canonical" href="${listUrl(page, lang)}" />`);
        expect(buildSitemap()).toContain(`<loc>${listUrl(page, lang)}</loc>`);
      }
    }
    expect(JSON.stringify(buildServiceJsonLd("/services/energy-analytics"))).toContain(`"item":"${listUrl(listPage("services"), "en")}"`);
  });

  it("is uploaded to its address by the deploy workflow", () => {
    const workflow = readFileSync("../../.github/workflows/deploy-web.yml", "utf8");
    const keys = workflow.match(/for key in (services .*); do/)?.[1].split(" ");
    expect(keys?.sort()).toEqual([...listAddresses, articleList.en.path, articleList.tr.path].map((path) => path.slice(1)).sort());
  });
});
