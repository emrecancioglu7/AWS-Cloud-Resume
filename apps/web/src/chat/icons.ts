import { BookOpen, BriefcaseBusiness, CircleHelp, Cog, Cpu, FileText, FlaskConical, FolderKanban, LayoutList, ListChecks, Mail, Newspaper, PanelTop, Route, TrendingUp, TriangleAlert, UserRound, Wrench, type LucideIcon } from "lucide-react";
import { articleAt, articleListAt } from "../data/articles";
import { listAt } from "../data/listPages";
import { projectAt } from "../data/projectPages";
import { publicationsBySlug } from "../data/publications";
import { serviceAt } from "../data/servicePages";
import { chatText } from "./text";

/** What a link of an answer leads to; the names are in `kinds` of text.ts */
export type LinkKind = "section" | "list" | "service" | "project" | "article" | "publication";

export function kindOf(to: string): LinkKind {
  if (to.includes("#")) return "section";
  if (listAt(to) || articleListAt(to)) return "list";
  if (serviceAt(to)) return "service";
  if (projectAt(to)) return "project";
  if (articleAt(to)) return "article";
  return publicationsBySlug.has(to.replace("/publications/", "")) ? "publication" : "section";
}

export const kindIcons: Record<LinkKind, LucideIcon> = { section: PanelTop, list: LayoutList, service: Wrench, project: FolderKanban, article: Newspaper, publication: BookOpen };

// In the order of the questions in text.ts
const general = [FolderKanban, Wrench, Mail, UserRound, Cpu];
const onPages = {
  article: [FileText, ListChecks, TriangleAlert, BriefcaseBusiness],
  service: [CircleHelp, Route, BriefcaseBusiness],
  project: [TrendingUp, UserRound, Cog],
  publication: [FileText, FlaskConical, BriefcaseBusiness],
};

const questionIcons = new Map<string, LucideIcon>(
  Object.values(chatText).flatMap(({ questions, pageQuestions }) => [
    ...(Object.keys(onPages) as (keyof typeof onPages)[]).flatMap((page) => pageQuestions[page].map((question, i): [string, LucideIcon] => [question, onPages[page][i]])),
    ...questions.map((question, i): [string, LucideIcon] => [question, general[i]]),
  ]),
);

/** The questions of a single page have none of their own */
export const questionIcon = (question: string) => questionIcons.get(question) ?? CircleHelp;
