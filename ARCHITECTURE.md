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

## Planet & Illustration Style (`img/planets/*` & `img/rocket.webp`)

Each math game owns **one distinct miniature-world planet icon** used in its Hub card window, Setup aside, end-of-round planet+rocket medallion, and later as a stop on the **Avaruusmatka** map. Rather than literal math symbols, the 6 worlds form one cohesive Nordic storybook solar system (*Matikka-aurinkokunta*) in a warm **hand-inked bold brush-pen & matte gouache** picture-book style:
- **Linework:** Bold, chunky dark-slate brush-pen outer contours (`#1E293B`, matching `--ink`) with organic slight hand wobble and expressive sketchy interior ink details.
- **Finish & Palette:** Tactile matte opaque gouache with gentle dry-brush paper grain (strictly zero glossy 3D highlights, zero bright red or terracotta). Six distinct dominant hues across the cool observatory color wheel:
  1. `subitisaatio` — **Lunar Cream** (`#F0E6D2`): cratered moon + crooked ochre observatory dome
  2. `lukumaarien-vertailu` — **Nordic Slate Blue** (`#5E81A3`): misty cloud giant + warm-sand companion moon & tiny hot-air balloon
  3. `lukusuora` — **Dusty Plum-Violet** (`#7D6EB5`): banded planet + clean grooved warm-sand ring & tiny ochre pennant flag
  4. `laskumato` — **Muted Sage Green** (`#6E9679`): rolling forest globe with Nordic pines, winding stream & tiny ochre caterpillar
  5. `kymppiparit` — **Nordic Sea-Teal** (`#4E8E8D`): curling archipelago waves + rocky island & striped lighthouse
  6. `yhteen-ja-vahennyslasku` (`Laskut`) — **Muted Golden Ochre** (`#DF9E3E`): lumpy rocky canyon dwarf planet + dusty-violet explorer tent
  - Shared companion `img/rocket.webp` — hand-inked lunar-cream & dusty-violet storybook rocket tilted ~42° upper-right with a textured sand/ochre puff cloud.
- **Dual Composition Safe-Zones:** Keep the **1:00–2:30 upper-right rim** clear on every planet so `.end-art-rocket` lands cleanly without overlapping hero details, and keep the outer **4:30 corner** uncluttered for future *Avaruusmatka* completion badges.
- **Asset Spec:** Transparent `512×512` RGBA `.webp` (`~34–42 KB`, edge-decontaminated against `#1E293B` for zero white halo on light or dark backgrounds, `80–89%` optical fill, no text, no cast ground shadow).

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep byte-identical in both repos. |
| `shared/style.css` | — | Imports `palette.css`; portrait hub, bottom lunar horizon waves, split-panel setup, 3D tactile buttons, hoisted `.game-topbar`/`.progress-dots`, exit modal, planet+rocket end medallion (with one-shot `rocketArrive` glide), `.qty-hands`, `prefers-reduced-motion`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `#1E293B` `tenframe` (`Ruudukko`), `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice` (`Nopat`), approved `.webp` `fingers` (`Sormet`), and `numeral` (`Numerot`, `1–20`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons + monochrome `FORMAT_ICONS`, shared `END_MEDALLION_BG`, 0ms `bindFastTap`, `renderProgressDots`, single-step exit modal wiring, SW registration. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in planet/game registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="cool">`, font/planet preloads, split-panel `.setup-layout`, bottom `.game-horizon` wave, and `<div id="end-art-bg" class="end-art-bg">` populated from `MatikkaUI.END_MEDALLION_BG`), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512×512` planet illustration `img/planets/<id>.webp` in matching bold `#1E293B` hand-inked matte gouache style (keeping `1:00–2:30` clear for `rocket.webp`).
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/planets/<id>.webp`) to `sw.js` (`CORE_ASSETS` / `MEDIA_ASSETS`) and bump `CACHE_NAME`.
