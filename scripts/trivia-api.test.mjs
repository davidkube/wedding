import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import postgres from "postgres";

// These are synthetic players and a fixed independent oracle, not real guest data.
const winning = [
  "At church",
  "Bardelli's",
  "Peighton",
  "Peighton",
  "On a boat",
  "Peighton",
  "Park's Edge Cafe",
  "Korean",
  "Northcliff",
  "Peighton kissed David",
  "22 November 2025",
  "15:30",
  "Bali",
  "Light",
  "Car keys",
  "Walks in the park",
  "A group dance class",
  "A surprise visit from Joburg to Cape Town",
  "Harry Potter / Bridgerton",
  "120",
  "Erinvale",
  "Disneyland Paris"
];

export async function run(urls, password, uri) {
  let cookie;
  const request = async (i, data, view = "", host = false, status = 200) => {
    const origin = urls[i % urls.length];
    const res = await fetch(origin + "/api/trivia" + view, {
      headers: { "Content-Type": "application/json", Origin: origin, ...(host ? { Cookie: cookie } : {}) },
      ...(data ? { method: "POST", body: JSON.stringify(data) } : {}),
      signal: AbortSignal.timeout(25000),
    });
    assert.equal(res.status, status, "Unexpected status for " + (data?.action || view || "standings") + " (" + res.status + ")");
    if (data?.action === "login" && res.ok) cookie = res.headers.get("set-cookie").split(";")[0];
    return view === "?view=csv" ? res.text() : res.json();
  };
  const initial = await request(0);
  const { round } = initial;
  assert.equal(initial.rows.length,0);
  assert.equal(initial.answer,undefined);
  assert.equal(initial.answers,undefined);
  assert.equal((await request(1)).round, round);
  await request(0, null, "?view=host", false, 401);
  await request(1, null, "?view=csv", false, 401);
  await request(0, { action: "close" }, "", false, 401);
  await request(1, { action: "login", password: "incorrect" }, "", false, 401);
  await request(0, { action: "login", password });
  assert.deepEqual((await request(1,null,"?view=host",true)).answers, winning);
  const act = (state, action, args={}, status=200) => request(0, {
    action, revision: state.revision, round: state.round, ...args
  },"",true,status);
  const reveal = { board: { slide: 11, revealed: true } };
  await act(initial,"board",reveal,409);

  const players = Array.from({ length: 120 }, (_, i) => ({
    action: "submit", round, playerId: randomUUID(), name: "Player " + String(i+1).padStart(3,"0"),
    points: 999, answers: winning.with(11, i%2 ? "16:00" : "15:30")
      .with(19, String(120 + i%12)).with(0, i%3 ? winning[0] : "At work"),
  }));
  await request(0, {...players[0], answers: []}, "", false, 400);
  const start = performance.now();
  // Fire all 120 requests before awaiting any response. Use two independent Next processes.
  const times = [];
  const results = await Promise.allSettled(players.map(async (player, i) => {
    const response = await request(i, player);
    times.push(performance.now() - start);
    assert.ok(response.rows.some(r => r.id === response.receipt && r.name === player.name));
    return response.receipt;
  }));
  const errors = results.filter(r => r.status === "rejected");
  if (errors.length) throw Error(errors.length + " players failed: " + errors[0].reason.message);
  assert.equal(new Set(results.map(r=>r.value)).size,120);
  const expected = players.map((p,i) => {
    const d = i%12;
    return { name:p.name, points: 21 - Number(i%3===0) + (d===0 ? 3 : d<=5 ? 2 : d<=10 ? 1 : 0) };
  }).sort((a,b)=> b.points-a.points || a.name.localeCompare(b.name));
  const state = await request(1);
  assert.deepEqual(state.rows, (await request(0)).rows);
  assert.equal(state.rows.length,120);
  assert.deepEqual(state.rows.map(({name,points,rank})=>({name,points,rank})),
    expected.map(e=>({...e,rank:1+expected.findIndex(t=>t.points===e.points)})));
  const sql = postgres(uri, { ssl: "verify-full", prepare: false, max:1 });
  try {
    const rows = await sql.unsafe("select nickname as name, points from wedding_scores where round=$1 order by points desc, nickname",[round]);
    assert.deepEqual(Array.from(rows), expected);
  } finally { await sql.end() }
  times.sort((a,b)=>a-b);
  console.log(JSON.stringify({ neon:true, concurrent:120, accepted:120, persisted:120, ranksChecked:120, servers:2,
    p95ms: Math.ceil(times[113]), maxMs: Math.ceil(times[119]) }));
  await request(1,players[0]);
  await request(1,{...players[0],answers:winning},"",false,409);
  await request(1,{...players[0],playerId:randomUUID(),name:" player   001 "},"",false,409);
  const same = {...players[1],name:"Tie test",playerId:randomUUID()};
  const dup = await Promise.all([0,1].map(i=>fetch(urls[i]+"/api/trivia",{
    method:"POST",headers:{"Content-Type":"application/json",Origin:urls[i]},
    body:JSON.stringify({...same,playerId:randomUUID()})
  }).then(r=>r.status)));
  assert.deepEqual(dup.sort(),[200,409]);
  const after = await request(1);
  const removed = await act(after,"remove",{id:after.rows.find(r=>r.name===same.name).id});
  assert.equal(removed.rows.length,120);
  const closed = await act(removed,"close");
  assert.equal(closed.open,false);
  await request(1,same,"",false,409);
  await request(0,players[1]);
  const shown = await act(closed,"board",reveal);
  const remote = await request(1);
  assert.equal(remote.answer,"15:30");
  assert.equal(remote.alternate,"16:00");
  assert.equal(remote.answers,undefined);
  assert.equal((await request(1,null,"?view=csv",true)).trim().split("\n").length,121);
  const reset = await act(shown,"reset",{confirm:"RESET"});
  assert.notEqual(reset.round,round);
  assert.equal(reset.rows.length,0);
  await request(1,players[0],"",false,409);
  console.log("MC controls, duplicate names, replay, close, projector, CSV and reset passed.");
  if (process.env.PLAYWRIGHT_CORE) {
    const { checkBrowser } = await import("./trivia-browser.mjs");
    await checkBrowser(urls, password, winning);
  }
  for (let i = 0; i < 5; i++) {
    await request(i, { action: "login", password: "wrong" }, "", false, 401);
  }
  await request(1, { action: "login", password }, "", false, 429);
  await request(0, null, "?view=host", true);
  await request(1);
  console.log("Shared MC sign-in limit and independent guest access passed.");
}
