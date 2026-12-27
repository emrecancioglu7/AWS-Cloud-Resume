import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { inWideWindow, renderWithProviders } from "../test/test-utils";
import { profile } from "../data/content.en";
import { profile as profileTr } from "../data/content.tr";
import { fireEvent, screen } from "@testing-library/react";
import { MachineCard } from "../components/MachineCard";
import { uiText } from "../i18n/ui";
import { Hero } from "./Hero";
import { Platform } from "./Platform";

describe("Hero", () => {
  inWideWindow(beforeEach, afterEach);

  it("renders the name and social/resume links", () => {
    renderWithProviders(<Hero />);

    expect(screen.getByRole("heading", { name: profile.name })).toBeInTheDocument();
    expect(screen.getByLabelText("LinkedIn")).toHaveAttribute("href", profile.social.linkedin);
    expect(screen.getByLabelText("GitHub")).toHaveAttribute("href", profile.social.github);
    expect(screen.getByText("Resume")).toBeInTheDocument();
  });

  it("Turkish roles complete the sentence that starts with “Ben bir”", () => {
    for (const role of profileTr.roles) expect(role).toMatch(/[ıiuü]m\.$/);
  });

  it("every machine leads to an existing module, in both languages", () => {
    for (const { hero, platform } of [uiText.en, uiText.tr]) {
      const ids = platform.groups.flatMap(({ modules }) => modules.map(({ id }) => id as string));
      for (const { module } of hero.machines) expect(ids).toContain(module);
    }
    expect(uiText.tr.hero.machines.map(({ module }) => module)).toEqual(uiText.en.hero.machines.map(({ module }) => module));
  });

  it("a machine's card opens its module and closes with Escape", () => {
    const onClose = vi.fn();
    renderWithProviders(
      <>
        <MachineCard index={3} style={{}} onClose={onClose} />
        <Platform />
      </>,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("link", { name: /See the module: Predictive maintenance/ }));
    expect(screen.getByRole("heading", { level: 3, name: /^Predictive maintenance/ })).toBeInTheDocument();
  });
});
