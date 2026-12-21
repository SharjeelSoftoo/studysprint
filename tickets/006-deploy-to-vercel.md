# 006 — Deploy to Vercel with Supabase

**Type:** Infrastructure slice
**Blocked by:** 001 (deploy as soon as the walking skeleton works)
**Status:** Done

## What to build
Import the GitHub repo into Vercel, set the Supabase env vars in Vercel's project settings, and deploy. Every push to `main` redeploys automatically.

## Acceptance criteria
- [x] `vercel.json` builds the monorepo and serves `apps/web/dist`.
- [x] Supabase URL and key are set in **Vercel → Settings → Environment Variables**, never in git.
- [x] `git log --all -- '*.env' '*.env.local'` returns nothing; only `.env.example` (placeholders) is tracked.
- [x] Live URL loads, creates a deck and persists it after a refresh.
- [x] Redeployed after any env var change.

## Live
_Add the Vercel production URL here after the first deploy._
