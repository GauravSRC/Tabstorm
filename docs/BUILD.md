# Release checks · 22 December 2026

[Play](https://tabstorm-two.vercel.app) · [Source](https://github.com/GauravSRC/Tabstorm) · [Game revision checks](https://github.com/GauravSRC/Tabstorm/actions/runs/51032547619) · [Latest CI](https://github.com/GauravSRC/Tabstorm/actions/workflows/check.yml)

GitHub reported creation at 14:41:19 IST, after the [homepage cutoff](https://larpathon1.devpost.com/) and [rules cutoff](https://larpathon1.devpost.com/rules). The initial history was empty.

## Live checks

- A push of `e8d10b3` on `main` automatically deployed the game to the existing Vercel Hobby project. Production serves the public alias without sign-in.
- With the same fictional example, Gemini 3.1 Flash-Lite returned **Midnight Lab Panic** locally and **Final Thesis Semester Grind** in the [recorded production session](media/05-remix.png). Each passed structured parsing, dependency checks and the engine’s winning sequence. In each of these sessions two browser wins and a saved reload shared one generation request. A separate earlier production request returned a validated day before the recording script stopped on an ambiguous text selector.
- The recorded day has task efforts of 3, 2 and 4 minutes, deadlines of 5, 9 and 16 and five interruptions. The required invitation arrives at minute 2, expires at minute 6 and unlocks the email task. An optional peer review expires at minute 7. Finishing the email unlocks the code task.
- Campus rush was completed at 320, 375, 390 and 1280 CSS pixels in fresh browser contexts. The required reply was in view at all four sizes. No console errors, page errors or gameplay API requests were observed.
- The published Vercel fixed window covers POST on `/api/scenario`, three requests per IP per 60 seconds. Before enabling AI, three invalid requests returned 400 and the fourth returned 429. The rule remained enabled after activation. Regional and provider limits still apply.

## Repeatable checks

An isolated checkout without a provider key passed `npm ci`, lint, strict type checking, 17 Vitest cases, the Next.js production build, four Chromium tests and the combined `npm run verify`. The npm audit reported zero vulnerabilities. CI uses a mocked SDK. The browser suite covers play, retry, score comparison, distinct adjacent taps, double clicks, keyboard focus, resizing, failed storage and late responses.

## Submission

The [83.4-second demo](DEMO_SCRIPT.md) preserves the two First bell wins at minute 11 with 300 and 315 points and adds the recorded live Remix. Video files stay outside Git. [Public video upload and Devpost submission](MANUAL_STEPS.md) remain with the owner.
