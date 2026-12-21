# StudySprint — Engineering Reflection

1. **Which `/grill-me` recommendation did you disagree with, and why?**  
   I chose to use a React + Vite + TypeScript monorepo (`@studysprint/core` + `@studysprint/web`) with a `LocalStorageRepository` fallback instead of a single Next.js app that blocks without live credentials. Keeping the Leitner domain logic in a pure TypeScript package made it easier to unit-test independently and run the app both locally and on Vercel with Supabase.

2. **What did you cut from scope, and why?**  
   I cut user authentication (OAuth/login), AI card generation, and due-date scheduling intervals from the MVP so the 2-hour build stayed focused on core Deck CRUD, Flashcard CRUD, Study Mode, and verified Leitner box (1–5) transitions.

3. **Name one bug or mistake that a test or git diff caught (or would have caught).**  
   The card form only checked that the question and answer were non-empty. Writing the "over-length back" test first showed a 600-character answer was accepted by the UI and the localStorage repository, and would only have failed later as a raw Postgres CHECK error in production. I moved the rules into `validateCardInput` in `packages/core` and used it in both the form and the storage layer. Earlier, `npm run lint` (`tsc --noEmit`) also caught missing `vite/client` types for `import.meta.env`, fixed with `apps/web/src/vite-env.d.ts`.

4. **What's the difference between your `CLAUDE.md` rules and a skill like `tdd`?**  
   Project rules (like `CLAUDE.md`) define persistent project-specific constraints—tech stack, commands, and workflow rules for this repository—whereas a skill like `tdd` is a reusable, step-by-step engineering recipe (write failing test first, implement minimal code, refactor) that applies across any project.

5. **Why must `.env.local` never be committed, and where do the keys live in production?**  
   `.env.local` contains sensitive credentials (such as Supabase URLs and API keys) that would be exposed publicly if pushed to GitHub. In production, those keys live securely in **Vercel Project Settings -> Environment Variables** and are injected at build/runtime without ever entering Git history.
