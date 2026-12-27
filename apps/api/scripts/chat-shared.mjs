// Shared by chat-local.mjs and chat-check.mjs. The key is read from the macOS keychain, never from a file:
//   npm run chat:key
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { build } from "esbuild";

const path = (file) => new URL(`../${file}`, import.meta.url);

export function readKey() {
  try {
    return execFileSync("security", ["find-generic-password", "-s", "emrecancioglu-chat-openai", "-w"], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    console.error('Anahtarlıkta OpenAI anahtarı yok. Önce şunu çalıştırın: npm run chat:key');
    process.exit(1);
  }
}

/** The code of the Lambda, without AWS */
export async function loadAnswer() {
  const { outputFiles } = await build({ entryPoints: [path("src/chat/answer.ts").pathname], bundle: true, format: "esm", platform: "node", write: false });
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);
}

/** From the last build of the site */
export const readKnowledge = (lang) => JSON.parse(readFileSync(path(`../web/dist/chat/${lang}.json`), "utf8"));

// gpt-6-luna, dollars per million tokens (OpenAI's price list, December 2026)
export const costOf = (usage) => {
  const cached = usage?.input_tokens_details?.cached_tokens ?? 0;
  return (((usage?.input_tokens ?? 0) - cached) * 0.125 + cached * 0.01 + (usage?.output_tokens ?? 0) * 0.5) / 1e6;
};
