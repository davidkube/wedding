"use client";

import Link from "next/link";
import { Stage, usePresenter } from "../Stage";

export default function Screen() {
  const { board, rows, error, retry, temporary } = usePresenter(true);
  return (
    <section className="quiz-projector">
      <Stage board={board} rows={rows} />
      {temporary && <p className="quiz-note" role="alert">Storage blocked. The MC desk cannot sync with this screen.</p>}
      {error && <p className="quiz-note" role="alert">{error} Scores may be out of date. <button className="quiz-link" onClick={retry}>Refresh</button></p>}
      {board.slide === -1 && (
        <p className="quiz-note">Open the <Link className="quiz-link" href="/trivia/host" target="_blank" rel="noopener">MC desk</Link> in another tab of this browser to start.</p>
      )}
    </section>
  );
}
