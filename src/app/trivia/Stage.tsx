import { questions } from "@/content/trivia";
import { scores, type Board } from "./game";

export function Stage({ board }: { board: Board }) {
  const q = questions[board.slide];
  const rows = scores(board);
  return (
    <div className="quiz-stage" aria-live="polite">
      <p className="mono-caps quiz-tag">
        {board.practice ? "Demo tables" : "Wedding trivia"} · Rehearsal
      </p>
      {board.slide < 0 ? (
        <>
          <h1 className="display">How well do you <em>know us?</em></h1>
          <p>{rows.length} {rows.length === 1 ? "table" : "tables"} on the board</p>
        </>
      ) : q ? (
        <>
          <p className="mono-caps">Question {board.slide + 1} of {questions.length}</p>
          <h1 className="display">{q.prompt}</h1>
          {board.revealed ? <p className="quiz-reveal quiz-enter">{board.key[board.slide]}</p> : <p>What did you pick?</p>}
        </>
      ) : (
        <>
          <h1 className="display">The <em>standings</em></h1>
          {rows.length === 0 && <p>Waiting for the first table.</p>}
          <ol className="quiz-standings">
            {rows.map(row => (
              <li key={row.name}><span>{row.rank}</span><span>{row.name}</span><b>{row.points}/{questions.length}</b></li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
