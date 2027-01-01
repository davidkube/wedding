import Image from "next/image";
import { useState } from "react";
import { questions } from "@/content/trivia";
import { countAt, titleAt } from "./game";
import { MapChoices } from "./MapChoices";
import { picture } from "./pictures";
import { Badge, Clock, Glove, Postcard } from "./Illustrations";

type Props = { index: number; value: string; onChange: (answer: string) => void };
type Face = { index: number; option: number };

const formats = [
  "map", "postcard", "portrait", "portrait", "map", "boxing", "matchbox",
  "menu", "map", "portrait", "calendar", "clock", "map", "pet", "photo",
  "badge", "photo", "photo", "poster", "count", "map", "flights",
];

function Photo({ index, option }: Face) {
  const { src, portrait } = picture(index, option);
  const [failed, setFailed] = useState(false);
  return (
    <span className="pick-frame" aria-hidden="true">
      {failed ? <span className="pick-placeholder">P &amp; D</span> : portrait ? (
        // Both choices reuse the same full-resolution still. Crop at layout size
        // so a small, compressed thumbnail never gets magnified on high-DPI phones.
        <Image src={src} alt="" width={1600} height={1067} unoptimized
          onError={() => setFailed(true)}
          style={{ position: "absolute", maxWidth: "none", width: "400%", height: "auto",
            left: -portrait.x / 4 + "%", top: -portrait.y / 5 + "%" }} />
      ) : (
        <Image src={src} alt="" fill unoptimized={src.startsWith("/images/trivia/") || src.startsWith("data:")}
          sizes="(max-width: 600px) 46vw, 300px" onError={() => setFailed(true)}
          style={{ objectFit: "cover" }} />
      )}
    </span>
  );
}

function ChoiceFace({ index, option }: Face) {
  const choice = questions[index].choices[option];
  const label = <span className="pick-label">{choice}</span>;
  switch (formats[index]) {
    case "portrait":
    case "boxing":
      return (
        <>
          <Photo index={index} option={option} />
          {index === 5 ? <Glove /> : <span className="tape" />}
          {label}
        </>
      );
    case "photo":
    case "poster":
      return <><Photo index={index} option={option} />{label}</>;
    case "postcard":
      return <><Postcard option={option} />{label}</>;
    case "matchbox":
      return (
        <>
          <span className="pick-match-print">
            <span className="pick-motif" aria-hidden="true">{option === 3
              ? <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="16" cy="6" r="3" /><path d="M16 9V27M10 13H22M4 18Q16 36 28 18M4 23V18H9M23 18H28V23" /></svg>
              : ["✦", "♛", "✳"][option]}</span>
            {label}
          </span>
          <span aria-hidden="true" className="pick-strike" />
        </>
      );
    case "menu":
      return (
        <>
          <span className="pick-order mono-caps">0{option + 1}</span>
          {label}
          <span className="pick-leader" aria-hidden="true" />
        </>
      );
    case "calendar": {
      const [date, month, year] = choice.split(" ");
      return (
        <>
          <span className="pick-month">{month}</span>
          <span className="pick-date">{date}</span>
          <span className="mono-caps">{year}</span>
        </>
      );
    }
    case "clock":
      return <><Clock time={choice} />{label}</>;
    case "badge":
      return <><Badge option={option} />{label}</>;
    case "flights":
      return (
        <>
          <span className="pick-flight">PD0{option + 1}</span>
          {label}
        </>
      );
    default:
      return label;
  }
}

function GuestCount({ value, onChange }: Props) {
  const guess = Number(value);
  function adjust(delta: number) {
    onChange(String(Math.max(1, Math.min(999, guess + delta))));
  }
  return (
    <div className="pick-count">
      <p className="mono-caps" id="guest-count">Number of guests</p>
      <div className="pick-stepper">
        <button type="button" aria-label="One fewer guest" disabled={guess <= 1} onClick={() => adjust(-1)}>−</button>
        <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3}
          autoComplete="off" aria-labelledby="guest-count" aria-describedby="count-help"
          placeholder="?" value={value} onChange={e => {
            const digits = e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, "");
            onChange(digits.slice(0, 3));
          }} />
        <button type="button" aria-label="One more guest" disabled={guess >= 999} onClick={() => adjust(1)}>+</button>
      </div>
      <div className="pick-jump">
        <button type="button" disabled={guess <= 1} onClick={() => adjust(-10)}>−10</button>
        <button type="button" disabled={guess >= 999} onClick={() => adjust(10)}>+10</button>
      </div>
      <p id="count-help">Type a number from 1 to 999 or use the buttons.</p>
      <div className="pick-bonus">
        <span><b>3 pts</b>Exact</span>
        <span><b>2 pts</b>Within 5</span>
        <span><b>1 pt</b>Within 10</span>
      </div>
    </div>
  );
}

export function QuizChoices(props: Props) {
  const { index, value, onChange } = props;
  function slide(direction: number) {
    const el = document.getElementById("poster-shelf");
    if (!el) return;
    const amount = el.clientWidth * 0.88;
    el.scrollBy({ left: direction * amount, behavior: "auto" });
  }
  const format = formats[index];
  if (format === "map") return <MapChoices {...props} />;
  if (index === countAt) return <GuestCount {...props} />;
  const choices = questions[index].choices;
  const multi = index === titleAt;
  const selected = multi && value ? value.split(" / ") : [value];
  const order = format === "portrait" || format === "boxing" ? [1, 0] : choices.map((_, i) => i);
  function toggle(choice: string) {
    if (!multi) return onChange(choice);
    onChange(choices.filter(c => c === choice ? !selected.includes(c) : selected.includes(c)).join(" / "));
  }

  return (
    <div className={"pick-set pick-" + format} role="group" aria-labelledby="quiz-title">
      {multi && <p className="pick-note">Choose all that apply. Match the full set to score a point.</p>}
      {format === "pet" && <Photo index={index} option={0} />}
      {format === "menu" && <p className="pick-head" aria-hidden="true">Takeaway menu</p>}
      {format === "flights" && <p className="pick-head" aria-hidden="true">✈ &nbsp; Departures</p>}
      {multi && <div className="poster-controls">
        <button type="button" aria-label="Previous posters" onClick={() => slide(-1)}>←</button>
        <span>Browse all {choices.length} titles</span>
        <button type="button" aria-label="More posters" onClick={() => slide(1)}>→</button>
      </div>}
      <div className="pick-options" id={multi ? "poster-shelf" : undefined}>
        {order.map(option => {
          const choice = choices[option];
          return (
            <button type="button" className="pick-item" key={choice} data-option={option}
              aria-label={choice} aria-pressed={selected.includes(choice)} onClick={() => toggle(choice)}>
              <ChoiceFace index={index} option={option} />
              <span aria-hidden="true" className="pick-check">✓</span>
            </button>
          );
        })}
        {format === "boxing" && <span className="pick-vs" aria-hidden="true">VS</span>}
      </div>
      {multi && <p role="status" className="pick-selected">{value ? "Selected · " + selected.join(", ") : "No titles selected yet"}</p>}
    </div>
  );
}

// The projector shows the winning artwork only after the MC reveals it.
export function RevealArt({ index, answer }: { index: number; answer: string }) {
  const format = formats[index];
  if (format === "map" || format === "count" || format === "flights" || format === "menu") return null;
  if (format === "pet") return <div className="pick-reveal pick-pet"><Photo index={index} option={0} /></div>;
  const answers = index === titleAt ? answer.split(" / ") : [answer];
  return (
    <div className={"pick-reveal pick-" + format} aria-hidden="true">
      {answers.map(choice => {
        const option = questions[index].choices.indexOf(choice);
        return option < 0 ? null : (
          <span className="pick-item" key={choice} data-option={option}>
            <ChoiceFace index={index} option={option} />
          </span>
        );
      })}
    </div>
  );
}
