import "server-only";
import { questions } from "../../../content/trivia";
import { complete, countAt, titleAt } from "../../trivia/game";

// Keep this module outside all client component import trees.
export const answers = [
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
] as const;
export const alternate: Record<number, string | undefined> = { 11: "16:00" };

export function score(sheet: string[]): number {
  return questions.reduce((points, _, i) => {
    const answer = sheet[i];
    if (!complete(i, answer)) return points;
    if (i === countAt) {
      const delta = Math.abs(Number(answer) - Number(answers[i]));
      return points + (delta === 0 ? 3 : delta <= 5 ? 2 : delta <= 10 ? 1 : 0);
    }
    if (i === titleAt) {
      const selected = new Set(answer.split(" / "));
      const correct = answers[i].split(" / ");
      return points + Number(selected.size === correct.length && correct.every(t => selected.has(t)));
    }
    return points + Number(answer === answers[i] || answer === alternate[i]);
  }, 0);
}
