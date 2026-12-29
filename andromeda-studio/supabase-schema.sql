-- Andromeda Studio Cloud Schema (Supabase / PostgreSQL)
-- Run this once in your Supabase SQL Editor: https://supabase.com/dashboard/project/iicxspbeuhjefmmmvhbp/sql

create table if not exists public.andromeda_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'website', -- 'website' | 'app' | 'video'
  summary text,
  entry_url text,
  status text not null default 'active', -- 'active' | 'done' | 'paused'
  updated_at timestamptz not null default now()
);

create table if not exists public.andromeda_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.andromeda_projects(id) on delete cascade,
  agent text not null, -- 'ARCHITECT' | 'DESKTOP' | 'MOBILE' | 'QA'
  title text not null,
  status text not null default 'pending', -- 'pending' | 'active' | 'done'
  updated_at timestamptz not null default now()
);

-- Enable Realtime updates for both tables
alter publication supabase_realtime add table public.andromeda_projects;
alter publication supabase_realtime add table public.andromeda_tasks;
