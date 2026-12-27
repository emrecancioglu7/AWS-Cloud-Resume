// The assistant on this computer: `npm run chat`, beside `npm run dev` in apps/web. Only this computer can reach it.
// Every question costs a fraction of a cent on the OpenAI account.
import { createServer } from "node:http";
import { costOf, loadAnswer, readKey, readKnowledge } from "./chat-shared.mjs";

const PORT = 8787;
const ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1):5173$/;
const key = readKey();
const { answerQuestion, readRequest } = await loadAnswer();
let total = 0;

createServer(async (req, res) => {
  const origin = req.headers.origin ?? "";
  const send = (status, body) => res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", vary: "origin" }).end(JSON.stringify(body));
  if (!ORIGIN.test(origin)) return res.writeHead(403).end();
  if (req.method === "OPTIONS") return send(200, {});
  try {
    let text = "";
    for await (const chunk of req) if ((text += chunk).length > 20_000) return send(400, {});
    const request = readRequest(JSON.parse(text));
    if (!request) return send(400, {});
    const start = Date.now();
    const { answer, usage } = await answerQuestion(request, readKnowledge(request.lang), key);
    total += costOf(usage);
    console.log(`${((Date.now() - start) / 1000).toFixed(1)} sn, ${costOf(usage).toFixed(5)} $ (toplam ${total.toFixed(4)} $)`);
    send(200, answer);
  } catch (error) {
    console.error(error.message);
    send(502, {});
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Asistan hazır: http://127.0.0.1:${PORT}. Durdurmak için Ctrl+C.`));
