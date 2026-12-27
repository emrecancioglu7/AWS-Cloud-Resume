import { describe, expect, it } from "vitest";
// @ts-expect-error a plain script without types
import { isOldRecord } from "../scripts/delete-old-data.mjs";

describe("delete-old-data", () => {
  it.each(["FUND#AAA", "STATEMENT#1", "BUDGET", "BANK_LIMIT", "CATEGORY_OVERRIDE"])("deletes %s", (pk) => expect(isOldRecord(pk)).toBe(true));
  it.each(["FUND#", "STATS", "BUDGETS", "STATEMENT#", ""])("keeps %s", (pk) => expect(isOldRecord(pk)).toBe(false));
});
