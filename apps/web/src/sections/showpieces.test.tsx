import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../test/test-utils";
import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { SectionHeading } from "../components/SectionHeading";
import { AwardMoment } from "../components/AwardMoment";

describe("showpiece sections", () => {
  it("both languages use the same scene for the same job", () => {
    expect(tr.experience.map((e) => e.scene)).toEqual(en.experience.map((e) => e.scene));
  });

  it("falls back to a plain trophy and plain headings without WebGL or scrolling", () => {
    renderWithProviders(
      <>
        <SectionHeading title="From A to B" description="x" />
        <AwardMoment label="Celebrate" />
      </>,
    );
    expect(screen.getByRole("heading", { name: "From A to B" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Celebrate" }).querySelector("svg")).toBeInTheDocument();
  });
});
