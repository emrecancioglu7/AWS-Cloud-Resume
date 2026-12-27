import { describe, expect, it, vi } from "vitest";
import { makeEvent } from "./test-utils";

vi.mock("./routes/chat", () => ({ handleChat: vi.fn(() => ({ statusCode: 200, body: "chat" })) }));
vi.mock("./routes/health", () => ({ handleHealth: vi.fn(() => ({ statusCode: 200, body: "health" })) }));
vi.mock("./routes/stats", () => ({ handleHit: vi.fn(() => ({ statusCode: 200, body: "hit" })), handleGetStats: vi.fn(() => ({ statusCode: 200, body: "stats" })) }));

const { handler } = await import("./handler");

describe("handler routing", () => {
  it.each([
    ["GET /health", "health"],
    ["POST /hits", "hit"],
    ["GET /stats", "stats"],
    ["POST /chat", "chat"],
  ])("routes %s to the expected handler", async (routeKey, expectedBody) => {
    const result = await handler(makeEvent({ routeKey }), {} as never, () => {});
    expect((result as { body: string }).body).toBe(expectedBody);
  });

  it("returns 404 for an unknown route", async () => {
    const result = await handler(makeEvent({ routeKey: "GET /nope" }), {} as never, () => {});
    expect((result as { statusCode: number }).statusCode).toBe(404);
  });
});
