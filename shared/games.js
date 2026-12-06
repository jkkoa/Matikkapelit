/* Matikkapelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/, adding a clean activity SVG in ./shared/hub-icons.js,
 * and adding an entry below. Remember to list the new files in ./sw.js and bump CACHE_NAME.
 */
window.MATIKKA_GAMES = [
  {
    id: 'subitisaatio',
    title: 'Subitisaatio',
    href: './games/subitisaatio/',
    ready: true
  },
  {
    id: 'lukumaarien-vertailu',
    title: 'Vertailu',
    href: './games/lukumaarien-vertailu/',
    ready: true
  },
  {
    id: 'lukusuora',
    title: 'Lukusuora',
    href: './games/lukusuora/',
    ready: true
  }
  /* Planned next games (built one by one):
  {
    id: 'lukujonot',
    title: 'Lukujonot',
    href: './games/lukujonot/',
    ready: true
  },
  {
    id: 'sarjoittaminen',
    title: 'Sarjoittaminen',
    href: './games/sarjoittaminen/',
    ready: true
  },
  {
    id: 'kymppiparit',
    title: 'Kymppiparit',
    href: './games/kymppiparit/',
    ready: true
  },
  {
    id: 'yhteen-ja-vahennyslasku',
    title: 'Laskut',
    href: './games/yhteen-ja-vahennyslasku/',
    ready: true
  },
  {
    id: 'laskumato',
    title: 'Laskumato',
    href: './games/laskumato/',
    ready: true
  }
  */
];
