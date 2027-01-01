import { edition, questions } from "../../content/trivia";

export type Entry = { name: string; answers: string[] };
export type Board = {
  entries: Entry[];
  key: string[];
  practice: boolean;
  slide: number; // -1 lobby, 0..21 question, 22 standings
  revealed: boolean;
};
export const titleAt = questions.findIndex(q => !q.choices.length);
export const emptyBoard: Board = {
  entries: [], key: questions.map(q => q.example), practice: false, slide: -1, revealed: false,
};

export function isSheet(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === questions.length &&
    questions.every((q, i) => typeof value[i] === "string" &&
      (!q.choices.length || !value[i] || q.choices.includes(value[i])));
}

export function isBoard(value: unknown): value is Board {
  const board = value as Board | null;
  return !!board && isSheet(board.key) && Array.isArray(board.entries) &&
    board.entries.every(e => !!e && typeof e.name === "string" && isSheet(e.answers)) &&
    typeof board.practice === "boolean" && typeof board.revealed === "boolean" &&
    Number.isInteger(board.slide) && board.slide >= -1 && board.slide <= questions.length;
}

const normal = (s: string) => s.toLowerCase().replace(/&/g, " and ")
  .normalize("NFKD").replace(/[^a-z0-9]/g, "");
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function check(payload: string) {
  const sum = Array.from(payload).reduce((n, c) => (n * 3 + alphabet.indexOf(c)) % 32, 0);
  return alphabet[sum];
}

// 21 picks fit in 42 bits. Avoid JS bitwise operators, which truncate at 32.
// This is a transcription aid for a party game, never an authentication token.
export function encode(answers: string[]) {
  let value = 0;
  questions.forEach((q, i) => {
    if (!q.choices.length) return;
    const digit = q.choices.indexOf(answers[i]);
    if (digit < 0 || digit > 3) throw Error("Finish all the multiple-choice questions first.");
    value = value * 4 + digit;
  });
  let body = "";
  for (let i = 0; i < 9; i++) {
    body = alphabet[value % 32] + body;
    value = Math.floor(value / 32);
  }
  return [edition, body.slice(0, 3), body.slice(3, 6), body.slice(6), check(body)].join("-");
}

export function decode(input: string, title: string) {
  const code = input.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  const body = code.slice(1, -1);
  const invalid = "Check the table’s code and try again.";
  if (code.length !== 11 || code[0] !== edition || code.at(-1) !== check(body)) throw Error(invalid);
  let value = 0;
  for (const c of body) {
    const digit = alphabet.indexOf(c);
    if (digit < 0) throw Error(invalid);
    value = value * 32 + digit;
  }
  if (!normal(title) || title.length > 80) throw Error("Enter the table’s film or series title.");
  const answers = questions.map(() => "");
  for (let i = questions.length - 1; i >= 0; i--) {
    const choices = questions[i].choices;
    if (!choices.length) {
      answers[i] = title.trim();
      continue;
    }
    const answer = choices[value % 4];
    if (!answer) throw Error(invalid);
    answers[i] = answer;
    value = Math.floor(value / 4);
  }
  if (value !== 0) throw Error(invalid);
  return answers;
}

export function register(board: Board, label: string, code: string, title: string): Board {
  const name = label.trim().replace(/\s+/g, " ");
  if (!name || name.length > 32) throw Error("Enter a table name of up to 32 characters.");
  if (board.entries.some(e => e.name.toLowerCase() === name.toLowerCase())) {
    throw Error("That table is already on the board. Remove its old entry before replacing it.");
  }
  const entry = { name, answers: decode(code, title) };
  return { ...board, entries: [...board.entries, entry] };
}

export function scores(board: Board) {
  const rows = board.entries.map(({ name, answers }) => {
    const points = answers.filter((a, i) =>
      i === titleAt
        ? normal(a) && board.key[i].split("/").some(t => normal(t) === normal(a))
        : board.key[i] === a
    ).length;
    return { name, points, title: answers[titleAt] };
  });
  return rows.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
    .map(row => ({ ...row, rank: rows.findIndex(r => r.points === row.points) + 1 }));
}

export function show(board: Board, slide: number): Board {
  return { ...board, slide: Math.min(questions.length, Math.max(-1, slide)), revealed: false };
}

export function practiceBoard(board: Board = emptyBoard): Board {
  const entries = ["The Lovebirds", "Table Eight", "Light’s Fan Club"].map((name, team) => ({
    name,
    answers: questions.map((q, i) => {
      if (!q.choices.length) return team === 1 ? "Friends" : board.key[i].split("/")[0].trim();
      if (i % (team + 2)) return board.key[i];
      return q.choices[(q.choices.indexOf(board.key[i]) + 1) % q.choices.length];
    }),
  }));
  return { ...emptyBoard, key: board.key, entries, practice: true, slide: 0 };
}
