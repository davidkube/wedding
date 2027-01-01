"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { questions } from "@/content/trivia";
import { Stage } from "../Stage";
import { isBoard, emptyBoard, practiceBoard, register, scores, show, titleAt } from "../game";
import { useSaved } from "../useSaved";

export default function Host() {
  const [board, save, temporary] = useSaved("board", emptyBoard, isBoard);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ code: "", name: "", title: "" });
  const rows = scores(board);
  const n = questions.length;
  const { slide, practice } = board;
  function add() {
    try {
      const next = register(board, form.name, form.code, form.title);
      save(next);
      setError("");
      setForm({ code: "", name: "", title: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check your entry.");
    }
  }
  function reset() {
    if (practice || confirm("Clear the saved standings and return to the lobby? Your answer key will be kept.")) {
      save({ ...emptyBoard, key: board.key });
      setError("");
    }
  }
  function setAnswer(index: number, value: string) {
    save({ ...board, key: board.key.map((item, i) => i === index ? value : item) });
  }

  return (
    <section className="quiz-host">
      <div className="quiz-row">
        <h1 className="display">MC desk</h1>
        <Link className="quiz-link" href="/trivia">Guest view ↗</Link>
      </div>
      <p>Rehearsal · This browser holds the scores and sample key. Guests show you their entry or send it to you. Open the projector in a second tab on this computer.</p>
      {temporary && <p role="alert">Storage blocked. Keep this tab open. The projector cannot sync.</p>}
      <div className="quiz-desk">
        <div className="quiz-paper">
          <h2 className="display">The tables</h2>
          {practice ? (
            <p>Three sample tables are playing. Reset the demo to accept your own entries. Your answer key will be kept.</p>
          ) : (
            <form onSubmit={e => { e.preventDefault(); add(); }}>
              <label>Code or full copied entry
                <input placeholder="Paste the line or enter a code" value={form.code} maxLength={160}
                  autoComplete="off" onChange={e => {
                    const [code, name, title] = e.target.value.split("|");
                    setForm(name !== undefined && title !== undefined
                      ? { code: code.trim(), name: name.trim(), title: title.trim() }
                      : { ...form, code: e.target.value });
                  }} />
              </label>
              <label>Table name
                <input value={form.name} maxLength={32} onChange={e => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>Film or series · Question 19
                <input value={form.title} maxLength={80} onChange={e => setForm({ ...form, title: e.target.value })} />
              </label>
              {error && <p className="quiz-error" role="alert">{error}</p>}
              <Button type="submit">Add table →</Button>
            </form>
          )}
          {!rows.length && <button className="quiz-link" onClick={() => {
            save(practiceBoard(board));
            setError("");
          }}>Try a reveal with three sample tables →</button>}
          <div aria-live="polite">
            {rows.map(row => (
              <div className="quiz-entry" key={row.name}>
                <div className="quiz-row">
                  <strong>{row.rank}. {row.name}</strong>
                  <b>{row.points}/{n}</b>
                </div>
                <div className="quiz-row">
                  <span>Q19 · {row.title}</span>
                  {!practice && <button className="quiz-link" onClick={() => {
                    if (confirm("Remove " + row.name + " from the standings?")) {
                      save({ ...board, entries: board.entries.filter(e => e.name !== row.name) });
                    }
                  }}>Remove</button>}
                </div>
              </div>
            ))}
          </div>
          <details>
            <summary>Review the answer key</summary>
            <p>Only the boat and ceremony time come directly from the website. The other options and keys need confirmation. Changes re-score every table on this device.</p>
            {questions.map((q, i) => (
              <label key={q.prompt}>{i + 1}. {q.prompt}
                {i === titleAt ? (
                  <>
                    <small>Separate accepted titles and alternate spellings with a /</small>
                    <input value={board.key[i]} maxLength={500} onChange={e => setAnswer(i, e.target.value)} />
                  </>
                ) : (
                  <select value={board.key[i]} onChange={e => setAnswer(i, e.target.value)}>
                    {q.choices.map(c => <option key={c}>{c}</option>)}
                  </select>
                )}
              </label>
            ))}
            <button className="quiz-link" onClick={() => {
              if (confirm("Restore the sample answer key and rescore all tables?")) {
                save({ ...board, key: emptyBoard.key, revealed: false });
              }
            }}>Restore sample key</button>
          </details>
          <button className="quiz-link" onClick={reset}>{practice ? "Reset demo" : "Reset rehearsal"}</button>
        </div>
        <div className="quiz-controls">
          <div className="quiz-row">
            <h2 className="display">On screen</h2>
            <LinkButton variant="light" href="/trivia/screen" target="_blank" rel="noopener">Projector ↗</LinkButton>
          </div>
          <Stage board={board} />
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
            <button className="quiz-link" onClick={() => save(show(board, n))}>Show standings →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
