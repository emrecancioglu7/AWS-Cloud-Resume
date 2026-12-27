import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { countView, eventOf, SECTIONS, sourceOf, statPath } from "./stats";

describe("statPath", () => {
  it.each(["/", "/tr", "/services", "/tr/hizmetler", "/tr/yazilar", "/articles", "/articles/what-is-oee"])("knows %s", (path) => expect(statPath(path)).toBe(path));
  it("ignores a slash at the end", () => expect(statPath("/tr/")).toBe("/tr"));
  it("puts unknown addresses together", () => expect(statPath("/wp-login.php")).toBe("/404"));
});

describe("sourceOf", () => {
  it.each([
    ["https://www.google.com/", "", "/", "google"],
    ["https://www.linkedin.com/feed", "", "/", "linkedin"],
    ["https://chatgpt.com/", "", "/", "ai"],
    ["https://gemini.google.com/", "", "/", "ai"],
    ["", "?utm_source=chatgpt.com", "/", "ai"],
    ["https://duckduckgo.com/", "", "/", "search"],
    ["https://example.org/", "", "/", "other"],
    ["", "", "/", "direct"],
    ["https://emrecancioglu.com/", "", "/tr", "direct"],
    ["https://emrecancioglu.com/", "", "/services", undefined],
  ])("referrer %s with %s on %s is %s", (referrer, search, path, source) => expect(sourceOf(referrer, search, path, false)).toBe(source));
  it("does not count a reload as a visit", () => expect(sourceOf("https://www.google.com/", "", "/", true)).toBeUndefined());
});

describe("eventOf", () => {
  it.each([
    ["mailto:a@example.com?subject=x", "contact"],
    ["https://emrecancioglu.com/pdf/Resume_EmreCANCIOGLU.pdf", "pdf"],
    ["https://www.linkedin.com/in/someone", "linkedin"],
    ["https://emrecancioglu.com/services", undefined],
  ])("%s is %s", (href, event) => expect(eventOf(href)).toBe(event));
});

describe("countView", () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response()));
  beforeEach(() => void vi.stubGlobal("fetch", fetchMock));
  afterEach(() => void vi.unstubAllGlobals());

  it("sends nothing from any other host, such as localhost", () => {
    countView("/");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("SECTIONS", () => {
  it("lists the home page's sections in their order", () => {
    const home = readFileSync("src/pages/Home.tsx", "utf8");
    const onPage = [...home.matchAll(/^ {8}<(\w+) \/>/gm)].map(([, name]) => name.toLowerCase());
    expect(onPage).toEqual([...SECTIONS]);
  });

  it("matches the list of the API", () => {
    const api = readFileSync("../api/src/routes/stats.ts", "utf8");
    expect(api).toContain(`const SECTIONS = ${JSON.stringify(["home", ...SECTIONS]).replaceAll(",", ", ")};`);
  });
});
