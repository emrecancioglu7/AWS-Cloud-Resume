import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { DEPARTMENTS, HOURS_AFTER, HOURS_BEFORE, PROJECTS } from "../data/timeSaved";
import { uiText } from "../i18n/ui";
import { inWideWindow, renderWithProviders } from "../test/test-utils";
import { Home } from "../pages/Home";
import { About } from "./About";

describe("About", () => {
  inWideWindow(beforeEach, afterEach);
  beforeEach(() => {
    renderWithProviders(<About />);
  });

  it("offers e-mail, LinkedIn and the resume, but no phone number", () => {
    const links = screen.getAllByRole("link").map((a) => a.getAttribute("href")).filter((href) => !href?.startsWith("#"));
    expect(links).toEqual([`mailto:${en.profile.email}`, en.profile.social.linkedin, en.profile.resumePdfUrl]);
  });

  it("starts with the first project open and shows one at a time", () => {
    const [first, second] = uiText.en.about.pillars;
    const button = (title: string) => screen.getByRole("button", { name: `Project example: ${title}` });
    for (const step of first.example.steps) expect(screen.getByText(step)).toBeInTheDocument();
    fireEvent.click(button(second.title));
    expect(screen.getByText(second.example.name)).toBeInTheDocument();
    expect(button(first.title)).toHaveAttribute("aria-expanded", "false");
  });

  it("every figure leads to a place that exists on the page", () => {
    const { container } = renderWithProviders(<Home />);
    const targets = [...container.querySelectorAll("#about li > a[href^='#']")].map((a) => a.getAttribute("href")!);
    expect(targets).toHaveLength(6);
    for (const target of targets) expect(container.querySelector(target), target).not.toBeNull();
  });

  it("shows the hours saved and says what the cost reduction refers to", () => {
    expect(screen.getByText(uiText.en.about.hoursLabel)).toBeInTheDocument();
    expect(screen.getByText(uiText.en.about.costNote)).toBeInTheDocument();
  });

  it("shows the safety record together with the note that limits it", () => {
    expect(screen.getByText(en.safetyRecord.label)).toBeInTheDocument();
    expect(screen.getByText(uiText.en.about.safetyNote)).toBeInTheDocument();
    expect(screen.queryByText("Person Team")).not.toBeInTheDocument();
  });
});

it("keeps the project examples closed on phones until one is asked for", () => {
  renderWithProviders(<About />);
  const [first] = uiText.en.about.pillars;
  expect(screen.queryByText(first.example.name)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: `Project example: ${first.title}` }));
  expect(screen.getByText(first.example.name)).toBeInTheDocument();
});

it("keeps birthday and phone out of the site's data", () => {
  for (const { profile } of [en, tr]) {
    expect(Object.keys(profile)).not.toContain("birthday");
    expect(Object.keys(profile)).not.toContain("phone");
  }
});

it("tells every project in all five STAR+X steps, with the same hours as the time section", () => {
  for (const [lang, locale] of [["en", "en-US"], ["tr", "tr-TR"]] as const) {
    const { pillars, exampleSteps, hoursNote } = uiText[lang].about;
    for (const { example } of pillars) expect(example.steps).toHaveLength(exampleSteps.length);
    const { steps, metric } = pillars[1].example;
    for (const hours of [HOURS_BEFORE, HOURS_AFTER]) expect(steps[3]).toContain(hours.toLocaleString(locale));
    expect(metric).toContain(String(Math.round((1 - HOURS_AFTER / HOURS_BEFORE) * 100)));
    expect(steps[0]).toContain(String(DEPARTMENTS));
    for (const text of [steps[2], hoursNote]) expect(text).toContain(String(PROJECTS));
  }
});
