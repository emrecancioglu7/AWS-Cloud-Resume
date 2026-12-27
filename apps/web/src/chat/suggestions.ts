import { articleAt, articleListAt } from "../data/articles";
import { listAt } from "../data/listPages";
import { projectAt } from "../data/projectPages";
import { publicationsBySlug } from "../data/publications";
import { serviceAt } from "../data/servicePages";
import type { Language } from "../i18n/LanguageContext";
import { chatText } from "./text";

/** The questions offered on a page. "This article" is clear to the assistant, because the page goes along with each
    question (ask.ts). Every article, service, project and paper has some, a new one too. */
export function suggestionsFor(pathname: string, lang: Language): readonly string[] {
  const { questions, pageQuestions } = chatText[lang];
  if (articleAt(pathname)) return pageQuestions.article;
  if (publicationsBySlug.has(pathname.replace(/^\/publications\/|\/$/g, ""))) return pageQuestions.publication;
  const service = serviceAt(pathname);
  if (service) return [...pageQuestions.service, ...service.page[lang].questions.map(({ question }) => question)];
  const project = projectAt(pathname);
  if (project) return [...pageQuestions.project, ...project.page[lang].questions.map(({ question }) => question)];
  const list = articleListAt(pathname) ? "articles" : listAt(pathname)?.page.id;
  return list ? [pageQuestions.lists[list], ...questions.slice(0, 4)] : questions;
}
