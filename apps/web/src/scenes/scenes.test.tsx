import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PlatformScene from "./platform";
import { platformText, type ModuleId } from "./platform/text";
import { RETURN } from "./layerIcons";
import LayersScene from "./LayersScene";
import ServiceScene from "./ServiceScene";
import UnsScene from "./UnsScene";
import { STAGES, stateAt, STEPS } from "./unsGeometry";
import { sceneText, type ServiceSceneName } from "./text";
import { usePhase } from "./usePhase";

const DURATIONS = [100, 200, 300];

describe("animated scenes", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("usePhase loops while playing and holds its place while paused", () => {
    const { result, rerender } = renderHook(({ playing }) => usePhase(DURATIONS, playing), { initialProps: { playing: true } });
    act(() => void vi.advanceTimersByTime(100));
    expect(result.current).toEqual({ phase: 1, cycle: 0 });

    rerender({ playing: false });
    act(() => void vi.advanceTimersByTime(5000));
    expect(result.current).toEqual({ phase: 1, cycle: 0 });

    rerender({ playing: true });
    act(() => void vi.advanceTimersByTime(200));
    act(() => void vi.advanceTimersByTime(300));
    expect(result.current).toEqual({ phase: 0, cycle: 1 });
  });

  it("untangles the systems along the scrollbar and gives every consumer the same value in the end", () => {
    const t = sceneText.en.uns;
    const progress = motionValue(0);
    const onJump = vi.fn();
    render(<UnsScene lang="en" playing progress={progress} onJump={onJump} />);
    expect(screen.getByRole("img", { name: t.labels.before })).toBeInTheDocument();
    for (const reading of t.readings) expect(screen.getByText(reading)).toBeInTheDocument();
    expect(screen.getByText("22")).toBeInTheDocument();

    // The wrong readings stay until the verified value has arrived
    act(() => progress.set(0.74));
    expect(screen.getByText(t.readings[1])).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Verification/ })).toHaveAttribute("aria-current", "step");

    act(() => progress.set(1));
    expect(screen.queryByText(t.readings[1])).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: t.labels.after })).toBeInTheDocument();
    expect(screen.getAllByText(t.value)).toHaveLength(t.consumers.length);
    expect(screen.getByText("10")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Problem/ }));
    expect(onJump).toHaveBeenCalledWith(0);
  });

  it("carries one event through every layer and back to the field; it changes only on arrival", () => {
    const { tags } = sceneText.en.layers;
    const props = { lang: "en", built: 3, isMissing: false, highlight: null, onSelect: () => {} } as const;
    const { rerender } = render(<LayersScene {...props} phase={0} />);
    for (let phase = 1; phase <= RETURN; phase++) {
      rerender(<LayersScene {...props} phase={phase} />);
      expect(screen.getByText(tags[phase - 1])).toBeInTheDocument();
      act(() => void vi.advanceTimersByTime(1000));
      expect(screen.getByText(tags[phase])).toBeInTheDocument();
    }
  });

  it("walks through the stages in order and solves each problem when the picture shows it", () => {
    const steps = Array.from({ length: 201 }, (_, i) => stateAt(i / 200));
    expect([...new Set(steps.map((s) => s.stage))]).toEqual([...STAGES]);
    expect(steps[0]).toMatchObject({ connections: 22, solved: [false, false, false, false], morph: 0 });
    expect(stateAt(0.51)).toMatchObject({ stage: "morph", isConnected: true, connections: 10, levels: 4, morph: 1 });
    // Inconsistent data is not solved before every system has the verified value
    expect(stateAt(0.8)).toMatchObject({ isDelivered: false, solved: [true, false, true, true] });
    expect(stateAt(0.86)).toMatchObject({ isDelivered: true, solved: [true, true, true, true] });
    STEPS.forEach(({ target }, i) => expect(stateAt(target).step).toBe(i));
  });

  it.each(Object.keys(sceneText.tr.services) as ServiceSceneName[])("plays the %s scene through a full loop", (name) => {
    const { container } = render(<ServiceScene name={name} lang="tr" playing />);
    for (let i = 0; i < 12; i++) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(container).not.toBeEmptyDOMElement();
    }
  });

  it("shows the need first and then the solution", () => {
    const { container } = render(<ServiceScene name="cpu" lang="tr" playing />);
    expect(container.textContent).toContain("Önce: veriler ayrı sistemlerde");
    act(() => void vi.advanceTimersByTime(4300));
    expect(container.textContent).toContain("Sonra: tek ve güvenilir kaynak");
  });

  it.each(Object.keys(platformText.tr) as ModuleId[])("plays the %s platform module through a full loop", (id) => {
    const { container } = render(<PlatformScene id={id} lang="tr" playing />);
    for (let i = 0; i < 14; i++) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(container.querySelector("svg")).toBeInTheDocument();
      expect(container.innerHTML).not.toMatch(/NaN|undefined/);
    }
  });

  it("lets the visitor set off the machine alarm by lowering the limit", () => {
    const onInteract = vi.fn();
    const { container } = render(<PlatformScene id="alarm" lang="en" playing={false} onInteract={onInteract} />);
    const slider = screen.getByRole("slider", { name: /Alarm limit/ });
    fireEvent.change(slider, { target: { value: "85" } });
    expect(container.querySelector(".platform-ring")).not.toBeInTheDocument();
    fireEvent.change(slider, { target: { value: "60" } });
    expect(container.querySelector(".platform-ring")).toBeInTheDocument();
    expect(onInteract).toHaveBeenCalledTimes(2);
  });

  it.each(Object.keys(platformText.tr) as ModuleId[])("the %s module tells its problem first and its result last", (id) => {
    const onStep = vi.fn();
    render(<PlatformScene id={id} lang="tr" playing onStep={onStep} />);
    for (let i = 0; i < 40; i++) act(() => void vi.advanceTimersByTime(500));
    const steps = onStep.mock.calls.map(([step]) => step);
    expect(new Set(steps)).toEqual(new Set([0, 1, 2]));
    // The machine alarm runs on a live curve that starts shortly before the alarm
    if (id !== "alarm") expect(steps.slice(0, 3)).toEqual([0, 1, 2]);
  });

  it("more vibration lowers the health score until a service is planned", () => {
    const t = platformText.en.maintenance;
    render(<PlatformScene id="maintenance" lang="en" playing={false} />);
    const slider = screen.getByRole("slider", { name: new RegExp(t.vibration) });
    fireEvent.change(slider, { target: { value: "2" } });
    expect(screen.getByText(t.fine)).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: "9" } });
    expect(screen.getByText(t.plan)).toBeInTheDocument();
  });

  it("the robot stops while the visitor keeps the person in its area", () => {
    const t = platformText.en.vision;
    render(<PlatformScene id="vision" lang="en" playing={false} />);
    const person = screen.getByRole("button", { name: new RegExp(t.move) });
    expect(screen.getByText(t.running)).toBeInTheDocument();
    fireEvent.keyDown(person, { key: "Enter" });
    expect(screen.getByText(t.stopped)).toBeInTheDocument();
    for (let i = 0; i < 5; i++) fireEvent.keyDown(person, { key: "ArrowRight" });
    expect(screen.getByText(t.running)).toBeInTheDocument();
  });

  it("the agents answer the question that the visitor picks, even while paused", () => {
    const { questions } = platformText.en.agents;
    render(<PlatformScene id="agents" lang="en" playing={false} />);
    for (const { text, answer } of questions) {
      fireEvent.click(screen.getByRole("button", { name: text }));
      expect(screen.getByText(answer)).toBeInTheDocument();
    }
  });
});
