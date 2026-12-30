-- =====================================================================
-- FinClub — Complete Supabase PostgreSQL Schema & RLS Policies
-- Roles: ADMIN (full access) | USER (view & participate only)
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

-- ── 2. MEMBERS ───────────────────────────────────────────────────────
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  year text not null default '1st Year',
  role text not null default 'Member',
  email text not null default '',
  created_at timestamptz not null default now()
);

-- ── 3. EVENTS (Schedule-driven status in Asia/Kolkata) ───────────────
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
  start_time text not null default '',
  end_time text not null default '',
  location text not null default '',
  max_capacity integer not null default 100,
  tags text[] not null default '{}',
  banner_url text not null default '',
  gallery_urls text[] not null default '{}',
  form_fields jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  constraint events_end_after_start check (
    start_time = '' or end_time = '' or end_time > start_time
  )
);

-- Safe idempotent migration for existing databases created before start_time/end_time
alter table public.events
  add column if not exists start_time text not null default '';
alter table public.events
  add column if not exists end_time text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'events_end_after_start'
  ) then
    alter table public.events
      add constraint events_end_after_start check (
        start_time = '' or end_time = '' or end_time > start_time
      );
  end if;
end $$;

-- ── 4. EVENT REGISTRATIONS ───────────────────────────────────────────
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

-- ── 5. ATTENDANCE ────────────────────────────────────────────────────
create table if not exists public.attendance (
  id text primary key,
  event_id text not null,
  event_title text not null default '',
  date text not null,
  present_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- ── 6. QUIZZES ───────────────────────────────────────────────────────
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  topic text not null default '',
  questions jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 7. FORUM ─────────────────────────────────────────────────────────
create table if not exists public.forum (
  id uuid primary key default gen_random_uuid(),
  author text not null default 'Anonymous',
  tag text not null default 'General',
  body text not null,
  date_label text not null default '',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── 8. NEWS / ANNOUNCEMENTS ──────────────────────────────────────────
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'General',
  body text not null default '',
  date_label text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 9. MARKET NEWS (RSS Synced + Admin Curated) ──────────────────────
create table if not exists public.market_news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  url text not null unique,
  source text not null default 'News',
  category text not null default 'Markets'
    check (category in ('India', 'Global', 'Markets', 'Macro', 'Startups', 'Crypto')),
  image_url text not null default '',
  published_at timestamptz not null default now(),
  pinned boolean not null default false,
  takeaway text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists market_news_published_at_idx
  on public.market_news (pinned desc, published_at desc);

create index if not exists market_news_category_idx
  on public.market_news (category);

-- ── ROW LEVEL SECURITY ───────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.attendance enable row level security;
alter table public.quizzes enable row level security;
alter table public.forum enable row level security;
alter table public.announcements enable row level security;
alter table public.market_news enable row level security;

create policy "profiles_read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles_admin_update" on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "members_read" on public.members for select using (true);
create policy "members_admin_write" on public.members for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "events_read" on public.events for select using (is_published = true or public.is_admin());
create policy "events_admin_write" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "registrations_insert" on public.event_registrations for insert with check (true);
create policy "registrations_admin_all" on public.event_registrations for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "attendance_read" on public.attendance for select to authenticated using (public.is_admin());
create policy "attendance_admin_write" on public.attendance for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "quizzes_read" on public.quizzes for select using (is_published = true or public.is_admin());
create policy "quizzes_admin_write" on public.quizzes for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "forum_read" on public.forum for select using (true);
create policy "forum_insert" on public.forum for insert to authenticated with check (true);
create policy "forum_like" on public.forum for update to authenticated using (true) with check (true);
create policy "forum_admin_delete" on public.forum for delete to authenticated using (public.is_admin());

create policy "announcements_read" on public.announcements for select using (is_published = true or public.is_admin());
create policy "announcements_admin_write" on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "market_news_read" on public.market_news;
create policy "market_news_read" on public.market_news for select using (true);
drop policy if exists "market_news_admin_write" on public.market_news;
create policy "market_news_admin_write" on public.market_news for all to authenticated using (public.is_admin()) with check (public.is_admin());
