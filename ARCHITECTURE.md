# Matikkapelit — Architecture & Space UI Design System

Reference document for building and expanding **Matikkapelit** (**Subitisaatio**, **Lukumäärien vertailu**, **Lukusuora**, **Laskumato**, **Kymppiparit**, and the planned 10-minute **Avaruusmatka** planet-hopping wrapper).

**Two worlds, one inverted UI system:**
- **Matikkapelit** uses `data-theme="space"` (**Avaruus** — calm twilight night sky `#1B2242` with bright moon-white `#F3F0E6` ThinkMath task cards and tactile tiles).
- **Kirjainpelit / Tavupeli** uses the twin `data-theme="storybook"` (**Satukirja** — warm paper `#FBF5E8` with night ink `#1E2541`).
- The color system is **strictly for UI chrome, cards, tiles, and feedback** — never used to force-tint illustrations or planet art.

## UI Design Tokens (`shared/style.css`)

- **Typography**: Self-hosted **Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `MatikkaReader` (zero external font requests for offline PWA & GDPR compliance). Optional self-hosted **Fredoka** (`600`) may be added later for display titles only.
- **Core Space Palette (`data-theme="space"`)**:
  - Night sky ground / frame: `--background: #1B2242`
  - Panels / hub tiles / observatory shutter: `--surface: #262F57`
  - Recessed slots / wells / progress tracks: `--sunken: #131932`
  - Subtle dividers & edges: `--hairline: #364376`
  - Interactive borders on dark: `--outline: #7883B8` (`4.2:1`)
  - Reading text on dark: `--text: #FBF5E8` (`14.3:1`), adult muted labels: `--text-muted: #B8BEDC` (`8.5:1`)
  - Primary action & active toggle: `--primary: #B4A7F0` with `--on-primary: #1E2541` (`7.0:1`) and `--primary-edge: #8677C9`
  - Reward / active moment highlight (reserved strictly for stars, earned progress, and current-step focus): `--highlight: #F4C247`
- **Always-Light ThinkMath Stage & Tactile Tiles**:
  - Moon paper surface: `--tile: #F3F0E6` (`--tile-surface: #FAF8F3` for crisp inner plates)
  - Night ink numerals & ThinkMath dots: `--tile-text: #1E2541` (`13.2:1` AAA)
  - Solid `4px` pressable wooden-block lip: `--tile-edge: #A9B0C7`, `--tile-lift: 0 4px 0 #A9B0C7` (drops `translateY(4px)` on press — no blur shadow needed)
- **Color-Blind-Safe Feedback (No Red Anywhere)**:
  - On dark / full-tile fills: `--correct: #74E0C6` (Revontuli teal) and `--try-again: #EE8C45` (Aprikoosi) with `--on-feedback: #1E2541` (`9.5:1` and `6.1:1`)
  - Drawn *on* light `#F3F0E6` Kuu cards/tiles: `--correct-on-light: #15705F` on `--correct-soft: #E1F5F0` (`5.3:1`), `--try-again-on-light: #A84E0F` on `--try-again-soft: #FDF0E4` (`4.9:1`), and `--teacher-on-light: #355F8C` on `--teacher-soft: #E8F0F8` (`5.8:1` for `Taulu` reveals).
- **Interaction & UX rules (iPad-first + Clevertouch `Taulu`)**:
  - **Silent by design**: No audio engine or mute buttons for classroom math.
  - **Minimal copy**: Kid-facing gameplay buttons use clear icons (`👁`, `→`, `×`) and numerals only; keep teacher setup labels short and idiomatic Finnish.
  - **Fast menus**: Build setup buttons once on load and toggle `.active` in place (never tear down/rebuild `innerHTML` on tap).
  - Landscape `100dvh`, zero page scroll, `touch-action: manipulation`, safe-area padding, teacher controls `>= 48px`, kid-facing answer tiles `>= 64px` (`--tap-min: 64px`).
  - **Zero PII**: never store student names, logins, analytics, or cross-session scores in `localStorage`. Any future space-trip session progress lives in `sessionStorage` only.

## Planet & Illustration Art Rules (`img/planets/*`)

Each math game owns **one iconic planet** reused across the standalone Hub (`~140px`), the future Space Map (`~76px`), and the In-Game topbar `.planet-pill` (`34px`).

When generating final planet art (e.g. with Nano Banana) to replace the placeholder SVGs in `img/planets/`:
- **One sprite sheet for consistency**: Generate planets together in one clean grid (or use Planet 1 as a strict style reference) so gouache texture, lighting, and proportions stay identical.
- **No thick dark outer outline**: Dark charcoal outlines disappear against `#1B2242` twilight sky. Use flat matte Nordic picture-book gouache with crisp self-colored edges and at most one soft shadow crescent + subtle highlight (no 3D plastic gloss, no neon glow).
- **Clean alpha edges on dark sky**: Avoid white-background halos — generate on `#1B2242` or defringe edges cleanly when exporting transparent `512×512` `.webp`.
- **Bold silhouettes, zero baked text**: Every planet needs an unmistakable math cue that still reads at `34px` (e.g. die-5 craters for Subitisaatio, big+small twin moons for Vertailu, stepped Saturn ring for Lukusuora, segmented caterpillar for Laskumato).
- **Keep UI feedback colors off planets**: Avoid matching `--correct` (`#74E0C6`), `--try-again` (`#EE8C45`), or large solid `--highlight` (`#F4C247`) bodies so UI feedback and reward stars remain unmistakable.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/style.css` | — | UI-only Space design tokens (+ Storybook twin), Space hub starfield, setup shell, `.planet-pill`, tactile buttons, exit modal, end screen, `.qty-hands`. |
| `shared/scheduler.js` | `MatikkaScheduler` | Zero-PII within-session expanding-retrieval queue (lag 2 -> lag 4–5 on miss/assist, capped safely). |
| `shared/quantities.js` | `MatikkaQuantities` | Crisp renderer for ThinkMath Night Ink (`#1E2541`) `tenframe`, `subgroups` (`Pisteet`), round `dots` (`Lautaset`), `dice`, approved `.webp` `fingers`, and `numeral` (`1–10`). |
| `shared/ui.js` | `MatikkaUI` | Shared SVG icons, single-step exit modal wiring, stale-while-revalidate SW registration. |
| `shared/games.js` | `MATIKKA_GAMES` | Plug-in planet/game registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (`<html lang="fi" data-theme="space">`), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add the game's planet icon `img/planets/<id>.webp` (transparent `512×512`) and wire it into both `.setup-planet-icon` and `.planet-pill` in the game's topbar.
3. Keep the ThinkMath stimulus stage and answer tiles on bright `--tile` (`#F3F0E6`) with `--tile-text` (`#1E2541`) and `--tile-lift` press states.
4. Add the game entry (`ready: true`) to `shared/games.js`.
5. Add the new files (`./games/<id>/...` and `./img/planets/<id>.webp`) to `CORE_ASSETS` in `sw.js` and bump `CACHE_NAME`.
