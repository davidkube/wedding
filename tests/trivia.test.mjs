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
const { decode, emptyBoard, encode, isBoard, practiceBoard, register, scores, show, titleAt } =
  await import("../src/app/trivia/game.ts");

const picks = questions.map(q => q.choices[0] || "The Office");
const code = encode(picks);

test("22 prompts and a single write-in at #19", () => {
  assert.equal(questions.length, 22);
  assert.equal(titleAt, 18);
  assert.equal(questions.filter(q => !q.choices.length).length, 1);
  for (const q of questions.filter(q => q.choices.length)) {
    assert.ok(q.choices.length <= 4 && q.choices.includes(q.example));
  }
});

test("each option survives the short table code, including high digits", () => {
  for (let i = 0; i < questions.length; i++) {
    for (const option of questions[i].choices) {
      const sheet = [...picks];
      sheet[i] = option;
      const compact = encode(sheet).toLowerCase().replaceAll("-", "");
      assert.deepEqual(decode(compact, sheet[titleAt]), sheet);
    }
  }
  const last = questions.map(q => q.choices.at(-1) || "The Office");
  assert.deepEqual(decode(encode(last), "The Office"), last);
});

test("reject incomplete sheets, wrong editions, typos, empty or duplicate teams", () => {
  assert.throws(() => encode([]));
  assert.throws(() => decode(code, "  "));
  assert.throws(() => decode("X" + code.slice(1), "The Office"));
  assert.throws(() => decode(code.slice(0, 2) + "1" + code.slice(3), "The Office"));
  assert.throws(() => register(emptyBoard, " ", code, "The Office"));
  const saved = register(emptyBoard, "Table  A", code, "The Office");
  assert.throws(() => register(saved, " table a ", code, "The Office"));
  assert.equal(emptyBoard.entries.length, 0);
});

test("accept aliases, rank ties equally and rescore when the MC changes an answer", () => {
  const winner = encode(emptyBoard.key);
  let b = register(emptyBoard, "A", winner, "Parks & Recreation");
  b = register(b, "B", winner, "THE OFFICE!");
  b = register(b, "C", winner, "Another movie");
  assert.deepEqual(scores(b).map(r => [r.rank, r.points]), [[1,22],[1,22],[3,21]]);
  assert.equal(scores({ ...b, key: b.key.map((s, i) => i === titleAt ? "Another movie" : s) })[0].name, "C");
});

test("demo is separate, moving slides conceals the next answer and respects bounds", () => {
  const demo = practiceBoard();
  assert.equal(demo.entries.length, 3);
  const next = show({ ...demo, revealed: true }, 1);
  assert.equal(next.revealed, false);
  assert.equal(next.slide, 1);
  assert.equal(show(next, -2).slide, -1);
  assert.equal(show(next, 99).slide, 22);
});

test("demo tables use the MC’s saved key without changing it", () => {
  const key = [...picks];
  key[titleAt] = "Inception / The Matrix";
  const demo = practiceBoard({ ...emptyBoard, key });
  assert.equal(demo.entries[0].answers[titleAt], "Inception");
  assert.equal(demo.key[titleAt], "Inception / The Matrix");
  assert.deepEqual(demo.key, key);
});

test("recover a stored board and reject malformed snapshots", () => {
  assert.ok(isBoard(JSON.parse(JSON.stringify(practiceBoard()))));
  assert.equal(isBoard({ ...emptyBoard, key: [] }), false);
  assert.equal(isBoard({ ...emptyBoard, entries: [null] }), false);
  assert.equal(isBoard({ ...emptyBoard, slide: 99 }), false);
});
