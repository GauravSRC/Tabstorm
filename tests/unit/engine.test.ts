import { expect, it } from "vitest";
import { cost, replay, score, start, step, type Day } from "../../game/engine";
import { days, witness } from "../../game/days";

const day: Day = {
  title: "Boundary cases",
  seed: "tiny",
  horizon: 11,
  tasks: [
    { id: "A", title: "Draft", effort: 1, due: 1, requires: null },
    { id: "B", title: "Edit", effort: 1, due: 9, requires: "reply" },
    { id: "C", title: "Submit", effort: 1, due: 11, requires: "B" },
  ],
  messages: [
    { id: "key", title: "Get notes", at: 2, due: 4, effect: "unlock", points: 0 },
    { id: "help", title: "Proofread", at: 2, due: 5, effect: "bonus", points: 8 },
    { id: "chat", title: "Hi", at: 2, due: 6, effect: "noise", points: 0 },
    { id: "ping", title: "Lunch", at: 3, due: 7, effect: "noise", points: 0 },
  ],
};

it("lets a blocked player wait without losing context or earning points", () => {
  const first = step(start(day), "A");
  expect(first).toMatchObject({ minute: 1, switches: 0, context: "A" });
  for (const id of ["A", "B", "C", "handle:key"] as const) expect(step(first, id)).toBe(first);
  const waited = step(first, "wait");
  expect(waited).toMatchObject({ minute: 2, context: "A", mail: { key: "new" } });
  expect(score(waited)).toBe(100);
  expect(step(waited, "wait", first.log.length)).toBe(waited);
  expect(first.mail).toEqual({});
});

it("limits Later to two slots and preserves the mandatory deadline", () => {
  const parked = replay(day, ["A", "wait", "later:key", "later:help"]);
  expect(parked.minute).toBe(2);
  expect(score(parked)).toBe(100);
  for (const action of ["later:key", "later:chat", "dismiss:key"] as const)
    expect(step(parked, action)).toBe(parked);
  const dismissed = step(parked, "dismiss:help");
  expect(step(dismissed, "handle:help")).toBe(dismissed);
  expect(step(dismissed, "later:chat").mail.chat).toBe("later");
  const lost = step(step(parked, "wait"), "wait");
  expect(lost).toMatchObject({ minute: 4, status: "lost", mail: { key: "expired" } });
  expect(lost.missed[0]).toContain("Get notes");
  expect(step(lost, "handle:key")).toBe(lost);
});

it("processes arrivals during setup, batches replies and accepts inclusive deadlines", () => {
  const ready = replay(day, ["A", "wait", "later:key"]);
  expect(cost(ready, "Inbox")).toBe(2);
  const replied = step(ready, "handle:key");
  expect(replied).toMatchObject({ minute: 4, switches: 1, mail: { key: "done", ping: "new" } });
  expect(cost(replied, "Inbox")).toBe(1);
  const extra = step(replied, "handle:help");
  expect(extra.minute).toBe(5);
  expect(score(extra)).toBe(108);
  expect(step(extra, "handle:help")).toBe(extra);
  const won = replay(day, [...extra.log, "B", "wait", "wait", "C"]);
  expect(won).toMatchObject({ status: "won", minute: 11, switches: 3 });
  expect(score(won)).toBe(308);
  expect(step(won, "wait")).toBe(won);
});

it("ends during setup if a deadline passes before the useful minute", () => {
  const run = replay(day, ["A", "wait", "handle:key", "wait", "wait", "wait", "wait", "B"]);
  expect(run).toMatchObject({
    minute: 9,
    status: "lost",
    missed: ["Edit"],
    remaining: { B: 1 },
    mail: { help: "expired" },
  });
});

it("stops on the final minute when the last task is unfinished", () => {
  const run = replay(day, [
    "A",
    "wait",
    "handle:key",
    "B",
    "wait",
    "wait",
    "wait",
    "wait",
    "wait",
    "wait",
  ]);
  expect(run).toMatchObject({ minute: day.horizon, status: "lost", missed: ["Submit"] });
});

it.each(days)("can finish $title and reproduce the result from the snapshot", (challenge) => {
  const path = witness(challenge);
  const result = replay(challenge, path);
  expect(result).toMatchObject({ status: "won", log: path, switches: 3 });
  expect(score(result)).toBe(300);
  expect(replay(structuredClone(result.day), result.log)).toEqual(result);
});

it("makes Campus rush optional points cost time and the required reply indispensable", () => {
  const rush = days[1];
  const path = witness(rush);
  const essentials = replay(rush, path);
  const helped = replay(rush, [...path.slice(0, 4), "handle:intro", ...path.slice(4)]);
  expect(helped).toMatchObject({ status: "won", minute: essentials.minute + 1, bonus: 15 });
  const ignored = replay(rush, ["A", "A", "A", "A", "C", "C", "C"]);
  expect(ignored).toMatchObject({ minute: 8, status: "lost", mail: { key: "expired" } });
});
