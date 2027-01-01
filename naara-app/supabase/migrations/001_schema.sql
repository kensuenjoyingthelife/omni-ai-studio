-- Run once in Supabase Dashboard > SQL Editor.
create extension if not exists pg_cron;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Member',
  avatar_url text
);

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  owner_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now()
);

create table public.circle_members (
  circle_id uuid references public.circles on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  status text not null default 'pending' check (status in ('pending','active')),
  sharing_paused boolean not null default false,
  consented_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create table public.invite_codes (
  code text primary key check (code ~ '^[0-9]{6}$'),
  circle_id uuid not null unique references public.circles on delete cascade,
  expires_at timestamptz not null default now() + interval '24 hours'
);

create table public.join_attempts (
  user_id uuid not null,
  at timestamptz not null default now()
);

create table public.locations (
  circle_id uuid, user_id uuid,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  accuracy real,
  battery smallint check (battery between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (circle_id, user_id),
  foreign key (circle_id, user_id) references public.circle_members on delete cascade
);

create table public.location_history (
  id bigint generated always as identity primary key,
  circle_id uuid not null, user_id uuid not null,
  lat double precision not null, lng double precision not null,
  recorded_at timestamptz not null default now(),
  foreign key (circle_id, user_id) references public.circle_members on delete cascade
);
create index on public.location_history (circle_id, user_id, recorded_at desc);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles on delete cascade,
  created_by uuid default auth.uid() references public.profiles on delete set null,
  name text not null check (char_length(name) between 1 and 40),
  kind text not null default 'pin' check (kind in ('home','work','school','pin')),
  lat double precision not null, lng double precision not null,
  radius_m int not null default 150 check (radius_m between 50 and 1000)
);

create table public.events (
  id bigint generated always as identity primary key,
  circle_id uuid not null references public.circles on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  type text not null check (type in ('sos','safe','arrive','leave')),
  place_id uuid references public.places on delete set null,
  lat double precision, lng double precision,
  created_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  circle_id uuid not null references public.circles on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table public.push_tokens (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null check (kind in ('webpush','fcm')),
  token text not null,
  primary key (user_id, token)
);

create function public.is_member(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.circle_members
    where circle_id = c and user_id = auth.uid() and status = 'active') $$;

create function public.is_owner(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.circles where id = c and owner_id = auth.uid()) $$;

create function public.is_sharing(c uuid, u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.circle_members
    where circle_id = c and user_id = u and status = 'active' and not sharing_paused) $$;

create function public.can_see_profile(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p = auth.uid() or exists(
    select 1 from public.circle_members them
    join public.circle_members me on me.circle_id = them.circle_id
    where them.user_id = p and me.user_id = auth.uid() and me.status = 'active'
      and (them.status = 'active' or public.is_owner(them.circle_id))) $$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, avatar_url) values (new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Member'),
    new.raw_user_meta_data->>'avatar_url');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.create_circle(circle_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into public.circles (name, owner_id) values (circle_name, auth.uid()) returning id into cid;
  insert into public.circle_members (circle_id, user_id, role, status)
    values (cid, auth.uid(), 'owner', 'active');
  return cid;
end $$;

create function public.create_invite(c uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare new_code text;
begin
  if not public.is_owner(c) then raise exception 'Owner only'; end if;
  delete from public.invite_codes where circle_id = c or expires_at < now();
  loop
    new_code := lpad((abs(hashtextextended(gen_random_uuid()::text, 0) % 1000000))::text, 6, '0');
    insert into public.invite_codes (code, circle_id) values (new_code, c)
      on conflict (code) do nothing;
    exit when found;
  end loop;
  return new_code;
end $$;

create function public.join_circle(invite text, consent boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if consent is not true then return 'consent_required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 1));
  if (select count(*) from public.join_attempts
      where user_id = auth.uid() and at > now() - interval '1 hour') >= 5 then
    return 'too_many_attempts';
  end if;
  select circle_id into cid from public.invite_codes where code = invite and expires_at > now();
  if cid is null then
    insert into public.join_attempts (user_id) values (auth.uid());
    return 'invalid_code';
  end if;
  insert into public.circle_members (circle_id, user_id) values (cid, auth.uid())
    on conflict do nothing;
  return 'pending';
end $$;

create function public.approve_member(c uuid, u uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner(c) then raise exception 'Owner only'; end if;
  update public.circle_members set status = 'active'
    where circle_id = c and user_id = u and status = 'pending';
end $$;

create function public.set_sharing(c uuid, paused boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.circle_members set sharing_paused = paused
    where circle_id = c and user_id = auth.uid();
  if paused then
    delete from public.locations where circle_id = c and user_id = auth.uid();
  end if;
end $$;

alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.invite_codes enable row level security;
alter table public.join_attempts enable row level security;
alter table public.locations enable row level security;
alter table public.location_history enable row level security;
alter table public.places enable row level security;
alter table public.events enable row level security;
alter table public.messages enable row level security;
alter table public.push_tokens enable row level security;

create policy p_read on public.profiles for select to authenticated using (public.can_see_profile(id));
create policy p_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy c_read on public.circles for select to authenticated using (public.is_member(id));
create policy c_delete on public.circles for delete to authenticated using (owner_id = auth.uid());
create policy m_read on public.circle_members for select to authenticated
  using (user_id = auth.uid() or public.is_owner(circle_id)
         or (status = 'active' and public.is_member(circle_id)));
create policy m_delete on public.circle_members for delete to authenticated
  using (role <> 'owner' and (user_id = auth.uid() or public.is_owner(circle_id)));
create policy i_read on public.invite_codes for select to authenticated using (public.is_owner(circle_id));
create policy l_read on public.locations for select to authenticated
  using (public.is_member(circle_id) and public.is_sharing(circle_id, user_id));
create policy l_insert on public.locations for insert to authenticated
  with check (user_id = auth.uid() and public.is_sharing(circle_id, user_id));
create policy l_update on public.locations for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_sharing(circle_id, user_id));
create policy h_read on public.location_history for select to authenticated
  using (public.is_member(circle_id) and public.is_sharing(circle_id, user_id)
         and recorded_at > now() - interval '7 days');
create policy h_insert on public.location_history for insert to authenticated
  with check (user_id = auth.uid() and public.is_sharing(circle_id, user_id));
create policy h_delete on public.location_history for delete to authenticated using (user_id = auth.uid());
create policy pl_read on public.places for select to authenticated using (public.is_member(circle_id));
create policy pl_insert on public.places for insert to authenticated
  with check (public.is_member(circle_id) and created_by = auth.uid());
create policy pl_delete on public.places for delete to authenticated
  using (public.is_member(circle_id) and (created_by = auth.uid() or public.is_owner(circle_id)));
create policy e_read on public.events for select to authenticated using (public.is_member(circle_id));
create policy e_insert on public.events for insert to authenticated
  with check (public.is_member(circle_id) and user_id = auth.uid());
create policy msg_read on public.messages for select to authenticated using (public.is_member(circle_id));
create policy msg_insert on public.messages for insert to authenticated
  with check (public.is_member(circle_id) and user_id = auth.uid());
create policy t_own on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;

alter publication supabase_realtime add table
  public.locations, public.circle_members, public.events, public.messages;

select cron.schedule('purge-old-data', '0 * * * *', $$
  delete from public.location_history where recorded_at < now() - interval '7 days';
  delete from public.join_attempts where at < now() - interval '1 day';
$$);
