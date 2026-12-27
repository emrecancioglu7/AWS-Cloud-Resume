import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { articleAt, articleList, articleListAt, articlePath } from "../data/articles";
import { listAt, listPage } from "../data/listPages";
import { projectAt, projectPath } from "../data/projectPages";
import { serviceAt, servicePath } from "../data/servicePages";

export type Language = "en" | "tr";

const LanguageContext = createContext<{ lang: Language; toggleLang: () => void; setLang: (lang: Language) => void } | null>(null);

// Only written on an explicit language switch — index.html's inline script reads it to send a
// returning visitor who picked Turkish from "/" to "/tr" before first paint.
const STORAGE_KEY = "lang";

export function langPath(lang: Language) {
  return lang === "tr" ? "/tr" : "/";
}

/** The address of the same page in the other language, or the nearest page to it */
export function pathInLanguage(pathname: string, lang: Language) {
  const list = listAt(pathname);
  if (list) return list.page[lang].path;
  const service = serviceAt(pathname);
  if (service) return servicePath(service.page, lang);
  const project = projectAt(pathname);
  if (project) return projectPath(project.page, lang);
  const article = articleAt(pathname);
  if (article) return articlePath(article.article, lang);
  if (articleListAt(pathname)) return articleList[lang].path;
  // The page of a single publication exists only once, under an English address
  if (pathname.startsWith("/publications/")) return lang === "tr" ? listPage("publications").tr.path : pathname;
  return langPath(lang);
}

export function storeLanguage(lang: Language) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage can be unavailable (private mode) — the URL still carries the language.
  }
}

// The public pages carry their language in the URL ("/" = English, "/tr" = Turkish) so each
// language is a separately crawlable, prerendered page. Other routes (/admin) have no language
// in the URL and fall back to the last explicit choice.
function langFromPath(pathname: string): Language | null {
  if (pathname === "/tr" || pathname.startsWith("/tr/")) return "tr";
  if (pathname === "/" || /^\/(services|projects|articles)\//.test(pathname) || articleListAt(pathname)) return "en";
  // The list of publications has a Turkish counterpart, the page of a single publication does not
  if (listAt(pathname)) return "en";
  return null;
}

function readStoredLanguage(): Language | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "en" || stored === "tr" ? stored : null;
  } catch {
    return null;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [fallbackLang, setFallbackLang] = useState<Language>(() => readStoredLanguage() ?? "en");
  const urlLang = langFromPath(pathname);
  const lang = urlLang ?? fallbackLang;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Language) => {
    storeLanguage(next);
    setFallbackLang(next);
    // window.location.hash rather than useLocation's: Nav's scroll-spy updates the hash via
    // history.replaceState, which the router doesn't observe.
    if (urlLang !== null && next !== urlLang) navigate({ pathname: pathInLanguage(pathname, next), hash: window.location.hash });
  };

  const toggleLang = () => setLang(lang === "en" ? "tr" : "en");

  return <LanguageContext.Provider value={{ lang, toggleLang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
