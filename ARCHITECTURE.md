# Matikkapelit — Architecture & Style Guide

Reference document for adding future mini-games (**Määrävertailu**, **Lukusuora**, **Laskumato**, etc.) while staying 100% consistent with **Tavupeli** and **Subitisaatio**.

## Design Tokens (`shared/style.css`)

- **Typography**: Self-hosted **Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `MatikkaReader`.
- **Palette**:
  - Board / paper: `--bg-board: #FAF8F3`
  - Outer frame / panel: `--bg-frame: #F3EFE6`, `--bg-panel: #F2EFE7`
  - Card surface: `--surface: #FFFFFF`
  - Ink & ThinkMath dots: `--ink: #262A2F`, `--ink-soft: #5E646C`
  - Borders: `--border: #D8D3C8`, `--border-strong: #BEB8AC`
  - Accent blue: `--accent: #2E6FB8` (`--accent-soft: #E9F1FA`)
  - Verification green: `--sage: #3D855A` (`--sage-soft: #EAF4EE`)
  - Gentle retry / danger: `--ochre: #DF9E3E`, `--danger: #C94842` (`--danger-soft: #FAEBEA`)
  - Tabletop cloth: `--bear-bg: #ECE7DE`, `--bear-border: #4A443E`
- **Interaction & UX rules (iPad-first)**:
  - **Silent by design**: No audio engine or mute buttons.
  - **Minimal copy**: Kid-facing gameplay buttons use clear icons (`👁`, `→`, `×`) and numerals only; keep teacher setup labels short and idiomatic Finnish.
  - **Fast menus**: Build setup buttons once on load and toggle `.active` in place (never tear down/rebuild `innerHTML` on tap).
  - Landscape `100dvh`, zero page scroll, `touch-action: manipulation`, safe-area padding, touch targets `>= 48px` (answer buttons `>= 60px`).
  - Zero PII: never store student names, logins, analytics, or cross-session scores in `localStorage`.

## Storybook Artwork Style (`img/*.webp`)

New tile or character illustrations should match `img/subitisaatio-tile.webp`, `img/karhu-win.webp`, and `img/hands/hand-1..5.webp` (inherited from `Tavupeli`):
- Uniform thick dark-charcoal outline (`#2F3338`)
- Flat muted warm colors with minimal or zero shading
- Transparent background `.webp`, no text, no cast ground shadow.
- When generating multi-pose sets (like hands `1–5`), generate all poses in **one single sprite sheet** and slice cleanly so proportions, color, and line weight stay identical.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/style.css` | — | Shared design tokens, hub grid, setup shell, buttons, exit modal, end screen, `.qty-hands`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath black `tenframe`, `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice`, approved `.webp` `fingers`, and `numeral` (`1–10`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons, single-step exit modal wiring, stale-while-revalidate SW registration. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html`, `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512x512` tile illustration `img/<id>-tile.webp` in matching storybook style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/<id>-tile.webp`) to `CORE_ASSETS` in `sw.js` and bump `CACHE_NAME`.
