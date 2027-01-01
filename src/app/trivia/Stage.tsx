"use client";

import { questions } from "@/content/trivia";
import { RevealArt } from "./QuizChoices";
import { countAt, maxPoints, type Row, type State } from "./game";

export function Leaderboard({ rows, current }: { rows: Row[]; current?: string }) {
  return (
    <ol className="quiz-standings" aria-label="Player rankings">
      {rows.map(row => (
        <li key={row.id} aria-current={current === row.id ? "true" : undefined}>
          <span>#{row.rank}</span>
          <span>{row.name}{current === row.id && <strong> · You</strong>}</span>
          <b>{row.points}/{maxPoints}</b>
        </li>
      ))}
    </ol>
  );
}

export function Stage({ board, rows, answer, alternate, open }: State) {
  const q = questions[board.slide];
  return (
    <div className="quiz-stage" aria-live="polite">
      <p className="mono-caps quiz-tag">
        Wedding trivia · {open ? "Entries open" : "Entries closed"}
      </p>
      {board.slide < 0 ? (
        <>
          <h1 className="display">How well do you <em>know us?</em></h1>
          <p>{rows.length} {rows.length === 1 ? "player" : "players"} on the leaderboard</p>
        </>
      ) : q ? (
        <>
          <p className="mono-caps">Question {board.slide + 1} of {questions.length}</p>
          <h1 className="display">{q.prompt}</h1>
          {board.revealed && answer ? (
            <div className="quiz-enter">
              <RevealArt index={board.slide} answer={answer} />
              <p className="quiz-reveal">{answer}</p>
              {alternate && <p>{alternate} also earns a point.</p>}
              {board.slide === countAt && <p>3 points for an exact guess · 2 within 5 · 1 within 10</p>}
            </div>
          ) : <p>{board.slide === countAt ? "What was your guess?" : "What did you pick?"}</p>}
        </>
      ) : (
        <>
          <h1 className="display">{rows.length > 10 ? "Top 10 players" : "Leaderboard"}</h1>
          {!rows.length && <p>Waiting for the first player.</p>}
          <Leaderboard rows={rows.slice(0, 10)} />
        </>
      )}
    </div>
  );
}
