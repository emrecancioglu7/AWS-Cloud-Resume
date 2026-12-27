// Turns an article draft (Markdown, Turkish + English) into the texts of the site.
//   node convert.mjs --check <tr.md> <en.md>   only checks the drafts
//   node convert.mjs <id> <tr.md> <en.md>      checks, then adds them to apps/web/src/data/articleTexts.{tr,en}.ts
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FAQ = /^(Sık sorulan sorular|FAQ)$/;

function parseBlock(raw) {
  const lines = raw.split("\n").map((line) => line.trimEnd());
  if (raw.startsWith("```")) return { code: lines.slice(1, -1).join("\n") };
  const marker = raw.match(/^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]$/);
  if (marker) return marker[1].startsWith("TABLE:") ? { table: marker[1].slice(6) } : { scene: marker[1], caption: marker[2] };
  if (raw.startsWith("|")) {
    const [head, , ...rows] = lines.map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
    return { head, rows };
  }
  if (raw.startsWith("- ")) return { list: lines.map((line) => line.replace(/^- /, "")) };
  if (/^1\. /.test(raw)) return { steps: lines.map((line) => line.replace(/^\d+\. /, "")) };
  return lines.join(" ");
}

function parseBlocks(text) {
  // Empty lines separate blocks, except inside ``` blocks
  return (text.match(/```[\s\S]*?```|(?:(?!\n\s*\n|```)[\s\S])+/g) ?? []).map((raw) => raw.trim()).filter(Boolean).map(parseBlock);
}

export function parseDraft(markdown) {
  const front = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = Object.fromEntries((front?.[1] ?? "").split("\n").filter(Boolean).map((line) => [line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()]));
  const [top, ...parts] = markdown.slice(front?.[0].length ?? 0).trim().split(/\n(?=## )/);
  const [title, ...intro] = top.split("\n");
  const sections = [];
  let questions = [];
  for (const part of parts) {
    const [heading, ...rest] = part.split("\n");
    const name = heading.slice(3).trim();
    const body = rest.join("\n").trim();
    if (!FAQ.test(name)) sections.push({ title: name, blocks: parseBlocks(body) });
    else questions = body.split(/(?:^|\n)### /).slice(1).map((entry) => ({ question: entry.slice(0, entry.indexOf("\n")).trim(), answer: entry.slice(entry.indexOf("\n")).trim().replace(/\n/g, " ") }));
  }
  return { meta, title: title.replace(/^# /, "").trim(), intro: parseBlocks(intro.join("\n")), sections, questions };
}

const shapeOf = (block) => (typeof block === "string" ? "text" : (block.scene ?? block.table ?? Object.entries(block).map(([kind, value]) => (Array.isArray(value) ? `${kind} ${value.length}` : kind)).join()));

function problemsOf(tr, en, trSource, enSource) {
  const problems = [];
  const need = (isFine, message) => isFine || problems.push(message);
  for (const [lang, draft, source] of [["tr", tr, trSource], ["en", en, enSource]]) {
    const { slug = "", seoTitle = "", description = "", coverLabel = "" } = draft.meta;
    need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), `${lang}: slug "${slug}"`);
    need(seoTitle && seoTitle.length <= 60, `${lang}: seoTitle has ${seoTitle.length} characters`);
    need(description && description.length <= 160, `${lang}: description has ${description.length} characters`);
    need(coverLabel, `${lang}: coverLabel is missing`);
    need(draft.title && draft.intro.length && draft.intro.every((block) => typeof block === "string"), `${lang}: title, or an intro of plain paragraphs, is missing`);
    need(draft.questions.length > 0 && draft.questions.every(({ question, answer }) => question && answer), `${lang}: questions are missing`);
    need(!/\[EMRE|ONAY|TODO|https?:\/\/(www\.)?emrecancioglu/.test(source), `${lang}: a leftover note, or a link with the full address of the site`);
    for (const { title, blocks } of draft.sections) {
      need(blocks.length, `${lang}: "${title}" is empty`);
      for (const block of blocks) {
        if (block.rows) need(block.rows.every((row) => row.length === block.head.length), `${lang}: "${title}" has a table with uneven rows`);
        if (block.scene) need(block.caption, `${lang}: ${block.scene} has no caption`);
        if (typeof block === "string") need(!/^#|\[\[|\n- /.test(block), `${lang}: "${title}" has a mark the site does not know: ${block.slice(0, 60)}`);
      }
    }
    for (const [, link] of source.matchAll(/\]\((\/[^)]+)\)/g)) need(link.startsWith("/publications/") || link.startsWith("/tr/") === (lang === "tr"), `${lang}: ${link} leads to the other language`);
  }
  need(/^(cpu|cloud-check|server|book|code)$/.test(tr.meta.service ?? ""), `tr: service "${tr.meta.service}"`);
  const shape = (draft) => draft.sections.map(({ blocks }) => blocks.map(shapeOf).join(" | "));
  const [a, b] = [shape(tr), shape(en)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) need(a[i] === b[i], `section ${i + 1} differs: tr "${a[i]}", en "${b[i]}"`);
  need(tr.questions.length === en.questions.length, "a different number of questions");
  return problems;
}

/** A value as TypeScript, one entry per line where that reads better */
function print(value, indent = "") {
  const inner = `${indent}  `;
  if (Array.isArray(value)) return value.every((x) => typeof x === "string") && JSON.stringify(value).length < 160 && indent.length > 10 ? JSON.stringify(value) : `[\n${value.map((x) => `${inner}${print(x, inner)},\n`).join("")}${indent}]`;
  if (typeof value !== "object") return JSON.stringify(value);
  if (Object.values(value).every((x) => typeof x === "string")) return `{ ${Object.entries(value).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")} }`;
  return `{\n${Object.entries(value).map(([k, v]) => `${inner}${k}: ${print(v, inner)},\n`).join("")}${indent}}`;
}

export function printText(id, { intro, sections, questions }, lang) {
  return `  ${id}: ${print({ intro, sections, questions }, "  ")},\n`.replace(/\{ table: "(\w+)" \}/g, `$1.${lang}`);
}

function main([id, trFile, enFile]) {
  if (!enFile) throw new Error("Usage: convert.mjs <id | --check> <tr.md> <en.md>");
  const sources = [trFile, enFile].map((file) => readFileSync(file, "utf8"));
  const [tr, en] = sources.map(parseDraft);
  const problems = problemsOf(tr, en, ...sources);
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  if (id === "--check") return console.log("Both drafts are fine.");
  if (!/^[a-z][A-Za-z0-9]*$/.test(id)) throw new Error(`The id "${id}" is not in camelCase`);
  const targets = [["tr", tr], ["en", en]].map(([lang, draft]) => {
    const file = fileURLToPath(new URL(`../../../apps/web/src/data/articleTexts.${lang}.ts`, import.meta.url));
    const source = readFileSync(file, "utf8");
    const start = `export const ${lang}: ArticleTexts = {\n`;
    if (!source.includes(start)) throw new Error(`"${start.trim()}" not found in ${file}`);
    if (source.includes(`\n  ${id}: {`)) throw new Error(`${id} is already in ${file}`);
    return [file, source.replace(start, () => start + printText(id, draft, lang))];
  });
  for (const [file, source] of targets) writeFileSync(file, source);
  const today = new Date().toLocaleDateString("sv-SE");
  const head = ({ meta, title }) => ({ slug: meta.slug, title, seoTitle: meta.seoTitle, description: meta.description, coverLabel: meta.coverLabel });
  const cover = tr.meta.cover?.startsWith("new") ? "NEW_COVER" : tr.meta.cover;
  const entry = { id, published: today, updated: today, cover, service: tr.meta.service, ...(tr.meta.publication ? { publication: tr.meta.publication } : {}) };
  const lines = [...Object.entries(entry).map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`), ...[["en", en], ["tr", tr]].flatMap(([lang, draft]) => [`    ${lang}: {`, ...Object.entries(head(draft)).map(([k, v]) => `      ${k}: ${JSON.stringify(v)},`), "    },"])];
  console.log(`Texts added. First entry for articles.ts:\n\n  {\n${lines.join("\n")}\n  },`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
