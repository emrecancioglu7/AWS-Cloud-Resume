import { expect, it } from "vitest";
import { uiText } from "../i18n/ui";
import { DEPARTMENTS, formatMinutes, HOURS_AFTER, HOURS_BEFORE, HOURS_SAVED, PROJECTS } from "./timeSaved";

it("the yearly total fits the hours before and after, and the note states its basis", () => {
  expect(Math.abs(HOURS_BEFORE - HOURS_AFTER - HOURS_SAVED)).toBeLessThan(50);
  for (const { platform } of [uiText.en, uiText.tr]) {
    for (const count of [PROJECTS, DEPARTMENTS]) expect(platform.note).toContain(String(count));
    for (const total of platform.totals) expect(total).toContain("{n}");
  }
});

it("writes times the way people say them", () => {
  expect([0, 1.5, 60, 165, 405, 3285].map((m) => formatMinutes(m, "tr"))).toEqual(["otomatik", "1,5 dk", "60 dk", "2 sa 45 dk", "6 sa 45 dk", "55 sa"]);
  expect(formatMinutes(136, "en")).toBe("2 h 16 min");
});
