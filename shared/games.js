/* Matikkapelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/, adding an oil-pastel activity SVG (or .webp) in ./shared/hub-icons.js,
 * and adding an entry below (optional tint: terracotta|blueberry|sky|sage|butter|apricot|berry).
 * Remember to list the new files in ./sw.js and bump CACHE_NAME.
 */
window.MATIKKA_GAMES = [
  {
    id: 'subitisaatio',
    title: 'Subitisaatio',
    href: './games/subitisaatio/',
    tint: 'butter',
    ready: true
  },
  {
    id: 'lukumaarien-vertailu',
    title: 'Vertailu',
    href: './games/lukumaarien-vertailu/',
    tint: 'sky',
    ready: true
  },
  {
    id: 'lukusuora',
    title: 'Lukusuora',
    href: './games/lukusuora/',
    tint: 'sage',
    ready: true
  },
  {
    id: 'lukujonot',
    title: 'Lukujonot',
    href: './games/lukujonot/',
    tint: 'apricot',
    ready: true
  },
  {
    id: 'sarjoittaminen',
    title: 'Sarjoittaminen',
    href: './games/sarjoittaminen/',
    tint: 'berry',
    ready: true
  }
  /* Planned next games (built one by one):
  {
    id: 'yhteen-ja-vahennyslasku',
    title: 'Laskut',
    href: './games/yhteen-ja-vahennyslasku/',
    tint: 'blueberry',
    ready: true
  },
  {
    id: 'laskumato',
    title: 'Laskumato',
    href: './games/laskumato/',
    tint: 'terracotta',
    ready: true
  }
  */
];
