/* Matikkapelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/ and adding an entry below.
 * Remember to also list the new game's files in ./sw.js and bump CACHE_NAME.
 */
window.MATIKKA_GAMES = [
  {
    id: 'subitisaatio',
    title: 'Subitisaatio',
    href: './games/subitisaatio/',
    art: './img/planets/subitisaatio.svg',
    ready: true
  },
  {
    id: 'lukumaarien-vertailu',
    title: 'Lukumäärien vertailu',
    href: './games/lukumaarien-vertailu/',
    art: './img/planets/lukumaarien-vertailu.svg',
    ready: true
  }
  /* Planned next games (replace placeholder .svg with Nano Banana .webp anytime):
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
  }
  */
];
