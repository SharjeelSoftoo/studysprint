# StudySprint — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Approved  
**Author:** Full Stack Engineering  
**Architecture:** Monorepo (npm workspaces)

---

## 1. Executive Summary

**StudySprint** is a spaced-repetition flashcard web application built on the **Leitner System**. It enables learners to organize study material into decks, manage question-and-answer flashcards, and run focused study sessions that automatically promote or demote cards across five Leitner boxes based on recall accuracy.

## 2. Goals & Non-Goals

### Goals
- Provide fast, intuitive **Deck Management** (create, view, delete decks).
- Provide complete **Flashcard Management** (create, view, edit, delete cards within a deck).
- Implement **Study Mode** with answer reveal, self-grading (Correct / Incorrect), and real-time **Leitner Box (1–5)** progression.
- Persist decks, cards, and box progress in **Supabase (PostgreSQL)** with a seamless local-storage fallback for offline/unconfigured environments.
- Structure the codebase as a clean **monorepo** separating shared domain logic (`packages/core`) from the web client (`apps/web`) and database migrations (`supabase/`).
- Achieve high confidence through automated unit and component tests (**Vitest + React Testing Library**).

### Non-Goals
- Multi-user authentication / OAuth (single-workspace public or anon-key access for MVP).
- Paid subscriptions, third-party AI card generation, or rich media uploads.

## 3. Target Users
Students, software engineers, and lifelong learners who want a distraction-free, spaced-repetition flashcard tool.

## 4. Technical Stack & Monorepo Architecture

| Layer | Technology |
| :--- | :--- |
| Monorepo | npm workspaces (`apps/*`, `packages/*`) |
| Frontend | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS |
| Shared Domain | `@studysprint/core` (TypeScript types + Leitner logic) |
| Backend / DB | Supabase (PostgreSQL) |
| Testing | Vitest + React Testing Library |
| Deployment | Vercel |

## 5. Functional Requirements

### 5.1 Deck Management
- **FR-1.1 Create Deck:** Users can create a deck with a required title (trimmed, non-empty) and optional description.
- **FR-1.2 View All Decks:** Users see a grid/list of all decks displaying title, description, total card count, and mastered count (Box 5).
- **FR-1.3 Delete Deck:** Users can delete a deck (cascading deletion of its flashcards) with confirmation.

### 5.2 Flashcard Management
- **FR-2.1 View Cards in Deck:** Selecting a deck opens the deck detail view listing all cards, their question, answer, and current Leitner box badge (Box 1–5).
- **FR-2.2 Add Card:** Users can add a new flashcard with a required question and answer. New cards always start in **Box 1**.
- **FR-2.3 Edit Card:** Users can edit an existing card's question and answer without resetting its Leitner box.
- **FR-2.4 Delete Card:** Users can delete an individual flashcard from a deck.

### 5.3 Study Mode & Leitner System
- **FR-3.1 Start Study Session:** Users can launch Study Mode for any deck with at least 1 card (optionally filtering or ordering by lowest Leitner box first so weaker cards are reviewed first).
- **FR-3.2 Reveal Answer:** Cards initially show only the question and current box badge. Clicking **Reveal Answer** displays the answer and grading controls.
- **FR-3.3 Self-Grade (Correct / Incorrect):**
  - Marking **Correct** advances the card's box: `min(currentBox + 1, 5)`.
  - Marking **Incorrect** resets the card's box to `1`.
- **FR-3.4 Track Leitner Box Progress:** Users see live progress across Boxes 1–5 (both at the deck level and during/after a study session).

## 6. Leitner System Business Logic

| Current Box | Correct Answer | Wrong Answer |
| :---: | :---: | :---: |
| Box 1 | Box 2 | Box 1 |
| Box 2 | Box 3 | Box 1 |
| Box 3 | Box 4 | Box 1 |
| Box 4 | Box 5 | Box 1 |
| Box 5 | Box 5 | Box 1 |

```ts
export function updateCardBox(currentBox: number, isCorrect: boolean): number {
  if (!isCorrect) return 1;
  return Math.min(currentBox + 1, 5);
}
```

## 7. Data Model (PostgreSQL / Supabase)

### `decks`
- `id`: `uuid` (PK, default `gen_random_uuid()`)
- `title`: `text` (not null)
- `description`: `text` (default `''`)
- `created_at`: `timestamptz` (default `now()`)

### `cards`
- `id`: `uuid` (PK, default `gen_random_uuid()`)
- `deck_id`: `uuid` (FK -> `decks.id` on delete cascade)
- `question`: `text` (not null)
- `answer`: `text` (not null)
- `box`: `integer` (not null, default `1`, check `box >= 1 and box <= 5`)
- `last_reviewed_at`: `timestamptz` (nullable)
- `created_at`: `timestamptz` (default `now()`)

## 8. Non-Functional Requirements
- **Security:** Never commit `.env`, API keys, or Supabase secrets. Use `.env.local` locally and Vercel Environment Variables in production.
- **Quality:** Minimum 6 meaningful passing tests covering Leitner logic, Deck management, Card management, and Study Mode.
- **Git Hygiene:** Minimum 6 meaningful, atomic commits following the engineering lifecycle.
