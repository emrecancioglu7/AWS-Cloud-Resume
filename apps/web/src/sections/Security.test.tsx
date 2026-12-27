import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiText } from "../i18n/ui";
import { BUILT, RUNNING, SCENARIOS, startOf, storyAt } from "../scenes/securityStory";
import SecurityScene from "../scenes/SecurityScene";
import { sceneText } from "../scenes/text";
import { renderWithProviders } from "../test/test-utils";
import { Security } from "./Security";

// jsdom never reports the section as visible, so it would not play
vi.mock("../scenes/usePlayback", () => ({ usePlayback: () => ({ playing: true, isPaused: false, toggle: () => {}, pause: () => {} }) }));

it("every phase of every scenario has a text, in both languages", () => {
  for (const { security } of [uiText.en, uiText.tr]) {
    expect(security.scenarios).toHaveLength(SCENARIOS.length);
    SCENARIOS.forEach(({ measures, openPhases }, i) => {
      expect(security.scenarios[i].events).toHaveLength(measures.length);
      expect(security.scenarios[i].openEvents).toHaveLength(openPhases);
      for (const measure of measures) expect(security.items[measure]).toBeDefined();
    });
  }
});

it("scrolling builds the network, then passes every phase once and in order", () => {
  for (const isSecured of [true, false]) {
    const stories = Array.from({ length: 501 }, (_, i) => storyAt(i / 500, isSecured));
    const places = [...new Set(stories.map(({ stage, scenario, phase }) => `${stage} ${scenario} ${phase}`))];
    const phases = SCENARIOS.flatMap(({ measures, openPhases }, s) => Array.from({ length: isSecured ? measures.length : openPhases }, (_, p) => `${RUNNING} ${s} ${p}`));
    expect(places).toEqual([...Array.from({ length: RUNNING }, (_, stage) => `${stage} 0 0`), ...phases]);
    SCENARIOS.forEach((_, scenario) => expect(storyAt(startOf(scenario), isSecured)).toMatchObject({ stage: RUNNING, scenario, phase: 0 }));
  }
  for (const { security } of [uiText.en, uiText.tr]) expect(security.building).toHaveLength(RUNNING);
});

describe("Security", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("the visitor starts an infection that ends differently without the segmentation", () => {
    const { scenarios, segmentation } = uiText.tr.security;
    const { container } = renderWithProviders(<Security />, { route: "/tr" });
    const { name, events, openEvents } = scenarios[2];
    const isShown = (event: string) => !screen.getByText(event).classList.contains("invisible");
    // jsdom has no AnimationEvent, so React listens for the prefixed name
    const finishPhase = () => fireEvent(container.querySelector(".tab-fill")!, new Event("webkitAnimationEnd", { bubbles: true }));
    const toggle = screen.getByRole("switch", { name: new RegExp(segmentation.label) });

    fireEvent.click(screen.getByRole("button", { name }));
    for (const event of events) {
      expect(isShown(event)).toBe(true);
      expect(screen.getByText("1 / 8")).toBeInTheDocument();
      finishPhase();
    }
    expect(isShown(events[0])).toBe(true); // a picked scenario repeats

    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(isShown(openEvents[0])).toBe(true);
    finishPhase();
    act(() => void vi.advanceTimersByTime(3000));
    expect(screen.getByText("8 / 8")).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(isShown(events[0])).toBe(true);
  });

  it("holds the story while a measure is pointed at; a tap lets go by itself", () => {
    const { container } = renderWithProviders(<Security />, { route: "/tr" });
    const measure = screen.getByRole("button", { name: new RegExp(uiText.tr.security.items[2].title) });
    const card = container.querySelector(".scene");
    expect(card).toHaveAttribute("data-playing", "true");
    fireEvent.focus(measure);
    expect(card).toHaveAttribute("data-playing", "false");
    fireEvent.blur(measure);
    expect(card).toHaveAttribute("data-playing", "true");
    fireEvent.pointerUp(measure, { pointerType: "touch" });
    expect(card).toHaveAttribute("data-playing", "false");
    act(() => void vi.advanceTimersByTime(7000));
    expect(card).toHaveAttribute("data-playing", "true");
  });

  it("draws every phase, with and without the segmentation", () => {
    const props = { lang: "tr", active: null, current: null, isCompact: false, onActivate: () => {} } as const;
    const { container, rerender } = renderWithProviders(<SecurityScene {...props} built={0} isSecured scenario={null} phase={0} />);
    SCENARIOS.forEach(({ measures, openPhases }, scenario) => {
      for (const isSecured of [true, false]) {
        for (let phase = 0; phase < (isSecured ? measures.length : openPhases); phase++) {
          rerender(<SecurityScene {...props} built={BUILT} isSecured={isSecured} scenario={scenario} phase={phase} />);
          expect(container.innerHTML).not.toMatch(/NaN|undefined/);
          // Production only stops on the flat network
          if (screen.queryByText(sceneText.tr.security.stopped)) expect(isSecured).toBe(false);
        }
      }
    });
  });
});
