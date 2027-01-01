import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { getCache } from "@vercel/functions";

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith(".") && !specifier.endsWith(".ts")
      ? specifier + ".ts" : specifier, context);
  },
});
const { questions } = await import("../src/content/trivia.ts");
const { createLeaderboard } = await import("../src/app/api/trivia/leaderboard.ts");

const game = () => ({
  playerId: crypto.randomUUID(), name: "Jamie",
  answers: questions.map(q => q.example),
});
const req = (body, origin = "https://example.org") => new Request("https://example.org/api/trivia", {
  method: "POST", headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(body),
});

async function checkBoard(cache) {
  const scope = "test-" + crypto.randomUUID();
  const first = createLeaderboard(cache, scope);
  const second = createLeaderboard(cache, scope);
  const guest = game();
  const other = { ...game(), name: "  Jo   A ", points: 22 };
  // The ceremony starts at 15:30, but a 16:00 pick also gets full credit.
  guest.answers[11] = "16:00";
  other.answers[0] = questions[0].choices.find(c => c !== questions[0].example);
  assert.equal((await first.submit(req(guest))).status, 200);
  const response = await second.submit(req(other));
  assert.equal(response.status, 200);
  const result = { rows: [
    { name: "Jamie", points: 24, rank: 1 },
    { name: "Jo A", points: 23, rank: 2 },
  ] };
  assert.deepEqual(await response.json(), result);
  assert.deepEqual(await (await first.read()).json(), result);
  assert.deepEqual(await (await second.submit(req(guest))).json(), result);
  assert.equal((await second.submit(req({ ...game(), name: "jo a" }))).status, 409);
  assert.deepEqual(await (await createLeaderboard(cache, scope + "-other").read()).json(), { rows: [] });
}

test("different server handlers share scores, reject duplicate names and allow retries", async () => {
  const store = new Map();
  await checkBoard(store);
  for (const row of [...store.values()].flat()) assert.deepEqual(Object.keys(row).sort(), ["name", "playerId", "points"]);
});

test("submit and read back through the Vercel cache SDK using disposable keys", async () => {
  const cache = getCache();
  const keys = new Set();
  try {
    await checkBoard({
      get: cache.get,
      set: (key, value) => {
        keys.add(key);
        return cache.set(key, value, { ttl: 120 });
      },
    });
  } finally {
    await Promise.all([...keys].map(key => cache.delete(key)));
  }
});

test("concurrent finishes appear once each and tied guests share their rank", async () => {
  const api = createLeaderboard(new Map(), "parallel");
  const responses = await Promise.all(Array.from({ length: 12 }, (_, i) =>
    api.submit(req({ ...game(), name: "Player " + i }))));
  assert.ok(responses.every(r => r.ok));
  const { rows } = await (await api.read()).json();
  assert.equal(new Set(rows.map(r => r.name)).size, 12);
  assert.ok(rows.every(r => r.rank === 1));
});

test("reject forged, incomplete and cross-site entries, and never acknowledge failed writes", async () => {
  const api = createLeaderboard({ get: () => null, set: () => {} }, "missing");
  assert.equal((await api.submit(req(game(), "https://other.example"))).status, 403);
  for (const data of [{ points: 22 }, { ...game(), answers: [] },
    { ...game(), answers: game().answers.with(18, "Bridgerton / Bridgerton") },
    { ...game(), answers: game().answers.with(19, "120.0") }, { ...game(), name: " " },
    { ...game(), playerId: "abc" }, { ...game(), answers: Array(22).fill("fake") }]) {
    assert.equal((await api.submit(req(data))).status, 400);
  }
  assert.equal((await api.submit(req(game()))).status, 503);
});
