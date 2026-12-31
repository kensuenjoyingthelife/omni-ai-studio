-- Andromeda Studio schema. Run in the Supabase SQL Editor. Safe to run again.
-- Then add yourself (Authentication -> Users -> copy your user ID):
--   insert into public.app_owners (user_id) values ('YOUR-USER-ID');
-- The collector uses the secret key from its local .env (it bypasses RLS).
-- Also turn OFF "Allow new users to sign up" in Authentication settings.

create table if not exists public.app_owners (user_id uuid primary key);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(), slug text unique not null, aliases text[] not null default '{}',
  title text not null, type text not null check (type in ('website','app','video')),
  repo text, folder text, stack jsonb, live_url text, run_cmd text, test_cmd text,
  status text not null default 'active', updated_at timestamptz not null default now());
create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(), project uuid references public.projects(id),
  text text not null, kind text check (kind in ('question','plan','execute')), source text,
  conversation_id text, created_at timestamptz not null default now());
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(), project uuid references public.projects(id),
  prompt uuid references public.prompts(id), version int not null, understanding text, flowchart text,
  mockup text, checks jsonb, status text not null default 'pending'
  check (status in ('pending','approved','change_requested','superseded')));
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(), project uuid references public.projects(id),
  plan uuid references public.plans(id), title text not null, agent text,
  status text not null default 'queued' check (status in ('queued','working','review','done','failed','stopped')),
  attempts int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.events (
  id uuid primary key, task uuid references public.tasks(id), agent text, kind text not null,
  message text, file text, diff text, output text, time timestamptz not null default now());
create table if not exists public.agents (name text primary key, status text, current_task uuid, last_seen timestamptz);
create table if not exists public.collector (id text primary key, version text, last_seen timestamptz);
create table if not exists public.checks (
  id uuid primary key default gen_random_uuid(), task uuid references public.tasks(id), name text not null,
  status text not null default 'not_tested' check (status in ('pass','fail','not_tested')), note text, evidence_url text);
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(), project uuid references public.projects(id), x real, y real,
  viewport text, frame int, text text not null, status text not null default 'queued' check (status in ('queued','read','fixed')));
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(), plan uuid references public.plans(id), text text not null,
  benefit text, impact text, effort text, basis text, status text not null default 'proposed');
create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(), project uuid references public.projects(id),
  task uuid references public.tasks(id), commit text, merge_commit text, health text, time timestamptz not null default now());
create table if not exists public.commands (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('prompt','plan_approve','plan_change','release_approve','reject','stop','revert','timeline_edit','export','new_project')),
  project uuid references public.projects(id), task uuid references public.tasks(id), plan_version int,
  payload jsonb, commit text, status text not null default 'pending' check (status in ('pending','running','ok','failed')),
  result text, created_at timestamptz not null default now());
create table if not exists public.audit_log (
  id bigint generated always as identity primary key, who uuid, action text not null, payload jsonb,
  time timestamptz not null default now());

create or replace function public.is_owner() returns boolean
  language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.app_owners where user_id = auth.uid()) $$;

-- Every command is recorded.
create or replace function public.log_command() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (who, action, payload) values (auth.uid(), new.type, to_jsonb(new));
  return new;
end $$;
drop trigger if exists log_command on public.commands;
create trigger log_command after insert on public.commands for each row execute function public.log_command();

-- Row Level Security: nothing for visitors, read for the owner, limited writes.
do $$
declare t text; p record;
begin
  foreach t in array array['app_owners','projects','prompts','plans','tasks','events','agents','collector',
    'checks','notes','suggestions','releases','commands','audit_log','andromeda_projects','andromeda_tasks']
  loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('alter table public.%I enable row level security', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('revoke all on public.%I from anon, authenticated', t);
    if t <> 'app_owners' then
      execute format('grant select on public.%I to authenticated', t);
      execute format('create policy owner_read on public.%I for select to authenticated using (public.is_owner())', t);
    end if;
  end loop;
end $$;

grant insert on public.prompts, public.notes, public.commands to authenticated;
create policy owner_add on public.prompts for insert to authenticated with check (public.is_owner());
create policy owner_add on public.notes for insert to authenticated with check (public.is_owner());
create policy owner_add on public.commands for insert to authenticated
  with check (public.is_owner() and status = 'pending' and result is null);

-- Private video bucket, 50 MB per file. Larger exports stay on the PC.
insert into storage.buckets (id, name, public, file_size_limit) values ('videos', 'videos', false, 52428800)
  on conflict (id) do update set public = false, file_size_limit = 52428800;
drop policy if exists owner_read_videos on storage.objects;
create policy owner_read_videos on storage.objects for select to authenticated
  using (bucket_id = 'videos' and public.is_owner());

-- Live updates
do $$
declare t text;
begin
  foreach t in array array['projects','plans','tasks','events','agents','collector','checks','notes','commands'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Phase 5: Multi-device sync (PC & laptop)
create table if not exists public.devices (
  id text primary key,
  name text not null,
  platform text,
  status text not null default 'online',
  last_seen timestamptz not null default now()
);
alter table public.commands add column if not exists target_device text references public.devices(id);
alter table public.devices enable row level security;
drop policy if exists "owner_read_devices" on public.devices;
create policy "owner_read_devices" on public.devices for select using (auth.uid() in (select user_id from public.app_owners));
