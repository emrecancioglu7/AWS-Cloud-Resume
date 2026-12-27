import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ddb } from "../dynamo";
import { makeEvent, type DdbSendMock } from "../test-utils";
import { handleGetStats, handleHit } from "./stats";

vi.mock("../dynamo", () => ({ ddb: { send: vi.fn() }, TABLE_NAME: "test-table" }));
const send = ddb.send as unknown as DdbSendMock;

const headers = { origin: "https://emrecancioglu.com", "user-agent": "Mozilla/5.0 Chrome/143" };
const hit = (body: unknown, over: Record<string, string> = {}) => handleHit(makeEvent({ headers: { ...headers, ...over }, body: typeof body === "string" ? body : JSON.stringify(body) }));

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-27T22:30:00Z") }); // the 28th in Türkiye
  send.mockReset().mockResolvedValue({});
});
afterEach(() => void vi.useRealTimers());

describe("handleHit", () => {
  it("adds one to the counter of the day, page and source, and stores nothing else", async () => {
    expect((await hit({ event: "view", path: "/tr", source: "google", name: "x" })).statusCode).toBe(204);
    const { input } = send.mock.calls[0][0];
    expect(input.Key).toEqual({ pk: "STATS", sk: "2026-12-28#view#google#/tr" });
    expect(input.UpdateExpression).toBe("ADD #count :one");
    expect(input.ExpressionAttributeValues).toEqual({ ":one": 1 });
  });

  it("reads a base64 body", async () => {
    await handleHit(makeEvent({ headers, isBase64Encoded: true, body: Buffer.from('{"event":"pdf","path":"/"}').toString("base64") }));
    expect(send.mock.calls[0][0].input.Key.sk).toBe("2026-12-28#pdf#-#/");
  });

  it.each([
    ["an unknown event", { event: "x", path: "/" }],
    ["a path with other characters", { event: "view", path: "/a#b" }],
    ["a path that is too long", { event: "view", path: `/${"a".repeat(200)}` }],
    ["no path", { event: "view" }],
    ["no JSON", "{"],
    ["null", "null"],
  ])("ignores %s", async (_, body) => {
    expect((await hit(body)).statusCode).toBe(204);
    expect(send).not.toHaveBeenCalled();
  });

  it.each<Record<string, string>>([{ origin: "https://example.com" }, { "user-agent": "Googlebot/2.1" }, { "user-agent": "HeadlessChrome" }])("ignores %o", async (over) => {
    await hit({ event: "view", path: "/" }, over);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps an unknown source out of the key", async () => {
    await hit({ event: "view", path: "/", source: "a#b" });
    expect(send.mock.calls[0][0].input.Key.sk).toBe("2026-12-28#view#-#/");
  });
});

describe("handleGetStats", () => {
  it("adds up all pages of the answer", async () => {
    send
      .mockResolvedValueOnce({ Items: [{ sk: "2026-12-27#view#google#/tr", count: 3 }, { sk: "2026-12-27#view#-#/services", count: 2 }], LastEvaluatedKey: { pk: "STATS" } })
      .mockResolvedValueOnce({ Items: [{ sk: "2026-12-28#contact#-#/services", count: 1 }, { sk: "2026-12-28#view#direct#/services", count: 4 }] });
    const res = await handleGetStats(makeEvent({ queryStringParameters: { days: "7" } }));
    expect(send.mock.calls[0][0].input.ExpressionAttributeValues).toEqual({ ":pk": "STATS", ":from": "2026-12-22#", ":to": "2026-12-28$" });
    expect(send.mock.calls[1][0].input.ExclusiveStartKey).toEqual({ pk: "STATS" });
    expect(JSON.parse(res.body!)).toEqual({
      from: "2026-12-22",
      to: "2026-12-28",
      days: [{ date: "2026-12-27", visits: 3, views: 5 }, { date: "2026-12-28", visits: 4, views: 4 }],
      pages: [{ path: "/services", count: 6 }, { path: "/tr", count: 3 }],
      sources: [{ source: "direct", count: 4 }, { source: "google", count: 3 }],
      clicks: [{ event: "contact", path: "/services", count: 1 }],
    });
  });

  it.each([["abc", "2026-11-29#"], ["9999", "2025-12-28#"], ["0", "2026-12-28#"]])("limits the period for days=%s", async (days, from) => {
    await handleGetStats(makeEvent({ queryStringParameters: { days } }));
    expect(send.mock.calls[0][0].input.ExpressionAttributeValues[":from"]).toBe(from);
  });
});
