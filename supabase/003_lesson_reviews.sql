-- LernWelt V013,8.8. Run only in LernWelt project ecohvfrypaoybmlsspuw.
-- Existing LF-level reviews remain untouched; new aggregate counts lesson ratings only.
begin;
create table if not exists public.lesson_reviews (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 course_id text not null check (course_id = 'lf1'),
 lesson_index integer not null check (lesson_index between 0 and 27),
 rating smallint not null check (rating between 1 and 5),
 display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
 comment text not null default '' check (char_length(comment)<=2000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(user_id,course_id,lesson_index)
);
alter table public.lesson_reviews enable row level security;
revoke all on public.lesson_reviews from public,anon,authenticated;
grant select,delete on public.lesson_reviews to authenticated;
grant insert(course_id,lesson_index,rating,display_name,comment),update(rating,display_name,comment) on public.lesson_reviews to authenticated;
drop policy if exists lesson_review_read on public.lesson_reviews;
create policy lesson_review_read on public.lesson_reviews for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists lesson_review_insert on public.lesson_reviews;
create policy lesson_review_insert on public.lesson_reviews for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists lesson_review_update on public.lesson_reviews;
create policy lesson_review_update on public.lesson_reviews for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists lesson_review_delete on public.lesson_reviews;
create policy lesson_review_delete on public.lesson_reviews for delete to authenticated using ((select auth.uid())=user_id);
create or replace function public.lesson_review_touch() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
revoke all on function public.lesson_review_touch() from public,anon,authenticated;
drop trigger if exists lesson_review_touch on public.lesson_reviews;
create trigger lesson_review_touch before update on public.lesson_reviews for each row execute function public.lesson_review_touch();
-- Intentional narrow public projection: no auth UUID, email, private notes, progress.
create or replace view public.lesson_reviews_public with (security_barrier=true,security_invoker=false) as
select id,course_id,lesson_index,rating,display_name,comment,created_at,updated_at from public.lesson_reviews;
revoke all on public.lesson_reviews_public from public,anon,authenticated;
grant select on public.lesson_reviews_public to anon,authenticated;
create or replace view public.lesson_review_stats with (security_invoker=true) as
select course_id,count(*)::integer as total,round(avg(rating),2) as average,
count(*) filter(where rating=5)::integer as five,
count(*) filter(where rating=4)::integer as four,
count(*) filter(where rating=3)::integer as three,
count(*) filter(where rating=2)::integer as two,
count(*) filter(where rating=1)::integer as one
from public.lesson_reviews_public group by course_id;
revoke all on public.lesson_review_stats from public,anon,authenticated;
grant select on public.lesson_review_stats to anon,authenticated;
create index if not exists lesson_reviews_recent_idx on public.lesson_reviews(course_id,updated_at desc,id);
create table if not exists public.lesson_review_reports (
 review_id uuid not null references public.lesson_reviews(id) on delete cascade,
 reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 reason text not null check(char_length(btrim(reason)) between 1 and 500),
 created_at timestamptz not null default now(),
 primary key(review_id,reporter_id)
);
alter table public.lesson_review_reports enable row level security;
revoke all on public.lesson_review_reports from public,anon,authenticated;
grant insert(review_id,reason) on public.lesson_review_reports to authenticated;
drop policy if exists lesson_report_insert on public.lesson_review_reports;
create policy lesson_report_insert on public.lesson_review_reports for insert to authenticated with check ((select auth.uid())=reporter_id);
commit;
-- Only LF1 has verified lesson indices. Extend the constraint or add a catalog FK
-- before enabling further courses. Quiz completion is a client UI gate, NOT
-- a trusted server-side exam attestation. One rating per account/lesson is enforced.
-- Reports are available to project administrators for manual moderation.
-- Before public release, test RLS with anon and two distinct authenticated users,
-- insert/update/delete, aggregate changes, privacy projection and report policies.
