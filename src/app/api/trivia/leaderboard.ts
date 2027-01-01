import type { RuntimeCache } from "@vercel/functions";
import { questions } from "../../../content/trivia";
import { score } from "../../trivia/game";

type Result = { playerId: string; name: string; points: number };
type Store = Pick<RuntimeCache, "get" | "set">;
const allow = () => process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
const error = (message: string, status: number) => json({ error: message }, status);
const unavailable = () => error("Couldn’t reach the leaderboard. Please try again.", 503);

function validate(input: unknown): Result | null {
  if (!input || typeof input !== "object") return null;
  const { playerId, name, answers } = input as Record<string, unknown>;
  if (typeof playerId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(playerId)) return null;
  if (typeof name !== "string") return null;
  const nickname = name.trim().replace(/\s+/g, " ");
  if (!nickname || nickname.length > 32 || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(nickname)) return null;
  if (!Array.isArray(answers) || answers.length !== questions.length) return null;
  for (const [i, q] of questions.entries()) {
    const a = answers[i];
    if (typeof a !== "string" || (q.choices.length
      ? !q.choices.includes(a)
      : a.length > 80 || !/[\p{L}\p{N}]/u.test(a))) return null;
  }
  // Neither raw answers nor client-provided points are stored.
  return { playerId: playerId.toLowerCase(), name: nickname, points: score(answers) };
}

function standings(entries: Result[]) {
  const sorted = entries.slice().sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let rank = 0;
  return json({ rows: sorted.map(({ name, points }, i) => {
    if (i === 0 || points !== sorted[i - 1].points) rank = i + 1;
    return { name, points, rank };
  }) });
}

// Short-lived preview only. Cache entries can be evicted. Serialise writes
// within an instance and split the board to reduce cross-instance contention.
// A real event should use a transactional store with uniqueness constraints.
export function createLeaderboard(store: Store, deployment: string) {
  const keys = Array.from({ length: 8 }, (_, i) => "wedding-trivia-v2:" + deployment + ":" + i);
  let tail: Promise<void> = Promise.resolve();
  async function load(key: string): Promise<Result[]> {
    const value = await store.get(key);
    if (value == null) return [];
    if (!Array.isArray(value)) throw new Error("Invalid standings");
    return value;
  }
  async function read() {
    if (!allow()) return error("Not found", 404);
    try {
      return standings((await Promise.all(keys.map(load))).flat());
    } catch {
      return unavailable();
    }
  }

  async function add(player: Result) {
    const index = parseInt(player.playerId.slice(0, 2), 16) % keys.length;
    const key = keys[index];
    for (let attempt = 0; attempt < 7; attempt++) {
      const groups = await Promise.all(keys.map(load));
      const all = groups.flat();
      const original = all.find(p => p.playerId === player.playerId);
      if (original) {
        return original.name === player.name ? standings(all)
          : error("You already submitted. Start a new game to play as someone else.", 409);
      }
      if (all.some(p => p.name.normalize().toLowerCase() === player.name.normalize().toLowerCase())) {
        return error("That nickname is taken. Try adding an initial.", 409);
      }
      if (all.length >= 300) return error("This rehearsal is full.", 409);
      await store.set(key, [...groups[index], player], { ttl: 86400, name: "Trivia rehearsal" });
      // Confirm this write is visible before telling the guest they finished.
      await new Promise(resolve => setTimeout(resolve, 40 + Math.random() * 60));
      groups[index] = await load(key);
      if (groups[index].some(p => p.playerId === player.playerId)) return standings(groups.flat());
    }
    return unavailable();
  }

  async function submit(request: Request) {
    if (!allow()) return error("Not found", 404);
    const origin = request.headers.get("origin");
    if (origin) {
      const host = request.headers.get("host") || new URL(request.url).host;
      if (!URL.canParse(origin) || new URL(origin).host !== host) return error("Invalid origin.", 403);
    }
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return error("Send JSON.", 415);
    }
    if (Number(request.headers.get("content-length")) > 8192) return error("Entry too large.", 413);
    const text = await request.text();
    if (text.length > 8192) return error("Entry too large.", 413);
    let player;
    try {
      player = validate(JSON.parse(text));
    } catch {
      return error("Invalid entry.", 400);
    }
    if (!player) return error("Check your nickname and answer all 22 questions.", 400);
    const result = tail.then(() => add(player)).catch(unavailable);
    tail = result.then(() => {});
    return result;
  }
  return { read, submit };
}
