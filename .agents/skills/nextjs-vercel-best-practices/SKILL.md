---
name: nextjs-vercel-best-practices
description: Next.js 16 App Router, React 19, and Vercel deployment best practices for Upset then Forget. Use when adding or modifying routes, Server Components, Server Actions, proxy.ts, data fetching, or build configuration.
---

# Next.js 16 & Vercel Best Practices

## Core Next.js 16 Conventions

- **Use `src/proxy.ts` (`export async function proxy(request: NextRequest)`)** for session refresh and optimistic redirects — `middleware.ts` is deprecated in Next.js 16.
- **Await dynamic request APIs**: Always use `await cookies()` and `await headers()` in Server Components, Server Actions, and Route Handlers.
- **Never cache authenticated routes**: Keep `cacheComponents` disabled in `next.config.ts`. Dynamic routes that read user sessions (`/`, `/admin`, `/unauthorized`) must never share cached payloads across users.
- **Pin Vercel region**: Keep `vercel.json` targeting `"regions": ["sin1"]` (Singapore) for minimal latency to Vietnam users and Supabase Asia-Southeast.

## Data Fetching & Eliminating Waterfalls

- **Server Components first**: Resolve auth, locale, and initial data on the server. Pass plain serializable props to `'use client'` interactive leaves.
- **Parallelize independent reads**: Always use `Promise.all([...])` (e.g., loading events, praises, and allowlisted users together in `src/app/admin/page.tsx`).
- **Defer `await` into branches**: Check cheap synchronous conditions (e.g., `isDevPreviewEnabled()`, Zod input parse) before calling remote Supabase clients.
- **Treat Server Actions like public API endpoints**: Every action must independently authenticate, authorize, and validate inputs with Zod before performing work.

## Bundle & Rendering Hygiene

- **Direct imports**: Import components and helpers directly from their module file; avoid giant barrel `index.ts` re-exports.
- **Zero heavy UI/chart dependencies**: Prefer bespoke lightweight SVG charts and CSS Module animations over shipping bloated charting or animation libraries.
- **Animate wrappers/groups cleanly**: Animate transforms and opacity on GPU-composited layers and always honor `@media (prefers-reduced-motion: reduce)`.
- **Keep client state minimal**: Do not subscribe to state values only needed inside event handlers, and never serialize server secrets or private data to client props.
