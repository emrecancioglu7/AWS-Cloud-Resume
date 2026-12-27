import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { renderWithProviders } from "../test/test-utils";
import { Resume } from "./Resume";

describe("Resume", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("every result on a card is also in the full text of that job", () => {
    for (const { experience } of [en, tr]) {
      for (const { results, bullets } of experience) for (const { value } of results) expect(bullets.join(" ")).toContain(value);
    }
    expect(tr.experience.map(({ results }) => results.length)).toEqual(en.experience.map(({ results }) => results.length));
  });

  it("tells one project of every job in five STAR+X steps, with a figure from that job's text", () => {
    for (const { experience } of [en, tr]) {
      for (const { star, bullets } of experience) {
        expect(star.steps).toHaveLength(5);
        expect(bullets.join(" ")).toContain(star.metric);
        expect(star.metric).toMatch(/^(%[\d,]+|[\d.]+%|\d+\+)?$/); // others would count up to 0
      }
    }
  });

  it("opens the current job, and the others on request", () => {
    renderWithProviders(<Resume />, { route: "/tr" });
    const buttons = screen.getAllByRole("button", { name: /^Ayrıntıları/ });
    expect(buttons.map((b) => b.getAttribute("aria-expanded"))).toEqual(["true", ...tr.experience.slice(1).map(() => "false")]);
    fireEvent.click(buttons[1]);
    expect(buttons[1]).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps the long list of a job behind a button of its own on phones", () => {
    const { container } = renderWithProviders(<Resume />);
    const button = screen.getAllByRole("button", { name: /^Show all responsibilities/ })[0];
    const list = container.querySelector(`[id="${button.getAttribute("aria-controls")}"]`)!;
    expect(list).toHaveClass("max-md:hidden");
    fireEvent.click(button);
    expect(list).not.toHaveClass("max-md:hidden");
  });

  it("keeps the whole record in the page, whatever tab is open", () => {
    const { container } = renderWithProviders(<Resume />);
    for (const { bullets } of en.experience) for (const bullet of bullets) expect(container.textContent).toContain(bullet.slice(0, 25));
    for (const { title } of [...en.awards, ...en.publications, ...en.education, ...en.certifications]) expect(container.textContent).toContain(title);
  });

  it("switches tabs with the keyboard and through links from elsewhere", () => {
    renderWithProviders(<Resume />);
    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Certifications");
    act(() => {
      window.history.replaceState(null, "", "#awards");
      window.dispatchEvent(new Event("hashchange"));
    });
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Awards");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "awards");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});
