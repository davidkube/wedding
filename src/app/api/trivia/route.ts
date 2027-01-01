import { getCache } from "@vercel/functions";
import { createLeaderboard } from "./leaderboard";

// Runtime Cache is regional. Keep every reader and writer in one region.
export const preferredRegion = "iad1";
export const dynamic = "force-dynamic";

const api = createLeaderboard(getCache(), process.env.VERCEL_URL || "dev");

export function GET() {
  return api.read();
}

export function POST(request: Request) {
  return api.submit(request);
}
