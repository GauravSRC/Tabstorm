# Tabstorm

## Elevator pitch

Beat three deadlines on a tiny desktop. Every switch costs a minute. Replay the same inbox and see which interruptions were worth it.

## Problem and solution

I lose time switching between coursework, coding, applications and team messages. Tabstorm makes each switch cost a minute and lets me replay the same day to see when batching replies helps.

## Project story

I can ignore a sticker pack, but ignoring a teammate’s repo invite can stop an entire project. I wanted to turn that difference into a decision you could actually play.

I built a turn-based desktop with three task tabs, one shared Inbox and two Later slots. Reading never drains the clock. In the recorded game, I finished the same three tasks in 11 simulated minutes twice. The second time, answering two messages together saved one setup minute and earned 15 extra points.

The tricky part was making a generated day fair. The optional Gemini route asks for effort, urgency, dependencies and interruptions. My compiler builds deadlines around a feasible schedule, then plays it through the same engine as the player. A failed check opens a labeled built-in day. The public demo shows this fallback with live AI disabled.

## Built with

Next.js, React, TypeScript, CSS, SVG, Gemini API, Google Gen AI SDK, Zod, Vitest, Playwright, GitHub Actions, Vercel

## Links

- [Play Tabstorm](https://tabstorm-two.vercel.app)
- [GitHub repository](https://github.com/GauravSRC/Tabstorm)
- [Thumbnail](media/thumbnail.png) and [screenshots](https://github.com/GauravSRC/Tabstorm/tree/main/docs/media)

The public video link is pending owner upload. Use the public YouTube or Vimeo watch URL in the video field.
