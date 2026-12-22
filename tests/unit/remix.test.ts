import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "../../app/api/scenario/route";
import { days, witness } from "../../game/days";
import { replay } from "../../game/engine";
import { compile } from "../../game/proposal";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const proposal = {
  version: 1,
  theme: "Design review",
  tasks: [
    { id: "A", title: "Draft", effort: 4, urgency: 3, requires: "none" },
    { id: "B", title: "Revise", effort: 3, urgency: 2, requires: "reply" },
    { id: "C", title: "Present", effort: 3, urgency: 1, requires: "B" },
  ],
  messages: [
    { id: "m1", title: "Open feedback", at: 2, urgency: 3, effect: "unlock" },
    { id: "m2", title: "Check slides", at: 3, urgency: 3, effect: "bonus" },
    { id: "m3", title: "New stickers", at: 6, urgency: 2, effect: "noise" },
    { id: "m4", title: "Book room", at: 9, urgency: 1, effect: "bonus" },
  ],
};

const description = "An interview, a pitch and coursework";
function post(body = JSON.stringify({ description })) {
  return POST(
    new Request("http://localhost/api/scenario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    }),
  );
}

beforeEach(() => {
  vi.stubEnv("AI_ENABLED", "true");
  vi.stubEnv("GEMINI_API_KEY", "mock-key");
  vi.stubEnv("GEMINI_MODEL", "mock-model");
});

afterEach(() => {
  generateContent.mockReset();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("compiles structured output into the same playable snapshot on replay", async () => {
  generateContent.mockResolvedValue({ text: JSON.stringify(proposal) });
  const result = await (await post()).json();
  expect(generateContent).toHaveBeenCalledWith(
    expect.objectContaining({
      model: "mock-model",
      contents: description,
      config: expect.objectContaining({
        responseMimeType: "application/json",
        responseJsonSchema: expect.any(Object),
      }),
    }),
  );
  expect(result.source).toBe("ai");
  expect(result.day).toEqual(compile(proposal, result.day.seed));
  expect(replay(result.day, witness(result.day))).toMatchObject({ status: "won", minute: 14 });
});

it("rejects invalid references, cycles, impossible timings and unsafe content", () => {
  const [a, b, c] = proposal.tasks;
  const [key, ...others] = proposal.messages;
  const invalid = [
    { tasks: [a, b, { ...c, id: "X" }] },
    { tasks: [{ ...a, requires: "B" }, { ...b, requires: "A" }, c] },
    { tasks: [a, b, { ...c, requires: "missing" }] },
    { messages: [{ ...key, id: "m2" }, ...others] },
    { messages: [{ ...key, at: 14 }, ...others] },
    { messages: [{ ...key, effect: "complete" }, ...others] },
    { theme: "x".repeat(29) },
    { theme: "<b>Unsafe</b>" },
  ];
  for (const change of invalid) expect(() => compile({ ...proposal, ...change }, "test")).toThrow();
});

it("bounds streamed bytes independently of the description length before calling Google", async () => {
  for (const body of [
    "{",
    JSON.stringify({ description: "x".repeat(601) }),
    " ".repeat(4096) + JSON.stringify({ description }),
  ]) {
    expect((await post(body)).status).toBe(400);
  }
  expect(generateContent).not.toHaveBeenCalled();
});

it.each([
  ["AI_ENABLED", "false"],
  ["GEMINI_API_KEY", ""],
])("keeps play available without %s", async (key, value) => {
  vi.stubEnv(key, value);
  expect(await (await post()).json()).toMatchObject({ source: "fallback", day: days[1] });
  expect(generateContent).not.toHaveBeenCalled();
});

it("falls back on provider failures, refusals, malformed JSON and invalid mechanics", async () => {
  generateContent
    .mockRejectedValueOnce(new Error("Quota exceeded"))
    .mockResolvedValueOnce({})
    .mockResolvedValueOnce({ text: "{" })
    .mockResolvedValueOnce({ text: JSON.stringify({ ...proposal, messages: [] }) });
  for (let i = 0; i < 4; i++) {
    expect(await (await post()).json()).toMatchObject({ source: "fallback", day: days[1] });
  }
  expect(generateContent).toHaveBeenCalledTimes(4);
});

it("never labels a token-limited response as AI even when the prefix parses", async () => {
  generateContent.mockResolvedValueOnce({
    text: JSON.stringify(proposal),
    candidates: [{ finishReason: "MAX_TOKENS" }],
  });
  expect(await (await post()).json()).toMatchObject({ source: "fallback", day: days[1] });
});

it("aborts the SDK request at ten seconds and returns a verified fallback", async () => {
  vi.useFakeTimers();
  generateContent.mockImplementation(
    ({ config }) =>
      new Promise((_, reject) => {
        config.abortSignal.addEventListener("abort", () => reject(new Error("Aborted")));
      }),
  );
  const response = post();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(generateContent.mock.calls[0][0].config.abortSignal.aborted).toBe(true);
  expect(await (await response).json()).toMatchObject({ source: "fallback", day: days[1] });
});
