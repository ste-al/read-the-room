# Návrh obrazovek

Šest hlavních obrazovek hry Klapne to? pro mobil (390 × 844 bodů). Ukazují jeden týden hráče a jeho první rande s Klárou.

| # | Obrazovka | Co ukazuje | HTML | Obrázek |
| ---: | --- | --- | --- | --- |
| 1 | Týden | plán týdne se sociální baterkou, penězi a pohodou; ve čtvrtek rande | [tyden.html](screens/tyden.html) | [1-tyden.png](png/1-tyden.png) |
| 2 | Scéna: rande | kavárna, Klářina replika, signály, výběr záměru a tónu | [ukazka-sceny.html](screens/ukazka-sceny.html) | [2-scena.png](png/2-scena.png) |
| 3 | Druhá strana | co si Klára myslela, proč to zabralo a poznatek do deníku | [druha-strana.html](screens/druha-strana.html) | [3-druha-strana.png](png/3-druha-strana.png) |
| 4 | Karta protějšku | co o Kláře víš, jak jistě, ukazatele vztahu a co si pamatuje | [karta.html](screens/karta.html) | [4-karta.png](png/4-karta.png) |
| 5 | Deník poznatků | sbírka karet s principy a zdroji, 12 z 60 | [denik.html](screens/denik.html) | [5-denik.png](png/5-denik.png) |
| 6 | Situace dne | denní scéna stejná pro všechny a výsledek ke sdílení | [situace-dne.html](screens/situace-dne.html) | [6-situace-dne.png](png/6-situace-dne.png) |

## Jak prototyp otevřít

[Hratelnou kavárnu](../index.html) otevřeš přímo v prohlížeči. Z týdenního plánu vede čtvrteční schůzka rovnou do hry s Klárou.

Původních šest návrhů si prohlédneš v [galerii online](https://ste-al.github.io/read-the-room/design/screens/) nebo přes [rozcestník ve staženém repozitáři](screens/index.html). Ukazují vzorová data jednoho týdne. Písma v galerii se načítají z Google Fonts, offline se použije systémové písmo.

## Vizuální styl

| Role | Barva |
| --- | --- |
| Pozadí | `#F4F3F8` |
| Text | `#17162B` |
| Tlumený text | `#5D5A73` |
| Hlavní akce (korálová) | `#D93A26` |
| Druhá strana (levandulová) | `#6D5BD0`, `#4B3BB0`, `#ECE9FB` |
| Tmavé pozadí Druhé strany | `#1C1838` |

Nadpisy jsou v písmu Bricolage Grotesque, text v Inter.

## Soubory

- `screens/` – statické HTML obrazovky a rozcestník `index.html`.
- `png/` – obrázky obrazovek vyrenderované z HTML v Chromu ve dvojnásobném rozlišení (780 × 1688 px).
- `canvas/` – zdroj plátna pro Claude Design (`canvas.json` a artboardy `*.dc.html`). Běhové prostředí `support.js` dodává Claude Design, proto tu není a soubory samy o sobě v prohlížeči nefungují.
