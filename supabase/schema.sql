-- =====================================================================
-- FinClub — Simplified Supabase PostgreSQL Schema & RLS Policies
-- Roles: ADMIN (full access) | USER (view & participate only)
-- Tables: profiles, events, event_registrations, quizzes, announcements
-- =====================================================================

create extension if not exists "pgcrypto";

-- ── 1. PROFILES (2 Roles: ADMIN | USER) ──────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  role text not null default 'USER'
    check (role in ('USER', 'ADMIN')),
  created_at timestamptz not null default now()
);

-- Automatically create a profile row on signup
-- Change the email below to grant ADMIN automatically on first signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case
      when lower(new.email) = 'nishtha.barot7@gmail.com' then 'ADMIN'
      else 'USER'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'USER') = 'ADMIN';
$$;

-- ── 2. EVENTS (with dynamic JSONB form_fields) ───────────────────────
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_description text not null default '',
  long_description text not null default '',
  type text not null default 'Workshop',
  status text not null default 'Upcoming'
    check (status in ('Upcoming', 'Live', 'Past')),
  event_date text not null default '',
  event_time text not null default '',
  location text not null default '',
  max_capacity integer not null default 100,
  tags text[] not null default '{}',
  banner_url text not null default '',
  gallery_urls text[] not null default '{}',
  form_fields jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 3. EVENT REGISTRATIONS (Tickets + QR + custom_answers JSONB) ─────
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  ticket_code text unique not null default encode(gen_random_bytes(8), 'hex'),
  attendee_name text not null default '',
  attendee_email text not null default '',
  attendee_phone text not null default '',
  custom_answers jsonb not null default '{}'::jsonb,
  qr_code_url text not null default '',
  status text not null default 'registered'
    check (status in ('registered', 'attended')),
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_registrations_event_id
  on public.event_registrations(event_id);

-- ── 4. QUIZZES ───────────────────────────────────────────────────────
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  topic text not null default '',
  questions jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 5. NEWS / ANNOUNCEMENTS ──────────────────────────────────────────
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'General',
  body text not null default '',
  date_label text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── ROW LEVEL SECURITY (RLS) ─────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.quizzes enable row level security;
alter table public.announcements enable row level security;

-- Profiles: users read own profile; ADMIN reads & updates all roles
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Events: everyone sees published; ADMIN has full access
drop policy if exists "events_read" on public.events;
create policy "events_read" on public.events
  for select using (is_published = true or public.is_admin());

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Event registrations: anyone can register; ADMIN manages check-in & list
drop policy if exists "registrations_insert" on public.event_registrations;
create policy "registrations_insert" on public.event_registrations
  for insert with check (true);

drop policy if exists "registrations_admin_all" on public.event_registrations;
create policy "registrations_admin_all" on public.event_registrations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Quizzes: everyone plays published quizzes; ADMIN creates/edits/deletes
drop policy if exists "quizzes_read" on public.quizzes;
create policy "quizzes_read" on public.quizzes
  for select using (is_published = true or public.is_admin());

drop policy if exists "quizzes_admin_write" on public.quizzes;
create policy "quizzes_admin_write" on public.quizzes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- News / Announcements: everyone reads published; ADMIN creates/edits/deletes
drop policy if exists "announcements_read" on public.announcements;
create policy "announcements_read" on public.announcements
  for select using (is_published = true or public.is_admin());

drop policy if exists "announcements_admin_write" on public.announcements;
create policy "announcements_admin_write" on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
