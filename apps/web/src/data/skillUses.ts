import { skillCategories } from "./content.en";
import { sources, topics } from "./graph";

export type SkillUse = {
  /** Positions in `experience` and `publications` */
  jobs: number[];
  papers: number[];
  isSite: boolean;
  /** Its point on the experience and technology map */
  topic?: string;
};

// This website itself, see infra/ and .github/workflows/
const SITE = ["AWS", "Terraform", "GitHub Actions", "DynamoDB", "Node.js", "React", "TypeScript"];
// Where the resume names the method instead of the skill
const OTHER_WORDS: Record<string, RegExp> = { "Deep Learning": /LSTM|YOLO/ };

const plain = (text: string) => text.replaceAll("-", " ");

function patternOf(skill: string) {
  const name = plain(skill.replace(/ \(.*/, "")).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<!\\w)${name}(?!\\w)`, "i");
}

function findUses(skill: string): SkillUse {
  const topic = topics.find((t) => t.pattern.test(skill));
  const pattern = topic?.pattern ?? OTHER_WORDS[skill] ?? patternOf(skill);
  const within = (kind: "job" | "publication") =>
    sources.filter((s) => s.kind === kind).flatMap((s, i) => (pattern.test(s.text) || pattern.test(plain(s.text)) ? [i] : []));
  return { jobs: within("job"), papers: within("publication"), isSite: SITE.includes(skill), topic: topic?.id };
}

/** Where each skill was used according to the English resume text, in the order of `skillCategories` */
export const skillUses = skillCategories.map(({ skills }) => skills.map(findUses));

export const isUsed = ({ jobs, papers, isSite }: SkillUse) => isSite || jobs.length + papers.length > 0;
