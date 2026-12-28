---
name: supabase-rls-security
description: Supabase Auth, Postgres Row-Level Security (RLS), blind-drop privacy invariants, Server Action hardening, and dev-preview kill-switch rules for Upset then Forget. Use when editing auth, proxy.ts, migrations, RPCs, data repositories, Server Actions, or security headers.
---

# Supabase RLS & Security Hardening

## Three-Layer Defense Model

1. **Layer 1 (`src/proxy.ts`)**: Refreshes Supabase SSR cookies and optimistically redirects unauthenticated requests. Never rely on `proxy.ts` as the sole authorization gate (mitigates CVE-2025-29927 class bypasses).
2. **Layer 2 (Server DAL & Actions)**: Every Server Component, Server Action, and Route Handler verifies identity using `supabase.auth.getUser()` (server-verified; NEVER trust raw `getSession()`), checks `allowed_users` role & `is_active === true`, and validates all inputs with `zod`.
3. **Layer 3 (Postgres RLS)**: Enabled on every table (`allowed_users`, `upset_events`, `praises`) so direct PostgREST access obeys identical rules.

## Blind-Drop Privacy Invariant (CRITICAL)

- Normal users have **INSERT-only** RLS on `upset_events` — ZERO `SELECT`, `UPDATE`, or `DELETE` policies.
- `upset_events` INSERT policy requires `user_id = auth.uid()`, `lower(user_email) = public.current_user_email()`, `review_status = 'unreviewed'`, `admin_note IS NULL`, `reviewed_at IS NULL`.
- In `supabase-repository.ts`, **never chain `.select()` after `.insert(...)`** on `upset_events`. Return strictly `{ ok: true }` so PostgREST does not reject the insert or leak row IDs/counts.
- Never save upset logs, drafts, or counters in `localStorage` or client analytics.

## One-Time Praise Security

- Multiple unconsumed praises may be queued per recipient, indexed by `(lower(target_email), first_opened_at asc nulls last, created_at asc) WHERE consumed_at IS NULL`.
- Admin praises are immutable once sent: `praises` RLS grants admins `SELECT` + `INSERT` only (enforcing `lower(created_by_email) = public.current_user_email()`, `first_opened_at IS NULL`, `consumed_at IS NULL`), with zero `UPDATE` or `DELETE` policies.
- Normal users may `SELECT` only their own rows where `consumed_at IS NULL`. Server queries fetch only the queue head (`.limit(1)`, already-opened first then FIFO) plus exact waiting count so unopened queued messages never leak early.
- Normal-user mutations run solely through locked-down `SECURITY DEFINER` RPCs (`mark_praise_opened`, `consume_praise`) pinned with `SET search_path = ''` and scoped to `public.current_user_email()`.

## SQL, Secrets, Headers & Preview Guard

- Every `SECURITY DEFINER` function MUST specify `SET search_path = ''` and fully qualify table names (`public.*`).
- Never expose `SUPABASE_SECRET_KEY` in `NEXT_PUBLIC_*` variables or client bundles.
- Sanitize OAuth `next` redirect parameters to same-origin relative paths starting with a single `/`.
- Guard dev preview mode strictly with `env.NODE_ENV !== 'production' && env.DEV_PREVIEW_MODE === 'true' && !env.VERCEL`. Return `404` from `/api/dev-role` when disabled.
- Keep strict HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) in `next.config.ts`.
