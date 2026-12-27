import type { Language } from "../i18n/LanguageContext";
import { API_BASE_URL } from "../lib/apiUrl";

export type ChatLink = { to: string; label: string };
export type Answer = { text: string; links: ChatLink[]; next?: string[]; canMail?: boolean; isSample?: boolean };
export type Turn = { question: string; answer: string };

/** Too many questions, from this visitor or altogether (apps/api/src/routes/chat.ts) */
export class LimitError extends Error {}

const TIMEOUT_MS = 28_000;
// `npm run chat` in apps/api
const CHAT_URL = import.meta.env.DEV ? "http://127.0.0.1:8787/chat" : `${API_BASE_URL}/chat`;

/** Asks the assistant. The conversation is only in the open window: the last turns go along with each
    question, and so does the address of the page, so that "this article" is clear. */
export async function ask(question: string, lang: Language, history: Turn[], page: string): Promise<Answer> {
  let response: Response;
  try {
    response = await fetch(CHAT_URL, {
      method: "POST",
      credentials: "omit",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({ question, lang, history: history.slice(-3), page }),
    });
  } catch (error) {
    // Nothing listens there: the window still works, with sample answers
    if (import.meta.env.DEV && error instanceof TypeError) return (await import("./samples")).sampleAnswer(question, lang);
    throw error;
  }
  if (response.status === 429) throw new LimitError();
  if (!response.ok) throw new Error(`Chat ${response.status}`);
  return response.json();
}
