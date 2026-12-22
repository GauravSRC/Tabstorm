import { Action, Day, replay } from "./engine";

export const days: Day[] = [
  {
    title: "First bell",
    seed: "bell-1",
    horizon: 12,
    tasks: [
      { id: "A", title: "Lab notes", effort: 2, due: 5, requires: null },
      { id: "B", title: "Patch the bug", effort: 2, due: 9, requires: "reply" },
      { id: "C", title: "Club pitch", effort: 2, due: 12, requires: null },
    ],
    messages: [
      { id: "slides", title: "Jo needs a slide check", at: 1, due: 5, effect: "bonus", points: 15 },
      { id: "key", title: "Mika sent the repo invite", at: 2, due: 6, effect: "unlock", points: 0 },
      { id: "cats", title: "New cat stickers!", at: 4, due: 9, effect: "noise", points: 0 },
      { id: "poll", title: "Vote for a club logo", at: 6, due: 10, effect: "bonus", points: 5 },
    ],
  },
  {
    title: "Campus rush",
    seed: "rush-1",
    horizon: 18,
    tasks: [
      { id: "A", title: "Lab report", effort: 4, due: 7, requires: null },
      { id: "B", title: "Ship the API", effort: 3, due: 13, requires: "reply" },
      { id: "C", title: "Internship form", effort: 3, due: 18, requires: null },
    ],
    messages: [
      { id: "chat", title: "Canteen gossip is live", at: 1, due: 5, effect: "noise", points: 0 },
      { id: "intro", title: "Introduce Sam to the team", at: 2, due: 6, effect: "bonus", points: 15 },
      { id: "key", title: "Ari needs schema approval", at: 4, due: 8, effect: "unlock", points: 0 },
      { id: "room", title: "Confirm the study room", at: 6, due: 10, effect: "bonus", points: 10 },
      { id: "review", title: "Review a teammate’s CV", at: 11, due: 15, effect: "bonus", points: 15 },
    ],
  },
  {
    title: "Finals frenzy",
    seed: "finals-1",
    horizon: 18,
    tasks: [
      { id: "A", title: "Exam prep", effort: 4, due: 5, requires: null },
      { id: "B", title: "Merge fixes", effort: 4, due: 12, requires: "reply" },
      { id: "C", title: "Demo reel", effort: 4, due: 18, requires: "B" },
    ],
    messages: [
      { id: "swap", title: "Trade flashcards with Teo", at: 1, due: 5, effect: "bonus", points: 10 },
      { id: "key", title: "Ren sent a review request", at: 3, due: 7, effect: "unlock", points: 0 },
      { id: "code", title: "Help Kai trace a crash", at: 4, due: 8, effect: "bonus", points: 15 },
      { id: "pizza", title: "Pizza debate · 38 unread", at: 6, due: 12, effect: "noise", points: 0 },
      { id: "seat", title: "Save a seminar seat", at: 8, due: 11, effect: "bonus", points: 5 },
      { id: "caption", title: "Proofread the credits", at: 12, due: 16, effect: "bonus", points: 10 },
    ],
  },
];

export function witness(day: Day): Action[] {
  const [a, b, c] = day.tasks;
  const key = day.messages.find((m) => m.effect === "unlock");
  if (!key) throw new Error("Missing required message");
  const work = (t: typeof a) => Array<Action>(t.effort).fill(t.id);
  const actions: Action[] = [...work(a), `handle:${key.id}`, ...work(b), ...work(c)];
  if (replay(day, actions).status !== "won") throw new Error("Unsolved day");
  return actions;
}
