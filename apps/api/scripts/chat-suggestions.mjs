// Asks the assistant every question that the site suggests, on its page, and a part of the follow-up questions it
// suggests itself: `npm run chat:suggestions` (`-- --all` prints the answers). All of them must have an answer. Takes
// about four minutes, because the account may send two million tokens a minute, and costs about 0.10 $.
import { build } from "esbuild";
import { costOf, loadAnswer, readKey, readKnowledge } from "./chat-shared.mjs";

const { outputFiles } = await build({ entryPoints: [new URL("../../web/src/chat/suggestions.ts", import.meta.url).pathname], bundle: true, format: "esm", platform: "node", write: false });
const { suggestionsFor } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
const key = readKey();
const { answerQuestion } = await loadAnswer();
const knowledge = { tr: readKnowledge("tr"), en: readKnowledge("en") };

const jobs = ["tr", "en"].flatMap((lang) => {
  const pages = knowledge[lang].links.filter(({ to }) => !to.includes("#")).map(({ to }) => to);
  const seen = new Set();
  return [lang === "tr" ? "/tr" : "/", ...pages].flatMap((page) =>
    suggestionsFor(page, lang).flatMap((question) => {
      // The general questions are the same on several pages
      const isGeneral = suggestionsFor("/", lang).includes(question);
      if (isGeneral && seen.has(question)) return [];
      seen.add(question);
      return { lang, page, question, history: [], kind: "page" };
    }),
  );
});
const results = [];
let cost = 0;
let count = 0;
const PAUSE_MS = 950;
let nextStart = Date.now();
const work = async () => {
  for (let job; (job = jobs.shift()); ) {
    nextStart = Math.max(nextStart + PAUSE_MS, Date.now());
    await new Promise((resolve) => setTimeout(resolve, nextStart - Date.now()));
    try {
      const { answer, usage } = await answerQuestion(job, knowledge[job.lang], key);
      cost += costOf(usage);
      results.push({ ...job, answer });
      // Every third answer: its first or second follow-up question, asked as a visitor would
      if (job.kind === "page" && count++ % 3 === 0 && answer.next.length) {
        jobs.push({ ...job, kind: "next", question: answer.next[count % 2 ? 0 : answer.next.length - 1], history: [{ question: job.question, answer: answer.text }] });
      }
    } catch (error) {
      results.push({ ...job, error: error.message });
    }
  }
};
await Promise.all(Array.from({ length: 5 }, work));

const isMissing = ({ answer }) => /bilgi (yok|bulunm)|belirtilm|yer alm|no information|does not (say|state|mention|provide|list|specify)/i.test(answer.text);
for (const kind of ["page", "next"]) {
  const all = results.filter((r) => r.kind === kind);
  const bad = all.filter((r) => r.error || isMissing(r));
  console.log(`\n${kind === "page" ? "Suggested on the page" : "Follow-up"}: ${all.length - bad.length}/${all.length} answered`);
  for (const { page, question, answer, error } of bad) console.log(`  ✗ ${page}  ${question}\n      ${error ?? answer.text.replaceAll("\n", " ")}`);
}
if (process.argv.includes("--all")) for (const { kind, page, question, answer } of results) console.log(`\n[${kind}] ${page}  ${question}\n${answer?.text}\n  → ${answer?.links.map(({ to }) => to).join(" ")}\n  ? ${answer?.next.join(" | ")}`);
console.log(`\n${cost.toFixed(3)} $`);
