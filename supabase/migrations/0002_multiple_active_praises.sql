-- Upset then Forget (Giận Rồi Quên) — Multiple Active Praises & Immutable Admin Praises
-- Idempotent upgrade migration for databases already running 0001_initial.sql.

-- 1. Allow multiple unconsumed praises per recipient, ordered for delivery:
--    already-opened first (refresh safety), then oldest-first (FIFO).
drop index if exists public.idx_praises_one_active_per_user;

create index if not exists idx_praises_active_queue_per_user
  on public.praises (lower(target_email), first_opened_at asc nulls last, created_at asc)
  where consumed_at is null;

-- 2. Enforce admin immutability on praises once sent (SELECT + INSERT only; no UPDATE/DELETE).
--    Normal users continue to read their own unconsumed rows and mutate state strictly via RPCs.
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
