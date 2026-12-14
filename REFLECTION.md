# StudySprint — Engineering Reflection

1. **Which `/grill-me` recommendation did you disagree with, and why?**  
   I chose to use a React + Vite + TypeScript monorepo (`@studysprint/core` + `@studysprint/web`) with a `LocalStorageRepository` fallback instead of a single Next.js app that blocks without live credentials. Keeping the Leitner domain logic in a pure TypeScript package made it easier to unit-test independently and run the app both locally and on Vercel with Supabase.

2. **What did you cut from scope, and why?**  
   I cut user authentication (OAuth/login), AI card generation, and due-date scheduling intervals from the MVP so the 2-hour build stayed focused on core Deck CRUD, Flashcard CRUD, Study Mode, and verified Leitner box (1–5) transitions.

3. **Name one bug or mistake that a test or git diff caught (or would have caught).**  
   Running `npm run lint` (`tsc --noEmit`) caught missing `vite/client` type definitions (`ImportMeta.env`) in `apps/web/src/lib/supabase.ts`, which I fixed by adding `apps/web/src/vite-env.d.ts`. Additionally, our component test caught an ambiguous "Add Card" button selector when the modal was open, leading to stricter `within(dialog)` scoping.

4. **What's the difference between your `CLAUDE.md` rules and a skill like `tdd`?**  
   Project rules (like `CLAUDE.md`) define persistent project-specific constraints—tech stack, commands, and workflow rules for this repository—whereas a skill like `tdd` is a reusable, step-by-step engineering recipe (write failing test first, implement minimal code, refactor) that applies across any project.

5. **Why must `.env.local` never be committed, and where do the keys live in production?**  
   `.env.local` contains sensitive credentials (such as Supabase URLs and API keys) that would be exposed publicly if pushed to GitHub. In production, those keys live securely in **Vercel Project Settings -> Environment Variables** and are injected at build/runtime without ever entering Git history.
