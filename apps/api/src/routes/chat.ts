import { GetParameterCommand, SSMClient } from "@aws-sdk/client-ssm";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { answerQuestion, readRequest, type Knowledge, type Lang } from "../chat/answer";
import { ddb, TABLE_NAME } from "../dynamo";
import { jsonResponse, parseBody } from "../http";

// Sitedeki asistan: POST /chat, herkese açık. Sorular ve cevaplar hiçbir yere yazılmaz, günlüğe de düşmez.
// Harcamayı sınırlayanlar: API Gateway'deki hız sınırı, aşağıdaki kişi başı ve günlük sınırlar ve OpenAI hesabının
// kendi sınırı.
const SITE_ORIGIN = "https://emrecancioglu.com";
// Düz SSM String parametresi (SecureString değil, bkz. CLAUDE.md); değeri elle konur, Terraform bilmez
const KEY_PARAMETER = "/emrecancioglu-personal-site/openai-api-key";
const DAILY_LIMIT = 100;
const VISITOR_LIMIT = 20;
const VISITOR_WINDOW_MS = 10 * 60_000;
const KNOWLEDGE_MS = 10 * 60_000;

const ssm = new SSMClient({});
let apiKey: Promise<string> | undefined;
const knowledge = new Map<Lang, { value: Knowledge; loadedAt: number }>();
// Yalnızca bu Lambda örneğinin belleğinde: adres hiçbir yere yazılmaz ve en geç on dakika sonra işe yaramaz
const recent = new Map<string, number[]>();

function readKey() {
  apiKey ??= ssm.send(new GetParameterCommand({ Name: KEY_PARAMETER })).then(({ Parameter }) => {
    if (!Parameter?.Value) throw new Error("The OpenAI key is empty");
    return Parameter.Value;
  });
  // Bir hata kalıcı olmasın
  apiKey.catch(() => (apiKey = undefined));
  return apiKey;
}

/** Sitenin içeriği her yayında yenilenir; API'yi yeniden kurmak gerekmez */
async function readKnowledge(lang: Lang): Promise<Knowledge> {
  const known = knowledge.get(lang);
  if (known && Date.now() - known.loadedAt < KNOWLEDGE_MS) return known.value;
  try {
    const response = await fetch(`${SITE_ORIGIN}/chat/${lang}.json`, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`Site ${response.status}`);
    const value = (await response.json()) as Knowledge;
    knowledge.set(lang, { value, loadedAt: Date.now() });
    return value;
  } catch (error) {
    if (known) return known.value;
    throw error;
  }
}

function isTooFast(address: string) {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times.at(-1)! > VISITOR_WINDOW_MS) recent.delete(key);
  const times = (recent.get(address) ?? []).filter((time) => now - time < VISITOR_WINDOW_MS);
  if (times.length >= VISITOR_LIMIT) return true;
  recent.set(address, [...times, now]);
  return false;
}

/** Günün sayacını artırır; sınır dolduysa false */
async function countToday() {
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(Date.now());
  try {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { pk: "CHAT", sk: day },
        UpdateExpression: "ADD #count :one",
        ConditionExpression: "attribute_not_exists(#count) OR #count < :limit",
        ExpressionAttributeNames: { "#count": "count" },
        ExpressionAttributeValues: { ":one": 1, ":limit": DAILY_LIMIT },
      }),
    );
    return true;
  } catch (error) {
    if ((error as Error).name === "ConditionalCheckFailedException") return false;
    throw error;
  }
}

export async function handleChat(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  if (event.headers.origin !== SITE_ORIGIN) return jsonResponse(403, { message: "Forbidden" });
  const raw = event.isBase64Encoded && event.body ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  const request = readRequest(parseBody({ ...event, body: raw }));
  if (!request) return jsonResponse(400, { message: "Invalid question" });
  if (isTooFast(event.requestContext.http?.sourceIp ?? "")) return jsonResponse(429, { message: "Too many questions" });

  try {
    const [key, content] = await Promise.all([readKey(), readKnowledge(request.lang)]);
    if (!(await countToday())) return jsonResponse(429, { message: "Daily limit reached" });
    const { answer } = await answerQuestion(request, content, key);
    return jsonResponse(200, answer);
  } catch (error) {
    console.error("chat:", (error as Error).name, (error as Error).message.slice(0, 200));
    return jsonResponse(502, { message: "No answer" });
  }
}
