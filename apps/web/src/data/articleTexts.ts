import type { ArticleId, ArticleSceneName } from "./articles.ts";
import { en } from "./articleTexts.en.ts";
import { tr } from "./articleTexts.tr.ts";

// The texts of the articles, approved by the owner. Facts about projects come only from the resume and the
// publications. In the texts **bold**, `code` and [links](/address) work, nothing else. Loaded only with an
// article's page (see pages/articleRoute.tsx): never import this from anything the home page loads.
export type ArticleBlock =
  | string
  | { list: readonly string[] }
  | { steps: readonly string[] }
  | { code: string }
  | { head: readonly string[]; rows: readonly (readonly string[])[] }
  | { scene: ArticleSceneName; caption: string }
  | { figures: readonly { metric: string; label: string }[] };

export type ArticleText = {
  intro: readonly string[];
  sections: readonly { title: string; blocks: readonly ArticleBlock[] }[];
  questions: readonly { question: string; answer: string }[];
};

export type ArticleTexts = Record<ArticleId, ArticleText>;

export const articleTexts = { en, tr };
