/* Matikkapelit — Hub & Setup Activity Icons (Bold Solid Blocks)
 * Style rules:
 * - Solid --brand rounded blocks with crisp white pips, symbols, or SIL Andika Bold numerals.
 * - Zero thin wireframe borders, zero decorative floating dots or dashed lines.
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

  function glyph(ch, x, y, h, fill = '#FFFFFF') {
    return `<path d="${GLYPHS[ch]}" fill="${fill}" transform="translate(${x} ${y}) scale(${(h / 100).toFixed(3)})" />`;
  }

  function diePips(cx, cy, s, n, fill = '#FFFFFF') {
    const d = s * 0.24;
    const r = s * 0.095;
    const pts = n === 1
      ? [[0, 0]]
      : n === 3
        ? [[-d, d], [0, 0], [d, -d]]
        : [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]];
    return pts.map(([px, py]) =>
      `<circle cx="${(cx + px).toFixed(1)}" cy="${(cy + py).toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" />`
    ).join('');
  }

  const ICONS = {
    /* Subitisaatio — Solid dusty-violet 5-dot die (gentle +6° rightward tilt) */
    subitisaatio() {
      return `
        <svg class="hub-svg hub-svg--subitisaatio" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(6 60 60)">
            <rect x="23" y="23" width="74" height="74" rx="18" fill="var(--brand)" />
            ${diePips(60, 60, 74, 5)}
          </g>
        </svg>`;
    },

    /* Vertailu — Standalone numeral 1 < existing in-game 3-finger hand asset */
    'lukumaarien-vertailu'() {
      const hand3 = `${HANDS_BASE}hand-3.webp`;
      return `
        <svg class="hub-svg hub-svg--lukumaarien-vertailu" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-4 24 61)">
            ${glyph('1', 24, 61, 44, 'var(--brand)')}
          </g>
          <polyline points="59,50 47,60 59,70" fill="none" stroke="var(--brand-deep)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
          <g transform="rotate(4 90 60)">
            <image href="${hand3}" x="66" y="25" width="48" height="70" preserveAspectRatio="xMidYMid meet" />
          </g>
        </svg>`;
    },

    /* Lukusuora — Clean level (0°) number line 1 — 2 — 3 */
    lukusuora() {
      return `
        <svg class="hub-svg hub-svg--lukusuora" viewBox="0 0 120 120" aria-hidden="true">
          <rect x="14" y="68" width="92" height="7" rx="3.5" fill="var(--brand)" />
          <rect x="23" y="59" width="6" height="24" rx="3" fill="var(--brand)" />
          <rect x="57" y="59" width="6" height="24" rx="3" fill="var(--brand)" />
          <rect x="91" y="59" width="6" height="24" rx="3" fill="var(--brand)" />
          ${glyph('1', 26, 41, 22, 'var(--brand-ink)')}
          ${glyph('2', 60, 41, 22, 'var(--brand-ink)')}
          ${glyph('3', 94, 41, 22, 'var(--brand-ink)')}
        </svg>`;
    },

    /* Lukujonot — Three solid ascending number tiles (1, 2, ?) */
    lukujonot() {
      return `
        <svg class="hub-svg hub-svg--lukujonot" viewBox="0 0 120 120" aria-hidden="true">
          <rect x="9" y="54" width="30" height="36" rx="8" fill="var(--brand)" />
          ${glyph('1', 24, 72, 18, '#FFFFFF')}
          <rect x="45" y="42" width="30" height="36" rx="8" fill="var(--brand)" />
          ${glyph('2', 60, 60, 18, '#FFFFFF')}
          <rect x="81" y="30" width="30" height="36" rx="8" fill="var(--brand-deep)" />
          ${glyph('?', 96, 48, 19, '#FFFFFF')}
        </svg>`;
    },

    /* Sarjoittaminen — Playful 2x2 solid geometric pattern (heart, diamond, star, triangle) */
    sarjoittaminen() {
      return `
        <svg class="hub-svg hub-svg--sarjoittaminen" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-3 60 60)">
            <!-- Top-left: Heart -->
            <path d="M36 53 C34.8 53 18 42.6 18 30.2 C18 23.6 23 19 28.8 19 C32.3 19 34.7 20.9 36 23.2 C37.3 20.9 39.7 19 43.2 19 C49 19 54 23.6 54 30.2 C54 42.6 37.2 53 36 53 Z" fill="var(--brand)" />
            <!-- Top-right: Diamond -->
            <rect x="70.5" y="22.5" width="27" height="27" rx="6" fill="var(--brand-deep)" transform="rotate(45 84 36)" />
            <!-- Bottom-left: Star -->
            <path d="M36 65.5 C37.5 65.5 40.5 74.3 41.9 75.7 C43.3 76.9 52.6 77.8 53.6 79.3 C54.5 80.7 47.5 86.8 47 88.7 C46.5 90.6 48.4 99.6 47 100.9 C45.6 102 37.9 97.2 36 97.2 C34.1 97.2 26.4 102 25 100.9 C23.6 99.6 25.5 90.6 25 88.7 C24.5 86.8 17.5 80.7 18.4 79.3 C19.4 77.8 28.7 76.9 30.1 75.7 C31.5 74.3 34.5 65.5 36 65.5 Z" fill="var(--brand-deep)" />
            <!-- Bottom-right: Rounded Triangle -->
            <path d="M84 66.5 C85.8 66.5 87.2 67.6 88.1 69.3 L102 95.3 C103.3 97.8 101.6 100.8 98.7 100.8 L69.3 100.8 C66.4 100.8 64.7 97.8 66 95.3 L79.9 69.3 C80.8 67.6 82.2 66.5 84 66.5 Z" fill="var(--brand)" />
          </g>
        </svg>`;
    },

    /* Kymppiparit (planned) — Solid 10-frame block (7 white + 3 muted, gentle -4° tilt) */
    kymppiparit() {
      return `
        <svg class="hub-svg hub-svg--kymppiparit" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-4 60 60)">
            <rect x="12" y="35" width="96" height="50" rx="12" fill="var(--brand)" />
            <rect x="18" y="41" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="35.5" y="41" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="53" y="41" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="70.5" y="41" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="88" y="41" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="18" y="62" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="35.5" y="62" width="15" height="17" rx="4" fill="#FFFFFF" />
            <rect x="53" y="62" width="15" height="17" rx="4" fill="#FFFFFF" opacity="0.34" />
            <rect x="70.5" y="62" width="15" height="17" rx="4" fill="#FFFFFF" opacity="0.34" />
            <rect x="88" y="62" width="15" height="17" rx="4" fill="#FFFFFF" opacity="0.34" />
          </g>
        </svg>`;
    },

    /* Laskut (planned) — Offset diagonal + and − solid blocks */
    'yhteen-ja-vahennyslasku'() {
      return `
        <svg class="hub-svg hub-svg--laskut" viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(5 38 40)">
            <rect x="15" y="17" width="46" height="46" rx="13" fill="var(--brand)" />
            <rect x="34.5" y="27" width="7" height="26" rx="3.5" fill="#FFFFFF" />
            <rect x="25" y="36.5" width="26" height="7" rx="3.5" fill="#FFFFFF" />
          </g>
          <g transform="rotate(-4 82 80)">
            <rect x="59" y="57" width="46" height="46" rx="13" fill="var(--brand-deep)" />
            <rect x="69" y="76.5" width="26" height="7" rx="3.5" fill="#FFFFFF" />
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
