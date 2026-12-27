-- Superbug Race: database setup. Paste into Supabase > SQL Editor and press Run. Safe to re-run.
create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  note text not null default '' check (char_length(note) <= 280),
  params jsonb not null check (jsonb_typeof(params) = 'object' and pg_column_size(params) <= 4096),
  results jsonb not null check (jsonb_typeof(results) = 'object' and pg_column_size(results) <= 8192),
  created_at timestamptz not null default now()
);
create index if not exists experiments_user_created_idx on public.experiments (user_id, created_at desc);
alter table public.experiments enable row level security;
alter table public.experiments force row level security;
revoke all on table public.experiments from anon, authenticated;
grant select, insert, delete on table public.experiments to authenticated;
drop policy if exists "read own experiments" on public.experiments;
create policy "read own experiments" on public.experiments for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "insert own experiments" on public.experiments;
create policy "insert own experiments" on public.experiments for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "delete own experiments" on public.experiments;
create policy "delete own experiments" on public.experiments for delete to authenticated using ((select auth.uid()) = user_id);
create or replace function public.enforce_experiment_quota() returns trigger language plpgsql security definer set search_path = '' as $$ begin if (select count(*) from public.experiments where user_id = new.user_id) >= 200 then raise exception 'Experiment limit reached (200). Delete some old runs first.'; end if; return new; end; $$;
revoke all on function public.enforce_experiment_quota() from public, anon, authenticated;
drop trigger if exists experiments_quota on public.experiments;
create trigger experiments_quota before insert on public.experiments for each row execute function public.enforce_experiment_quota();
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$ declare uid uuid := auth.uid(); begin if uid is null then raise exception 'Not signed in'; end if; delete from auth.users where id = uid; end; $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
