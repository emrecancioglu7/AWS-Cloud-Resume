import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { renderWithProviders } from "../test/test-utils";
import { Contact } from "./Contact";
import { Services } from "./Services";

describe("Services", () => {
  it("promises only results that are in the resume", () => {
    for (const { services, experience } of [en, tr]) {
      const resume = experience.flatMap((job) => [...job.bullets]).join(" ");
      for (const { result } of services) expect(resume).toContain(result.value);
    }
    expect(tr.services.map((s) => s.icon)).toEqual(en.services.map((s) => s.icon));
  });

  it("opens one need at a time and keeps all services in the page", () => {
    const { container } = renderWithProviders(<Services />, { route: "/tr" });
    const needs = tr.services.map(({ need }) => screen.getByRole("button", { name: need }));
    fireEvent.click(needs[2]);
    expect(needs.map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "false", "true", "false", "false"]);
    for (const { description } of tr.services) expect(container.textContent).toContain(description);
  });

  it("starts an e-mail about the chosen service", () => {
    renderWithProviders(<Services />);
    const href = screen.getAllByRole("link", { name: "Inquire about this service" })[0].getAttribute("href") ?? "";
    expect(href.startsWith(`mailto:${en.profile.email}?subject=`)).toBe(true);
    expect(decodeURIComponent(href)).toContain(en.services[0].title);
  });
});

describe("Contact", () => {
  it("copies the e-mail address", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderWithProviders(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith(en.profile.email);
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument());
  });
});
