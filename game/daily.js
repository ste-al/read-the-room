// Situace dne: one short scene a day, the same for everyone, played in three moves.
// Each move is one of three options. The result can be shared without giving the moves away.
const dailyStory = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const { meters, insights, tally, rate } = story;
  const first = "2026-11-29";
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
  function forNumber(number) {
    const date = new Date((dayCount(first) + number - 1) * 86400000);
    const key = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()].map(part => String(part).padStart(2, "0")).join("-");
    return { key, number, situation: situations[(number - 1) % situations.length] };
  }

  // Days before the first one, from a wrong clock, still show the first situation.
  function forDay(key) {
    return forNumber(Math.max(1, dayCount(key) - dayCount(first) + 1));
  }

  // Saved days that are older than the one being played and can go. Newer ones stay,
  // in case the clock or the time zone went back.
  function older(keys, key) {
    return keys.filter(other => /^\d{4}-\d{2}-\d{2}$/.test(other) && other < key);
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

  // The link keeps the number, so friends can tell whether they got the same situation.
  function link(day) {
    return `${site}#situace/${day.number}`;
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
    first, landings, situations, dayKey, forDay, forNumber, older, exchange, order, restore, same, step,
    standing, rating, landing, ending, outcome, shareLine, link, shareText
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = dailyStory;
