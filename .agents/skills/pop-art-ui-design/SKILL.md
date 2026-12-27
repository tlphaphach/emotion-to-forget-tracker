---
name: pop-art-ui-design
description: Classic Comic Pop-Art (Roy Lichtenstein) visual design system, typography, halftone textures, and animated SVG sticker standards for Upset then Forget. Use when styling pages, creating components, or building SVG stickers and charts.
---

# Classic Comic Pop-Art UI Design

## Aesthetic Direction

Commit boldly to **Classic Comic Pop-Art (Roy Lichtenstein)** — crisp ink outlines, vibrant screenprint primaries, warm comic newsprint ground, Ben-Day halftone dots, speech bubbles, and starburst stickers. Never fall back to generic corporate dashboards, purple-on-dark gradients, or Tailwind utilities.

## Canonical Color Tokens (`src/styles/pop-art.css`)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--pop-paper` | `#FFF9EB` | Warm newsprint canvas |
| `--pop-white` | `#FFFFFF` | Comic panels & cards |
| `--pop-ink` | `#111111` | Thick ink borders & hard shadows |
| `--pop-yellow` | `#FFE600` | Hero accents, warnings, starbursts |
| `--pop-red` | `#FF2E4C` | Mad / urgent / warning highlight |
| `--pop-cyan` | `#00C2FF` | Sad / cool pop contrast / primary info |
| `--pop-pink` | `#FF4DA6` | Crying / praise hearts / playful flair |
| `--pop-mint` | `#22E58B` | Forgiven / success / POOF! burst |
| `--pop-orange` | `#FF7A00` | Little upset / warm accent |

## Surface & Component Rules

- **Hard Ink Frames**: `border: 3px solid var(--pop-ink)` with hard offset shadows (`box-shadow: 5px 5px 0 var(--pop-ink)` — never blurry drop shadows).
- **Tactile Press Feedback**: Interactive buttons shift toward their shadow on hover/active (`transform: translate(2px, 2px); box-shadow: 3px 3px 0 var(--pop-ink)`).
- **Halftone Textures**: Use layered radial-gradient Ben-Day dots sparingly on backgrounds, sticker badges, and bars for authentic print texture.
- **Typography (Full Vietnamese Subsets Required)**:
  - Display / Headlines: `Bungee` (`subsets: ['latin', 'vietnamese']`)
  - Comic Speech / Captions: `Patrick Hand` (`subsets: ['latin', 'vietnamese']`)
  - Body / Forms / Tables: `Nunito` (`subsets: ['latin', 'vietnamese']`)
- **Zero Dropdowns for Emotions**: All 6 emotions are always rendered as clear, selectable, animated SVG comic sticker cards with cheer-up captions.
- **Responsive Craft**: Design mobile-first (390px phone for fast wife venting) scaling gracefully to desktop (1440px admin calendar & statistics).
- **Accessibility**: Maintain high text contrast on bright fills (use `#111111` ink on yellow/cyan/mint/orange; `#FFFFFF` only on dark ink or bold crimson with heavy weight), provide visible `:focus-visible` rings, semantic HTML, ARIA attributes on dialogs/radio cards, and disable motion under `@media (prefers-reduced-motion: reduce)`.
