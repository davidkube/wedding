"use client";

import Link from "next/link";
import { Button, LinkButton } from "@/components/ui/Button";
import { questions } from "@/content/trivia";
import { Stage, Leaderboard, usePresenter } from "../Stage";
import { countAt, emptyBoard, maxPoints, practiceBoard, show } from "../game";

export default function Host() {
  const { board, save, rows, error, pending, retry, temporary } = usePresenter();
  const n = questions.length;
  const { slide, practice } = board;

  return (
    <section className="quiz-host">
      <div className="quiz-row">
        <h1 className="display">MC desk</h1>
        <Link className="quiz-link" href="/trivia">Guest view ↗</Link>
      </div>
      <p>Guest scores appear automatically after submission. Open the projector in another tab of this browser to control the slides. Preview scores are temporary.</p>
      {temporary && <p role="alert">Storage blocked. Keep this tab open. The projector cannot sync.</p>}
      <div className="quiz-desk">
        <div className="quiz-paper">
          <h2 className="display">{practice ? "Demo players" : "Leaderboard"}</h2>
          {practice ? (
            <>
              <p>These three sample players are only visible here and on your projector. Guests can still submit their scores.</p>
              <button className="quiz-link" onClick={() => save(emptyBoard)}>Return to shared rankings →</button>
            </>
          ) : (
            <>
              {error ? (
                <p role="alert" className="quiz-error">{error} Scores may be out of date. <button className="quiz-link" onClick={retry}>Refresh</button></p>
              ) : <p role="status">{pending ? "Checking rankings…" : rows.length ? "Refreshing every 8 seconds" : "Waiting for the first player."}</p>}
              <button className="quiz-link" onClick={() => save(practiceBoard)}>Try a reveal with three sample players →</button>
            </>
          )}
          <Leaderboard rows={rows} />
          <details>
            <summary>Preview answer key</summary>
            <p>A perfect score is {maxPoints} points. Guests must select the full set of titles to get the film and TV question right.</p>
            <ol>
              {questions.map((q, i) => (
                <li className="quiz-entry" key={q.prompt}>
                  <p>{i + 1}. {q.prompt}</p>
                  <strong>{q.example}</strong>
                  {q.alsoAccept && <small>{q.alsoAccept.join(", ")} also earns a point.</small>}
                  {i === countAt && <small>3 points for an exact guess, 2 within 5, 1 within 10.</small>}
                </li>
              ))}
            </ol>
          </details>
        </div>
        <div className="quiz-controls">
          <div className="quiz-row">
            <h2 className="display">On screen</h2>
            <LinkButton variant="light" href="/trivia/screen" target="_blank" rel="noopener">Projector ↗</LinkButton>
          </div>
          <label className="quiz-jump">Jump to a question
            <select value={slide} onChange={e => save(show(board, Number(e.target.value)))}>
              <option value={-1}>Lobby</option>
              {questions.map((q, i) => <option key={q.prompt} value={i}>{i + 1}. {q.prompt}</option>)}
              <option value={n}>Leaderboard</option>
            </select>
          </label>
          <Stage board={board} rows={rows} />
          <div className="quiz-control-buttons">
            <Button variant="light" disabled={slide < 0} onClick={() => save(show(board, slide - 1))}>← Back</Button>
            {questions[slide] && <Button onClick={() => save({ ...board, revealed: !board.revealed })}>
              {board.revealed ? "Hide" : "Reveal"}
            </Button>}
            <Button variant={slide < 0 ? "primary" : "light"} disabled={slide === n} onClick={() => save(show(board, slide + 1))}>
              {slide < 0 ? "Begin" : slide === n - 1 ? "Results" : "Next"} →
            </Button>
          </div>
          <div className="quiz-row">
            <button className="quiz-link" onClick={() => save(show(board, -1))}>Lobby</button>
            <button className="quiz-link" onClick={() => save(show(board, n))}>Show leaderboard →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
