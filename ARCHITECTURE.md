# Matikkapelit — Architecture & Style Guide

Reference document for adding future mini-games (**Lukusuora**, **Laskumato**, **Kymppiparit**, and the planned 10-minute **Avaruusmatka** planet-hopping review wrapper) while staying visually related to **Tavupeli / Kirjainpelit** yet distinctly **Matikkapelit**.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit / Tavupeli** (`data-theme="warm"`): Warm paper (`#FAF8F3` / `#F3EFE6`) + **terracotta** signature (`#B95A35`) + storybook illustrations.
- **Matikkapelit** (`data-theme="cool"`): Cool lunar-mist (`#F4F7FA` / `#EBF0F6`) + **dusty violet** signature (`#6B5CA5`) + planet icons — zero extra decorative clutter on the hub or in-game screens. Even the future **Avaruusmatka** star map stays calm and light/airy rather than heavy dark mode.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `MatikkaReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors (identical in both apps)**:
  - Correct / next button: `--sage: #3D855A`, `--sage-soft: #EAF4EE`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-soft: #FBF3E4`
  - Teacher controls / current card: `--accent: #2E6FB8`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-soft: #FAEBEA` (exit modal background)
- **Matikkapelit Cool Tokens (`data-theme="cool"`)**:
  - Page / game backgrounds: `--bg-page: #F4F7FA`, `--bg-game: #EBF0F6`
  - Card surface: `--surface: #FFFFFF`
  - Ink, ThinkMath dots & dark buttons: `--ink: #1E293B`, `--ink-soft: #55657A`, `--ink-faded: #7C8593` (faded wrong answer)
  - Borders: `--border: #D2DCE6`, `--border-strong: #B4C2D2`
  - Signature dusty violet (icon, menu tiles, `Aloita`/`Uudestaan`, Subitisaatio curtain & eye CTA, comparison pill & `?` slot — never a feedback state): `--brand: #6B5CA5`, `--brand-soft: #EFEDF5`, `--brand-deep: #584B87`, `--brand-ink: #423966`
- **Interaction & UX rules (iPad-first + Clevertouch `Taulu`)**:
  - **No-shame feedback**: Never show red on child-facing answers. Eliminated/tried answers fade cleanly to muted neutral (`--ink-faded` on `--bg-game`), while ochre (`--ochre` / `--ochre-soft`) alone signals "try again".
  - **Silent by design**: No audio engine or mute buttons.
  - **Minimal copy**: Kid-facing gameplay buttons use clear icons (`👁`, `→`, `×`) and numerals only; keep teacher setup labels short and idiomatic Finnish.
  - **Fast menus**: Build setup buttons once on load and toggle `.active` in place (never tear down/rebuild `innerHTML` on tap).
  - Landscape `100dvh`, zero page scroll, `touch-action: manipulation`, safe-area padding, touch targets `>= 48px` (answer buttons `>= 60px`).
  - Zero PII: never store student names, logins, analytics, or cross-session scores in `localStorage`.

## Planet & Illustration Style (`img/planets/*`)

Each math game owns **one planet icon** used on the standalone Hub tiles and later as a stop on the **Avaruusmatka** map. Because the hub and cards stay light, planet illustrations share the **exact same calm studio style** as `Kirjainpelit` and `img/hands/hand-1..5.webp`:
- Uniform thick dark-charcoal outline (`#2F3338`)
- Flat muted gouache colors with minimal or zero shading
- Transparent background `512×512` `.webp`, no text, no cast ground shadow
- Bold, iconic math silhouettes so each planet stays unmistakable at small map sizes too
- Generate multi-planet sets in **one single sprite sheet** and slice cleanly so proportions, color, and line weight stay identical.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep identical in both repos. |
| `shared/style.css` | — | Imports `palette.css`; shared hub grid, setup shell, buttons, exit modal, end screen, `.qty-hands`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `#1E293B` `tenframe`, `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice`, approved `.webp` `fingers`, and `numeral` (`1–10`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons, single-step exit modal wiring, stale-while-revalidate SW registration. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in planet/game registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="cool">`), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512×512` planet illustration `img/planets/<id>.webp` in matching flat muted charcoal-outline style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/planets/<id>.webp`) to `CORE_ASSETS` in `sw.js` and bump `CACHE_NAME`.
