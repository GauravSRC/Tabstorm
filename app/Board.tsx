import { useEffect, useRef, useState } from "react";
import {
  Check,
  Clock3,
  Inbox,
  LockKeyhole,
  Hourglass,
  Bell,
  FolderClock,
  Paperclip,
  FileText,
  CodeXml,
  Send,
  Zap,
} from "lucide-react";
import { Run, Action, blocked, completed, cost, parked, score } from "../game/engine";

export function Board({ run: r, act }: { run: Run; act: (a: Action) => void }) {
  const [showLater, setTray] = useState(false);
  const tray = showLater && parked(r) > 0;
  const { day, minute, remaining, context } = r;
  const fresh = day.messages.filter((m) => r.mail[m.id] === "new");
  const messages = (tray ? day.messages.filter((m) => r.mail[m.id] === "later") : fresh).sort(
    (a, b) => Number(b.effect === "unlock") - Number(a.effect === "unlock") || a.due - b.due,
  );
  const unlock = day.tasks.find((t) => t.requires === "reply")!;
  const next = day.messages.find((m) => m.at > minute);
  const replyCost = cost(r, "Inbox");
  const key = day.messages.find((m) => m.effect === "unlock")!;
  const required = r.mail[key.id];
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.scrollTo(0, 0);
  }, [required, tray]);
  const tip =
    required === "new" || required === "later"
      ? `Required in ${required === "later" ? "Later" : "Inbox"}! Handle by minute ${key.due} to unlock ${unlock.title}.`
      : day.seed === "bell-1" && !required
        ? "Try Work twice on Lab notes. A switch adds 1 setup minute."
        : context === "Inbox"
          ? "In Inbox · Another reply costs just 1 minute. Dismiss skips it for zero points."
          : "Finish all three on time. A switch adds 1 setup minute. Later keeps the deadline.";
  function handle(a: Action) {
    if (tray && parked(r) === 1) setTray(false);
    act(a);
  }
  return (
    <>
      <section className="readout">
        <strong>
          <Clock3 /> Min {minute} / {day.horizon}
        </strong>
        <span>{completed(r)}/3 done</span>
        <span>{score(r)} pts</span>
        <button onClick={() => act("wait")}>
          <Hourglass /> Wait · 1m
        </button>
      </section>
      <div className="board">
        <section className="window tasks">
          <h2>
            <Paperclip /> Task tabs{" "}
            <small>
              {r.switches} {r.switches === 1 ? "switch" : "switches"}
            </small>
          </h2>
          {day.tasks.map((t, i) => {
            const Icon = [FileText, CodeXml, Send][i];
            const left = remaining[t.id],
              locked = blocked(r, t);
            const price = cost(r, t.id);
            return (
              <article key={t.id} className={left === 0 ? "done" : context === t.id ? "active" : ""}>
                <div className="row">
                  <strong>
                    <Icon /> {t.title}
                  </strong>
                  <small>{left ? "Due " + t.due : "Done"}</small>
                </div>
                <div className="row">
                  <div className="grow">
                    <div className="meter">
                      {Array.from({ length: t.effort }, (_, i) => (
                        <i key={i} className={i < t.effort - left ? "filled" : ""} />
                      ))}
                    </div>
                    {locked ? (
                      <small>
                        <LockKeyhole />{" "}
                        {t.requires === "reply"
                          ? "Needs reply"
                          : "Finish " + day.tasks.find((d) => d.id === t.requires)?.title}
                      </small>
                    ) : (
                      <small>
                        {left} left{" "}
                        {left && context === t.id ? <span className="pill">Active</span> : null}
                      </small>
                    )}
                    {locked && <small className="left">{left} left</small>}
                  </div>
                  {left ? (
                    <button
                      className="primary"
                      disabled={locked}
                      aria-label={`Work on ${t.title}, ${price === 1 ? "1 minute" : "2 minutes including setup"}`}
                      onClick={() => act(t.id)}
                    >
                      Work · {price}m
                    </button>
                  ) : (
                    <Check className="check" />
                  )}
                </div>
              </article>
            );
          })}
        </section>
        <section className="window mailbox">
          <div className="tabs">
            <button aria-pressed={!tray} onClick={() => setTray(false)}>
              <Inbox /> Inbox {fresh.length}
              {required === "new" && " !"}
            </button>
            <button aria-pressed={tray} disabled={!parked(r)} onClick={() => setTray(true)}>
              <FolderClock /> Later {parked(r)}/2{required === "later" && " !"}
            </button>
          </div>
          <div className="letters" ref={list}>
            {!messages.length && (
              <div className="empty">
                <Inbox />
                {next ? "Next ping at minute " + next.at : "All caught up."}
              </div>
            )}
            {messages.map((m) => {
              const required = m.effect === "unlock";
              const late = minute + replyCost > m.due;
              return (
                <article key={m.id} aria-label={m.title} className={required ? "urgent" : ""}>
                  <div className="row">
                    <small>
                      <Bell />{" "}
                      {required
                        ? "Unlocks " + unlock.title
                        : m.points
                          ? "+" + m.points + " pts"
                          : "Distraction · 0 pts"}
                    </small>
                    <small>Due {m.due}</small>
                  </div>
                  <strong>{m.title}</strong>
                  <div className="row actions">
                    <button disabled={late} className="primary" onClick={() => handle(`handle:${m.id}`)}>
                      {late ? "Too late" : "Handle · " + replyCost + "m"}
                    </button>
                    {!tray && (
                      <button disabled={parked(r) === 2} onClick={() => act(`later:${m.id}`)}>
                        Later
                      </button>
                    )}
                    {!required && (
                      <button title="Remove without points" onClick={() => handle(`dismiss:${m.id}`)}>
                        Dismiss · 0
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
      <p className="hint" role="status">
        <Zap />
        {tip}
      </p>
    </>
  );
}
