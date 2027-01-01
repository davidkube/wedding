"use client";

import { Stage } from "../Stage";
import { useStandings } from "../useStandings";

export default function Screen() {
  const { state, error, retry } = useStandings("screen");
  return (
    <section className="quiz-projector">
      {state ? <Stage {...state} /> : <p className="quiz-note">Connecting to the MC…</p>}
      {error && <p className="quiz-note" role="alert">{error} Scores may be out of date. <button className="quiz-link" onClick={retry}>Refresh</button></p>}
    </section>
  );
}
