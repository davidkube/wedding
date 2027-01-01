// Node 22.15+ · node --experimental-strip-types --test tests/trivia.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Resolve the one extensionless TS import the same way Next does.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { shortCircuit: true, url: "data:text/javascript,export default {}" };
    return next(specifier.startsWith(".") && !specifier.endsWith(".ts") ? specifier + ".ts" : specifier, context);
  },
});
const { questions } = await import("../src/content/trivia.ts");
const { displayName, emptyBoard, isBoard, isRows, isSheet, show, titleAt, countAt, maxPoints, complete, answerLabel } =
  await import("../src/app/trivia/game.ts");

const { answers: winning, score } = await import("../src/app/api/trivia/scoring.ts");

test("22 prompts, a poster selection, a numeric guess and a valid key", () => {
  assert.equal(questions.length, 22);
  assert.equal(titleAt, 18);
  assert.equal(questions.filter(q => !q.choices.length).length, 1);
  assert.equal(countAt, 19);
  questions.forEach((q, i) => assert.ok(complete(i, winning[i])));
  assert.ok(isSheet(winning));
});

test("the approved answers match all 22 guest rounds", () => {
  assert.deepEqual(questions[0].choices, ["At work", "At a party", "At school", "At church"]);
  assert.deepEqual(winning, [
    "At church", "Bardelli's", "Peighton", "Peighton", "On a boat", "Peighton",
    "Park's Edge Cafe", "Korean", "Northcliff", "Peighton kissed David",
    "22 November 2025", "15:30", "Bali", "Light", "Car keys", "Walks in the park",
    "A group dance class", "A surprise visit from Joburg to Cape Town",
    "Harry Potter / Bridgerton", "120", "Erinvale", "Disneyland Paris",
  ]);
});

test("both ceremony answers earn one point, with 15:30 the official time", () => {
  assert.equal(winning[11], "15:30");
  for (const time of ["15:30", "16:00"]) {
    assert.equal(complete(11, time), true);
    assert.equal(score(winning.with(11, time)), maxPoints);
  }
  for (const time of ["14:30", "15:00", "15:45", ""]) {
    assert.equal(score(winning.with(11, time)), maxPoints - 1);
  }
});

test("drafts can be incomplete but reject corrupt, stale or oversized entries", () => {
  assert.ok(isSheet(questions.map(() => "")));
  assert.equal(isSheet([]), false);
  assert.equal(isSheet(winning.with(1, "invalid choice")), false);
  assert.equal(isSheet(winning.with(titleAt, "x".repeat(81))), false);
  assert.equal(isSheet(winning.with(0, null)), false);
});

test("nicknames are trimmed, with spaces preserved between words", () => {
  assert.equal(displayName("  Chris   D   "), "Chris D");
  assert.equal(displayName("  "), "");
});

test("poster choices must match the entire pair, in either order", () => {
  assert.equal(score(winning), 24);
  assert.equal(score(winning.with(18, "Bridgerton / Harry Potter")), maxPoints);
  assert.equal(answerLabel(18, winning[18]), "Harry Potter, Bridgerton");
  for (const v of ["Harry Potter", "Friends / Bridgerton / Harry Potter", "Bridgerton / Bridgerton", ""]) {
    assert.equal(score(winning.with(18, v)), 23);
  }
  assert.equal(score(questions.map(() => "")), 0);
});

test("guest-count bonus is symmetric at every boundary", () => {
  for (let i = 1; i <= 999; i++) {
    const d = Math.abs(120 - i);
    assert.equal(score(winning.with(19, String(i))), 21 + (d === 0 ? 3 : d <= 5 ? 2 : d <= 10 ? 1 : 0));
  }
  for (const v of ["0", "0120", "1.2", "120 guests", "1000"]) assert.equal(complete(19, v), false);
});

test("no public answers or scoring metadata", () => {
  for (const q of questions) assert.deepEqual(Object.keys(q).sort(), ["choices", "prompt"]);
});

test("moving slides hides the next answer and respects bounds", () => {
  const next = show({ ...emptyBoard, revealed: true }, 1);
  assert.equal(next.revealed, false);
  assert.equal(next.slide, 1);
  assert.equal(show(next, -2).slide, -1);
  assert.equal(show(next, 99).slide, 22);
});

test("only restore valid projector and public ranking snapshots", () => {
  assert.ok(isBoard(JSON.parse(JSON.stringify(emptyBoard))));
  assert.equal(isBoard({ ...emptyBoard, slide: 99 }), false);
  assert.ok(isRows([{ id: "r", name: "A", points: 24, rank: 1 }]));
  assert.ok(isRows([]));
  assert.equal(isRows([{ rank: 1, name: "", points: 1 }]), false);
  assert.equal(isRows([{ rank: 1, name: "Alex", points: 25 }]), false);
  assert.equal(isRows([{ rank: 2, name: "Alex", points: 0 }]), false);
});
