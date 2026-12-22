"use client";

import { useState } from "react";
import { Action, Run, score, start, step } from "../game/engine";
import { days } from "../game/days";
import { Board } from "./Board";

export default function Game() {
  const [run, setRun] = useState<Run | null>(null);
  function act(action: Action) {
    setRun(current => current && current === run ? step(current, action) : current);
  }
  return <main onKeyDown={e => {if (e.repeat) e.preventDefault()}}>
    <header><button onClick={() => setRun(null)}>Tabstorm</button>{run?.day.title}</header>
    {!run ? <section className="window intro">
      <h1>Finish the task.<br/>Survive the tabs.</h1>
      <p>Finish three tasks before time runs out. Switching tabs costs a minute, but one reply unlocks crucial work.</p>
      {days.map(d => <button key={d.seed} className="primary" onClick={() => setRun(start(d))}>Play {d.title} · {d.horizon}m</button>)}
    </section> : run.status === "playing" ? <Board run={run} act={act}/> :
    <section className="window intro">
      <h1>{run.status === "won" ? "Day saved!" : "Out of time"}</h1>
      <p>{run.missed.join(", ")}</p>
      <p>{score(run)} pts · {run.switches} minutes switching</p>
      <button className="primary" onClick={() => setRun(start(run.day))}>Same day again</button>
    </section>}
  </main>;
}
