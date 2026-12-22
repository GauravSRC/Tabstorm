# Release checks · 22 December 2026

[Public game](https://tabstorm-two.vercel.app) · [Public source](https://github.com/GauravSRC/Tabstorm) · [Passing Linux CI for the game](https://github.com/GauravSRC/Tabstorm/actions/runs/51025181767)

- GitHub reported creation at 14:41:19 IST, after the [homepage cutoff](https://larpathon1.devpost.com/) and [rules cutoff](https://larpathon1.devpost.com/rules). The initial history was empty.
- The production game revision `1d642e7` passed Windows verification and Linux CI. The clean local install audited 252 packages with zero reported vulnerabilities. Lint, strict types, 16 unit cases, production build and four Playwright cases passed.
- All four Playwright cases also passed on the public alias in fresh Chromium contexts. Checks covered two wins, comparison, rapid clicks, required-reply failure, retry, keyboard, resizing, denied storage, corrupted saved data and late generation.
- The video shows two real First bell wins at minute 11. The first used four setup minutes and scored 300. The second used three and scored 315. The 85-second MP4 has a labeled cut. The original 96-second capture and edited demo stay in ignored local storage.
- The public route returned the built-in fallback with AI disabled. The published fixed-window firewall rule matched POST on `/api/scenario`. From the same regional client, three empty JSON objects returned 400 and the fourth returned 429. No provider quota was used.
- Checks of tracked history and built browser scripts found no matching API key patterns. The Vercel configuration, private local environment and recordings are ignored.

## Outstanding

Live Gemini is unverified without a free provider key. Vercel CLI deployment works, but connecting the repository requires GitHub App access. Public video upload and Devpost submission require the owner. See the [checklist](MANUAL_STEPS.md).
