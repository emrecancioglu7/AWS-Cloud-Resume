import { screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Home } from "../pages/Home";
import { renderWithProviders } from "../test/test-utils";

it("lists every section of the page, in its order", () => {
  const { container } = renderWithProviders(<Home />, { route: "/tr" });
  const guide = screen.getByRole("navigation", { name: "Sayfanın bölümleri", hidden: true });
  const targets = within(guide).getAllByRole("link", { hidden: true }).map((a) => a.getAttribute("href")!.slice(1));
  expect(targets).toEqual([...container.querySelectorAll("section[id]")].map(({ id }) => id));
});
