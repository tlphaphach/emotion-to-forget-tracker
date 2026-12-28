-- Upset then Forget (Giận Rồi Quên) — Initial Schema & Strict Row-Level Security
-- Run this idempotent migration in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.allowed_users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(trim(email)) between 3 and 254),
  role text not null check (role in ('admin', 'user')),
  display_name text not null default '' check (char_length(display_name) <= 80),
  is_active boolean not null default true,
  added_by_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_allowed_users_email_lower
  on public.allowed_users (lower(email));

create or replace function public.set_allowed_users_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_allowed_users_updated_at on public.allowed_users;
create trigger trg_allowed_users_updated_at
  before update on public.allowed_users
  for each row execute function public.set_allowed_users_updated_at();

create table if not exists public.upset_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  user_email text not null,
  occurred_at timestamptz not null,
  who_upset text not null check (char_length(trim(who_upset)) between 1 and 120),
  description text check (description is null or char_length(description) <= 2000),
  emotion text not null check (
    emotion in ('mad', 'angry', 'sad', 'crying', 'little_upset', 'just_saying')
  ),
  review_status text not null default 'unreviewed' check (
    review_status in ('unreviewed', 'forgotten', 'still_remembers')
  ),
  admin_note text check (admin_note is null or char_length(admin_note) <= 1000),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_upset_events_occurred_at
  on public.upset_events (occurred_at desc);

create index if not exists idx_upset_events_user_occurred
  on public.upset_events (lower(user_email), occurred_at desc);

create index if not exists idx_upset_events_emotion
  on public.upset_events (emotion);

create table if not exists public.praises (
  id uuid primary key default gen_random_uuid(),
  target_email text not null check (char_length(trim(target_email)) between 3 and 254),
  created_by_email text not null,
  message text not null check (char_length(trim(message)) between 1 and 1000),
  badge_style text not null default 'hearts' check (
    badge_style in ('hearts', 'superstar', 'bouquet', 'crown')
  ),
  first_opened_at timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Allow multiple active (unconsumed) praises per user, ordered for delivery:
-- already-opened first (refresh safety), then oldest-first (FIFO).
drop index if exists public.idx_praises_one_active_per_user;
create index if not exists idx_praises_active_queue_per_user
  on public.praises (lower(target_email), first_opened_at asc nulls last, created_at asc)
  where consumed_at is null;

create index if not exists idx_praises_target_created
  on public.praises (lower(target_email), created_at desc);

-- ---------------------------------------------------------------------------
-- 2. Security Helper Functions (SECURITY DEFINER + empty search_path)
-- ---------------------------------------------------------------------------

create or replace function public.current_user_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''));
$$;

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_users au
    where lower(au.email) = public.current_user_email()
      and au.role = 'admin'
      and au.is_active = true
  );
$$;

create or replace function public.is_active_allowed_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_users au
    where lower(au.email) = public.current_user_email()
      and au.is_active = true
  );
$$;

-- ---------------------------------------------------------------------------
-- 3. Row-Level Security (RLS)
-- ---------------------------------------------------------------------------

alter table public.allowed_users enable row level security;
alter table public.upset_events enable row level security;
alter table public.praises enable row level security;

-- allowed_users: Admin has full CRUD; allowed users can read only their own row.
drop policy if exists allowed_users_admin_all on public.allowed_users;
create policy allowed_users_admin_all
  on public.allowed_users
  for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

drop policy if exists allowed_users_self_read on public.allowed_users;
create policy allowed_users_self_read
  on public.allowed_users
  for select
  to authenticated
  using (lower(email) = public.current_user_email());

-- upset_events:
-- Normal users have INSERT-ONLY blind-drop access (ZERO select/update/delete policies).
drop policy if exists upset_events_insert_allowed on public.upset_events;
create policy upset_events_insert_allowed
  on public.upset_events
  for insert
  to authenticated
  with check (
    public.is_active_allowed_user()
    and user_id = auth.uid()
    and lower(user_email) = public.current_user_email()
    and review_status = 'unreviewed'
    and admin_note is null
    and reviewed_at is null
  );

drop policy if exists upset_events_admin_select on public.upset_events;
create policy upset_events_admin_select
  on public.upset_events
  for select
  to authenticated
  using (public.is_active_admin());

drop policy if exists upset_events_admin_update on public.upset_events;
create policy upset_events_admin_update
  on public.upset_events
  for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- praises:
-- Admin has immutable SELECT + INSERT access (no UPDATE/DELETE once sent).
-- Normal users can only SELECT their own unconsumed praises.
-- Normal-user state transitions go through locked-down RPCs below.
drop policy if exists praises_admin_all on public.praises;
drop policy if exists praises_admin_select on public.praises;
drop policy if exists praises_admin_insert on public.praises;

create policy praises_admin_select
  on public.praises
  for select
  to authenticated
  using (public.is_active_admin());

create policy praises_admin_insert
  on public.praises
  for insert
  to authenticated
  with check (
    public.is_active_admin()
    and lower(created_by_email) = public.current_user_email()
    and first_opened_at is null
    and consumed_at is null
  );

drop policy if exists praises_user_select_active on public.praises;
create policy praises_user_select_active
  on public.praises
  for select
  to authenticated
  using (
    public.is_active_allowed_user()
    and lower(target_email) = public.current_user_email()
    and consumed_at is null
  );

-- ---------------------------------------------------------------------------
-- 4. One-Time Praise RPCs (Burn-on-Close)
-- ---------------------------------------------------------------------------

create or replace function public.mark_praise_opened(p_praise_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if not public.is_active_allowed_user() then
    return false;
  end if;

  update public.praises
  set first_opened_at = coalesce(first_opened_at, now())
  where id = p_praise_id
    and lower(target_email) = public.current_user_email()
    and consumed_at is null;

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

create or replace function public.consume_praise(p_praise_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if not public.is_active_allowed_user() then
    return false;
  end if;

  update public.praises
  set
    first_opened_at = coalesce(first_opened_at, now()),
    consumed_at = now()
  where id = p_praise_id
    and lower(target_email) = public.current_user_email()
    and consumed_at is null;

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

revoke all on function public.current_user_email() from public;
revoke all on function public.is_active_admin() from public;
revoke all on function public.is_active_allowed_user() from public;
revoke all on function public.mark_praise_opened(uuid) from public;
revoke all on function public.consume_praise(uuid) from public;

grant execute on function public.current_user_email() to authenticated;
grant execute on function public.is_active_admin() to authenticated;
grant execute on function public.is_active_allowed_user() to authenticated;
grant execute on function public.mark_praise_opened(uuid) to authenticated;
grant execute on function public.consume_praise(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Initial Admin Seed (Run once with your Google account email!)
-- ---------------------------------------------------------------------------
-- insert into public.allowed_users (email, role, display_name, is_active, added_by_email)
-- values ('your-admin-email@gmail.com', 'admin', 'Husband', true, 'seed')
-- on conflict (lower(email)) do update set role = 'admin', is_active = true;
