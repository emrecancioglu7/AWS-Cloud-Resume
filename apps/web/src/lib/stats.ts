import { articleAt, articleList } from "../data/articles";
import { listAt } from "../data/listPages";
import { projectAt } from "../data/projectPages";
import { publicationsBySlug } from "../data/publications";
import { serviceAt } from "../data/servicePages";
import { API_BASE_URL } from "./apiUrl";

// Visitor statistics for the owner (/admin). Only daily totals are kept: no cookie, no address, no identifier, and
// nothing about the visitor leaves the browser except the kind of site they came from (apps/api/src/routes/stats.ts).
export type StatEvent = "view" | "contact" | "pdf" | "linkedin";
export type StatSource = "google" | "bing" | "search" | "linkedin" | "github" | "ai" | "other" | "direct";

/** The home page's sections in their order; also listed in apps/api/src/routes/stats.ts */
export const SECTIONS = ["about", "approach", "layers", "platform", "security", "skills", "resume", "services", "faq", "contact"] as const;
export type StatSection = (typeof SECTIONS)[number];

const SITE_HOST = "emrecancioglu.com";
const OWNER_KEY = "no-stats";

/** Called in the admin panel: this browser is the owner's, so it no longer counts */
export function markAsOwner() {
  try {
    window.localStorage.setItem(OWNER_KEY, "1");
  } catch {
    // Storage can be unavailable (private mode); then the owner counts as a visitor.
  }
}

function isCounted() {
  if (window.location.hostname !== SITE_HOST || navigator.webdriver) return false;
  if (navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl) return false;
  try {
    return window.localStorage.getItem(OWNER_KEY) === null;
  } catch {
    return true;
  }
}

/** The address to count under. All unknown addresses are one entry. */
export function statPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const isKnown =
    path === "/" ||
    path === "/tr" ||
    path === articleList.path ||
    Boolean(listAt(path) || serviceAt(path) || projectAt(path) || articleAt(path)) ||
    publicationsBySlug.has(path.replace("/publications/", ""));
  return isKnown ? path : "/404";
}

const SOURCES: [RegExp, StatSource][] = [
  [/linkedin|lnkd\.in/, "linkedin"],
  [/chatgpt|openai|perplexity|gemini|copilot|claude/, "ai"],
  [/google/, "google"],
  [/bing/, "bing"],
  [/duckduckgo|yandex|yahoo|ecosia|brave/, "search"],
  [/github/, "github"],
];

/** Where a visit came from; undefined if the page was opened from this site or reloaded, which is no new visit. */
export function sourceOf(referrer: string, search: string, pathname: string, isReload: boolean): StatSource | undefined {
  if (isReload) return undefined;
  const campaign = new URLSearchParams(search).get("utm_source")?.toLowerCase();
  let host = "";
  try {
    host = new URL(referrer).hostname;
  } catch {
    // No referrer
  }
  // index.html sends returning Turkish visitors from "/" to "/tr", which hides where they came from
  if (host === SITE_HOST) return pathname === "/tr" ? "direct" : undefined;
  const origin = campaign || host;
  if (!origin) return "direct";
  return SOURCES.find(([pattern]) => pattern.test(origin))?.[1] ?? "other";
}

function send(event: StatEvent | "sections", path: string, details: { source?: StatSource; sections?: string[] } = {}) {
  // no-cors with a plain text body: one request without a preflight; the answer is not needed.
  void fetch(`${API_BASE_URL}/hits`, { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, body: JSON.stringify({ event, path, ...details }) }).catch(() => {});
}

let hasLanded = false;

export function countView(pathname: string) {
  if (!isCounted()) return;
  const navigation = performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined;
  const source = hasLanded ? undefined : sourceOf(document.referrer, window.location.search, pathname, navigation?.type === "reload");
  hasLanded = true;
  send("view", statPath(pathname), { source });
}

/** What a click on a link means for the statistics, if anything */
export function eventOf(href: string): StatEvent | undefined {
  if (href.startsWith("mailto:")) return "contact";
  if (/\/pdf\/[^/]+\.pdf$/.test(href)) return "pdf";
  if (href.includes("linkedin.com/in/")) return "linkedin";
  return undefined;
}

export function countClick(target: EventTarget | null) {
  const link = target instanceof Element ? target.closest("a[href]") : null;
  const event = link && eventOf((link as HTMLAnchorElement).href);
  if (event && isCounted()) send(event, statPath(window.location.pathname));
}

const READING_MS = 1000;

/** Notes which sections of the home page were in the middle of the window for a moment, so that jumping past one does
    not count, and sends them together when the visitor leaves or hides the page. Returns the clean-up. */
export function countSections(pathname: string) {
  if (!isCounted()) return undefined;
  let unsent = ["home"];
  const timers = new Map<Element, ReturnType<typeof setTimeout>>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        clearTimeout(timers.get(target));
        if (!isIntersecting) continue;
        const note = () => {
          unsent.push(target.id);
          observer.unobserve(target);
        };
        timers.set(target, setTimeout(note, READING_MS));
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const id of SECTIONS) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }

  const flush = () => {
    if (unsent.length > 0) send("sections", statPath(pathname), { sections: unsent });
    unsent = [];
  };
  const onHide = () => {
    if (document.visibilityState === "hidden") flush();
  };
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", flush);
  return () => {
    observer.disconnect();
    timers.forEach(clearTimeout);
    document.removeEventListener("visibilitychange", onHide);
    window.removeEventListener("pagehide", flush);
    flush();
  };
}
