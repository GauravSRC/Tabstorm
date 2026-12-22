# Tabstorm

## Elevator pitch

Beat three deadlines on a tiny desktop. Every switch costs a minute. Replay the same inbox to see what one different decision buys you, or let Gemini remix your day.

## Problem and solution

I lose time finding my place again whenever I switch between coursework, coding, applications and team messages. Tabstorm makes each switch cost one minute and lets me replay the exact same day to see which interruptions were worth it.

## Project story

A sticker pack can wait. A teammate’s repo invite might be the only way I can start a bug fix. I wanted to make a game where ignoring everything can lose the day, and answering everything can lose it too.

I gave each change of context a one-minute setup cost to capture the time I spend remembering where I was. The clock pauses while you think. Messages can unlock work, offer a small bonus before a deadline or simply distract you. Two replies in one Inbox visit share the setup cost.

The twist is **Same day again**. The tasks, deadlines and messages stay exactly the same, so you can see the effect of changing your decisions. In the demo I finished twice in 11 simulated minutes. Batching replies saved one switch and gave me time to help Jo, taking my score from 300 to 315.

**Remix my day** sends a short fictional description to Gemini 3.1 Flash-Lite. Gemini proposes work, urgency, dependencies and interruptions. The game validates the proposal, calculates deadlines and plays a winning sequence through its own engine before offering the challenge. That proves at least one way to win. Other strategies can still fail.

I tested deadline boundaries, duplicate taps, replay and provider failures, then played the public build on desktop and phone-sized screens. I also completed real Gemini days twice locally and in production. Generation depends on availability and quota. If a response fails verification, the game offers a clearly labeled built-in challenge.

## Built with

Next.js, React, TypeScript, CSS, SVG, Gemini API, Google Gen AI SDK, Zod, Vitest, Playwright, GitHub Actions, Vercel

## Links

- [Play Tabstorm](https://tabstorm-two.vercel.app)
- [GitHub repository](https://github.com/GauravSRC/Tabstorm)
- [Thumbnail](media/thumbnail.png) and [screenshots](https://github.com/GauravSRC/Tabstorm/tree/main/docs/media)
