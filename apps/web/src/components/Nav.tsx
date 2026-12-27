import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Boxes, FileText, Home, Languages, Layers, Mail, Menu, Moon, ShieldCheck, Sun, User, Waypoints, Wrench, X } from "lucide-react";
import { uiText } from "../i18n/ui";
import { langPath, pathInLanguage, storeLanguage, useLanguage } from "../i18n/LanguageContext";
import { useTheme } from "../theme/ThemeContext";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { focusRingInset } from "../styles/focusRing";

const icons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  home: Home,
  user: User,
  method: Waypoints,
  projects: Boxes,
  shield: ShieldCheck,
  skills: Wrench,
  file: FileText,
  stack: Layers,
  mail: Mail,
};

// A page of its own belongs to the section that leads to it
const PAGE_SECTIONS: [RegExp, string][] = [
  [/^(\/tr\/projeler|\/projects)(\/|$)/, "platform"],
  [/^(\/tr\/hizmetler|\/services)(\/|$)/, "services"],
  [/^(\/tr\/yazilar|\/articles)(\/|$)/, "approach"],
  [/^(\/tr\/yayinlar|\/publications)(\/|$)/, "resume"],
];

const sectionIds = uiText.en.nav.links.map((l) => l.href.slice(1));

// A row in the drawer on phones; on wide screens the name stands under its icon
const itemClass = "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors active:scale-95 lg:flex-col lg:gap-0.5 lg:px-0.5 lg:py-1.5 lg:text-center lg:text-[0.6875rem] lg:leading-tight";

export function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const otherLang = lang === "en" ? "tr" : "en";
  const ui = uiText[lang];
  const homePath = langPath(lang);
  const isHome = pathname === homePath;
  const spiedId = useScrollSpy(sectionIds, pathname);
  const activeId = isHome ? spiedId : PAGE_SECTIONS.find(([pattern]) => pattern.test(pathname))?.[1];

  useEffect(() => {
    if (!isHome) return;
    window.history.replaceState(null, "", `#${activeId}`);
  }, [activeId, isHome]);

  const links = ui.nav.links.map((link) => {
    const Icon = icons[link.icon];
    const isActive = activeId === link.href.slice(1);
    const content = (
      <>
        {isActive && (
          <motion.div
            layoutId="nav-active-pill"
            className="absolute inset-0 rounded-lg bg-(--color-accent-soft)"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
        )}
        <Icon size={20} className={`relative z-10 shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : ""}`} />
        <span className="relative z-10">{link.label}</span>
      </>
    );
    const className = `relative ${itemClass} ${
      isActive ? "text-(--color-accent)" : "text-(--color-text-muted) hover:bg-(--color-surface-2) hover:text-(--color-text)"
    } ${focusRingInset}`;

    return isHome ? (
      <a key={link.href} href={link.href} aria-current={isActive || undefined} className={className} onClick={() => setOpen(false)}>
        {content}
      </a>
    ) : (
      <Link key={link.href} to={{ pathname: homePath, hash: link.href }} aria-current={isActive || undefined} className={className} onClick={() => setOpen(false)}>
        {content}
      </Link>
    );
  });

  return (
    <>
      <button
        aria-label={ui.nav.toggleMenu}
        onClick={() => setOpen((v) => !v)}
        className={`fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-lg border border-(--color-border) bg-(--color-surface) text-(--color-text) transition-transform active:scale-90 lg:hidden ${focusRingInset}`}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between gap-6 overflow-x-hidden overflow-y-auto border-r border-(--color-border) bg-(--color-surface) p-4 transition-transform duration-300 ease-in-out lg:w-24 lg:translate-x-0 lg:gap-3 lg:px-2 lg:[@media(max-height:680px)]:gap-1 lg:[@media(max-height:680px)]:py-1.5 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <Link to={homePath} className={`mb-8 flex items-center gap-3 rounded-lg px-0.5 lg:mb-4 lg:justify-center ${focusRingInset}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--color-accent-soft) text-sm font-bold text-(--color-accent)">
              EÇ
            </span>
            <span className="font-heading text-lg font-semibold text-(--color-text) lg:sr-only">Emre Çancıoğlu</span>
          </Link>
          <nav className="flex flex-col gap-1">{links}</nav>
        </div>

        <div className="flex flex-col gap-1">
          {/* A real link, so that search engines get from one language to the other */}
          <Link
            to={pathInLanguage(pathname, otherLang)}
            hrefLang={otherLang}
            aria-label={`${lang === "en" ? "Türkçe" : "English"} (${ui.nav.switchLanguage})`}
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              // Opened in a new tab: only remember the choice, or "/" would lead back to "/tr"
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return storeLanguage(otherLang);
              e.preventDefault(); // setLang keeps the place on the page
              setLang(otherLang);
              if (e.detail !== 0) e.currentTarget.blur();
            }}
            onAuxClick={(e) => e.button === 1 && storeLanguage(otherLang)}
            className={`${itemClass} cursor-pointer text-(--color-text-muted) hover:bg-(--color-surface-2) hover:text-(--color-text) ${focusRingInset}`}
          >
            <Languages size={20} className="shrink-0" />
            <span>{lang === "en" ? "Türkçe" : "English"}</span>
          </Link>

          <button
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              toggleTheme({ x: e.clientX, y: e.clientY });
              if (e.detail !== 0) e.currentTarget.blur();
            }}
            className={`${itemClass} cursor-pointer text-(--color-text-muted) hover:bg-(--color-surface-2) hover:text-(--color-text) ${focusRingInset}`}
          >
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                {theme === "dark" ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Sun size={20} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Moon size={20} />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span>{theme === "dark" ? ui.nav.lightMode : ui.nav.darkMode}</span>
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
