-- The Friends database for Supabase. Paste this whole file into the SQL editor once and press Run.
-- Everyone starts with no access. Each rule below opens one small door.
-- "Friends" always means: both said yes, and neither has blocked the other.
begin;
create schema if not exists private;
revoke all on schema private from public;

create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check(char_length(btrim(nickname)) between 1 and 20), created_at timestamptz not null default now());
create table private.invites(owner uuid primary key references public.profiles(id) on delete cascade, code text not null unique, made_at timestamptz not null default now());
-- One row per pair. a is always the smaller id, so a pair can't appear twice.
create table public.friendships(a uuid not null references public.profiles(id) on delete cascade, b uuid not null references public.profiles(id) on delete cascade,
  asked_by uuid not null, accepted boolean not null default false, created_at timestamptz not null default now(), primary key(a,b), check(a<b), check(asked_by in(a,b)));
create table private.blocks(blocker uuid not null references public.profiles(id) on delete cascade, blocked uuid not null references public.profiles(id) on delete cascade, primary key(blocker,blocked));
create table public.posts(id uuid primary key default gen_random_uuid(), author uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  text text not null default '' check(char_length(text)<=280), recipe text not null default '' check(recipe ~ '^[a-z0-9-]{0,80}$'), photo text, created_at timestamptz not null default now(),
  check(photo is not null or btrim(text)<>''), check(photo is null or photo ~ ('^'||author::text||'/[0-9a-f-]{36}\.jpg$')));
create table public.tags(post uuid not null references public.posts(id) on delete cascade, person uuid not null references public.profiles(id) on delete cascade, primary key(post,person));
create table public.likes(post uuid not null references public.posts(id) on delete cascade, person uuid not null default auth.uid() references public.profiles(id) on delete cascade, primary key(post,person));
create table public.comments(id uuid primary key default gen_random_uuid(), post uuid not null references public.posts(id) on delete cascade,
  author uuid not null default auth.uid() references public.profiles(id) on delete cascade, text text not null check(char_length(btrim(text)) between 1 and 280), created_at timestamptz not null default now());
-- Reports keep a copy of the words, so deleting a post does not hide what was reported.
-- Read them in the Supabase dashboard: Table Editor, schema "private", table "reports".
create table private.reports(id bigint generated always as identity primary key, reporter uuid references public.profiles(id) on delete set null, about uuid, post uuid, comment uuid, words text, photo text, created_at timestamptz not null default now());
create index on public.posts(author,created_at desc);create index on public.posts(photo);create index on public.comments(post);create index on public.comments(author,created_at);
create index on public.friendships(b);create index on public.tags(person);create index on public.likes(person);create index on private.blocks(blocked);

-- ---------- Helpers. They live in "private", which the web API can't reach. ----------
create function private.is_friend(x uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.friendships f where f.accepted and f.a=least(x,auth.uid()) and f.b=greatest(x,auth.uid()))
    and not exists(select 1 from private.blocks k where (k.blocker=x and k.blocked=auth.uid()) or (k.blocker=auth.uid() and k.blocked=x)) $$;
create function private.is_near(x uuid) returns boolean language sql stable security definer set search_path='' as $$
  select x=auth.uid() or private.is_friend(x) $$;
create function private.has_asked(x uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.friendships f where f.a=least(x,auth.uid()) and f.b=greatest(x,auth.uid())) $$;
create function private.can_see(p uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.posts where id=p and private.is_near(author)) $$;
create function private.wrote(p uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.posts where id=p and author=auth.uid()) $$;
create function private.photo_ok(path text) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.posts where photo=path and private.is_near(author)) $$;
-- Daily limits, so one account can't flood the app or fill the storage.
create function private.slow_down() returns trigger language plpgsql security definer set search_path='' as $$
declare n int;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.author::text,0));
  if tg_table_name='posts' then select count(*) into n from public.posts where author=new.author and created_at>now()-interval '1 day';
    if n>=20 then raise exception 'too many posts today'; end if;
  else select count(*) into n from public.comments where author=new.author and created_at>now()-interval '1 day';
    if n>=200 then raise exception 'too many comments today'; end if; end if;
  return new;
end $$;
create trigger slow_down before insert on public.posts for each row execute function private.slow_down();
create trigger slow_down before insert on public.comments for each row execute function private.slow_down();

-- ---------- Who may do what ----------
alter table public.profiles enable row level security;alter table public.friendships enable row level security;alter table public.posts enable row level security;
alter table public.tags enable row level security;alter table public.likes enable row level security;alter table public.comments enable row level security;
alter table private.invites enable row level security;alter table private.blocks enable row level security;alter table private.reports enable row level security;
revoke all on public.profiles,public.friendships,public.posts,public.tags,public.likes,public.comments from public,anon,authenticated;
revoke all on all tables in schema private from public,anon,authenticated;
revoke all on all functions in schema private from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_friend(uuid),private.is_near(uuid),private.has_asked(uuid),private.can_see(uuid),private.wrote(uuid),private.photo_ok(text) to authenticated;
-- People can only fill in the columns named here. Ids, authors and dates come from the database.
grant select on public.profiles,public.friendships,public.posts,public.tags,public.likes,public.comments to authenticated;
grant insert(id,nickname),update(nickname) on public.profiles to authenticated;
grant insert(text,recipe,photo),delete on public.posts to authenticated;
grant insert(post,person),delete on public.tags to authenticated;
grant insert(post),delete on public.likes to authenticated;
grant insert(post,text),delete on public.comments to authenticated;

create policy "see friends and requests" on public.profiles for select to authenticated using(id=(select auth.uid()) or private.has_asked(id));
create policy "make my profile" on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy "change my nickname" on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy "see my friendships" on public.friendships for select to authenticated using((select auth.uid()) in(a,b));
create policy "see friends' posts" on public.posts for select to authenticated using(private.is_near(author));
create policy "post as me" on public.posts for insert to authenticated with check(author=(select auth.uid()));
create policy "delete my posts" on public.posts for delete to authenticated using(author=(select auth.uid()));
-- You only see a tag, like or comment when you can see the post AND know the person.
create policy "see tags" on public.tags for select to authenticated using(private.can_see(post) and private.is_near(person));
create policy "tag my friends in my posts" on public.tags for insert to authenticated with check(private.wrote(post) and private.is_friend(person));
create policy "remove tags of me or on my posts" on public.tags for delete to authenticated using(person=(select auth.uid()) or private.wrote(post));
create policy "see likes" on public.likes for select to authenticated using(private.can_see(post) and private.is_near(person));
create policy "like as me" on public.likes for insert to authenticated with check(person=(select auth.uid()) and private.can_see(post));
create policy "unlike" on public.likes for delete to authenticated using(person=(select auth.uid()));
create policy "see comments" on public.comments for select to authenticated using(private.can_see(post) and private.is_near(author));
create policy "comment as me" on public.comments for insert to authenticated with check(author=(select auth.uid()) and private.can_see(post));
create policy "delete my comments or ones on my posts" on public.comments for delete to authenticated using(author=(select auth.uid()) or private.wrote(post));

-- ---------- Friend actions. These are the only way to change a friendship. ----------
create function public.my_invite(fresh boolean default false) returns text language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); c text;
begin
  if not exists(select 1 from public.profiles where id=me) then raise exception 'make a profile first'; end if;
  if fresh then delete from private.invites where owner=me; end if;
  select code into c from private.invites where owner=me;
  if c is null then
    -- 12 characters from a random id: far too many combinations to guess
    c:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
    insert into private.invites(owner,code) values(me,c) on conflict(owner) do update set code=private.invites.code returning code into c;
  end if;
  return c;
end $$;
create function public.ask_friend(invite text) returns text language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); them uuid; f public.friendships;
begin
  if not exists(select 1 from public.profiles where id=me) then raise exception 'make a profile first'; end if;
  select owner into them from private.invites where code=upper(regexp_replace(invite,'[^0-9A-Za-z]','','g'));
  -- A blocked person gets the same answer as a wrong code
  if them is null or exists(select 1 from private.blocks where (blocker=them and blocked=me) or (blocker=me and blocked=them)) then return 'unknown'; end if;
  if them=me then return 'self'; end if;
  if (select count(*) from public.friendships where asked_by=me and not accepted)>=20 then return 'wait'; end if;
  select * into f from public.friendships where a=least(me,them) and b=greatest(me,them);
  if f.accepted then return 'already'; end if;
  if f.asked_by=them then update public.friendships set accepted=true where a=f.a and b=f.b; return 'friends'; end if;
  insert into public.friendships(a,b,asked_by) values(least(me,them),greatest(me,them),me) on conflict do nothing;
  return 'asked';
end $$;
create function public.answer_friend(person uuid, yes boolean) returns void language sql security definer set search_path='' as $$
  update public.friendships set accepted=true where yes and a=least(person,auth.uid()) and b=greatest(person,auth.uid()) and asked_by=person;
  delete from public.friendships where not yes and a=least(person,auth.uid()) and b=greatest(person,auth.uid()) and asked_by=person and not accepted $$;
-- Ends the friendship and clears tags between the two people.
create function public.remove_friend(person uuid) returns void language sql security definer set search_path='' as $$
  delete from public.friendships where a=least(person,auth.uid()) and b=greatest(person,auth.uid());
  delete from public.tags t using public.posts p where t.post=p.id and ((p.author=auth.uid() and t.person=remove_friend.person) or (p.author=remove_friend.person and t.person=auth.uid())) $$;
create function public.block_person(person uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.has_asked(person) then return; end if; -- only someone you already know
  insert into private.blocks(blocker,blocked) values(auth.uid(),person) on conflict do nothing;
  perform public.remove_friend(person);
end $$;
create function public.report(p uuid, c uuid default null) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.can_see(p) then return; end if;
  if (select count(*) from private.reports where reporter=auth.uid() and created_at>now()-interval '1 day')>=30 then raise exception 'too many reports today'; end if;
  if c is null then insert into private.reports(reporter,about,post,words,photo) select auth.uid(),author,id,text,photo from public.posts where id=p;
  else insert into private.reports(reporter,about,post,comment,words) select auth.uid(),author,post,id,text from public.comments where id=c and post=p and private.is_near(author); end if;
end $$;
-- Deletes the sign-in, and with it the profile, posts, likes, comments and friendships. The app deletes the photos first.
create function public.delete_me() returns void language sql security definer set search_path='' as $$ delete from auth.users where id=auth.uid() $$;
revoke all on function public.my_invite(boolean),public.ask_friend(text),public.answer_friend(uuid,boolean),public.remove_friend(uuid),public.block_person(uuid),public.report(uuid,uuid),public.delete_me() from public,anon;
grant execute on function public.my_invite(boolean),public.ask_friend(text),public.answer_friend(uuid,boolean),public.remove_friend(uuid),public.block_person(uuid),public.report(uuid,uuid),public.delete_me() to authenticated;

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

-- ---------- Photos: a private bucket, JPG only, up to 600 KB each ----------
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('photos','photos',false,614400,array['image/jpeg']);
create policy "upload to my folder" on storage.objects for insert to authenticated
  with check(bucket_id='photos' and name ~ ('^'||(select auth.uid())::text||'/[0-9a-f-]{36}\.jpg$') and exists(select 1 from public.profiles where id=(select auth.uid())));
create policy "see my photos and friends' posted photos" on storage.objects for select to authenticated
  using(bucket_id='photos' and ((storage.foldername(name))[1]=(select auth.uid())::text or private.photo_ok(name)));
create policy "delete my photos" on storage.objects for delete to authenticated using(bucket_id='photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
