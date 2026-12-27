# Let It Go (`emotion-to-forget-tracker`)

A warm, soothing, bilingual (**English / Vietnamese**) sanctuary for writing down frustration, sealing it out of sight, and letting it go.

## Features

- **Release Composer**: Pick an intensity level (1–5), choose a trigger tag, write out what happened, and tap **Seal & Let It Go** (`Cất vào hộp kín & Quên đi`).
- **Calming Release Ritual**: Gentle paper-dissolve transition, floating warm petals, breathing ring, and comforting bilingual affirmations.
- **Sealed Vault**: Entries sync privately across devices behind a frosted blur veil — peek only when you choose, add a gentle reflection later, re-seal, or burn forever.
- **Bilingual EN / VI**: Instant header toggle synced via `?lang=en|vi` (auto-detecting browser language when unset).
- **Private Cloud Sign-In**: Google Sign-In on save (no login wall blocking the writing space).

## Local Development

```bash
bun install
bun run dev
```

## Typecheck, Lint & Build

```bash
bun run typecheck
bun run lint:rules
bun run build
npm start
```

The production server (`server.js`) runs on standard Node.js and listens on `PORT` (default `8080`).
