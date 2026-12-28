# Upset then Forget (*Giận Rồi Quên*)

A private, bilingual (**Vietnamese primary + English**) **Classic Comic Pop-Art** web app built with **Next.js 16 (App Router, TypeScript, Vanilla CSS + CSS Modules)**, **Supabase (Postgres, Google OAuth, Row-Level Security)**, and **Vercel (`sin1`)**.

## Key Features

- **Normal User (Blind-Drop Logging)**:
  - Date & time selector with quick **Right now** reset.
  - **6 bespoke animated SVG comic emotion stickers** (no dropdowns!) with loving, playful VI/EN cheer-up captions (`Mad`, `Angry`, `Sad`, `Crying`, `A Little Upset`, `Just Saying`).
  - Optional **"What happened"** field for fast 2-tap logging, followed by a celebratory **"POOF!"** comic burst.
  - **Strict privacy**: Normal users can **never** see past events, counts, or history (enforced across UI, Server Actions, and Postgres RLS `INSERT`-only policy).
- **One-Time Secret Praise Postcards**:
  - Admin can send multiple immutable surprise compliments with 4 Pop-Art postcard badges (`Hearts`, `Superstar`, `Bouquet`, `Crown`). Once sent, praises cannot be edited or deleted.
  - Auto-checks for waiting praises on load/focus and displays a bouncy secret gift banner with a waiting count badge when multiple praises are queued (delivered already-opened first for refresh safety, then oldest-first FIFO).
  - Opening records `first_opened_at` without consuming yet (safe across accidental reloads), displays a clear screenshot warning strip, and permanently burns each praise only after explicit 2-step Close confirmation.
- **Admin Dashboard (`/admin`)**:
  - **Month Calendar (Main View)**: Monday-first (`T2–CN` / `Mon–Sun`) comic calendar with per-day count badges, emotion dots, clickable day list, and **Event Detail & Review Modal** (`Unreviewed` / `Forgotten` / `Still Remembers` + admin note).
  - **Statistics View**: Filterable by **Week / Month / Year / Decade** + emotion filter, featuring KPI cards, **Pop-Art SVG stacked Event Trends Chart**, **Emotion Breakdown**, **Forget-Rate Tracker**, **Top Culprits**, and clickable filtered event list.
  - **One-Time Praises**: Send multiple immutable praises with live postcard preview, inspect the recipient's read-only waiting queue summary, and browse full lifecycle history (`Waiting` / `Opened` / `Closed`).
  - **Allowlist Users**: Manage Google emails allowed to sign in (with admin self-protection).
  - **Preview User Form**: Non-persisting sandbox toggle to experience the user form & `"POOF!"` animation without polluting real data.

## Quick Local Preview (No Supabase Required)

```bash
npm install
DEV_PREVIEW_MODE=true npm run dev
```

Open `http://localhost:3000` and use the bottom **Preview Mode (Dev Only)** bar to switch instantly between **Wife (User)**, **Husband (Admin)**, and **Unlisted Account**. Local preview data persists in `.local-dev-store.json` (gitignored).

> **Security note**: Dev preview mode is strictly disabled whenever `NODE_ENV === 'production'` or `VERCEL` is set; `/api/dev-role` returns `404`.

## Production Setup (Supabase + Google OAuth + Vercel)

### 1. Create Supabase Project & Run Migration
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full script from [`supabase/migrations/0001_initial.sql`](supabase/migrations/0001_initial.sql).
   - **Upgrading an existing database?** Also run [`supabase/migrations/0002_multiple_active_praises.sql`](supabase/migrations/0002_multiple_active_praises.sql) to enable multiple queued praises per recipient and immutable admin RLS policies.
3. Uncomment and run the seed statement at the bottom with your **Admin Google email**:
   ```sql
   insert into public.allowed_users (email, role, display_name, is_active, added_by_email)
   values ('your-admin-email@gmail.com', 'admin', 'Husband', true, 'seed')
   on conflict (lower(email)) do update set role = 'admin', is_active = true;
   ```

### 2. Enable Google OAuth
1. In Google Cloud Console, create an OAuth 2.0 Web Client ID with redirect URI:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
2. In Supabase **Authentication → Providers → Google**, enable Google and paste the Client ID & Client Secret.
3. In Supabase **Authentication → URL Configuration**, set **Site URL** to your Vercel domain (e.g. `https://upset-then-forget.vercel.app`) and add `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback` for local testing) under **Redirect URLs**.

### 3. Deploy to Vercel
Import this GitHub repository into Vercel and add these environment variables (see [`.env.example`](.env.example)):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `ADMIN_EMAIL`
- `NEXT_PUBLIC_SITE_URL`

`vercel.json` is pre-configured for Next.js in the Singapore region (`sin1`). Leave `DEV_PREVIEW_MODE` unset or `false`.

### 4. Invite Your Wife
Sign in with your Admin Google account, open the **Users / Thành viên** tab, and add your wife's Google email address.

## Quality & Testing Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Bundled Project AI Skills

Vetted, zero-supply-chain-risk agent guides live inside this repo:
- `AGENTS.md` — architecture invariants and repository map
- `.agents/skills/nextjs-vercel-best-practices/SKILL.md`
- `.agents/skills/pop-art-ui-design/SKILL.md`
- `.agents/skills/supabase-rls-security/SKILL.md`
- `.agents/skills/bilingual-vi-en-i18n/SKILL.md`
