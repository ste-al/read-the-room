# Read the Room · Klapne to?

Vtipný simulátor seznamování, ve kterém zažiješ rande a potom se dozvíš, co si o tobě protějšek doopravdy myslel. Moderní pokračování myšlenky české DOSové hry Playboy (1994): místo sbírání „úlovků“ se učíš rozumět lidem.

## Jak si zahrát

Otevři [hru na GitHub Pages](https://ste-al.github.io/read-the-room/) nebo [index.html](index.html) ve staženém repozitáři. Funguje offline a bez instalace.

Vyber si Kláru, Marka nebo Janu. Ve třech chvílích u stolu volíš záměr a tón, vidíš svou repliku a pak slyšíš odpověď. Cestou domů si nejdřív tipneš, jak se protějšku večer líbil, na stupnici od 1 do 10 (odhad můžeš i přeskočit). Pak otevřeš **Druhou stranu**: vedle svého odhadu uvidíš, jak večer hodnotí protějšek, a u každé chvíle, čeho si všiml, co si myslel a proč. Ukáže se i to, jak se pohnulo pět ukazatelů (pohodlí, jiskra, zábava, porozumění a důvěra) a jaký obecný poznatek z toho plyne, včetně zdroje. Přes **Co kdyby…** porovnáš jinou repliku.

**Situace dne** je každý den jedna krátká scéna, stejná pro všechny: hlasovka odeslaná do špatného chatu, špenát mezi zuby, svatba kamarádky nebo poslední tramvaj. Uděláš tři tahy a uvidíš, jak dopadly. Výsledek můžeš sdílet jako tři barevné čtverce, takže kamarádům neprozradíš svoje tahy. Pak si otevřeš Druhou stranu a projdeš všechny tahy očima druhého. Zatím se střídá deset situací s lidmi od 24 do 61 let, každá nová začíná o půlnoci.

**Týden** je plán sedmi večerů. Ve čtvrtek máš rande s Klárou, Markem nebo Janou, v sobotu svatbu kamarádky. Zbylých pět večerů naplánuješ: večer jen pro sebe, lezení, deskovky, kurz keramiky nebo přesčas. Na začátku řekneš, jestli se dobíjíš spíš o samotě, nebo mezi lidmi. Podle toho tě společnost stojí víc nebo míň sociální baterky. U každého večera vidíš, kolik baterky ti zbude a kolik to stojí. Když týden prožiješ, dozvíš se, jak dopadl, co ti řekli Klára, Lucie nebo kamarádi, a dostaneš poznatek do deníku. Z výsledku týdne pak můžeš rovnou zahrát čtvrteční rande v kavárně. Přijdeš na něj s baterkou, která ti ve čtvrtek zbyla. Když je pod 40 %, protějšek si únavy všimne a v první chvíli u stolu přibude možnost „Přiznat únavu“. Když únavu nepřiznáš, ubere rande trochu jiskry a zábavy.

Poznatky se sbírají v **deníku**, celkem jich je patnáct. Uložit si tam můžeš i konkrétní chvíli z rande. Deník si pamatuje i tvůj poslední odhad u každého protějšku a ukáže, jestli spíš tipuješ níž, nebo výš, než jak večer vnímal protějšek. Poznatek o podcenění najdeš jen tehdy, když si tipneš. Rozehrané rande přežije obnovení stejné karty. Deník si prohlížeč pamatuje i po jejím zavření, pokud povoluje místní úložiště.

Zatím jsou hratelné kavárna, Týden a Situace dne. Město, seznamka a generátor postav jsou součástí dalšího návrhu.

<table>
  <tr>
    <td align="center" width="33%"><img src="design/png/1-tyden.png" alt="Obrazovka Týden" width="250"><br><b>1 Týden</b><br><sub>plán týdne, baterka, peníze a pohoda</sub></td>
    <td align="center" width="33%"><img src="design/png/2-scena.png" alt="Obrazovka Scéna: rande" width="250"><br><b>2 Scéna: rande</b><br><sub>signály, záměr a tón, tvoje replika</sub></td>
    <td align="center" width="33%"><img src="design/png/3-druha-strana.png" alt="Obrazovka Druhá strana" width="250"><br><b>3 Druhá strana</b><br><sub>co si protějšek myslel a proč</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="design/png/4-karta.png" alt="Obrazovka Karta protějšku" width="250"><br><b>4 Karta protějšku</b><br><sub>co o něm víš a jak jistě</sub></td>
    <td align="center"><img src="design/png/5-denik.png" alt="Obrazovka Deník poznatků" width="250"><br><b>5 Deník poznatků</b><br><sub>sbírka karet z Druhých stran</sub></td>
    <td align="center"><img src="design/png/6-situace-dne.png" alt="Obrazovka Situace dne" width="250"><br><b>6 Situace dne</b><br><sub>jedna scéna denně pro všechny</sub></td>
  </tr>
</table>

## Celý návrh hry v kostce

- **Kdo hraješ:** volíš pohlaví, věkovou kategorii od 18 do 65+, orientaci a to, co hledáš. Podle toho se mění protějšky i situace.
- **Protějšky:** každý má vlastní povahu, náladu a minulost a pamatuje si, co jsi řekl. Generátor hlídá, aby kombinace dávaly smysl.
- **Herní smyčka:** plán týdne → setkání → rande → Druhá strana → poznatek do deníku.
- **Druhá strana:** po scéně uvidíš myšlenky protějšku i s vysvětlením z psychologie. Je to jádro hry.
- **Tón:** vtip ze situací, které zná každý, ne ze stereotypů. Souhlas a hranice jsou pravidla hry.
- **Sdílení:** Situace dne stejná pro všechny, kvíz o tobě, roční recap, párty a streamerský režim.
- **Byznys:** Situace dne a první týden zdarma, plná hra jednorázově. Charisma ani myšlenky protějšků se nikdy neprodávají.

## Co je v repozitáři

| Cesta | Obsah |
| --- | --- |
| [index.html](index.html) a [game/](game/) | Hratelná kavárna s rozhovory tří postav, Týden, Situace dne a deník. |
| [docs/navrh-hry.md](docs/navrh-hry.md) | Celý návrh hry: postava, protějšky, herní smyčka, Druhá strana, humor, UI a UX, virální mechaniky, technologie, monetizace, roadmapa a rizika. |
| [docs/playboy-1994-rozbor.md](docs/playboy-1994-rozbor.md) | Rozbor původní hry Playboy: jak fungovala, datový model postav a výherní strategie. |
| [design/](design/) | Návrh šesti hlavních obrazovek: klikací prototyp v HTML, obrázky a zdroj pro Claude Design. |

Galerie původních návrhů běží online na **[ste-al.github.io/read-the-room/design/screens](https://ste-al.github.io/read-the-room/design/screens/)**. Bez internetu ji otevřeš přes [`design/screens/index.html`](design/screens/index.html) ve staženém repozitáři.

Testy herních voleb spustíš z kořene repozitáře příkazem `node --test` (Node.js 18+).

## Živé verze

- [Návrh hry v Claude Docs](https://claude.ai/artifact/VZ4ijThtQmVSuEZFG4yuTi)
- [Obrazovky na plátně Claude Design](https://claude.ai/artifact/TUB558gQU1xwu2Q1yMJzJZ)

Odkazy otevře jen ten, s kým je autor nasdílí. Soubory v repozitáři jsou export k 29. 11. 2026.

## English summary

*Read the Room* is a playable prototype for a funny but realistic dating sim. After every date you see what the other person was actually thinking and why, explained with findings from psychology, so players learn to read people better in real life. The full design envisions players of any gender, age group (18 to 65+) and orientation meeting procedurally generated partners with their own personality, mood and history. The idea updates the 1994 Czech DOS game *Playboy*, swapping its "collect them all" goal for understanding people. Open `index.html` to play the offline café prototype in Czech. Three different dates respond to your choices and remember the conversation. After each date you can explore another reply and keep moments in a local journal. A week planner lets you spend seven evenings around a date and a wedding, with a social battery that drains faster for people who recharge alone. The Thursday date can then be played in the café with the battery you have left, and a tired arrival changes its first moment. The repository also includes the design documents and the original six screen mockups.
