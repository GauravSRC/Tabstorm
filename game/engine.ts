export type Slot = "A" | "B" | "C";
export type Context = Slot | "Inbox";
export type Action = Slot | "wait" | `${"handle" | "later" | "dismiss"}:${string}`;
export type Task = {
  id: Slot;
  title: string;
  effort: number;
  due: number;
  requires: Slot | "reply" | null;
};
export type Message = {
  id: string;
  title: string;
  at: number;
  due: number;
  effect: "unlock" | "bonus" | "noise";
  points: number;
};
export type Day = {
  seed: string;
  title: string;
  horizon: number;
  tasks: Task[];
  messages: Message[];
};
type MailState = "new" | "later" | "done" | "dismissed" | "expired";
export type Run = {
  version: 1;
  day: Day;
  minute: number;
  context: Context | null;
  switches: number;
  bonus: number;
  remaining: Record<Slot, number>;
  mail: Partial<Record<string, MailState>>;
  log: Action[];
  missed: string[];
  status: "playing" | "won" | "lost";
};

export function start(day: Day): Run {
  const remaining = { A: 0, B: 0, C: 0 };
  for (const task of day.tasks) remaining[task.id] = task.effort;
  const mail: Run["mail"] = {};
  for (const m of day.messages) if (m.at === 0) mail[m.id] = "new";
  return {
    version: 1,
    day,
    minute: 0,
    context: null,
    switches: 0,
    bonus: 0,
    remaining,
    mail,
    log: [],
    missed: [],
    status: "playing",
  };
}

export const completed = (r: Run) => r.day.tasks.filter((t) => !r.remaining[t.id]).length;
export const score = (r: Run) => completed(r) * 100 + r.bonus;
export const cost = (r: Run, next: Context) => (r.context && next !== r.context ? 2 : 1);
export const parked = (r: Run) => Object.values(r.mail).filter((s) => s === "later").length;

export function blocked(r: Run, task: Task) {
  if (task.requires === "reply")
    return !r.day.messages.some((m) => m.effect === "unlock" && r.mail[m.id] === "done");
  return task.requires !== null && r.remaining[task.requires] > 0;
}

// Resolve the useful minute before testing its deadline. A setup minute only ticks.
function tick(r: Run) {
  r.minute++;
  for (const m of r.day.messages) {
    if (m.at === r.minute) r.mail[m.id] = "new";
    if (m.due === r.minute && (r.mail[m.id] === "new" || r.mail[m.id] === "later")) {
      r.mail[m.id] = "expired";
      if (m.effect === "unlock") r.missed.push("Required reply · " + m.title);
    }
  }
  for (const t of r.day.tasks) if (t.due === r.minute && r.remaining[t.id]) r.missed.push(t.title);
  if (r.missed.length) r.status = "lost";
  else if (completed(r) === 3) r.status = "won";
  else if (r.minute >= r.day.horizon) r.status = "lost";
}

export function step(run: Run, action: Action, expectedIndex = run.log.length): Run {
  if (run.status !== "playing" || expectedIndex !== run.log.length) return run;
  const r: Run = {
    ...run,
    remaining: { ...run.remaining },
    mail: { ...run.mail },
    missed: [],
    log: [...run.log, action],
  };
  if (action === "wait") {
    tick(r);
    return r;
  }
  const task = r.day.tasks.find((t) => t.id === action);
  const [verb, id] = action.split(":");
  const message = r.day.messages.find((m) => m.id === id);
  if (task) {
    if (!r.remaining[task.id] || blocked(r, task)) return run;
  } else {
    if (!message || (r.mail[id] !== "new" && r.mail[id] !== "later")) return run;
    if (verb === "later") {
      if (r.mail[id] === "later" || parked(r) >= 2) return run;
      r.mail[id] = "later";
      return r;
    }
    if (verb === "dismiss") {
      if (message.effect === "unlock") return run;
      r.mail[id] = "dismissed";
      return r;
    }
    if (verb !== "handle" || r.minute + cost(r, "Inbox") > message.due) return run;
  }
  const next = task?.id ?? "Inbox";
  if (cost(r, next) === 2) {
    r.switches++;
    r.context = next;
    tick(r);
    if (r.status !== "playing") return r;
  }
  r.context = next;
  if (task) r.remaining[task.id]--;
  else if (message) {
    r.mail[id] = "done";
    r.bonus += message.points;
  }
  tick(r);
  return r;
}

export function replay(day: Day, actions: Action[]) {
  return actions.reduce((r, action) => step(r, action), start(day));
}
