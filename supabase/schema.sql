-- BSML requirements site: shared Q&A storage.
-- Run once in the Supabase SQL editor, then set VITE_SUPABASE_URL and
-- VITE_SUPABASE_ANON_KEY for the build.

create table if not exists public.qa_entries (
  id uuid primary key,
  question_id text not null,
  role text not null check (role in ('client', 'provider')),
  author text not null,
  kind text not null check (kind in ('answer', 'comment', 'agree', 'reopen')),
  body text not null default '',
  value numeric,
  created_at timestamptz not null default now()
);
create index if not exists qa_entries_question_idx on public.qa_entries (question_id, created_at);

create table if not exists public.qa_questions (
  id text primary key,
  module text not null,
  text text not null,
  answer_by text not null check (answer_by in ('client', 'provider', 'both')),
  screen text,
  role text not null check (role in ('client', 'provider')),
  author text not null,
  created_at timestamptz not null default now()
);

-- Append-only: anyone with the anon key can read and insert, nobody can
-- update or delete. Good enough for a PoC shared with two parties; replace
-- with Supabase Auth (magic link) before real client data goes in.
alter table public.qa_entries enable row level security;
alter table public.qa_questions enable row level security;

create policy "read entries" on public.qa_entries for select using (true);
create policy "insert entries" on public.qa_entries for insert with check (true);
create policy "read questions" on public.qa_questions for select using (true);
create policy "insert questions" on public.qa_questions for insert with check (true);

-- Live updates for the other side
alter publication supabase_realtime add table public.qa_entries, public.qa_questions;
