import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { articles, connectionMethods, type ArticleSceneName } from "../../data/articles";
import ArticleScene from ".";

const names = articles.flatMap(({ cover, sections }) => [cover.scene, ...sections.flatMap(({ blocks }) => blocks.flatMap((block) => (typeof block !== "string" && "scene" in block ? [block.scene] : [])))]) as ArticleSceneName[];

describe("scenes of the articles", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each(names)("plays %s through a full loop", (name) => {
    const { container } = render(<ArticleScene name={name} playing />);
    for (let i = 0; i < 26; i++) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(container).not.toBeEmptyDOMElement();
      expect(container.innerHTML).not.toMatch(/NaN|undefined/);
    }
  });

  it("counts the connections of the article's example, and of the number the visitor picks", () => {
    render(<ArticleScene name="connections" playing />);
    for (let i = 0; i < 12; i++) act(() => void vi.advanceTimersByTime(700));
    expect(screen.getByRole("img", { name: "Noktadan noktaya: 10 sistem için 45 bağlantı" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "4" } });
    expect(screen.getByRole("img", { name: "Noktadan noktaya: 4 sistem için 6 bağlantı" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ortak merkez: 4 sistem için 4 bağlantı" })).toBeInTheDocument();
  });

  it("shows the row of the table that the visitor picks, and stays there", () => {
    render(<ArticleScene name="methods" playing />);
    const [name, method] = connectionMethods.rows[2];
    fireEvent.click(screen.getByRole("button", { name }));
    act(() => void vi.advanceTimersByTime(20000));
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(method)).toBeInTheDocument();
  });
});
