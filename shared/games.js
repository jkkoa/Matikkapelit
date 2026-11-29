/* Matikkapelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/ and adding an entry below.
 * Remember to also list the new game's files in ./sw.js and bump CACHE_NAME.
 */
window.MATIKKA_GAMES = [
  {
    id: 'subitisaatio',
    title: 'Subitisaatio',
    href: './games/subitisaatio/',
    art: './img/subitisaatio-tile.webp',
    ready: true
  },
  {
    id: 'lukumaarien-vertailu',
    title: 'Lukumäärien vertailu',
    href: './games/lukumaarien-vertailu/',
    art: './img/lukumaarien-vertailu-tile.webp',
    ready: true
  }
  /* Planned next games:
  {
    id: 'lukusuora',
    title: 'Lukusuora',
    href: './games/lukusuora/',
    art: './img/lukusuora-tile.webp',
    ready: true
  },
  {
    id: 'laskumato',
    title: 'Laskumato',
    href: './games/laskumato/',
    art: './img/laskumato-tile.webp',
    ready: true
  }
  */
];
