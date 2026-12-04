-- Run ONLY in the separate LernWelt Supabase project.
begin;
create table if not exists public.learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 1 and 64),
  state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 1000000),
  updated_at timestamptz not null default now(),
  primary key(user_id,course_id)
);
alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from anon, authenticated;
grant select,insert,update,delete on public.learning_progress to authenticated;
drop policy if exists "own_learning_select" on public.learning_progress;
drop policy if exists "own_learning_insert" on public.learning_progress;
drop policy if exists "own_learning_update" on public.learning_progress;
drop policy if exists "own_learning_delete" on public.learning_progress;
create policy "own_learning_select" on public.learning_progress for select to authenticated using ((select auth.uid())=user_id);
create policy "own_learning_insert" on public.learning_progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy "own_learning_update" on public.learning_progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "own_learning_delete" on public.learning_progress for delete to authenticated using ((select auth.uid())=user_id);
commit;
