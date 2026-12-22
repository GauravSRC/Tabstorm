import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Sparkles, Play } from "lucide-react";
import { days } from "../game/days";
import type { Day } from "../game/engine";
import { read, save } from "./storage";

export type Challenge = {
  day: Day;
  source: "Built-in challenge" | "AI-generated challenge" | "Saved AI challenge" | "Built-in fallback";
  model?: string;
};

const example =
  "Lab report, interview preparation, a coding deadline, and messages from my project team.";
const fallback: Challenge = { day: days[1], source: "Built-in fallback" };

export function Remix({ play, back }: { play: (challenge: Challenge) => void; back: () => void }) {
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState<Challenge>();
  const [note, setNote] = useState("");
  const active = useRef<AbortController | null>(null);
  const previewPanel = useRef<HTMLElement>(null);
  const saved = read("remix");
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (preview) previewPanel.current?.scrollIntoView({ block: "nearest" });
  }, [preview]);

  function cancel() {
    active.current?.abort();
    active.current = null;
    setPending(false);
  }

  async function submit() {
    if (active.current || !description.trim()) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setNote("");
    setPreview(undefined);
    try {
      const res = await fetch("/api/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12500)]),
      });
      if (!res.ok) throw new Error();
      const result = await res.json();
      if (controller.signal.aborted) return;
      if (result.source === "ai") {
        setPreview({ day: result.day, source: "AI-generated challenge", model: result.model });
        const stored = save(
          "remix",
          JSON.stringify({ proposal: result.proposal, model: result.model, seed: result.day.seed }),
        );
        setNote(stored ? "Saved on this device." : "Playable now. Storage unavailable.");
      } else {
        setNote(result.reason);
        setPreview(fallback);
      }
    } catch {
      if (controller.signal.aborted) return;
      setNote("Remix unavailable. Try this verified day instead.");
      setPreview(fallback);
    } finally {
      if (active.current === controller) cancel();
    }
  }

  async function restore() {
    try {
      const { proposal, model, seed } = JSON.parse(saved!);
      if (typeof model !== "string" || typeof seed !== "string") throw new Error();
      const { compile } = await import("../game/proposal");
      setPreview({ day: compile(proposal, seed), model, source: "Saved AI challenge" });
      setNote("");
    } catch {
      setNote("Couldn’t read the saved challenge.");
      setPreview(fallback);
    }
  }

  return (
    <section className="window panel remix">
      <button onClick={back}>
        <ArrowLeft /> Back
      </button>
      <h1>Remix my day</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label htmlFor="story">
          Describe a fictional day. Google receives your text when AI is on. Leave out sensitive details.
        </label>
        <textarea
          id="story"
          rows={3}
          value={description}
          disabled={pending}
          maxLength={600}
          placeholder={example}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="row">
          <button type="button" disabled={pending} onClick={() => setDescription(example)}>
            Use example
          </button>
          <small>{description.length}/600</small>
        </div>
        <div className="buttons">
          <button className="primary" disabled={pending || !description.trim()}>
            <Sparkles />
            {pending ? "Building day…" : "Generate day"}
          </button>
          {pending ? (
            <button type="button" onClick={cancel}>
              Cancel
            </button>
          ) : (
            saved && (
              <button type="button" onClick={restore}>
                Load saved day
              </button>
            )
          )}
        </div>
      </form>
      {pending && (
        <div className="skeleton" role="status">
          Checking your day…
        </div>
      )}
      {preview && (
        <section className="preview" ref={previewPanel}>
          <small>
            {preview.source} {preview.model}
          </small>
          <h2>
            {preview.day.title} · {preview.day.horizon} min
          </h2>
          <p role="status">{note}</p>
          {preview.day.tasks.map((t) => (
            <div key={t.id} className="row">
              <div>
                <b>{t.title}</b>
                {t.requires && t.requires !== "reply" && (
                  <small>After {preview.day.tasks.find((task) => task.id === t.requires)?.title}</small>
                )}
              </div>
              <span>
                {t.effort}m · due {t.due}
              </span>
            </div>
          ))}
          <p>
            {preview.day.messages.length} pings. One required reply unlocks {preview.day.tasks[1].title}.
          </p>
          <button className="play" onClick={() => play(preview)}>
            <Play /> Play this day
          </button>
        </section>
      )}
      <button
        className="builtin"
        onClick={() => {
          cancel();
          play({ day: days[1], source: "Built-in challenge" });
        }}
      >
        Play a built-in challenge
      </button>
    </section>
  );
}
