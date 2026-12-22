import { z } from "zod";
import type { Day } from "./engine";
import { witness } from "./days";

const plain = (max: number) =>
  z
    .string()
    .trim()
    .min(2)
    .max(max)
    .regex(/^[^<>\p{Cc}\p{Cf}]+$/u);
const urgency = z.int().min(1).max(3);
const slot = z.enum(["A", "B", "C"]);
export const proposal = z.strictObject({
  version: z.literal(1),
  theme: plain(28),
  tasks: z
    .array(
      z.strictObject({
        id: slot,
        title: plain(24),
        effort: z.int().min(2).max(4),
        urgency,
        requires: z.enum(["none", "reply", "A", "B"]),
      }),
    )
    .length(3),
  messages: z
    .array(
      z.strictObject({
        id: z.enum(["m1", "m2", "m3", "m4", "m5", "m6"]),
        title: plain(44),
        effect: z.enum(["unlock", "bonus", "noise"]),
        at: z.int().min(1).max(14),
        urgency,
      }),
    )
    .min(4)
    .max(6),
});

// Only backward task edges are legal, so cycles cannot enter the simulation.
export function compile(input: unknown, seed: string): Day {
  const { theme, tasks, messages } = proposal.parse(input);
  const [a, b, c] = tasks;
  const bonuses = messages.filter((m) => m.effect === "bonus");
  const keys = messages.filter((m) => m.effect === "unlock");
  if (
    a.id !== "A" ||
    b.id !== "B" ||
    c.id !== "C" ||
    a.requires !== "none" ||
    b.requires !== "reply" ||
    c.requires === "reply" ||
    new Set(tasks.map((t) => t.title.toLowerCase())).size !== 3 ||
    new Set(messages.map((m) => m.id)).size !== messages.length ||
    keys.length !== 1 ||
    keys[0].at > a.effort ||
    !messages.some((m) => m.effect === "noise") ||
    bonuses.length < 2
  )
    throw new Error("Invalid references or message mix");

  // Reserve time for A, an inbox switch and reply, B, then C.
  const finishB = a.effort + 3 + b.effort;
  const finish = [a.effort, finishB, finishB + 1 + c.effort];
  const day: Day = {
    seed,
    title: theme,
    horizon: 18,
    tasks: tasks.map((t, i) => ({
      id: t.id,
      title: t.title,
      effort: t.effort,
      requires: t.requires === "none" ? null : t.requires,
      due: Math.min(18, finish[i] + 4 - t.urgency),
    })),
    messages: messages
      .map((m) => ({
        id: m.id,
        title: m.title,
        at: m.at,
        effect: m.effect,
        due: m.effect === "unlock" ? a.effort + 2 + 4 - m.urgency : Math.min(18, m.at + 6 - m.urgency),
        points: m.effect === "bonus" ? 5 * m.urgency : 0,
      }))
      .sort((x, y) => x.at - y.at),
  };
  const bonusTimes = day.messages.filter((m) => m.effect === "bonus").map((m) => m.due);
  if (new Set(bonusTimes).size < 2) throw new Error("Identical bonus deadlines");
  witness(day);
  return day;
}
