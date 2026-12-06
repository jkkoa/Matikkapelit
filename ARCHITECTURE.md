# Matikkapelit — Architecture & Style Guide

Sister app to **Kirjainpelit**. Reference document for adding future mini-games (**Lukujonot**, **Sarjoittaminen**, **Kymppiparit**, **Laskut**, **Laskumato**, and a planned 10-minute mixed **Kertaus** review wrapper) while keeping both apps **cohesive, theme-neutral siblings** so games can be built fast and themed later if desired.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF7F0` / `#EFE9DC`), warm espresso-charcoal ink & shadows (`#2B2622`), **terracotta** signature (`#B95A35`), solid-fill terracotta `ABC` icon, portrait cards with softer corners (`26px` / `20px`), calm bottom horizon wave, and marimba rhythm.
- **Matikkapelit** (`data-theme="cool"`): Cool mist (`#F4F7FA` / `#E4ECF4`), slate ink & shadows (`#1E293B`), **dusty violet** signature (`#6B5CA5`), solid-fill violet `123` icon, matching left-aligned portrait cards (`20px` / `14px`), calm curved bottom horizon wave, and silent spatial design.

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
  - **Hub**: Left-aligned brand header + tall portrait cards with clean functional activity SVG icons (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles) anchored by a subtle 100%-still bottom horizon wave.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large activity SVG on a subtle bottom arc — zero helper sentences) + right white panel (1-word group labels, 2-row icon-above-word `Kuvat` tiles, brand-tinted active pills, full-width 3D `.btn-brand` `Aloita`).
  - **Minimum text**: Kid-facing gameplay buttons are icon/numeral-only (`👁`, `→`, `×`, `1–10`, pure mathematical `> = <`), with only the single-word `Enemmän` / `Vähemmän` pill in card-tap comparison mode. Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Pure relational signs in `Vertailu`**: Uses clean mathematical signs (`>`, `=`, `<`) without crocodile illustrations.
  - **Unified tactile 3D keycaps**: Primary kid and action buttons use a physical `5–6px` bottom lip depressing to `2px` on `0ms` `pointerdown` (`MatikkaUI.bindFastTap`).
  - **No-shame feedback**: Never show red on child-facing answers. Eliminated/tried answers fade cleanly to muted neutral (`--ink-faded` on `--bg-game`); retry cards fill with `--ochre-soft` + `3px solid --ochre-deep`.
  - **Silent by design**: No audio engine or mute buttons.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Escape` + game keys), font preloads.
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Hub Activity Icons & Completion Emblem (`shared/hub-icons.js` & `shared/ui.js`)

- **App Icon (`icons/icon-192.svg`, `icons/icon-512.svg`):** Dusty violet rounded square (`#6B5CA5`) with playfully tilted authentic **SIL Andika Bold** `123` paths.
- **Hub & Setup Activity Icon Rules (`shared/hub-icons.js`):** **Bold Solid Blocks** — solid `--brand` (`#6B5CA5` / `#534585`) rounded shapes with crisp white pips, symbols, or authentic SIL Andika Bold numerals (and existing in-game assets like `img/hands/hand-3.webp` for representation variety). Strict rules: zero thin wireframe borders, zero decorative floating dots or dashed lines, vary posture/tilt naturally across icons rather than repeating one identical tilt:
  - `subitisaatio` — Solid violet 5-dot die (`+6°`)
  - `lukumaarien-vertailu` (`Vertailu`) — Standalone violet `1` `<` existing `img/hands/hand-3.webp`
  - `lukusuora` — Level (`0°`) number line `1 — 2 — 3`
  - `lukujonot` (planned) — Three solid ascending number tiles (`1`, `2`, `?`)
  - `sarjoittaminen` (planned) — Clean repeating solid geometric blocks (circle, square, circle)
  - `kymppiparit` (planned) — Solid violet 10-frame (`-4°`)
  - `yhteen-ja-vahennyslasku` (`Laskut`, planned) — Offset diagonal `+` and `−` solid blocks
- **End-of-round emblem (`MatikkaUI.END_BADGE`):** Clean warm golden-ochre (`#DF9E3E`) rounded star inside a soft lavender circle (zero praise text, zero dashed rings or floating dots). Any broader visual theme can be layered on later once the full mini-game suite and 10-minute mixed review mode are built.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep byte-identical in both repos. |
| `shared/style.css` | — | Paired with parallel `<link>` to `palette.css`; portrait hub, bottom horizon waves, split-panel setup, zero-reflow 3D tactile buttons, hoisted `.game-topbar`/`.progress-dots`, exit modal, calm end badge, `.qty-hands`, `prefers-reduced-motion`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `#1E293B` `tenframe` (`Ruudukko`), `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice` (`Nopat`), approved `.webp` `fingers` (`Sormet`), and `numeral` (`Numerot`, `1–20`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons + monochrome `FORMAT_ICONS`, shared `END_BADGE`, 0ms `bindFastTap`, scroll-safe `bindFastLink`, `renderProgressDots`, single-step exit modal wiring, SW registration. |
| `shared/hub-icons.js` | `MatikkaHubIcons` | Clean theme-neutral inline SVG activity icons for the hub and setup aside. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in game registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="cool">`, font preloads, split-panel `.setup-layout`, `#setup-aside-art`, bottom `.game-horizon` wave, and `<div id="end-art-badge" class="end-art-badge">` populated from `MatikkaUI.END_BADGE`), `style.css`, `app.js` linking `../../shared/palette.css`, `../../shared/style.css`, `../../shared/hub-icons.js`, and needed `../../shared/*.js`.
2. Add a clean functional activity SVG icon for `<id>` in `shared/hub-icons.js` and inject it into `#setup-aside-art`.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...`) to `sw.js` (`CORE_ASSETS`) and bump `CACHE_NAME`.
