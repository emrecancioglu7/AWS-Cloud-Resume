import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { articles, type ArticleSceneName } from "../../data/articles";
import { connectionMethods } from "../../data/articleTables";
import { articleTexts } from "../../data/articleTexts";
import ArticleScene from ".";

const names: ArticleSceneName[] = articles.flatMap(({ id, cover }) => [
  cover,
  ...articleTexts.tr[id].sections.flatMap(({ blocks }) => blocks.flatMap((block) => (typeof block !== "string" && "scene" in block ? [block.scene] : []))),
]);

describe("scenes of the articles", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each(names)("plays %s through a full loop, without Turkish words in English", (name) => {
    const { container } = render(<ArticleScene name={name} lang="en" playing />);
    for (let i = 0; i < 26; i++) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(container).not.toBeEmptyDOMElement();
      expect(container.innerHTML).not.toMatch(/NaN|undefined|[çğıöşüÇĞİÖŞÜ]/);
    }
  }, 20_000); // "temperature" draws every frame, which takes a while on a busy computer

  it("counts the connections of the article's example, and of the number the visitor picks", () => {
    render(<ArticleScene name="connections" lang="tr" playing />);
    for (let i = 0; i < 12; i++) act(() => void vi.advanceTimersByTime(700));
    expect(screen.getByRole("img", { name: "Noktadan noktaya: 10 sistem için 45 bağlantı" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "4" } });
    expect(screen.getByRole("img", { name: "Noktadan noktaya: 4 sistem için 6 bağlantı" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ortak merkez: 4 sistem için 4 bağlantı" })).toBeInTheDocument();
  });

  it("shows the row of the table that the visitor picks, and stays there", () => {
    render(<ArticleScene name="methods" lang="tr" playing />);
    const [name, method] = connectionMethods.tr.rows[2];
    fireEvent.click(screen.getByRole("button", { name }));
    act(() => void vi.advanceTimersByTime(20000));
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(method)).toBeInTheDocument();
  });
});
