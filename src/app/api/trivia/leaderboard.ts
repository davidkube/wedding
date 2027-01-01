import "server-only";
import { createHash } from "node:crypto";
import { questions } from "../../../content/trivia";
import { complete, displayName, isBoard, type State, type Row } from "../../trivia/game";
import { answers, alternate, score } from "./scoring";
import { database, scope } from "./database";

export class Problem extends Error {
  constructor(message: string, readonly status = 409) { super(message); }
}

export async function standings(): Promise<State> {
  const db = await database();
  // A single snapshot keeps the projector and the results from different rounds apart.
  const [game] = await db<{
    round: string; open: boolean; slide: number; revealed: boolean; revision: number; rows: Row[];
  }[]>`
    select r.*, coalesce((
      select json_agg(s order by points desc, name, id) from (
        select id, nickname as name, points, rank() over (order by points desc)::int as rank
        from wedding_scores where round = r.round and not removed
      ) s
    ), '[]'::json) as rows from wedding_rounds r where event = ${scope()}`;
  const { round, open, slide, revealed, revision, rows } = game;
  const show = !open && revealed && !!questions[slide];
  return { round, open, revision, rows, board: { slide, revealed: show },
    ...(show ? { answer: answers[slide], alternate: alternate[slide] } : {}) };
}

export type Input = Record<string, unknown>;
const uuid = (s: unknown): s is string => typeof s === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(s);

export async function record(input: Input) {
  const { playerId, answers: sheet, round } = input;
  const name = typeof input.name === "string" ? displayName(input.name).normalize() : "";
  if (!uuid(playerId) || !uuid(round) || !name || name.length > 32 ||
    /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(name) ||
    !Array.isArray(sheet) || sheet.length !== questions.length ||
    !questions.every((_, i) => complete(i, sheet[i]))) {
    throw new Problem("Check your name and answer all 22 questions.", 400);
  }
  const normalized = name.normalize("NFKC").toLowerCase();
  const fingerprint = createHash("sha256").update(JSON.stringify([playerId, name, sheet])).digest("hex");
  const points = score(sheet);
  const db = await database();
  const receipt = await db.begin(async tx => {
    // Shared locks allow simultaneous players, but prevent a close/reset mid-submit.
    const [current] = await tx`select round, open from wedding_rounds where event = ${scope()} for share`;
    if (round !== current.round) throw new Problem("A new round has started. Please start again.");
    if (current.open) {
      const [added] = await tx`insert into wedding_scores
        (round, submission, nickname, normalized, points, fingerprint)
        values (${round}, ${playerId}, ${name}, ${normalized}, ${points}, ${fingerprint})
        on conflict do nothing returning id`;
      if (added) return String(added.id);
    }
    // A fresh statement sees a conflicting transaction after its commit.
    const [saved] = await tx`select id, removed, fingerprint from wedding_scores
      where round = ${round} and submission = ${playerId}`;
    if (saved?.removed) throw new Problem("The MC removed this entry.");
    if (saved) {
      if (saved.fingerprint !== fingerprint) throw new Problem("Your original entry was already submitted. Changes were not saved.");
      return String(saved.id);
    }
    if (!current.open) throw new Problem("Submissions are closed.");
    throw new Problem("That nickname is taken. Try adding an initial.");
  });
  return { ...await standings(), receipt };
}

export async function control(input: Input) {
  const db = await database();
  const event = scope();
  await db.begin(async tx => {
    const [current] = await tx`select * from wedding_rounds where event = ${event} for update`;
    if (input.round !== current.round || input.revision !== current.revision) {
      throw new Problem("The round changed. Refresh and try again.");
    }
    switch (input.action) {
      case "board": {
        const b = input.board;
        if (!isBoard(b) || (b.revealed && !questions[b.slide])) throw new Problem("Invalid slide.", 400);
        if (b.revealed && current.open) throw new Problem("Close submissions before revealing answers.");
        await tx`update wedding_rounds set slide = ${b.slide}, revealed = ${b.revealed},
          revision = revision + 1 where event = ${event}`;
        break;
      }
      case "close":
        await tx`update wedding_rounds set open = false, revision = revision + 1 where event = ${event}`;
        break;
      case "reset":
        if (current.open || input.confirm !== "RESET") throw new Problem("Close entries and confirm the reset.");
        await tx`update wedding_rounds set round = gen_random_uuid(), open = true,
          slide = -1, revealed = false, revision = revision + 1 where event = ${event}`;
        break;
      case "remove":
        if (!uuid(input.id)) throw new Problem("Invalid player.", 400);
        await tx`update wedding_scores set removed = true, normalized = id::text || ':removed', nickname = ''
          where round = ${current.round} and id = ${input.id}`;
        await tx`update wedding_rounds set revision = revision + 1 where event = ${event}`;
        break;
      default: throw new Problem("Unknown action.", 400);
    }
  });
  return standings();
}
