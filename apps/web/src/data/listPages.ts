import { projectPages, projectPath } from "./projectPages.ts";
import { publicationList, publicationPath } from "./publications.ts";
import { servicePages, servicePath } from "./servicePages.ts";
import { PROJECTS_UPDATED, PUBLICATIONS_UPDATED, SERVICES_UPDATED } from "./site.ts";

type Language = "en" | "tr";

// One page that lists all services, projects or publications, above their own pages. Each entry's title and
// summary come from the data of its page, so a new service, project or paper joins by itself.
export type ListId = "services" | "projects" | "publications";
export type ListPageText = { path: string; title: string; intro: string };
/** `hash` = the section of the home page about the same subject */
export type ListPage = { id: ListId; hash: string; updated: string } & Record<Language, ListPageText>;

export const listPages: readonly ListPage[] = [
  {
    id: "services",
    hash: "#services",
    updated: SERVICES_UPDATED,
    en: {
      path: "/services",
      title: "Services for Manufacturing Plants",
      intro: "OT digitalization with a Unified Namespace, applied AI, computer vision for workplace safety, energy analytics and custom software for manufacturing plants.",
    },
    tr: {
      path: "/tr/hizmetler",
      title: "Üretim Tesisleri için Hizmetler",
      intro: "Üretim tesisleri için Unified Namespace ile OT dijitalleşmesi, yapay zeka, bilgisayarlı görü ile iş güvenliği, enerji analitiği ve özel yazılım hizmetleri.",
    },
  },
  {
    id: "projects",
    hash: "#platform",
    updated: PROJECTS_UPDATED,
    en: {
      path: "/projects",
      title: "Industrial Digitalization & AI Projects",
      intro: "Selected projects from the factory platform in detail: how each system works, which design decisions were made and what it contributes to the plant.",
    },
    tr: {
      path: "/tr/projeler",
      title: "Endüstriyel Dijitalleşme ve Yapay Zeka Projeleri",
      intro: "Fabrika platformundan seçilmiş projelerin ayrıntıları: her sistemin nasıl çalıştığı, alınan tasarım kararları ve tesise katkısı.",
    },
  },
  {
    id: "publications",
    hash: "#publications",
    updated: PUBLICATIONS_UPDATED,
    en: {
      path: "/publications",
      title: "Scientific Publications",
      intro: "Journal articles and conference papers on energy forecasting, Unified Namespace, fault detection and biomedical signals, with abstracts and references.",
    },
    tr: {
      path: "/tr/yayinlar",
      title: "Bilimsel Yayınlar",
      intro: "Enerji tahmini, Unified Namespace, arıza tespiti ve biyomedikal sinyaller üzerine dergi makaleleri ve bildiriler, özetleri ve künyeleriyle.",
    },
  },
];

export function listPage(id: ListId) {
  return listPages.find((page) => page.id === id)!;
}

/** The list page at an address, and the language of that address */
export function listAt(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  for (const page of listPages) {
    for (const lang of ["en", "tr"] as const) if (page[lang].path === path) return { page, lang };
  }
  return null;
}

type Content = {
  services: readonly { icon: string; title: string; description: string }[];
  publications: readonly { slug: string; topic: string }[];
};

/** What a list page shows, in the language of `content` */
export function listEntries(id: ListId, lang: Language, content: Content): { to: string; title: string; text: string; note?: string }[] {
  if (id === "services") {
    return servicePages.map((page) => {
      const { title, description } = content.services.find(({ icon }) => icon === page.icon)!;
      return { to: servicePath(page, lang), title, text: description };
    });
  }
  if (id === "projects") return projectPages.map((page) => ({ to: projectPath(page, lang), title: page[lang].seoTitle, text: page[lang].intro }));
  return publicationList.map((p) => ({
    to: publicationPath(p.slug),
    title: lang === "en" ? (p.titleEn ?? p.title) : p.title,
    text: content.publications.find(({ slug }) => slug === p.slug)!.topic,
    note: `${p.venue}, ${p.date.slice(0, 4)}`,
  }));
}
