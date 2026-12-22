# Owner checklist

## Required before 18:00 IST on 22 December 2026

1. Review `artifacts/Tabstorm-demo.mp4`. Upload it to [YouTube Studio](https://studio.youtube.com/) or [Vimeo](https://vimeo.com/upload) as **Public**. Check the watch link in a private window. The video is captioned and has no audio.
2. Open [LARPATHON on Devpost](https://larpathon1.devpost.com/), sign in and open your submission. Use [the copy](DEVPOST.md), the public watch link, [game](https://tabstorm-two.vercel.app), [source](https://github.com/GauravSRC/Tabstorm), [thumbnail](media/thumbnail.png) and the four numbered PNGs in `docs/media`. Review the terms, submit and confirm submitted status. A saved draft is insufficient.

## To activate live Remix

1. In [Google AI Studio](https://aistudio.google.com/api-keys), confirm that the project has free access to `gemini-3.1-flash-lite` with billing disabled. If unavailable, keep AI off. Keep the key private.
2. In [Vercel → Tabstorm → Settings → Environment Variables](https://vercel.com/gauravsrcs-projects/tabstorm/settings/environment-variables), add `GEMINI_API_KEY` as a Production secret. Keep `GEMINI_MODEL=gemini-3.1-flash-lite`, edit `AI_ENABLED` to `true`, then redeploy the latest production build from [Deployments](https://vercel.com/gauravsrcs-projects/tabstorm/deployments). Local testing uses those same three variables in the ignored `.env.local`.
3. In a private browser, open Remix my day, use the example and generate once. Verify **AI-generated challenge**, play the preview, and retry without another request. If it falls back, leave live AI unclaimed. To disable it, set `AI_ENABLED=false` and redeploy. If showing live AI in your entry, update the project story and record the final segment using the [shot list](DEMO_SCRIPT.md).

## To enable automatic deployment on future pushes

[Configure the Vercel GitHub App](https://github.com/apps/vercel) for `GauravSRC/Tabstorm`. In [Vercel → Tabstorm → Settings → Git](https://vercel.com/gauravsrcs-projects/tabstorm/settings/git), connect that repository with production branch `main`. Check that the next actual change produces a Ready deployment with the matching commit. The current CLI deployment works independently.
