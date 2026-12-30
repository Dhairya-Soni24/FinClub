-- Finance Club Portal — Supabase Schema & RLS Policies
-- Run this entire script in: Supabase Dashboard → SQL Editor → New query

-- ── ADMIN CHECK HELPER ───────────────────────────────────────
-- Replace with your admin email (must match ADMIN_EMAIL in app.js)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'nishtha.barot7@gmail.com';
$$;

-- ── TABLES ───────────────────────────────────────────────────

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  year text not null default '1st Year',
  role text not null default 'Member',
  email text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date text not null default '',
  time text not null default '',
  venue text not null default '',
  description text not null default '',
  type text not null default 'Workshop',
  summary text not null default '',
  past boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  cat text not null default 'General',
  body text not null default '',
  date text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.forum (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Anonymous',
  tag text not null default 'General',
  body text not null,
  date text not null default '',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  topic text not null default '',
  questions jsonb not null default '[]'::jsonb,
  created text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id text primary key,
  event_id text not null,
  event_title text not null default '',
  date text not null,
  present_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- ── ROW LEVEL SECURITY (RLS) ─────────────────────────────────

alter table public.members enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.forum enable row level security;
alter table public.quizzes enable row level security;
alter table public.attendance enable row level security;

-- Members: logged-in users can view; only admin can add/edit/delete
drop policy if exists "members_read" on public.members;
create policy "members_read" on public.members
  for select to authenticated using (true);

drop policy if exists "members_admin_write" on public.members;
create policy "members_admin_write" on public.members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Events: logged-in users can view; only admin can add/edit/delete
drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select to authenticated using (true);

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Announcements: logged-in users can view; only admin can add/edit/delete
drop policy if exists "announcements_read" on public.announcements;
create policy "announcements_read" on public.announcements
  for select to authenticated using (true);

drop policy if exists "announcements_admin_write" on public.announcements;
create policy "announcements_admin_write" on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Forum: logged-in users can view, post, and like; only admin can delete
drop policy if exists "forum_read" on public.forum;
create policy "forum_read" on public.forum
  for select to authenticated using (true);

drop policy if exists "forum_insert" on public.forum;
create policy "forum_insert" on public.forum
  for insert to authenticated with check (true);

drop policy if exists "forum_update_likes" on public.forum;
create policy "forum_update_likes" on public.forum
  for update to authenticated using (true) with check (true);

drop policy if exists "forum_admin_delete" on public.forum;
create policy "forum_admin_delete" on public.forum
  for delete to authenticated using (public.is_admin());

-- Quizzes: logged-in users can view; only admin can add/edit/delete
drop policy if exists "quizzes_read" on public.quizzes;
create policy "quizzes_read" on public.quizzes
  for select to authenticated using (true);

drop policy if exists "quizzes_admin_write" on public.quizzes;
create policy "quizzes_admin_write" on public.quizzes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Attendance: logged-in users can view; only admin can add/edit/delete
drop policy if exists "attendance_read" on public.attendance;
create policy "attendance_read" on public.attendance
  for select to authenticated using (true);

drop policy if exists "attendance_admin_write" on public.attendance;
create policy "attendance_admin_write" on public.attendance
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
