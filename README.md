# StudySprint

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
├── tickets/                  # Development tickets derived from PRD.md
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
2. Run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `apps/web/.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

> Never commit `.env` or `.env.local` to Git.

## Testing & Build

```bash
npm test      # Runs Vitest across @studysprint/core and @studysprint/web
npm run lint  # Runs TypeScript typechecking across workspaces
npm run build # Builds @studysprint/core and @studysprint/web
```

## Deploying to Vercel

1. Import the GitHub repository in Vercel.
2. Vercel automatically uses `vercel.json` (`npm run build`, output `apps/web/dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Vercel Project Settings -> Environment Variables**.
