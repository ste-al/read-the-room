# Klapne to? — návrh moderní hry o seznamování

*29. 11. 2026 · Štefan*

> Export živého návrhu z Claude Docs (revize 464). Původní interaktivní diagramy jsou tu převedené do Mermaid.

## Shrnutí

„Klapne to?“ je vtipný simulátor seznamování, ve kterém zažiješ rande a potom se dozvíš, co si o tobě protějšek doopravdy myslel.

- **Žánr:** životní simulace s interaktivním příběhem, sezení po 5 až 15 minutách.
- **Platformy:** hlavně mobil (iOS, Android), dále PC a Nintendo Switch se sdíleným postupem.
- **Pro koho:** dospělí 18+, kteří se chtějí bavit, a lidé, kterým jsou ostatní záhadou: introverti, lidé po rozchodu, unavení ze seznamek.
- **Kdo hraješ:** volíš pohlaví, věkovou kategorii od 18 do 65+, orientaci a to, co hledáš.
- **Čím se liší:** každý protějšek má vlastní povahu, náladu a minulost. Po scéně uvidíš jeho myšlenky i s vysvětlením z psychologie.
- **Název:** pracovně „Klapne to?“, anglicky „Read the Room“. Původní jméno Playboy použít nejde, je to ochranná známka.

## Smysl původního Playboye (1994)

Playboy chtěl být trenažérem. Autor v úvodu píše, že se na něm člověk nenaučí řídit, ale pochopí, jak věci fungují, a že „mladí nezkušení chlapci se mohou v ledačem poučit“. Tvůj záměr je tedy stejný jako autorův; hra ho tehdejšími prostředky naplnila jen napůl.

### Co uměl dobře

- **Lidé jsou různí.** Každá z 32 dívek měla 13 vlastností a na každou platilo něco jiného.
- **Vztah je péče, ne trofej.** Body chodily jen za přítelkyně, o které ses staral; zanedbaná odešla.
- **Přetížení se nevyplácí.** Kolem 12 vztahů se harém rozpadal a šest „zničených životů“ znamenalo konec hry.
- **Činy mají následky.** Nemoci, žárlivost, prozrazené lži, bankrot i duševní pohoda.
- **Humor z obyčejného života.** Suchý vypravěč a hlášky typu „Srabe!!! – Poznámka autora“.

### Co zestárlo

- **Lidé jako sbírka.** Skóre bylo počet přítelkyň krát dny; měřila se kvantita, ne kvalita.
- **Manipulace místo komunikace.** Jádrem byly finty a tajení. Upřímnost neměla žádnou mechaniku.
- **Žádný souhlas.** Menu návštěvy nabízelo „Znásilnění“ jako běžnou volbu a převlečený muž sloužil jako trestající pointa.
- **Lidé jako tabulka.** Hra nikdy nevysvětlila, proč něco zabralo. Hráči proto místo porozumění ukládali a zkoušeli znovu.
- **Jediná perspektiva.** Vždy jsi hrál mladého heterosexuálního muže.

### Co z toho plyne

Nová hra si ponechá systémovou hloubku, humor a následky, ale cíl změní z „kolik“ na „jak dobře“. Přidá, co originálu chybělo nejvíc: vysvětlení. Ze „zkus a nahraj“ se tak stane „pochop a zkus jinak“.

## Vize a pilíře

Cílem je hra, po které lidem rozumíš o kus líp a celou dobu se u toho směješ. Nese ji pět pilířů a tři základy.

**Pět pilířů a tři základy nesou jeden cíl**

```mermaid
flowchart TB
    cil["<b>Cíl:</b> rozumět lidem o kus líp a celou dobu se bavit"]
    p1["<b>Každý je jiný</b><br/>povaha, nálada<br/>i minulost se<br/>rodí při každé<br/>hře znovu"]
    p2["<b>Vtip z pravdy</b><br/>trapasy, které<br/>zná každý,<br/>ne stereotypy"]
    p3["<b>Druhá strana</b><br/>myšlenky<br/>protějšku až<br/>po scéně,<br/>i s důvodem"]
    p4["<b>Respekt</b><br/>souhlas,<br/>hranice a<br/>upřímnost jsou<br/>pravidla hry"]
    p5["<b>5 minut denně</b><br/>krátká sezení,<br/>dlouhý příběh,<br/>žádný grind"]
    zaklady["<b>Tři základy</b><br/>ověřená psychologie<br/>všechna pohlaví, věky a orientace<br/>férový byznys"]
    cil --- p1 & p2 & p3 & p4 & p5
    p1 & p2 & p3 & p4 & p5 --- zaklady
    classDef hlavni fill:#ECE9FB,stroke:#6D5BD0,stroke-width:2px,color:#17162B
    class cil hlavni
```

Nápad, který nepodpírá aspoň jeden pilíř, do hry nepatří.

## Kdo jsi: tvorba postavy

Hráč si v první minutě poskládá sám sebe. Volby určí, koho potká, jaké situace zažije a kde ho to bude bolet.

| Volba | Možnosti | Co mění ve hře |
| --- | --- | --- |
| Pohlaví | žena, muž, nebinární; vlastní zájmena | oslovení, očekávání okolí, některé situace (kdo „má“ platit) |
| Věk | 18–24, 25–34, 35–49, 50–64, 65+ | místa, starosti, humor a věkové rozpětí protějšků |
| Orientace | hetero, gay, lesba, bi a pan, asexuální spektrum, „zatím nevím“ | kdo z lidí ve městě přichází v úvahu; „zatím nevím“ je vlastní příběh objevování |
| Co hledáš | vážný vztah, nezávazně a upřímně, otevřený vztah, přátelství, nevím | cíl kapitoly a měřítko úspěchu; nesoulad cílů je realistický zdroj konfliktů |
| Povaha | kvíz o 8 otázkách: pět rysů osobnosti a styl vazby | silné stránky i limity; introvertovi se rychleji vybíjí sociální baterka, zato vede hlubší rozhovory |
| Život | práce nebo studium, bydlení, peníze, koníčky, děti, mazlíček, město nebo vesnice | čas, energie, rozpočet a náhodné události |

- **Jen dospělí.** Všechny postavy mají 18+, věk protějšků odpovídá realistickým preferencím dané kategorie.
- **Vzhled je kosmetika, ne statistika.** Místo čísla „atraktivita“ rozhoduje sebevědomí, upravenost, energie a shoda vkusu.
- **Nový život.** Po dohrání můžeš zkusit jinou identitu, třeba 45letou rozvedenou ženu s dětmi. Hra tím učí dívat se na věci očima druhých.

## Protějšky: každý jiný, každý soudržný

Každý člověk ve hře vzniká z osmi vrstev, které na sebe navazují. Už pět rysů osobnosti v pěti úrovních, čtyři styly vazby a tři hlavní hodnoty z deseti dají 1,5 milionu kombinací. Zájmy, nálada a minulost je dál rozrůzní.

| Vrstva | Co obsahuje | Jak se projeví ve hře |
| --- | --- | --- |
| Temperament | otevřenost, svědomitost, extraverze, přívětivost, emoční stabilita | tempo rozhovoru, chuť na nové věci, dochvilnost, citlivost na stres |
| Styl vazby | jistý, úzkostný, vyhýbavý, ustrašený | jak rychle odepisuje, co udělá po hádce, jestli se stáhne, když se sbližujete |
| Hodnoty | rodina, svoboda, bezpečí, dobrodružství, tradice, úspěch, pomoc druhým a další | dlouhodobá shoda; dealbreakery jako děti, víra nebo stěhování |
| Humor | laskavý, ironický, sebeironický, černý, slovní hříčky; co mu vadí | čemu se směje a čím ho urazíš |
| Komunikace | přímá nebo nepřímá, potřeba ticha, rychlost odpovědí, emoji, hlasovky | jak čteš zprávy a co znamená ticho |
| Potřeby a spouštěče | co ho uklidní, co rozhodí, téma, o kterém mluví hodiny | kde zabodovat a kde šlápnout vedle |
| Momentální stav | nálada, energie, stres, hlad, den v týdnu, čerstvý rozchod | stejný tah funguje v pondělí jinak než v pátek |
| Příběh a okolí | minulost, ex, rodina, kamarádi, sny, tajemství | odkrývá se postupně; kamarádi o tobě mluví |

- **Soudržnost.** Generátor hlídá, aby kombinace dávaly smysl a člověk se za týden choval stejně jako dnes. Úzkostný extrovert píše jinak než úzkostný introvert.
- **Paměť.** Protějšek si pamatuje, co jsi řekl. Za měsíc ti připomene, že jsi sliboval naučit se vařit. Zvážit, zda a nakolik lze paměť zobrazit.
- **Odkrývání.** Vlastnosti nevidíš hned. Karta člověka ukazuje jen to, co ses dozvěděl, i s mírou jistoty („asi introvert“).
- **Proměna.** Lidé se v čase mění: nová práce, terapie, smutek, nová láska.
- **Červené vlajky.** Někteří lidé mají realisticky nezdravé vzorce, třeba žárlivé kontrolování nebo zahlcování náklonností. Hra učí, jak je včas poznat a odejít.

## Herní smyčka

Hraje se po týdnech. Naplánuješ čas a energii, potkáš lidi, z rozhovorů jsou rande a po každé důležité scéně se podíváš na druhou stranu.

**Každý týden: zažiješ, pochopíš, zkusíš jinak**

```mermaid
flowchart LR
    plan["<b>Plán týdne</b><br/>čas, energie,<br/>peníze"]
    setkani["<b>Setkání</b><br/>místa, seznamka,<br/>kamarádi"]
    rande["<b>Rande</b><br/>záměr a tón,<br/>čtení signálů"]
    druha["<b>Druhá strana</b><br/>myšlenky<br/>protějšku a proč"]
    poznatek["<b>Poznatek</b><br/>karta do<br/>deníku"]
    vztah["<b>Vztah se mění</b><br/>bydlení, hádky,<br/>rozchod, svatba"]
    denik["<b>Životní deník</b><br/>konec kapitoly,<br/>recap ke sdílení"]
    plan --> setkani --> rande --> druha --> poznatek
    poznatek -->|další týden| plan
    rande -->|když to klapne| vztah
    vztah -->|životní událost| denik
    classDef hlavni fill:#ECE9FB,stroke:#6D5BD0,stroke-width:2px,color:#17162B
    class druha hlavni
```

Smyčka se točí každý týden; vztah a kapitola se mezitím posouvají vlastním tempem.

- **Zdroje.** Čas (dny a večery), sociální baterka (introvertovi se vybíjí rychleji a dobíjí se o samotě), peníze a pohoda. Kdo vynechá spánek, kamarády a koníčky, vyhoří.
- **Místa.** Kavárna, lezecká stěna, tančírna, deskovky, dobrovolnictví, firemní večírek, svatba kamarádky, chata, festival, seznamka a plovárna jako pocta originálu. Kdo kde je, závisí na tvém věku a orientaci.
- **Cíle místo skóre.** Na začátku kapitoly si vybereš cíl: najít partnera na dlouho, užít si nezávazně a poctivě, zvládnout život po rozchodu, nebo najít sám sebe.
- **Konce.** Žádný konec hry za počet partnerů. Kapitola končí životní událostí, třeba stěhováním, svatbou, rozchodem nebo uplynulým rokem.
- **Životní deník.** Na konci kapitoly shrne nejhlubší rozhovor, nejlepší trapas a lidi, kterým jsi zlepšil den.
- **Následky.** Lidé ve městě se znají a mluví spolu, takže pověst jde s tebou. Dál se počítají pohoda, peníze a vztahy s kamarády.
- **Víc partnerů jen poctivě.** Otevřený vztah vyžaduje souhlas všech. Tajné souběžné vztahy realisticky bolí a dřív nebo později prasknou.

## Rozhovor a rande

Místo fint volíš záměr a tón. Hra z nich složí repliku a protějšek reaguje podle své povahy, nálady a toho, co spolu máte za sebou.

| Záměr | Příklad | Kdy zabírá | Riziko |
| --- | --- | --- | --- |
| Zeptat se | otevřená otázka, doptat se na detail | skoro vždy, nejvíc doptávání | výslech bez sdílení |
| Sdílet | historka, názor, něco osobního | když odpovídá míře, ve které sdílí on | moc brzy moc hluboko |
| Pobavit | vtip, škádlení, sebeironie | když sedí jeho humoru | škádlení u urážlivých |
| Ocenit | konkrétní věc, kterou udělal nebo řekl | konkrétní víc než obecné | vzhled příliš brzy |
| Naslouchat | shrnout, uznat pocit, nechat ticho | když je ve stresu nebo vypráví | radit, když nechce rady |
| Navrhnout | další schůzka, změna místa, procházka | když signály stoupají | předčasně |
| Přiblížit se | dotek, polibek, pozvání | jen se souhlasem | přehlédnuté „ne“ ukončí scénu |
| Odejít hezky | ukončit včas, poděkovat, navrhnout příště | konec si pamatuje nejvíc | utahaný konec |

### Tóny a volný text

Každý záměr jde říct vřele, vtipně, upřímně, odvážně nebo opatrně. V pokročilém režimu napíšeš repliku sám a hra ji převede na záměr a tón.

### Čtení signálů

- **Signály jako v životě.** Kam se dívá, jak dlouze odpovídá, jestli se ptá zpátky, jestli odložil telefon, jestli se směje očima, nebo jen zdvořile.
- **Signály mají šum.** Zívnutí může být nuda i noční služba. Proto existuje Druhá strana.
- **Obtížnost.** Od Titulků emocí, které signál vysvětlí, po Realitu, kde vidíš jen to, co bys viděl sám.
- **Pět ukazatelů místo jedné „zamilovanosti“.** Pohodlí, Jiskra, Zábava, Porozumění a Důvěra. Každý člověk je váží jinak a hráč je uvidí až v Druhé straně.

### Souhlas a hranice

- **Každé přiblížení je otázka.** Protějšek odpovídá slovy i signály. Zeptat se nahlas („Můžu tě políbit?“) je plný tah a často ten nejpřitažlivější.
- **„Ne“ není herní překážka.** Kdo ho přejde, tomu scéna skončí, protějšek odejde a pověst to nese dál. Tady hra nevtipkuje. Při nejasných signálech se můžeš zeptat. Vyslovené „ne“ platí i po odhalení myšlenek v Druhé straně.
- **Sex je mimo obraz.** Realistické jsou rozhovory okolo: ochrana, testy, očekávání, ráno potom.
- **Hranice má i hráč.** Protějšek je může zkoušet a hra odmění, když si je ohlídáš. Zvážit, zda povolit v nižších obtížnostech funkci Zpět – vrácení posledního kroku.

## Druhá strana: myšlenky protějšku

Druhá strana je jádro hry. Po důležité scéně uvidíš, co si protějšek v jednotlivých chvílích myslel, proč reagoval právě tak a jaký obecný princip za tím stojí.

### Kdy se odkryje

- **Po rande**, cestou domů nebo ráno. To je hlavní dávka.
- **Po vyřešeném nedorozumění:** „Víš, co jsem si tehdy myslela?“
- **Po rozchodu** jako výstupní rozhovor, nejcennější a nejbolavější.
- **K výročí** jako vzpomínka na první rande jeho očima.
- **Nikdy uprostřed scény.** Signály musíš číst sám, jinak by ses nic nenaučil.
- **Hlubší myšlenky až s důvěrou.** Protějšek ti je časem řekne sám, takže odhalení dává smysl i v příběhu.

### Z čeho se karta skládá

1. Co jsi udělal: tvoje replika nebo čin.
2. Co viděl: signály, které zachytil on (a ty možná ne).
3. Co si myslel: vnitřní monolog, lidský a často vtipný.
4. Proč: konkrétní příčina z jeho povahy, nálady nebo minulosti.
5. Poznatek: obecný princip, odkud pochází a jak ho použít v životě.

Vysvětlení vzniká ze skutečných příčin, kterými se postava ve hře řídila. Co ti hra řekne, je tedy pravda o tom rozhodnutí, ne dodatečná historka.

### Proti stereotypům

Kdo chce rozumět ženám, porozumí jim nejlíp tak, že je přestane číst jako skupinu a začne číst konkrétního člověka. Na tom hra stojí.

- Karty popisují konkrétního člověka a obecný princip, nikdy „ženy chtějí X“ nebo „muži jsou Y“. Psychologické rozdíly mezi pohlavími jsou podle přehledu 46 metaanalýz většinou nulové nebo malé.
- Statistika „Jak to dopadlo u ostatních“ ukáže stejný tah u lidí s podobnou povahou jako rozložení, ne jako pravidlo.
- Populární mýty dostávají vlastní karty. Například pět „jazyků lásky“ přehled studií z roku 2024 nepotvrdil.

### Co si odnese introvert do života

- **Lidé tě mají radši, než si myslíš.** Po rozhovoru soustavně podceňujeme, jak moc jsme se líbili. Hra ti ukáže tvůj odhad vedle skutečné myšlenky.
- **Doptávej se.** Kdo se ptá a hlavně doptává, je oblíbenější. Je to dovednost, ne talent.
- **Ticho není verdikt.** Krátká odpověď může znamenat únavu, stres nebo vyhýbavý styl vazby. Karty učí rozlišit kontext.
- **Konec platí dvakrát.** Lidé si pamatují hlavně vrchol a konec, takže hezký odchod zachrání nervózní začátek.
- **Ptát se na souhlas je normální.** A často přitažlivé.
- **Odmítnutí je informace, ne rozsudek.** Druhá strana ukáže, že „ne“ mělo důvod, který s tebou často nesouvisí.

### Nástroje učení

- **Co kdyby:** přehraješ klíčový moment jinak a uvidíš jinou reakci i myšlenky. Z původního ukládání a nahrávání je nástroj učení: v příběhu omezený, v tréninku neomezený.
- **Výměna rolí:** odehraješ stejné rande za protějšek a tvoje původní volby hraje počítač.
- **Deník poznatků:** sbírka karet se zdroji a tipy do života.
- **Titulky emocí:** pro začátečníky a neurodivergentní hráče; dají se kdykoli vypnout.

Hra není terapie. U těžkých témat, jako je násilí ve vztahu nebo krize, odkáže na odbornou pomoc.

## Ukázka hraní

Tomáš (29, introvert, hledá vážný vztah) má první rande z aplikace s Klárou (31, učitelka, extrovertka, jistý styl vazby, ironický humor). Je čtvrtek 18:10 a ona přichází o deset minut později.

**Klára:** „Promiň, třídní schůzky. Jeden tatínek mi vysvětloval, že jeho syn není líný, jen energeticky úsporný.“

**Signály:** směje se vlastnímu vtipu, oči má unavené, telefon pořád drží v ruce.

**Tvoje volby:**

- Pobavit, ironicky: „Tak to je můj vzor.“
- Zeptat se, vřele: „To zní jako dlouhý den. Jak se po něm dobíjíš?“
- Ocenit, opatrně: „Hlavně že jsi dorazila.“

Tomáš zvolí otázku. Klára: „Kafe a ironie. Tak to jsi trefil obojí.“ Telefon zmizí v kabelce. Později Tomáš zavtipkuje o učitelích a dvou měsících prázdnin a nejistě se u toho zasměje.

### Druhá strana, cestou domů

| Moment | Co si Klára myslela | Proč | Poznatek |
| --- | --- | --- | --- |
| Otázka po pozdním příchodu | „Čekala jsem výčitku. Místo toho se zeptal na mě. Telefon jsem schovala, přestal mě zajímat.“ | je ve stresu, dnes potřebuje víc Pohodlí než Jiskry | doptávání zvyšuje sympatie |
| Vtip o prázdninách | „Slyšela jsem ho stokrát. Ale jak se u toho nejistě zasmál, bylo to vlastně roztomilé.“ | má ráda lidi, kteří se neberou vážně | drobný trapas polidští (pratfall efekt) |
| Rozloučení | „Řekl: ‚Rád bych tě viděl znovu. Slibuju, bez vtipů o prázdninách.‘ To mi zůstalo v hlavě.“ | konec přebil nervózní začátek | pravidlo vrcholu a konce |

Tomáš rande odhadl na 5 z 10, Klára by mu dala 8. Do deníku se uloží karta „Lidé tě mají radši, než si myslíš“.

### Stejný tah, tři různí lidé

Otázka „To zní jako dlouhý den. Jak se po něm dobíjíš?“ dopadne u tří lidí ze tří různých her takto:

| Kdo | Reakce | Co si myslí |
| --- | --- | --- |
| Klára, 31, extrovertka, jistý styl vazby, ve stresu | uleví se jí a začne vyprávět | „Konečně někdo, kdo se ptá.“ |
| Marek, 34, introvert, vyhýbavý styl vazby | „Spánkem.“ a změní téma | „Na první rande moc osobní. Ale milé, příště mu řeknu víc.“ |
| Jana, 52, extrovertka, právě povýšená | „Dlouhý? Byl skvělý!“ a deset minut vypráví | „Ten se umí ptát. Musím se zeptat i já jeho.“ |

Ani jedna reakce není chyba hráče. Marek neodmítá, jen potřebuje čas, a právě to by bez Druhé strany hráč nepoznal.

## Humor a realismus

Hra je vtipná proto, že je pravdivá. Humor vzniká ze situací, které zná každý, a z toho, jak rozdílně je lidé prožívají.

### Odkud se bere vtip

- **Telefon:** autokorekt, „píše…“, které zmizí, omylem lajknutá fotka stará šest let, hlasovka poslaná do špatného chatu.
- **Rande:** kdo platí, špenát mezi zuby, pes, který si vybere tvé koleno, ex potkaný v IKEA.
- **Rodina a kamarádi:** máma volá uprostřed rande, kamarádka „náhodou“ sedí u vedlejšího stolu, Vánoce u jeho rodičů, svíčková jako zkouška.
- **Česká specifika:** chata, hospoda, tramvaj, „kafe, nebo pivo?“, sousedé, poslední spoj domů.
- **Věkové kategorie:** koleje a spolubydlící (18–24), hypotéka a svatby kamarádů (25–34), děti, ex a „kdy jindy“ (35–49), vnoučata a digitální trapasy (50+).

### Pravidla tónu

- **Smějeme se situacím, ne skupinám lidí.** Žádný stereotyp jako pointa a žádný „převlečený chlap“ jako trest.
- **Postavy mají vlastní humor.** Tvůj vtip nemusí zabrat a Druhá strana řekne proč: „Vtip o tchyních byl fajn, jenže ona se stará o mámu po mrtvici.“
- **Vážné chvíle zůstávají vážné.** Smutek, odmítnutí a rozchod mají svůj prostor. Humor přijde až potom, jako v životě.

### Vypravěč

Suchý komentátor v duchu původní hry („Poznámka autora: Srabe!!!“), jen laskavější. Kdo ho nechce, vypne ho.

## UI a UX

Hraje se jednou rukou na výšku. Rozhovor vypadá jako chat ve známé aplikaci, scéna jako ilustrovaný komiks a každá obrazovka má jeden hlavní úkon.

| Obrazovka | Co na ní hráč dělá | Klíčový prvek |
| --- | --- | --- |
| Týden | plánuje večery přetahováním do kalendáře | energie, peníze a pohoda na jedné liště |
| Město | vybírá místo | místa svítí podle toho, kdo tam dnes je |
| Scéna | vede rozhovor | ilustrace, bubliny a kolo záměrů a tónů |
| Telefon | píše zprávy, swipuje na seznamce | „píše…“, přečteno, hlasovky, parodie seznamky |
| Druhá strana | prochází myšlenky protějšku | karty jako příběhy na sociálních sítích, poznatek na konci |
| Lidé | prohlíží karty známých | co víš a s jakou jistotou, společná historie |
| Deník poznatků | sbírá a čte karty | zdroje, tipy do života, statistiky komunity |
| Životní deník | uzavírá kapitolu | shrnutí ke sdílení |

### První tři minuty

1. Kvíz o tobě: 8 otázek za 60 sekund, výsledek jde rovnou sdílet.
2. Narozeniny kamaráda: první setkání a tři repliky.
3. Cestou domů první Druhá strana. To je „aha“ moment celé hry.
4. Kalendář prvního týdne.

### Vzhled a zvuk

- **Ručně kreslený 2D styl** s procedurálními postavami: různé postavy, věk, styl oblékání i postižení.
- **Mikroanimace nesou signály:** pohled, ramena, ruce, telefon. Signál nikdy nenese jen barva.
- **Hudba podle nálady scény** a jemné zvuky, když se něco změní. Možnost snadno zvuky zakázat.

### Přístupnost a bezpečí

- Titulky emocí, velikost písma, písmo pro dyslektiky, podpora čtečky obrazovky, palety pro barvoslepé.
- Žádné časovače ve výchozím nastavení; režim Realita volitelně přidá čas na odpověď.
- Filtry obsahu: verze bez sexuálního obsahu, upozornění na těžká témata.
- Pauza kdykoli. Vztahy na hráče počkají a za neaktivitu nikdo netrestá.

## Virální mechaniky

Hra se šíří tím, co lidé stejně rádi sdílejí: srovnání s kamarády, vtipné momenty a pocit „tohle jsem přesně já“.

| Mechanika | Co hráč dělá | Proč to sdílí |
| --- | --- | --- |
| Situace dne | každý den jedna krátká scéna, stejná pro všechny, tři tahy | výsledek jako mřížka symbolů bez spoileru, podobně jako Wordle |
| Kvíz o tobě | 8 otázek při startu | karta typu „Jsi úzkostný romantik s laskavým humorem“ |
| Recap | týdenní a roční shrnutí | „Tvůj rok v lásce“: největší trapas, nejlepší tah, nejčastěji špatně přečtený signál |
| Sdílený protějšek | pošle kód vygenerovaného člověka | „Zkus dostat druhé rande s mojí Klárou“ a srovnejte Druhé strany |
| Klip z Druhé strany | 15sekundové video na výšku | moment „co si o mně myslela“, dělaný pro TikTok a Reels |
| Kamarád ve hře | pozve přítele, jeho kvíz z něj udělá postavu | kamarádi se objeví ve městě a radí ti |
| Párty režim | přátelé hlasují o dalším tahu z telefonů | společný večer, smích nad volbami ostatních |
| Streamerský režim | chat hlasuje, odhalení přijde se zpožděním | obsah pro Twitch a YouTube |
| Co udělali ostatní | po scéně vidí procenta voleb komunity | srovnání a úleva, že není jediný |

- **Vše jen dobrovolně.** Sdílí se jen herní obsah, nikdy skutečná jména, fotky nebo konverzace.
- **Žádné žebříčky počtu partnerů.** To je poučení z originálu. Žebříčky jen za věci, které nikoho neponížují, třeba nejlepší omluva týdne podle hlasování komunity.

## Další vylepšení a nápady

Nejsilnější dva nápady pro další růst jsou párový režim a dlouhá hra. Ostatní hru prohloubí nebo rozšíří publikum.

### Hratelnost

- **Párový režim:** dva hráči hrají tentýž pár a každý vidí jen své myšlenky. Na konci přijde společná Druhá strana. Hra na rande doma.
- **Dlouhá hra:** společné bydlení, nádobí, dovolená, děti, rozvod. Hádky se řídí takzvanými čtyřmi jezdci podle Gottmana (kritika, pohrdání, obrana a uzavření se) a opravnými pokusy.
- **Rozchod jako dovednost:** jak se rozejít slušně. Ex zůstává ve městě jako postava.
- **Přátelé a rodina naplno:** kamarádství je stejně důležité jako romantika a partner tě soudí i podle kamarádů.
- **Životní události:** ztráta práce, stěhování, nemoc rodiče, smutek. Realisticky a citlivě.
- **Péče o sebe:** terapie, sport, spánek a koníčky mají viditelný vliv na náladu a sebevědomí.
- **Seznamky jako minihra:** psaní profilu, fotky, klišé v popisku, ghosting, únava ze swipování.
- **Minihry na rande:** společné vaření, karaoke, deskovka, skládání nábytku jako zátěžový test vztahu.
- **Sezónní události:** Valentýn, Silvestr, 1. máj pod rozkvetlou třešní, festivaly.

### Učení

- **Hlasový režim:** odpovídáš nahlas. Trénink pro introverty, kteří chtějí mluvit, ne klikat. Vždy volitelné.
- **Malé rozhovory mimo romantiku:** kolegové, sousedé, kadeřník. Sociální jistota obecně.
- **Mýty proti vědě:** vtipné karty, které boří populární mýty, třeba „protiklady se přitahují“.
- **Výzvy do života:** dobrovolné, malé a bezpečné úkoly typu „zeptej se kolegy na víkend a doptej se na detail“.

### Komunita a pocta originálu

- **Editor postav a scénářů:** pocta původnímu Editoru dívek za 100 Kč, dnes jako sdílená dílna s moderací.
- **Retro režim 1994:** skrytý vzhled šedých DOSových oken s červenými zkratkami a hláškami původního vypravěče. Mezi českými retro fanoušky se rozšíří sám.
- **Lokalizace podle kultury:** pravidla seznamování se liší, třeba kdo platí nebo jak rychle odepsat. Každá země dostane vlastní nastavení, ne jen překlad. Začne se Českem, Slovenskem, Polskem a USA, později Čínou a Japonskem.

## Technologie a psychologický základ

O výsledku každé scény rozhoduje deterministické simulační jádro. Jazyková AI je volitelná a dopisuje repliky a myšlenky, takže hra je soudržná, testovatelná a vysvětlení jsou pravdivá.

### Architektura

1. **Simulační jádro:** vlastnosti a stavy postav, paměť a pravidla reakcí. Rozhoduje o výsledku a zapisuje jeho příčiny.
2. **Vypravěčská vrstva:** ručně psané scény a šablony, volitelně jazykový model pro volný text a variace replik. O výsledku nikdy nerozhoduje.
3. **Druhá strana:** skládá se z protokolu příčin v jádru, takže vysvětlení odpovídá tomu, co se ve hře opravdu stalo.
4. **Bezpečnost:** filtry obsahu, žádný explicitní obsah, ochrana proti tréninku manipulace.
5. **Offline:** jádro a šablony fungují i bez AI. AI je bonus, ne podmínka.

### Psychologický základ

| Princip | Co říká výzkum | Kde je ve hře |
| --- | --- | --- |
| [Doptávání (Huang a kol., 2017)](https://doi.org/10.1037/pspi0000097) | při rychlém seznamování účastníci častěji uvedli, že by se znovu setkali s člověkem, který se víc doptával | tah Zeptat se, karta „Doptávej se“ |
| [Liking gap (Boothby a kol., 2018)](https://journals.sagepub.com/doi/abs/10.1177/0956797618783714) | po rozhovoru lidé podceňují, jak moc se líbili | tvůj odhad vedle Druhé strany |
| [Vzájemný zájem (Eastwick a kol., 2007)](https://doi.org/10.1111/j.1467-9280.2007.01897.x) | při rychlém seznamování lidé častěji opětovali zájem, který patřil právě jim; kdo stál o každého, budil zájem méně | tah Navrhnout další setkání, karta „Zájem se vrací“ |
| [Spotlight efekt (Gilovich a kol., 2000)](https://doi.org/10.1037/0022-3514.78.2.211) | studenti v trapném tričku čekali, že si ho všimne asi polovina lidí v místnosti; říct, kdo je na tričku, dokázala zhruba čtvrtina | Situace dne, karta „Na trapas nesvítí reflektor“ |
| [Lež a důvěra (Schweitzer a kol., 2006)](https://doi.org/10.1016/j.obhdp.2006.05.005) | v ekonomické hře se důvěra po nespolehlivém chování obnovila, po lži se nevrátila úplně ani po omluvě a slibu | Situace dne, karta „Malá lež váží víc než chyba“ |
| [Výzvy ke kontaktu (Gottman)](https://www.gottman.com/blog/an-introduction-to-emotional-bids-and-trust/) | novomanželé, kteří spolu po šesti letech zůstali, v laboratoři reagovali na výzvy partnera v 86 % případů, rozvedení ve 33 % | dlouhá hra, každodenní drobnosti |
| [Podobnost a přitažlivost (Montoya a kol., 2008)](https://doi.org/10.1177/0265407508096700) | podobnost souvisí s přitažlivostí; v trvalých vztazích hlavně ta vnímaná | hodnoty a dlouhodobá shoda |
| [Podobnost pohlaví (Hyde, 2005)](https://pubmed.ncbi.nlm.nih.gov/16173891/) | přehled 46 metaanalýz: většina psychologických rozdílů mezi pohlavími je nulová nebo malá | žádná pravidla podle pohlaví, jen podle osobnosti |
| [Jazyky lásky (Impett a kol., 2024)](https://journals.sagepub.com/doi/10.1177/09637214231217663) | hlavní tvrzení teorie výzkum nepotvrzuje | karta Mýty proti vědě |
| Pět velkých rysů osobnosti | ustálený model osobnosti | temperament postav |
| Styly vazby u dospělých | jistý, úzkostný a vyhýbavý vzorec v blízkých vztazích | psaní zpráv, blízkost a odstup |
| Pravidlo vrcholu a konce, pratfall efekt | klasické poznatky o paměti a dojmu | váha konce rande, karty po trapasech |

Řádky bez odkazu jsou učebnicové modely; konkrétní studie k nim doplní odborná rada.

### Odborná rada a testování

- Psycholog vztahů, sexuolog, odborník na LGBTQ+ témata a scénárista s citem pro humor.
- Testy s různými hráči: věk, orientace, introverti i extroverti, neurodivergentní hráči.
- Anonymní data se souhlasem ukážou, které tahy fungují u jakých povah, a pomohou ladit simulaci.

## Monetizace, etika a věkové hodnocení

Hra se platí jednou a rozšiřuje se placenými kapitolami. Úspěch u protějšků si nikdy nekoupíš.

- **Model:** Situace dne a první týden zdarma, plná hra jednorázově, pak rozšíření (životní etapy, města, sezónní balíčky) a kosmetika.
- **Nikdy na prodej:** charisma, odemčení myšlenek, rychlejší vztahy ani loot boxy. Druhá strana se získává hraním.
- **Bez temných vzorců:** žádné tresty za pauzu, žádné série, které nutí hrát, žádné umělé čekání za peníze.
- **Věkové hodnocení:** cíl PEGI 16 (romantika, naznačená sexualita, alkohol, vulgarismy). Všechny postavy jsou dospělé a věk se ověřuje podle pravidel obchodů.
- **Soukromí:** kvíz ani hra nepotřebují skutečná data. AI funkce jsou volitelné, hlas se neukládá a telemetrie je anonymní a se souhlasem.
- **Proti zneužití:** manipulativní tahy mají realistické dlouhodobé náklady, protějšky neupřímnost poznají a Druhá strana ji pojmenuje. Finta, která funguje na každého, ve hře není, protože neexistuje ani v životě.
- **Odpovědnost:** hra jasně říká, že není terapie, a u těžkých témat odkazuje na pomoc.

## MVP, roadmapa, metriky a rizika

Nejdřív je potřeba ověřit, že Druhá strana baví a něco naučí. Město, seznamka a dlouhé vztahy přijdou až potom.

**Nejdřív ověřit Druhou stranu, pak teprve stavět svět**

```mermaid
flowchart LR
    proto["<b>Prototyp</b><br/>1 scéna v kavárně,<br/>3 protějšky,<br/>Druhá strana"]
    mvp["<b>MVP</b><br/>Praha a 8 míst,<br/>všechny identity,<br/>deník, Situace dne"]
    v1["<b>Verze 1.0</b><br/>seznamka a<br/>dlouhé vztahy,<br/>kamarádi, recap"]
    live["<b>Živá hra</b><br/>párový a párty<br/>režim, streamy,<br/>editor, retro režim"]
    proto -->|"◆ brána: hráči pochopí<br/>reakci a hrají dál"| mvp
    mvp -->|"◆ brána: hráči se vrací<br/>a sdílejí Situaci dne"| v1
    v1 -->|"◆ brána: hráči rozumí<br/>lidem líp, dobré recenze"| live
    classDef hlavni fill:#ECE9FB,stroke:#6D5BD0,stroke-width:2px,color:#17162B
    class proto hlavni
```

Každá brána je rozhodnutí: když ji hra nesplní, další fáze nezačíná a mění se návrh.

### Metriky úspěchu

- **Zábava:** retence po 1, 7 a 30 dnech, délka sezení, dohrané kapitoly.
- **Šíření:** podíl sdílených Situací dne a klipů, kolik nových hráčů přivede jedna pozvánka.
- **Učení:** test čtení signálů ve videoscénách před hraním a po něm, sebehodnocení „rozumím lidem líp“, počet otevřených karet.
- **Bezpečí:** hlášení obsahu a zpětná vazba od LGBTQ+, starších a neurodivergentních hráčů.

### Rizika

| Riziko | Dopad | Opatření |
| --- | --- | --- |
| Stereotypy | hra by učila „ženy jsou X“ | pravidla podle osobnosti, ne pohlaví; odborná rada; citlivostní čtení scénářů |
| Trénink manipulace | poškození lidí i pověsti hry | manipulace má náklady, Druhá strana ji pojmenuje, univerzální finty neexistují |
| AI napíše nevhodnou nebo nesoudržnou věc | ztráta důvěry, hodnocení | jádro rozhoduje, AI jen text; filtry; klíčové scény psané ručně |
| Příliš mnoho poučování | nuda | poznatek až po scéně, krátce a s humorem; dá se přeskočit |
| Kulturní rozdíly | slabé přijetí v zahraničí | místní nastavení norem seznamování, testy na trhu |
| Pravidla obchodů k romantice a sexu | odmítnutí nebo vyšší hodnocení | sex mimo obraz, filtr obsahu, věkové hodnocení |
| Přehnané sliby o učení | zklamání, kritika | prezentovat jako zábavu, která pomáhá, ne jako terapii; efekt měřit |
