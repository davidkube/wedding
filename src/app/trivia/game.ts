import { questions } from "../../content/trivia";

export type Row = { id: string; name: string; points: number; rank: number };
export type Board = {
  slide: number; // -1 lobby, 0..21 questions, 22 standings
  revealed: boolean;
};
export const titleAt = 18;
export const countAt = 19;
export const maxPoints = questions.length + 2;

// Preserve one string per answer on the wire. The review page and API share validation.
export function complete(i: number, answer: string): boolean {
  const q = questions[i];
  if (!q || typeof answer !== "string" || !answer) return false;
  if (i === countAt) return /^[1-9][0-9]{0,2}$/.test(answer);
  if (i !== titleAt) return q.choices.includes(answer);
  const selected = answer.split(" / ");
  return new Set(selected).size === selected.length && selected.every(t => q.choices.includes(t));
}

export function answerLabel(i: number, answer: string): string {
  if (!answer) return "";
  if (i === titleAt) return answer.split(" / ").join(", ");
  if (i === countAt) return answer + (answer === "1" ? " guest" : " guests");
  return answer;
}
export const emptyBoard: Board = { slide: -1, revealed: false };

export function isSheet(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === questions.length &&
    questions.every((_, i) => value[i] === "" || complete(i, value[i]));
}

export function isBoard(value: unknown): value is Board {
  const board = value as Board | null;
  return !!board && typeof board.revealed === "boolean" &&
    Number.isInteger(board.slide) && board.slide >= -1 && board.slide <= questions.length;
}

export function isRows(value: unknown): value is Row[] {
  return Array.isArray(value) && value.every(row => !!row && typeof row.id === "string" &&
    typeof row.name === "string" && row.name.trim() && row.name.length <= 32 &&
    Number.isInteger(row.points) && row.points >= 0 && row.points <= maxPoints &&
    Number.isInteger(row.rank) && row.rank > 0 && row.rank <= value.length);
}

export const displayName = (name: string) => name.trim().replace(/\s+/g, " ");

export type State = {
  round: string; open: boolean; revision: number; board: Board; rows: Row[];
  answer?: string; alternate?: string; receipt?: string;
};
export function isState(value: unknown): value is State {
  const s = value as State | null;
  return !!s && typeof s.round === "string" && typeof s.open === "boolean" &&
    Number.isInteger(s.revision) && isBoard(s.board) && isRows(s.rows);
}
export function show(board: Board, slide: number): Board {
  return { ...board, slide: Math.min(questions.length, Math.max(-1, slide)), revealed: false };
}
