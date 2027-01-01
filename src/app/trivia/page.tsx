"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { gallery } from "@/content";
import { questions } from "@/content/trivia";
import { encode, isSheet, titleAt } from "./game";
import { useSaved } from "./useSaved";

const total = questions.length;
const blank = { name: "", answers: questions.map(() => ""), step: -1, editing: false };
const portrait = gallery.stills[0].image;

function isRound(value: unknown): value is typeof blank {
  const round = value as typeof blank | null;
  return !!round && isSheet(round.answers) && typeof round.name === "string" &&
    typeof round.editing === "boolean" && Number.isInteger(round.step) &&
    round.step >= -1 && round.step <= total + 1;
}

export default function Play() {
  const [round, save, temporary] = useSaved("guest", blank, isRound);
  const [clipboard, setClipboard] = useState("");
  const { step, name, answers, editing } = round;
  const question = questions[step];
  const validTitle = /[a-z0-9]/i.test(answers[titleAt].normalize("NFKD"));
  const done = questions.every((q, i) => i === titleAt ? validTitle : q.choices.includes(answers[i]));
  function move(to: number, edit = false) {
    save({ ...round, step: to, editing: edit });
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => document.getElementById("quiz-title")?.focus({ preventScroll: true }));
  }
  function select(answer: string) {
    save({ ...round, answers: answers.map((a, i) => i === step ? answer : a) });
  }
  function restart() {
    if (confirm("Clear this phone’s answer sheet and start again?")) {
      save(blank);
      setClipboard("");
      window.scrollTo(0, 0);
    }
  }
  const code = done ? encode(answers) : "";
  const slip = [code, name.trim(), answers[titleAt].trim()].join(" | ");
  async function copy() {
    try {
      await navigator.clipboard.writeText(slip);
      setClipboard("Copied. Send it to the MC to enter your score.");
    } catch {
      setClipboard("Select the line below to copy it, or show this screen to the MC.");
    }
  }

  return (
    <>
      {temporary && <p role="alert" className="quiz-note">Storage unavailable. Keep this tab open.</p>}
      {step === -1 ? (
        <div className="quiz-intro">
          <div>
            <p className="mono-caps quiz-tag">Wedding trivia / 22 questions</p>
            <h1 id="quiz-title" tabIndex={-1} className="display">How well do<br />you <em>know us?</em></h1>
            <p>Gather your table around one phone. Answer at your own pace, then show the MC your code to join the leaderboard.</p>
            <form onSubmit={e => { e.preventDefault(); if (name.trim()) move(0); }}>
              <label htmlFor="table">Your table or team name</label>
              <input id="table" autoComplete="off" placeholder="e.g. Table 6" maxLength={32} value={name}
                onChange={e => save({ ...round, name: e.target.value.replaceAll("|", "") })} />
              <Button type="submit" disabled={!name.trim()}>{answers.some(Boolean) ? "Continue" : "Let’s play"} →</Button>
            </form>
            <p className="quiz-note">Rehearsal · Some choices and answers are examples.</p>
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
                    placeholder="Type a film or series" onChange={e => select(e.target.value.replaceAll("|", ""))} />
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
          ) : step === total || !done ? (
            <>
              <h1 className="display" id="quiz-title" tabIndex={-1}>One last look.</h1>
              <p>Tap any answer to change it. Finish to get your table code.</p>
              <div className="quiz-review">
                {questions.map((q, i) => (
                  <button key={q.prompt} onClick={() => move(i, true)}>
                    <span>{i + 1}. {q.prompt}</span>
                    <strong>{answers[i] || "Add answer"} ↗</strong>
                  </button>
                ))}
              </div>
              <Button disabled={!done} onClick={() => move(total + 1)}>Finish &amp; get code →</Button>
            </>
          ) : (
            <>
              <h1 className="display" id="quiz-title" tabIndex={-1}>Over to the MC!</h1>
              <p>Show the MC your table name, code and title, or send them the copied line. Your score goes on the board when they enter it.</p>
              <div className="quiz-ticket">
                <span className="mono-caps">Table code</span>
                <strong>{code}</strong>
                <span className="mono-caps">Question 19</span>
                <em>{answers[titleAt]}</em>
              </div>
              <div className="quiz-row">
                <Button onClick={copy}>Copy entry</Button>
                <Link className="quiz-link" href="/trivia/host">MC desk ↗</Link>
              </div>
              <p role="status">{clipboard}</p>
              {clipboard && <p className="quiz-copy">{slip}</p>}
              <button className="quiz-link" onClick={restart}>New table</button>
            </>
          )}
        </section>
      )}
      {step >= 0 && <p className="quiz-note">Rehearsal · {temporary ? "This tab only" : "Saved on this device"} · Sample choices</p>}
    </>
  );
}
