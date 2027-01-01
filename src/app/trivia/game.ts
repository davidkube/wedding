import { questions } from "../../content/trivia";

export type Row = { name: string; points: number; rank: number };
export type Board = {
  practice: boolean;
  slide: number; // -1 lobby, 0..21 questions, 22 standings
  revealed: boolean;
};
export const titleAt = questions.findIndex(q => !q.choices.length);
export const emptyBoard: Board = { practice: false, slide: -1, revealed: false };

export function isSheet(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === questions.length &&
    questions.every((q, i) => typeof value[i] === "string" &&
      (i === titleAt ? value[i].length <= 80 : !value[i] || q.choices.includes(value[i])));
}

export function isBoard(value: unknown): value is Board {
  const board = value as Board | null;
  return !!board && typeof board.practice === "boolean" && typeof board.revealed === "boolean" &&
    Number.isInteger(board.slide) && board.slide >= -1 && board.slide <= questions.length;
}

export function isRows(value: unknown): value is Row[] {
  return Array.isArray(value) && value.every(row => !!row &&
    typeof row.name === "string" && row.name.trim() && row.name.length <= 32 &&
    Number.isInteger(row.points) && row.points >= 0 && row.points <= questions.length &&
    Number.isInteger(row.rank) && row.rank > 0 && row.rank <= value.length);
}

export const displayName = (name: string) => name.trim().replace(/\s+/g, " ");
const normalTitle = (s: string) => s.toLowerCase().replace(/&/g, " and ")
  .normalize("NFKD").replace(/[^a-z0-9]/g, "");

export function score(answers: string[]): number {
  return questions.filter((q, i) => {
    const answer = answers[i];
    if (!answer) return false;
    if (i !== titleAt) return answer === q.example;
    const title = normalTitle(answer);
    return title && q.example.split("/").some(alias => normalTitle(alias) === title);
  }).length;
}

export function show(board: Board, slide: number): Board {
  return { ...board, slide: Math.min(questions.length, Math.max(-1, slide)), revealed: false };
}

// Demo players stay in the presenter view and never enter the shared rankings.
export const practiceBoard: Board = { ...emptyBoard, practice: true, slide: 0 };
export const demoRows: Row[] = ["Maya", "Luke", "Zoe"].map((name, i) => {
  const picks = questions.map((q, j) => {
    if (j === titleAt) return q.example.split("/")[0].trim();
    return j < (i + 1) * 3 ? q.choices.find(c => c !== q.example)! : q.example;
  });
  return { name, points: score(picks), rank: i + 1 };
});
