# 001 — Create and list decks (walking skeleton)

**Type:** Vertical slice (core → DB → UI → tests)
**Blocked by:** none
**Status:** Done

## What to build
The thinnest path through every layer: a learner types a deck title, presses **Create deck**, and sees it in the deck list. This sets up the monorepo, `@studysprint/core`, the `decks` table, the repository layer (Supabase with a localStorage fallback) and the first UI test. It is the slice we deploy first.

## Acceptance criteria
- [x] npm workspaces: `apps/web` and `packages/core` build and typecheck with zero errors.
- [x] `decks` table exists with `title` 1–80 chars, `description` ≤ 200 chars, RLS enabled.
- [x] Creating a deck with a valid title shows it in the list with its card count.
- [x] An empty or whitespace-only title is rejected with a visible error and nothing is saved.
- [x] A title over 80 characters is rejected by `validateDeckInput`.

## Tests
- `validation.test.ts` → *validateDeckInput requires a non-empty title within the length limit*
- `App.test.tsx` → *validates empty deck title, creates a deck, and deletes it*
