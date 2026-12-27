---
name: bilingual-vi-en-i18n
description: Vietnamese-first bilingual (vi/en) copy, dictionary parity, playful loving tone, and Vietnam calendar localization rules for Upset then Forget. Use when adding or updating user-facing text, dates, calendars, or stickers.
---

# Bilingual Vietnamese & English i18n

## Language Priority & Persistence

- **Vietnamese (`vi`) is the primary default language.** English (`en`) is fully supported as a switchable secondary language.
- Persist the selected locale in the `utf_locale` cookie so Server Components and Client Components agree on initial render with zero hydration mismatch.
- Keep the logo brand name **"Upset then Forget"** across both locales, paired with the Vietnamese subtitle **"Giận Rồi Quên"**.

## Copy Tone

- **Normal User Experience**: Playful, warm, affectionate husband-to-wife humor — validating her feelings while gently teasing/cheering her up so she smiles and lets it go. Example: *"Hít sâu nào vợ yêu, giận lâu mau già đó!"*.
- **One-Time Praise Warning**: Unmistakable, friendly, and clear — remind her it is viewable only once and prompt her to screenshot it before confirming close.
- **Admin Dashboard**: Clear, concise, practical copy suitable for weekly/monthly/yearly/decade review.

## Calendar & Formatting Conventions

- **Monday-first week**: Both Vietnamese (`T2, T3, T4, T5, T6, T7, CN`) and English (`Mon, Tue, Wed, Thu, Fri, Sat, Sun`) calendars start on Monday.
- Format numbers/dates via `Intl.DateTimeFormat` (`vi-VN` / `en-US`) when displaying localized labels, and keep timezone calculations deterministic.

## Parity & Type Safety

- Every translation key added to `src/lib/i18n/vi.ts` MUST exist in `src/lib/i18n/en.ts` with the exact same nested object structure and non-empty string value.
- Run `npm test` to verify `src/lib/__tests__/i18n.test.ts` passes after any copy change.
