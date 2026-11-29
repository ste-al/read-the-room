// Situace dne: one short scene a day, the same for everyone, played in three moves.
// Each move is one of three options. The result can be shared without giving the moves away.
const dailyStory = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const { meters, insights, tally, rate } = story;
  const first = "2026-11-29";
  const firstRound = 5;
  const savePrefix = "klapne-to.daily.v1.";
  const site = "https://ste-al.github.io/read-the-room/";
  const landings = {
    good: { word: "zabralo", square: "🟩" },
    mixed: { word: "napůl", square: "🟨" },
    bad: { word: "minulo", square: "🟥" }
  };

  const situations = [
    {
      id: "kamaradka",
      title: "Kamarádka u vedlejšího stolu",
      setting: "Jsi na prvním rande s Ondřejem. U vedlejšího stolu „náhodou“ sedí tvoje kamarádka, mává a dělá palec nahoru.",
      person: {
        id: "ondrej", name: "Ondřej", gender: "m", age: 33, job: "řidič tramvaje",
        weights: { trust: 3, fun: 2, comfort: 2, understanding: 1, spark: 1 },
        values: "Ondřej si nejvíc cení upřímnosti a humoru. Celý den vozí lidi po městě a hrané divadlo pozná na první pohled."
      },
      outcomes: {
        high: "Ondřej by šel na druhé rande",
        mid: "Ondřej si druhé rande ještě rozmyslí",
        low: "Ondřej další rande nechce"
      },
      moments: [
        {
          title: "Palec nahoru",
          opening: "Ta paní vedle na tebe dělá palec nahoru. Znáte se?",
          signal: "Usmívá se, ale očima těká mezi tebou a sousedním stolem.",
          options: {
            priznat: {
              label: "Přiznat to s humorem",
              line: "Moje kamarádka. Kdyby rande nevyšlo, má mě odsud vysvobodit.",
              reply: "Tak jí vyřiď, že zatím nemusí zasahovat.",
              thought: "Takže nervózní nejsem jen já. Hned se mi sedí líp.",
              saw: "Že nic nezapíráš a k nervozitě se rovnou přiznáš.",
              note: "Ondřeje uklidnilo, že nervozitu přiznáš nahlas. Najednou nemusel hrát, že je v klidu.",
              insight: "sdileni",
              effects: { trust: 6, fun: 5, comfort: 3 }
            },
            zapirat: {
              label: "Tvrdit, že ji neznáš",
              line: "Vůbec ji neznám. Asi si mě s někým plete.",
              reply: "Plete si tě dost vytrvale. Teď ukazuje srdíčko.",
              thought: "Mává na nás už potřetí. Proč mi hned na začátku lže?",
              saw: "Že tvrdíš, že ji neznáš, a ona na tebe dál mává.",
              note: "Drobná lež hned na začátku Ondřejovi vzala jistotu, čemu dalšímu může věřit.",
              insight: "lez",
              effects: { trust: -8, comfort: -3 }
            },
            omlouvat: {
              label: "Omlouvat se za ni",
              line: "Promiň, to je moje kamarádka. Strašně se stydím, normálně takové věci nedělá…",
              reply: "V pohodě, fakt. To se stává.",
              thought: "Bylo to vtipné, víc nic. A teď o ní mluvíme už pět minut.",
              saw: "Že se pořád omlouváš za něco, co jemu skoro nevadilo.",
              note: "Upřímnost Ondřej ocenil. Dlouhé omlouvání ale z drobnosti udělalo hlavní téma večera.",
              insight: "reflektor",
              effects: { trust: 3, comfort: -4, fun: -2 }
            }
          }
        },
        {
          title: "Bára přisedá",
          scene: "Kamarádka si přitáhne židli k vašemu stolu.",
          speaker: "Bára",
          opening: "Ahoj, já jsem Bára! Jen na skok, nebojte.",
          signal: "Ondřej posune šálek, aby měla Bára kam položit loket.",
          options: {
            predstavit: {
              label: "Představit je navzájem",
              line: "Báro, tohle je Ondřej. Ondřeji, Bára, moje osobní ochranka.",
              reply: "Těší mě. Takže dneska jezdím pod dozorem.",
              thought: "Je fajn, že nic netají. Jen se nám rozhovor ve dvou nějak rozpadá.",
              saw: "Že kamarádku nezapíráš, ale necháš ji sedět u stolu.",
              note: "Představení Ondřej ocenil. Bára pak ale zůstala a pozornost, která patřila jemu, se rozdělila na dva.",
              insight: "zajem",
              effects: { trust: 4, spark: -3, comfort: -2 }
            },
            poprosit: {
              label: "Poprosit Báru, ať vás nechá",
              line: "Báro, díky za podporu. Teď si ale chceme povídat ve dvou.",
              reply: "Poslechla hned. Tak to máš u kamarádů respekt.",
              thought: "Mile a na rovinu. A přednost dostal rozhovor se mnou.",
              saw: "Že kamarádku mile pošleš pryč, protože chceš mluvit s ním.",
              note: "Ondřeje potěšilo, že dáš přednost rozhovoru s ním. Zájem, který patří právě jemu, ho přitáhl víc než celé představení.",
              insight: "zajem",
              effects: { spark: 6, trust: 3, comfort: 2 }
            },
            odskocit: {
              label: "Odskočit si s Bárou stranou",
              line: "Hned jsem zpátky, jen to s Bárou vyřeším.",
              reply: "Jasně. Počkám tu.",
              thought: "Sedím sám nad kafem a koukám do ulice. Takhle jsem si první rande nepředstavoval.",
              saw: "Že od stolu odejdeš za kamarádkou a necháš ho čekat.",
              note: "Pět minut o samotě Ondřejovi stačilo, aby začal přemýšlet, jestli o rande vůbec stojíš.",
              insight: "ticho",
              effects: { comfort: -4, spark: -4, trust: -2 }
            }
          }
        },
        {
          title: "Účet",
          scene: "Bára je pryč. Číšník položí na stůl účet.",
          opening: "Tak co, ještě jedno kafe, nebo už toho máš dost?",
          signal: "Ondřej se poprvé za večer opře a natáhne nohy pod stolem.",
          options: {
            prochazka: {
              label: "Navrhnout procházku jinam",
              line: "Pojďme se projít. Tady už nás zná půlka kavárny.",
              reply: "To beru. Ukážu ti, kde se otáčí dvaadvacítka.",
              thought: "Konečně jen my dva. A procházka zní líp než třetí kafe pod dozorem.",
              saw: "Že navrhneš pokračovat jinde, kde budete sami.",
              note: "Ondřej chtěl večer dokončit bez publika. Procházka mu dala konec, na který se dá vzpomínat.",
              insight: "vrchol-konec",
              effects: { comfort: 5, spark: 5, fun: 3 }
            },
            rozloucit: {
              label: "Poděkovat a rozloučit se",
              line: "Díky za dnešek. Bylo to s tebou fajn, i s tím cirkusem kolem.",
              reply: "Taky díky. Bylo to lepší, než jsem čekal.",
              thought: "Hezky řečené. Jen to skončilo dřív, než to začalo být jen naše.",
              saw: "Že se rozloučíš vlídně a přiznáš i ten cirkus.",
              note: "Vlídné rozloučení Ondřej ocenil. Konec ale přišel dřív, než byl večer jen jejich.",
              insight: "vrchol-konec",
              effects: { trust: 3, comfort: 2 }
            },
            zeptat: {
              label: "Zeptat se, jestli to nebylo moc",
              line: "Bylo to dneska hodně divné? Upřímně.",
              reply: "Upřímně? Divný byl jen ten palec nahoru.",
              thought: "Pořád se k tomu vrací. Já už myslel na úplně něco jiného.",
              saw: "Že se k Báře vracíš i na konci večera.",
              note: "Ondřej už na Báru skoro zapomněl. Otázka mu ji připomněla a z drobnosti udělala hlavní vzpomínku večera.",
              insight: "reflektor",
              effects: { fun: 2, comfort: -3, spark: -2 }
            }
          }
        }
      ]
    },
    {
      id: "hlasovka",
      title: "Hlasovka do špatného chatu",
      setting: "Večer po prvním rande posíláš kamarádovi hlasovku: „…a ukázala mi fotku, jak drží kozu. Kozu! Asi mě to bere.“ Hlasovka ale odešla Tereze.",
      person: {
        id: "tereza", name: "Tereza", gender: "f", age: 28, job: "veterinářka",
        weights: { fun: 3, spark: 2, trust: 2, comfort: 1, understanding: 1 },
        values: "Tereza má ráda lidi, kteří se umí zasmát sami sobě. Vymluvy pozná stejně spolehlivě jako kulhající kozu."
      },
      outcomes: {
        agreed: "Tereza tě v sobotu vezme na farmu",
        high: "Tereza by šla na druhé rande",
        mid: "Tereza si druhé rande ještě rozmyslí",
        low: "Tereza další rande nechce"
      },
      moments: [
        {
          title: "Přečteno",
          scene: "Pod hlasovkou se objeví dvě modré fajfky. Pak Tereza píše:",
          opening: "Takže… koza tě bere? 😄",
          signal: "Odepsala do minuty a přidala smajlíka.",
          options: {
            priznat: {
              label: "Přiznat to s nadhledem",
              line: "Ta hlasovka měla jít kamarádovi. Ale jo, koza mě bere. A ty taky.",
              reply: "Tak to vyřídím Bětce. Bude mít radost.",
              thought: "Žádné vytáčky a ještě kompliment. Ten omyl je vlastně roztomilý.",
              saw: "Že omyl nezamlouváš a rovnou přidáš, co si o ní myslíš.",
              note: "Terezu omyl spíš pobavil, než by jí vadil. Přiznání s komplimentem na konci ji potěšilo víc než dokonale napsaná zpráva.",
              insight: "reflektor",
              effects: { fun: 6, spark: 5, trust: 4 }
            },
            smazat: {
              label: "Smazat hlasovku a mlčet",
              line: "Tato zpráva byla smazána.",
              reply: "Pozdě, už jsem ji slyšela třikrát. 😄",
              thought: "Smazané a pak ticho. Platí ta slova, nebo se za ně stydí?",
              saw: "Že hlasovku smažeš a pak už nic nenapíšeš.",
              note: "Ticho po smazané zprávě si Tereza vyložila jako stud. Nevěděla, jestli o ni stojíš, nebo couváš.",
              insight: "ticho",
              effects: { trust: -4, spark: -3, comfort: -2 }
            },
            vymluvit: {
              label: "Vymluvit se",
              line: "Ta hlasovka byla pro kolegu. Řešíme v práci kozy, dlouhý příběh.",
              reply: "Aha. A já myslela, že ta s kozou jsem já.",
              thought: "Fotka s kozou byla dneska jen jedna. Proč to zapírá?",
              saw: "Že tvrdíš, že hlasovka nebyla o ní.",
              note: "Tereza poznala, že hlasovka byla o ní. Vymluva ji zamrzela víc než celý omyl.",
              insight: "lez",
              effects: { trust: -7, fun: -2 }
            }
          }
        },
        {
          title: "Bětka",
          scene: "Tereza pošle vlastní hlasovku. Vypráví, jak koza Bětka na praxi snědla kolegovi rukavici i s kapesníkem.",
          opening: "…a od té doby mi Bětka posílá pozdravy přes paní z farmy.",
          signal: "Hlasovka má čtyři minuty. Na konci se Tereza sama směje.",
          options: {
            doptat: {
              label: "Doptat se na Bětku",
              line: "Počkej, a ten kapesník přežil? A jak vypadají Bětčiny pozdravy?",
              reply: "Kapesník ne. Pozdravy chodí jako fotky, na kterých Bětka žvýká plot.",
              thought: "Doptává se na detaily! To se mi stává jen u kolegů z kliniky.",
              saw: "Že se doptáš na podrobnosti z jejího příběhu.",
              note: "Tereza ráda vypráví o zvířatech, ale málokdo se doptá. Otázky na detail jí ukázaly, že posloucháš doopravdy.",
              insight: "doptavani",
              effects: { understanding: 6, fun: 5, spark: 3 }
            },
            historka: {
              label: "Poslat vlastní historku",
              line: "To nic není. Mně v zoo okousala lama celý rukáv.",
              reply: "Lama? Tak to chci slyšet celé!",
              thought: "Výměna historek, to mám ráda. Jen Bětka nějak zapadla.",
              saw: "Že na její historku odpovíš vlastní.",
              note: "Výměna historek Terezu bavila. Její příběh o Bětce ale přešel bez jediné otázky.",
              insight: "sdileni",
              effects: { fun: 5, understanding: -2, spark: 2 }
            },
            smajlik: {
              label: "Poslat jen smajlíka",
              line: "😂",
              reply: "Jo. Takže tak.",
              thought: "Čtyři minuty vyprávění a jeden smajlík. Asi to nebylo tak vtipné.",
              saw: "Že na čtyřminutovou hlasovku pošleš jen smajlíka.",
              note: "Hlasovka byla pro Terezu výzva ke kontaktu. Jeden smajlík jí naznačil, že na druhé straně moc zájmu není.",
              insight: "vyzvy",
              effects: { spark: -3, understanding: -3, fun: -1 }
            }
          }
        },
        {
          title: "Sobota",
          opening: "Zítra mám službu, ale v sobotu jedu na farmu za Bětkou.",
          signal: "U zprávy svítí „píše…“ a pak zase zmizí.",
          options: {
            farma: {
              label: "Zeptat se, jestli můžeš jet s ní",
              line: "Můžu jet s tebou? Musím se Bětce omluvit za tu hlasovku.",
              reply: "To si říká o dobrodružství. Vezmi si boty, co ti nebude líto.",
              thought: "Chce jet zrovna za Bětkou. Tohle pozvání by nikdo jiný nevymyslel.",
              saw: "Že chceš jet s ní a navážeš na Bětku.",
              note: "Návrh jet na farmu patřil jen Tereze a její Bětce. Právě taková konkrétnost ji přesvědčila.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 7, fun: 5, trust: 2 }
            },
            nekdy: {
              label: "Navrhnout někdy kafe",
              line: "Tak někdy zajdeme na kafe, ne?",
              reply: "Někdy jo. Uvidíme, jak budu mít služby.",
              thought: "Někdy kafe… To říká každý. Nevím, jestli o mě stojí, nebo jen nechce skončit konverzaci.",
              saw: "Že navrhneš kafe bez dne a bez místa.",
              note: "Obecné „někdy“ Tereze neřeklo, jestli stojíš právě o ni.",
              insight: "zajem",
              effects: { spark: -2, trust: 1 }
            },
            poprat: {
              label: "Popřát hezký výlet",
              line: "Tak si to užij. Pozdravuj Bětku!",
              reply: "Díky, vyřídím. 🐐",
              thought: "Napsala jsem, kam jedu, a čekala, jestli se přidá. Asi ne.",
              saw: "Že popřeješ hezký výlet a nic dalšího nenavrhneš.",
              note: "Zmínka o sobotě byla pro Terezu výzva ke kontaktu. Hezké přání bez návrhu si vyložila jako zdvořilé ne.",
              insight: "vyzvy",
              effects: { spark: -4, fun: 1 }
            }
          }
        }
      ]
    },
    {
      id: "mama",
      title: "Máma volá uprostřed rande",
      setting: "Jsi na druhém rande s Martinou v malé vinárně. Na stole ti potřetí za půl hodiny zavibruje telefon. Volá „Mamka“.",
      person: {
        id: "martina", name: "Martina", gender: "f", age: 45, job: "účetní",
        weights: { comfort: 3, trust: 2, understanding: 2, fun: 1, spark: 1 },
        values: "Martina má doma puberťáka a v práci uzávěrku. Na rande hledá klid a člověka, který ví, co je důležité."
      },
      outcomes: {
        agreed: "Martina kývla na třetí rande",
        high: "Martina by šla na třetí rande",
        mid: "Martina si třetí rande ještě rozmyslí",
        low: "Martina třetí rande nechce"
      },
      moments: [
        {
          title: "Potřetí",
          opening: "Klidně to vezmi. Třikrát za sebou, to může být něco důležitého.",
          signal: "Martina odloží skleničku a dívá se na telefon, ne na tebe.",
          options: {
            vzit: {
              label: "Vzít to a krátce vyřídit",
              line: "Promiň, jen to vyřídím. … Mamka hledá recept na svíčkovou, prý to nepočká.",
              reply: "Recept na svíčkovou? To je u nás doma taky naléhavá věc.",
              thought: "Vzít to, vyřídit a vrátit se. Takhle to dělám s naším klukem taky.",
              saw: "Že telefon vezmeš, krátce ho vyřídíš a řekneš jí, o co šlo.",
              note: "Martina zná telefonáty od rodiny. Když se s ní podělíš, o co šlo, je jí s tebou hned volněji.",
              insight: "sdileni",
              effects: { trust: 5, comfort: 3, understanding: 2 }
            },
            nechat: {
              label: "Nechat to zvonit",
              line: "To je jen mamka. Počká.",
              reply: "Mně by to nedalo. Co kdyby to bylo něco vážného?",
              thought: "Telefon zvoní dál a tváříme se, že ne. Nemůžu se soustředit.",
              saw: "Že telefon necháš zvonit na stole.",
              note: "Martina je sama máma. Telefon, který zvoní a nikdo ho nebere, pro ni byl výzva ke kontaktu, na kterou nikdo neodpověděl.",
              insight: "vyzvy",
              effects: { comfort: -5, trust: -2 }
            },
            vypnout: {
              label: "Vypnout telefon",
              line: "Promiň. Vypnu ho, ať máme klid.",
              reply: "Nic se neděje. Snad je doma všechno v pořádku.",
              thought: "Hezké gesto. Jen teď myslím na to, co se u nich doma děje. A asi nejen já.",
              saw: "Že telefon vypneš, aby vás nerušil.",
              note: "Martina gesto ocenila. Nevyřízený telefonát ale zůstal viset nad stolem a nikdo nevěděl, jestli se něco neděje.",
              insight: "sdileni",
              effects: { comfort: 1, trust: 1, understanding: -2 }
            }
          }
        },
        {
          title: "Novina",
          opening: "Mimochodem, mám novinu. Náš kluk dneska udělal přijímačky na průmyslovku!",
          signal: "Poprvé za večer se Martina opravdu usměje a hledá v telefonu fotku.",
          options: {
            gratulovat: {
              label: "Pogratulovat a doptat se",
              line: "To je skvělé! Na jaký obor? A jak to oslavíte?",
              reply: "Na elektro. Slavit budeme pizzou, tak si to přál.",
              thought: "Ptá se na obor i na oslavu. Málokdo chce o klukovi vědět víc než „gratuluju“.",
              saw: "Že pogratuluješ a hned se doptáš na podrobnosti.",
              note: "Pro Martinu byla novina o synovi velká věc. Gratulace s doplňující otázkou jí ukázala, že její radost bereš vážně.",
              insight: "doptavani",
              effects: { understanding: 7, trust: 4, comfort: 2 }
            },
            vzpominat: {
              label: "Vzpomenout na vlastní přijímačky",
              line: "To mi připomíná moje přijímačky. Dodnes se mi o nich zdá.",
              reply: "Jo? … No, každopádně jsme na něj pyšní.",
              thought: "Chtěla jsem chvíli mluvit o něm. Teď posloucháme, jak to bylo kdysi s matikou.",
              saw: "Že její novinu přetočíš na své vzpomínky.",
              note: "Martina se chtěla pochlubit synem. Vlastní historka v tu chvíli odsunula její radost stranou.",
              insight: "vyzvy",
              effects: { understanding: -4, comfort: -2, fun: 1 }
            },
            vtip: {
              label: "Zavtipkovat o průmyslovce",
              line: "Průmyslovka! Tak to vám doma konečně někdo opraví zásuvku.",
              reply: "Ha, to si nedělej naděje. Neumí vyměnit ani žárovku.",
              thought: "Vtipné. I když jsem čekala, že se zeptá, na co jde.",
              saw: "Že na novinu reaguješ vtipem.",
              note: "Vtip Martinu pobavil. Doufala ale i v otázku, která by ukázala zájem o jejího kluka.",
              insight: "vyzvy",
              effects: { fun: 5, understanding: -1, comfort: 1 }
            }
          }
        },
        {
          title: "Poslední autobus",
          opening: "Musím stihnout poslední autobus. Kluk by nezamkl.",
          signal: "Martina si zapíná kabát pomalu, jako by ještě nechtěla jít.",
          options: {
            doprovodit: {
              label: "Nabídnout doprovod na zastávku",
              line: "Doprovodím tě. Cestou mi povíš, jak to kluk u přijímaček zvládl.",
              reply: "Tak jo. Ale jen zkrácenou verzi, ta plná má tři hodiny.",
              thought: "Cesta na zastávku a ještě otázka na kluka. Odcházím s dobrým pocitem.",
              saw: "Že ji doprovodíš a navážeš na to, o čem mluvila.",
              note: "Martina si z večera odnesla hlavně jeho konec: cestu na zastávku a otázky na syna.",
              insight: "vrchol-konec",
              effects: { comfort: 5, understanding: 3, spark: 3 }
            },
            omluvit: {
              label: "Ještě se omluvit za mámu",
              line: "Ještě jednou se omlouvám za ty telefony. Mamka je prostě taková.",
              reply: "Na to jsem už dávno zapomněla.",
              thought: "Na telefony jsem vážně zapomněla. Teď jsou zase hlavní vzpomínkou večera.",
              saw: "Že se na konci večera znovu omlouváš za telefonáty.",
              note: "Martina na telefonáty dávno zapomněla. Omluva na rozloučenou z nich udělala to, co si z večera zapamatuje.",
              insight: "reflektor",
              effects: { comfort: -2, spark: -2, trust: 1 }
            },
            pozvat: {
              label: "Navrhnout další schůzku",
              line: "Co takhle příští týden? Tentokrát s vypnutým telefonem.",
              reply: "Jen jestli vydržíš. Ale jo, ozvi se.",
              thought: "Další rande s vypnutým telefonem. To zní jako slib, který stojí za vyzkoušení.",
              saw: "Že navrhneš další schůzku a slíbíš klid od telefonu.",
              note: "Martinu potěšilo konkrétní pozvání. Slib vypnutého telefonu ukázal, že víš, co ji na večeru rušilo.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 5, trust: 4, comfort: 3 }
            }
          }
        }
      ]
    },
    {
      id: "ikea",
      title: "Bývalý v IKEA",
      setting: "S Lukášem spolu chodíte dva měsíce. V sobotu v IKEA vybíráte poličku, když na vás u masových kuliček zamává tvůj bývalý.",
      person: {
        id: "lukas", name: "Lukáš", gender: "m", age: 31, job: "fyzioterapeut",
        weights: { trust: 3, understanding: 2, comfort: 2, fun: 1, spark: 1 },
        values: "Lukáš si nejvíc cení důvěry a toho, že se spolu dá mluvit o čemkoli. Žárlivý není, ale překvapení nemá rád."
      },
      outcomes: {
        high: "Lukáš odchází s pocitem, že jste tým",
        mid: "Lukáš má ze soboty smíšené pocity",
        low: "Lukáš si ze soboty odnáší pochybnosti"
      },
      moments: [
        {
          title: "U masových kuliček",
          scene: "Pavel, tvůj bývalý, míří k vám s tácem plným kuliček.",
          opening: "Kdo to je? Mává na tebe.",
          signal: "Lukáš se zarazí, ale vozík nepustí z ruky.",
          options: {
            predstavit: {
              label: "Představit je",
              line: "To je Pavel, můj bývalý. Pavle, tohle je Lukáš.",
              reply: "Ahoj. Ty kuličky vypadají dobře.",
              thought: "Žádné tajnosti, rovnou bývalý. Mám pocit, že stojíme na stejné straně.",
              saw: "Že Pavla rovnou představíš i s tím, kdo to je.",
              note: "Lukáš nemá rád překvapení. Když hned ví, kdo Pavel je, nemusí nic odhadovat.",
              insight: "lez",
              effects: { trust: 7, comfort: 3 }
            },
            nevidet: {
              label: "Dělat, že ho nevidíš",
              line: "Hele, ty poličky jsou tamhle!",
              reply: "Ale on na tebe mává…",
              thought: "Mává na nás a my se díváme na poličky. Proč dělat, že tu není?",
              saw: "Že se tváříš, že bývalého nevidíš.",
              note: "Hraná nevšímavost Lukáše znejistila víc, než by ho znejistil sám bývalý. Začal přemýšlet, co se tají.",
              insight: "lez",
              effects: { trust: -6, comfort: -3 }
            },
            pozdravit: {
              label: "Pozdravit a jít dál",
              line: "Ahoj, Pavle! Hezký den, my letíme k poličkám.",
              reply: "Kdo to byl?",
              thought: "Pozdravit a jít, to je slušné. Jen pořád nevím, koho jsme to potkali.",
              saw: "Že Pavla pozdravíš a hned jdete dál.",
              note: "Krátký pozdrav Lukáš ocenil. Nevěděl ale, koho vlastně potkal, a otázka mu zůstala v hlavě.",
              insight: "sdileni",
              effects: { comfort: 2, trust: -1, understanding: -2 }
            }
          }
        },
        {
          title: "U poliček",
          opening: "Ten Pavel… to byl tvůj bývalý, že jo? Jak dlouho jste spolu byli?",
          signal: "Lukáš si prohlíží poličku, ale ve skutečnosti se na ni nedívá.",
          options: {
            rict: {
              label: "Říct pár vět na rovinu",
              line: "Dva roky. Rozešli jsme se před rokem a v klidu.",
              reply: "Dobře. Díky, že to říkáš takhle rovnou.",
              thought: "Krátce, bez dramat a bez tajností. Víc jsem vědět nepotřeboval.",
              saw: "Že o bývalém mluvíš krátce a otevřeně.",
              note: "Lukášovi stačilo pár upřímných vět. Otevřenost mu dala jistotu, že nic dalšího neschováváš.",
              insight: "sdileni",
              effects: { trust: 6, understanding: 4, comfort: 3 }
            },
            vtip: {
              label: "Odbýt to vtipem",
              line: "Dost dlouho na to, aby mi zůstala alergie na masové kuličky.",
              reply: "Ha. Dobře.",
              thought: "Zasmál jsem se, ale odpověď jsem nedostal.",
              saw: "Že na otázku odpovíš vtipem.",
              note: "Vtip Lukáše pobavil. Odpověď ale nedostal a otázka v něm zůstala.",
              insight: "sdileni",
              effects: { fun: 4, understanding: -3, trust: -1 }
            },
            pozdeji: {
              label: "Říct, že o tom dnes mluvit nechceš",
              line: "Povím ti to, ale dneska ne. Je to pro mě pořád trochu citlivé.",
              reply: "Jasně. Řekni, až budeš chtít.",
              thought: "Hranice řečená nahlas. To respektuju a vlastně mi to stačí.",
              saw: "Že řekneš na rovinu, že teď o tom mluvit nechceš.",
              note: "Lukáš ocenil, že hranici řekneš nahlas. Vyslovené „teď ne“ mu dalo víc jistoty než vyhýbavá odpověď.",
              insight: "ne",
              effects: { trust: 4, comfort: 2, understanding: -1 }
            }
          }
        },
        {
          title: "U pokladny",
          opening: "Polička je v košíku. Ještě něco, než vyrazíme?",
          signal: "Lukáš se opírá o vozík a čeká, co navrhneš.",
          options: {
            parek: {
              label: "Navrhnout párek v rohlíku",
              line: "Párek v rohlíku u východu. Tradice se musí dodržet.",
              reply: "Konečně rozumný nápad. Dneska platím já, za statečnost u kuliček.",
              thought: "Den skončí párkem a smíchem, ne Pavlem. Tohle si zapamatuju.",
              saw: "Že navrhneš zakončit výlet něčím, co máte oba rádi.",
              note: "Lukáš si ze soboty zapamatoval hlavně konec. Párek v rohlíku přebil i setkání s bývalým.",
              insight: "vrchol-konec",
              effects: { fun: 5, comfort: 5, trust: 2 }
            },
            zeptat: {
              label: "Zeptat se, jak mu bylo",
              line: "Bylo ti to s Pavlem nepříjemné? Klidně to řekni.",
              reply: "Chvíli jo. Ale díky za tu otázku, pomáhá to.",
              thought: "Ptá se, jak mi bylo. Takovou otázku od lidí moc často neslyším.",
              saw: "Že se zeptáš, jak se cítil.",
              note: "Lukáš si všiml, že ti záleží na tom, jak mu bylo. Otázka mu pomohla nepříjemnou chvíli uzavřít.",
              insight: "doptavani",
              effects: { understanding: 6, trust: 3, comfort: 2 }
            },
            mlcet: {
              label: "Mlčet celou cestu k autu",
              line: "…",
              reply: "Tak. Polička je naložená.",
              thought: "Celou cestu ani slovo. Je to kvůli Pavlovi, nebo kvůli mně?",
              saw: "Že celou cestu k autu mlčíš.",
              note: "Ticho po setkání s bývalým Lukáš vyložil jako problém. Nevěděl, jestli se něco nestalo mezi vámi.",
              insight: "ticho",
              effects: { comfort: -4, trust: -3, understanding: -2 }
            }
          }
        }
      ]
    },
    {
      id: "svickova",
      title: "Svíčková u rodičů",
      setting: "Poprvé obědváš u rodičů Hany, se kterou chodíš půl roku. Na stole je svíčková a Hanina máma sleduje, jak ochutnáš první sousto.",
      person: {
        id: "hana", name: "Hana", gender: "f", age: 34, job: "architektka",
        weights: { understanding: 3, comfort: 2, fun: 2, trust: 2, spark: 1 },
        values: "Hana má rodiče ráda, ale ví, že s nimi není vždycky snadné. Cení si, když se v nich vyznáš a nehraješ přitom někoho jiného."
      },
      outcomes: {
        high: "Hana je na tebe pyšná",
        mid: "Hana je ráda, že to máte za sebou",
        low: "Hana odjíždí zklamaná"
      },
      moments: [
        {
          title: "První sousto",
          speaker: "Hanina máma",
          opening: "Tak co, chutná?",
          signal: "Hana pod stolem nervózně poklepává nohou.",
          options: {
            konkretne: {
              label: "Pochválit konkrétně",
              line: "Výborná. Ta omáčka má krásnou kyselost. Brusinky jsou domácí?",
              speaker: "Hanina máma",
              reply: "Domácí! Z chalupy. Haničko, slyšíš?",
              thought: "Máma rozkvetla. Brusinky jsou její pýcha a trefilo se to přesně.",
              saw: "Že mámě pochválíš konkrétní věc a zeptáš se na ni.",
              note: "Hana ví, že máma si na brusinkách zakládá. Konkrétní pochvala s otázkou udělala víc než jakékoli „výborné“.",
              insight: "doptavani",
              effects: { understanding: 5, comfort: 4, trust: 2 }
            },
            prehanet: {
              label: "Pochválit přehnaně",
              line: "Tohle je nejlepší svíčková na světě! Lepší než v jakékoli restauraci!",
              speaker: "Hanina máma",
              reply: "No, no. Tak to přeháníte.",
              thought: "Máma pozná přehánění na kilometr. Teď bude hledat, co ještě bylo nahrané.",
              saw: "Že chválíš tak moc, že to zní nahraně.",
              note: "Hanina máma má ráda upřímnost. Přehnaná chvála jí zněla jako snaha se zalíbit, ne jako skutečný dojem.",
              insight: "lez",
              effects: { trust: -3, fun: 2, comfort: -1 }
            },
            maso: {
              label: "Přiznat, že maso nejíš",
              line: "Omáčka je skvělá. Jen maso nejím, tak si vezmu víc knedlíků.",
              speaker: "Hanina máma",
              reply: "Proboha, Hani, to jsi mi neřekla!",
              thought: "Měla jsem to mámě říct předem. Ale aspoň to zaznělo mile a na rovinu.",
              saw: "Že řekneš na rovinu, že maso nejíš, a omáčku pochválíš.",
              note: "Hana ocenila, že nic nepředstíráš. Trapná chvilka padla spíš na ni, protože to mámě neřekla předem.",
              insight: "ne",
              effects: { trust: 4, comfort: -3, understanding: 2 }
            }
          }
        },
        {
          title: "Táta a politika",
          scene: "Hanin táta odloží noviny.",
          speaker: "Hanin táta",
          opening: "A co vy říkáte na tu vládu? Já vám řeknu, jak to je…",
          signal: "Hana obrátí oči v sloup a pak se na tebe prosebně podívá.",
          options: {
            zahrada: {
              label: "Odvést řeč na jeho zahradu",
              line: "Hana říkala, že máte největší rajčata v ulici. Jak to děláte?",
              speaker: "Hanin táta",
              reply: "No to vám řeknu! Kravský hnůj a trpělivost.",
              thought: "Táta zapomněl na vládu a mluví o rajčatech. Tohle bych sama nevymyslela.",
              saw: "Že tátu odvedeš od politiky k tomu, co ho baví.",
              note: "Hana viděla, jak se táta při řeči o zahradě uvolnil. Nové téma přišlo ve chvíli, kdy to staré nikam nevedlo.",
              insight: "navazuj",
              effects: { comfort: 5, fun: 3, understanding: 3 }
            },
            debata: {
              label: "Pustit se do debaty",
              line: "S tím úplně nesouhlasím. Podle mě je to přesně naopak.",
              speaker: "Hanin táta",
              reply: "Ha! Tak to mi vysvětlete!",
              thought: "A je to tady. Dvacet minut politiky a máma už sklízí talíře.",
              saw: "Že se s tátou pustíš do politické debaty.",
              note: "Táta se rád hádá, ale oběd se tím protáhl a Hana se celou dobu cítila jako rozhodčí.",
              insight: "navazuj",
              effects: { comfort: -5, fun: -2, understanding: 1 }
            },
            prikyvovat: {
              label: "Poslouchat a přikyvovat",
              line: "Hm. To je zajímavé.",
              speaker: "Hanin táta",
              reply: "Že jo? A to ještě není všechno…",
              thought: "Táta jede dál a nikdo ho nezastaví. Aspoň je klid.",
              saw: "Že tátu necháš mluvit a jen přikyvuješ.",
              note: "Přikyvování udrželo klid. Táta ale mluvil celý oběd a rodiče se o tobě nedozvěděli nic.",
              insight: "sdileni",
              effects: { comfort: 2, understanding: -3, fun: -1 }
            }
          }
        },
        {
          title: "Krabička na cestu",
          scene: "Při loučení vám Hanina máma cpe do ruky krabičku se svíčkovou.",
          speaker: "Hanina máma",
          opening: "Na zítra, ať nemusíte vařit.",
          signal: "Hana se poprvé za celý den uvolněně usměje.",
          options: {
            podekovat: {
              label: "Poděkovat a pochválit konkrétně",
              line: "Děkuju. Ty brusinky si od vás jednou musím odkoukat.",
              speaker: "Hanina máma",
              reply: "Kdykoli! Hanka ví, kde bydlíme.",
              thought: "Máma nám bude mávat ještě z okna. To dělá jen u lidí, které chce vidět znovu.",
              saw: "Že se loučíš poděkováním a navážeš na brusinky.",
              note: "Hana ví, že máma si pamatuje hlavně rozloučení. Poděkování s konkrétní vzpomínkou na oběd jí zůstane.",
              insight: "vrchol-konec",
              effects: { comfort: 4, trust: 4, understanding: 3 }
            },
            vtip: {
              label: "Zavtipkovat o krabičce",
              line: "Zítra budu mít nejlepší oběd v celé kanceláři.",
              speaker: "Hanina máma",
              reply: "Tak příště vás naučím knedlíky, ať ho máte i pozítří!",
              thought: "Máma už plánuje kurz knedlíků. To je u ní nejvyšší vyznamenání.",
              saw: "Že krabičku přijmeš s vtipem.",
              note: "Vtip mámu rozesmál. Pozvánka na kurz knedlíků byla její způsob, jak říct: přijďte zas.",
              insight: "vrchol-konec",
              effects: { fun: 5, comfort: 3, spark: 1 }
            },
            spech: {
              label: "Rychle se rozloučit",
              line: "Díky, nashle! Musíme stihnout vlak.",
              speaker: "Hanina máma",
              reply: "Ach tak… Tak šťastnou cestu.",
              thought: "Vlak jede až za hodinu. Máma to ví, sama s ním jezdí.",
              saw: "Že se rozloučíš ve spěchu a vymluvíš se na vlak.",
              note: "Hana věděla, že vlak jede až za hodinu. Rychlý odchod s výmluvou jí přišel jako útěk.",
              insight: "lez",
              effects: { trust: -3, comfort: -2, understanding: -2 }
            }
          }
        }
      ]
    },
    {
      id: "spenat",
      title: "Špenát mezi zuby",
      setting: "Na druhém rande s Evou v bistru si všimneš, že má mezi zuby kousek špenátu. Ona zrovna nadšeně vypráví o knížce, která ji dojala.",
      person: {
        id: "eva", name: "Eva", gender: "f", age: 39, job: "knihkupkyně",
        weights: { understanding: 3, trust: 3, fun: 1, comfort: 1, spark: 1 },
        values: "Eva ráda vypráví o knížkách a pozná, když ji druhý doopravdy poslouchá. Upřímnost má radši než zdvořilé mlčení."
      },
      outcomes: {
        agreed: "Eva čeká, až jí knížku vrátíš",
        high: "Eva by šla na třetí rande",
        mid: "Eva si třetí rande ještě rozmyslí",
        low: "Eva třetí rande nechce"
      },
      moments: [
        {
          title: "Zelený detail",
          opening: "…a ten konec! Já u toho v obchodě nahlas vzlykla. Zákazník myslel, že mi je zle.",
          signal: "Usmívá se od ucha k uchu. Zelený lísteček je při tom vidět ještě víc.",
          options: {
            rict: {
              label: "Říct jí to tiše a hned",
              line: "Počkej, než budeš pokračovat. Máš mezi zuby kousek špenátu. Vpravo nahoře.",
              reply: "Ježiš! … Už je to pryč? Díky, že to říkáš hned.",
              thought: "Trapné, ale aspoň vím, že mi to tady někdo řekne. Radši tohle než celý večer se špenátem.",
              saw: "Že jí to řekneš hned, potichu a bez okolků.",
              note: "Eva má radši upřímnost než zdvořilé mlčení. Malý trapas jí byl milejší než pocit, že by jí to nikdo neřekl.",
              insight: "lez",
              effects: { trust: 6, comfort: 2, understanding: 2 }
            },
            mlcet: {
              label: "Nic neříct a ptát se dál",
              line: "A co se v té knížce stalo pak?",
              reply: "Pak jsem si ji koupila sama sobě. Jako odměnu za ten pláč.",
              thought: "Ptá se, co bylo dál! Konečně někdo, kdo nečeká, až domluvím.",
              saw: "Že se doptáš na knížku. Špenát nezmíníš.",
              note: "Otázka na knížku Evu potěšila. Špenát pak ale objevila v zrcadle na toaletě a došlo jí, že ho bylo vidět celou dobu.",
              insight: "doptavani",
              effects: { understanding: 4, trust: -4, comfort: -2 }
            },
            vtip: {
              label: "Upozornit na to vtipem nahlas",
              line: "Vidím, že si od nich bereš i salát na doma!",
              reply: "Cože? … Aha.",
              thought: "Otočil se celý vedlejší stůl. Radši bych to slyšela potichu.",
              saw: "Že na špenát upozorníš vtipem, který slyší i vedlejší stůl.",
              note: "Eva se ráda směje, jen ne sama sobě před cizími lidmi. Vtip nahlas udělal z drobnosti představení.",
              insight: "reflektor",
              effects: { comfort: -6, trust: -3, fun: 1 }
            }
          }
        },
        {
          title: "Otázka pro tebe",
          opening: "Ale dost o mně. Co dojalo naposledy tebe? Knížka, film, cokoli.",
          signal: "Odloží vidličku a opře si bradu o dlaň.",
          options: {
            sdilet: {
              label: "Říct něco upřímného o sobě",
              line: "Minulý týden mi soused vrátil vrtačku a přidal k ní bábovku. Úplně mě to rozložilo.",
              reply: "Bábovka s vrtačkou! To je nejhezčí věc, co jsem tento týden slyšela.",
              thought: "Taková malá věc a stojí za vyprávění. Tohle mám u lidí ráda.",
              saw: "Že odpovíš upřímně a drobností z vlastního života.",
              note: "Eva se ptala, protože chtěla poznat i druhou stranu. Upřímná drobnost jí ukázala, že sdílení nejde jen jedním směrem.",
              insight: "sdileni",
              effects: { understanding: 5, spark: 4, trust: 3 }
            },
            vratit: {
              label: "Odbýt to a vrátit řeč k ní",
              line: "Mě nic moc nedojímá. Ale řekni mi ještě o té knížce.",
              reply: "Hm. Tak dobře… V té knížce…",
              thought: "Zeptala jsem se na něco osobního a dostala zpátky svou otázku. Zase vyprávím jen já.",
              saw: "Že se dojetí vyhneš a vrátíš řeč k ní.",
              note: "Eva chtěla, aby sdílení šlo oběma směry. Vrácená otázka v ní nechala pocit, že se svěřuje jen ona.",
              insight: "sdileni",
              effects: { understanding: -3, spark: -3, trust: -1 }
            },
            vtip: {
              label: "Zavtipkovat",
              line: "Mě naposledy dojal účet za elektřinu. Do slz.",
              reply: "Ha! To zná každý. Ale teď vážně?",
              thought: "Vtipné. Jen jsem se fakt ptala vážně.",
              saw: "Že na vážnou otázku odpovíš vtipem.",
              note: "Vtip Evu pobavil, ale na vážnou otázku pořád čekala odpověď.",
              insight: "sdileni",
              effects: { fun: 4, understanding: -2 }
            }
          }
        },
        {
          title: "Knížka v tašce",
          opening: "Mimochodem, tu knížku mám v tašce. Půjčím ti ji, jestli o ni stojíš.",
          signal: "Vytahuje z tašky ohmatanou knihu se záložkou z jízdenky.",
          options: {
            pujcit: {
              label: "Půjčit si ji a vrátit osobně",
              line: "Stojím. Vrátím ti ji osobně, a pak mi povíš, kde přesně jsi u ní vzlykla.",
              reply: "Platí. Jen počítej s tím, že tě z ní pak vyzkouším.",
              thought: "Půjčená knížka znamená, že se uvidíme. A vrácení osobně, to se mi líbí.",
              saw: "Že si knížku půjčíš a rovnou slíbíš, že ji vrátíš osobně.",
              note: "Pro Evu je půjčená knížka malý závazek. Slib vrátit ji osobně z ní udělal pozvání, které patřilo jen jí.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 6, understanding: 3, trust: 2 }
            },
            odmitnout: {
              label: "Zdvořile odmítnout",
              line: "To je milé, ale mám rozečtené tři knížky.",
              reply: "Jasně, chápu. Tak třeba někdy.",
              thought: "Nabídla jsem kus sebe a vrátil se mi zpátky do tašky. No, nevadí.",
              saw: "Že knížku zdvořile odmítneš.",
              note: "Knížka byla pro Evu výzva ke kontaktu. Zdvořilé odmítnutí si vyložila tak, že o další setkání nestojíš.",
              insight: "vyzvy",
              effects: { spark: -4, understanding: -2, trust: 1 }
            },
            koupit: {
              label: "Vyfotit si obálku a koupit si vlastní",
              line: "Vyfotím si obálku a koupím si vlastní. Ať ti tvoje nechybí.",
              reply: "Taky dobře. Doufám, že tě dojme.",
              thought: "Rozumné. Jen jsem ji chtěla půjčit, ne prodat.",
              saw: "Že si obálku vyfotíš a knížku si koupíš.",
              note: "Eva ocenila zájem o knížku. Půjčení by ale znamenalo další setkání a o to přišla.",
              insight: "zajem",
              effects: { understanding: 2, spark: -2 }
            }
          }
        }
      ]
    },
    {
      id: "svatba",
      title: "Svatba kamarádky",
      setting: "Na svatbě kamarádky tě posadili ke stolu s lidmi, které neznáš. Vedle tebe sedí Filip, bratranec ženicha, a zrovna zápasí s kravatou.",
      person: {
        id: "filip", name: "Filip", gender: "m", age: 29, job: "zvukař v divadle",
        weights: { fun: 3, spark: 3, comfort: 1, understanding: 1, trust: 1 },
        values: "Filip přišel na svatbu hlavně tancovat. Nejvíc ho baví lidi, kteří se nebojí trochu ztrapnit."
      },
      outcomes: {
        agreed: "Filip čeká, až mu napíšeš",
        high: "Filip by tě rád viděl i po svatbě",
        mid: "Filip si tě pamatuje jako fajn společnost u stolu",
        low: "Filip si ze svatby pamatuje hlavně dort"
      },
      moments: [
        {
          title: "Kravata",
          opening: "Promiň, umíš uvázat kravatu? Já to naposledy zvládl na maturitě.",
          signal: "Drží kravatu jako mrtvou rybu a směje se sám sobě.",
          options: {
            pomoct: {
              label: "Pomoct mu a přiznat, že to taky neumíš",
              line: "Neumím, ale návod na internetu to umí. Dej sem, zkusíme to spolu.",
              reply: "Spolu, to je plán. Když to dopadne špatně, budeme se smát oba.",
              thought: "Taky to neumí a nedělá z toho vědu. S tímhle se ten večer dá přežít.",
              saw: "Že nic nepředstíráš a pustíš se do toho s ním.",
              note: "Filipa baví lidi, kteří se nebojí ztrapnit. Společný boj s kravatou ho naladil líp než jakákoli dokonalost.",
              insight: "sdileni",
              effects: { fun: 6, comfort: 4, spark: 2 }
            },
            poradit: {
              label: "Poradit mu, ať ji vynechá",
              line: "Sundej ji. Za hodinu ji tu stejně budou mít všichni kolem hlavy.",
              reply: "Ha, to je pravda. … Jenže máma by mě zabila.",
              thought: "Dobrý vtip, ale pořád tu sedím s kravatou v ruce.",
              saw: "Že mu poradíš kravatu vynechat.",
              note: "Rada Filipa pobavila, s kravatou mu ale nepomohla. Prosbu o pomoc obešla vtipem.",
              insight: "vyzvy",
              effects: { fun: 3, comfort: -2 }
            },
            prejit: {
              label: "Dělat, že to neslyšíš",
              line: "Hm, kde mám jmenovku…",
              reply: "Aha. Tak nic.",
              thought: "Zeptal jsem se na pomoc a dostal jsem záda. Tak to bude dlouhý večer.",
              saw: "Že jeho prosbu přejdeš.",
              note: "Otázka na kravatu byla pro Filipa výzva ke kontaktu. Přejitá prosba mu dala najevo, že o rozhovor nestojíš.",
              insight: "vyzvy",
              effects: { fun: -3, spark: -3, comfort: -2 }
            }
          }
        },
        {
          title: "Ploužák",
          scene: "DJ pustí ploužák. Páry se zvedají od stolů.",
          opening: "Tak co, zatancuješ si? Klidně jen tak ze srandy.",
          signal: "Natahuje ruku, ale napůl se směje, jako by počítal i s odmítnutím.",
          options: {
            tancit: {
              label: "Jít tancovat",
              line: "Jasně. Jen upozorňuju, že tancuju jako skládací metr.",
              reply: "Já jako žehlicí prkno. Budeme ladit.",
              thought: "Skládací metr! Tohle bude nejlepší ploužák večera.",
              saw: "Že pozvání přijmeš a ještě si z vlastního tance uděláš legraci.",
              note: "Filip přišel tancovat a nejvíc ho baví lidi, kteří se umí ztrapnit s úsměvem. Pochybnosti o vlastním tanci nikdo kolem neřešil.",
              insight: "reflektor",
              effects: { fun: 6, spark: 6 }
            },
            ne: {
              label: "Říct, že tancovat nechceš",
              line: "Díky, ale netancuju. Klidně ti tu ale pohlídám místo.",
              reply: "Jasně, žádný problém. Dojdu si pro dort a vrátím se.",
              thought: "Netancuje, to je v pohodě. Aspoň to zaznělo na rovinu a s úsměvem.",
              saw: "Že řekneš na rovinu, že netancuješ, a nabídneš mu místo u stolu.",
              note: "Filip má rád tanec, ale ještě radši ví, na čem je. Jasné „ne“ s úsměvem mu nevadilo.",
              insight: "ne",
              effects: { trust: 4, spark: -2, comfort: 2 }
            },
            koleno: {
              label: "Vymluvit se na bolavé koleno",
              line: "Bolí mě koleno. Starý fotbalový úraz.",
              reply: "Aha… Tak to je škoda.",
              thought: "Bolavé koleno… Tak jo. Asi o tanec se mnou nestojí.",
              saw: "Že tanec odmítneš kvůli koleni.",
              note: "Za půl hodiny Filip viděl, jak u další písničky skáčeš s nevěstou. Výmluva ho zamrzela víc, než by ho zamrzelo obyčejné ne.",
              insight: "lez",
              effects: { trust: -5, spark: -3 }
            }
          }
        },
        {
          title: "Poslední autobus",
          opening: "Za chvíli jede poslední autobus do města. Jedeš taky?",
          signal: "Přehodí si sako přes rameno a čeká u dveří sálu.",
          options: {
            autobus: {
              label: "Jet s ním a cestou si povídat",
              line: "Jedu. A cestou mi povíš, jak ta kravata nakonec přežila večer.",
              reply: "To je na dlouho. Naštěstí autobus jede přes všechny vesnice.",
              thought: "Ještě hodina povídání. Ani jsem nedoufal, že to takhle skončí.",
              saw: "Že pojedeš s ním a navážeš na kravatu z večera.",
              note: "Filip si ze svatby odnesl hlavně cestu domů. Návrat ke kravatě z úvodu dal večeru hezký konec.",
              insight: "vrchol-konec",
              effects: { spark: 5, fun: 3, comfort: 2 }
            },
            cislo: {
              label: "Požádat ho o číslo",
              line: "Já ještě zůstanu. Dáš mi na sebe číslo? Ať víme, jak dopadne ta kravata.",
              reply: "Kravata dopadne v pračce. Tady máš číslo, napiš, ať vím, že jsi to ty.",
              thought: "Chce moje číslo. To je nejlepší konec svatby, co si pamatuju.",
              saw: "Že si řekneš o číslo a navážeš na kravatu.",
              note: "Filipa potěšilo, že o něj stojíš přímo. Žádost o číslo s odkazem na společný večer patřila jen jemu.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 6, fun: 3, trust: 2 }
            },
            odejit: {
              label: "Odejít s krátkým ahoj",
              line: "Já už půjdu. Ahoj.",
              reply: "Ahoj…?",
              thought: "Celý večer spolu u stolu a pak jen „ahoj“. Asi jsem si to celé vysnil.",
              saw: "Že se rozloučíš jedním „ahoj“ a hned odejdeš.",
              note: "Filip si ze svatby zapamatoval hlavně konec. Rychlé „ahoj“ přebilo i to, co bylo předtím fajn.",
              insight: "vrchol-konec",
              effects: { spark: -4, comfort: -3 }
            }
          }
        }
      ]
    },
    {
      id: "poletech",
      title: "První rande po letech",
      setting: "Věra ti na seznamce pro lidi nad padesát napsala jako první. Teď sedíte v kavárně a ona nervózně míchá čaj, i když do něj nedala cukr.",
      person: {
        id: "vera", name: "Věra", gender: "f", age: 61, job: "zdravotní sestra v důchodu",
        weights: { comfort: 3, understanding: 3, trust: 1, fun: 1, spark: 1 },
        values: "Věra je po letech zase na rande a je nervózní. Nejvíc jí pomůže klid a člověk, který ji nechá mluvit i o tom, co bolí."
      },
      outcomes: {
        agreed: "Věra se těší na čtvrteční čaj",
        high: "Věra by šla na druhé rande",
        mid: "Věra si druhé rande ještě rozmyslí",
        low: "Věra další rande nechce"
      },
      moments: [
        {
          title: "Nervozita",
          opening: "Promiň, já jsem naposledy byla na rande, když se ještě platilo korunami československými.",
          signal: "Míchá čaj už třetí minutu a dívá se do hrnku.",
          options: {
            priznat: {
              label: "Přiznat vlastní nervozitu",
              line: "Nervozita je tu na obou stranách stolu. Ráno se mi třikrát nepovedlo zavázat boty.",
              reply: "Třikrát boty! Tak to se mi hned uleví. Já ráno zapomněla brýle v lednici.",
              thought: "Nejsem v tom sama. Najednou se mi dýchá líp.",
              saw: "Že přiznáš vlastní nervozitu a přidáš k ní historku.",
              note: "Věru uklidnilo, že nervózní není sama. Svěřená drobnost jí dala odvahu přidat vlastní.",
              insight: "sdileni",
              effects: { comfort: 6, understanding: 3, fun: 2 }
            },
            uklidnit: {
              label: "Říct jí, ať nic neřeší",
              line: "Nemusíš být vůbec nervózní. Je to jen kafe.",
              reply: "No jo. Jen kafe.",
              thought: "Jen kafe… Pro mě je to první rande po čtyřiceti letech.",
              saw: "Že její nervozitu zlehčíš.",
              note: "Věra to myslela vážně. Rada, ať nic neřeší, jí vzala chuť o tom mluvit. Víc by jí pomohla otázka, jak se cítí.",
              insight: "doptavani",
              effects: { comfort: -2, understanding: -3 }
            },
            koruny: {
              label: "Zavtipkovat o korunách",
              line: "Československé koruny? Tak tohle kafe platím já, ať to nemusíš přepočítávat.",
              reply: "Ha! To je od tebe hezké. Ale platit budu já, jsem staromódní.",
              thought: "Vtipné, zasmála jsem se. Nervózní jsem ale pořád.",
              saw: "Že na její přiznání odpovíš vtipem.",
              note: "Přiznaná nervozita byla pro Věru výzva ke kontaktu. Vtip ji rozesmál, ale o nervozitě samotné už nikdo nepromluvil.",
              insight: "vyzvy",
              effects: { fun: 4, comfort: 1, understanding: -1 }
            }
          }
        },
        {
          title: "Jarda",
          opening: "Můj Jarda by se teď smál, jak se tu třesu. Bylo mu šedesát, když umřel.",
          signal: "Na chvíli se odmlčí a otáčí prstenem, který nosí na řetízku.",
          options: {
            zeptat: {
              label: "Jemně se na Jardu zeptat",
              line: "Jaký byl? Klidně mi o něm povídej.",
              reply: "Tvrdohlavý. A uměl spravit cokoli kromě vlastních bot.",
              thought: "Na Jardu se mě už dlouho nikdo nezeptal. Tohle je hezčí než jakákoli lichotka.",
              saw: "Že se zeptáš na Jardu a necháš ji mluvit.",
              note: "Věra nechtěla, aby se její minulost obcházela. Otázka na Jardu jí ukázala, že může být na rande celá.",
              insight: "doptavani",
              effects: { understanding: 7, trust: 3, comfort: 2 }
            },
            tema: {
              label: "Rychle změnit téma",
              line: "To je mi líto. Hele, a máš ráda kremrole?",
              reply: "Kremrole? … Jo, mám.",
              thought: "Řekla jsem o Jardovi jednu větu a hned jsme u kremrolí. Asi se o tom nemá mluvit.",
              saw: "Že po zmínce o Jardovi rychle přejdeš jinam.",
              note: "Věra chtěla o Jardovi říct víc. Rychlé nové téma jí naznačilo, že tohle téma tu nemá místo.",
              insight: "navazuj",
              effects: { understanding: -4, comfort: -2 }
            },
            ticho: {
              label: "Chvíli nic neříkat",
              line: "…",
              reply: "Promiň. Asi jsem to neměla říkat.",
              thought: "Ticho. Nevím, jestli jsem tím rande nezkazila.",
              saw: "Že po zmínce o Jardovi chvíli mlčíš.",
              note: "Ticho mělo být ohleduplné, Věra ho ale vzala jako rozpaky. Stačilo říct, že klidně může pokračovat.",
              insight: "ticho",
              effects: { understanding: 1, comfort: -3 }
            }
          }
        },
        {
          title: "Mourek",
          opening: "Musím domů. Mourek má večeři v šest a je přesný jako vlak. Teda jako vlaky dřív.",
          signal: "Pomalu si zapíná kabát a ještě jednou se na tebe podívá.",
          options: {
            ctvrtek: {
              label: "Navrhnout konkrétní další schůzku",
              line: "Co takhle příští čtvrtek? Stejná kavárna. A vezmi fotku Jardy i Mourka.",
              reply: "Čtvrtek platí. Fotky přinesu, jen Mourek je na nich vždycky zamračený.",
              thought: "Chce vidět i Jardu. Tohle už není jen kafe.",
              saw: "Že navrhneš konkrétní den a navážeš na to, co ti svěřila.",
              note: "Věru potěšil konkrétní návrh. Pozvání, ve kterém bylo místo i pro Jardu, patřilo jen jí.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 4, comfort: 4, understanding: 3 }
            },
            doprovodit: {
              label: "Doprovodit ji na tramvaj",
              line: "Doprovodím tě na tramvaj. Mourek přece nesmí čekat.",
              reply: "To je od tebe milé. Kdo dneska ještě doprovází na tramvaj?",
              thought: "Doprovod na tramvaj, jako za mlada. Tak tohle jsem nečekala.",
              saw: "Že ji doprovodíš a pamatuješ si, že spěchá kvůli Mourkovi.",
              note: "Věra si odnesla hlavně konec večera. Doprovod na tramvaj jí připomněl, jak se kdysi chodilo na rande.",
              insight: "vrchol-konec",
              effects: { comfort: 5, spark: 3 }
            },
            nechat: {
              label: "Nechat další krok na ní",
              line: "Tak ať se Mourek nezlobí. Ozvi se, kdybys chtěla.",
              reply: "Jo… Tak ahoj.",
              thought: "„Kdybys chtěla.“ Takže to celé zůstává na mně.",
              saw: "Že rozhodnutí o další schůzce necháš na ní.",
              note: "Věra je po letech na rande nejistá. Věta „ozvi se, kdybys chtěla“ přehodila celé rozhodnutí na ni.",
              insight: "zajem",
              effects: { spark: -3, comfort: -2, trust: 1 }
            }
          }
        }
      ]
    },
    {
      id: "pise",
      title: "Píše… a zmizí",
      setting: "Den po prvním rande s Adamem ti v telefonu naskočí „Adam píše…“. Pak zmizí. Pak zase naskočí. Pak zmizí.",
      person: {
        id: "adam", name: "Adam", gender: "m", age: 24, job: "student medicíny",
        weights: { comfort: 3, spark: 2, trust: 2, understanding: 1, fun: 1 },
        values: "Adam je po prvním rande nervózní a každou zprávu píše třikrát. Nejvíc mu pomůže, když ví, na čem je."
      },
      outcomes: {
        agreed: "Adam se těší na páteční pivo",
        high: "Adam by šel na druhé rande",
        mid: "Adam si druhé rande ještě rozmyslí",
        low: "Adam další rande nechce"
      },
      moments: [
        {
          title: "Píše…",
          scene: "„Píše…“ naskočí potřetí. Po deseti minutách přijde jediné slovo:",
          opening: "Ahoj 🙂",
          signal: "Na zprávu, kterou psal deset minut, je dost krátká.",
          options: {
            vtip: {
              label: "Vlídně si z toho udělat legraci",
              line: "Ahoj! Tohle „ahoj“ vypadalo podle „píše…“ na román. Dalo to práci?",
              reply: "😅 Takže to bylo vidět. Přepisoval jsem to asi pětkrát.",
              thought: "Trapné… ale vlastně se mi ulevilo. Teď už nemusím dělat, že jsem v klidu.",
              saw: "Že si všimneš jeho váhání a vlídně si z něj uděláš legraci.",
              note: "Adam se bál, že jeho váhání bude vidět. Vlídný vtip mu ukázal, že to nevadí a že může psát normálně.",
              insight: "reflektor",
              effects: { comfort: 5, fun: 3, trust: 2 }
            },
            kratce: {
              label: "Odpovědět stejně krátce",
              line: "Ahoj.",
              reply: "Jak se máš?",
              thought: "Jedno slovo zpátky. Asi to včera nebylo tak dobré, jak jsem myslel.",
              saw: "Že odpovíš stejně krátce jako on.",
              note: "Adamovo krátké „ahoj“ byla výzva ke kontaktu. Stejně krátká odpověď mu přidala nejistotu, jestli o rozhovor stojíš.",
              insight: "vyzvy",
              effects: { comfort: -4, spark: -2 }
            },
            vrele: {
              label: "Napsat, co se ti na rande líbilo",
              line: "Ahoj! Včera to bylo fajn. Pořád se směju té historce s kostlivcem z anatomie.",
              reply: "Fakt? Já se bál, že jsem to s tou anatomií přehnal.",
              thought: "Pamatuje si i kostlivce! Tak to jsem asi nemusel přepisovat zprávu pětkrát.",
              saw: "Že napíšeš, co se ti líbilo, a připomeneš konkrétní chvíli.",
              note: "Adam si celou noc přehrával, jestli rande nezkazil. Konkrétní vzpomínka mu vzala nejistotu.",
              insight: "zajem",
              effects: { comfort: 6, spark: 4, trust: 2 }
            }
          }
        },
        {
          title: "Tři odstavce",
          scene: "Adam pošle dlouhou zprávu. Píše, že se před rande bál, že bude mluvit jen o škole.",
          opening: "…takže jestli jsem byl včera moc ukecaný, tak sorry. Mám zkouškové a nemyslím na nic jiného.",
          signal: "Zpráva má tři odstavce a na konci smajlík s kapkou potu.",
          options: {
            sdilet: {
              label: "Svěřit se s vlastní nervozitou",
              line: "Vůbec ne. Upřímně, nervozita seděla na obou stranách stolu. Mně se cestou třásly ruce.",
              reply: "Fakt? Tak to se mi hned líp dýchá.",
              thought: "Nebyl jsem v tom sám. Teď už vím, že můžu psát normálně.",
              saw: "Že mu na upřímnost odpovíš vlastní upřímností.",
              note: "Adam se svěřil s obavou a čekal, jestli to nevyzní hloupě. Upřímná odpověď z druhé strany mu dodala odvahu.",
              insight: "sdileni",
              effects: { comfort: 5, trust: 4, spark: 2 }
            },
            rada: {
              label: "Poradit mu, jak se učit",
              line: "To dáš! Zkus učení po pětadvaceti minutách s pauzou, mně to hrozně pomohlo.",
              reply: "Jo, díky… Zkusím to.",
              thought: "Rada na učení. Já jsem ale psal hlavně o včerejšku.",
              saw: "Že na jeho zprávu odpovíš radou ke zkouškovému.",
              note: "Adam nepsal kvůli učení, ale kvůli rande. Rada minula, na co se doopravdy ptal.",
              insight: "vyzvy",
              effects: { understanding: -2, comfort: -2, fun: 1 }
            },
            palec: {
              label: "Poslat palec nahoru",
              line: "👍",
              reply: "Ok.",
              thought: "Tři odstavce a palec. Asi jsem to fakt přehnal.",
              saw: "Že na tři odstavce pošleš jen palec.",
              note: "Pro Adama byla ta zpráva odvážná. Palec nahoru si vyložil tak, že ji na druhé straně nikdo nečetl.",
              insight: "vyzvy",
              effects: { comfort: -5, trust: -2, spark: -2 }
            }
          }
        },
        {
          title: "Pátek",
          opening: "V pátek mi končí zkouškové. Konečně budu zase člověk.",
          signal: "Zpráva visí bez otazníku, jako by čekal, co s ní uděláš.",
          options: {
            patek: {
              label: "Navrhnout oslavu v pátek",
              line: "Tak v pátek slavíme konec zkouškového? Já zvu na první pivo, ty vybereš místo.",
              reply: "Beru! Znám podnik, kde se točí pivo a nikdo nemluví o anatomii.",
              thought: "Pátek, pivo a žádná anatomie. Tohle si dám do kalendáře hned.",
              saw: "Že navrhneš konkrétní den a navážeš na to, co mu končí.",
              note: "Adam nevěděl, jestli smí další setkání navrhnout sám. Konkrétní návrh s jeho pátkem to rozhodl za něj.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 6, comfort: 3, trust: 2 }
            },
            stesti: {
              label: "Popřát mu hodně štěstí",
              line: "Tak hodně štěstí u zkoušky! Držím palce.",
              reply: "Díky! 🙏",
              thought: "Hodně štěstí… Takže o pátku nic. Asi jsem to napsal moc nenápadně.",
              saw: "Že popřeješ štěstí a na pátek nenavážeš.",
              note: "Zmínka o pátku byla pro Adama výzva ke kontaktu. Přání štěstí bylo milé, ale pozvání se nedočkal.",
              insight: "vyzvy",
              effects: { trust: 1, spark: -3 }
            },
            dnes: {
              label: "Navrhnout, ať se sejdete ještě dnes",
              line: "Proč čekat do pátku? Pojď dneska na kafe!",
              reply: "Dneska? Mám zítra zkoušku. Nezlob se, ale ne.",
              thought: "Dneska? Zítra mám patologii. Je to milé, ale tlačí to.",
              saw: "Že navrhneš setkání hned, i když má zítra zkoušku.",
              note: "Adam měl zítra zkoušku a návrh na dnešek ho dostal do úzkých. Odmítnout mu bylo nepříjemné.",
              insight: "ne",
              effects: { comfort: -4, spark: 1, trust: -1 }
            }
          }
        }
      ]
    },
    {
      id: "tramvaj",
      title: "Poslední tramvaj",
      setting: "Druhé rande s Radkem se protáhlo. Je půl dvanácté, poslední tramvaj ti jede za čtyři minuty a Radek tě doprovází na zastávku.",
      person: {
        id: "radek", name: "Radek", gender: "m", age: 52, job: "truhlář",
        weights: { trust: 3, comfort: 2, spark: 2, understanding: 1, fun: 1 },
        values: "Radek je rozvedený a na rande chodí opatrně. Nejvíc si cení, když se na druhého může spolehnout a nic se nežene."
      },
      outcomes: {
        agreed: "Radek tě v sobotu čeká v dílně",
        high: "Radek by šel na třetí rande",
        mid: "Radek si třetí rande ještě rozmyslí",
        low: "Radek třetí rande nechce"
      },
      moments: [
        {
          title: "Cestou na zastávku",
          opening: "Víš, co mám dneska slepené? Kolébku pro vnučku, zbývá ji jen obrousit. Zeť chtěl koupit nějakou z IKEA, tak jsem se urazil.",
          signal: "Mluví rychleji než celý večer a rukama ukazuje, jak je kolébka velká.",
          options: {
            doptat: {
              label: "Doptat se na kolébku",
              line: "Počkej, z jakého dřeva? A bude se houpat, nebo se jen tvářit?",
              reply: "Z třešně! A houpat se bude, to si piš. Ukážu ti fotku.",
              thought: "Ptá se na dřevo! Na to se mě nikdo nezeptal od vyučení.",
              saw: "Že se doptáš na detaily jeho práce.",
              note: "Radek o práci mluví rád, ale málokdo se doptá. Otázka na dřevo mu ukázala, že ho posloucháš doopravdy.",
              insight: "doptavani",
              effects: { understanding: 5, trust: 4, comfort: 2 }
            },
            spech: {
              label: "Upozornit, že ti ujede tramvaj",
              line: "To zní krásně, ale musíme přidat. Za čtyři minuty mi to jede.",
              reply: "Jasně, jasně. Pospíšíme.",
              thought: "Zrovna jsem se rozpovídal. Ale tramvaj nepočká, to je pravda.",
              saw: "Že ho kvůli tramvaji přerušíš.",
              note: "Radek pochopil, že tramvaj nepočká. Jen ho mrzelo, že kolébka skončila uprostřed věty.",
              insight: "navazuj",
              effects: { comfort: -1, understanding: -2, trust: 1 }
            },
            ikea: {
              label: "Zavtipkovat o IKEA",
              line: "V IKEA mají kolébku za tisícovku a k ní imbusový klíč zdarma.",
              reply: "No právě! Imbusový klíč. To je přesně ten problém.",
              thought: "Vtipné. Jen nevím, jestli si nemyslí, že je celá ta kolébka zbytečná.",
              saw: "Že na jeho kolébku odpovíš vtipem o IKEA.",
              note: "Kolébka byla pro Radka výzva ke kontaktu. Vtip ho pobavil, ale nevěděl, jestli jeho práci nebereš na lehkou váhu.",
              insight: "vyzvy",
              effects: { fun: 3, trust: -2, understanding: -1 }
            }
          }
        },
        {
          title: "Na zastávce",
          scene: "Tramvaj už je vidět na konci ulice.",
          opening: "Můžu tě obejmout na rozloučenou?",
          signal: "Ruce drží u těla a čeká na odpověď.",
          options: {
            ano: {
              label: "Říct ano a obejmout ho",
              line: "Jasně, pojď sem.",
              reply: "Tohle bylo dobré objetí. Na takové se nezapomíná.",
              thought: "Zeptal jsem se a bylo to správně. Teď to objetí znamená víc.",
              saw: "Že na jeho otázku odpovíš jasným ano.",
              note: "Radek se ptá, protože chce mít jistotu. Jasné ano mu dalo objetí, kvůli kterému se nemusel bát.",
              insight: "souhlas",
              effects: { trust: 4, spark: 4, comfort: 3 }
            },
            ne: {
              label: "Říct, že radši ne",
              line: "Radši ne, ale díky, že se ptáš. Mávnu ti z tramvaje.",
              reply: "Jasně. Mávni, budu čekat.",
              thought: "„Ne“ s úsměvem a s mávnutím. To beru, takhle je to v pohodě.",
              saw: "Že řekneš ne a poděkuješ za otázku.",
              note: "Radek se ptal, aby si byl jistý. Jasné ne s poděkováním mu nevadilo, protože věděl, na čem je. Jiskry jen trochu ubylo.",
              insight: "souhlas",
              effects: { trust: 6, comfort: 2, spark: -1 }
            },
            vahat: {
              label: "Zaváhat a nic neříct",
              line: "…",
              reply: "Promiň, to byla hloupá otázka. Tvoje tramvaj.",
              thought: "Ticho. Asi jsem to přehnal. Radši bych slyšel ne než nic.",
              saw: "Že na jeho otázku chvíli neodpovíš.",
              note: "Radek nevěděl, co ticho znamená, a vzal ho jako odmítnutí. Jasné ano nebo ne by mu pomohlo víc.",
              insight: "ticho",
              effects: { comfort: -4, trust: -2, spark: -2 }
            }
          }
        },
        {
          title: "Ráno",
          scene: "Ráno ti pípne zpráva.",
          opening: "Dobré ráno. Včera jsem ti zapomněl říct, že to byl nejhezčí večer za dlouho.",
          signal: "Zprávu poslal v 6.12. Truhláři vstávají brzo.",
          options: {
            dilna: {
              label: "Odepsat, že taky, a chtít vidět kolébku",
              line: "Pro mě taky. Ukážeš mi tu kolébku, až bude hotová?",
              reply: "Rád. V sobotu ji brousím, přijď se podívat do dílny.",
              thought: "Chce vidět kolébku. Tohle je víc než zdvořilost.",
              saw: "Že odpovíš stejně upřímně a navážeš na jeho kolébku.",
              note: "Radek se o druhé rád stará, ale sám si řekne o málo. Zájem o jeho práci mu ukázal, že o něj stojíš doopravdy.",
              insight: "zajem",
              agrees: true,
              effects: { spark: 5, trust: 4, comfort: 2 }
            },
            srdce: {
              label: "Poslat srdíčko",
              line: "❤️",
              reply: "🙂",
              thought: "Srdíčko je hezké. Jen nevím, jestli znamená „taky“, nebo „díky, ahoj“.",
              saw: "Že na jeho zprávu pošleš jen srdíčko.",
              note: "Radka ta zpráva stála odvahu. Srdíčko bylo milé, ale nechalo ho hádat.",
              insight: "vyzvy",
              effects: { comfort: 1, trust: -1, spark: 1 }
            },
            vecer: {
              label: "Odepsat až večer",
              line: "Ahoj, promiň, celý den v jednom kole. Taky to bylo fajn!",
              reply: "Jasně, chápu. Hezký večer.",
              thought: "Celý den nic. Už jsem si říkal, že jsem to ráno psal zbytečně.",
              saw: "Že odepíšeš až večer.",
              note: "Radek čekal celý den a ticho si vyložil jako odmítnutí. Pozdní odpověď ho uklidnila jen napůl.",
              insight: "ticho",
              effects: { comfort: -3, trust: -2, spark: -1 }
            }
          }
        }
      ]
    }
  ];

  // The player's own calendar day, so the situation changes at their midnight.
  function dayKey(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, "0")).join("-");
  }

  function dayCount(key) {
    const [year, month, day] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  }

  // Situace dne č. 1 is the first day, and every later day has the next number.
  function forNumber(number, sharedId) {
    const date = new Date((dayCount(first) + number - 1) * 86400000);
    const key = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()].map(part => String(part).padStart(2, "0")).join("-");
    // A shared link may come from the original five-situation rotation.
    const previous = situations[(number - 1) % firstRound];
    const situation = previous && previous.id === sharedId ? previous : situations[(number - 1) % situations.length];
    return { key, number, situation };
  }

  // Days before the first one, from a wrong clock, still show the first situation.
  function forDay(key) {
    return forNumber(Math.max(1, dayCount(key) - dayCount(first) + 1));
  }

  // Saved days more than a week older than the one being played can go. A recent day stays,
  // because another tab may still be finishing it after midnight, and so does a newer one,
  // in case the clock or the time zone went back.
  function older(keys, key, keep = 7) {
    return keys.filter(other => /^\d{4}-\d{2}-\d{2}$/.test(other) && dayCount(other) < dayCount(key) - keep);
  }

  // A saved day is played with the situation it was started with, even if the turns have changed
  // since. Saves name their situation; older ones come from the time when five situations took turns.
  function resolve(day, raw) {
    const named = raw && typeof raw.situation === "string" ? situations.find(situation => situation.id === raw.situation) : null;
    const earlier = raw && raw.situation === undefined ? situations[(day.number - 1) % firstRound] : null;
    for (const situation of [named, earlier]) {
      if (!situation) continue;
      const run = restore(situation, raw);
      if (run.moves.length) return { day: { ...day, situation }, run };
    }
    return { day, run: restore(day.situation, raw) };
  }

  // The reply comes from the person unless the option names someone else, like Hana's mum.
  function exchange(situation, index, option) {
    const chosen = situation.moments[index].options[option];
    return { ...chosen, speaker: chosen.speaker || null };
  }

  // The options take turns at the top, so the best move does not always come first.
  function order(situation, index) {
    const options = Object.keys(situation.moments[index].options);
    const shift = (situations.indexOf(situation) + index) % options.length;
    return options.slice(shift).concat(options.slice(0, shift));
  }

  function restore(situation, raw) {
    const valid = raw && Array.isArray(raw.moves) && raw.moves.length <= situation.moments.length &&
      typeof raw.showReply === "boolean" && (!raw.showReply || raw.moves.length > 0) &&
      Array.from(raw.moves).every((option, index) =>
        typeof option === "string" && Object.hasOwn(situation.moments[index].options, option));
    return valid ? { moves: Array.from(raw.moves), showReply: raw.showReply } : { moves: [], showReply: false };
  }

  function same(a, b) {
    return a.showReply === b.showReply && a.moves.length === b.moves.length && a.moves.every((option, i) => option === b.moves[i]);
  }

  // One step of the game: a move, or going on from a reply when no option is given. It applies only
  // to the state the tab showed. If another tab got there first, the saved state stays and nothing is written.
  function step(situation, saved, shown, option) {
    if (!same(saved, shown)) return { run: saved, written: false };
    if (option === undefined) {
      return saved.showReply ? { run: { moves: [...saved.moves], showReply: false }, written: true } : { run: saved, written: false };
    }
    const index = saved.moves.length;
    if (saved.showReply || index >= situation.moments.length || typeof option !== "string" ||
        !Object.hasOwn(situation.moments[index].options, option)) {
      return { run: saved, written: false };
    }
    return { run: { moves: [...saved.moves, option], showReply: true }, written: true };
  }

  function openSaves(storage) {
    const memory = new Map();

    function read(day) {
      const cached = memory.get(day.key);
      let raw = null;
      try {
        raw = storage?.getItem(savePrefix + day.key) ?? null;
      } catch {
        if (cached) return cached;
      }
      // Keep unsaved moves while the value on disk is still the one this tab played from.
      if (cached && cached.raw === raw) return cached;
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch {
        // An unreadable save starts this day's scene again.
      }
      const state = { ...resolve(day, data), raw, temporary: false };
      if (state.run.moves.length) memory.set(day.key, state);
      else memory.delete(day.key);
      return state;
    }

    function advance(day, shown, option) {
      const current = read(day);
      if (current.day.situation !== day.situation) return;
      const { run, written } = step(day.situation, current.run, shown, option);
      if (!written) return;
      const next = { ...current, run };
      const value = JSON.stringify({ situation: day.situation.id, ...run });
      try {
        storage.setItem(savePrefix + day.key, value);
        next.raw = value;
        next.temporary = false;
      } catch {
        next.temporary = true;
      }
      memory.set(day.key, next);
    }

    function forget(key) {
      for (const dayKey of key === null ? memory.keys() : [key]) {
        // A queued removal may arrive after another tab has already saved here again.
        try {
          if (storage.getItem(savePrefix + dayKey) !== null) continue;
        } catch {
          // The tab still received a removal even if it can no longer read the store.
        }
        memory.delete(dayKey);
      }
    }

    return { read, advance, forget };
  }

  function standing(situation, moves) {
    return tally(moves.map((option, index) => exchange(situation, index, option).effects));
  }

  function rating(situation, moves) {
    return rate(situation.person.weights, standing(situation, moves));
  }

  // How one move landed with this person: their weighted change across the five meters.
  function landing(situation, index, option) {
    const { weights } = situation.person;
    const { effects } = exchange(situation, index, option);
    let sum = 0;
    let weight = 0;
    for (const meter of meters) {
      sum += (effects[meter.id] || 0) * weights[meter.id];
      weight += weights[meter.id];
    }
    const change = sum / weight;
    return change >= 2 ? "good" : change >= -1 ? "mixed" : "bad";
  }

  // A meeting the person has just agreed to is the ending, whatever the rating. Otherwise the rating decides.
  function ending(situation, moves) {
    const last = moves.length === situation.moments.length && situation.moments[moves.length - 1].options[moves[moves.length - 1]];
    if (last && last.agrees) return "agreed";
    const score = rating(situation, moves);
    return score >= 7 ? "high" : score >= 5 ? "mid" : "low";
  }

  function outcome(situation, moves) {
    return situation.outcomes[ending(situation, moves)];
  }

  // A good result dares friends to match it, a weaker one to beat it.
  function shareLine(situation, moves) {
    const good = ["agreed", "high"].includes(ending(situation, moves));
    return `${outcome(situation, moves)}. ${good ? "Zvládneš to taky?" : "Zvládneš to líp?"}`;
  }

  // A shared result identifies the scene even when the sender started it in an older rotation.
  function link(day) {
    return `${site}#situace/${day.number}?scena=${encodeURIComponent(day.situation.id)}`;
  }

  // The shared result shows how each move landed, never which move it was.
  function shareText(day, moves) {
    const squares = moves.map((option, index) => landings[landing(day.situation, index, option)].square).join("");
    return `Klapne to? · Situace dne č. ${day.number}\n${squares}\n${shareLine(day.situation, moves)}\n${link(day)}`;
  }

  // Every insight a situation can show is one the journal knows.
  for (const situation of situations) {
    for (const moment of situation.moments) {
      for (const option of Object.values(moment.options)) {
        if (!Object.hasOwn(insights, option.insight)) throw new Error("Neznámý poznatek: " + option.insight);
      }
    }
  }

  return {
    first, savePrefix, landings, situations, dayKey, forDay, forNumber, older, resolve, exchange, order, restore, same, step, openSaves,
    standing, rating, landing, ending, outcome, shareLine, link, shareText
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = dailyStory;
