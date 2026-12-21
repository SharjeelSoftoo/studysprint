# 004 — Per-box progress (stretch)

**Type:** Vertical slice
**Blocked by:** 003
**Status:** Done

## What to build
Show how many cards sit in each of boxes 1–5 on the deck page, and a "mastered" count (box 5) on each deck in the list.

## Acceptance criteria
- [x] Deck page shows a bar with a count for each box 1–5.
- [x] Deck list shows total cards and mastered (box 5) cards.
- [x] Counts update after a study session without a page reload.

## Tests
- `leitner.test.ts` → *counts cards per box*
- `App.test.tsx` → box-1/box-2 counts asserted after study session
