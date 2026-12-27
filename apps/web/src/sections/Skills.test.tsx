import { fireEvent, screen, within } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it } from "vitest";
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

  it("is a list on phones", () => {
    renderWithProviders(<GraphList lang="en" />);
    fireEvent.click(screen.getByRole("button", { name: "DİMES 2017" }));
    expect(screen.getByRole("link", { name: /Part-Time/ })).toHaveAttribute("href", expect.stringContaining("#job-4"));
    expect(within(screen.getByRole("list")).getByText("PLC")).toBeInTheDocument();
  });
});
