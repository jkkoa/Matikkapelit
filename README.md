# Matikkapelit

Esikoulun matematiikkapelejä iPadeille ja kosketustauluille. Staattinen, äänetön ja offline-kelpoinen PWA ilman kirjautumisia, nimiä tai analytiikkaa.

## Pelit

- **Subitisaatio** (`games/subitisaatio/`) — Määrän tunnistaminen silmäyksellä (`1–5`, `1–10`, `5–10`). Valittavat esitystavat: pisteet, lautaset, ruudukko, sormet ja nopat. Sisältää `iPad`- ja `Taulu`-tilat.
- **Vertailu** (`games/lukumaarien-vertailu/`) — Lukumäärien ja lukujen vertailu (`1–5`, `1–10`, `5–10`, `1–20` numeroilla). Tilat: `> = <`, `Enemmän`, `Vähemmän` sekä `iPad`- ja `Taulu`-tilat.
- **Lukusuora** (`games/lukusuora/`) — Lukusuoran hahmottaminen (`0–10`, `0–20`, `10–20`, `0–100`) ja asteikon häivytys (`Viivat`, `Puoliväli`, `Tyhjä`). Tilat: `Sijoita`, `Arvioi`, `Hypyt` sekä `iPad`- ja `Taulu`-tilat.
- **Lukujonot** (`games/lukujonot/`) — Lukujen järjestäminen ja lukujonotaidot (`0–10`, `0–20`, `10–20`, `0–100`; `Eteen`, `Taakse`, `Sekoitus`). Tilat: `Järjestä` (peräkkäiset ja harvat luvut), `Puuttuva` (naapuriluvut ja kymmenylitykset) ja `Askeleet` (`±2`, `±5`, `±10`) sekä `iPad`- ja `Taulu`-tilat.
- **Sarjoittaminen** (`games/sarjoittaminen/`) — Visuaaliset säännönmukaisuudet ja matriisit (`AAB · ABC`, `AABB · ABCD`, `Haaste`; matriisit `2×2`, `3×3`, `Haaste`). Tilat: `Jatka`, `Puuttuva`, `Parit` (kaavan ja ominaisuuksien abstraktointi) ja `Matriisi` sekä `iPad`- ja `Taulu`-tilat.

## Suunnitellut lisäykset

- **Kymppiparit** (`games/kymppiparit/`) — Lukujen hajotelmat ja kymppiparit.
- **Laskut** (`games/yhteen-ja-vahennyslasku/`) — Yhteen- ja vähennyslaskut.
- **Laskumato** (`games/laskumato/`) — Kosketusvedolla koottavat tavoitesummat.

## Käyttöönotto (GitHub Pages)

1. Avaa repositorion asetukset: **Settings -> Pages**.
2. Valitse **Source: Deploy from a branch**, branch `main` ja kansio `/ (root)`.
3. Tulosta sivun QR-koodi luokkaan ja lisää iPadeilla Safarissa Koti-valikkoon (*Lisää Koti-valikkoon*).
