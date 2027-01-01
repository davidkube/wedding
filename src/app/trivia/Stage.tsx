"use client";

import { questions } from "@/content/trivia";
import { RevealArt } from "./QuizChoices";
import { countAt, maxPoints, demoRows, emptyBoard, isBoard, isRows, type Board, type Row } from "./game";
import { useSaved } from "./useSaved";
import { useStandings } from "./useStandings";

const empty: Row[] = [];

export function usePresenter(projector = false) {
  const [board, save, temporary] = useSaved("presenter", emptyBoard, isBoard);
  const [snapshot, publish, unsynced] = useSaved("rankings", empty, isRows);
  // The projector can keep refreshing the leaderboard if the MC tab is hidden.
  const polling = !board.practice && (!projector || board.slide < 0 || board.slide === questions.length);
  const { error, retry, rows } = useStandings(polling, publish);
  return {
    board, save, retry,
    rows: board.practice ? demoRows : snapshot,
    pending: polling && !rows && !error,
    error: polling ? error : "",
    temporary: temporary || unsynced,
  };
}

export function Leaderboard({ rows, current }: { rows: Row[]; current?: string }) {
  return (
    <ol className="quiz-standings" aria-label="Player rankings">
      {rows.map(row => (
        <li key={row.name} aria-current={current === row.name ? "true" : undefined}>
          <span>#{row.rank}</span>
          <span>{row.name}{current === row.name && <strong> · You</strong>}</span>
          <b>{row.points}/{maxPoints}</b>
        </li>
      ))}
    </ol>
  );
}

export function Stage({ board, rows }: { board: Board; rows: Row[] }) {
  const q = questions[board.slide];
  return (
    <div className="quiz-stage" aria-live="polite">
      <p className="mono-caps quiz-tag">
        {board.practice ? "Demo players" : "Wedding trivia"} · Rehearsal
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
          {board.revealed ? (
            <div className="quiz-enter">
              <RevealArt index={board.slide} answer={q.example} />
              <p className="quiz-reveal">{q.example}</p>
              {q.alsoAccept && <p>{q.alsoAccept.join(", ")} also earns a point.</p>}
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
