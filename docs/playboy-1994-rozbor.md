# Playboy (1994): rozbor původní hry

Playboy je česká textová hra pro DOS od Victory Software (autor Petr Říha) z roku 1994. Hráč za mladého muže randí až s 32 dívkami a snaží se udržet co nejvíc vztahů co nejdéle. Rozbor vznikl jako podklad pro návrh hry [Klapne to?](navrh-hry.md) a shrnuje, jak hra funguje, jak vypadají její data a jaké strategie z nich plynou.

## Jak jsme hru zkoumali

- Hra běžela v online emulátoru DOSu (js-dos) přímo v prohlížeči.
- Záznamy dívek jsme přečetli z paměti emulátoru (soubor `ZENY10.VIC` a data uložená přímo ve hře) a chování ověřili hraním. Texty jsou v kódování Kamenických.
- Hodnoty v tabulce níže odpovídají stavu na začátku nové hry.

## Jak hra funguje

- **Lidé jsou různí.** Každá z 32 dívek má 13 vlastností: IQ, krásu, stav, zamilovanost, žárlivost, sklon k nevěře, zkušenost, nároky na peníze a pět povahových příznaků (veselá, nafoukaná, urážlivá, hysterka, romantická).
- **Skóre je počet přítelkyň krát dny.** Body ale chodí jen za vztahy, o které se staráš; zanedbaná přítelkyně odejde.
- **Přetížení se trestá.** Kolem 12 souběžných vztahů se harém rozpadá a šest „zničených životů“ znamená konec hry.
- **Činy mají následky.** Nemoci, žárlivost, prozrazené lži, bankrot i duševní pohoda.
- **Vypravěč má suchý humor.** Hlášky typu „Srabe!!! – Poznámka autora“.
- **Hra nic nevysvětluje.** Neřekne, proč něco zabralo, takže hráči ukládali a zkoušeli znovu.

## Datový model dívky

Každá dívka je záznam o 432 bajtech.

| Offset | Pole |
| ---: | --- |
| 0 | jméno (Pascalový řetězec, max. 15 znaků) |
| 16 | IQ |
| 17 | krása |
| 18 | stav (u všech dívek na začátku 1) |
| 19 | zamilovanost na startu |
| 20 | žárlivost |
| 21 | nevěra |
| 22 | zkušenost |
| 23 | peníze (nároky) |
| 24–28 | povahové příznaky: veselá, nafoukaná, urážlivá, hysterka, romantická |
| 29 | zvláštní příznak (past, viz níže) |
| 30, 110, 189, 268, 347 | pět textových popisů |

## Hodnoty všech 32 dívek

Hodnoty jsou bajty 0–255, IQ je v běžné škále. **Riziko** je orientační součet žárlivosti, nevěry a peněz; čím nižší, tím klidnější vztah. Seřazeno od nejklidnějších. ⚠️ značí zvláštní příznak.

| Jméno | IQ | Krása | Zamilovanost na startu | Žárlivost | Nevěra | Zkušenost | Peníze | Povaha | Riziko |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| Michala | 110 | 145 | 0 | 0 | 0 | 0 | 0 | urážlivá, hysterka | 0 |
| Markéta | 120 | 115 | 0 | 30 | 1 | 50 | 1 | veselá, romantická | 32 |
| Bohdanka | 105 | 100 | 0 | 50 | 0 | 0 | 0 | – | 50 |
| Anča | 100 | 160 | 0 | 0 | 50 | 147 | 50 | veselá, romantická | 100 |
| Jaruška | 125 | 200 | 25 | 50 | 0 | 200 | 50 | veselá, romantická | 100 |
| Petra | 106 | 105 | 25 | 0 | 50 | 55 | 50 | urážlivá | 100 |
| Silvuška | 111 | 127 | 0 | 50 | 35 | 80 | 50 | romantická | 135 |
| Vendula | 118 | 121 | 0 | 50 | 50 | 50 | 50 | – | 150 |
| Marcelka | 101 | 150 | 0 | 80 | 50 | 200 | 50 | veselá, romantická, urážlivá | 180 |
| Věra | 119 | 150 | 0 | 90 | 50 | 127 | 50 | veselá, romantická | 190 |
| Magda | 99 | 100 | 55 | 25 | 50 | 50 | 150 | nafoukaná | 225 |
| Peťula | 115 | 180 | 30 | 127 | 50 | 50 | 50 | veselá, romantická | 227 |
| Veronika | 125 | 50 | 60 | 180 | 1 | 1 | 50 | romantická | 231 |
| Ilonka | 106 | 160 | 0 | 50 | 90 | 150 | 110 | veselá, romantická | 250 |
| Julča | 106 | 127 | 25 | 50 | 90 | 150 | 110 | veselá, romantická, nafoukaná | 250 |
| Márinka | 89 | 127 | 0 | 200 | 0 | 0 | 50 | nafoukaná, urážlivá, hysterka | 250 |
| Maruška | 101 | 120 | 0 | 90 | 127 | 200 | 50 | veselá, urážlivá | 267 |
| Jituna | 100 | 80 | 55 | 25 | 210 | 210 | 40 | veselá | 275 |
| Světlana | 115 | 128 | 55 | 49 | 122 | 126 | 127 | nafoukaná | 298 |
| Cecilka | 105 | 200 | 90 | 127 | 50 | 147 | 127 | veselá, romantická, urážlivá | 304 |
| Renata | 116 | 140 | 55 | 127 | 122 | 127 | 55 | veselá | 304 |
| Terezka | 104 | 155 | 55 | 127 | 50 | 200 | 127 | veselá | 304 |
| Dáda | 110 | 99 | 0 | 50 | 127 | 150 | 150 | romantická, urážlivá | 327 |
| Radka | 105 | 130 | 0 | 200 | 60 | 50 | 100 | veselá, romantická, urážlivá, hysterka | 360 |
| Monika | 102 | 110 | 55 | 50 | 200 | 50 | 127 | veselá, urážlivá | 377 |
| Alice | 108 | 135 | 90 | 50 | 201 | 201 | 150 | veselá, romantická | 401 |
| Zuzana | 95 | 127 | 50 | 50 | 200 | 0 | 200 | veselá, nafoukaná, urážlivá | 450 |
| Jiřina | 95 | 90 | 90 | 50 | 255 | 255 | 200 | veselá, nafoukaná | 505 |
| Milena | 79 | 135 | 55 | 200 | 200 | 126 | 127 | nafoukaná, urážlivá | 527 |
| Káťa | 106 | 120 | 90 | 200 | 201 | 200 | 135 | veselá | 536 |
| Madona ⚠️ | 120 | 160 | 25 | 50 | 220 | 220 | 200 | veselá | 470 |
| Pavla ⚠️ | 115 | 95 | 0 | 255 | 127 | 127 | 127 | urážlivá, hysterka | 509 |

## Výherní strategie

1. **Drž stabilní skupinu, ne rekord.** Skóre roste s počtem přítelkyň i dny, ale kolem 12 vztahů se všechno sype. Víc vynese menší skupina, o kterou se zvládneš dlouho starat.
2. **Vybírej nenáročné.** Riziko do 150 mají Michala, Markéta, Bohdanka, Petra, Jaruška, Anča, Silvuška a Vendula. Michala a Petra jsou ale urážlivé a Michala i hysterická.
3. **Využij rychlý start.** Se zamilovaností 55 a víc začínají Magda, Jituna, Renata, Jiřina, Milena, Monika, Káťa, Světlana, Terezka, Veronika, Alice a Cecilka. Nejlepší poměr startu a klidu mají Renata, Terezka, Světlana (nafoukaná), Cecilka (urážlivá) a Veronika (věrná, ale žárlivá).
4. **Hlídej rizikové profily.** Žárlivé (180+): Márinka, Milena, Pavla, Káťa, Veronika a Radka. Nevěrné (200+): Jituna, Jiřina, Milena, Madona, Monika, Káťa, Alice a Zuzana. Drahé (150+): Magda, Dáda, Jiřina, Madona, Alice a Zuzana. Milena a Káťa jsou žárlivé i nevěrné zároveň.
5. **Vyhni se pastem.** Madona a Pavla mají v datech zvláštní příznak. Podle všeho odpovídá pointě s převlečeným mužem, kterou hra hráče trestá.
6. **Ukládej před riskantními tahy.** Protože hra nevysvětluje příčiny, je ukládání a opakování v originále nejspolehlivější taktika.
7. **Nespoléhej na cheat „Michael Jackson“.** V testované verzi nefunguje.

## Co si z toho bere Klapne to?

- Systémovou hloubku, humor a následky si nová hra ponechá.
- Cíl se mění z „kolik“ na „jak dobře“: body za péči a porozumění, ne za počet.
- Místo ukládání a zkoušení přichází Druhá strana: po každé scéně uvidíš, co si protějšek myslel a proč.

Podrobněji v kapitole [Smysl původního Playboye](navrh-hry.md#smysl-původního-playboye-1994).
