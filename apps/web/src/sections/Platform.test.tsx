import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { uiText } from "../i18n/ui";
import { renderWithProviders, inWideWindow } from "../test/test-utils";
import { Platform } from "./Platform";

const modulesOf = (lang: "en" | "tr") => uiText[lang].platform.groups.flatMap((group) => [...group.modules]);
// jsdom has no AnimationEvent, so React listens for the prefixed name
const finishStep = (container: HTMLElement) => fireEvent(container.querySelector(".tab-fill")!, new Event("webkitAnimationEnd", { bubbles: true }));

it("both languages describe the same modules with a problem, a solution and a result", () => {
  expect(modulesOf("en").map(({ id }) => id)).toEqual(modulesOf("tr").map(({ id }) => id));
  for (const { story } of [...modulesOf("en"), ...modulesOf("tr")]) expect(story.filter(Boolean)).toHaveLength(3);
});

describe("Platform on a wide window", () => {
  inWideWindow(beforeEach, afterEach);

  it("opens a module from the map and goes back to it", () => {
    const { container } = renderWithProviders(<Platform />, { route: "/tr" });
    const { map } = uiText.tr.platform;
    const picked = modulesOf("tr")[6];
    const box = () => within(screen.getByRole("group", { name: map.name })).getByRole("button", { name: new RegExp(`^${picked.name}`) });

    fireEvent.focus(box());
    expect(screen.getByText(picked.story[2], { selector: "[aria-hidden] p" })).toBeInTheDocument();
    fireEvent.click(box());
    expect(screen.queryByRole("group", { name: map.name })).not.toBeInTheDocument();
    for (const line of picked.story) expect(screen.getByRole("article")).toHaveTextContent(line);
    expect(screen.getByText("7 / 17")).toBeInTheDocument();
    expect(container.querySelector(".tab-fill")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: map.back })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: map.back }));
    expect(box()).toHaveFocus();
  });

  it("shows the totals above the map and a module's own times beside its text", () => {
    renderWithProviders(<Platform />, { route: "/tr" });
    expect(screen.getAllByRole("listitem").slice(0, 3)[1]).toHaveTextContent(/departman$/);
    fireEvent.click(screen.getByRole("button", { name: /^Sözleşme onayı/ }));
    expect(screen.getByRole("article")).toHaveTextContent(/15 dk.*1 dk/);
  });

  it("tours the map and one module of each group, then starts over", () => {
    const { container } = renderWithProviders(<Platform />);
    const seen = Array.from({ length: 6 }, () => {
      const name = screen.queryByRole("heading", { level: 3 })?.textContent ?? "map";
      finishStep(container);
      return name;
    });
    expect([seen[0], seen[5]]).toEqual(["map", "map"]);
    uiText.en.platform.groups.forEach(({ modules }, i) => expect(modules.some(({ name }) => seen[i + 1].startsWith(name))).toBe(true));
  });

  it("goes through the modules one by one, from the last to the first too", () => {
    renderWithProviders(<Platform />, { route: "/tr" });
    const { groups, nav } = uiText.tr.platform;
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${groups[0].modules[0].name}`) }));
    fireEvent.click(screen.getByRole("button", { name: nav.previous }));
    expect(screen.getByText("17 / 17")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: nav.next }));
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(groups[0].modules[0].name);
  });
});

it("phones have no tour; they pick a group, then swipe to the next module", () => {
  const { container } = renderWithProviders(<Platform />, { route: "/tr" });
  const { groups } = uiText.tr.platform;
  expect(container.querySelector(".tab-fill")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${groups[0].modules[2].name}`) }));
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${groups[1].short}`) }));
  expect(screen.getByText("9 / 17")).toBeInTheDocument();

  const heading = screen.getByRole("heading", { level: 3 });
  const swipe = (x: number, y: number) => {
    fireEvent.touchStart(heading, { touches: [{ clientX: 200, clientY: 200 }] });
    fireEvent.touchEnd(heading, { changedTouches: [{ clientX: 200 + x, clientY: 200 + y }] });
  };
  swipe(-80, 90); // scrolling the page
  expect(screen.getByText("9 / 17")).toBeInTheDocument();
  swipe(-80, 10);
  expect(screen.getByText("10 / 17")).toBeInTheDocument();
});
