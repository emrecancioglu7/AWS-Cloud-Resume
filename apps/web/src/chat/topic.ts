import { articleAt } from "../data/articles";
import { projectAt } from "../data/projectPages";
import { publicationsBySlug } from "../data/publications";
import { serviceAt } from "../data/servicePages";
import type { Answer } from "./ask";

/** The subject that gives the orb its colour (orbLight.ts) */
export type Topic = "safety" | "energy" | "network" | "reading";

function topicOfPage(to: string): Topic | undefined {
  if (to.endsWith("#security")) return "network";
  const service = serviceAt(to)?.page.icon;
  if (service === "server") return "safety";
  if (service === "book") return "energy";
  const project = projectAt(to)?.page.id;
  if (project === "vision" || project === "particles") return "safety";
  const article = articleAt(to)?.article.id;
  if (article) return article === "segmentation" ? "network" : "reading";
  return publicationsBySlug.has(to.replace("/publications/", "")) ? "reading" : undefined;
}

/** The subject of an answer, from the pages it points to or else from the page the visitor is on */
export function topicOf({ links }: Answer, pathname: string): Topic | undefined {
  for (const to of [...links.map((link) => link.to), pathname]) {
    const topic = topicOfPage(to);
    if (topic) return topic;
  }
}

const NO_ANSWER = /bilgi(si)? yok|bulunm(uyor|amakta)|yer alm(ıyor|amakta)|belirtilm|yardımcı olam|no information|(does not|doesn’t|doesn't) (say|state|mention|provide|list|specify|include)|can’t|can't|cannot/i;

export const isUnanswered = ({ text, links, canMail }: Answer) => !!canMail && (links.length === 0 || NO_ANSWER.test(text));
