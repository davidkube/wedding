"use client";

import Link from "next/link";
import { Stage } from "../Stage";
import { isBoard, emptyBoard } from "../game";
import { useSaved } from "../useSaved";

export default function Screen() {
  const [board] = useSaved("board", emptyBoard, isBoard);
  return (
    <section className="quiz-projector">
      <Stage board={board} />
      {board.slide === -1 && (
        <p className="quiz-note">Open the <Link className="quiz-link" href="/trivia/host" target="_blank" rel="noopener">MC desk</Link> in another tab of this browser to start.</p>
      )}
    </section>
  );
}
