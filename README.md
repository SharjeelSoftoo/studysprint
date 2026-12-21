# StudySprint

**Live:** https://study-sprint-steel.vercel.app/ · **Repo:** https://github.com/SharjeelSoftoo/studysprint

A spaced-repetition flashcard application built with a **TypeScript monorepo** (npm workspaces), **React + Vite + Tailwind CSS**, **Supabase (PostgreSQL)**, and **Vitest + React Testing Library**.

## Monorepo Structure

```
.
├── apps/
│   └── web/                  # React + Vite + TypeScript + Tailwind frontend
├── packages/
│   └── core/                 # Shared domain types & Leitner System business logic
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── tickets/                  # 6 vertical-slice tickets derived from PRD.md
├── CLAUDE.md                 # Project rules for Claude Code
├── PRD.md                    # Product Requirements Document
├── REFLECTION.md             # Engineering reflection answers
└── vercel.json               # Vercel monorepo deployment config
```

## Assignment map

| Brief part / rubric | Where to find it |
|---------------------|------------------|
| Skills + project rules | [`CLAUDE.md`](CLAUDE.md) |
| PRD (20) | [`PRD.md`](PRD.md): problem, user stories, 15 testable criteria, out of scope, `/grill-me` decisions, data model, exact Leitner rules |
| Tickets (10) | [`tickets/`](tickets/README.md): 6 vertical slices with dependencies; deploy (006) depends only on 001 |
| Tests (20) | 17 tests: [`leitner.test.ts`](packages/core/src/leitner.test.ts), [`validation.test.ts`](packages/core/src/validation.test.ts), [`App.test.tsx`](apps/web/src/test/App.test.tsx); CI in [`.github/workflows/test.yml`](.github/workflows/test.yml) |
| Git (20) | Conventional commits, feature branches merged into `main`, `.gitignore` covers env files, no keys in history |
| Deploy (20) | Live on Vercel (link above), data in Supabase ([`supabase/migrations`](supabase/migrations)); keys in Vercel env settings |
| Reflection (10) | [`REFLECTION.md`](REFLECTION.md) |

## Local Development

```bash
npm install
npm run dev
```

Without Supabase environment variables, the app runs in **Local Mode** using browser `localStorage`.

## Connecting Supabase

1. Create a free Supabase project.
2. Run [`001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) then [`002_length_checks.sql`](supabase/migrations/002_length_checks.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `apps/web/.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

> Never commit `.env` or `.env.local` to Git.

## Testing & Build

```bash
npm test      # 17 Vitest tests: Leitner moves, study order, validation, UI flows
npm run lint  # Runs TypeScript typechecking across workspaces
npm run build # Builds @studysprint/core and @studysprint/web
```

## Deploying to Vercel

1. Import the GitHub repository in Vercel.
2. Vercel automatically uses `vercel.json` (`npm run build`, output `apps/web/dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Vercel Project Settings -> Environment Variables**.
