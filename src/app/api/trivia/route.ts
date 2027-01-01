import { NextRequest, NextResponse } from "next/server";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { control, Problem, record, standings, type Input } from "./leaderboard";
import { database, hostPassword, scope } from "./database";
import { answers, alternate } from "./scoring";

export const preferredRegion = "iad1";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
const cookie = "trivia-mc";
const lifetime = 12 * 3600;
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers });
function problem(e: unknown) {
  if (e instanceof Problem) return json({ error: e.message }, e.status);
  return json({ error: "Trivia is temporarily unavailable. Your answers are saved on this device." }, 503);
}

function equal(a: string, b: string) {
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
async function sign(token: string) {
  const db = await database();
  const [auth] = await db<{ signing_key: string }[]>`
    select signing_key from wedding_mc_auth where event = ${scope()}`;
  // Rotating the MC credential invalidates existing cookies. The PIN alone cannot sign one.
  return createHmac("sha256", auth.signing_key)
    .update(JSON.stringify([scope(), hostPassword(), token])).digest("base64url");
}

async function verifyLogin(input: unknown) {
  const db = await database();
  const matches = typeof input === "string" && equal(hostPassword(), input);
  // One atomic update across all workers. Blocked requests cannot extend the window.
  const rows = await db`
    update wedding_mc_auth set
      failures = case when ${matches} then 0
        when window_start <= now() - interval '60 seconds' then 1 else failures + 1 end,
      window_start = case when failures = 0 or window_start <= now() - interval '60 seconds'
        then now() else window_start end
    where event = ${scope()} and (failures < 5 or window_start <= now() - interval '60 seconds')
    returning failures`;
  if (!rows.length) throw new Problem("Too many MC sign-in attempts. Try again in a minute.", 429);
  if (!matches) throw new Problem("Incorrect MC password.", 401);
}

async function requireHost(req: NextRequest) {
  const [expires, nonce, signature] = (req.cookies.get(cookie)?.value || "").split(".");
  if (!signature || !(Number(expires) > Date.now()) || !equal(await sign(expires + "." + nonce), signature)) {
    throw new Problem("Sign in to the MC desk.", 401);
  }
}
async function session(login: boolean) {
  const token = Date.now() + lifetime * 1000 + "." + randomUUID();
  const response = json({ ok: true });
  response.cookies.set(cookie, login ? token + "." + await sign(token) : "", {
    path: "/api/trivia", sameSite: "strict", httpOnly: true,
    secure: process.env.NODE_ENV !== "development", maxAge: login ? lifetime : 0,
  });
  return response;
}

export async function GET(req: NextRequest) {
  try {
    const view = req.nextUrl.searchParams.get("view");
    if (view === "host" || view === "csv") await requireHost(req);
    const state = await standings();
    if (view === "host") return json({ ...state, answers, alternateKey: alternate });
    if (view === "csv") {
      const lines = state.rows.map(({ name, rank, points }) => {
        const safe = /^[=+@\-]/.test(name.normalize("NFKC")) ? "'" + name : name;
        return [rank, '"' + safe.replaceAll('"', '""') + '"', points].join(",");
      });
      return new Response("\uFEFFRank,Name,Points\r\n" + lines.join("\r\n"), { headers: {
        ...headers, "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="wedding-trivia.csv"',
      } });
    }
    return json(state);
  } catch (e) { return problem(e); }
}

async function body(req: NextRequest): Promise<Input> {
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host") ||
      req.headers.get("sec-fetch-site") === "cross-site") throw new Problem("Invalid origin.", 403);
  if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json") throw new Problem("Send JSON.", 415);
  const reader = req.body?.getReader();
  if (!reader) throw new Problem("Missing entry.", 400);
  const bytes = new Uint8Array(8192);
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (size + value.length > bytes.length) {
      await reader.cancel();
      throw new Problem("Entry too large.", 413);
    }
    bytes.set(value, size);
    size += value.length;
  }
  try {
    const parsed = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch { /* invalid JSON */ }
  throw new Problem("Invalid entry.", 400);
}

export async function POST(req: NextRequest) {
  try {
    const input = await body(req);
    if (input.action === "submit") return json(await record(input));
    if (input.action === "login") {
      await verifyLogin(input.password);
      return await session(true);
    }
    if (input.action === "logout") return session(false);
    await requireHost(req);
    return json(await control(input));
  } catch (e) { return problem(e); }
}
