-- StudySprint Initial PostgreSQL Schema for Supabase
-- Run this in your Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.decks(id) on delete cascade,
  question text not null check (char_length(trim(question)) > 0),
  answer text not null check (char_length(trim(answer)) > 0),
  box integer not null default 1 check (box >= 1 and box <= 5),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_cards_deck_id on public.cards(deck_id);
create index if not exists idx_cards_box on public.cards(box);

-- Enable Row Level Security (MVP public anon access; scope to auth.uid() when auth is added)
alter table public.decks enable row level security;
alter table public.cards enable row level security;

create policy "Allow public read/write on decks"
  on public.decks
  for all
  using (true)
  with check (true);

create policy "Allow public read/write on cards"
  on public.cards
  for all
  using (true)
  with check (true);
