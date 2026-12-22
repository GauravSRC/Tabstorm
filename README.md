# Tabstorm

**Finish the task. Survive the tabs.** [Play the public game](https://tabstorm-two.vercel.app) · [Source](https://github.com/GauravSRC/Tabstorm)

A lab report, an application, a coding deadline and a teammate who really does need a reply. Every time I switch between them, some of my working time goes into figuring out where I left off. Tabstorm turns that cost into a little desktop strategy game.

![The day picker in Tabstorm](docs/media/01-desktop.png)

## Try two strategies

Choose **First bell** and press **Play**. Finish all three tasks by their deadlines. Nothing ticks while you read. The tutorial has 12 simulated minutes, Campus rush and Finals frenzy have 18.

- **Work** spends one minute for one unit. Entering a different tab adds one minute of setup first. The first context is free. The button shows the total.
- **Handle** a message for one minute plus setup. One required message unlocks the middle task. Batch replies to reuse the Inbox context. Bonuses expire and distractions pay nothing.
- **Later** holds two messages with their original deadlines. **Dismiss** gives up the message and its reward. Neither costs time. The required message cannot be dismissed.
- **Wait** advances one minute without changing context. Keyboard players can use Tab, Shift+Tab, Enter, Space and Escape in Help.

Each minute resolves the action if it is the useful minute, then arrivals and expirations, then the outcome. Setup has its own tick. Finishing exactly on time succeeds. Missing an essential deadline or reaching the horizon with unfinished work ends the run. Finishing all three ends it immediately.

**Score = 100 × completed tasks + handled bonus points.** A switch costs time, with no second penalty to points. The results show both time and score. Press **Same day again** to replay the identical snapshot. Try doing part of the pitch before answering Mika, then try taking two replies together. The comparison uses only your actual runs.

## How it works

```mermaid
flowchart LR
  B[Built-in days] --> E[Pure TypeScript engine]
  E <--> U[React board and results]
  U -->|Remix only| R[Next.js POST /api/scenario]
  R -->|Description| G[Google Gemini]
  G -->|Structured JSON| C[Zod and compiler]
  C --> W[Replay a winning sequence]
  W -->|Verified day| U
  R -->|Unavailable| B
```

The App Router app runs on Vercel. Every turn runs locally. A run holds the day snapshot with seed, engine version, action log, context, counters and inbox. Replaying the same actions needs no API call or randomness. The last comparison lasts until you leave the day or refresh. Only the theme and latest validated AI proposal with seed and model are saved to versioned browser storage. A saved day is compiled and checked again before play. Storage failure leaves play available.

## Remix my day

The configured model is `gemini-3.1-flash-lite` through the official `@google/genai` SDK. The shipped public build has AI disabled pending a verified free project key. **Built-in fallback** opens Campus rush. Only a validated response from the provider earns the **AI-generated challenge** label. No live provider result has been verified.

Use fictional details. If enabled, the route sends your submitted description with fixed game rules and a response schema to Google. No run history is included. Generated titles may reflect what you typed. Avoid private information and review [Google's free-tier data terms](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.1-flash-lite).

1. The route limits streamed JSON to 4,096 bytes and the description to 600 characters. A single provider attempt has a 10-second abort and a 1,400-token output cap inside a 15-second route.
2. Gemini proposes three tasks with effort 2–4 and urgency 1–3, plus 4–6 messages. Zod and the compiler check identifiers, plain text, lengths, allowed effects, timing, distinct bonus deadlines and backward-only dependencies. B requires the reply. C can depend on A or B.
3. The compiler allocates slack from urgency around A → required reply → B → C. Efforts 4, 3 and 3 take 14 minutes including three switches and a reply. The same reducer used by the board must win with this sequence. This proves feasibility only.
4. Rejected output, a timeout, cancellation of a pending request, quota errors and missing configuration never block built-in play. Cancellation discards the request. Other generation failures offer the labeled fallback.

## Run locally

Use Node **22.24.0** as pinned in `.nvmrc` and npm. The game works with no key.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To configure Remix privately, copy `.env.example` to `.env.local` in your editor. Keep the server variables unprefixed. Set `GEMINI_API_KEY` and switch `AI_ENABLED` to `true` only after verifying free access to `GEMINI_MODEL` in AI Studio. Restart the server. No alternate model is selected automatically.

```sh
npx playwright install chromium --only-shell
npm run verify
```

Verification runs lint, strict type checking, Vitest, the production build and Playwright in sequence. Linux CI installs Chromium system libraries too. Individual scripts are `lint`, `typecheck`, `test`, `build`, `start` and `smoke`. Smoke uses the built server on port 3140 or an existing `SMOKE_URL`. The suite mocks Google, with no free-quota spend. For a separate live check, generate the example once, verify the AI label, play the preview and retry without another request.

## Deployment and limits

The project root is the repo root. Vercel Hobby uses Next.js defaults and Node 22.x. The initial deployment used the authenticated CLI. After a verified push, run `npx vercel link --project tabstorm --yes` once and `npx vercel deploy --prod` from the clean revision when the GitHub integration is unavailable. Check the project and owner before deploying. Production environment changes require a fresh deployment.

The published Vercel firewall rule matches POST on `/api/scenario`, with a fixed window of three requests per IP per 60 seconds. [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) is regional. Shared IPs may hit the limit and Google has separate account quotas. There is no global quota tracker. Set `AI_ENABLED=false` and redeploy to stop generation. Built-in rounds remain available while the site is reachable. There is no offline installer or account sync.

[Build checks](docs/BUILD.md) · [Submission copy](docs/DEVPOST.md) · [Demo script](docs/DEMO_SCRIPT.md) · [Owner checklist](docs/MANUAL_STEPS.md)
