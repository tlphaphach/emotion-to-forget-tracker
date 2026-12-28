# Upset then Forget (*Giận Rồi Quên*) — Agent Guide

Private, bilingual (**Vietnamese primary + English**) Classic Comic Pop-Art web application built with **Next.js 16 (App Router, TypeScript, Vanilla CSS + CSS Modules)**, **Supabase (Postgres, Google OAuth, RLS)**, and deployed on **Vercel (`sin1`)**.

## Commands

```bash
npm run dev        # Start Next.js dev server (add DEV_PREVIEW_MODE=true for local role preview)
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # ESLint check
npm test           # Run Vitest unit & security invariant tests
npm run build      # Production Next.js 16 build
```

## Repository Map

- `src/proxy.ts` — Next.js 16 session refresh proxy (replaces deprecated `middleware.ts`).
- `src/app/` — App Router pages (`/login`, `/unauthorized`, `/`, `/admin`), Route Handlers (`/auth/callback`, `/api/dev-role`), and Server Actions (`src/app/actions/*`).
- `src/components/` — Classic Comic Pop-Art stickers (`stickers/`), shared UI (`shared/`), auth (`auth/`), normal user form & praise modal (`user/`), and admin dashboard tabs (`admin/`).
- `src/lib/` — Domain types, emotions, Zod validation, `vi`/`en` i18n, Supabase SSR helpers, auth/RBAC DAL, repositories (`supabase-repository.ts` + dev-only `dev-store.ts`), and pure stats/calendar helpers.
- `src/styles/pop-art.css` — Roy Lichtenstein Pop-Art design tokens and shared primitives.
- `supabase/migrations/0001_initial.sql` — Idempotent base schema, RLS policies, and one-time praise RPCs.
- `supabase/migrations/0002_multiple_active_praises.sql` — Upgrade migration enabling queued multi-praise delivery and immutable admin praises.
- `docs/IMPLEMENTATION_PLAN.md` — Approved architecture and feature plan.

## Non-Negotiable Invariants

1. **Strict Blind-Drop Privacy for Normal Users**: Normal users must NEVER view past events, event counts, IDs, or history. `upset_events` RLS is `INSERT`-only for normal users. Never chain `.select()` on normal-user inserts, and never store event drafts or counts in `localStorage`.
2. **Three-Layer Auth & RBAC**: `src/proxy.ts` refreshes sessions only; every Server Component, Server Action, and Route Handler MUST verify identity via `supabase.auth.getUser()` (never trust raw `getSession()`) and enforce allowlist role checks before accessing data; Postgres RLS enforces the same rules at the DB layer.
3. **One-Time Praise Queue & Burn-on-Close**: Admins may send multiple immutable praises per recipient (`SELECT` + `INSERT` only in RLS — no edit/replace/delete once sent). Normal users receive praises one at a time in delivery order (already-opened first for refresh safety, then oldest-first FIFO), and only the queue head + waiting count leave the server. Opening records `first_opened_at` via RPC so page refreshes never lose it; `consumed_at` is set ONLY after explicit confirmation on close.
4. **Dev-Preview Kill-Switch**: `isDevPreviewEnabled()` returns `true` ONLY when `NODE_ENV !== 'production' && DEV_PREVIEW_MODE === 'true' && !VERCEL`. `/api/dev-role` returns `404` otherwise.
5. **Next.js 16 & No Tailwind**: Use `src/proxy.ts` (not `middleware.ts`), `await cookies()`, and Vanilla CSS + CSS Modules (`src/styles/pop-art.css`). Do not install TailwindCSS.
6. **Bilingual Parity**: Every UI string belongs in both `src/lib/i18n/vi.ts` and `src/lib/i18n/en.ts`, verified by `src/lib/__tests__/i18n.test.ts`.

## Project Skills

Load the relevant skill under `.agents/skills/` before editing code in its domain:

- `.agents/skills/nextjs-vercel-best-practices/SKILL.md` — Next.js 16 App Router, Server Components, parallel fetching, bundle hygiene, and Vercel config.
- `.agents/skills/pop-art-ui-design/SKILL.md` — Classic Comic Pop-Art tokens, Ben-Day halftones, Vietnamese-safe fonts, and animated SVG stickers.
- `.agents/skills/supabase-rls-security/SKILL.md` — Auth, RLS, blind-drop invariants, `SECURITY DEFINER` RPCs, Zod validation, and CSP headers.
- `.agents/skills/bilingual-vi-en-i18n/SKILL.md` — Vietnamese-first copy, playful loving tone, Monday-first calendar, and dictionary parity.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
