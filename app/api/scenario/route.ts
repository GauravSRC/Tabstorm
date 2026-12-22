import { z } from "zod";
import { days } from "../../../game/days";
import { compile } from "../../../game/proposal";
import { generate } from "../../../server/gemini";

export const maxDuration = 15;
const bodySchema = z.strictObject({ description: z.string().max(600).trim().min(1) });
const limit = 4096;

async function readDescription(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    Number(request.headers.get("content-length")) > limit ||
    !request.body
  )
    return;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let count = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (count + value.byteLength > limit) {
      await reader.cancel();
      return;
    }
    bytes.set(value, count);
    count += value.byteLength;
  }
  const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, count));
  return bodySchema.parse(JSON.parse(json)).description;
}

function fallback(reason: string) {
  return Response.json({ source: "fallback", day: days[1], reason });
}

export async function POST(request: Request) {
  const description = await readDescription(request).catch(() => undefined);
  if (!description) return Response.json({ error: "Enter 1–600 characters." }, { status: 400 });
  const { GEMINI_API_KEY: key, GEMINI_MODEL: model, AI_ENABLED } = process.env;
  if (AI_ENABLED !== "true" || !key || !model) return fallback("Remix is off on this server.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  const signal = AbortSignal.any([request.signal, controller.signal]);
  try {
    const input = await generate(description, key, model, signal);
    signal.throwIfAborted();
    const day = compile(input, crypto.randomUUID());
    return Response.json({ source: "ai", day, model, proposal: input });
  } catch (error) {
    if (process.env.NODE_ENV !== "test") {
      // Never log a provider error object, request or generated text.
      const status = error instanceof Error && "status" in error ? error.status : undefined;
      const category = signal.aborted
        ? "aborted"
        : typeof status === "number"
          ? `provider HTTP ${status}`
          : error instanceof z.ZodError
            ? "invalid proposal"
            : error instanceof SyntaxError
              ? "invalid JSON"
              : error instanceof RangeError
                ? "empty or truncated output"
                : error instanceof TypeError
                  ? "transport"
                  : "provider or scenario rejected";
      console.warn("Remix unavailable", category);
    }
    return fallback(
      signal.aborted ? "Generation timed out or was cancelled." : "No verified remix was available.",
    );
  } finally {
    clearTimeout(timer);
  }
}
