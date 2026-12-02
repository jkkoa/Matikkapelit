# Matikkapelit — Architecture & Style Guide

Sister app to **Kirjainpelit**. Reference document for adding future mini-games (**Lukusuora**, **Laskumato**, **Kymppiparit**, and the planned 10-minute **Avaruusmatka** planet-hopping review wrapper) while keeping both apps **cohesive siblings with distinct worlds**.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF7F0` / `#EFE9DC`), warm espresso-charcoal ink & shadows (`#2B2622`), **terracotta** signature (`#B95A35`), solid-fill terracotta icon, portrait cards with softer corners (`26px` / `20px`), calm rolling hills along the bottom horizon, and marimba rhythm.
- **Matikkapelit** (`data-theme="cool"`): Cool lunar-mist (`#F4F7FA` / `#E4ECF4`), slate ink & shadows (`#1E293B`), **dusty violet** signature (`#6B5CA5`), solid-fill violet icon, matching left-aligned portrait cards with crisper rounded-square observatory windows (`20px` / `14px` — strong figure-ground contrast for circular planets), calm **curved lunar horizon** along the bottom, and silent spatial design.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `MatikkaReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors (identical in both apps)**:
  - Correct / next button: `--sage: #2F744B`, `--sage-deep: #225938`, `--sage-soft: #E8F4ED`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-deep: #B8791E`, `--ochre-soft: #FBF3E4`, `--ochre-ink: #7A4E0F`
  - Teacher `Taulu` controls & reveals: `--accent: #2E6FB8`, `--accent-deep: #235894`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-deep: #A63631`, `--danger-soft: #FAEBEA`, `--danger-border`
- **Matikkapelit Cool Tokens (`data-theme="cool"`)**:
  - Page / game tabletop backgrounds: `--bg-page: #F4F7FA`, `--bg-game: #E4ECF4`
  - Horizon waves: `--horizon-back: #E9E6F6`, `--horizon-front: #DFDBF0`, `--horizon-game: #DBE3F0`
  - Card surface: `--surface: #FFFFFF`
  - Ink, ThinkMath dots & dark keycaps: `--ink: #1E293B`, `--ink-deep: #0F172A`, `--ink-soft: #55657A`, `--ink-faded: #7C8593`
  - Borders: `--border: #CFDCE8`, `--border-strong: #B0C1D3`
  - Radii: `--radius-card: 20px`, `--radius-art: 14px`, `--radius-btn: 14px`
  - Signature dusty violet (solid icon, active setup pills, current progress dot, `.btn-brand`, Subitisaatio curtain & eye CTA, comparison pill & `?` slot — never a feedback state): `--brand: #6B5CA5`, `--brand-soft: #EFEDF6`, `--brand-deep: #534585`, `--brand-ink: #3E3466`, `--brand-border`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Kirjainpelit)**:
  - **Hub**: Left-aligned brand header + tall portrait cards with rounded-square tinted planet windows (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles — avoid circular medallions around circular planets) anchored by a subtle 100%-still curved lunar horizon at the bottom.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large planet illustration on a subtle lunar arc — zero helper sentences) + right white panel (1-word group labels, 2-row icon-above-word `Kuvat` tiles, brand-tinted active pills, full-width 3D `.btn-brand` `Aloita`).
  - **Minimum text**: Kid-facing gameplay buttons are icon/numeral-only (`👁`, `→`, `×`, `1–10`, pure mathematical `> = <`), with only the single-word `Enemmän` / `Vähemmän` pill in card-tap comparison mode. Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Pure relational signs in `Vertailu`**: Uses clean mathematical signs (`>`, `=`, `<`) without crocodile illustrations.
  - **Unified tactile 3D keycaps**: Primary kid and action buttons use a physical `5–6px` bottom lip depressing to `2px` on `0ms` `pointerdown` (`MatikkaUI.bindFastTap`).
  - **No-shame feedback**: Never show red on child-facing answers. Eliminated/tried answers fade cleanly to muted neutral (`--ink-faded` on `--bg-game`); retry cards fill with `--ochre-soft` + `3px solid --ochre-deep`.
  - **Silent by design**: No audio engine or mute buttons.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Escape` + game keys), font & `.webp` preloads.
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Planet & Illustration Style (`img/planets/*`)

Each math game owns **one planet icon** used in its Hub card window, Setup aside, end-of-round planet+rocket medallion, and later as a stop on the **Avaruusmatka** map. Planet illustrations share the **exact same calm studio style** as `Kirjainpelit` and `img/hands/hand-1..5.webp`:
- Uniform thick dark-charcoal outline (`#2F3338`)
- Flat muted gouache colors with minimal or zero shading (lean into cool slate, dusty violet, teal, cream, and muted gold to keep sibling palette separation sharp)
- Transparent background `512×512` `.webp`, no text, no cast ground shadow
- Bold, iconic math silhouettes so each planet stays unmistakable at small map sizes too.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep byte-identical in both repos. |
| `shared/style.css` | — | Imports `palette.css`; portrait hub, bottom lunar horizon waves, split-panel setup, 3D tactile buttons, hoisted `.game-topbar`/`.progress-dots`, exit modal, planet+rocket end medallion, `.qty-hands`, `prefers-reduced-motion`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `#1E293B` `tenframe` (`Ruudukko`), `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice` (`Nopat`), approved `.webp` `fingers` (`Sormet`), and `numeral` (`Numerot`, `1–20`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons + monochrome `FORMAT_ICONS`, 0ms `bindFastTap`, `renderProgressDots`, single-step exit modal wiring, SW registration. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in planet/game registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="cool">`, font/planet preloads, split-panel `.setup-layout`, and bottom `.game-horizon` wave), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512×512` planet illustration `img/planets/<id>.webp` in matching flat muted charcoal-outline style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/planets/<id>.webp`) to `sw.js` (`CORE_ASSETS` / `MEDIA_ASSETS`) and bump `CACHE_NAME`.
