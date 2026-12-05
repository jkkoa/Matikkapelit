/* Matikkapelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/ and adding an entry below.
 * Remember to also list the new game's files in ./sw.js and bump CACHE_NAME.
 */
window.MATIKKA_GAMES = [
  {
    id: 'subitisaatio',
    title: 'Subitisaatio',
    href: './games/subitisaatio/',
    art: './img/planets/subitisaatio.webp',
    ready: true
  },
  {
    id: 'lukumaarien-vertailu',
    title: 'Vertailu',
    href: './games/lukumaarien-vertailu/',
    art: './img/planets/lukumaarien-vertailu.webp',
    ready: true
  }
  /* Planned next games (planet art ready in ./img/planets/):
  {
    id: 'lukusuora',
    title: 'Lukusuora',
    href: './games/lukusuora/',
    art: './img/planets/lukusuora.webp',
    ready: true
  },
  {
    id: 'laskumato',
    title: 'Laskumato',
    href: './games/laskumato/',
    art: './img/planets/laskumato.webp',
    ready: true
  },
  {
    id: 'kymppiparit',
    title: 'Kymppiparit',
    href: './games/kymppiparit/',
    art: './img/planets/kymppiparit.webp',
    ready: true
  },
  {
    id: 'yhteen-ja-vahennyslasku',
    title: 'Laskut',
    href: './games/yhteen-ja-vahennyslasku/',
    art: './img/planets/yhteen-ja-vahennyslasku.webp',
    ready: true
  }
  */
];
