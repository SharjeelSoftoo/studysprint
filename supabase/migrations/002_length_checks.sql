-- StudySprint: length limits that match packages/core/src/validation.ts (LIMITS)
-- Run after 001_initial_schema.sql in the Supabase SQL Editor.

alter table public.decks
  add constraint decks_title_length check (char_length(title) <= 80),
  add constraint decks_description_length check (char_length(description) <= 200);

alter table public.cards
  add constraint cards_question_length check (char_length(question) <= 200),
  add constraint cards_answer_length check (char_length(answer) <= 500);
