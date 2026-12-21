# 002 — Add cards to a deck

**Type:** Vertical slice
**Blocked by:** 001
**Status:** Done

## What to build
Open a deck and add flashcards: question on the front, answer on the back. New cards start in box 1. Input is validated in `@studysprint/core` and again by DB CHECK constraints.

## Acceptance criteria
- [x] `cards` table: `deck_id` FK with cascade delete, `question` 1–200 chars, `answer` 1–500 chars, `box` integer 1–5 default 1, RLS enabled.
- [x] Clicking a deck shows its cards and the count per box.
- [x] Adding a card with a valid front and back shows it in box 1.
- [x] Empty front → error "Question (front) is required." and no card is saved.
- [x] Back over 500 chars → rejected with "Answer must be 500 characters or fewer."

## Tests
- `validation.test.ts` → empty front, empty back, over-length back (and exactly-at-limit), over-length front
- `App.test.tsx` → *blocks saving a card with an empty front*, *rejects an over-length answer at the storage layer*
