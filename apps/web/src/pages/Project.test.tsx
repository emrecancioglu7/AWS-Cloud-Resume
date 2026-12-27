import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { projectPages, projectPath } from "../data/projectPages";
import { servicePages } from "../data/servicePages";
import { uiText } from "../i18n/ui";
import { buildLlmsFullTxt, buildLlmsTxt, buildProjectHead, buildSitemap, projectUrl } from "../seo/site";
import { renderWithProviders } from "../test/test-utils";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

const nameOf = (lang: "en" | "tr", id: string) => uiText[lang].platform.groups.flatMap((g) => [...g.modules]).find((m) => m.id === id)!.name;

describe("Project pages", () => {
  afterEach(() => window.localStorage.clear());

  it("have the same structure in both languages and an existing service", () => {
    for (const { en, tr, service } of projectPages) {
      for (const key of ["project", "steps", "decisions", "questions"] as const) expect(tr[key]).toHaveLength(en[key].length);
      expect(tr.metric.replace(/\D/g, "")).toBe(en.metric.replace(/\D/g, ""));
      expect(servicePages.some(({ icon }) => icon === service)).toBe(true);
    }
  });

  it.each(projectPages.flatMap((page) => [["en", page] , ["tr", page]] as const))("shows the %s page", (lang, page) => {
    const { container } = renderWithProviders(<App />, { route: projectPath(page, lang) });
    const text = page[lang];
    expect(screen.getByRole("heading", { level: 1, name: text.seoTitle })).toBeInTheDocument();
    for (const line of [nameOf(lang, page.id), text.intro, text.role, ...text.project, ...text.steps, ...text.decisions.map((d) => d.text)]) expect(container.textContent).toContain(line);
  });

  it("switches to the same project in the other language", async () => {
    renderWithProviders(<App />, { route: projectPath(projectPages[1], "tr") });
    await userEvent.click(screen.getByRole("button", { name: /English/ }));
    expect(screen.getByRole("heading", { level: 1, name: projectPages[1].en.seoTitle })).toBeInTheDocument();
  });

  it("says so when a project does not exist", () => {
    renderWithProviders(<App />, { route: "/projects/none" });
    expect(screen.getByRole("heading", { level: 1, name: uiText.en.notFound.title })).toBeInTheDocument();
  });

  it("points search engines to both languages", () => {
    for (const page of projectPages) {
      expect(buildLlmsTxt()).toContain(projectUrl(page, "en"));
      expect(buildLlmsFullTxt()).toContain(page.en.role);
      for (const lang of ["en", "tr"] as const) {
        expect(buildProjectHead(projectPath(page, lang))).toContain(`<link rel="canonical" href="${projectUrl(page, lang)}" />`);
        expect(buildSitemap()).toContain(`<loc>${projectUrl(page, lang)}</loc>`);
      }
    }
  });
});
