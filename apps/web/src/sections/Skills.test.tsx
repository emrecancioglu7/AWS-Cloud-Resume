import { fireEvent, screen, within } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it, vi } from "vitest";
import * as en from "../data/content.en";
import { renderWithProviders } from "../test/test-utils";
import GraphList from "../scenes/GraphList";
import GraphScene from "../scenes/GraphScene";
import { Skills } from "./Skills";

describe("Skills", () => {
  it("shows every skill, and only those the resume mentions can be opened", () => {
    const { container } = renderWithProviders(<Skills />);
    for (const { skills } of en.skillCategories) for (const skill of skills) expect(container.textContent).toContain(skill.split(" (")[0]);
    expect(screen.getByRole("button", { name: "Kafka" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Grafana" })).toBeNull();
  });

  it("opens the places where a skill was used, one skill at a time", () => {
    renderWithProviders(<Skills />, { route: "/tr" });
    fireEvent.click(screen.getByRole("button", { name: "MQTT" }));
    expect(screen.getByText("Nerede kullanıldı?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Kıdemli Operasyonel/ })).toHaveAttribute("href", expect.stringContaining("#job-1"));
    fireEvent.click(screen.getByRole("button", { name: "AWS" }));
    expect(screen.getAllByText("Nerede kullanıldı?")).toHaveLength(1);
    expect(screen.getByText("Bu web sitesi")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "AWS" }));
    expect(screen.queryByText("Nerede kullanıldı?")).toBeNull();
  });
});

describe("experience and technology map", () => {
  it("shows the chosen year, but always a technology picked among the skills", () => {
    const scene = (picked: string | null) => <GraphScene lang="en" playing={false} picked={picked} onPick={() => {}} isPinned={false} growth={motionValue(0)} onJump={() => {}} />;
    renderWithProviders(scene(null));
    fireEvent.click(screen.getByRole("button", { name: "2018" }));
    expect(screen.getByText(/^Technologies in total: \d+$/)).toBeInTheDocument();
    document.body.innerHTML = "";
    renderWithProviders(scene("genai"));
    expect(screen.getByRole("button", { name: "2026" })).toHaveAttribute("aria-current", "step");
  });

  it("shows where a technology was used, and links a job to the resume", () => {
    renderWithProviders(<GraphScene lang="en" playing={false} picked="mqtt" onPick={() => {}} isPinned={false} growth={motionValue(0)} onJump={() => {}} />);
    expect(screen.getByText("First used in 2022")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Senior/ })).toHaveAttribute("href", expect.stringContaining("#job-1"));
    expect(screen.getByRole("link", { name: /UNS with MQTT/ })).toHaveAttribute("href", expect.stringContaining("/publications/"));
  });

  it("can be used with the arrow keys, with one tab stop", () => {
    const onPick = vi.fn();
    renderWithProviders(<GraphScene lang="en" playing={false} picked={null} onPick={onPick} isPinned={false} growth={motionValue(0)} onJump={() => {}} />);
    const map = screen.getByRole("group", { name: /^Jobs, publications/ });
    expect(map.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    const job = within(map).getByRole("button", { name: "Position: DİMES 2017" });
    job.focus();
    fireEvent.keyDown(job, { key: "ArrowDown" });
    expect(document.activeElement).toHaveAccessibleName(/^Technology: (PLC|SCADA)$/);
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onPick).toHaveBeenCalledWith(expect.stringMatching(/plc|scada/));
  });

  it("runs from top to bottom on phones and lights up a technology wherever it was used", () => {
    const onPick = vi.fn();
    renderWithProviders(<GraphList lang="en" picked="plc" onPick={onPick} />);
    expect(screen.getByRole("link", { name: /Part-Time/ })).toHaveAttribute("href", expect.stringContaining("#job-4"));
    expect(screen.getByRole("button", { name: "PLC" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "SCADA" }));
    expect(onPick).toHaveBeenCalledWith("scada");
  });
});
