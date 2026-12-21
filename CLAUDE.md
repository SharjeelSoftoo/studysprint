# CLAUDE.md — StudySprint

## What this is
A small flashcard app: decks, cards (question on the front, answer on the back), and study mode with Leitner boxes 1–5.
Correct answer: card moves up one box (max 5). Wrong answer: card goes back to box 1. No AI, no paid services.

## Stack
- npm workspaces monorepo: `apps/web` (React 18 + Vite + TypeScript + Tailwind), `packages/core` (pure TS domain logic)
- Supabase (Postgres) for data, `supabase/migrations/*.sql` for schema
- Vitest + React Testing Library for tests
- Vercel for deploys (`vercel.json`, output `apps/web/dist`)

## Commands
- `npm install` — install all workspaces
- `npm run dev` — start the web app
- `npm test` — run every test (must pass before any commit)
- `npm run lint` — TypeScript typecheck across workspaces
- `npm run build` — production build

## Rules
1. **Plan before coding.** For each ticket in `tickets/`, write a short plan and get it approved before editing files.
2. **Tests first.** Write a failing test, watch it go red, then make it green. No feature lands without a test.
3. **Leitner and validation rules live in `packages/core` only.** The UI and storage layer import them; never reimplement them.
4. **Validate all input** with `validateDeckInput` / `validateCardInput` before it reaches the database. DB CHECK constraints must match `LIMITS`.
5. **Secrets stay out of git.** Keys go in `apps/web/.env.local` (gitignored) and in Vercel → Settings → Environment Variables. Never commit `.env*` files other than `.env.example`. Never put the Supabase secret/service-role key in client code.
6. **Ask before adding packages.** Prefer what is already installed.
7. **One ticket per branch**, small commits with conventional messages (`feat:`, `fix:`, `test:`, `docs:`), review `git diff` before every commit.
8. **Cut features, not steps.** If time runs short, drop scope — never drop tests, commits, or the deploy.
