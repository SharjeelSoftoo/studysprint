# 005 — Delete decks, edit and delete cards (stretch)

**Type:** Vertical slice
**Blocked by:** 002
**Status:** Done

## What to build
Stretch goal from the brief. Delete a deck (its cards go with it via cascade). Edit a card's front/back without resetting its box; delete a single card.

## Acceptance criteria
- [x] Deleting a deck removes it and its cards from the list.
- [x] Editing a card keeps its current box.
- [x] Edited text is validated with the same rules as ticket 002.
- [x] Deleting a card removes it from the deck view.

## Tests
- `App.test.tsx` → *validates empty deck title, creates a deck, and deletes it*
- `App.test.tsx` → *adds, edits, and deletes flashcards inside a deck*
