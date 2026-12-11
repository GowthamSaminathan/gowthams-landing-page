-- CISSP study tracker: run once in Supabase (SQL Editor > New query > Run).
-- Each signed-in person can only read and write their own rows.

create table if not exists public.cissp_checks (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_id    text not null,
  done       boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.cissp_notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  note_date  date not null default current_date,
  domain     text not null default 'gen',
  source     text,
  body       text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cissp_checks enable row level security;
alter table public.cissp_notes  enable row level security;

drop policy if exists "own checks" on public.cissp_checks;
create policy "own checks" on public.cissp_checks
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own notes" on public.cissp_notes;
create policy "own notes" on public.cissp_notes
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
