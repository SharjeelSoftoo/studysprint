# StudySprint — Engineering Reflection

1. **How did starting with `PRD.md` and `tickets/` improve your development workflow?**  
   Writing `PRD.md` first forced clear decisions on the data model (`decks` and `cards`), the exact Leitner box transition rules (`updateCardBox`), and non-functional constraints (no committed secrets, minimum 6 tests). Breaking the PRD into `tickets/` (`TICKET-001` through `TICKET-007`) kept each implementation step small, testable, and aligned with atomic Git commits.

2. **Why did you structure StudySprint as a monorepo?**  
   Separating `@studysprint/core` from `@studysprint/web` and `supabase/` isolates pure business logic (Leitner box transitions, box distribution, study ordering) from React UI and persistence details. This makes the core logic independently testable and reusable across future clients (e.g., CLI or mobile).

3. **How does the Leitner System logic work and how did you verify it?**  
   `updateCardBox(currentBox, isCorrect)` resets any missed card back to Box 1 and advances correctly recalled cards by 1 box up to Box 5 (`Math.min(currentBox + 1, 5)`). This is verified both by unit tests in `packages/core/src/leitner.test.ts` and end-to-end UI tests in `apps/web/src/test/App.test.tsx`.

4. **How did you handle database persistence and security for Supabase + Vercel?**  
   The PostgreSQL schema lives in `supabase/migrations/001_initial_schema.sql` with cascading deletes and box range constraints (`1..5`). The frontend reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from environment variables (with a `LocalStorageRepository` fallback when unconfigured), and `.gitignore` ensures `.env*` files are never committed.

5. **What would you add next if you had another sprint?**  
   I would add Supabase Auth with per-user Row Level Security (`auth.uid()`), scheduled review due dates per Leitner box (1, 2, 4, 7, 14 days), and keyboard shortcuts (`Space` to reveal, `1`/`2` to grade) in Study Mode.
