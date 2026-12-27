import { QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { ddb, TABLE_NAME } from "../dynamo";
import { jsonResponse, parseBody } from "../http";

// Ziyaretçi istatistikleri. Yalnızca günlük toplamlar tutulur: IP adresi, tarayıcı bilgisi veya ziyaretçiyi
// tanıtan herhangi bir değer yazılmaz. Bir kayıt = bir gün + olay + kaynak + sayfa için bir sayaç:
//   pk = STATS   sk = <gün>#<olay>#<kaynak veya ->#<sayfa>   count = <sayı>
// Ana sayfada okunan bölümler tek kayıttadır, bölüm başına bir sayaçla ("home" = ana sayfanın açılması); böylece bir
// istek her zaman tek yazma işlemidir:   sk = <gün>#sections#-#<sayfa>   home = <sayı>, about = <sayı>, ...
const STATS_PK = "STATS";
const SITE_ORIGIN = "https://emrecancioglu.com";
const EVENTS = ["view", "contact", "pdf", "linkedin"];
const SOURCES = ["google", "bing", "search", "linkedin", "github", "ai", "other", "direct"];
const SECTIONS = ["home", "about", "approach", "layers", "platform", "security", "skills", "resume", "services", "faq", "contact"];
const PATH = /^\/[a-z0-9/-]{0,120}$/;
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|curl|python/i;
const DAY_MS = 86_400_000;

// Gün, Türkiye saatine göre
const dayOf = (time: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(time);

/** POST /hits: herkese açık. Geçersiz istekler de 204 alır, böylece deneyen birine bilgi vermez. */
export async function handleHit(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  const done = { statusCode: 204 };
  if (event.headers.origin !== SITE_ORIGIN || BOT.test(event.headers["user-agent"] ?? "bot")) return done;

  const raw = event.isBase64Encoded && event.body ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  const body = parseBody({ ...event, body: raw });
  const { event: name, path, source, sections } = body ?? {};
  if (name === "sections") {
    const seen = Array.isArray(sections) ? SECTIONS.filter((section) => sections.includes(section)) : [];
    if (seen.length > 0 && (path === "/" || path === "/tr")) await addOne(`${dayOf(Date.now())}#sections#-#${path}`, seen);
    return done;
  }
  if (typeof name !== "string" || !EVENTS.includes(name) || typeof path !== "string" || !PATH.test(path)) return done;
  const from = name === "view" && typeof source === "string" && SOURCES.includes(source) ? source : "-";

  await addOne(`${dayOf(Date.now())}#${name}#${from}#${path}`, ["count"]);
  return done;
}

async function addOne(sk: string, counters: string[]) {
  await ddb.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { pk: STATS_PK, sk },
      UpdateExpression: `ADD ${counters.map((_, i) => `#c${i} :one`).join(", ")}`,
      ExpressionAttributeNames: Object.fromEntries(counters.map((counter, i) => [`#c${i}`, counter])),
      ExpressionAttributeValues: { ":one": 1 },
    }),
  );
}

function ranked(counts: Map<string, number>) {
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** GET /stats?days=30: yalnızca panel (JWT). Karşılaştırma için bir önceki, eşit uzunluktaki dönemi de okur. */
export async function handleGetStats(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  const asked = Number(event.queryStringParameters?.days ?? 30);
  const length = Number.isInteger(asked) ? Math.min(Math.max(asked, 1), 366) : 30;
  const now = Date.now();
  const to = dayOf(now);
  const from = dayOf(now - (length - 1) * DAY_MS);
  const previousFrom = dayOf(now - (2 * length - 1) * DAY_MS);

  const days = new Map<string, { visits: number; views: number }>();
  const pages = new Map<string, number>();
  const sources = new Map<string, number>();
  const clicks = new Map<string, number>();
  const sections = new Map<string, number>();
  const previous = { visits: 0, views: 0, contact: 0, pdf: 0 };
  const add = (counts: Map<string, number>, key: string, count: number) => counts.set(key, (counts.get(key) ?? 0) + count);

  let start: Record<string, unknown> | undefined;
  do {
    const result = await ddb.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "pk = :pk AND sk BETWEEN :from AND :to",
        // "$", "#" karakterinden hemen sonra gelir: son günün bütün kayıtları dahil olur
        ExpressionAttributeValues: { ":pk": STATS_PK, ":from": `${previousFrom}#`, ":to": `${to}$` },
        ExclusiveStartKey: start,
      }),
    );
    for (const item of result.Items ?? []) {
      const [date, name, source, path] = String(item.sk).split("#");
      const count = Number(item.count) || 0;
      if (date < from) {
        if (name === "view") previous.views += count;
        if (name === "view" && source !== "-") previous.visits += count;
        if (name === "contact" || name === "pdf") previous[name] += count;
        continue;
      }
      if (name === "sections") {
        for (const section of SECTIONS) add(sections, section, Number(item[section]) || 0);
        continue;
      }
      if (name !== "view") {
        add(clicks, `${name}#${path}`, count);
        continue;
      }
      const day = days.get(date) ?? { visits: 0, views: 0 };
      day.views += count;
      add(pages, path, count);
      if (source !== "-") {
        day.visits += count;
        add(sources, source, count);
      }
      days.set(date, day);
    }
    start = result.LastEvaluatedKey;
  } while (start);

  // İlk kayıt: önceki dönemin tamamı kayıtlı değilse karşılaştırma yanıltıcı olur
  const first = await ddb.send(
    new QueryCommand({ TableName: TABLE_NAME, KeyConditionExpression: "pk = :pk", ExpressionAttributeValues: { ":pk": STATS_PK }, Limit: 1 }),
  );

  return jsonResponse(200, {
    from,
    to,
    since: first.Items?.[0] ? String(first.Items[0].sk).split("#")[0] : to,
    previous: { from: previousFrom, ...previous },
    sections: Object.fromEntries(sections),
    days: [...days].map(([date, day]) => ({ date, ...day })),
    pages: ranked(pages).map(([path, count]) => ({ path, count })),
    sources: ranked(sources).map(([source, count]) => ({ source, count })),
    clicks: ranked(clicks).map(([key, count]) => ({ event: key.split("#")[0], path: key.split("#")[1], count })),
  });
}
