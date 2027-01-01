-- Run after 001_schema.sql
alter table public.profiles
  add column phone text check (phone ~ '^\+?[0-9]{7,15}$'),
  add column language text not null default 'en' check (language in ('en','tl','ceb'));

alter table public.locations
  add column speed real,
  add column heading real check (heading >= 0 and heading < 360),
  add column destination_place_id uuid references public.places on delete set null;

create table public.member_status (
  circle_id uuid, user_id uuid default auth.uid(),
  location_enabled boolean not null default true,
  last_seen timestamptz not null default now(),
  primary key (circle_id, user_id),
  foreign key (circle_id, user_id) references public.circle_members on delete cascade
);
alter table public.member_status enable row level security;
create policy s_read on public.member_status for select to authenticated using (public.is_member(circle_id));
create policy s_insert on public.member_status for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(circle_id));
create policy s_update on public.member_status for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member(circle_id));

create table public.member_labels (
  viewer_id uuid default auth.uid() references public.profiles on delete cascade,
  target_id uuid references public.profiles on delete cascade,
  label text not null check (char_length(label) between 1 and 20),
  primary key (viewer_id, target_id)
);
alter table public.member_labels enable row level security;
create policy lb_own on public.member_labels for all to authenticated
  using (viewer_id = auth.uid()) with check (viewer_id = auth.uid());

insert into storage.buckets (id, name, public) values ('avatars','avatars',false);
create policy av_read on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and public.can_see_profile(((storage.foldername(name))[1])::uuid));
create policy av_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy av_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy av_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

alter publication supabase_realtime add table public.profiles, public.member_status;
