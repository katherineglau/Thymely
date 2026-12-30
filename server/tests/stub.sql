-- stand-ins for what Supabase provides
create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create role authenticator login noinherit password 'x';grant anon,authenticated,service_role to authenticator;
create schema auth;create schema storage;grant usage on schema auth,storage,public to anon,authenticated;
create table auth.users(id uuid primary key default gen_random_uuid(),email text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claims',true)::json->>'sub','')::uuid$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,owner_id text,unique(bucket_id,name));
create function storage.foldername(name text) returns text[] language sql immutable as $$select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1]$$;
alter table storage.objects enable row level security;grant all on storage.objects to anon,authenticated;grant select on storage.buckets to anon,authenticated;
-- the generous old defaults, to prove our revokes work
alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;
