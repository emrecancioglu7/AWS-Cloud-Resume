// Build-time SEO output, generated from the same content files the page renders so the metadata
// can never drift from the visible resume. Used by scripts/prerender.mjs (via entry-server.tsx)
// for the production HTML/sitemap/llms.txt, and by vite.config.ts to fill the head in dev.
import * as en from "../data/content.en.ts";
import * as tr from "../data/content.tr.ts";
import { LAST_UPDATED, PROJECTS_UPDATED, PUBLICATIONS_UPDATED, RESUME_PDF_UPDATED, SERVICES_UPDATED, SITE_URL } from "../data/site.ts";
import { articleAt, articleList, articleListAt, articlePath, articles, type Article } from "../data/articles.ts";
import { articleTexts, type ArticleBlock } from "../data/articleTexts.ts";
import { listAt, listEntries, listPage, listPages, type ListPage } from "../data/listPages.ts";
import { projectAt, projectPages, projectPath, type ProjectPage } from "../data/projectPages.ts";
import { serviceAt, servicePages, servicePath, type ServicePage } from "../data/servicePages.ts";
import { uiText } from "../i18n/ui.ts";
import { citation, LICENSE_URLS, mscThesis, pageRange, publicationList, publicationPath, publicationsBySlug, type Publication } from "../data/publications.ts";

const content = { en, tr };
// Declared locally rather than imported from LanguageContext: vite.config.ts imports this file,
// and pulling a .tsx React module into the Node-side typecheck would break it.
type Language = keyof typeof content;
const languages: Language[] = ["en", "tr"];
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function pagePath(lang: Language) {
  return lang === "tr" ? "/tr" : "/";
}

export function pageUrl(lang: Language) {
  return `${SITE_URL}${pagePath(lang)}`;
}

// What scripts/check-prerender.mjs expects to find in each prerendered page — derived from the
// content files so the check follows the resume instead of hardcoding it.
export function pageFacts(lang: Language) {
  const c = content[lang];
  return {
    lang,
    url: pageUrl(lang),
    alternates: languages.map(pageUrl),
    requiredText: [c.profile.name, c.experience[0].title, c.experience[c.experience.length - 1].title, c.education[0].title],
    resumePdfUrl: c.profile.resumePdfUrl,
  };
}

export function publicationUrl(slug: string) {
  return `${SITE_URL}${publicationPath(slug)}`;
}

export const publicationSlugs = publicationList.map((p) => p.slug);

function getPublication(slug: string) {
  const p = publicationsBySlug.get(slug);
  if (!p) throw new Error(`Unknown publication slug "${slug}"`);
  return p;
}

// Same idea as pageFacts, for a /publications/<slug> page.
export function publicationFacts(slug: string) {
  const p = getPublication(slug);
  return {
    lang: "en",
    url: publicationUrl(slug),
    alternates: [] as string[],
    requiredText: [p.title, "Emre Çancıoğlu"],
    requiredTypes: ["ScholarlyArticle", "Person"],
    requiredMeta: ["citation_title", "citation_author", "citation_publication_date"],
    minTextChars: 300,
  };
}

export function serviceUrl(page: ServicePage, lang: Language) {
  return `${SITE_URL}${servicePath(page, lang)}`;
}

export const serviceAddresses = servicePages.flatMap((page) => languages.map((lang) => servicePath(page, lang)));

function getService(path: string) {
  const found = serviceAt(path);
  if (!found) throw new Error(`No service page at "${path}"`);
  const { page, lang } = found;
  return { page, lang, text: page[lang], service: content[lang].services.find((s) => s.icon === page.icon)! };
}

// Same idea as pageFacts, for a service page.
export function serviceFacts(path: string) {
  const { page, lang, text, service } = getService(path);
  return {
    lang,
    url: serviceUrl(page, lang),
    alternates: languages.map((l) => serviceUrl(page, l)),
    requiredText: [service.title, text.intro, ...text.questions.map((q) => q.answer)],
    requiredTypes: ["Service", "FAQPage", "BreadcrumbList", "Person"],
    minTextChars: 1500,
  };
}

export function projectUrl(page: ProjectPage, lang: Language) {
  return `${SITE_URL}${projectPath(page, lang)}`;
}

export const projectAddresses = projectPages.flatMap((page) => languages.map((lang) => projectPath(page, lang)));

function getProject(path: string) {
  const found = projectAt(path);
  if (!found) throw new Error(`No project page at "${path}"`);
  const { page, lang } = found;
  const modules = uiText[lang].platform.groups.flatMap((g) => [...g.modules]);
  return { page, lang, text: page[lang], name: modules.find((m) => m.id === page.id)!.name };
}

// Same idea as pageFacts, for a project page.
export function projectFacts(path: string) {
  const { page, lang, text, name } = getProject(path);
  return {
    lang,
    url: projectUrl(page, lang),
    alternates: languages.map((l) => projectUrl(page, l)),
    requiredText: [name, text.intro, ...text.questions.map((q) => q.answer)],
    requiredTypes: ["CreativeWork", "FAQPage", "BreadcrumbList", "Person"],
    minTextChars: 1200,
  };
}

export function listUrl(page: ListPage, lang: Language) {
  return `${SITE_URL}${page[lang].path}`;
}

export const listAddresses = listPages.flatMap((page) => languages.map((lang) => page[lang].path));

function getList(path: string) {
  const found = listAt(path);
  if (!found) throw new Error(`No list page at "${path}"`);
  const { page, lang } = found;
  return { page, lang, entries: listEntries(page.id, lang, content[lang]) };
}

// Same idea as pageFacts, for a list page.
export function listFacts(path: string) {
  const { page, lang, entries } = getList(path);
  return {
    lang,
    url: listUrl(page, lang),
    alternates: languages.map((l) => listUrl(page, l)),
    requiredText: [page[lang].title, page[lang].intro, ...entries.map((entry) => entry.title)],
    requiredTypes: ["CollectionPage", "BreadcrumbList", "Person"],
    minTextChars: 700,
  };
}

function articleListUrl(lang: Language) {
  return `${SITE_URL}${articleList[lang].path}`;
}

export function articleUrl(article: Article, lang: Language) {
  return `${SITE_URL}${articlePath(article, lang)}`;
}

/** Share image, made by `npm run article-images` */
export function articleImage(article: Article, lang: Language) {
  return `${SITE_URL}/og/${article[lang].slug}.png`;
}

/** The lists of articles and the articles, in both languages */
export const articleAddresses = languages.flatMap((lang) => [articleList[lang].path, ...articles.map((article) => articlePath(article, lang))]);

/** The article at an address; `article` is null for the list of them */
function getArticle(path: string) {
  const listLang = articleListAt(path);
  if (listLang) return { article: null, lang: listLang };
  const found = articleAt(path);
  if (!found) throw new Error(`No article at ${path}`);
  return found;
}

// Same idea as pageFacts, for an article or the list of them.
export function articleFacts(path: string) {
  const { article, lang } = getArticle(path);
  if (!article) {
    return {
      lang,
      url: articleListUrl(lang),
      alternates: languages.map(articleListUrl),
      requiredText: [articleList[lang].title, ...articles.map((a) => a[lang].title)],
      requiredTypes: ["CollectionPage", "BreadcrumbList", "Person"],
      minTextChars: 300,
    };
  }
  const { sections, questions } = articleTexts[lang][article.id];
  return {
    lang,
    url: articleUrl(article, lang),
    alternates: languages.map((l) => articleUrl(article, l)),
    requiredText: [article[lang].title, ...sections.map(({ title }) => title), ...questions.map((q) => q.answer)],
    requiredTypes: ["Article", "FAQPage", "BreadcrumbList", "Person"],
    minTextChars: 3000,
  };
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unique<T>(items: readonly T[]) {
  return [...new Set(items)];
}

export function buildJsonLd(lang: Language) {
  const c = content[lang];
  const url = pageUrl(lang);
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: c.profile.name,
    alternateName: ["Emre Cancioglu", "Emre ÇANCIOĞLU", "Emre CANCIOGLU"],
    givenName: "Emre",
    familyName: "Çancıoğlu",
    jobTitle: c.experience[0].title,
    description: c.profile.shortBio,
    url: `${SITE_URL}/`,
    image: { "@type": "ImageObject", url: `${SITE_URL}/img/profile-img.jpg`, width: 460, height: 543 },
    email: `mailto:${c.profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "İzmir", addressCountry: "TR" },
    worksFor: { "@type": "Organization", name: c.seo.employer },
    alumniOf: { "@type": "CollegeOrUniversity", name: c.seo.university, url: "https://www.ikcu.edu.tr" },
    knowsAbout: unique(c.skillCategories.filter((cat) => cat.skills.length > 2).flatMap((cat) => cat.skills)),
    knowsLanguage: [
      { "@type": "Language", name: lang === "tr" ? "Türkçe" : "Turkish", alternateName: "tr" },
      { "@type": "Language", name: lang === "tr" ? "İngilizce" : "English", alternateName: "en" },
    ],
    award: c.awards.flatMap((a) => a.items.map((item) => `${item} — ${a.title} (${a.date})`)),
    hasCredential: [
      ...c.education.map((ed) => ({
        "@type": "EducationalOccupationalCredential",
        name: ed.title,
        credentialCategory: "degree",
        recognizedBy: { "@type": "CollegeOrUniversity", name: c.seo.university },
      })),
      ...c.certifications.map((cert) => ({
        "@type": "EducationalOccupationalCredential",
        name: cert.title,
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: cert.issuer },
      })),
    ],
    makesOffer: c.services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.title, description: service.description, url: serviceUrl(servicePages.find((page) => page.icon === service.icon)!, lang) },
    })),
    sameAs: Object.values(c.profile.social),
  };

  const articles = publicationList.map(scholarlyArticle);
  const thesis = {
    "@type": "Thesis",
    "@id": `${SITE_URL}/#msc-thesis`,
    name: mscThesis.title,
    alternateName: [mscThesis.titleTr, c.education[0].thesis],
    author: { "@id": PERSON_ID },
    contributor: { "@type": "Person", name: mscThesis.advisor.name, sameAs: `https://orcid.org/${mscThesis.advisor.orcid}` },
    datePublished: mscThesis.year,
    inSupportOf: c.education[0].title,
    sourceOrganization: { "@type": "CollegeOrUniversity", name: mscThesis.institution },
    url: mscThesis.url,
    inLanguage: "en",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: c.profile.name,
        inLanguage: languages,
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#profilepage`,
        url,
        name: c.seo.title,
        description: c.seo.description,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
        dateModified: LAST_UPDATED,
        mainEntity: { "@id": PERSON_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        mainEntity: c.faq.map(questionNode),
      },
      person,
      ...articles,
      thesis,
    ],
  };
}

function questionNode({ question, answer }: { question: string; answer: string }) {
  return { "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } };
}

// Full ScholarlyArticle for one publication; the resume pages embed all five, each publication
// page embeds its own. Co-authors with a known ORCID get it as their identifier.
function scholarlyArticle(p: Publication) {
  const isJournal = p.kind === "journal";
  return {
    "@type": "ScholarlyArticle",
    "@id": `${publicationUrl(p.slug)}#article`,
    url: publicationUrl(p.slug),
    headline: p.title,
    name: p.title,
    ...(p.titleEn ? { alternativeHeadline: p.titleEn } : {}),
    inLanguage: p.language,
    author: p.authors.map((a) =>
      a.self ? { "@id": PERSON_ID } : { "@type": "Person", name: a.name, ...(a.orcid ? { sameAs: `https://orcid.org/${a.orcid}` } : {}) },
    ),
    datePublished: p.date.replace(/\//g, "-"),
    ...(pageRange(p) ? { pagination: pageRange(p) } : {}),
    ...(p.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: p.doi }, sameAs: `https://doi.org/${p.doi}` } : {}),
    isPartOf: isJournal
      ? {
          "@type": p.volume ? "PublicationVolume" : "PublicationIssue",
          ...(p.volume ? { volumeNumber: p.volume } : { issueNumber: p.issue }),
          isPartOf: { "@type": "Periodical", name: p.venue },
        }
      : { "@type": "Book", name: p.venue, ...(p.isbn ? { isbn: p.isbn } : {}), ...(p.publisher ? { publisher: { "@type": "Organization", name: p.publisher } } : {}) },
    ...(p.abstractEn || p.abstractTr ? { abstract: p.abstractEn ?? p.abstractTr } : {}),
    keywords: p.keywords.join(", "),
    ...(p.license ? { license: LICENSE_URLS[p.license] } : {}),
  };
}

// Head for /publications/<slug>: standard meta plus the Google Scholar citation_* tags
// (https://scholar.google.com/intl/en/scholar/inclusion.html#indexing).
export function buildPublicationHead(slug: string) {
  const p = getPublication(slug);
  const url = publicationUrl(slug);
  const title = escapeAttr(`${p.titleEn ?? p.title} | Emre Çancıoğlu`);
  const description = escapeAttr(truncate(p.abstractEn ?? p.abstractTr ?? p.title, 160));
  const image = `${SITE_URL}${en.seo.ogImage}`;
  const cite = (name: string, value: string | undefined) => (value ? [`<meta name="${name}" content="${escapeAttr(value)}" />`] : []);
  // The article names its author only by @id, so the page needs the person as well
  const orcid = p.authors.find((a) => a.self)?.orcid;
  const person = { ...personNode("en"), ...(orcid ? { sameAs: `https://orcid.org/${orcid}` } : {}) };
  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": [scholarlyArticle(p), person] }).replace(/</g, "\\u003c");

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="author" content="${escapeAttr(p.authors.map((a) => a.name).join(", "))}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${url}" />`,
    ...cite("citation_title", p.title),
    ...p.authors.flatMap((a) => cite("citation_author", a.name)),
    ...cite("citation_publication_date", p.date),
    ...cite(p.kind === "journal" ? "citation_journal_title" : "citation_conference_title", p.venue),
    ...cite("citation_volume", p.volume),
    ...cite("citation_issue", p.issue),
    ...cite("citation_firstpage", p.firstPage),
    ...cite("citation_lastpage", p.lastPage),
    ...cite("citation_doi", p.doi),
    ...cite("citation_publisher", p.publisher),
    ...cite("citation_isbn", p.isbn),
    ...cite("citation_language", p.language),
    ...cite("citation_keywords", p.keywords.join("; ")),
    ...cite("citation_abstract_html_url", url),
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="Emre Çancıoğlu" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n    ");
}

function breadcrumb(crumbs: readonly { name: string; item: string }[]) {
  return { "@type": "BreadcrumbList", itemListElement: crumbs.map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })) };
}

function listCrumb(id: ListPage["id"], lang: Language) {
  const page = listPage(id);
  return { name: page[lang].title, item: listUrl(page, lang) };
}

function personNode(lang: Language) {
  const { profile, experience } = content[lang];
  return { "@type": "Person", "@id": PERSON_ID, name: profile.name, jobTitle: experience[0].title, url: `${SITE_URL}/` };
}

// What the pages of services and projects have in common: their questions, their place in the site and the person
function detailNodes(lang: Language, url: string, name: string, parent: { name: string; item: string }, questions: readonly { question: string; answer: string }[], updated: string) {
  return [
    { "@type": "FAQPage", "@id": `${url}#faq`, url, inLanguage: lang, isPartOf: { "@id": WEBSITE_ID }, dateModified: updated, mainEntity: questions.map(questionNode) },
    breadcrumb([
      { name: content[lang].profile.name, item: pageUrl(lang) },
      parent,
      { name, item: url },
    ]),
    personNode(lang),
  ];
}

export function buildServiceJsonLd(path: string) {
  const { page, lang, text, service } = getService(path);
  const url = serviceUrl(page, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", "@id": `${url}#service`, url, name: service.title, serviceType: service.title, description: text.intro, provider: { "@id": PERSON_ID } },
      ...detailNodes(lang, url, service.title, listCrumb("services", lang), text.questions, SERVICES_UPDATED),
    ],
  };
}

export function buildProjectJsonLd(path: string) {
  const { page, lang, text, name } = getProject(path);
  const url = projectUrl(page, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      // Contributor, not creator: some of the projects are the work of a team
      { "@type": "CreativeWork", "@id": `${url}#project`, url, name, headline: text.seoTitle, description: text.intro, inLanguage: lang, contributor: { "@id": PERSON_ID } },
      ...detailNodes(lang, url, name, listCrumb("projects", lang), text.questions, PROJECTS_UPDATED),
    ],
  };
}

export function buildListJsonLd(path: string) {
  const { page, lang, entries } = getList(path);
  const url = listUrl(page, lang);
  const { title, intro } = page[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#list`,
        url,
        name: title,
        description: intro,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
        dateModified: page.updated,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: entries.length,
          itemListElement: entries.map((entry, i) => ({ "@type": "ListItem", position: i + 1, name: entry.title, url: `${SITE_URL}${entry.to}` })),
        },
      },
      breadcrumb([
        { name: content[lang].profile.name, item: pageUrl(lang) },
        { name: title, item: url },
      ]),
      personNode(lang),
    ],
  };
}

export function buildArticleJsonLd(path: string) {
  const { article, lang } = getArticle(path);
  const { title, intro } = articleList[lang];
  const parent = { name: title, item: articleListUrl(lang) };
  if (!article) {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${parent.item}#list`,
          url: parent.item,
          name: title,
          description: intro,
          inLanguage: lang,
          isPartOf: { "@id": WEBSITE_ID },
          mainEntity: { "@type": "ItemList", numberOfItems: articles.length, itemListElement: articles.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a[lang].title, url: articleUrl(a, lang) })) },
        },
        breadcrumb([{ name: content[lang].profile.name, item: pageUrl(lang) }, parent]),
        personNode(lang),
      ],
    };
  }
  const url = articleUrl(article, lang);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: article[lang].title,
        description: article[lang].description,
        inLanguage: lang,
        datePublished: article.published,
        dateModified: article.updated,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        image: articleImage(article, lang),
        isPartOf: { "@id": WEBSITE_ID },
        ...(article.publication ? { citation: { "@id": `${publicationUrl(article.publication)}#article` } } : {}),
      },
      ...detailNodes(lang, url, article[lang].title, parent, articleTexts[lang][article.id].questions, article.updated),
    ],
  };
}

// Head for a page of its own that exists in both languages: `paths` are its addresses.
function detailHead(lang: Language, paths: Record<Language, string>, text: { seoTitle: string; intro: string }, jsonLd: object, article?: Article) {
  const { seo, profile } = content[lang];
  const url = `${SITE_URL}${paths[lang]}`;
  const title = escapeAttr(`${text.seoTitle} | ${profile.name}`);
  const description = escapeAttr(truncate(text.intro, 160));
  const image = article ? articleImage(article, lang) : `${SITE_URL}${seo.ogImage}`;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="author" content="${escapeAttr(profile.name)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${url}" />`,
    ...languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${paths[l]}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${paths.en}" />`,
    `<meta property="og:type" content="${article ? "article" : "website"}" />`,
    ...(article ? [`<meta property="article:published_time" content="${article.published}" />`, `<meta property="article:modified_time" content="${article.updated}" />`] : []),
    `<meta property="og:site_name" content="${escapeAttr(profile.name)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${seo.locale}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    ...(article ? [`<meta property="og:image:alt" content="${escapeAttr(article[lang].title)}" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");
}

export function buildServiceHead(path: string) {
  const { page, lang, text } = getService(path);
  return detailHead(lang, { en: servicePath(page, "en"), tr: servicePath(page, "tr") }, text, buildServiceJsonLd(path));
}

export function buildProjectHead(path: string) {
  const { page, lang, text } = getProject(path);
  return detailHead(lang, { en: projectPath(page, "en"), tr: projectPath(page, "tr") }, text, buildProjectJsonLd(path));
}

export function buildArticleHead(path: string) {
  const { article, lang } = getArticle(path);
  const paths = article ? { en: articlePath(article, "en"), tr: articlePath(article, "tr") } : { en: articleList.en.path, tr: articleList.tr.path };
  const text = article ? { seoTitle: article[lang].seoTitle, intro: article[lang].description } : { seoTitle: articleList[lang].title, intro: articleList[lang].intro };
  return detailHead(lang, paths, text, buildArticleJsonLd(path), article ?? undefined);
}

export function buildListHead(path: string) {
  const { page, lang } = getList(path);
  const { title, intro } = page[lang];
  return detailHead(lang, { en: page.en.path, tr: page.tr.path }, { seoTitle: title, intro }, buildListJsonLd(path));
}

// dist/404.html. Also what /admin gets from CloudFront below its known addresses, so it must load the app.
export function buildNotFoundHead() {
  return [`<title>${uiText.en.notFound.title} | Emre Çancıoğlu</title>`, `<meta name="robots" content="noindex" />`].join("\n    ");
}

export function buildHead(lang: Language) {
  const c = content[lang];
  const url = pageUrl(lang);
  const other: Language = lang === "en" ? "tr" : "en";
  const image = `${SITE_URL}${c.seo.ogImage}`;
  const title = escapeAttr(c.seo.title);
  const description = escapeAttr(c.seo.description);
  const imageAlt = escapeAttr(c.seo.ogImageAlt);
  // "<" escaped so no string inside the JSON can close the <script> tag early.
  const jsonLd = JSON.stringify(buildJsonLd(lang)).replace(/</g, "\\u003c");

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="author" content="${escapeAttr(c.profile.name)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${url}" />`,
    ...languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl("en")}" />`,
    ...Object.values(c.profile.social).map((href) => `<link rel="me" href="${href}" />`),
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:site_name" content="${escapeAttr(c.profile.name)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${c.seo.locale}" />`,
    `<meta property="og:locale:alternate" content="${content[other].seo.locale}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${imageAlt}" />`,
    `<meta property="profile:first_name" content="Emre" />`,
    `<meta property="profile:last_name" content="Çancıoğlu" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${imageAlt}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n    ");
}

export function buildSitemap() {
  const alternates = [
    ...languages.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l)}" />`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl("en")}" />`,
  ].join("\n");
  const pages = languages.map(
    (l) => `  <url>\n    <loc>${pageUrl(l)}</loc>\n    <lastmod>${LAST_UPDATED}</lastmod>\n${alternates}\n  </url>`,
  );
  const inBothLanguages = (urlIn: (lang: Language) => string, updated: string) =>
    languages.map((l) => {
      const links = [...languages.map((other) => [other, other] as const), ["x-default", "en"] as const];
      return `  <url>\n    <loc>${urlIn(l)}</loc>\n    <lastmod>${updated}</lastmod>\n${links.map(([code, to]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${urlIn(to)}" />`).join("\n")}\n  </url>`;
    });
  const lists = listPages.flatMap((page) => inBothLanguages((l) => listUrl(page, l), page.updated));
  const services = servicePages.flatMap((page) => inBothLanguages((l) => serviceUrl(page, l), SERVICES_UPDATED));
  const projects = projectPages.flatMap((page) => inBothLanguages((l) => projectUrl(page, l), PROJECTS_UPDATED));
  const newest = articles.map(({ updated }) => updated).sort().at(-1)!;
  const texts = [...inBothLanguages(articleListUrl, newest), ...articles.flatMap((a) => inBothLanguages((l) => articleUrl(a, l), a.updated))];
  const pdfs = languages.map((l) => `  <url>\n    <loc>${SITE_URL}${content[l].profile.resumePdfUrl}</loc>\n    <lastmod>${RESUME_PDF_UPDATED}</lastmod>\n  </url>`);
  const papers = publicationSlugs.map((slug) => `  <url>\n    <loc>${publicationUrl(slug)}</loc>\n    <lastmod>${PUBLICATIONS_UPDATED}</lastmod>\n  </url>`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...pages, ...lists, ...services, ...projects, ...texts, ...papers, ...pdfs].join("\n")}
</urlset>
`;
}

// llms.txt (https://llmstxt.org): a short, link-rich summary for AI assistants and answer engines.
export function buildLlmsTxt() {
  const c = content.en;
  return `# ${c.profile.name}

> ${c.profile.shortBio}

${c.profile.name} (also written "Emre Cancioglu") is a ${c.experience[0].title} at ${c.seo.employer} in Manisa, Türkiye, based in İzmir. ${c.highlights.map((h) => `${h.metric} ${h.label}`).join(" · ")}.

## Pages

- [Resume website (English)](${pageUrl("en")}): experience, projects, services, skills, awards, publications, certifications, education, frequently asked questions
- [Özgeçmiş (Türkçe)](${pageUrl("tr")}): the same resume in Turkish
${listPages.map((page) => `- [${page.en.title}](${listUrl(page, "en")}): ${page.en.intro}`).join("\n")}
- [Full resume as plain text](${SITE_URL}/llms-full.txt): the resume, services, projects and frequently asked questions in English, in Markdown

## Services

${c.services.map((s) => `- [${s.title}](${serviceUrl(servicePages.find((page) => page.icon === s.icon)!, "en")}): ${s.description}`).join("\n")}

## Projects

${uiText.en.platform.description.split(" Select")[0]}

${uiText.en.platform.groups.map((g) => `- [${g.name}](${pageUrl("en")}#platform): ${g.modules.map((m) => m.name).join(", ")}`).join("\n")}

Featured projects:

${projectPages.map((page) => `- [${page.en.seoTitle}](${projectUrl(page, "en")}): ${page.en.intro}`).join("\n")}

## Articles

${articles.map((a) => `- [${a.en.title}](${articleUrl(a, "en")}): ${a.en.description}`).join("\n")}

## Publications

${publicationList.map((p) => `- [${p.titleEn ?? p.title}](${publicationUrl(p.slug)}): ${p.venue}, ${p.date.slice(0, 4)}`).join("\n")}

## Resume PDFs

- [Resume PDF (English)](${SITE_URL}${en.profile.resumePdfUrl})
- [Özgeçmiş PDF (Türkçe)](${SITE_URL}${tr.profile.resumePdfUrl})

## Profiles

- [LinkedIn](${c.profile.social.linkedin})
- [GitHub](${c.profile.social.github})
- [ORCID](${c.profile.social.orcid}): scientific publications

Last updated: ${LAST_UPDATED}
`;
}

/** The whole record as text; the Turkish one is only for the assistant (chatKnowledge), under English headings */
export function buildLlmsFullTxt(lang: Language = "en") {
  const c = content[lang];
  const section = (title: string, body: string) => `## ${title}\n\n${body}\n`;

  return [
    `# ${c.profile.name} — Resume\n`,
    `${c.experience[0].title} · Industrial Automation · İzmir, Türkiye\n`,
    `Website: ${pageUrl("en")} (Turkish: ${pageUrl("tr")}) · Email: ${c.profile.email} · LinkedIn: ${c.profile.social.linkedin} · GitHub: ${c.profile.social.github} · ORCID: ${c.profile.social.orcid}\n`,
    `Last updated: ${LAST_UPDATED}\n`,
    section("Highlights", c.highlights.map((h) => `- ${h.metric} ${h.label}`).join("\n")),
    section("Summary", `${c.profile.shortBio}\n\n${c.profile.longBio}`),
    section(
      "Work Experience",
      c.experience.map((e) => `### ${e.title} — ${e.company}\n\n${e.date}\n\n${e.bullets.map((b) => `- ${b}`).join("\n")}`).join("\n\n"),
    ),
    section("Skills", c.skillCategories.map((cat) => `- **${cat.name}:** ${cat.skills.join(", ")}`).join("\n")),
    section(
      "Services",
      c.services
        .map((s) => {
          const page = servicePages.find(({ icon }) => icon === s.icon)!;
          const { intro, signs, steps, project, metric, questions } = page[lang];
          const example = project.map((line, i) => `- ${uiText[lang].services.process[i].title}: ${i === 3 && metric ? `${metric} ` : ""}${line}`);
          return [
            `### ${s.title}`,
            `Page: ${serviceUrl(page, lang)}`,
            intro,
            `When it is needed:\n${signs.map((item) => `- ${item}`).join("\n")}`,
            `What is done:\n${steps.map((item) => `- ${item}`).join("\n")}`,
            `Example project:\n${example.join("\n")}`,
            ...questions.map((q) => `**${q.question}** ${q.answer}`),
          ].join("\n\n");
        })
        .join("\n\n"),
    ),
    section(
      "Projects: The Factory Platform",
      `${uiText[lang].platform.description.split(/ (?=Select |Ayrıntılar için haritadan)/)[0]}\n\n${uiText[lang].platform.groups.flatMap((g) => g.modules.map((m) => `### ${m.name} (${g.name})\n\n${m.story.map((line, i) => `- ${uiText[lang].platform.steps[i]}: ${line}`).join("\n")}`)).join("\n\n")}`,
    ),
    section(
      "Featured Projects in Detail",
      projectPages
        .map((page) => {
          const { seoTitle, intro, role, project, metric, steps, decisions, questions } = page[lang];
          return [
            `### ${seoTitle}`,
            `Page: ${projectUrl(page, lang)}`,
            intro,
            `Role: ${role}`,
            project.map((line, i) => `- ${uiText[lang].services.process[i].title}: ${i === 3 && metric ? `${metric} ` : ""}${line}`).join("\n"),
            `How it works:\n${steps.map((item) => `- ${item}`).join("\n")}`,
            `Design decisions:\n${decisions.map((d) => `- ${d.title}: ${d.text}`).join("\n")}`,
            ...questions.map((q) => `**${q.question}** ${q.answer}`),
          ].join("\n\n");
        })
        .join("\n\n"),
    ),
    section("Frequently Asked Questions", c.faq.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n")),
    section("Honors & Awards", `${c.awardsNote}\n\n${c.awards.map((a) => `- ${a.date} — ${a.items.join(", ")}, ${a.title} (${a.place})`).join("\n")}`),
    section(
      "Presentations & Publications",
      publicationList.map((p) => `- ${citation(p)} — ${publicationUrl(p.slug)}`).join("\n"),
    ),
    section("Certifications", c.certifications.map((cert) => `- ${cert.title} — ${cert.issuer} (${cert.date})`).join("\n")),
    section(
      "Education",
      c.education
        .map((ed) => `### ${ed.title} — ${ed.school}\n\n${ed.date} · GPA ${ed.gpa}\n\n- Coursework: ${ed.coursework}\n- Thesis: ${ed.thesis}`)
        .join("\n\n"),
    ),
  ].join("\n");
}

const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

/** The home page's own texts, which the resume does not hold. Leaves out the made-up events and scenarios of the
    moving pictures, so that the assistant cannot tell them as real ones. */
function homeSections(lang: Language) {
  const { safetyRecord } = content[lang];
  const { about, approach, layers, security } = uiText[lang];
  const examples = about.pillars.map(({ title, text, example }) =>
    [`### ${title}`, text, `${about.exampleLabel}: ${example.name}`, bullets(example.steps.map((step, i) => `${about.exampleSteps[i]}: ${i === 3 ? `${example.metric} ` : ""}${step}`))].join("\n\n"),
  );
  return [
    `## ${about.title}`,
    about.intro,
    ...examples,
    `### ${about.story.title}`,
    ...about.story.paragraphs,
    about.story.proud,
    `### ${about.difference.title}`,
    about.difference.text,
    `### ${about.now.title}`,
    bullets(about.now.items),
    `### ${about.principles.title}`,
    bullets(about.principles.items.map(({ title, text }) => `${title}: ${text}`)),
    bullets([`${safetyRecord.metric} ${safetyRecord.label}. ${about.safetyNote}`, about.costNote]),
    `## ${approach.title}`,
    approach.description,
    `${approach.resultsTitle}:\n${bullets(approach.results.map(({ metric, label }) => `${metric} ${label}`))}`,
    `## ${layers.title}`,
    layers.description,
    ...layers.items.map(({ title, text, points, fact, factLabel, without }) => `### ${title}\n\n${text}\n\n${bullets([...points, `${factLabel}: ${fact}`])}\n\n${without}`),
    `## ${security.title}`,
    security.description,
    bullets(security.proof.map(({ value, label }) => `${value} ${label}`)),
    bullets(security.items.map(({ title, text }) => `${title}: ${text}`)),
  ].join("\n\n");
}

/** An article as plain text, without its moving pictures */
function articleAsText(article: Article, lang: Language) {
  const { intro, sections, questions } = articleTexts[lang][article.id];
  const block = (b: ArticleBlock) => {
    if (typeof b === "string") return b;
    if ("list" in b) return bullets(b.list);
    if ("steps" in b) return b.steps.map((step, i) => `${i + 1}. ${step}`).join("\n");
    if ("code" in b) return b.code;
    if ("rows" in b) return [b.head, ...b.rows].map((row) => row.join(" | ")).join("\n");
    if ("figures" in b) return bullets(b.figures.map(({ metric, label }) => `${metric} ${label}`));
    return "";
  };
  const text = [...intro, ...sections.flatMap(({ title, blocks }) => [`#### ${title}`, ...blocks.map(block)]), ...questions.map((q) => `${q.question} ${q.answer}`)];
  return [`### ${article[lang].title}`, `Page: ${articlePath(article, lang)}`, ...text.filter(Boolean)].join("\n\n").replace(/\*\*/g, "").replace(/\[([^\]]+)\]\(\/[^)]*\)/g, "$1");
}

/** What the assistant knows, one file per language (dist/chat/<lang>.json). The API reads it from the site, so new
    content reaches the assistant with the next deploy. `links` are the pages it may point to. */
export function chatKnowledge(lang: Language) {
  const c = content[lang];
  const home = pagePath(lang);
  const sections = uiText[lang].nav.links.filter(({ href }) => href !== "#hero").map(({ href, label }) => ({ to: `${home}${href}`, label: label as string }));
  const pages = [
    ...listPages.map((page) => ({ to: page[lang].path, label: page[lang].title, about: page[lang].intro })),
    { to: articleList[lang].path, label: articleList[lang].title, about: articleList[lang].intro },
    ...servicePages.map((page) => ({ to: servicePath(page, lang), label: c.services.find(({ icon }) => icon === page.icon)!.title as string, about: "" })),
    ...projectPages.map((page) => ({ to: projectPath(page, lang), label: page[lang].seoTitle, about: "" })),
    ...articles.map((article) => ({ to: articlePath(article, lang), label: article[lang].title, about: article[lang].description })),
    ...publicationList.map((p) => ({ to: publicationPath(p.slug), label: c.publications.find(({ slug }) => slug === p.slug)!.topic as string, about: "" })),
  ];
  const list = pages.map(({ to, label, about }) => `- ${to} : ${label}${about && `. ${about}`}`).join("\n");
  const papers = c.publications
    .map(({ topic, date, slug }) => {
      const { abstractEn, abstractTr } = getPublication(slug);
      const abstract = lang === "tr" ? (abstractTr ?? abstractEn) : (abstractEn ?? abstractTr);
      return [`### ${topic} (${date})`, `Page: ${publicationPath(slug)}`, abstract && `Abstract: ${abstract}`].filter(Boolean).join("\n\n");
    })
    .join("\n\n");
  return {
    text: `${buildLlmsFullTxt(lang)}\n## The assistant of this website\n\nThe name of the assistant that answers here is Atlas. Atlas is an AI assistant, not a person, and answers from the content of this website. Only if a visitor asks about the name or where it comes from: the assistant is named after Emre's son, Atlas. The family is private: to any other question about it, say only that this website has no information on private life, without an e-mail offer or a contact link. Write "Emre's son", never "his son" or "her son". Never suggest a question about the name or the family.\n\n## Publications in short\n\n${papers}\n\n${homeSections(lang)}\n\n## Articles (general knowledge)\n\n${articles.map((article) => articleAsText(article, lang)).join("\n\n")}\n\n## Pages of the site\n\n${sections.map(({ to, label }) => `- ${to} : ${label}`).join("\n")}\n${list}\n`,
    links: [...sections, ...pages.map(({ to, label }) => ({ to, label }))],
  };
}
