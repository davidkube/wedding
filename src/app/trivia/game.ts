import { questions } from "../../content/trivia";

export type Row = { name: string; points: number; rank: number };
export type Board = {
  practice: boolean;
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
export const emptyBoard: Board = { practice: false, slide: -1, revealed: false };

export function isSheet(value: unknown): value is string[] {
  return Array.isArray(value) && value.length === questions.length &&
    questions.every((_, i) => value[i] === "" || complete(i, value[i]));
}

export function isBoard(value: unknown): value is Board {
  const board = value as Board | null;
  return !!board && typeof board.practice === "boolean" && typeof board.revealed === "boolean" &&
    Number.isInteger(board.slide) && board.slide >= -1 && board.slide <= questions.length;
}

export function isRows(value: unknown): value is Row[] {
  return Array.isArray(value) && value.every(row => !!row &&
    typeof row.name === "string" && row.name.trim() && row.name.length <= 32 &&
    Number.isInteger(row.points) && row.points >= 0 && row.points <= maxPoints &&
    Number.isInteger(row.rank) && row.rank > 0 && row.rank <= value.length);
}

export const displayName = (name: string) => name.trim().replace(/\s+/g, " ");
export function score(answers: string[]): number {
  return questions.reduce((points, q, i) => {
    const answer = answers[i];
    if (!complete(i, answer)) return points;
    if (i === countAt) {
      const delta = Math.abs(Number(answer) - Number(q.example));
      return points + (delta === 0 ? 3 : delta <= 5 ? 2 : delta <= 10 ? 1 : 0);
    }
    if (i === titleAt) {
      const selected = new Set(answer.split(" / "));
      const correct = q.example.split(" / ");
      return points + Number(selected.size === correct.length && correct.every(t => selected.has(t)));
    }
    return points + Number(answer === q.example || !!q.alsoAccept?.includes(answer));
  }, 0);
}

export function show(board: Board, slide: number): Board {
  return { ...board, slide: Math.min(questions.length, Math.max(-1, slide)), revealed: false };
}

// Demo players stay in the presenter view and never enter the shared rankings.
export const practiceBoard: Board = { ...emptyBoard, practice: true, slide: 0 };
export const demoRows: Row[] = ["Maya", "Luke", "Zoe"].map((name, i) => {
  const picks = questions.map((q, j) => {
    return j < (i + 1) * 3 ? q.choices.find(c => c !== q.example)! : q.example;
  });
  return { name, points: score(picks), rank: i + 1 };
});
