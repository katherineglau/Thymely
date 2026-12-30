-- Run this once if you ran schema.sql before badges and suggestions were added (December 30, 2026). New projects only need schema.sql.
begin;
-- ---------- Badges people choose to show. Only accepted friends can see them. ----------
create table public.badges(person uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  badge text not null check(badge in('first-find','label-reader','explorer','ten-saved','pantry-hero','five-dishes')), primary key(person,badge));
alter table public.badges enable row level security;
revoke all on public.badges from public,anon,authenticated;
grant select,insert(badge),delete on public.badges to authenticated;
create policy "see friends' badges" on public.badges for select to authenticated using(private.is_near(person));
create policy "show my badges" on public.badges for insert to authenticated with check(person=(select auth.uid()));
create policy "hide my badges" on public.badges for delete to authenticated using(person=(select auth.uid()));
-- ---------- Suggestions box. Anyone can add one, even signed out. Nobody can read them through the app. ----------
-- Only the words are kept, not who wrote them. Read them in the Supabase dashboard: Table Editor, schema "private", table "suggestions".
create table private.suggestions(id bigint generated always as identity primary key, kind text not null check(kind in('idea','problem','recipe')),
  words text not null check(char_length(btrim(words)) between 3 and 1000), created_at timestamptz not null default now());
create index on private.suggestions(created_at);
alter table private.suggestions enable row level security;
revoke all on private.suggestions from public,anon,authenticated;
create function public.suggest(kind text, words text) returns void language plpgsql security definer set search_path='' as $$
begin
  -- One limit for everybody together, so a prank can't fill the database
  perform pg_advisory_xact_lock(hashtextextended('suggestions',0));
  if (select count(*) from private.suggestions s where s.created_at>now()-interval '1 day')>=300 then raise exception 'too many suggestions today'; end if;
  insert into private.suggestions(kind,words) values(suggest.kind,btrim(suggest.words));
end $$;
revoke all on function public.suggest(text,text) from public;
grant execute on function public.suggest(text,text) to anon,authenticated;
commit;
