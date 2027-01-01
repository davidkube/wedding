// Node 22.15+ · node --experimental-strip-types --test tests/trivia.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// Resolve the one extensionless TS import the same way Next does.
registerHooks({
  resolve(specifier, context, next) {
    return next(specifier === "../../content/trivia" ? specifier + ".ts" : specifier, context);
  },
});
const { questions } = await import("../src/content/trivia.ts");
const { demoRows, displayName, emptyBoard, isBoard, isRows, isSheet, practiceBoard, score, show, titleAt } =
  await import("../src/app/trivia/game.ts");

const winning = questions.map(q => q.example.split("/")[0].trim());

test("22 prompts, a single write-in, and an answer for every choice", () => {
  assert.equal(questions.length, 22);
  assert.equal(titleAt, 18);
  assert.equal(questions.filter(q => !q.choices.length).length, 1);
  for (const q of questions.filter(q => q.choices.length)) {
    assert.ok(q.choices.includes(q.example));
  }
  assert.ok(isSheet(winning));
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

test("the shared key counts aliases once and awards no credit for blanks", () => {
  assert.equal(score(winning), 22);
  assert.equal(score(winning.with(titleAt, "Parks & Recreation")), 22);
  assert.equal(score(winning.with(titleAt, "THE OFFICE!")), 22);
  assert.equal(score(winning.with(titleAt, "Another film")), 21);
  assert.equal(score(winning.with(titleAt, "")), 21);
  assert.equal(score(questions.map(() => "")), 0);
});

test("the MC demo uses the shared scoring rules and independent sample players", () => {
  assert.equal(demoRows.length, 3);
  assert.deepEqual(demoRows.map(r => [r.rank, r.points]), [[1, 19], [2, 16], [3, 13]]);
  assert.equal(practiceBoard.practice, true);
  assert.equal(emptyBoard.practice, false);
});

test("moving slides hides the next answer and respects bounds", () => {
  const next = show({ ...practiceBoard, revealed: true }, 1);
  assert.equal(next.revealed, false);
  assert.equal(next.slide, 1);
  assert.equal(show(next, -2).slide, -1);
  assert.equal(show(next, 99).slide, 22);
});

test("only restore valid projector and public ranking snapshots", () => {
  assert.ok(isBoard(JSON.parse(JSON.stringify(practiceBoard))));
  assert.equal(isBoard({ ...emptyBoard, slide: 99 }), false);
  assert.ok(isRows(demoRows));
  assert.ok(isRows([]));
  assert.equal(isRows([{ rank: 1, name: "", points: 1 }]), false);
  assert.equal(isRows([{ rank: 1, name: "Alex", points: 23 }]), false);
  assert.equal(isRows([{ rank: 2, name: "Alex", points: 0 }]), false);
});
