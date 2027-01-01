"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { gallery } from "@/content";
import { questions } from "@/content/trivia";
import { displayName, isSheet, titleAt } from "./game";
import { useSaved } from "./useSaved";
import { requestStandings, useStandings } from "./useStandings";
import { Leaderboard } from "./Stage";

const total = questions.length;
const blank = { playerId: "", name: "", answers: questions.map(() => ""), step: -1, editing: false };
const portrait = gallery.stills[0].image;

function isRound(value: unknown): value is typeof blank {
  const round = value as typeof blank | null;
  return !!round && isSheet(round.answers) && typeof round.name === "string" &&
    typeof round.playerId === "string" && (round.step < 0 || !!round.playerId) &&
    typeof round.editing === "boolean" && Number.isInteger(round.step) &&
    round.step >= -1 && round.step <= total + 1;
}

function focusTitle() {
  window.scrollTo({ top: 0, behavior: "instant" });
  requestAnimationFrame(() => document.getElementById("quiz-title")?.focus({ preventScroll: true }));
}

export default function Play() {
  const [round, save, temporary] = useSaved("player", blank, isRound);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const { playerId, step, name, answers, editing } = round;
  const question = questions[step];
  const nickname = displayName(name);
  const submitted = step === total + 1;
  const { rows, error: refreshError, setRows, retry } = useStandings(submitted);
  const mine = rows?.find(row => row.name === nickname);
  const validTitle = /[a-z0-9]/i.test(answers[titleAt].normalize("NFKD"));
  const done = questions.every((q, i) => i === titleAt ? validTitle : q.choices.includes(answers[i]));

  function move(to: number, edit = false) {
    // Allocate once, before any network request. A timeout can safely reuse the same ID.
    save({ ...round, playerId: playerId || crypto.randomUUID(), step: to, editing: edit });
    setError("");
    focusTitle();
  }
  function select(answer: string) {
    save({ ...round, answers: answers.map((a, i) => i === step ? answer : a) });
  }
  async function submit() {
    if (sending || !done || !nickname) return;
    setSending(true);
    setError("");
    try {
      const next = await requestStandings({ playerId, name: nickname, answers });
      if (!next.some(row => row.name === nickname)) {
        throw Error("Your score hasn’t appeared yet. Please try again.");
      }
      setRows(next);
      save({ ...round, name: nickname, step: total + 1, editing: false });
      focusTitle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your answers are saved. Please try again.");
    } finally {
      setSending(false);
    }
  }
  function restart() {
    save(blank);
    setRows(null);
    setError("");
    focusTitle();
  }

  return (
    <>
      {temporary && <p role="alert" className="quiz-note">Storage unavailable. Keep this tab open.</p>}
      {step === -1 ? (
        <div className="quiz-intro">
          <div>
            <p className="mono-caps quiz-tag">Wedding trivia / 22 questions</p>
            <h1 id="quiz-title" tabIndex={-1} className="display">How well do<br />you <em>know us?</em></h1>
            <p>Play at your own pace. Submit your answers to see how you rank against the other guests.</p>
            <form onSubmit={e => { e.preventDefault(); if (name.trim()) move(0); }}>
              <label htmlFor="player">Your name or nickname</label>
              <input id="player" aria-describedby="quiz-privacy" autoComplete="off" placeholder="e.g. Alex M" maxLength={32} value={name}
                onChange={e => save({ ...round, name: e.target.value })} />
              <small id="quiz-privacy">Your nickname and score will appear on the public leaderboard.</small>
              <Button type="submit" disabled={!name.trim()}>{answers.some(Boolean) ? "Continue" : "Let’s play"} →</Button>
            </form>
            <p className="quiz-note">Rehearsal · Sample answers · Temporary rankings</p>
            <Link className="quiz-link" href="/trivia/host">Open MC desk ↗</Link>
          </div>
          {portrait && <figure className="polaroid">
            <span className="tape" />
            <Image src={portrait.src} alt={portrait.alt} width={600} height={690} sizes="(max-width: 760px) 35vw, 38vw" />
            <figcaption>Love, Peighton &amp; David</figcaption>
          </figure>}
        </div>
      ) : (
        <section className="quiz-paper">
          <div className="quiz-row mono-caps">
            <span>{name}</span>
            <span>{step < total ? (step + 1) + " / " + total : "22 / 22"}</span>
          </div>
          <progress value={answers.filter(a => a.trim()).length} max={total} aria-label="Answered questions" />
          {question ? (
            <form key={step} className="quiz-enter" onSubmit={e => {
              e.preventDefault();
              if (step === titleAt ? validTitle : answers[step]) move(editing ? total : step + 1);
            }}>
              <h1 className="display" id="quiz-title" tabIndex={-1}>{question.prompt}</h1>
              {step === titleAt ? (
                <label>One title
                  <input value={answers[step]} autoComplete="off" maxLength={80}
                    placeholder="Type a film or series" onChange={e => select(e.target.value)} />
                </label>
              ) : (
                <div className="quiz-choices" role="group" aria-labelledby="quiz-title">
                  {question.choices.map((choice, i) => (
                    <button type="button" key={choice} aria-pressed={answers[step] === choice}
                      onClick={() => select(choice)}>
                      <span>{String.fromCharCode(65 + i)}</span>{choice}
                    </button>
                  ))}
                </div>
              )}
              <div className="quiz-row quiz-actions">
                {editing ? <span>Editing answer</span> :
                  <button className="quiz-link" type="button" onClick={() => move(step - 1)}>← Back</button>}
                <Button variant="secondary" type="submit" disabled={step === titleAt ? !validTitle : !answers[step]}>
                  {editing ? "Save edit" : step === total - 1 ? "Review" : "Next"} →
                </Button>
              </div>
            </form>
          ) : !submitted ? (
            <>
              <h1 className="display" id="quiz-title" tabIndex={-1}>One last look.</h1>
              <label>Public leaderboard name
                <input value={name} maxLength={32} disabled={sending} onChange={e => {
                  save({ ...round, name: e.target.value });
                  setError("");
                }} />
              </label>
              <p>Submit to share your nickname and score with the other guests. Your answers are final once you submit.</p>
              {error && <p role="alert" className="quiz-error">{error}</p>}
              <Button className="quiz-submit" disabled={sending || !done || !nickname} onClick={submit}>
                {sending ? "Submitting…" : "Submit"}
              </Button>
              <h2 className="display">Your answers</h2>
              <p>Tap an answer to edit it.</p>
              <div className="quiz-review">
                {questions.map((q, i) => (
                  <button key={q.prompt} disabled={sending} onClick={() => move(i, true)}>
                    <span>{i + 1}. {q.prompt}</span>
                    <strong>{answers[i] || "Add answer"} ↗</strong>
                  </button>
                ))}
              </div>
              <button className="quiz-link" onClick={focusTitle}>↑ Back to submit</button>
            </>
          ) : (
            <>
              <h1 className="display" id="quiz-title" tabIndex={-1}>Leaderboard</h1>
              {mine ? (
                <div className="quiz-ticket" role="status">
                  <span className="mono-caps">Your score</span>
                  <strong>{mine.points} / {total}</strong>
                  <em>Rank #{mine.rank} of {rows?.length}</em>
                </div>
              ) : rows ? (
                <>
                  <p role="status">Your score is missing from the temporary rankings. You can submit your saved answers again.</p>
                  <Button disabled={sending} onClick={submit}>{sending ? "Submitting…" : "Submit again"}</Button>
                  <button className="quiz-link" disabled={sending} onClick={() => move(total)}>Review entry</button>
                </>
              ) : !refreshError && <p role="status">Checking your rank…</p>}
              {error && <p role="alert" className="quiz-error">{error}</p>}
              {refreshError && <p role="alert" className="quiz-error">{refreshError} <button className="quiz-link" onClick={retry}>Refresh</button></p>}
              {rows && <Leaderboard rows={rows} current={nickname} />}
              <p className="quiz-disclaimer">These preview rankings are temporary and use sample answers.</p>
              <button className="quiz-link" disabled={sending} onClick={restart}>Play as another guest →</button>
            </>
          )}
        </section>
      )}
      {step >= 0 && <p className="quiz-note">Rehearsal · {temporary ? "This tab only" : "Saved on this device"} · Sample choices</p>}
    </>
  );
}
