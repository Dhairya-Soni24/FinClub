-- =====================================================================
-- FinClub CMS — Complete Supabase PostgreSQL Schema & RLS Policies
-- Run in: Supabase Dashboard → SQL Editor → New query
-- =====================================================================

create extension if not exists "pgcrypto";

-- ── 1. PROFILES (Role-Based Auth) ────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  role text not null default 'USER'
    check (role in ('USER', 'CONTENT_ADMIN', 'SUPER_ADMIN')),
  avatar_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a profile row on signup
-- Change the email below to grant SUPER_ADMIN automatically on first signup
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
      when lower(new.email) = 'nishtha.barot7@gmail.com' then 'SUPER_ADMIN'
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

-- Role helper functions
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'USER');
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('CONTENT_ADMIN', 'SUPER_ADMIN');
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() = 'SUPER_ADMIN';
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
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── 3. EVENT REGISTRATIONS (Tickets + QR + custom_answers JSONB) ─────
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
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
create index if not exists idx_event_registrations_ticket_code
  on public.event_registrations(ticket_code);

-- ── 4. PROJECTS ──────────────────────────────────────────────────────
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Research',
  tech_stack text[] not null default '{}',
  github_url text not null default '',
  live_url text not null default '',
  short_description text not null default '',
  full_description text not null default '',
  features text[] not null default '{}',
  cover_url text not null default '',
  gallery_urls text[] not null default '{}',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 5. RESOURCES ─────────────────────────────────────────────────────
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Markets',
  type text not null default 'link' check (type in ('youtube', 'link')),
  url text not null,
  description text not null default '',
  thumbnail_url text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 6. BLOGS ─────────────────────────────────────────────────────────
create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  topic text not null default 'Finance',
  short_description text not null default '',
  content text not null default '',
  featured_image_url text not null default '',
  tags text[] not null default '{}',
  author_name text not null default '',
  author_role text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── 7. ACHIEVEMENTS ──────────────────────────────────────────────────
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  date_label text not null default '',
  description text not null default '',
  badge_url text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 8. TEAM MEMBERS ──────────────────────────────────────────────────
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default 'Member',
  department text not null default 'Core Team',
  batch text not null default '',
  bio text not null default '',
  photo_url text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  website_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── 9. ALUMNI ────────────────────────────────────────────────────────
create table if not exists public.alumni (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  company text not null default '',
  batch text not null default '',
  department text not null default '',
  photo_url text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  website_url text not null default '',
  created_at timestamptz not null default now()
);

-- ── 10. CONTACT MESSAGES ─────────────────────────────────────────────
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'resolved')),
  created_at timestamptz not null default now()
);

-- ── ROW LEVEL SECURITY (RLS) ─────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.projects enable row level security;
alter table public.resources enable row level security;
alter table public.blogs enable row level security;
alter table public.achievements enable row level security;
alter table public.team_members enable row level security;
alter table public.alumni enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles
drop policy if exists "profiles_self_or_admin_read" on public.profiles;
create policy "profiles_self_or_admin_read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_super_admin_update" on public.profiles;
create policy "profiles_super_admin_update" on public.profiles
  for update to authenticated using (public.is_super_admin()) with check (public.is_super_admin());

-- Events
drop policy if exists "events_public_read" on public.events;
create policy "events_public_read" on public.events
  for select using (is_published = true or public.is_admin());

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Event registrations
drop policy if exists "registrations_public_insert" on public.event_registrations;
create policy "registrations_public_insert" on public.event_registrations
  for insert with check (true);

drop policy if exists "registrations_admin_manage" on public.event_registrations;
create policy "registrations_admin_manage" on public.event_registrations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Projects
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read" on public.projects
  for select using (is_published = true or public.is_admin());

drop policy if exists "projects_admin_write" on public.projects;
create policy "projects_admin_write" on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Resources
drop policy if exists "resources_public_read" on public.resources;
create policy "resources_public_read" on public.resources
  for select using (is_published = true or public.is_admin());

drop policy if exists "resources_admin_write" on public.resources;
create policy "resources_admin_write" on public.resources
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Blogs
drop policy if exists "blogs_public_read" on public.blogs;
create policy "blogs_public_read" on public.blogs
  for select using (status = 'published' or public.is_admin());

drop policy if exists "blogs_admin_write" on public.blogs;
create policy "blogs_admin_write" on public.blogs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Achievements
drop policy if exists "achievements_public_read" on public.achievements;
create policy "achievements_public_read" on public.achievements
  for select using (is_published = true or public.is_admin());

drop policy if exists "achievements_admin_write" on public.achievements;
create policy "achievements_admin_write" on public.achievements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Team members
drop policy if exists "team_public_read" on public.team_members;
create policy "team_public_read" on public.team_members
  for select using (true);

drop policy if exists "team_admin_write" on public.team_members;
create policy "team_admin_write" on public.team_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Alumni
drop policy if exists "alumni_public_read" on public.alumni;
create policy "alumni_public_read" on public.alumni
  for select using (true);

drop policy if exists "alumni_admin_write" on public.alumni;
create policy "alumni_admin_write" on public.alumni
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Contact messages
drop policy if exists "contact_public_insert" on public.contact_messages;
create policy "contact_public_insert" on public.contact_messages
  for insert with check (true);

drop policy if exists "contact_admin_manage" on public.contact_messages;
create policy "contact_admin_manage" on public.contact_messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
