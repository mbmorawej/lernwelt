-- LernWelt LF reviews, manual SQL Editor setup for the LernWelt project only.
-- Public projections intentionally publish the submitted alias, rating and comment,
-- never auth user UUIDs, emails, learning progress or private notes.
begin;
create table if not exists public.lf_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course_id text not null check (char_length(course_id) between 1 and 64),
  rating smallint not null check (rating between 1 and 5),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  comment text not null default '' check (char_length(comment) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, course_id)
);
alter table public.lf_reviews enable row level security;
revoke all on public.lf_reviews from public, anon, authenticated;
grant select, delete on public.lf_reviews to authenticated;
grant insert(course_id,rating,display_name,comment),update(rating,display_name,comment) on public.lf_reviews to authenticated;
drop policy if exists lf_review_own_read on public.lf_reviews;
create policy lf_review_own_read on public.lf_reviews for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists lf_review_own_insert on public.lf_reviews;
create policy lf_review_own_insert on public.lf_reviews for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists lf_review_own_update on public.lf_reviews;
create policy lf_review_own_update on public.lf_reviews for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists lf_review_own_delete on public.lf_reviews;
create policy lf_review_own_delete on public.lf_reviews for delete to authenticated using ((select auth.uid())=user_id);
create or replace function public.lf_review_touch() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
revoke all on function public.lf_review_touch() from public,anon,authenticated;
drop trigger if exists lf_review_touch on public.lf_reviews;
create trigger lf_review_touch before update on public.lf_reviews for each row execute function public.lf_review_touch();
-- Explicit curated public projection. Owner execution is intentional, since the base
-- table is owner-only. Keep the column list fixed, never SELECT * or add user_id.
create or replace view public.lf_reviews_public with (security_barrier=true,security_invoker=false) as
select id,course_id,rating,display_name,comment,created_at,updated_at from public.lf_reviews;
revoke all on public.lf_reviews_public from public,anon,authenticated;
grant select on public.lf_reviews_public to anon,authenticated;
create or replace view public.lf_review_stats with (security_invoker=true) as
select course_id,count(*)::integer as total,round(avg(rating),2) as average,
count(*) filter(where rating=5)::integer as five,
count(*) filter(where rating=4)::integer as four,
count(*) filter(where rating=3)::integer as three,
count(*) filter(where rating=2)::integer as two,
count(*) filter(where rating=1)::integer as one
from public.lf_reviews_public group by course_id;
revoke all on public.lf_review_stats from public,anon,authenticated;
grant select on public.lf_review_stats to anon,authenticated;
create table if not exists public.lf_review_reports (
  review_id uuid not null references public.lf_reviews(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 1 and 500),
  created_at timestamptz not null default now(),
  primary key(review_id,reporter_id)
);
alter table public.lf_review_reports enable row level security;
revoke all on public.lf_review_reports from public,anon,authenticated;
grant insert(review_id,reason) on public.lf_review_reports to authenticated;
drop policy if exists lf_report_own_insert on public.lf_review_reports;
create policy lf_report_own_insert on public.lf_review_reports for insert to authenticated with check ((select auth.uid())=reporter_id);
commit;
-- Verify as anon and as TWO distinct signed-in users before public release.
-- Reports are stored for manual moderation by project administrators, not auto-removal.
