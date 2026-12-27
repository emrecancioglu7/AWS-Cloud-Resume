import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithProviders } from "../test/test-utils";
import App from "../App";
import { publicationList, publicationPath, publicationsBySlug } from "../data/publications";
import { servicePages } from "../data/servicePages";
import { uiText } from "../i18n/ui";

vi.mock("../lib/visitorCounter", () => ({ fetchVisitorCount: () => Promise.resolve(1) }));

describe("Publication page", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("shows the published title, English title, authors, DOI and the official link", () => {
    const p = publicationsBySlug.get("fault-detection-poincare-ensemble-2021")!;
    renderWithProviders(<App />, { route: publicationPath(p.slug) });

    expect(screen.getByRole("heading", { level: 1, name: p.title })).toBeInTheDocument();
    expect(screen.getByText(p.titleEn!)).toBeInTheDocument();
    // Scoped to the authors row — the nav and footer also show the site owner's name.
    const authorsRow = screen.getByText(uiText.en.publication.authors).nextElementSibling as HTMLElement;
    for (const a of p.authors) expect(within(authorsRow).getByText(a.name)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: p.doi! })).toHaveAttribute("href", `https://doi.org/${p.doi}`);
    expect(screen.getByRole("link", { name: new RegExp(uiText.en.publication.readPaper) })).toHaveAttribute("href", p.url);
  });

  it("says there's no online copy when a paper has no link", () => {
    const p = publicationsBySlug.get("ecg-fpga-digital-filter-design-2020")!;
    const spy = vi.spyOn(publicationsBySlug, "get").mockReturnValue({ ...p, url: undefined });
    renderWithProviders(<App />, { route: publicationPath(p.slug) });

    expect(screen.getByText(uiText.en.publication.noOnlineCopy)).toBeInTheDocument();
    spy.mockRestore();
  });

  it("puts the Turkish abstract first for a visitor who chose Turkish", () => {
    window.localStorage.setItem("lang", "tr");
    renderWithProviders(<App />, { route: publicationPath("lstm-heart-sound-classification-2020") });

    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings.indexOf(uiText.tr.publication.abstractTr)).toBeLessThan(headings.indexOf(uiText.tr.publication.abstractEn));
  });

  it("says so when a publication does not exist", () => {
    renderWithProviders(<App />, { route: "/publications/does-not-exist" });

    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
  });

  it("leads to the service and project on the same subject, and to all publications", () => {
    renderWithProviders(<App />, { route: publicationPath("fault-detection-poincare-ensemble-2021") });

    // The footer has links with the same names
    const inPage = within(screen.getByRole("article"));
    expect(inPage.getByRole("link", { name: "Applied AI & GenAI Automation" })).toHaveAttribute("href", "/services/applied-ai-automation");
    expect(inPage.getByRole("link", { name: "Predictive Maintenance with Vibration Health Scores" })).toHaveAttribute("href", "/projects/predictive-maintenance");
    expect(inPage.getByRole("link", { name: uiText.en.publication.all })).toHaveAttribute("href", "/publications");
  });

  it("links back to the service that names it", () => {
    for (const { icon, publication } of servicePages) if (publication) expect(publicationsBySlug.get(publication)!.related?.service).toBe(icon);
  });

  it("has a page for every publication", () => {
    for (const p of publicationList) expect(publicationsBySlug.get(p.slug)).toBe(p);
  });
});
