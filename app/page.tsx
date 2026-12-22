"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CircleHelp,
  Moon,
  Sun,
  Play,
  Sparkles,
  Zap,
  RotateCcw,
  X,
  Trophy,
  AlarmClock,
  Check,
} from "lucide-react";
import { Action, Run, completed, score, start, step } from "../game/engine";
import { days } from "../game/days";
import { Board } from "./Board";
import { Challenge, Remix } from "./Remix";
import { read, save } from "./storage";

type Session = { challenge: Challenge; run: Run; previous?: Run };

function Results({ session, retry, back }: { session: Session; retry: () => void; back: () => void }) {
  const { run: r, previous: p } = session;
  const won = r.status === "won";
  const rows = [
    ["Score", score(r), p && score(p)],
    ["Tasks finished", completed(r) + "/3", p && completed(p) + "/3"],
    ["Elapsed minutes", r.minute, p?.minute],
    ["Switches / setup min", r.switches + " / " + r.switches, p && p.switches + " / " + p.switches],
    ["Reply bonus", "+" + r.bonus, p && "+" + p.bonus],
  ];
  return (
    <section className="window panel results">
      <div className="medal">{won ? <Trophy /> : <AlarmClock />}</div>
      <h1>{won ? "Day saved!" : r.minute < r.day.horizon ? "Deadline missed" : "Time’s up!"}</h1>
      <p>
        {won ? "All three tasks finished on time." : r.missed.join(", ") || "Unfinished tasks remain."}
      </p>
      <div className="score">
        <strong>{score(r)}</strong> pts
      </div>
      <small>
        {completed(r)} {completed(r) === 1 ? "task" : "tasks"} × 100 + {r.bonus} reply points
      </small>
      <table>
        <thead>
          <tr>
            <th>{p ? "Same day" : "Run recap"}</th>
            {p && <th>Previous</th>}
            <th>This run</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([title, now, before]) => (
            <tr key={title}>
              <th>{title}</th>
              {p && <td>{before}</td>}
              <td>{now}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {r.switches} simulated minutes went to setup.{" "}
        {r.missed.some((m) => m.startsWith("Required"))
          ? "Handle the required reply before it expires."
          : r.log.some((a, i) => a.startsWith("handle:") && r.log[i - 1]?.startsWith("handle:"))
            ? "Your back-to-back replies shared one Inbox visit."
            : "Try answering two messages in one Inbox visit to skip a switch."}
      </p>
      <div className="buttons">
        <button className="play" onClick={retry}>
          <RotateCcw /> Same day again
        </button>
        <button onClick={back}>Choose day</button>
      </div>
    </section>
  );
}

export default function Game() {
  const [selected, select] = useState(0);
  const [session, setSession] = useState<Session>();
  const [remix, setRemix] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ button: Element; time: number; x: number; y: number } | null>(null);
  const stage = session?.run.status ?? (remix ? "remix" : "home");

  useEffect(() => {
    document.documentElement.dataset.theme = read("theme") === "dark" ? "dark" : "light";
  }, []);
  useEffect(() => {
    if (stage !== "home") screen.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);

  function toggleTheme() {
    const change = () => {
      const mode = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = mode;
      save("theme", mode);
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      // A resize can skip the animation while the theme change still takes effect.
      document.startViewTransition(change).ready.catch(() => {});
    else change();
  }
  function play(challenge: Challenge, previous?: Run) {
    setSession({ challenge, run: start(challenge.day), previous });
    setRemix(false);
  }
  function home() {
    setRemix(false);
    setSession(undefined);
  }
  function act(action: Action) {
    setSession((current) =>
      current && current === session ? { ...current, run: step(current.run, action) } : current,
    );
  }
  const day = days[selected];
  return (
    <main
      onKeyDownCapture={(e) => {
        if (e.repeat && (e.key === "Enter" || e.key === " ") && e.target instanceof HTMLButtonElement)
          e.preventDefault();
      }}
      onClickCapture={(e) => {
        if (!e.detail || stage !== "playing" || !(e.target instanceof Element)) return;
        const button = e.target.closest("button");
        if (!button) return;
        const last = pointer.current;
        // A handled message can disappear and expose another button under the pointer.
        if (
          last &&
          (last.button === button || !last.button.isConnected) &&
          e.timeStamp - last.time < 180 &&
          Math.hypot(e.clientX - last.x, e.clientY - last.y) < 12
        ) {
          e.stopPropagation();
          e.preventDefault();
          return;
        }
        pointer.current = { button, time: e.timeStamp, x: e.clientX, y: e.clientY };
      }}
    >
      <header>
        <div className="brand">
          <span>
            <Zap fill="currentColor" />
          </span>
          Tabstorm
        </div>
        <nav>
          {session && (
            <button onClick={home} aria-label="Exit">
              <ArrowLeft />
              <span>Exit</span>
            </button>
          )}
          <button onClick={() => dialog.current?.showModal()} aria-label="How to play">
            <CircleHelp />
          </button>
          <button aria-label="Toggle theme" onClick={toggleTheme}>
            <Moon className="moon" />
            <Sun className="sun" />
          </button>
        </nav>
      </header>
      <div ref={screen} className="screen" tabIndex={-1}>
        {session ? (
          <>
            <div className="dayTitle">
              <b>{session.challenge.day.title}</b>
              <small>{session.challenge.source}</small>
            </div>
            {session.run.status === "playing" ? (
              <Board run={session.run} act={act} />
            ) : (
              <Results
                session={session}
                back={home}
                retry={() => play(session.challenge, session.run)}
              />
            )}
          </>
        ) : remix ? (
          <Remix play={play} back={home} />
        ) : (
          <section className="window launcher">
            <div className="bar">
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
              day_select.exe<span className="barEnd">✦</span>
            </div>
            <div className="inside">
              <div className="hero">
                <div>
                  <h1>Tabstorm</h1>
                  <h2>Finish the task. Survive the tabs.</h2>
                  <p>
                    Beat three student deadlines while messages pile up and every switch costs a minute.
                  </p>
                </div>
                <div className="art" aria-hidden="true" />
              </div>
              <fieldset>
                <legend>Choose your day</legend>
                <div className="choices">
                  {days.map((d, i) => (
                    <button
                      className="choice"
                      key={d.seed}
                      aria-pressed={selected === i}
                      onClick={() => select(i)}
                    >
                      <span className="difficulty">
                        <span className="bars">
                          {[0, 1, 2].map((n) => (
                            <i key={n} className={i >= n ? "on" : ""} />
                          ))}
                        </span>
                        {["Tutorial", "Classic", "Hard"][i]}
                        {selected === i && <Check />}
                      </span>
                      <strong>{d.title}</strong>
                      <small>
                        {d.horizon} min · {d.messages.length} pings
                      </small>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="buttons">
                <button className="play" onClick={() => play({ day, source: "Built-in challenge" })}>
                  <Play fill="currentColor" /> Play
                </button>
                <button onClick={() => setRemix(true)}>
                  <Sparkles /> Remix my day
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
      <dialog ref={dialog} className="window panel" aria-label="How to play">
        <div className="row">
          <h2>How to play</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Finish all three tasks by their deadlines. The clock moves only when you act. Finishing exactly
          on time counts.
        </p>
        <p>
          Work adds one unit in one minute. A new context adds a setup minute first. Your first context
          is free. Wait keeps your current context.
        </p>
        <p>
          Handle the required message to unlock a task. Replies share Inbox, so a second reply can cost
          just one minute. Later holds two messages without extending deadlines. Dismiss gives up a
          message and its points.
        </p>
        <p>
          Each finished task earns 100 points. Optional replies earn the bonus shown. A missed task or
          required reply ends the day.
        </p>
      </dialog>
    </main>
  );
}
