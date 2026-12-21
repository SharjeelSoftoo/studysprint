# 003 — Study a deck with Leitner boxes

**Type:** Vertical slice
**Blocked by:** 002
**Status:** Done

## What to build
A **Study** button runs through a deck's cards. Each card shows its question; **Reveal answer** shows the back and two buttons. **Correct** moves the card up one box (max 5); **Wrong** sends it to box 1. The new box is saved immediately. A summary appears at the end.

## Acceptance criteria
- [x] Cards are shown lowest box first; ties keep creation order.
- [x] The answer and grade buttons are hidden until **Reveal answer** is pressed.
- [x] Correct from box *n* (n < 5) → box *n+1*. Correct from box 5 → stays 5.
- [x] Wrong from any box → box 1.
- [x] After the last card, a summary shows the % answered correctly.
- [x] Returning to the deck shows updated per-box counts.

## Tests
- `leitner.test.ts` → *moves up one box on correct*, *keeps box 5 at top*, *wrong → box 1 from any box*, *clamps out-of-range input*
- `leitner.test.ts` → *shows lower boxes first*, *keeps creation order for ties and does not mutate input*
- `App.test.tsx` → *runs Study Mode: reveals answers, updates Leitner boxes, and shows session summary*
