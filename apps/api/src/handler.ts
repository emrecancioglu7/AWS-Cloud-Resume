import type { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { handleHealth } from "./routes/health";
import { handleGetStats, handleHit } from "./routes/stats";

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  switch (event.routeKey) {
    case "GET /health":
      return handleHealth();
    case "POST /hits":
      return handleHit(event);
    case "GET /stats":
      return handleGetStats(event);
    default:
      return { statusCode: 404, body: JSON.stringify({ message: "Not found" }) };
  }
};
