# Matikkapelit — Architecture & Style Guide

Sister app to **Kirjainpelit**. Reference document for adding future mini-games (**Kymppiparit**, **Laskut**, **Laskumato**, and a planned 10-minute mixed **Kertaus** review wrapper) while keeping both apps **cohesive, theme-neutral siblings** so games can be built fast and themed later if desired.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF7F0` / `#EFE9DC`), warm espresso-charcoal ink & shadows (`#2B2622`), **terracotta** signature (`#B95A35`), solid-fill terracotta `ABC` icon, portrait cards with softer corners (`26px` / `20px`), calm bottom horizon wave, and marimba rhythm.
- **Matikkapelit** (`data-theme="cool"`): Cool mist (`#F4F7FA` / `#E4ECF4`), slate ink & shadows (`#1E293B`), **dusty violet** signature (`#6B5CA5`), solid-fill violet `123` icon, matching left-aligned portrait cards (`20px` / `14px`), calm curved bottom horizon wave, and silent spatial design.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via neutral family `EskariReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors & Layout Tokens (identical in both apps)**:
  - Correct / next button (`→`): `--sage: #2F744B`, `--sage-deep: #225938`, `--sage-soft: #E8F4ED`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-deep: #B8791E`, `--ochre-soft: #FBF3E4`, `--ochre-ink: #7A4E0F`
  - Teacher `Taulu` controls & reveals (`Näytä`): `--accent: #2E6FB8`, `--accent-deep: #235894`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-deep: #A63631`, `--danger-soft: #FAEBEA`, `--danger-border` (modal card itself is calm `--surface`; only `.btn-danger` is red)
  - Tactile 3D lip depths: `--lip-sm: 2px`, `--lip-md: 3px`, `--lip-lg: 4px`
  - Stage width presets: `--stage-sm: 640px`, `--stage-md: 780px`, `--stage-lg: 960px`; Taulu presets: `--stage-taulu-sm: 920px`, `--stage-taulu-md: 1180px`, `--stage-taulu-lg: 1440px`
  - Focus ring: `--focus-width: 3px`, `--focus-offset: 3px` (`:focus-visible` only, never on pointer tap)
  - Shared pill radius: `--radius-pill: 999px`
- **Matikkapelit Cool Tokens (`data-theme="cool"`)**:
  - Page / game tabletop backgrounds: `--bg-page: #F4F7FA`, `--bg-game: #E4ECF4`
  - Horizon waves: `--horizon-back: #E9E6F6`, `--horizon-front: #DFDBF0`, `--horizon-game: #DBE3F0`
  - Card surface: `--surface: #FFFFFF`
  - Ink, ThinkMath dots & dark check (`✓`) keycaps (`.btn-primary`): `--ink: #1E293B`, `--ink-deep: #0F172A`, `--ink-soft: #55657A`, `--ink-faded: #7C8593`
  - Borders: `--border: #CFDCE8`, `--border-strong: #B0C1D3`
  - Radii: `--radius-card: 20px`, `--radius-art: 14px`, `--radius-tile: 16px`, `--radius-btn: 14px`, `--radius-control: 12px`
  - Signature dusty violet (solid icon, solid active setup pills, current progress dot, `.btn-brand`, Subitisaatio curtain & eye CTA, comparison pill & `?` slot — never a feedback state): `--brand: #6B5CA5`, `--brand-soft: #EFEDF6`, `--brand-deep: #534585`, `--brand-ink: #3E3466`, `--brand-border`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Kirjainpelit)**:
  - **Hub**: Left-aligned brand header + tall portrait cards with clean functional activity SVG icons (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles) anchored by a subtle 100%-still bottom horizon wave.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large activity SVG on a subtle bottom arc — zero helper sentences) + right white panel (1-word group labels, 2-row icon-above-word `Kuvat` tiles, solid `--brand` active pills with `#FFFFFF` text, `Tila` (`#setup-mode`) always the **last** `.setup-group`, full-width 3D `.btn-brand` `Aloita`).
  - **Shared Gameplay Shell**: `.game-screen` wraps `.game-topbar` + `.play-cluster.stage-{sm,md,lg}` (grouping `.stage-zone` + constant-height `.answer-dock` cleanly with zero vertical jump and unified `.mode-teacher` Taulu scaling).
  - **Color grammar**: `--brand` = construct/active/identity, `--ink` (`.btn-primary`) = check (`✓`), `--sage` = correct/next (`→`), `--ochre` = retry, `--accent` = teacher Taulu (`Näytä`), `--danger` = teacher-only exit confirmation.
  - **Minimum text**: Kid-facing gameplay buttons are icon/numeral-only (`👁`, `✓`, `→`, `×`, `1–10`, pure mathematical `> = <`), with only the single-word `Enemmän` / `Vähemmän` pill in card-tap comparison mode. Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Pure relational signs in `Vertailu`**: Uses clean mathematical signs (`>`, `=`, `<`) without crocodile illustrations.
  - **Unified tactile 3D keycaps**: Keycaps use `--lip-sm` (`2px`), `--lip-md` (`3px`), or `--lip-lg` (`4px`) bottom lips depressing smoothly via `translate3d` on `0ms` `pointerdown` (`MatikkaUI.bindFastTap`, zero layout reflow).
  - **Pinned-lip press convention**: rest `transition: transform var(--press-t, var(--dur-press-out)) var(--press-e, var(--ease-out)), box-shadow var(--press-t, …) var(--press-e, …), <colours> var(--dur-fast) ease;` and pressed `--press-t: var(--dur-press-in); --press-e: var(--ease-press);`. `transform` + `box-shadow` share one timing, so the lip's bottom edge never moves (zero flicker). Keep the `box-shadow` list shape (inset/outset order) identical between rest and pressed. Never write comma-list `transition-duration` overrides.
  - **Motion tokens (`shared/palette.css`, the only place raw durations live)**: `--dur-press-in` 55ms, `--dur-press-out` 120ms, `--dur-fast` 100ms, `--dur-quick` 150ms, `--dur-settle` 200ms, `--dur-emphasis` 250ms; `--ease-out`, `--ease-in`, `--ease-press`. Distances: `--rise-sm/md/lg` and `--zoom-xs/sm/md/lg`, all scaled by `--motion` (`1`, or `0` under `prefers-reduced-motion`: travel and zoom disappear, fades and colour changes stay). JS reads tokens via `MatikkaUI.motionMs()`.
  - **Turn changes fade through (`MatikkaUI.swapContent` / `beginSwap` / `clearSwap`)**: the old content is snapshotted as an inert ghost that fades out (`--dur-fast`, skipping invisible `opacity <= 0.01` nodes and tagging ancestor `.stage-card` state as `.from-*`), then the new content fades/rises in (`--dur-quick`; exit-only overlays like `.reveal-badge` just fade out). Two quantities are never superimposed, and the DOM mutation stays synchronous. Pass `{ animate: false }` for the first turn of a session, and call `clearSwap` on exit. `MatikkaUI.isSwapping(node)` guards taps/keys on still-hidden content.
  - **Dock fade-through**: `.answer-dock` is a one-cell grid; exit transitions live only on `.hidden` (so entering never double-delays `display` under `allow-discrete`). Answer bars hold `--dur-fast` (showing the chosen sage key or `✓` via `MatikkaUI.markChosen(btn)`) and fade out `--dur-fast`, then `#next-bar` enters after `--dock-next-delay` (default `--dur-settle`, or `--dur-fast` for stage-tap modes) with zero overlap. `#next-bar` exits immediately (`--dur-fast`) in lockstep with the stage ghost. `@keyframes dockEnter` keeps `pointer-events: none` during delay.
  - **Progress dots**: a sage disc grows from the centre of the ring once, when an item is completed (dots are added/removed by delta, so they never replay).
  - **Hub ↔ setup icon morph**: cross-document view transition; `pageswap`/`pagereveal` assigns `--vt-icon: icon-<game id>` **only** to the active leaving/returning hub tile so sibling icons stay inside the root crossfade. New games must add `style="--vt-icon: icon-<id>"` on `#setup-aside-art`.
  - **Teacher-only confirms act on release**: exit-modal `Jatka`/`Lopeta` use `bindFastTap(…, { on: 'up' })` with drag-off unpress feedback, `Tab` focus trapping, and safe `Jatka` focus on keyboard open; kid answers stay on `pointerdown`.
  - **No-shame feedback**: Never show red on child-facing answers. Eliminated/tried answers fade cleanly to muted neutral (`--ink-faded` on `--bg-game`); retry cards fill with `--ochre-soft` + `2.5px solid --ochre-deep`.
  - **Silent by design**: No audio engine or mute buttons.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `:focus-visible` keyboard outlines, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Escape` + game keys), font preloads.
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Hub Activity Icons & Completion Emblem (`shared/hub-icons.js` & `shared/ui.js`)

- **App Icon (`icons/icon-192.svg`, `icons/icon-512.svg`):** Dusty violet rounded square (`#6B5CA5`) with playfully tilted authentic **SIL Andika Bold** `123` paths.
- **Hub & Setup Activity Icon Rules (`shared/hub-icons.js`):** **Bold Solid Blocks** — solid `var(--brand)` / `var(--brand-deep)` rounded shapes with crisp white pips, symbols, or authentic SIL Andika Bold numerals (and existing in-game assets like `img/hands/hand-3.webp` for representation variety). Strict rules: zero thin wireframe borders, zero decorative floating dots or dashed lines, vary posture/tilt naturally across icons rather than repeating one identical tilt:
  - `subitisaatio` — Solid violet 5-dot die (`+6°`)
  - `lukumaarien-vertailu` (`Vertailu`) — Standalone violet `1` `<` existing `img/hands/hand-3.webp`
  - `lukusuora` — Level (`0°`) number line `1 — 2 — 3`
  - `lukujonot` — Three solid ascending number tiles (`1`, `2`, `?`)
  - `sarjoittaminen` — Playful 2×2 solid geometric pattern (heart, diamond, star, triangle)
  - `kymppiparit` (planned) — Solid violet 10-frame (`-4°`)
  - `yhteen-ja-vahennyslasku` (`Laskut`, planned) — Offset diagonal `+` and `−` solid blocks
- **End-of-round emblem (`MatikkaUI.END_BADGE`):** Clean warm golden-ochre (`var(--ochre)`) rounded star inside a soft tinted circle (`var(--brand-soft)`), zero praise text, zero dashed rings or floating dots.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors, radii/lip/stage/focus tokens, plus warm (Kirjainpelit) and cool (Matikkapelit) themes — **keep byte-identical in both repos**. |
| `shared/style.css` | — | **Keep byte-identical in both repos.** Paired with parallel `<link>` to `palette.css`; portrait hub, horizon waves, split-panel setup, tactile 3D buttons, `:focus-visible`, hoisted `.game-screen`/`.play-cluster`/`.stage-card`/`.answer-dock`/Taulu shell, calm exit modal, end card & badge, `prefers-reduced-motion`. |
| `shared/math.css` | — | Math-only `.qty-hands` / `.qty-hand` finger quantity layout linked by `subitisaatio` and `lukumaarien-vertailu`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `var(--ink)` `tenframe` (`Ruudukko`), `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice` (`Nopat`), approved `.webp` `fingers` (`Sormet`), and `numeral` (`Numerot`, `1–20`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons (`ICON_CHECK`, etc.) + monochrome `FORMAT_ICONS`, themed `END_BADGE`, 0ms `bindFastTap` (`on: 'up'` option), scroll-safe `bindFastLink`, `renderProgressDots`, single-step exit modal wiring, fade-through `swapContent`/`beginSwap`/`isSwapping`, `markChosen`, `motionMs`, SW registration. |
| `shared/hub-icons.js` | `MatikkaHubIcons` | Clean theme-neutral inline SVG activity icons (CSS var fills) for the hub and setup aside. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in game registry rendered by root `index.html`. |
| `shared/preview.html` | — | Dev-only visual specimen (excluded from `index.html` and `sw.js`). |
| `scripts/check-ui.mjs` | — | Zero-dependency guardrail script verifying sibling CSS parity, token hygiene (colours, radii, motion durations, no comma-list timing overrides), balanced CSS braces, `Tila`-last order, and `sw.js` precache completeness. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="cool">`, font preloads, split-panel `.setup-layout` with `Tila` (`#setup-mode`) last, `#setup-aside-art`, `.game-screen` + `.play-cluster.stage-{sm,md,lg}`, bottom `.game-horizon` wave, and `<div id="end-art-badge" class="end-art-badge">` populated from `MatikkaUI.END_BADGE`), `style.css`, `app.js` linking `../../shared/palette.css`, `../../shared/style.css`, `../../shared/hub-icons.js`, and needed `../../shared/*.js`.
2. Add a clean functional activity SVG icon for `<id>` in `shared/hub-icons.js` (using `var(--brand)` / `var(--brand-deep)`) and inject it into `#setup-aside-art` (which carries `style="--vt-icon: icon-<id>"` for the hub icon morph).
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...`) to `sw.js` (`CORE_ASSETS`) and bump `CACHE_NAME`.
5. Run `node scripts/check-ui.mjs` and verify zero violations before committing.
