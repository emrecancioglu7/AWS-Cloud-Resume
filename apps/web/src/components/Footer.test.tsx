import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "../test/test-utils";
import { articleList, articlePath, articles } from "../data/articles";
import { profile } from "../data/content.en";
import { listPages } from "../data/listPages";
import { projectPages, projectPath } from "../data/projectPages";
import { servicePages, servicePath } from "../data/servicePages";
import { uiText } from "../i18n/ui";
import { Footer } from "./Footer";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

describe("Footer", () => {
  it.each(["en", "tr"] as const)("links to every service, project and list, and to the latest articles (%s)", (lang) => {
    const { container } = renderWithProviders(<Footer />, { route: lang === "tr" ? "/tr" : "/" });
    const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const path of [
      ...servicePages.map((page) => servicePath(page, lang)),
      ...projectPages.map((page) => projectPath(page, lang)),
      ...articles.slice(0, 3).map((article) => articlePath(article, lang)),
      ...listPages.map((page) => page[lang].path),
      articleList[lang].path,
    ]) {
      expect(links).toContain(path);
    }
  });

  it("opens one column at a time from its title on phones", () => {
    renderWithProviders(<Footer />);
    const footer = within(screen.getByRole("contentinfo"));
    const [services, projects] = [uiText.en.footer.services, uiText.en.footer.projects].map((name) => footer.getByRole("button", { name }));
    const list = document.getElementById(services.getAttribute("aria-controls")!)!;
    expect(list).toHaveClass("max-md:invisible");
    fireEvent.click(services);
    expect(services).toHaveAttribute("aria-expanded", "true");
    expect(list).not.toHaveClass("max-md:invisible");
    fireEvent.click(projects);
    expect(services).toHaveAttribute("aria-expanded", "false");
    expect(projects).toHaveAttribute("aria-expanded", "true");
  });

  it("marks the page the visitor is on", () => {
    const path = servicePath(servicePages[1], "tr");
    const { container } = renderWithProviders(<Footer />, { route: path });
    expect([...container.querySelectorAll('[aria-current="page"]')].map((a) => a.getAttribute("href"))).toEqual([path]);
  });

  it("copies the e-mail address", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText } }));
    renderWithProviders(<Footer />);
    fireEvent.click(screen.getByRole("button", { name: uiText.en.contact.copy }));
    expect(await screen.findByRole("button", { name: uiText.en.contact.copied })).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(profile.email);
    vi.unstubAllGlobals();
  });
});
