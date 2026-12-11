# Matikkapelit — Architecture & Style Guide

Sister app to **Kirjainpelit**. Reference document for adding future mini-games (**Laskut**, **Laskumato**, and a planned 10-minute mixed **Kertaus** review wrapper) while keeping both apps **cohesive, warm picture-book siblings** that stay fast to build and easy to theme further with generated artwork later.

**Unified Oil-Pastel Picture-Book World (Calm, Organic & Readable):**
- Both apps share **one identical palette & style foundation** (`shared/palette.css` + `shared/style.css`) built on a single warm paper ground (`#F6F0E3` / `#ECE3D1`), chalky ivory cardstock (`#FDFBF4`), warm charcoal ink & hand-inked borders (`#2F2924` / `#7A6E61`, matching the `.webp` hand illustrations), subtle offline paper-tooth texture, organic cardstock/pebble corners, and one shared **oil-pastel crayon box** of muted pigments.
- Instead of separate warm/cool temperatures, the two apps differ by **app theme** (`data-theme="kirjain"` vs. `data-theme="matikka"`):
  - **Kirjainpelit** (`data-theme="kirjain"`): **Terracotta** lead signature (`#B85837`), warm terracotta `ABC` icon, rolling warm meadow horizon hills (`#EFE1CF` / `#E6D2BA`), multi-pastel Hub tiles, and marimba rhythm.
  - **Matikkapelit** (`data-theme="matikka"`): **Oil-pastel blueberry** lead signature (`#645F9E`), blueberry `123` icon, arched misty lavender-meadow horizon hills (`#E6E3EE` / `#D9D5E8`), multi-pastel Hub tiles, and silent spatial design.
- **Future theme-art slots**: `.game-tile-art`, `.setup-aside-art`, and `.end-art-badge` all support both inline `<svg>` and transparent `.webp` artwork (`object-fit: contain`), so cohesive generated theme illustrations (e.g., storybook characters or worlds) can drop in later with zero layout rework.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via neutral family `EskariReader` (offline-first, GDPR-safe, zero external requests). Setup group labels use friendly sentence case (never corporate all-caps).
- **Unified Paper, Ink & Elevation Tokens (identical in both apps)**:
  - Page / game tabletop / cardstock: `--bg-page: #F6F0E3`, `--bg-game: #ECE3D1`, `--surface: #FDFBF4`, `--bg-page-veil: rgba(246, 240, 227, 0.94)`
  - Charcoal ink, ThinkMath dots & dark check (`✓`) keycaps (`.btn-primary`): `--ink: #2F2924`, `--ink-deep: #1E1915`, `--ink-soft: #645B52`, `--ink-faded: #978D82`
  - Warm borders & soft hand-inked outlines: `--border: #D6CBB8`, `--border-strong: #B5A792`, `--outline: #4B4239`, `--outline-soft: #7A6E61`
  - Subtle paper-tooth grain: `.hub-screen::before`, `.setup-screen::before`, `.game-screen::before` (tiny inline SVG noise at `opacity: 0.055`, `pointer-events: none`, zero blend overhead over gameplay cards)
- **Shared Semantic State Colors (identical in both apps)**:
  - Correct / next button (`→`): `--sage: #3B7B54`, `--sage-deep: #295C3D`, `--sage-soft: #E3F0E7`
  - Try again (sole kid retry cue): `--ochre: #DDA14B`, `--ochre-deep: #B57B27`, `--ochre-soft: #FAF0DC`, `--ochre-ink: #764C10`
  - Teacher `Taulu` controls & reveals (`Näytä`): `--accent: #2F6FA8`, `--accent-deep: #215482`, `--accent-soft: #E3EEF7`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #BF4D45`, `--danger-deep: #983932`, `--danger-soft: #F8E7E5`, `--danger-border` (modal card itself is calm `--surface`; only `.btn-danger` is red)
- **Shared Oil-Pastel Crayon Box (Hub tile tints & multi-color icons)**:
  - Terracotta (`#B85837` / `#F5E4DC`), Blueberry (`#645F9E` / `#EAE9F5`), Dusty Sky (`#4D82A6` / `#E1EDF4`), Berry Rose (`#B36073` / `#F4E3E7`), plus soft tile backdrops `--pastel-butter-soft: #F8F0D6`, `--pastel-apricot-soft: #F7E8D8`, `--pastel-sage-soft: var(--sage-soft)`.
- **Organic Shape & Layout Tokens (identical in both apps)**:
  - Subtle hand-cut cardstock & pebble radii: `--radius-card`, `--radius-art`, `--radius-tile`, `--radius-btn`, `--radius-control`, `--radius-dot` (pebble-soft progress beads), and `--radius-pill: 999px`
  - Tactile 3D lip depths: `--lip-sm: 2px`, `--lip-md: 3px`, `--lip-lg: 4px`
  - Stage width presets: `--stage-sm: 640px`, `--stage-md: 780px`, `--stage-lg: 960px`; Taulu presets: `--stage-taulu-sm: 920px`, `--stage-taulu-md: 1180px`, `--stage-taulu-lg: 1440px`
  - Focus ring: `--focus-width: 3px`, `--focus-offset: 3px` (`:focus-visible` only, never on pointer tap)
- **Matikkapelit Theme Tokens (`data-theme="matikka"`)**:
  - Lead oil-pastel blueberry signature (solid app icon, active setup pills, current progress bead, `.btn-brand`, Subitisaatio curtain & eye CTA, comparison pill & `?` slot — never a feedback state): `--brand: var(--pastel-blueberry)`, `--brand-soft: var(--pastel-blueberry-soft)`, `--brand-deep: var(--pastel-blueberry-deep)`, `--brand-ink: var(--pastel-blueberry-ink)`, `--brand-border`, `--brand-dot`
  - Arched misty horizon hills: `--horizon-back: #E6E3EE`, `--horizon-front: #D9D5E8`, `--horizon-game: #DFDACB`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Kirjainpelit)**:
  - **Hub**: Left-aligned brand header + tall organic cardstock portrait tiles (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles), each tinted from the shared oil-pastel crayon box (`data-tint` with automatic `:nth-child` fallback), anchored by calm layered bottom horizon hills.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large activity SVG/art on a subtle bottom arch — zero helper sentences) + right warm cardstock panel (friendly sentence-case 1-word group labels, 2-row icon-above-word `Kuvat` tiles, solid `--brand` active pills with `#FFFFFF` text, `Tila` (`#setup-mode`) always the **last** `.setup-group`, full-width 3D `.btn-brand` `Aloita`).
  - **Shared Gameplay Shell**: `.game-screen` wraps `.game-topbar` + `.play-cluster.stage-{sm,md,lg}` (grouping `.stage-zone` + constant-height `.answer-dock` cleanly with zero vertical jump and unified `.mode-teacher` Taulu scaling).
  - **Color grammar**: `--brand` = construct/active/identity, `--ink` (`.btn-primary`) = check (`✓`), `--sage` = correct/next (`→`), `--ochre` = retry, `--accent` = teacher Taulu (`Näytä`), `--danger` = teacher-only exit confirmation.
  - **Minimum text**: Kid-facing gameplay buttons are icon/numeral-only (`👁`, `✓`, `→`, `×`, `1–10`, pure mathematical `> = <`), with only the single-word `Enemmän` / `Vähemmän` pill in card-tap comparison mode. Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Pure relational signs in `Vertailu`**: Uses clean mathematical signs (`>`, `=`, `<`) without crocodile illustrations.
  - **Unified tactile 3D keycaps**: Keycaps use `--lip-sm` (`2px`), `--lip-md` (`3px`), or `--lip-lg` (`4px`) bottom lips depressing smoothly via `translate3d` on `0ms` `pointerdown` (`MatikkaUI.bindFastTap`, zero layout reflow).
  - **Pinned-lip press convention**: rest `transition: transform var(--press-t, var(--dur-press-out)) var(--press-e, var(--ease-out)), box-shadow var(--press-t, …) var(--press-e, …), <colours> var(--dur-fast) ease;` and pressed `--press-t: var(--dur-press-in); --press-e: var(--ease-press);`. `transform` + `box-shadow` share one timing, so the lip's bottom edge never moves (zero flicker). Keep the `box-shadow` list shape (inset/outset order) identical between rest and pressed. Never write comma-list `transition-duration` overrides.
  - **Motion tokens (`shared/palette.css`, the only place raw durations live)**: `--dur-press-in` 55ms, `--dur-press-out` 120ms, `--dur-fast` 100ms, `--dur-quick` 150ms, `--dur-settle` 200ms, `--dur-emphasis` 250ms; `--ease-out`, `--ease-in`, `--ease-press`. Distances: `--rise-sm/md/lg` and `--zoom-xs/sm/md/lg`, all scaled by `--motion` (`1`, or `0` under `prefers-reduced-motion`: travel and zoom disappear, fades and colour changes stay). JS reads tokens via `MatikkaUI.motionMs()`.
  - **Turn changes fade through (`MatikkaUI.swapContent` / `beginSwap` / `clearSwap`)**: the old content is snapshotted as an inert ghost that fades out (`--dur-fast`, skipping invisible `opacity <= 0.01` nodes and tagging ancestor `.stage-card` state as `.from-*`), then the new content fades/rises in (`--dur-quick`; exit-only overlays like `.reveal-badge` just fade out). Two quantities are never superimposed, and the DOM mutation stays synchronous. Pass `{ animate: false }` for the first turn of a session, and call `clearSwap` on exit. `MatikkaUI.isSwapping(node)` guards taps/keys on still-hidden content.
  - **Dock fade-through**: `.answer-dock` is a one-cell grid; exit transitions live only on `.hidden` (so entering never double-delays `display` under `allow-discrete`). Answer bars hold `--dur-fast` (showing the chosen sage key or `✓` via `MatikkaUI.markChosen(btn)`) and fade out `--dur-fast`, then `#next-bar` enters after `--dock-next-delay` (default `--dur-settle`, or `--dur-fast` for stage-tap modes) with zero overlap. `#next-bar` exits immediately (`--dur-fast`) in lockstep with the stage ghost. `@keyframes dockEnter` keeps `pointer-events: none` during delay.
  - **Progress beads**: pebble-soft beads (`--radius-dot`); a sage fill grows from the centre once when an item is completed (dots are added/removed by delta, so they never replay).
  - **Hub ↔ setup icon morph**: cross-document view transition; `pageswap`/`pagereveal` assigns `--vt-icon: icon-<game id>` **only** to the active leaving/returning hub tile so sibling icons stay inside the root crossfade. New games must add `style="--vt-icon: icon-<id>"` on `#setup-aside-art`.
  - **Teacher-only confirms act on release**: exit-modal `Jatka`/`Lopeta` use `bindFastTap(…, { on: 'up' })` with drag-off unpress feedback, `Tab` focus trapping, and safe `Jatka` focus on keyboard open; kid answers stay on `pointerdown`.
  - **No-shame feedback**: Never show red on child-facing answers. Eliminated/tried answers fade cleanly to muted neutral (`--ink-faded` on `--bg-game`); retry cards fill with `--ochre-soft` + `2.5px solid --ochre-deep`.
  - **Silent by design**: No audio engine or mute buttons.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `:focus-visible` keyboard outlines, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Escape` + game keys), font preloads.
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Hub Activity Icons & Completion Emblem (`shared/hub-icons.js` & `shared/ui.js`)

- **App Icon (`icons/icon-192.svg`, `icons/icon-512.svg`):** Oil-pastel blueberry rounded square (`#645F9E`) with playfully tilted authentic **SIL Andika Bold** warm ivory (`#FDFBF4`) `123` paths.
- **Hub & Setup Activity Icon Rules (`shared/hub-icons.js`):** **Oil-Pastel Picture-Book Objects** — multi-color matte fills from the shared crayon box (`shared/palette.css` CSS vars, never raw hex) with warm charcoal outlines (`var(--ink)`, `3.2–3.8px`) matching `img/hands/*.webp`, crisp authentic SIL Andika Bold numerals, zero decorative floating dots or dashed lines, varied postures across tiles. Supports dropping in transparent `.webp` theme art in the same slot later:
  - `subitisaatio` (`butter` tile) — Warm ivory hand-drawn 5-dot wooden die with oil-pastel pips (`+5°`)
  - `lukumaarien-vertailu` (`Vertailu`, `sky` tile) — Painted terracotta numeral `1` card `<` existing `img/hands/hand-3.webp`
  - `lukusuora` (`sage` tile) — Gently organic charcoal number line with three pastel stepping medallions (`1 — 2 — 3`)
  - `lukujonot` (`apricot` tile) — Three ascending painted woodblocks (`1`, `2`, `?`)
  - `sarjoittaminen` (`berry` tile) — Playful 2×2 charcoal-outlined oil-pastel pattern (berry heart, ochre diamond, sky star, terracotta triangle)
  - `yhteen-ja-vahennyslasku` (`Laskut`, planned, `blueberry` tile) — Offset sage `+` and terracotta `−` woodblocks
- **End-of-round emblem (`MatikkaUI.END_BADGE`):** Hand-drawn organic pebble medallion (`var(--brand-soft)` with `var(--outline-soft)` border) framing a warm charcoal-outlined golden ochre rounded star (`var(--ochre)`), zero praise text, zero decorative dots/dashes.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Unified warm paper, charcoal ink, oil-pastel crayon box, organic radii, state/motion tokens, plus `kirjain` and `matikka` theme leads — **keep byte-identical in both repos**. |
| `shared/style.css` | — | **Keep byte-identical in both repos.** Paired with parallel `<link>` to `palette.css`; paper-grain screen layer, multi-pastel portrait hub, horizon hills, split-panel setup, tactile 3D keycaps, `:focus-visible`, hoisted `.game-screen`/`.play-cluster`/`.stage-card`/`.answer-dock`/Taulu shell, calm exit modal, end card & badge, `prefers-reduced-motion`. |
| `shared/math.css` | — | Math-only `.qty-hands` / `.qty-hand` finger quantity layout linked by `subitisaatio` and `lukumaarien-vertailu`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath `var(--ink)` `tenframe` (`Ruudukko`), `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice` (`Nopat`), approved `.webp` `fingers` (`Sormet`), and `numeral` (`Numerot`, `1–20`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons (`ICON_CHECK`, etc.) + monochrome `FORMAT_ICONS`, hand-drawn oil-pastel `END_BADGE`, 0ms `bindFastTap` (`on: 'up'` option), scroll-safe `bindFastLink`, `renderProgressDots`, single-step exit modal wiring, fade-through `swapContent`/`beginSwap`/`isSwapping`, `markChosen`, `motionMs`, SW registration. |
| `shared/hub-icons.js` | `MatikkaHubIcons` | Multi-color oil-pastel inline SVG activity icons (CSS var fills + warm charcoal outlines) for the hub and setup aside. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in game registry rendered by root `index.html` (with optional `tint` from the shared pastel crayon box). |
| `shared/preview.html` | — | Dev-only visual specimen (excluded from `index.html` and `sw.js`). |
| `scripts/check-ui.mjs` | — | Zero-dependency guardrail script verifying sibling CSS parity, token hygiene (colours, radii, motion durations, no comma-list timing overrides), balanced CSS braces, `Tila`-last order, and `sw.js` precache completeness. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="matikka">`, font preloads, split-panel `.setup-layout` with `Tila` (`#setup-mode`) last, `#setup-aside-art`, `.game-screen` + `.play-cluster.stage-{sm,md,lg}`, bottom `.game-horizon` arch, `theme-color: #F6F0E3`, and `<div id="end-art-badge" class="end-art-badge">` populated from `MatikkaUI.END_BADGE`), `style.css`, `app.js` linking `../../shared/palette.css`, `../../shared/style.css`, `../../shared/hub-icons.js`, and needed `../../shared/*.js`.
2. Add a clean multi-color oil-pastel activity SVG (or `.webp` art) for `<id>` in `shared/hub-icons.js` (using `shared/palette.css` vars + `var(--ink)` outlines) and inject it into `#setup-aside-art` (which carries `style="--vt-icon: icon-<id>"` for the hub icon morph).
3. Add the game entry (`ready: true`, plus optional `tint` from the crayon box) to `shared/games.js`.
4. Add the new files (`./games/<id>/...`) to `sw.js` (`CORE_ASSETS`) and bump `CACHE_NAME`.
5. Run `node scripts/check-ui.mjs` and verify zero violations before committing.
