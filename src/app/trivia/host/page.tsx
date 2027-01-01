"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { questions } from "@/content/trivia";
import { Stage } from "../Stage";
import { countAt, maxPoints, show, type Board } from "../game";
import { request, RequestError, useStandings } from "../useStandings";

export default function Host() {
  const [busy, setBusy] = useState(false);
  const { state, error, locked, setLocked, setState, retry } = useStandings("host", !busy);
  const [message, setMessage] = useState("");
  async function act(action: string, values: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const next = await request({ action, round: state?.round, revision: state?.revision, ...values });
      if (action === "logout" || action === "login") {
        setState(null);
        setLocked(action === "logout");
      } else {
        setState({ ...state, ...next });
      }
    } catch (e) {
      if (e instanceof RequestError && e.status === 401) { setLocked(true); setState(null); }
      setMessage(e instanceof Error ? e.message : "Try again.");
    } finally { retry(); setBusy(false); }
  }
  if (locked) return (
    <section className="quiz-paper">
      <h1 className="display">MC desk</h1>
      <form onSubmit={e => {
        e.preventDefault();
        const password = new FormData(e.currentTarget).get("password");
        e.currentTarget.reset();
        void act("login", { password });
      }}>
        <label>MC password<input type="password" name="password" autoComplete="current-password" required /></label>
        {message && <p role="alert">{message}</p>}
        <Button type="submit" disabled={busy}>Sign in</Button>
      </form>
    </section>
  );
  if (!state) return <p className="quiz-note">{error || "Checking access…"} <button className="quiz-link" onClick={retry}>Refresh</button></p>;
  const { rows, open, board } = state;
  const { slide } = board;
  const n = questions.length;
  const save = (next: Board) => act("board", { board: next });
  return (
    <section className="quiz-host">
      <div className="quiz-row">
        <h1 className="display">MC desk</h1>
        <Link className="quiz-link" href="/trivia">Guest view ↗</Link>
        <button className="quiz-link" onClick={() => act("logout")}>Sign out</button>
      </div>
      <p>Open /trivia/screen on the projector, even on another device. Close entries before revealing the answers. Closing is final for this round.</p>
      {(message || error) && <p role="alert">{message || error} <button className="quiz-link" onClick={retry}>Refresh</button></p>}
      <div className="quiz-desk">
        <div className="quiz-paper">
          <h2 className="display">Leaderboard · {rows.length}</h2>
          <div className="quiz-row">
            <a className="quiz-link" href="/api/trivia?view=csv" download>Export CSV</a>
            {open ? <Button disabled={busy} onClick={() => {
              if (confirm("Close this round to all new entries and enable reveals?")) void act("close");
            }}>Close entries</Button> : <Button disabled={busy} onClick={() => {
              if (prompt("Export results first. Type RESET to clear the board and start a new round.") === "RESET")
                void act("reset", { confirm: "RESET" });
            }}>New round</Button>}
          </div>
          <details>
            <summary>Answer key · {maxPoints} points</summary>
            <ol>{questions.map((q,i) => (
              <li className="quiz-entry" key={q.prompt}>
                <p>{i+1}. {q.prompt}</p><strong>{state.answers?.[i]}</strong>
                {state.alternateKey?.[i] && <small> · {state.alternateKey[i]} also earns a point.</small>}
                {i === countAt && <small> · 3 exact, 2 within five, 1 within ten.</small>}
              </li>
            ))}</ol>
          </details>
          <ol className="quiz-standings">{rows.map(row => (
            <li key={row.id}><span>#{row.rank}</span><span>{row.name} · {row.points}/{maxPoints}</span>
              <button className="quiz-link" disabled={busy} onClick={() => {
                if (confirm("Remove " + row.name + " from this round?")) void act("remove", { id: row.id });
              }}>Remove</button>
            </li>
          ))}</ol>
        </div>
        <div className="quiz-controls">
          <div className="quiz-row">
            <h2 className="display">On screen</h2>
            <LinkButton variant="light" href="/trivia/screen" target="_blank" rel="noopener">Projector ↗</LinkButton>
          </div>
          <label className="quiz-jump">Jump to a question
            <select value={slide} disabled={busy} onChange={e => save(show(board, Number(e.target.value)))}>
              <option value={-1}>Lobby</option>
              {questions.map((q, i) => <option key={q.prompt} value={i}>{i + 1}. {q.prompt}</option>)}
              <option value={n}>Leaderboard</option>
            </select>
          </label>
          <Stage {...state} />
          <div className="quiz-control-buttons">
            <Button variant="light" disabled={busy || slide < 0} onClick={() => save(show(board, slide - 1))}>← Back</Button>
            {questions[slide] && <Button disabled={open || busy} onClick={() => save({ ...board, revealed: !board.revealed })}>
              {board.revealed ? "Hide" : "Reveal"}
            </Button>}
            <Button disabled={busy || slide === n} onClick={() => save(show(board, slide + 1))}>
              {slide < 0 ? "Begin" : slide === n - 1 ? "Results" : "Next"} →
            </Button>
          </div>
          <div className="quiz-row">
            <button className="quiz-link" disabled={busy} onClick={() => save(show(board, -1))}>Lobby</button>
            <button className="quiz-link" disabled={busy} onClick={() => save(show(board, n))}>Show leaderboard →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
