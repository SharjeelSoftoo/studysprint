# TICKET-002: Supabase PostgreSQL Schema & Data Repository

**Status:** Ready  
**Priority:** P0  
**Estimate:** 15 min  

## Description
Create the PostgreSQL schema migration for `decks` and `cards` tables in `supabase/migrations/001_initial_schema.sql`, and implement a repository layer in `apps/web/src/lib/storage.ts` that connects to Supabase when configured and falls back to `localStorage` otherwise.

## Acceptance Criteria
- [ ] `decks` and `cards` tables defined with foreign key cascade delete and `box` check constraint (`1..5`).
- [ ] RLS policies configured for public/anon MVP access.
- [ ] `apps/web/src/lib/supabase.ts` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from `import.meta.env`.
- [ ] Repository supports full CRUD for decks and cards plus `updateCardBox` persistence.
