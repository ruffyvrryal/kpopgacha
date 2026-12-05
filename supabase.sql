-- Run once: Supabase dashboard > SQL Editor > New query > paste > Run
create table if not exists public.saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  packs int not null default 0 check (packs >= 0),
  col jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
create policy "read own save"   on public.saves for select using ((select auth.uid()) = user_id);
create policy "insert own save" on public.saves for insert with check ((select auth.uid()) = user_id);
create policy "update own save" on public.saves for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
