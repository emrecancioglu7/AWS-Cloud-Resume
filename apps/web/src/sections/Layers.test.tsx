import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../test/test-utils";
import { uiText } from "../i18n/ui";
import { FINALE, middleOf, phaseAt, tabFill } from "../scenes/layerIcons";
import { Layers } from "./Layers";

const { items, withoutButton, restoreButton, returnButton, returnText } = uiText.en.layers;
// The library turns the fixed spaces of "68.4 °C" into normal ones
const isShown = (text: string) => !screen.getByText(text.replaceAll("\u00a0", " ")).closest("p")!.classList.contains("invisible");
const tab = (i: number) => screen.getByRole("tab", { name: new RegExp(items[i].tab) });

it("the scrollbar runs through every phase in order, and a jump lands inside its phase", () => {
  const phases = Array.from({ length: 101 }, (_, i) => phaseAt(i / 100));
  expect([...new Set(phases)]).toEqual([0, 1, 2, 3, 4, 5]);
  for (let phase = 0; phase <= FINALE; phase++) expect(phaseAt(middleOf(phase))).toBe(phase);
  expect([0, 1, 2, 3].map((i) => tabFill(i, 1))).toEqual([1, 1, 1, 1]);
  expect(tabFill(3, 0.5)).toBe(0);
});

// Everything matches: a wide window with reduced motion, where the tabs switch the picture directly
describe("Layers without scrolling", () => {
  const original = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = (query) => ({ ...original(query), matches: true });
  });
  afterEach(() => {
    window.matchMedia = original;
    vi.restoreAllMocks();
  });

  it("switches layers by click and arrow key, and shows the way back to the field", () => {
    renderWithProviders(<Layers />);
    fireEvent.click(tab(2));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(items[2].tab);
    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });
    expect(isShown(items[3].event)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: returnButton }));
    expect(isShown(returnText)).toBe(true);
    // "What if" belongs to a layer, so it goes back to the top one
    fireEvent.click(screen.getByRole("button", { name: withoutButton }));
    expect(isShown(items[3].without)).toBe(true);
  });

  it("explains what happens without a layer until another one is picked", () => {
    renderWithProviders(<Layers />);
    expect(isShown(items[0].event)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: withoutButton }));
    expect(screen.getByRole("button", { name: restoreButton })).toBeInTheDocument();
    expect(isShown(items[0].event)).toBe(false);
    expect(isShown(items[0].without)).toBe(true);
    fireEvent.click(tab(1));
    fireEvent.click(tab(0));
    expect(isShown(items[0].event)).toBe(true);
  });

  it("keeps a clicked bullet lit until it is clicked again", () => {
    renderWithProviders(<Layers />);
    const bullet = screen.getByRole("button", { name: items[0].points[2] });
    fireEvent.click(bullet);
    expect(bullet).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(bullet);
    expect(bullet).toHaveAttribute("aria-pressed", "false");
  });
});
