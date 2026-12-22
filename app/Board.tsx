import { useState } from "react";
import { Check, Clock3, Inbox, LockKeyhole, Hourglass, Bell, FolderClock, Paperclip } from "lucide-react";
import { Run, Action, blocked, completed, cost, parked, score } from "../game/engine";

export function Board({ run: r, act }: { run: Run; act: (a: Action) => void }) {
  const [tray, setTray] = useState(false);
  const { day, minute, remaining, context } = r;
  const fresh = day.messages.filter(m => r.mail[m.id] === "new");
  const messages = tray ? day.messages.filter(m => r.mail[m.id] === "later") : fresh;
  const unlock = day.tasks.find(t => t.requires === "reply")!;
  const next = day.messages.find(m => m.at > minute);
  const replyCost = cost(r, "Inbox");
  return <>
    <section className="readout">
      <strong><Clock3/> Min {minute} / {day.horizon}</strong>
      <span>{completed(r)}/3 done</span><span>{score(r)} pts</span>
      <button onClick={() => act("wait")}><Hourglass/> Wait · 1m</button>
    </section>
    <div className="board">
      <section className="window">
        <h2><Paperclip/> Task tabs <small>{r.switches} switches</small></h2>
        {day.tasks.map(t => {
          const left = remaining[t.id], locked = blocked(r, t);
          const price = cost(r, t.id);
          return <article key={t.id} className={left === 0 ? "done" : context === t.id ? "active" : ""}>
            <div className="row"><strong>{t.title}</strong><small>{left ? "Due " + t.due : "Done"}</small></div>
            <div className="row">
              <div className="grow">
                <div className="meter">{Array.from({length:t.effort}, (_,i) => <i key={i} className={i < t.effort-left ? "filled" : ""}/>)}</div>
                {locked ? <small><LockKeyhole/> {t.requires === "reply" ? "Needs reply" : "Finish " + day.tasks.find(d => d.id === t.requires)?.title}</small> :
                <small>{left} left {left && context === t.id ? "· Active" : ""}</small>}
              </div>
              {left ? <button className="primary" disabled={locked} aria-label={`Work on ${t.title}, ${price} minutes`} onClick={() => act(t.id)}>Work · {price}m</button> : <Check className="check"/>}
            </div>
          </article>;
        })}
      </section>
      <section className="window mailbox">
        <div className="tabs">
          <button aria-pressed={!tray} onClick={() => setTray(false)}><Inbox/> Inbox {fresh.length}</button>
          <button aria-pressed={tray} onClick={() => setTray(true)}><FolderClock/> Later {parked(r)}/2</button>
        </div>
        <div className="letters">
        {!messages.length && <p className="empty">{tray ? "Park up to two messages. Deadlines stay put." : next ? "Next ping at minute " + next.at : "All caught up."}</p>}
        {messages.map(m => {
          const required = m.effect === "unlock";
          const late = minute + replyCost > m.due;
          return <article key={m.id} className={required ? "urgent" : ""}>
            <div className="row"><small><Bell/> {required ? "Unlocks " + unlock.title : m.points ? "+" + m.points + " pts" : "Distraction · 0 pts"}</small><small>Due {m.due}</small></div>
            <strong>{m.title}</strong>
            <div className="row actions">
              <button disabled={late} className="primary" onClick={() => act(`handle:${m.id}`)}>{late ? "Too late" : "Handle · " + replyCost + "m"}</button>
              {!tray && <button disabled={parked(r) === 2} onClick={() => act(`later:${m.id}`)}>Later</button>}
              {!required && <button title="Remove without points" onClick={() => act(`dismiss:${m.id}`)}>Dismiss</button>}
            </div>
          </article>;
        })}
        </div>
      </section>
    </div>
    <p className="hint">Finish all three by their deadlines. 2m = 1 setup + 1 action. Replies share Inbox. Later and Dismiss are free.</p>
  </>;
}
