import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../test/test-utils";
import { uiText } from "../i18n/ui";
import { Nav } from "./Nav";

describe("Nav", () => {
  it("renders all nav links", () => {
    renderWithProviders(<Nav />);

    for (const link of uiText.en.nav.links) {
      expect(screen.getByText(link.label)).toBeInTheDocument();
    }
  });

  it("toggles the theme label when the theme button is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Nav />);

    const toggle = screen.getByText(/Mode$/);
    const initialText = toggle.textContent;

    await user.click(toggle);

    expect(screen.getByText(/Mode$/).textContent).not.toBe(initialText);
  });

  it.each([
    ["/tr/projeler/toz-izleme", "Projeler"],
    ["/tr/yazilar/unified-namespace-nedir", "Yöntem"],
    ["/articles/unified-namespace-explained", "Method"],
    ["/services/energy-analytics", "Services"],
    ["/publications/x", "Resume"],
  ])("marks the section that %s belongs to", (route, name) => {
    const { container } = renderWithProviders(<Nav />, { route });
    const marked = [...container.querySelectorAll("nav [aria-current]")];
    expect(marked.map((link) => link.textContent)).toEqual([name]);
  });

  it.each([
    ["/", "/tr"],
    ["/tr", "/"],
    ["/services/energy-analytics", "/tr/hizmetler/enerji-analitigi"],
    ["/tr/yayinlar", "/publications"],
    ["/publications/unified-namespace-mqtt-opc-ua-2024", "/tr/yayinlar"],
  ])("links from %s to the other language", (route, target) => {
    renderWithProviders(<Nav />, { route });
    expect(screen.getByRole("link", { name: /Türkçe|English/ })).toHaveAttribute("href", target);
  });
});
