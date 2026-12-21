# StudySprint — Product Requirements Document

**Version:** 2.0 · **Status:** Approved · **Owner:** Sharjeel
**Produced with:** `/grill-me` (scope interview) → `/to-spec` (this document) → `/to-tickets` (`tickets/`)

---

## 1. Problem statement

Students re-read their notes over and over, but re-reading feels productive without building recall. Flashcards help, yet most people study every card equally often, wasting time on cards they already know and not enough on the ones they keep missing.

StudySprint is a small, free flashcard app that uses the **Leitner system**: cards you answer correctly move to higher boxes, cards you miss go back to box 1. Studying the lowest boxes first keeps attention on what you don't know yet. No AI, no accounts, no paid services.

## 2. Users

A single learner (student or self-learner) studying on a laptop or phone browser. There is no login; everyone who opens the app shares one workspace in this MVP.

## 3. User stories

| ID | As a learner, I want to… | So that… |
|----|--------------------------|----------|
| US-1 | create a deck with a title | I can group cards by subject |
| US-2 | see all my decks with their card counts | I can pick what to study |
| US-3 | add a card with a question (front) and an answer (back) | I can capture what I need to remember |
| US-4 | be told clearly when a card is empty or too long | I don't save broken cards |
| US-5 | study a deck one card at a time and reveal the answer when ready | I test my recall before seeing the answer |
| US-6 | mark each answer right or wrong | the app moves the card to the right box |
| US-7 | see the cards I know least first | my time goes where it's needed |
| US-8 | see how many cards are in each box | I can see my progress |

## 4. Acceptance criteria (all testable)

### Decks
- **AC-1** Given a title of 1–80 non-whitespace characters, pressing **Create deck** saves the deck and it appears in the list.
- **AC-2** Given an empty or whitespace-only title, an error "Deck title is required." (or the UI's equivalent) is shown and nothing is saved.
- **AC-3** Given a title over 80 characters, the deck is rejected.
- **AC-4** Each deck in the list shows its total card count.

### Cards
- **AC-5** Given a front of 1–200 chars and a back of 1–500 chars (after trimming), the card is saved in **box 1**.
- **AC-6** Given an empty front, the error "Question (front) is required." is shown and nothing is saved.
- **AC-7** Given an empty back, the error "Answer (back) is required." is shown and nothing is saved.
- **AC-8** Given a front over 200 chars or a back over 500 chars, the card is rejected with a length error.
- **AC-9** The same limits are enforced by Postgres CHECK constraints, so bad data cannot be written even by bypassing the UI.

### Study
- **AC-10** Pressing **Study** on a deck with ≥ 1 card shows the first card's question only.
- **AC-11** Cards are ordered by box ascending; cards in the same box keep their creation order.
- **AC-12** The answer and the **Correct / Incorrect** buttons appear only after **Reveal answer**.
- **AC-13** Grading applies the Leitner rules in §6 and saves the new box immediately.
- **AC-14** After the last card, a summary shows the percentage answered correctly.
- **AC-15** Returning to the deck shows the updated count for each box 1–5.

## 5. Out of scope (cut after `/grill-me`)

| Cut | Why |
|-----|-----|
| Login / user accounts | Biggest time cost; not needed to prove the Leitner loop. RLS is on so auth can be added later. |
| Editing or deleting decks | Not core to studying. *(Deck delete was later added as a brief stretch goal — ticket 005.)* |
| Images or rich media on cards | Storage, upload validation and layout work for little learning value in an MVP. |
| Statistics / history / streaks | Per-box counts (ticket 004) are enough feedback for v1. |
| Scheduled review intervals (due dates) | The pure box rule is testable and fits the 2-hour budget. Intervals are shown as labels only. |
| AI card generation, paid services | Explicitly excluded by the brief. |

## 5a. Key decisions from `/grill-me`

| Question | Recommendation | Decision | Why |
|----------|----------------|----------|-----|
| Framework | Single Next.js app | **Disagreed:** React + Vite in an npm-workspaces monorepo | Leitner and validation rules live in `packages/core` with no UI or DB code, so they are unit-tested in milliseconds and shared by the UI and storage layer. |
| Storage when keys are missing | Fail until Supabase is configured | `localStorage` fallback behind a `StudyRepository` interface | Tests and local dev run without credentials; production uses Supabase. |
| Accounts | Add login | Cut | Biggest time cost; not needed to prove the Leitner loop. |
| Review scheduling | Due dates per box | Cut, show box labels only | The pure box rule is exact and testable inside 2 hours. |
| Where validation lives | UI only | Core + Postgres CHECK constraints | One rule set, enforced twice, so bad data cannot be written by bypassing the UI. |

## 6. Leitner rules (exact)

Boxes are integers **1 to 5**. New cards start in **box 1**.

| Current box | Correct → | Wrong → |
|:-:|:-:|:-:|
| 1 | 2 | 1 |
| 2 | 3 | 1 |
| 3 | 4 | 1 |
| 4 | 5 | 1 |
| 5 | **5** (capped) | 1 |

```ts
// packages/core/src/leitner.ts
export function updateCardBox(currentBox: number, isCorrect: boolean): LeitnerBox {
  const box = Math.min(Math.max(Math.round(currentBox), 1), 5); // clamp bad input
  return isCorrect ? (Math.min(box + 1, 5) as LeitnerBox) : 1;
}
```

**Study order:** sort by `box` ascending, stable (ties keep creation order). The input array is not mutated.

## 7. Data model (Supabase / Postgres)

### `decks`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `title` | `text` | not null, trimmed length 1–80 |
| `description` | `text` | not null, default `''`, length ≤ 200 |
| `created_at` | `timestamptz` | default `now()` |

### `cards`
| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `deck_id` | `uuid` | FK → `decks.id`, `on delete cascade` |
| `question` | `text` | not null, trimmed length 1–200 |
| `answer` | `text` | not null, trimmed length 1–500 |
| `box` | `integer` | not null, default 1, `check (box between 1 and 5)` |
| `last_reviewed_at` | `timestamptz` | nullable |
| `created_at` | `timestamptz` | default `now()` |

Row-level security is **enabled** on both tables. Migrations: `supabase/migrations/001_initial_schema.sql`, `002_length_checks.sql`.

## 8. Technical approach

- npm workspaces monorepo: `packages/core` (pure TypeScript Leitner + validation rules, no UI or DB imports) and `apps/web` (React 18 + Vite + Tailwind).
- Storage behind a `StudyRepository` interface: Supabase when env vars are set, `localStorage` otherwise, so the app and tests run without credentials.
- Vitest + React Testing Library; **at least 6 meaningful tests** covering Leitner moves (correct, top box, wrong), study order, and validation (empty front, over-length back).
- Deployed on Vercel; pushes to `main` redeploy automatically.

## 8a. Keys and environment variables

| Variable | Where it lives | Notes |
|----------|----------------|-------|
| `VITE_SUPABASE_URL` | `apps/web/.env.local` (gitignored) and Vercel → Settings → Environment Variables | Project URL. The brief calls it `SUPABASE_URL`; Vite only exposes variables prefixed `VITE_` to the browser. |
| `VITE_SUPABASE_ANON_KEY` | Same as above | The public (publishable) key, designed for browser use and limited by row-level security. |
| Supabase **secret** key | Never in this repo or the browser bundle | This app has no server, so it does not use the secret key. If a server route is added, it goes in Vercel as `SUPABASE_SECRET_KEY` (server-only), never with a `VITE_` prefix. |

## 9. Non-functional requirements

- **Security:** no `.env`/`.env.local` or keys in git. Keys live in `apps/web/.env.local` locally and in Vercel environment variables in production.
- **Quality:** `npm test` and `npm run lint` pass before every commit.
- **Process:** one ticket per branch, small conventional commits, `git diff` reviewed before committing.
