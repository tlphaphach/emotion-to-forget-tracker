# Implementation Plan — Upset then Forget (*Giận Rồi Quên*)

## Goal Description

Build **Upset then Forget** (*Giận Rồi Quên*), a private, bilingual (**Vietnamese primary + English**) **Classic Comic Pop-Art** web application deployable on **Vercel** with **Google OAuth** and **Supabase Postgres + Row-Level Security (RLS)**.

- **Normal User (Wife / Allowlisted Users)**: Logs any upsetting event quickly via a playful, comforting Pop-Art interface featuring **6 bespoke animated SVG comic emotion stickers** (no dropdowns) with loving husband-to-wife cheer-up copy, optional "What happened" details for fast 2-tap logging, and a comic **"POOF!"** forget animation on submit. Strictly **cannot view past events or event counts** — enforced across UI, Server Actions, and Postgres RLS. Receives **one-time secret praises** as comic postcards with a clear screenshot warning and **burn-on-close** confirmation.
- **Admin (Husband)**: Manages the private email allowlist, inspects all logged events via a **Monday-first Month Calendar** (showing per-day event counts and clickable day/event details), reviews whether each event was forgotten (**Unreviewed / Forgotten / Still Remembers** + admin notes), explores **Statistics** (Event Trends chart, Emotion Breakdown, Forget-Rate tracker, Top Culprits, and clickable Event List filterable by **Week / Month / Year / Decade**), sends/replaces **one-time praises** with postcard badges and history tracking, and can toggle a non-persisting **Preview User Form** sandbox.

---

## User Review Required

> [!IMPORTANT]
> **Aligned Design Decisions from `/grill-me`**
> - **Stack**: Next.js 16.5 (App Router, TypeScript, React 19, Vanilla CSS + CSS Modules, `--no-tailwind`) + Supabase (Postgres, Google OAuth, `@supabase/ssr`, RLS), deployed to Vercel (`sin1` Singapore region for low latency in Vietnam).
> - **Access Control**: Private admin-managed Google email allowlist (`allowed_users` table) bootstrapped from `ADMIN_EMAIL`. Unlisted Google accounts are denied with zero data access.
> - **Strict Blind-Drop Privacy for Normal Users**: Normal users have **INSERT-only** RLS on `upset_events` (zero `SELECT` policy), server actions return only `{ ok: true }` (never chaining `.select()`), and no counts or drafts are ever persisted to `localStorage`.
> - **Review Workflow**: Per-event review status (`Unreviewed` / `Forgotten` / `Still Remembers`) plus optional admin note for weekly/monthly/yearly reviews, paired with Forget-Rate tracking.
> - **Multi-User Scoping & Preview**: Events and praises are scoped per normal user; dashboard shows all users with a user filter (streamlined when only 1 normal user exists); admin gets a sandbox **"Preview User Form"** toggle that plays the full comic **"POOF!"** confirmation without inserting fake rows.
> - **One-Time Praise Lifecycle**: One active unconsumed praise per normal user (`UNIQUE` partial index where `consumed_at IS NULL`). Admin can pick a comic postcard badge (`Hearts` / `Superstar` / `Bouquet` / `Crown`), replace an unopened/unclosed praise, and inspect full praise history (`Waiting` / `Opened` / `Closed`). In-app animated gift badge refreshes automatically on load/focus. Praise stays readable across accidental page refreshes and is marked consumed **only** when the user explicitly confirms Close.
> - **Copy Tone & Branding**: Playful & loving husband-to-wife humor (cute, slightly cheeky VI/EN cheer-up copy + comic **"POOF!"** forget animation); keep **"Upset then Forget"** as the logo with Vietnamese subtitle **"Giận Rồi Quên"**; make **"What happened"** optional for quick 2-tap logging.
> - **Visual & Calendar Preferences**: Classic Comic Pop-Art (Roy Lichtenstein style) with Vanilla CSS + CSS Modules, bespoke animated SVG comic stickers, and a Monday-first calendar (`T2–CN` / `Mon–Sun`).
> - **Dev-Only Preview Mode**: Included for local visual & interactive verification before connecting live Supabase keys; hard-guarded by `NODE_ENV !== 'production' && DEV_PREVIEW_MODE === 'true' && !VERCEL` so it can never activate on Vercel or production builds.
> - **AI Skills**: Vetted, zero-supply-chain-risk project skills authored directly in `.agents/skills/` plus root `AGENTS.md` (no untrusted third-party CLI downloads).

> [!NOTE]
> **Manual Credentials Needed Only at Live Deployment Time**
> Because Supabase & Google OAuth projects live in your personal accounts, you will create a free Supabase project, configure a Google Cloud OAuth Client ID/Secret in Supabase Auth, run the provided SQL migration (`supabase/migrations/0001_initial.sql`), and paste 4 environment variables into Vercel. Every step will be documented in `README.md`.

---

## Architecture & Security Overview

```mermaid
flowchart TD
    Browser["Browser (Mobile / Desktop)"] --> Proxy["src/proxy.ts (Next.js 16 Session Refresh)"]
    Proxy --> Routes{"Route & Role Gate (Server DAL)"}
    Routes -->|"Unauthenticated"| Login["/login (Google OAuth)"]
    Routes -->|"Signed in, not on allowlist"| Denied["/unauthorized (Private Club)"]
    Routes -->|"Role: user"| LogPage["/ (Log Upset + One-Time Praise)"]
    Routes -->|"Role: admin"| AdminPage["/admin (Calendar, Stats, Praises, Users, Preview)"]

    LogPage -->|"Server Actions"| DAL["Data Access Layer (src/lib/data/*)"]
    AdminPage -->|"Server Actions / API"| DAL

    DAL -->|"Production"| Supa["Supabase Postgres + RLS"]
    DAL -->|"Local Dev Preview Only"| Mock["Local File Store (dev-only)"]

    Supa -->|"INSERT only for user; SELECT/UPDATE for admin"| T1[("upset_events")]
    Supa -->|"Admin CRUD; RPC open/consume for user"| T2[("praises")]
    Supa -->|"Admin CRUD; self-read for user"| T3[("allowed_users")]
```

### Three-Layer Security Model
1. **Layer 1 — `src/proxy.ts` (Next.js 16 Proxy)**: Refreshes Supabase SSR session cookies on every request and optimistically redirects unauthenticated users away from protected routes. Never treated as the sole authorization boundary (mitigates middleware-bypass classes like CVE-2025-29927).
2. **Layer 2 — Server Data Access Layer (`src/lib/auth.ts` & `src/lib/data/*`)**: Calls `supabase.auth.getUser()` (server-verified, never trusting raw `getSession()`) on every Server Component, Server Action, and Route Handler; validates every input with `zod`; enforces `admin` / `user` allowlist checks before hitting storage.
3. **Layer 3 — Supabase Postgres Row-Level Security (RLS)**: Enforces blind-drop privacy and role boundaries inside Postgres itself, with `SECURITY DEFINER` helpers pinned to `SET search_path = ''`.

---

## Proposed AI Agent Skills & `AGENTS.md`

Following our research into the 2026 Agent Skills ecosystem (`vercel-labs/agent-skills`, `anthropics/skills`, and Vercel's Dec 2026 security advisory regarding lookalike packages on `skills.sh`), we will author **4 clean, self-contained project skills** under `.agents/skills/` plus a root `AGENTS.md` index:

| Path | Purpose | Key Rules Encoded |
| :--- | :--- | :--- |
| `AGENTS.md` | Root agent onboarding index | Repo layout, Next.js 16 commands, core privacy & RBAC invariants, skill activation triggers |
| `.agents/skills/nextjs-vercel-best-practices/SKILL.md` | Performance & Next.js 16 patterns | `proxy.ts` (not `middleware.ts`), Server Components first, parallel `Promise.all` (no waterfalls), direct imports (no barrel files), no caching of authenticated routes, React 19 & Vercel deployment rules |
| `.agents/skills/pop-art-ui-design/SKILL.md` | Classic Comic Pop-Art UI system | Roy Lichtenstein tokens (`#FFF9EB`, `#FFE600`, `#FF2E4C`, `#00C2FF`, `#FF4DA6`, `#22E58B`, `#FF7A00`, `#111111`), Ben-Day halftones, `3px` ink borders, offset shadows, Vietnamese-safe Google Fonts (`Bungee` + `Patrick Hand` + `Be Vietnam Pro`), SVG sticker animations & `prefers-reduced-motion` |
| `.agents/skills/supabase-rls-security/SKILL.md` | Auth, RLS & security hardening | 3-layer RBAC, `getUser()` over `getSession()`, INSERT-only normal-user blind-drop (never chain `.select()` on normal-user insert), `SECURITY DEFINER` with `SET search_path = ''`, Zod validation, CSP headers, production kill-switch for dev preview |
| `.agents/skills/bilingual-vi-en-i18n/SKILL.md` | Vietnamese-first i18n | Typed `vi`/`en` dictionaries, parity test requirement, Monday-first Vietnam calendar conventions, playful loving husband-to-wife copy tone |

---

## Proposed Changes

### 1. Project Scaffolding, Config & AI Skills

> [!WARNING]
> **Scaffolding Pitfall**: The repository already contains `.git` and `README.md`. Running `create-next-app` directly on `.` can reject a non-empty folder. During execution, scaffold Next.js 16 cleanly into a temporary subfolder with `--ts --no-tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --empty --yes`, move generated files into the repository root (preserving `.git`), and install `@supabase/supabase-js`, `@supabase/ssr`, `zod`, and dev test dependencies (`vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `jsdom`).

#### [NEW] `package.json`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`
- Scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`).

#### [NEW] `next.config.ts`
- Configure strict HTTP security headers on all routes:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Content-Security-Policy` (allowing self, Supabase HTTPS/WSS origin, Google Fonts, and safe inline styles for Next.js font injection).
- Keep `cacheComponents` disabled so dynamic auth-gated routes are never cross-cached.

#### [NEW] `.env.example` & [MODIFY] `.gitignore`
- Document `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (with fallback support for `NEXT_PUBLIC_SUPABASE_ANON_KEY`), `SUPABASE_SECRET_KEY` (optional, used only for initial admin email bootstrap if not seeded via SQL), `ADMIN_EMAIL`, `NEXT_PUBLIC_SITE_URL`, and `DEV_PREVIEW_MODE=false`.
- Ignore `.env.local` and `.local-dev-store.json`.

#### [NEW] `vercel.json`
- Framework preset `nextjs`, region `sin1` (Singapore — lowest latency for Vietnam users).

#### [NEW] `AGENTS.md` & `.agents/skills/*/SKILL.md`
- Root `AGENTS.md` and the 4 vetted skill files listed above.

---

### 2. Supabase Schema & Strict Row-Level Security

#### [NEW] `supabase/migrations/0001_initial.sql`
Complete, idempotent Postgres migration containing:

1. **Tables**:
   - `public.allowed_users`:
     - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
     - `email text NOT NULL` + `UNIQUE INDEX idx_allowed_users_email_lower ON public.allowed_users (lower(email))`
     - `role text NOT NULL CHECK (role IN ('admin', 'user'))`
     - `display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80)`
     - `is_active boolean NOT NULL DEFAULT true`
     - `added_by_email text`
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - `updated_at timestamptz NOT NULL DEFAULT now()`
   - `public.upset_events`:
     - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
     - `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
     - `user_email text NOT NULL`
     - `occurred_at timestamptz NOT NULL`
     - `who_upset text NOT NULL CHECK (char_length(trim(who_upset)) BETWEEN 1 AND 120)`
     - `description text CHECK (description IS NULL OR char_length(description) <= 2000)`
     - `emotion text NOT NULL CHECK (emotion IN ('mad', 'angry', 'sad', 'crying', 'little_upset', 'just_saying'))`
     - `review_status text NOT NULL DEFAULT 'unreviewed' CHECK (review_status IN ('unreviewed', 'forgotten', 'still_remembers'))`
     - `admin_note text CHECK (admin_note IS NULL OR char_length(admin_note) <= 1000)`
     - `reviewed_at timestamptz`
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - Indexes on `(occurred_at DESC)`, `(lower(user_email), occurred_at DESC)`, and `(emotion)`.
   - `public.praises`:
     - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
     - `target_email text NOT NULL`
     - `created_by_email text NOT NULL`
     - `message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 1000)`
     - `badge_style text NOT NULL DEFAULT 'hearts' CHECK (badge_style IN ('hearts', 'superstar', 'bouquet', 'crown'))`
     - `first_opened_at timestamptz`
     - `consumed_at timestamptz`
     - `created_at timestamptz NOT NULL DEFAULT now()`
     - Partial unique index enforcing **one active praise per normal user**:
       ```sql
       CREATE UNIQUE INDEX idx_praises_one_active_per_user
         ON public.praises (lower(target_email))
         WHERE consumed_at IS NULL;
       ```
2. **RLS Security Helpers (`SECURITY DEFINER`, `SET search_path = ''`)**:
   - `public.current_user_email()` -> `lower(coalesce(auth.jwt() ->> 'email', ''))`
   - `public.is_active_admin()` -> checks `allowed_users` for `lower(email) = public.current_user_email() AND role = 'admin' AND is_active = true`
   - `public.is_active_allowed_user()` -> checks `allowed_users` for `lower(email) = public.current_user_email() AND is_active = true`
3. **RLS Policies (`ENABLE ROW LEVEL SECURITY` on all 3 tables)**:
   - `allowed_users`: Admin has `ALL`; normal user has `SELECT` only on their own email row.
   - `upset_events`:
     - `INSERT` for active allowed users ONLY when `user_id = auth.uid()`, `lower(user_email) = public.current_user_email()`, `review_status = 'unreviewed'`, `admin_note IS NULL`, `reviewed_at IS NULL`.
     - `SELECT` and `UPDATE` strictly for `public.is_active_admin()` ONLY.
     - **No `SELECT` policy for normal users** (guaranteed blind-drop — even direct PostgREST queries return empty/0).
   - `praises`:
     - Admin has `SELECT`, `INSERT`, `UPDATE`, `DELETE` (for creating/replacing unconsumed praises and reading full history).
     - Normal user has `SELECT` ONLY where `lower(target_email) = public.current_user_email() AND consumed_at IS NULL`.
     - Normal user mutations happen strictly via two locked-down RPCs:
       - `public.mark_praise_opened(p_praise_id uuid)` -> sets `first_opened_at = coalesce(first_opened_at, now())` where `id = p_praise_id AND lower(target_email) = public.current_user_email() AND consumed_at IS NULL`.
       - `public.consume_praise(p_praise_id uuid)` -> sets `consumed_at = now()`, `first_opened_at = coalesce(first_opened_at, now())` where `id = p_praise_id AND lower(target_email) = public.current_user_email() AND consumed_at IS NULL`.

---

### 3. Core Types, Validation, Auth, i18n & Data Access Layer

#### [NEW] `src/lib/types.ts`
- Shared domain types: `Locale ('vi' | 'en')`, `UserRole ('admin' | 'user')`, `EmotionType ('mad' | 'angry' | 'sad' | 'crying' | 'little_upset' | 'just_saying')`, `ReviewStatus ('unreviewed' | 'forgotten' | 'still_remembers')`, `PraiseBadgeStyle ('hearts' | 'superstar' | 'bouquet' | 'crown')`, `StatsPeriod ('week' | 'month' | 'year' | 'decade')`, `AllowedUser`, `UpsetEvent`, `Praise`, `ActivePraise`, `AppSession`.

#### [NEW] `src/lib/validation.ts`
- `zod` schemas:
  - `createUpsetEventSchema`: `occurredAt` (valid ISO datetime, rejects implausible far-future dates > 1 day ahead), `whoUpset` (trimmed 1–120 chars), `description` (optional trimmed string up to 2000 chars, empty normalized to `null`), `emotion` (enum of 6 emotions).
  - `reviewEventSchema`: `eventId` (UUID), `reviewStatus` (enum), `adminNote` (optional up to 1000 chars).
  - `upsertPraiseSchema`: `targetEmail` (normalized lowercase valid email), `message` (trimmed 1–1000 chars), `badgeStyle` (enum of 4 postcard styles).
  - `allowedUserSchema`: `email` (normalized lowercase valid email), `displayName` (trimmed 0–80 chars).

#### [NEW] `src/lib/emotions.ts`
- Canonical metadata for the 6 pre-defined emotions: id, Pop-Art card color, accent ink color, badge rotation angle, animation class key, and typed i18n key references.

#### [NEW] `src/lib/i18n/dictionaries.ts`, `src/lib/i18n/vi.ts`, `src/lib/i18n/en.ts`, `src/lib/i18n/context.tsx`
- Complete Vietnamese (`vi`, default) and English (`en`) dictionaries covering:
  - Branding: **"Upset then Forget"** with Vietnamese subtitle **"Giận Rồi Quên"**
  - Playful, loving husband-to-wife emotion sticker labels & cheer-up captions
  - Form labels, placeholders, validation messages, and comic **"POOF!"** confirmation copy
  - One-time praise badge, explicit screenshot warning banner, 2-step close confirmation, and empty states
  - Admin Calendar (Monday-first weekday headers `T2`–`CN` / `Mon`–`Sun`), Statistics (`Week / Month / Year / Decade`), Review statuses, Praise composer/history, Allowlist Users manager, and Preview Mode banner
- Persists user's chosen language in a `locale` cookie (`vi` default) so SSR and client renders match with zero hydration mismatch.

#### [NEW] `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/env.ts`
- Clean `@supabase/ssr` browser and per-request server clients supporting `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Strict `isDevPreviewEnabled()` helper returning `true` ONLY when `process.env.NODE_ENV !== 'production' && process.env.DEV_PREVIEW_MODE === 'true' && !process.env.VERCEL`.

#### [NEW] `src/proxy.ts`
- Next.js 16 `proxy(request: NextRequest)` function refreshing Supabase SSR cookies on every request and redirecting unauthenticated visitors to `/login` (skipped cleanly for static assets, `/login`, `/auth/callback`, and when dev preview mode is active).

#### [NEW] `src/lib/auth.ts`
- Server-side session & role resolver (`getAppSession()`, `requireAllowedUser()`, `requireAdmin()`):
  - In production: calls `supabase.auth.getUser()`, looks up email in `allowed_users` (bootstrapping `ADMIN_EMAIL` if configured), returns `null` / `{ status: 'unauthorized' }` / `{ status: 'allowed', role, email, displayName, userId }`.
  - In dev preview mode: reads a dev-only cookie (`dev_preview_role`: `'user' | 'admin' | 'unauthorized'`) so both roles and the access-denied screen can be inspected seamlessly.

#### [NEW] `src/lib/data/repository.ts`, `src/lib/data/supabase-repository.ts`, `src/lib/data/dev-store.ts`
- Clean repository interface implemented by:
  1. `supabase-repository.ts`:
     - `createUpsetEvent` (**never** chains `.select()` — returns `{ ok: true }` only)
     - `getActivePraiseForUser`, `markPraiseOpened`, `consumePraise` (calls Postgres RPCs)
     - Admin methods: `listEvents`, `updateEventReview`, `listPraises`, `sendOrReplacePraise`, `listAllowedUsers`, `addAllowedUser`, `toggleAllowedUserActive`
  2. `dev-store.ts` (strictly dev-only): JSON-backed local store (`.local-dev-store.json`) pre-seeded with realistic bilingual Vietnamese/English sample events across current week, month, year, and multi-year history, 1 waiting secret praise, and 2 allowlisted users so all Calendar, Statistics (Week/Month/Year/Decade), Praise, and Allowlist screens work out of the box during local visual verification.

#### [NEW] `src/lib/stats.ts`
- Pure, deterministic analytics & calendar utility module (100% unit-tested):
  - `buildMonthCalendarGrid(year, month, events, timeZone)` — Monday-first 6-row grid with per-day event counts & emotion dots.
  - `getPeriodRange(period: StatsPeriod, anchorDate: Date)` — computes exact `[start, end)` bounds for `week` (Mon–Sun), `month`, `year`, and `decade` (e.g. `2020–2029`).
  - `buildTrendBuckets(events, period, anchorDate)` — buckets events into daily (Week/Month), monthly (Year), or yearly (Decade) stacked bars with emotion breakdown.
  - `buildEmotionBreakdown(events)` — counts & percentages across all 6 emotions.
  - `buildForgetRateSummary(events)` — counts & percentages of `forgotten`, `still_remembers`, `unreviewed`, and `forgetRateOfReviewed`.
  - `buildTopCulprits(events)` — case-insensitive trimmed grouping of `who_upset` sorted by frequency, keeping most common display casing & top emotion.

---

### 4. Classic Comic Pop-Art Design System & Animated SVG Stickers

#### [NEW] `src/styles/pop-art.css` & `src/app/globals.css`
- Design tokens:
  - Warm comic newsprint background (`#FFF9EB`) with subtle Ben-Day radial halftone corner accents
  - Vibrant Lichtenstein primaries: Pop Yellow (`#FFE600`), Cherry Red (`#FF2E4C`), Electric Cyan (`#00C2FF`), Hot Pink (`#FF4DA6`), Forgiven Mint (`#22E58B`), Tangerine (`#FF7A00`), Ink Black (`#111111`), Crisp Panel (`#FFFFFF`)
  - Reusable Pop-Art primitives: `.comic-panel` (`3px solid #111`, `6px 6px 0 #111`), `.comic-button` (press-down offset transition), `.comic-speech-bubble` (CSS speech tail), `.comic-starburst` (SVG polygon badge), `.halftone-bg` (layered radial dots)
  - Respects `@media (prefers-reduced-motion: reduce)` for all animations.

#### [NEW] `src/components/stickers/EmotionSticker.tsx` & `EmotionSticker.module.css`
- **6 bespoke hand-crafted animated SVG comic stickers** (thick `#111` comic ink strokes, Ben-Day highlight dots, expressive SVG motion — zero generic emoji boxes):
  1. `mad` (*Điên tiết!* / *Mad!*): Trembling crimson comic bomb + rising animated white steam puffs + comic "GRRR!" spark.
  2. `angry` (*Tức giận!* / *Angry!*): Jagged yellow-red starburst face + flickering twin comic lightning bolts.
  3. `sad` (*Buồn quá...* / *Sad...*): Pop-cyan comic cloud + gently falling halftone raindrops + tiny peeking golden sun.
  4. `crying` (*Khóc nhè rồi* / *Crying*): Classic Lichtenstein pop-art glistening comic teardrops + waving sparkly tissue.
  5. `little_upset` (*Hơi dỗi xíu* / *A Little Upset*): Pouting tangerine cheek bubble + wobbling tiny comic puff cloud.
  6. `just_saying` (*Nói vậy thôi* / *Just Saying*): Cool pop-yellow comic sunglasses + twinkling 4-point comic stars.
- Each sticker card displays the animated SVG, bold emotion label, and cheerful husband-to-wife caption inside a mini comic speech tag, with clear selected state (thickened double-ink highlight, bouncy pop scale, comic checkmark burst).

#### [NEW] `src/components/stickers/PraisePostcardArt.tsx`
- 4 bespoke Pop-Art SVG postcard badges (`hearts`, `superstar`, `bouquet`, `crown`) for the one-time praise card.

---

### 5. App Routes, Server Actions & UI Components

#### [NEW] `src/app/layout.tsx`
- Loads `Bungee`, `Patrick_Hand`, and `Be_Vietnam_Pro` from `next/font/google` with `subsets: ['latin', 'vietnamese']`.
- Injects initial `locale` cookie into `LocaleProvider`, sets localized SEO metadata, and conditionally mounts the `DevRoleBar` ONLY when `isDevPreviewEnabled()` is `true`.

#### [NEW] `src/app/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/unauthorized/page.tsx`
- **`/login`**: Vibrant Classic Comic Pop-Art landing card with **"Upset then Forget / Giận Rồi Quên"** starburst logo, language switcher, and bold **"Continue with Google"** button triggering Supabase Google OAuth with safe relative redirect sanitization.
- **`/auth/callback`**: Exchanges Supabase PKCE auth code for session cookies and routes admin -> `/admin`, normal user -> `/`, unlisted account -> `/unauthorized`.
- **`/unauthorized`**: Friendly Pop-Art "Private Club / Khu Vực Riêng Tư" comic frame explaining this tracker is invite-only, with a Sign Out button.

#### [NEW] `src/app/page.tsx` & `src/app/actions/user-actions.ts`
- Main Normal User route (redirects Admin to `/admin` unless in preview mode).
- Server Actions:
  - `submitUpsetEventAction(input)` -> validates via Zod, verifies active allowed user, inserts into `upset_events`, returns **only** `{ ok: true }` (never leaks IDs, timestamps, or counts).
  - `fetchActivePraiseAction()` -> returns the single unconsumed praise (or `null`) for the signed-in user.
  - `openPraiseAction(praiseId)` -> marks `first_opened_at` via RPC without consuming.
  - `consumePraiseAction(praiseId)` -> marks `consumed_at = now()` via RPC once she confirms closing.

#### [NEW] `src/components/user/UpsetLoggerForm.tsx` & `UpsetLoggerForm.module.css`
- Mobile-first Classic Comic Pop-Art venting card:
  - Top **Secret Praise Gift Banner** (`OneTimePraiseModal.tsx`) appears with a bouncy comic starburst notification whenever an active praise exists (checks on mount, window focus, and 30s interval).
  - **Date & Time Selector**: Clean native/styled date + time inputs defaulting to current local time, with a quick "Ngay lúc này / Right now" reset chip.
  - **6 Animated Emotion Sticker Cards**: Responsive 2-col (mobile) / 3-col (desktop) selectable comic sticker grid with cheer-up captions (no dropdown).
  - **Who upset her**: Bold comic input with playful placeholder (*"Chồng yêu, đồng nghiệp, sếp..." / "Husband, coworker, boss..."*).
  - **What happened (Optional)**: Comic speech-box textarea labeled clearly as optional so she can vent at length OR log in 2 taps.
  - **Submit Button ("Tống đi & Quên luôn! / Log & Forget It!")**: Guarded against double-submit. On success, clears all form state and transitions into the celebratory **"POOF! Quên Rồi!"** comic burst screen with a single "Log another" CTA, zero counters, and zero history.
  - Supports `sandboxMode?: boolean` prop for Admin's **"Preview User Form"** toggle (triggers the exact same UX & "POOF!" burst without writing to the database).

#### [NEW] `src/components/user/OneTimePraiseModal.tsx` & `OneTimePraiseModal.module.css`
- When tapped:
  1. Calls `openPraiseAction` to log `first_opened_at` without consuming yet (safe if phone refreshes while reading).
  2. Displays full-focus Classic Comic Postcard with chosen Pop-Art artwork (`PraisePostcardArt`), bright **Yellow/Red One-Time Warning Strip** (*"CHỈ XEM ĐƯỢC 1 LẦN DUY NHẤT! Chụp màn hình lại trước khi đóng nhé!"* / *"ONE-TIME PRAISE ONLY! Take a screenshot before closing!"*), husband's praise message, and date sent.
  3. Blocks backdrop click and `Escape` dismissal to prevent accidental loss before screenshotting.
  4. Explicit **"Tôi đã chụp màn hình & Đóng" / "I took a screenshot & Close"** button reveals an inline confirmation bar (**"Chắc chắn đóng? Không thể xem lại nữa!" / "Confirm close? You can't open this again!"**) -> calls `consumePraiseAction` -> removes praise permanently.

#### [NEW] `src/app/admin/page.tsx` & `src/app/actions/admin-actions.ts`
- Admin-only route (enforced via `requireAdmin()`).
- Server Actions (each calling `requireAdmin()` + Zod validation):
  - `updateEventReviewAction(input)` -> updates `review_status`, `admin_note`, `reviewed_at`.
  - `sendOrReplacePraiseAction(input)` -> inserts new active praise OR updates/replaces the target user's existing unconsumed praise.
  - `addAllowedUserAction(input)` -> adds a new allowlisted normal user email + display name.
  - `toggleAllowedUserAction(input)` -> activates/deactivates a normal user (rejects self-deactivation of admin).

#### [NEW] `src/components/admin/`
- `AdminDashboardShell.tsx`: Top Pop-Art header (logo, language switcher, user filter dropdown streamlined when 1 user exists, **"Preview User Form"** sandbox toggle, Sign Out) + 4 comic folder tabs (`Calendar`, `Statistics`, `Praises`, `Users`).
- `MonthCalendarView.tsx`: Monday-first (`T2–CN` / `Mon–Sun`) calendar grid showing day numbers, starburst count badges, and mini emotion dots; clicking any day opens the **Day Events Panel**; clicking any event opens `EventDetailModal`.
- `EventDetailModal.tsx`: Shows full event metadata (date/time, user, animated emotion sticker, who upset her, description) + interactive **Review Status** pills (`Unreviewed` / `Forgotten` / `Still Remembers`) + **Admin Review Note** textarea + Save button.
- `StatisticsView.tsx`:
  - Period selector (`Week` / `Month` / `Year` / `Decade`) + prev/next range navigation + user filter + emotion filter.
  - 4 Pop-Art KPI summary cards (Total Events, Forget Rate %, Most Frequent Emotion, Top Culprit).
  - **Pop-Art SVG Event Trends Chart** (stacked bars by emotion across days/months/years with interactive hover/click tooltips).
  - **Emotion Breakdown Chart** (horizontal halftone bars showing count & % per emotion).
  - **Forget-Rate Tracker** (Forgotten vs. Still Remembers vs. Unreviewed progress bar).
  - **Top Culprits Card** (case-insensitive normalized grouping with frequency & dominant emotion badge).
  - **Clickable Filtered Event List** (opens `EventDetailModal` on click).
- `PraiseManagerView.tsx`: Target user selector, current active praise status card (`Waiting` / `Opened`, with one-click Edit/Replace), live comic postcard preview composer (4 badge styles + message), and chronological **Praise History** table (`Waiting` / `Opened` / `Closed` + timestamps).
- `AllowlistManagerView.tsx`: View all allowlisted users, add new normal-user email + nickname, activate/deactivate users (self-protection prevents deactivating Admin).

#### [MODIFY] `README.md`
- Complete architecture summary, local dev preview instructions, step-by-step Supabase + Google OAuth + SQL migration setup, Vercel deployment steps, and summary of bundled AI skills.

---

## Verification Plan

### Automated Tests
Run after implementation completes:
1. `npm run typecheck` — zero TypeScript errors.
2. `npm run lint` — zero ESLint errors/warnings.
3. `npm test` (Vitest) — unit & integration tests covering:
   - `src/lib/__tests__/validation.test.ts`: Zod validation (optional description, max lengths, invalid emotions, email normalization).
   - `src/lib/__tests__/stats.test.ts`: Monday-first calendar grid generation, `week`/`month`/`year`/`decade` bucketing, emotion breakdown, forget-rate calculation, case-insensitive Top Culprits grouping.
   - `src/lib/__tests__/i18n.test.ts`: Strict key parity between `vi` and `en` dictionaries and non-empty strings.
   - `src/lib/__tests__/security-invariants.test.ts`: Blind-drop contract (normal user submit returns strictly `{ ok: true }` with no counts/IDs), role gating (normal user rejected from admin actions), praise single-active replacement & burn-on-close permanence, and `isDevPreviewEnabled()` guaranteed `false` when `NODE_ENV === 'production'` or `VERCEL` is set.
4. `npm run build` — full production Next.js 16 build succeeds cleanly.

### Visual & Interactive Browser Verification (Local Dev Preview Mode)
Start the local Next.js server with `DEV_PREVIEW_MODE=true` and verify every flow via the browser subagent on both **Desktop (`1440×900`)** and **Mobile (`390×844`)**:
1. **Login & Unauthorized Views**: Verify Pop-Art styling, language switch (`VI ↔ EN`), and Private Club screen for unlisted users.
2. **Normal User Flow (Vietnamese & English)**:
   - Verify all **6 animated SVG emotion stickers** render crisply with Vietnamese diacritics and cheer-up descriptions (no dropdown).
   - Submit a 2-tap quick log (without "What happened") -> verify **"POOF!"** comic burst confirmation and confirm **zero event counts or history** appear anywhere in DOM or `localStorage`.
   - Open the waiting **One-Time Praise** -> verify screenshot warning banner, refresh page to confirm burn-on-close persistence, click explicit Close + confirmation -> verify praise disappears permanently.
3. **Admin Dashboard Flow**:
   - **Month Calendar**: Verify Monday-first headers, per-day count badges, click a day -> open an event -> change review status to `Forgotten` + save admin note -> verify persistence.
   - **Statistics**: Switch across **Week / Month / Year / Decade**, verify Event Trends chart, Emotion Breakdown, Forget-Rate tracker, Top Culprits, and clicking an event opens the detail modal.
   - **Praises**: Send/replace an active praise for the normal user -> verify status updates and history table records previous consumed praise.
   - **Allowlist Users**: Add a second normal-user email -> verify user filter appears -> toggle active status.
   - **Preview User Form**: Toggle Preview mode -> submit a test event -> verify "POOF!" animation runs and total admin event count does **not** increase.

### Manual Verification (Post-Deployment by User)
1. Create a Supabase project, run `supabase/migrations/0001_initial.sql`, and enable Google OAuth provider in Supabase Auth.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_EMAIL`, and `NEXT_PUBLIC_SITE_URL` in Vercel Project Settings, then deploy from GitHub.
3. Sign in with your Admin Google account -> add your wife's Google email in the **Users** tab -> sign in on her phone with her Google account and verify she can log upsets and open a one-time praise while seeing zero event counts or history.
