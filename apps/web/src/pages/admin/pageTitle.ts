import { articleAt, articleList, articleListAt } from "../../data/articles";
import * as en from "../../data/content.en";
import * as tr from "../../data/content.tr";
import { listAt } from "../../data/listPages";
import { projectAt } from "../../data/projectPages";
import { publicationsBySlug } from "../../data/publications";
import { serviceAt } from "../../data/servicePages";

const content = { en, tr };

/** What the owner calls the page at an address */
export function pageTitle(path: string) {
  if (path === "/") return "Ana sayfa (İngilizce)";
  if (path === "/tr") return "Ana sayfa";
  if (path === "/404") return "Bulunamayan adresler";
  const articleLang = articleListAt(path);
  if (articleLang) return articleList[articleLang].title;
  const list = listAt(path);
  if (list) return list.page[list.lang].title;
  const service = serviceAt(path);
  if (service) return `Hizmet: ${content[service.lang].services.find(({ icon }) => icon === service.page.icon)!.title}`;
  const project = projectAt(path);
  if (project) return `Proje: ${project.page[project.lang].seoTitle}`;
  const article = articleAt(path);
  if (article) return `Yazı: ${article.article[article.lang].title}`;
  const paper = publicationsBySlug.get(path.replace("/publications/", ""));
  return paper ? `Yayın: ${paper.titleEn ?? paper.title}` : path;
}
