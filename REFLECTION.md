# StudySprint — Engineering Reflection

1. **Which `/grill-me` recommendation did you disagree with, and why?**  
   I chose to use a React + Vite + TypeScript monorepo (`@studysprint/core` + `@studysprint/web`) with a `LocalStorageRepository` fallback instead of a single Next.js app that blocks without live credentials. Keeping the Leitner domain logic in a pure TypeScript package made it easier to unit-test independently and run the app both locally and on Vercel with Supabase.

2. **What did you cut from scope, and why?**  
   I cut login, editing decks, images on cards, statistics, scheduled review dates and anything paid or AI-based (full list with reasons in PRD §5). Each one adds UI, storage and tests without changing the core loop the brief grades: add a card, study it, move it between boxes. Following "cut features, not steps", I kept every step (PRD, tickets, tests, git, deploy) and only added deck delete and per-box counts later as stretch goals, once the core slices were green.

3. **Name one bug or mistake that a test or git diff caught (or would have caught).**  
   The card form only checked that the question and answer were non-empty. Writing the "over-length back" test first showed a 600-character answer was accepted by the UI and the localStorage repository, and would only have failed later as a raw Postgres CHECK error in production. I moved the rules into `validateCardInput` in `packages/core` and used it in both the form and the storage layer. Earlier, `npm run lint` (`tsc --noEmit`) also caught missing `vite/client` types for `import.meta.env`, fixed with `apps/web/src/vite-env.d.ts`.

4. **What's the difference between your `CLAUDE.md` rules and a skill like `tdd`?**  
   `CLAUDE.md` is always-on project context: it tells Claude *what is true here* (React + Vite + Supabase, `npm test` must pass, validation lives in `packages/core`, secrets never in git). A skill like `tdd` is an on-demand *procedure* that works in any repo: write a failing test, make it pass, refactor. The rules say what must hold in this project, and the skill says how to do a type of task. For example, `CLAUDE.md` says "tests first", and the `tdd` skill is how each ticket actually followed it.

5. **Why must `.env.local` never be committed, and where do the keys live in production?**  
   `.env.local` holds the Supabase project URL and keys. Pushing it to a public repo exposes them to anyone, including bots that scan GitHub for keys within minutes, and git history keeps the file even after it is deleted, so the key would have to be rotated. In production the values live in **Vercel → Project Settings → Environment Variables**, which Vercel injects at build time. Locally they live in the gitignored `apps/web/.env.local`, and the repo only ships `.env.example` with placeholders. The browser only ever gets the public anon key, which row-level security limits. The secret key is never used client-side.
