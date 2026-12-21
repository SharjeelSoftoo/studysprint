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
