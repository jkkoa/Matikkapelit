/* Matikkapelit — Hub & Setup Activity Icons (Oil-Pastel Picture-Book Objects)
 * Style rules:
 * - Multi-color matte oil-pastel fills from shared/palette.css with warm charcoal outlines (var(--ink)),
 *   matching the warm hand-drawn hand assets (img/hands/*.webp).
 * - Crisp authentic SIL Andika Bold numerals; zero decorative floating dots or dashed lines.
 * - Varied postures across games (avoid repeating identical tilt/stagger on every tile).
 */
window.MatikkaHubIcons = (() => {
  // Resolve ../img/hands/ relative to shared/hub-icons.js regardless of page depth
  const HANDS_BASE = (() => {
    const src = document.currentScript && document.currentScript.src;
    return src ? new URL('../img/hands/', src).href : '../../img/hands/';
  })();

  // Exact SIL Andika Bold numeral paths (centered at 0,0; capHeight = 100)
  const GLYPHS = {
    '1': 'M30.8 50L-30.2 50L-30.2 33.9L-9.2 33.9L-9.2 -30.1L-28.4 -19.7L-30.8 -37.5L-9.2 -50L9.7 -50L9.7 33.9L30.8 33.9L30.8 50Z',
    '2': 'M33.7 33L33.7 50.9L-33.4 50.9L-33.4 35.8Q-26.4 30.8 -18.7 24.2Q-11 17.6 -4.2 10.2Q2.5 2.8 6.7 -4.7Q11 -12.1 11 -18.7Q11 -24.8 7.3 -29.2Q3.6 -33.7 -4.3 -33.7Q-10.6 -33.7 -17.6 -30.2Q-24.7 -26.6 -29.3 -21.1L-33.7 -37.5Q-30.6 -41.3 -25.5 -44.3Q-20.4 -47.4 -14.4 -49.1Q-8.4 -50.9 -2.6 -50.9Q7.4 -50.9 14.9 -47.3Q22.4 -43.8 26.5 -37.4Q30.7 -30.9 30.7 -22.1Q30.7 -13.7 26.8 -5.6Q23 2.5 17 9.8Q10.9 17.2 4.2 23.4Q-2.4 29.6 -8 34.1L10.1 34.1Q16.9 34.1 21.1 34Q25.2 33.9 28.1 33.7Q31 33.5 33.7 33Z',
    '3': 'M-15.1 -10.6L-8.9 -10.6Q-2.7 -10.6 2.1 -12.8Q6.9 -15 9.7 -18.4Q12.4 -21.8 12.4 -25.5Q12.4 -30.1 8 -32.9Q3.7 -35.6 -1.4 -35.6Q-9.2 -35.6 -15.9 -33.3Q-22.6 -31 -28.4 -25L-30.8 -40.8Q-26.7 -45.4 -18.7 -48.6Q-10.6 -51.7 -2.1 -51.7Q7.8 -51.7 15.4 -48.9Q22.9 -46 27.2 -40.7Q31.5 -35.4 31.5 -28.1Q31.5 -21.8 28 -16.6Q24.6 -11.4 19.5 -7.9Q14.5 -4.5 9.6 -3.4Q13.2 -2.8 17.6 -1.3Q22 0.3 25.9 3.2Q29.9 6.1 32.4 10.8Q34.9 15.4 34.9 22.3Q34.9 30.3 29.8 37Q24.7 43.7 15.8 47.7Q6.8 51.7 -4.5 51.7Q-13.6 51.7 -21.5 48.9Q-29.5 46.1 -34.9 41.1L-32.5 22.3Q-26.9 28.6 -19.1 32.1Q-11.3 35.6 -3.1 35.6Q1.8 35.6 6.1 33.8Q10.3 32.1 12.8 28.8Q15.4 25.5 15.4 20.9Q15.4 14.6 9.1 10.2Q2.7 5.8 -8.9 5.8L-15.1 5.8L-15.1 -10.6Z',
    '?': 'M-27 -24C-24 -42 -12 -51 2 -51C20 -51 31 -40 31 -24C31 -12 24 -4 14 3C8 7 7 11 7 17L7 20L-10 20L-10 15C-10 5 -6 -2 3 -9C10 -14 13 -18 13 -24C13 -31 8 -36 0 -36C-7 -36 -12 -32 -15 -23Z M-11.5 39.5A10.5 10.5 0 1 0 9.5 39.5A10.5 10.5 0 1 0 -11.5 39.5Z'
  };

  function glyph(ch, x, y, h, fill = 'var(--ink)') {
    return `<path d="${GLYPHS[ch]}" fill="${fill}" transform="translate(${x} ${y}) scale(${(h / 100).toFixed(3)})" />`;
  }

  const ICONS = {
    /* Subitisaatio — Hand-drawn warm ivory wooden die with oil-pastel pips (+5° tilt) */
    subitisaatio() {
      return `
        <svg class="hub-svg hub-svg--subitisaatio" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(5 60 60)">
            <path d="M25 32 C25 23 35 22 60 22 C85 22 95 24 95 34 C96 58 95 83 92 90 C89 96 74 97 58 96 C34 96 24 94 24 83 C23 63 24 42 25 32 Z"
                  fill="var(--surface)" stroke="var(--ink)" stroke-width="3.8" stroke-linejoin="round" />
            <circle cx="43" cy="43" r="6.8" fill="var(--pastel-terracotta)" stroke="var(--ink)" stroke-width="2.4" />
            <circle cx="77" cy="43" r="6.8" fill="var(--pastel-sky)" stroke="var(--ink)" stroke-width="2.4" />
            <circle cx="60" cy="60" r="7.2" fill="var(--ochre)" stroke="var(--ink)" stroke-width="2.4" />
            <circle cx="43" cy="77" r="6.8" fill="var(--sage)" stroke="var(--ink)" stroke-width="2.4" />
            <circle cx="77" cy="77" r="6.8" fill="var(--pastel-berry)" stroke="var(--ink)" stroke-width="2.4" />
          </g>
        </svg>`;
    },

    /* Vertailu — Painted terracotta numeral card 1 < existing in-game 3-finger hand asset */
    'lukumaarien-vertailu'() {
      const hand3 = `${HANDS_BASE}hand-3.webp`;
      return `
        <svg class="hub-svg hub-svg--lukumaarien-vertailu" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-5 26 62)">
            <rect x="9" y="34" width="34" height="54" rx="12" fill="var(--pastel-terracotta-soft)" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" />
            ${glyph('1', 26, 61, 28, 'var(--pastel-terracotta-ink)')}
          </g>
          <polyline points="63,50 51,60 63,70" fill="none" stroke="var(--ink)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" />
          <g transform="rotate(4 92 60)">
            <image href="${hand3}" x="68" y="24" width="48" height="72" preserveAspectRatio="xMidYMid meet" />
          </g>
        </svg>`;
    },

    /* Lukusuora — Gently organic charcoal number line with 3 oil-pastel stepping medallions (1 — 2 — 3) */
    lukusuora() {
      return `
        <svg class="hub-svg hub-svg--lukusuora" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M13 76 Q60 72 107 76" fill="none" stroke="var(--ink)" stroke-width="4.8" stroke-linecap="round" />
          <path d="M26 66 L26 84 M60 64 L60 83 M94 66 L94 84" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" />
          <circle cx="26" cy="44" r="14.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="3.2" />
          <circle cx="60" cy="42" r="14.5" fill="var(--ochre-soft)" stroke="var(--ink)" stroke-width="3.2" />
          <circle cx="94" cy="44" r="14.5" fill="var(--pastel-blueberry-soft)" stroke="var(--ink)" stroke-width="3.2" />
          ${glyph('1', 26, 44.5, 16, 'var(--ink)')}
          ${glyph('2', 60, 42.5, 16, 'var(--ink)')}
          ${glyph('3', 94, 44.5, 16, 'var(--ink)')}
        </svg>`;
    },

    /* Lukujonot — Three ascending painted woodblocks (1, 2, ?) with warm charcoal outlines */
    lukujonot() {
      return `
        <svg class="hub-svg hub-svg--lukujonot" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-3 24 72)">
            <rect x="9" y="54" width="30" height="36" rx="10" fill="var(--surface)" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" />
            ${glyph('1', 24, 72, 18, 'var(--ink)')}
          </g>
          <g transform="rotate(2 60 60)">
            <rect x="45" y="42" width="30" height="36" rx="10" fill="var(--pastel-sky-soft)" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" />
            ${glyph('2', 60, 60, 18, 'var(--ink)')}
          </g>
          <g transform="rotate(4 96 48)">
            <rect x="81" y="30" width="30" height="36" rx="10" fill="var(--ochre)" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" />
            ${glyph('?', 96, 48, 19, 'var(--surface)')}
          </g>
        </svg>`;
    },

    /* Sarjoittaminen — Playful 2x2 oil-pastel pattern (berry heart, ochre diamond, blueberry star, terracotta triangle) */
    sarjoittaminen() {
      return `
        <svg class="hub-svg hub-svg--sarjoittaminen" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-3 60 60)">
            <!-- Top-left: Berry Heart -->
            <path d="M36 53 C34.8 53 18 42.6 18 30.2 C18 23.6 23 19 28.8 19 C32.3 19 34.7 20.9 36 23.2 C37.3 20.9 39.7 19 43.2 19 C49 19 54 23.6 54 30.2 C54 42.6 37.2 53 36 53 Z"
                  fill="var(--pastel-berry)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round" />
            <!-- Top-right: Ochre Diamond -->
            <rect x="70.5" y="22.5" width="27" height="27" rx="7"
                  fill="var(--ochre)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round" transform="rotate(45 84 36)" />
            <!-- Bottom-left: Dusty-Sky Star -->
            <path d="M36 65.5 C37.5 65.5 40.5 74.3 41.9 75.7 C43.3 76.9 52.6 77.8 53.6 79.3 C54.5 80.7 47.5 86.8 47 88.7 C46.5 90.6 48.4 99.6 47 100.9 C45.6 102 37.9 97.2 36 97.2 C34.1 97.2 26.4 102 25 100.9 C23.6 99.6 25.5 90.6 25 88.7 C24.5 86.8 17.5 80.7 18.4 79.3 C19.4 77.8 28.7 76.9 30.1 75.7 C31.5 74.3 34.5 65.5 36 65.5 Z"
                  fill="var(--pastel-sky)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round" />
            <!-- Bottom-right: Terracotta Rounded Triangle -->
            <path d="M84 66.5 C85.8 66.5 87.2 67.6 88.1 69.3 L102 95.3 C103.3 97.8 101.6 100.8 98.7 100.8 L69.3 100.8 C66.4 100.8 64.7 97.8 66 95.3 L79.9 69.3 C80.8 67.6 82.2 66.5 84 66.5 Z"
                  fill="var(--pastel-terracotta)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round" />
          </g>
        </svg>`;
    },

    /* Laskut (planned) — Offset diagonal + (sage) and − (terracotta) woodblocks */
    'yhteen-ja-vahennyslasku'() {
      return `
        <svg class="hub-svg hub-svg--laskut" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(5 38 40)">
            <rect x="15" y="17" width="46" height="46" rx="13" fill="var(--sage)" stroke="var(--ink)" stroke-width="3.6" stroke-linejoin="round" />
            <rect x="34.5" y="27" width="7" height="26" rx="3.5" fill="var(--surface)" />
            <rect x="25" y="36.5" width="26" height="7" rx="3.5" fill="var(--surface)" />
          </g>
          <g transform="rotate(-4 82 80)">
            <rect x="59" y="57" width="46" height="46" rx="13" fill="var(--pastel-terracotta)" stroke="var(--ink)" stroke-width="3.6" stroke-linejoin="round" />
            <rect x="69" y="76.5" width="26" height="7" rx="3.5" fill="var(--surface)" />
          </g>
        </svg>`;
    }
  };

  function render(id) {
    const fn = ICONS[id];
    return fn ? fn() : '';
  }

  return { render };
})();
