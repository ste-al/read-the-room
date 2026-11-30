// Classic scripts also run when index.html is opened directly from disk.
const cafeStory = (() => {
  const tones = { warm: "Vřele", playful: "S nadsázkou" };

  // Five separate readings instead of one "love" score. Players see them only in the Other Side.
  const meters = [
    { id: "comfort", label: "Pohodlí" },
    { id: "spark", label: "Jiskra" },
    { id: "fun", label: "Zábava" },
    { id: "understanding", label: "Porozumění" },
    { id: "trust", label: "Důvěra" }
  ];
  const baseline = 50;

  // General principles behind the reactions. Each one says where it comes from.
  const insights = {
    doptavani: {
      category: "Rozhovor",
      title: "Doptávej se",
      text: "Ve studii rychlého seznamování lidé po každém rozhovoru uvedli, jestli by se chtěli vidět znovu. Častěji odpověděli ano u lidí, kteří se víc doptávali.",
      tip: "Než přejdeš jinam, zeptej se ještě na jeden detail z odpovědi.",
      source: { label: "Huang a kol., 2017", url: "https://doi.org/10.1037/pspi0000097" }
    },
    navazuj: {
      category: "Rozhovor",
      title: "Kdy otevřít nové téma?",
      text: "Ve studii autoři rozlišovali otázky na detail předchozí odpovědi a otázky, které rozhovor zavedly jinam. U stolu můžeš sledovat, jestli se druhý k nové otázce s chutí přidá.",
      tip: "Dej druhému čas dokončit myšlenku. Když příběh dozněl, zkus se zeptat třeba na to, co ho teď baví.",
      source: { label: "Huang a kol., 2017", url: "https://doi.org/10.1037/pspi0000097" }
    },
    sdileni: {
      category: "Rozhovor",
      title: "Řekni něco o sobě",
      text: "Kdo se svěří, bývá oblíbenější. A lidé si víc oblíbí i toho, komu se sami svěřili. Sdílení a sympatie se tak navzájem roztáčejí.",
      tip: "Začni drobností z vlastního dne a nech druhému místo přidat tu svou.",
      source: { label: "Collins a Miller, 1994", url: "https://doi.org/10.1037/0033-2909.116.3.457" }
    },
    ticho: {
      category: "Rozhovor",
      title: "Ticho čte každý jinak",
      text: "Když krátká odmlka přeruší plynulý rozhovor, lidé se cítí víc odmítnutí a nejistí. Ve výzkumu k tomu stačily čtyři vteřiny.",
      tip: "Když chceš chvíli ticha, řekni to nahlas, ať ji druhý nebere jako trapnou odmlku.",
      source: { label: "Koudenburg a kol., 2011", url: "https://doi.org/10.1016/j.jesp.2010.12.006" }
    },
    pretvarka: {
      category: "Rozhovor",
      title: "Hrát pohodu stojí rozhovor",
      text: "Ve dvou studiích spolu mluvily dvojice neznámých žen o něčem nepříjemném. Když jedna z nich měla za úkol nedat najevo, co cítí, rozhovor se víc zadrhával, druhé stoupal krevní tlak a méně si padly do noty.",
      tip: "Když tě týden vyčerpal, nemusíš hrát svěžest. Stačí to říct jednou větou a druhý nemusí hádat, proč jsi tišší.",
      source: { label: "Butler a kol., 2003", url: "https://doi.org/10.1037/1528-3542.3.1.48" }
    },
    blizkost: {
      category: "Rozhovor",
      title: "Otázky, které sbližují",
      text: "Dvojice neznámých lidí si 45 minut střídavě kladly otázky a plnily úkoly, které byly čím dál osobnější. Na konci se cítily bližší než dvojice, které si stejně dlouho povídaly o běžných věcech. Šlo o pocit blízkosti, ne o zamilování.",
      tip: "Přidávej po kouskách a nespěchej. Na osobnější otázku odpověz i ty.",
      source: { label: "Aron a kol., 1997", url: "https://doi.org/10.1177/0146167297234003" }
    },
    rada: {
      category: "Rozhovor",
      title: "Rada, o kterou nikdo nežádal",
      text: "Autorka studie nejdřív zaznamenala 93 rad z běžného života a popsala šest typů rozhovorů, ve kterých rada zazní. Pak 420 studentů hodnotilo ukázkové rozhovory. Podle toho, kdy v rozhovoru rada přišla, působila víc, nebo méně jako vyžádaná. A čím víc jako vyžádaná působila, tím víc podle hodnotitelů brala ohled na toho, komu se radí.",
      tip: "Než poradíš, zeptej se, jestli o radu druhý stojí. Někdo chce na řešení přijít bez nápovědy.",
      source: { label: "Goldsmith, 2000", url: "https://doi.org/10.1080/03637750009376492" }
    },
    cizi: {
      category: "Rozhovor",
      title: "S cizími se mluví líp, než čekáme",
      text: "Lidé, kteří dojížděli vlakem nebo autobusem do Chicaga, měli cestou buď mluvit s neznámým spolucestujícím, nebo sedět sami v klidu. Kdo si s cizím člověkem povídal, měl cestu příjemnější. Jiná skupina dojíždějících přitom předem odhadovala, že klid bude příjemnější. Lidé také podceňovali, jak moc o rozhovor stojí ostatní.",
      tip: "Když vedle tebe někdo sedí nebo plave, zkus prohodit pár slov. Druhý o to nejspíš stojí víc, než si myslíš.",
      source: { label: "Epley a Schroeder, 2014", url: "https://doi.org/10.1037/a0037323" }
    },
    konec: {
      category: "Rozhovor",
      title: "Rozhovor málokdy skončí včas",
      text: "Ve dvou studiích lidé po rozhovoru uvedli, kdy ho chtěli ukončit, a odhadli, kdy to chtěl ten druhý. Jen asi dva rozhovory ze sta skončily, když to chtěli oba. Většina skončila dřív, nebo později, než si někdo z nich přál, a lidé špatně odhadovali, kdy chce druhý odejít.",
      tip: "Všímej si, jestli druhý zívá nebo už drží klíče. A když si nevíš rady, zeptej se, jestli ještě má čas.",
      source: { label: "Mastroianni a kol., 2021", url: "https://doi.org/10.1073/pnas.2011809118" }
    },
    vyzvy: {
      category: "Vztahy",
      title: "Všimni si výzvy",
      text: "Drobné pokusy o pozornost, třeba „Mám novinu!“, nazývá psycholog John Gottman výzvami ke kontaktu. Novomanželé, kteří spolu po šesti letech zůstali, na ně v jeho laboratoři reagovali v 86 % případů, ti rozvedení ve 33 %.",
      tip: "Když někdo přijde s novinou, zeptej se nejdřív na ni. Svou historku si nech na potom.",
      source: { label: "The Gottman Institute", url: "https://www.gottman.com/blog/an-introduction-to-emotional-bids-and-trust/" }
    },
    zajem: {
      category: "Vztahy",
      title: "Zájem se vrací",
      text: "Při rychlém seznamování lidé častěji stáli o toho, kdo projevil zájem právě o ně. Kdo stál o každého, s kým mluvil, sám zájem budil méně.",
      tip: "Řekni konkrétně, co se ti na společném večeru líbilo. A pak nech druhému čas na odpověď.",
      source: { label: "Eastwick a kol., 2007", url: "https://doi.org/10.1111/j.1467-9280.2007.01897.x" }
    },
    radost: {
      category: "Vztahy",
      title: "Raduj se s druhým",
      text: "Ve dvou studiích se lidé cítili lépe ve dnech, kdy se o dobrou zprávu s někým podělili, a to víc, než by odpovídalo samotné zprávě. Ve dvou dalších byli lidé spokojenější ve vztahu, když jim partner na dobré zprávy obvykle odpovídal s nadšením a zájmem.",
      tip: "Když ti někdo řekne dobrou zprávu, zeptej se, jak se to stalo, a dej mu prostor prožít ji znovu. Samotné „gratuluju“ je málo.",
      source: { label: "Gable a kol., 2004", url: "https://doi.org/10.1037/0022-3514.87.2.228" }
    },
    pochvala: {
      category: "Vztahy",
      title: "Pochvala potěší víc, než čekáš",
      text: "V sérii pokusů lidé napsali někomu upřímnou pochvalu a odhadli, jak se po ní bude cítit. Soustavně podcenili, jak moc druhého potěší, a přecenili, jak trapně mu u toho bude. Lidé přitom sami říkají, že chválí méně, než by chtěli.",
      tip: "Když tě na druhém něco zaujme, řekni mu to. Stačí jedna konkrétní věta.",
      source: { label: "Zhao a Epley, 2021", url: "https://doi.org/10.1037/pspa0000277" }
    },
    rytmus: {
      category: "Vztahy",
      title: "Společný pohyb sbližuje",
      text: "Brazilští středoškoláci tančili ve trojicích na stejnou hudbu. Jedni přitom dělali ve stejnou chvíli stejné pohyby, druzí každý jiné. Jedni tančili vestoje celým tělem, druzí jen vsedě rukama. Kdo dělal ve stejnou chvíli stejné pohyby jako ostatní, cítil se pak skupině blíž a snesl víc bolesti, což se bere jako stopa po endorfinech. Větší námaha působila podobně, nezávisle na tom.",
      tip: "Když nevíš, o čem mluvit, zkuste spolu tančit stejné kroky ve stejnou chvíli. Sblíží vás to víc než různé kroky na stejnou hudbu.",
      source: { label: "Tarr a kol., 2015", url: "https://doi.org/10.1098/rsbl.2015.0767" }
    },
    vylouceni: {
      category: "Vztahy",
      title: "I malé vyloučení bolí",
      text: "Lidé hráli na internetu hru, ve které si tři hráči házeli míčem. Ostatní dva hráče ale řídil počítač a některým účastníkům po chvíli přestali míč posílat. Kdo zůstal stranou, cítil menší sounáležitost a měl horší náladu. Stačila k tomu krátká hra s lidmi, které nikdy neviděl.",
      tip: "Když je ve skupině někdo nový, pusť ho do hovoru. Stačí vysvětlit jeden vtip nebo se ho na něco zeptat.",
      source: { label: "Williams a kol., 2000", url: "https://doi.org/10.1037/0022-3514.79.5.748" }
    },
    pomoc: {
      category: "Vztahy",
      title: "Nejlíp pomáhá pomoc, která není vidět",
      text: "Páry si v týdnech před těžkou advokátní zkouškou jednoho z nich každý den zapisovaly, jak si pomáhaly. Nejmenší nárůst stresu hlásil zkoušený ve dnech, kdy mu partner pomohl, ale on si toho nevšiml. Pomoc, které si všiml, s sebou nesla i horší náladu, možná proto, že mu připomněla, že to sám nezvládá.",
      tip: "Pomáhej tak, aby si druhý mohl dál připadat schopný. Podej, přidrž, nabídni, ale nepřebírej.",
      source: { label: "Bolger a kol., 2000", url: "https://doi.org/10.1037/0022-3514.79.6.953" }
    },
    lez: {
      category: "Vztahy",
      title: "Malá lež váží víc než chyba",
      text: "V ekonomické hře o důvěru se důvěra po nespolehlivém chování dala postupně obnovit. Když se k němu přidala lež, nevrátila se úplně ani po omluvě a slibu.",
      tip: "Když tě něco zaskočí, řekni pravdu, i když je trapná. Trapas se zapomene dřív než lež.",
      source: { label: "Schweitzer a kol., 2006", url: "https://doi.org/10.1016/j.obhdp.2006.05.005" }
    },
    "liking-gap": {
      category: "Ty",
      title: "Líbíš se víc, než si myslíš",
      text: "Po rozhovoru s novým člověkem lidé soustavně podceňují, jak moc se druhému líbili a jak moc si jejich společnost užil. Výzkumníci tomu říkají liking gap.",
      tip: "Nejistota po rande ještě neznamená, že to bylo špatné. Když chceš další setkání, řekni to.",
      source: { label: "Boothby a kol., 2018", url: "https://doi.org/10.1177/0956797618783714" }
    },
    reflektor: {
      category: "Ty",
      title: "Na trapas nesvítí reflektor",
      text: "Studenti v trapném tričku čekali, že si ho všimne asi polovina lidí v místnosti. Říct, kdo je na tričku, ale dokázala zhruba čtvrtina. Vlastní trapasy vidíme zvětšené.",
      tip: "Po trapasu se zasměj a jdi dál. Dlouhým omlouváním na něj jen upozorníš.",
      source: { label: "Gilovich a kol., 2000", url: "https://doi.org/10.1037/0022-3514.78.2.211" }
    },
    pruhlednost: {
      category: "Ty",
      title: "To, co cítíš, není tak vidět",
      text: "Lidé přeceňují, jak dobře ostatní poznají, co se v nich děje. V pokusech lhali a mysleli si, že lež na nich bude poznat víc, než doopravdy byla. Podobně čekali, že ostatní uvidí jejich znechucení, i když na nich znát moc nebylo.",
      tip: "Když jsi nervózní, nejspíš to tolik vidět není. A když je nervózní druhý, řekni mu, že to na něm znát není.",
      source: { label: "Gilovich a kol., 1998", url: "https://doi.org/10.1037/0022-3514.75.2.332" }
    },
    cas: {
      category: "Ty",
      title: "Kdo daruje čas, má ho víc",
      text: "Ve čtyřech pokusech lidé chvíli pomáhali někomu jinému, třeba psali povzbuzující dopis vážně nemocnému dítěti. Pak měli pocit, že mají času víc, než ti, kdo stejnou chvíli promrhali, věnovali sami sobě, nebo dostali volno navíc.",
      tip: "Když máš pocit, že nic nestíháš, zkus dát hodinu týdně někomu jinému. Třeba psům z útulku.",
      source: { label: "Mogilner a kol., 2012", url: "https://doi.org/10.1177/0956797612442551" }
    },
    unava: {
      category: "Ty",
      title: "Únava se může ozvat později",
      text: "Studenti, kteří dvanáct dní zapisovali svůj den, měli mezi lidmi hned lepší náladu. Asi o tři hodiny později ale v průměru hlásili víc únavy, bez ohledu na povahu. Souviselo to hlavně s počtem lidí, které potkali. Hovor s jedním blízkým člověkem podle autorů vyčerpávat nemusí.",
      tip: "Po rušném večeru si naplánuj klidnější. Únava po lidech neznamená, že tě nebavili.",
      source: { label: "Leikas a Ilmarinen, 2017", url: "https://doi.org/10.1111/jopy.12264" }
    },
    odpocinek: {
      category: "Ty",
      title: "Odpočinek se dá naplánovat",
      text: "Výzkum zotavení po práci rozlišuje čtyři zážitky, které pomáhají: vypnout hlavu od práce, uvolnit se, zažít něco nového, v čem se zlepšuješ, a rozhodovat o svém čase. Nabít tě tak může gauč, ale i kurz nebo běh.",
      tip: "Do týdne si zapiš i večer, kdy nic nemusíš. A občas takový, kdy se naučíš něco nového.",
      source: { label: "Sonnentag a Fritz, 2007", url: "https://doi.org/10.1037/1076-8998.12.3.204" }
    },
    vikend: {
      category: "Ty",
      title: "Víkend si neseš do dalšího týdne",
      text: "V dotazníkové studii s 229 zaměstnanci souviselo to, jak lidé strávili víkend, s tím, jak se cítili na jeho konci i v následujícím týdnu. Roli hrál odpočinek, odstup od práce, nové výzvy i pocit, že o svém čase rozhodují. Platilo to i po započtení nálady z předchozího týdne.",
      tip: "Nenaplánuj si víkend tak nabitý, že by po něm byl potřeba další víkend. Nech si v něm aspoň jeden večer na dobití.",
      source: { label: "Fritz a kol., 2010", url: "https://doi.org/10.1002/job.672" }
    },
    "vrchol-konec": {
      category: "Paměť",
      title: "Konec si pamatujeme nejvíc",
      text: "Zážitek zpětně hodnotíme hlavně podle nejsilnější chvíle a podle konce. V pokusu si lidé raději zopakovali delší nepříjemný zážitek, protože skončil o kousek lépe.",
      tip: "Odejdi, dokud je hezky, a rozluč se větou, kterou si druhý rád zapamatuje.",
      source: { label: "Kahneman a kol., 1993", url: "https://doi.org/10.1111/j.1467-9280.1993.tb00589.x" }
    },
    ne: {
      category: "Hranice",
      title: "„Ne“ je celá odpověď",
      text: "Když někdo řekne „ne“, třeba že další rande nechce, platí to. Druhá strana ukáže důvody, ale na odpovědi nic nemění.",
      tip: "Když „ne“ slyšíš, poděkuj za upřímnost a dál nenaléhej. Když ho říkáš ty, stačí ho říct klidně, bez dlouhého omlouvání.",
      source: { label: "Pravidlo hry Klapne to?", url: "https://github.com/ste-al/read-the-room/blob/main/docs/navrh-hry.md#souhlas-a-hranice" }
    },
    souhlas: {
      category: "Hranice",
      title: "Přiblížení je otázka",
      text: "Každé přiblížení, od objetí po polibek, je otázka. Odpověď přichází slovy i signály a platí jen na to, na co se kdo ptal.",
      tip: "Zeptej se nahlas, třeba „Můžu tě obejmout?“. Jasné ano i jasné ne jsou dobrá odpověď.",
      source: { label: "Pravidlo hry Klapne to?", url: "https://github.com/ste-al/read-the-room/blob/main/docs/navrh-hry.md#souhlas-a-hranice" }
    }
  };

  const moments = [
    {
      title: "První doušek",
      intents: {
        ask: {
          label: "Zeptat se",
          warm: "Co ti z dneška nejvíc utkvělo v hlavě?",
          playful: "Kdyby byl dnešek v novinách, jaký by měl titulek?"
        },
        share: {
          label: "Něco o sobě říct",
          warm: "Mně dnes ujela tramvaj před nosem. Aspoň teď vím, že je cestou nový antikvariát.",
          playful: "Dneska proběhl závod mezi mnou a tramvají. Tramvaj vede jedna nula."
        }
      }
    },
    {
      title: "Chvíle ticha",
      intents: {
        pause: {
          label: "Dopřát chvíli ticha",
          warm: "Klidně si chvilku jen pijme kafe.",
          playful: "Navrhuju minutu ticha za právě vypnutý mlýnek."
        },
        change: {
          label: "Otevřít nové téma",
          warm: "Co tě teď baví mimo práci?",
          playful: "Kdyby ti patřila tahle kavárna, jak by se jmenovala?"
        }
      }
    },
    {
      title: "U dveří",
      intents: {
        invite: {
          label: "Navrhnout další setkání",
          opens: true,
          warm: "Je mi s tebou dobře. Dáme si někdy další kafe?",
          playful: "Co říkáš na druhý díl? Klidně s menší rolí pro mlýnek."
        },
        goodbye: {
          label: "Rozloučit se",
          warm: "Díky za dnešní večer. Dojeď v pořádku.",
          playful: "Tak vzhůru na tramvaj. Tentokrát jí zkusím dát náskok. Díky za večer!"
        }
      }
    }
  ];

  // Coming to the date straight from a lived week. Under 40 % of the social battery the tiredness shows,
  // under the reserve of 25 % it shows a lot. In the first moment the player can say so out loud.
  const arrivals = { mid: 40, low: 25 };
  const admit = {
    label: "Přiznat únavu",
    warm: "Promiň, jestli budu dneska pomalejší. Mám za sebou dlouhý týden.",
    playful: "Varuju tě, moje sociální baterka bliká načerveno. Tohle kafe je nabíječka."
  };
  // What the tiredness costs in the first moment when it stays unsaid.
  const fatigue = { mid: { spark: -3, fun: -2 }, low: { spark: -6, fun: -4, comfort: -2 } };

  // The second date is a walk, with someone who said yes at the door of the café. It has its own
  // three moments: good news, a bench, and the goodbye.
  const walk = [
    {
      title: "Novinka",
      intents: {
        celebrate: {
          label: "Radovat se a doptat se",
          warm: "To je skvělá zpráva! Jak to celé proběhlo?",
          playful: "Počkej, tohle chce fanfáry. Vyprávěj od začátku a nic nevynechávej!"
        },
        congratulate: {
          label: "Krátce pogratulovat",
          warm: "Gratuluju, to je hezké.",
          playful: "Gratulace. Zapisuju si to do kroniky."
        }
      }
    },
    {
      title: "Lavička",
      intents: {
        deep: {
          label: "Zeptat se na něco osobnějšího",
          warm: "Kdo tě v životě nejvíc ovlivnil?",
          playful: "Jak by vypadal tvůj dokonalý obyčejný den? Od snídaně až do večera."
        },
        light: {
          label: "Zůstat u lehkých témat",
          warm: "Jaký film tě naposledy opravdu bavil?",
          playful: "Pes, nebo kočka? Odpověď o tobě hodně prozradí."
        }
      }
    },
    {
      title: "Na rozloučenou",
      intents: {
        hug: {
          label: "Zeptat se na objetí",
          warm: "Můžu tě obejmout?",
          playful: "Na rozloučenou objetí, nebo podání ruky? Vyber si."
        },
        thanks: {
          label: "Poděkovat a rozloučit se",
          warm: "Díky za dnešek. Bylo mi s tebou dobře.",
          playful: "Díky za procházku. Můj krokoměr dneska slaví."
        }
      }
    }
  ];
  const walkAdmit = { ...admit, playful: "Varuju tě, moje sociální baterka bliká načerveno. Snad se při chůzi dobíjí." };

  // A meeting with someone new at the climbing gym: a problem they keep falling off, a rest on the mat,
  // and the lockers. Nobody comes here from the week, so there is no tiredness to admit.
  const wall = [
    {
      title: "Projekt",
      intents: {
        advise: {
          label: "Poradit, jak na to",
          warm: "Zkus tam dát patu na tu hranu. Mně to tak vyšlo.",
          playful: "Mám pro tebe zaručený fígl: levou nohu výš a víc víry v sebe."
        },
        ask: {
          label: "Zeptat se na jeho plán",
          warm: "Na čem to přesně padá? Vypadá to, že už máš plán.",
          playful: "Kolikátý pokus? Vedeš si statistiku, nebo to už radši nepočítáš?"
        }
      }
    },
    {
      title: "Na žíněnce",
      intents: {
        praise: {
          label: "Ocenit, co se mu povedlo",
          warm: "Ten dlouhý krok na začátku vypadal fakt lehce.",
          playful: "Ten dlouhý krok na začátku byl tak elegantní, že by si zasloužil potlesk."
        },
        work: {
          label: "Zeptat se na práci",
          warm: "Čím se vlastně živíš?",
          playful: "Tak a teď vážně: čím se živíš, když zrovna nevisíš na stropě?"
        }
      }
    },
    {
      title: "U skříněk",
      intents: {
        // Offered before there was coffee. Kept so that a game or a saved moment from then reads as it was played.
        invite: {
          label: "Navrhnout společné lezení",
          retired: true,
          warm: "Lezeš tu i příští týden? Můžeme to zkusit spolu.",
          playful: "Až ten projekt dolezeš, chci u toho být. Kdy jdeš příště?"
        },
        coffee: {
          label: "Pozvat ho na kafe",
          opens: true,
          warm: "Nezajdeme někdy na kafe? Bez lana a bez žíněnky.",
          playful: "Až ten projekt dolezeš, musí se to oslavit. Co kafe v Lahůdce?"
        },
        goodbye: {
          label: "Rozloučit se",
          warm: "Díky za pokec. Ať ti to příště vyjde.",
          playful: "Hodně štěstí s projektem. Ten chyt už se tě určitě bojí."
        }
      }
    }
  ];

  // A swing lesson in Karlín: a stepped-on foot, the dance itself, and the last song.
  const dance = [
    {
      title: "Výměna partnerů",
      intents: {
        laugh: {
          label: "Zasmát se tomu s ní",
          warm: "Nikdo si toho nevšiml. Všichni koukají na vlastní nohy.",
          playful: "Jen tři? Já mám na kontě pět a to jsem tu deset minut."
        },
        ignore: {
          label: "Dělat, že se nic nestalo",
          warm: "To nic. Tak jdeme na to.",
          playful: "Raz, dva, tři… a hlavně nekoukat dolů."
        }
      }
    },
    {
      title: "Na parketu",
      intents: {
        beat: {
          label: "Chytit spolu rytmus",
          warm: "Zkusíme to počítat spolu nahlas? Raz, dva, tři, čtyři.",
          playful: "Tak, a teď jako jeden stroj. Raz, dva, tři… hop!"
        },
        chat: {
          label: "Povídat si při tanci",
          warm: "Co tě sem vlastně přivedlo?",
          playful: "Takže… chodíš sem často?"
        }
      }
    },
    {
      title: "Poslední písnička",
      intents: {
        ask: {
          label: "Požádat o poslední tanec",
          warm: "Zatančíš si se mnou ještě tu poslední?",
          playful: "Poslední tanec? Slibuju, že ti šlápnu jen jednou."
        },
        thanks: {
          label: "Poděkovat a jít",
          warm: "Díky za tanec. Bylo mi s tebou dobře.",
          playful: "Díky! Moje nohy ti vzkazují, že přežily."
        }
      }
    }
  ];

  // Board games in Žižkov with Petra's group: the rules, the old jokes, and the last round.
  const game = [
    {
      title: "Pravidla",
      intents: {
        reassure: {
          label: "Uklidnit ho",
          warm: "Vůbec to na tobě není vidět. A napoprvé to tu nepochopil nikdo.",
          playful: "Neboj, půlka stolu hraje třetí rok a pořád si plete ovce se dřevem."
        },
        explain: {
          label: "Vysvětlit mu to celé znovu",
          warm: "Počkej, projdeme to od začátku. Tah má tři fáze…",
          playful: "Dobře, zrychlený kurz: tři fáze, pět surovin a jeden velmi zlý loupežník."
        }
      }
    },
    {
      title: "Vtipy z minula",
      intents: {
        include: {
          label: "Vysvětlit mu ten vtip",
          warm: "To je z minulé hry. Petra tehdy postavila ovci na střechu, aby ji nikdo neukradl.",
          playful: "Ovce na střeše je místní legenda. Petra ji tam schovala, aby jí ji nikdo neukradl. Teď už jsi jeden z nás."
        },
        along: {
          label: "Smát se s ostatními",
          warm: "To bys musel zažít. Fakt to byla síla.",
          playful: "Ovce na střeše! To už je klasika."
        }
      }
    },
    {
      title: "Poslední kolo",
      intents: {
        invite: {
          label: "Pozvat ho na příště",
          warm: "Přijď zas příště. Bez tebe bude u stolu volné místo.",
          playful: "Příště odveta? Ovci ti nechám."
        },
        goodbye: {
          label: "Rozloučit se",
          warm: "Díky za hru. Měj se hezky.",
          playful: "Díky za hru! Ať se ti ovce zdají jen v dobrém."
        }
      }
    }
  ];

  // Walking shelter dogs in Troja: a dog that pulls, a bench by the river, and back at the shelter.
  const shelter = [
    {
      title: "Na vodítku",
      intents: {
        take: {
          label: "Vzít mu vodítko",
          warm: "Ukaž, já ho podržím, ať se nenadřeš.",
          playful: "Výměna strojvůdce! Bertíka beru já."
        },
        subtle: {
          label: "Pomoct nenápadně",
          warm: "Půjdu Bertíkovi z druhé strany, ať má na co koukat.",
          playful: "Bertíku, mám pamlsek. Zkus to vzít pomaleji."
        }
      }
    },
    {
      title: "Lavička u řeky",
      intents: {
        busy: {
          label: "Postěžovat si na nedostatek času",
          warm: "U mě je to přesně naopak. Pořád nestíhám a dny mi utíkají mezi prsty.",
          playful: "Víc času? Tak to chci recept. Můj kalendář je plný až do Vánoc."
        },
        ask: {
          label: "Zeptat se, jak to myslí",
          warm: "Jak to myslíš, víc času? To zní jako kouzlo.",
          playful: "Počkej, útulek vyrábí čas? To musíš vysvětlit."
        }
      }
    },
    {
      title: "Zpátky v útulku",
      intents: {
        invite: {
          label: "Domluvit se na příště",
          warm: "Kdy tu máš další směnu? Přijdu taky.",
          playful: "Příště zase? Bertík mi dluží jednu procházku bez tahání."
        },
        goodbye: {
          label: "Rozloučit se",
          warm: "Díky za společnost. Měj se hezky.",
          playful: "Díky! A Bertíkovi vyřiď, že lokomotivy mají brzdy."
        }
      }
    }
  ];

  // The heated outdoor pool in Podolí: the edge of the lane, the hot water, and the turnstile.
  const pool = [
    {
      title: "Na kraji bazénu",
      intents: {
        talk: {
          label: "Prohodit pár slov",
          warm: "V teplé vodě pod širým nebem. Tohle je nejlepší místo v Praze, ne?",
          playful: "Kdo vymyslel vyhřívaný bazén pod širým nebem, zaslouží si medaili. Nebo aspoň čaj."
        },
        swim: {
          label: "Kývnout a plavat dál",
          warm: "Ahoj. Ať se ti dobře plave.",
          playful: "Ahoj. Jdu na další délku, než mi zmrzne hlava."
        }
      }
    },
    {
      title: "V horké vodě",
      intents: {
        quiet: {
          label: "Nechat ji chvíli v klidu",
          warm: "Tak to ti teď nebudu nic povídat. Užij si chvíli ticha.",
          playful: "Slibuju, že ti nezavolám. Ani kdyby hořelo."
        },
        night: {
          label: "Zeptat se na noční",
          warm: "Jaká byla noc? Muselo to být náročné.",
          playful: "Tak povídej, co nejbláznivějšího se v noci stalo?"
        }
      }
    },
    {
      title: "U turniketu",
      intents: {
        tea: {
          label: "Zdržet ji ještě na čaj",
          warm: "Nedáme si ještě čaj v bufetu? Prý tam mají dobrý.",
          playful: "Ještě jeden čaj na rozehřátí? Jinak mi zamrznou nápady."
        },
        go: {
          label: "Nechat ji jít spát",
          warm: "Běž se vyspat, ať si hlava odpočine. Bylo fajn si popovídat.",
          playful: "Běž spát, než usneš u turniketu. Bylo fajn si popovídat."
        }
      }
    }
  ];

  function tiredness(arrival) {
    if (!Number.isInteger(arrival) || arrival < 0 || arrival > 100) return null;
    if (arrival < arrivals.low) return "low";
    if (arrival < arrivals.mid) return "mid";
    return null;
  }

  function reaction(reply, thought, effects) {
    return { reply, thought, effects };
  }

  const people = [
    {
      id: "klara", name: "Klára", withName: "Klárou", toName: "Kláře", gender: "f", age: 31, job: "učitelka",
      message: "Já budu ta s kruhy pod očima. A s opravdovou radostí, že tě vidím.",
      weights: { comfort: 3, fun: 2, understanding: 2, spark: 1, trust: 1 },
      values: "Po dlouhém dni Kláře nejvíc záleží na pohodlí a na tom, jestli se může zasmát.",
      scenes: [
        {
          opening: "Promiň, třídní schůzky. Jeden tatínek mi vysvětloval, že jeho syn není líný, jen energeticky úsporný.",
          signal: "Směje se vlastnímu vtipu. Telefon pořád drží v ruce.",
          admit: {
            note: "Klára si oddechla, že nemusí hrát svěžest. Po schůzkách na tom byla podobně.",
            saw: "Že nehraješ svěžest a řekneš na rovinu, jak na tom jsi.",
            insight: "pretvarka",
            warm: reaction("Tak to jsme na tom stejně. Pojďme to vzít pomalu, kafe nikam neuteče.", "Ulevilo se mi. Po schůzkách nemusím předstírat, že mám energie na rozdávání.", { comfort: 8, trust: 5 }),
            playful: reaction("Moje bliká taky. Objednám nám dvojité presso, ať se nabíjíme spolu.", "Konečně někdo, kdo to řekne dřív než já. A ještě s vtipem.", { fun: 6, comfort: 4, trust: 3 })
          },
          answers: {
            ask: {
              note: "Klára po schůzkách ocenila otázku, na kterou si mohla odpověď vymyslet sama.",
              saw: "Že se ptáš na ni, ne na školu, a na odpověď opravdu čekáš.",
              insight: "doptavani",
              warm: reaction("Jedna žákyně mi nechala na stole mandarinku. Na tu jsem skoro zapomněla.", "Celé odpoledne se mě někdo ptá na známky. Tohle byla první otázka na mě.", { comfort: 6, understanding: 8 }),
              playful: reaction("Učitelka přežila třídní schůzky. Mandarinka sehrála zásadní roli.", "Konečně někdo přistoupil na můj vtip. Ten telefon už můžu schovat.", { fun: 10, comfort: 4 })
            },
            share: {
              note: "Historka z cesty dala Kláře možnost nechat práci chvíli v práci.",
              saw: "Že místo vyptávání nabízíš drobnost ze své cesty.",
              insight: "sdileni",
              warm: reaction("Antikvariát? Tak už vím, kde vystoupím v sobotu.", "Bylo fajn nemuset hned podávat hlášení ze školy. A na knížky já slyším.", { comfort: 8, spark: 4 }),
              playful: reaction("Uděluju jedničku za účast. A tramvaji důtku.", "Na tenhle nesmysl mám přesně dost energie. Konečně mi naskočil vlastní vtip.", { fun: 10, spark: 3 })
            }
          }
        },
        {
          opening: "Ten mlýnek právě přehlušil celou moji větu. Asi pedagogický zásah.",
          signal: "Mlýnek utichne. Klára promne oči a zvedne šálek oběma rukama.",
          answers: {
            pause: {
              note: "Po dni plném mluvení bylo pro Kláru příjemné dopít kávu v tichu.",
              saw: "Že ticho nevyplňuješ a necháváš ji v klidu dopít.",
              insight: "ticho",
              warm: reaction("Díky. To je dneska moje první opravdová přestávka.", "Nemusím ani na rande vyplňovat každou vteřinu. To se mi ulevilo.", { comfort: 12, trust: 4 }),
              playful: reaction("Minutu schvaluju. Výjimečně ani nezazvoním.", "Vtip mi dovolil zmlknout, aniž bych musela vysvětlovat únavu.", { comfort: 8, fun: 6 })
            },
            change: {
              note: "Změna tématu Kláru potěšila, i když musela chvíli hledat slova.",
              saw: "Že tě zajímá i její život mimo školu. Jen ještě nedomyslela tu předchozí myšlenku.",
              insight: "navazuj",
              warm: reaction("Pěstuju na balkoně rajčata. Mám letos celé dvě. Rajčata, ne rostliny.", "Rajčata mi udělala radost. Jen mi po tom dni trvá najít začátek věty.", { understanding: 6, comfort: -3 }),
              playful: {
                ...reaction("Kabinet bez porad. Na dveřích by byl zákaz prezenčních listin.", "Vymýšlet bláznivé názvy je přesně ten druh domácího úkolu, který dnes ještě zvládnu.", { fun: 8, spark: 3 }),
                saw: "Že ji zveš k vymýšlení názvu pro kavárnu, ne k dalšímu vyprávění.",
                note: "Hravá otázka Kláru po náročném dni rozesmála. Na vtipný název jí energie ještě zbyla."
              }
            }
          }
        },
        {
          partings: {
            pause: "Ta naše kávová přestávka by se měla zavést i ve sborovně.",
            change: "Díky za malé odbočení od školy. Teď už zase poznávám vlastní hlas."
          },
          signal: "Klára si zapíná kabát. Telefon má pořád v kapse.",
          answers: {
            invite: {
              note: "Klára měla chuť na další setkání a sama navrhla, kam příště.",
              saw: "Že pozvání vyslovíš přímo, ne jen mezi řečí.",
              insight: "zajem",
              warm: reaction("Jo, ráda. Příště ale venku, ať zase nesedíme u stolu.", "Je hezké vědět, že je zájem i z druhé strany. Procházku mám v hlavě už teď.", { spark: 10, trust: 6 }),
              playful: reaction("Beru. Příště dáme mlýnku volno a půjdeme se projít.", "Druhý díl zní jako pozvání přesně v duchu dneška. Dokonce už vím kam.", { spark: 8, fun: 6 })
            },
            goodbye: {
              note: "Klára si z krátkého rozloučení odnesla hlavně to, že mohla v klidu domů.",
              saw: "Že se loučíš včas, dřív než ji únava dožene.",
              insight: "vrchol-konec",
              warm: reaction("Díky. Právě mi jede přímá, aspoň v ní neusnu ve stoje.", "Na další domlouvání mi dnes docházejí slova. Tohle byl hezký konec.", { comfort: 8, trust: 4 }),
              playful: reaction("Běž. Já ti napíšu omluvenku, kdyby ujela.", "Takhle nějak jsem se chtěla cestou domů smát.", { fun: 8, comfort: 4 })
            }
          }
        }
      ],
      second: {
        place: "Stromovka", spot: "stromovka",
        message: "Sejdeme se u vchodu do Stromovky? Vezmu termosku s čajem.",
        values: "Kláře i na procházce nejvíc záleží na pohodlí a na tom, jestli se může zasmát.",
        scenes: [
          {
            opening: "Musím se pochlubit. Moje třída vyhrála soutěž ve čtení. A to v září tvrdili, že knížky jsou nuda.",
            signal: "Mává ti už od brány. V ruce drží termosku a telefon s fotkou diplomu.",
            admit: {
              note: "Klára byla ráda, že ví, proč jsi dnes tišší. Na procházce se stejně nikam nespěchá.",
              saw: "Že řekneš, jak na tom jsi, ještě než se rozpovídá o soutěži.",
              insight: "pretvarka",
              warm: reaction("Tak půjdeme pomalu. Čaj je teplý a lavičky jsou tu každých pár metrů.", "Ulevilo se mi. Teď vím, že tiché přikyvování neznamená nezájem.", { comfort: 6, trust: 6 }),
              playful: reaction("Únava je povolená. Termoska je plná a baterky se tu nabíjejí chůzí.", "Vtip o baterce mi řekl všechno potřebné. Můžu vyprávět a nemusím čekat ohňostroj.", { fun: 4, comfort: 4, trust: 3 })
            },
            answers: {
              celebrate: {
                note: "Klára chtěla tu radost prožít znovu, s někým, kdo se ptá dál.",
                saw: "Že se raduješ s ní a ptáš se, jak to celé bylo.",
                insight: "radost",
                warm: reaction("Porota se ptala, kdo jim vybral knížky. A přihlásil se Kuba, který v září nechtěl číst ani jídelní lístek.", "Vyprávět to znovu bylo skoro lepší než samotné vyhlášení.", { understanding: 10, spark: 6 }),
                playful: reaction("Fanfáry beru! Tak od začátku: v září Kuba prohlásil, že knížky jsou nuda…", "Takhle nahlas a s vtipem se dá radost slavit podruhé. Přesně tohle jsem potřebovala.", { fun: 10, spark: 6 })
              },
              congratulate: {
                note: "Krátká gratulace byla milá, ale Klára chtěla vyprávět víc.",
                saw: "Že jí gratuluješ, ale dál už se neptáš.",
                insight: "radost",
                warm: reaction("Díky. No… byla to fakt velká věc.", "Čekala jsem otázku, jak to bylo. Tak si tu radost nechám pro sebe.", { understanding: -6, spark: -3 }),
                playful: reaction("Do kroniky? Tak tam aspoň napiš, že Kuba četl nahlas.", "Vtip mě pobavil, ale o samotné soutěži nepadlo ani slovo.", { fun: 3, understanding: -5 })
              }
            }
          },
          {
            opening: "Tady si sedneme. Odsud jsou vidět kachny, co mají pořád nějakou poradu.",
            signal: "Nalije čaj do dvou kelímků a jeden ti podá. Na chvíli se zahledí na vodu.",
            answers: {
              deep: {
                note: "Osobnější otázka Kláru potěšila. Na lavičce na ni měla klid.",
                saw: "Že se ptáš na něco, na co se jí lidé obvykle neptají.",
                insight: "blizkost",
                warm: reaction("Babička. Učila na vesnici čtyřicet let a bývalí žáci jí dodnes píšou k Vánocům.", "Na tohle se mě nikdo dlouho neptal. Mluvila jsem o babičce a bylo mi u toho hezky.", { understanding: 10, trust: 6 }),
                playful: reaction("Snídaně na balkoně, žádné porady a večer knížka, u které neusnu na druhé stránce.", "Hravá otázka, a přitom jsem řekla víc, než bych čekala.", { understanding: 6, fun: 6, spark: 3 })
              },
              light: {
                note: "Lehčí téma bylo pro Kláru příjemné, i když čekala, že se rozhovor posune dál.",
                saw: "Že necháváš rozhovor lehký a na nic nenaléháš.",
                insight: "blizkost",
                warm: reaction("Naposledy mě bavil jeden animák, co jsme pouštěli ve škole. Ale to se asi nepočítá.", "Příjemné povídání, jen pořád trochu na povrchu.", { comfort: 4, understanding: -2 }),
                playful: reaction("Kočka. Ale taková, co chodí na procházky.", "Zasmála jsem se, i když o sobě jsem toho moc neprozradila.", { fun: 6, comfort: 2 })
              }
            }
          },
          {
            partings: {
              deep: "Díky za tu otázku. Dlouho jsem o sobě tolik nevyprávěla.",
              light: "Tak, lehká témata máme za sebou. Příště přinesu seznam těch těžších."
            },
            signal: "U brány parku se zastaví a chvíli neví, jak se rozloučit.",
            answers: {
              hug: {
                note: "Klára byla ráda, že se ptáš. O objetí stála a ráda to řekla nahlas.",
                saw: "Že se zeptáš dřív, než se k ní přiblížíš.",
                insight: "souhlas",
                warm: reaction("Jo. Moc ráda.", "Byla to hezká otázka. Vím, že kdybych řekla ne, platilo by to taky.", { comfort: 10, trust: 8, spark: 6 }),
                playful: reaction("Objetí. Podání ruky si nechám na třídní schůzky.", "Mohla jsem si vybrat sama. A vybrala jsem si objetí.", { spark: 6, fun: 5, trust: 5 })
              },
              thanks: {
                note: "Klára odcházela s dobrým pocitem a s chutí se zase vidět.",
                saw: "Že se loučíš vřele a beze spěchu.",
                insight: "vrchol-konec",
                warm: reaction("Mně taky. Napiš, až dojdeš domů.", "Hezký konec. Ještě chvíli se budu usmívat.", { comfort: 6, spark: 4 }),
                playful: reaction("Ten můj taky. Pogratuluj mu ode mě.", "Smála jsem se ještě cestou na tramvaj.", { fun: 6, comfort: 3 })
              }
            }
          }
        ]
      }
    },
    {
      id: "marek", name: "Marek", withName: "Markem", toName: "Markovi", gender: "m", age: 34, job: "knihař",
      message: "Zabral jsem stůl u okna. Tam je slyšet i člověka naproti.",
      weights: { understanding: 3, comfort: 2, trust: 2, fun: 1, spark: 1 },
      values: "Marek si nejvíc cení porozumění a klidu, ve kterém může domyslet větu.",
      scenes: [
        {
          opening: "Ahoj. Snad nevadí ten stůl u okna. U baru bychom na sebe museli mluvit přes mlýnek.",
          signal: "Posune vedlejší židli od topení. Jídelní lístek už má zavřený.",
          admit: {
            note: "Marek ocenil, že ví, na čem je. Tišší večer si pak nevykládal jako nezájem.",
            saw: "Že rovnou řekneš, proč budeš dnes pomalejší.",
            insight: "pretvarka",
            warm: reaction("Díky, že to říkáš. U okna je klid, nikdo nás nebude honit.", "Vím, na čem jsem. Nemusím hádat, jestli mlčení patří mně.", { understanding: 6, trust: 6 }),
            playful: reaction("Kafe jako nabíječka? Tak já budu prodlužka. Mluvit můžu klidně chvíli sám.", "Vtip o baterce mi řekl víc než dlouhá omluva. Teď vím, že to se mnou nesouvisí.", { fun: 4, understanding: 4, trust: 3 })
          },
          answers: {
            ask: {
              note: "Markovi vyhovovala otázka na jeden konkrétní moment.",
              saw: "Že se ptáš na jednu chvíli, která mu z dneška utkvěla v hlavě.",
              insight: "doptavani",
              warm: reaction("V jedné staré vazbě jsem našel jízdenku do Brna. Čtyřicet let tam držela místo.", "O práci se mi povídá dobře, když můžu začít jedním skutečným detailem.", { understanding: 10, comfort: 4 }),
              playful: {
                ...reaction("Místní muž konečně našel konec lepicí pásky. Víc po mně dnes redakce nedostane.", "Na povel vtipkuju nerad. Snad ta jedna věta na rozehřátí stačí.", { fun: 4, comfort: -4 }),
                saw: "Že mu dáváš za úkol vměstnat celý den do novinového titulku.",
                note: "Hra s titulkem Marka pobavila. Vymýšlet pointu na počkání ho stálo trochu klidu."
              }
            },
            share: {
              note: "V příběhu o cestě si Marek našel detail, na který se mohl sám doptat.",
              saw: "Že mu dáváš detail z cesty, na který se může sám zeptat.",
              insight: "sdileni",
              warm: reaction("Počkej, ten antikvariát se zelenými dveřmi? Tam nosím knížky na výměnu.", "Zelené dveře znám. Najednou vím, čím se do hovoru zapojit.", { understanding: 8, comfort: 6 }),
              playful: reaction("Jestli to byla dvaadvacítka, s tou mám taky záporné skóre.", "Společného soupeře už máme. To je jednodušší začátek než mluvit o sobě.", { comfort: 6, fun: 5 })
            }
          }
        },
        {
          opening: "Teď je tu najednou slyšet i déšť na parapetu.",
          signal: "Mlýnek utichne. Marek sleduje kapky a zůstává otočený k tobě.",
          answers: {
            pause: {
              note: "Marek se v krátké pauze cítil dobře a potom sám navázal.",
              saw: "Že tě ticho neznervózňuje. Díky tomu se uklidnil i on.",
              insight: "ticho",
              warm: reaction("Jo. Mimochodem, tuhle vůni kávy miluju. Připomíná mi dědovu kuchyň.", "Ticho nebylo moje selhání. Za tu chvíli mě samotného něco napadlo.", { comfort: 10, trust: 6 }),
              playful: reaction("Souhlas. Třeba se pak ozve i ten déšť.", "Pobavilo mě, že jsme tu pauzu pojmenovali. Už nemusím vymýšlet, jak ji zachránit.", { comfort: 8, fun: 5 })
            },
            change: {
              note: "Marek potřeboval na novou otázku pár vteřin, i když chtěl odpovědět.",
              saw: "Že přichází nová otázka, když se teprve nadechoval k odpovědi.",
              insight: "navazuj",
              warm: reaction("Chodím nahrávat ptáky k řece. Promiň, chvíli mi trvá přepnout z práce.", "Chtěl jsem něco říct už předtím. Teď si to musím celé přeskládat.", { comfort: -5, understanding: 2 }),
              playful: reaction("U Tichého mlýnku. Počkat, to je vlastně docela dobré jméno.", "Další rychlá otázka mě trochu zaskočila. Ale to jméno si zapamatuju.", { fun: 5, comfort: -3 })
            }
          }
        },
        {
          partings: {
            pause: "Venku už neprší. Všiml jsem si toho díky té naší minutě u okna.",
            change: "Ta tvoje otázka u kafe mi ještě vrtá hlavou. Odpovědi mě vždycky napadají až cestou."
          },
          signal: "Podrží dveře a pomalu si omotává šálu.",
          answers: {
            invite: {
              note: "Marek chtěl o příštím setkání rozhodnout až doma.",
              saw: "Že ho zveš bez nátlaku a necháváš mu čas na odpověď.",
              insight: "zajem",
              warm: reaction("Můžu ti napsat zítra? Dnes už mám plnou hlavu.", "Pozvání mě potěšilo. Datum si ale potřebuju promyslet v klidu.", { trust: 6, spark: 4 }),
              playful: reaction("Necháš mi do zítřka čas na scénář? Pak se ozvu.", "Druhý díl zní lákavě. Vtipem se mi líp říká, že potřebuju čas.", { trust: 5, fun: 4 })
            },
            goodbye: {
              note: "Klidné rozloučení dalo Markovi prostor udělat poslední krok po svém.",
              saw: "Že se loučíš beze spěchu a nic po něm nechceš.",
              insight: "vrchol-konec",
              warm: reaction("Taky díky. Pošlu ti fotku, až budu mít tu novou vazbu hotovou.", "Ještě se mi nechce úplně zmizet. S fotkou budu mít záminku napsat.", { comfort: 6, trust: 6 }),
              playful: reaction("Držím palce. Já půjdu pěšky, mám v plánu remízu.", "Cestou se můžu zase v klidu nadechnout. Hezká poslední věta se hodí do zásoby.", { comfort: 6, fun: 4 })
            }
          }
        }
      ],
      second: {
        place: "Náplavka u Vltavy", spot: "naplavka",
        message: "Píšu, jak jsem slíbil. Půjdeš se mnou podvečer k řece? Ukážu ti místo, kde nahrávám ptáky.",
        values: "Marek si i na procházce nejvíc cení porozumění a klidu, ve kterém může domyslet větu.",
        scenes: [
          {
            opening: "Mám novinu. Po třech měsících čekání jsem konečně nahrál ledňáčka. Chceš si to poslechnout?",
            signal: "Podává ti jedno sluchátko. Usmívá se víc, než je u něj zvykem.",
            admit: {
              note: "Marek ocenil, že ví, na čem je. U řeky mu ticho nevadí.",
              saw: "Že rovnou řekneš, jak na tom jsi.",
              insight: "pretvarka",
              warm: reaction("Tak to je dobře, že jsme u řeky. Tady se může mlčet, kolik chceš.", "Ulevilo se mi. Když vím, odkud je ticho, můžu si ho užít.", { comfort: 6, trust: 6 }),
              playful: reaction("Ledňáček tě nabije. A když ne, aspoň tě nebude nutit mluvit.", "Vtip o baterce mi řekl víc než dlouhé vysvětlování.", { fun: 4, understanding: 4, trust: 3 })
            },
            answers: {
              celebrate: {
                note: "Marek se o radost dělí opatrně. Z otázek poznal, že jeho nadšení sdílíš.",
                saw: "Že se raduješ s ním a ptáš se na podrobnosti.",
                insight: "radost",
                warm: reaction("Seděl jsem tam od pěti ráno. A pak najednou modrý záblesk a bylo to tam, celé.", "O tomhle se mnou nikdo nemluví víc než minutu. Bylo to jako slavit podruhé.", { understanding: 10, trust: 6 }),
                playful: reaction("Fanfáry by ho vyplašily. Ale povím ti to potichu, od začátku.", "Trochu jsem se lekl, že nás uslyší celá náplavka. Ten zájem mě ale potěšil.", { understanding: 5, comfort: -3, fun: 3 })
              },
              congratulate: {
                note: "Marek doufal, že si nahrávku poslechneš. Krátká gratulace ho potěšila jen napůl.",
                saw: "Že mu gratuluješ, ale sluchátko necháváš ležet.",
                insight: "radost",
                warm: reaction("Díky. Je to jen pár vteřin, ale pro mě dost velká věc.", "Asi jsem to přecenil. Pro ostatní je to jen pták.", { understanding: -4, comfort: 2 }),
                playful: reaction("Do kroniky? Tak tam připiš, že čekal tři měsíce.", "Kronika mě pobavila. Jen o nahrávce samotné nepadlo ani slovo.", { fun: 4, understanding: -3 })
              }
            }
          },
          {
            opening: "Tady sedávám. Když je ticho, je slyšet i šplouchání ryb.",
            signal: "Vypne nahrávání a otočí se k tobě. Chvíli jen poslouchá řeku.",
            answers: {
              deep: {
                note: "Osobnější otázka Markovi vyhovovala. U řeky měl čas najít slova.",
                saw: "Že se ptáš na něco důležitého a necháváš mu čas na odpověď.",
                insight: "blizkost",
                warm: reaction("Děda. Byl knihař a já u něj jako kluk zametal ústřižky. Myslím, že od něj mám i tu trpělivost.", "Dlouho jsem o dědovi nemluvil. Bylo to lehčí, než jsem čekal.", { understanding: 10, trust: 8 }),
                playful: reaction("Ráno u řeky, odpoledne v dílně a večer… vlastně tohle, co je teď.", "Ta otázka mě přiměla říct něco, co bych jinak nahlas neřekl.", { understanding: 6, spark: 6 })
              },
              light: {
                note: "Marek byl rád za klidné povídání, i když by se rád dostal i k něčemu osobnějšímu.",
                saw: "Že necháváš rozhovor lehký.",
                insight: "blizkost",
                warm: reaction("Dokument o sovách. Asi tě to nepřekvapí.", "Hezky se povídalo. Jen jsem měl chuť říct víc, než se vešlo do odpovědi o filmu.", { comfort: 6, understanding: 2 }),
                playful: reaction("Kočka. Ale nesmí lovit ptáky, to by mezi námi skřípalo.", "Pobavilo mě to. Na vážnější řeč přijde čas jindy.", { fun: 6, comfort: 3 })
              }
            }
          },
          {
            partings: {
              deep: "Díky za tu otázku. Ještě cestou domů o ní budu přemýšlet.",
              light: "Dneska to bylo zlehka. Docela slušný večer."
            },
            signal: "Na schodech u nábřeží si přehodí tašku s mikrofonem přes rameno.",
            answers: {
              hug: {
                note: "Marek objetí ještě nechtěl. Ocenil ale, že se ptáš a že jeho ne nic nezkazilo.",
                saw: "Že se zeptáš a jeho odpověď bereš.",
                insight: "souhlas",
                warm: reaction("Radši ještě ne, jestli můžu. Ale moc rád jsem šel.", "Ještě na to nejsem připravený. Je úleva, že můžu říct ne a večer tím nekončí.", { trust: 10, comfort: 4 }),
                playful: reaction("Podání ruky. Objetí si nechám na příště, jestli to půjde.", "Mohl jsem si vybrat a vybral jsem si to, co je mi příjemné.", { trust: 8, comfort: 4, fun: 2 })
              },
              thanks: {
                note: "Klidné rozloučení Markovi sedlo. Odcházel s chutí napsat.",
                saw: "Že se loučíš v klidu a nic nečekáš.",
                insight: "vrchol-konec",
                warm: reaction("Mně taky. Pošlu ti tu nahrávku, ať ji máš.", "Byl to dobrý večer. Ta nahrávka bude záminka napsat.", { comfort: 6, trust: 4 }),
                playful: reaction("Vyřiď mu, že můj šel rychlostí ledňáčka.", "Takový konec se mi líbí. Lehký, a přitom náš.", { fun: 6, comfort: 3 })
              }
            }
          }
        ]
      }
    },
    {
      id: "jana", name: "Jana", withName: "Janou", toName: "Janě", gender: "f", age: 52, job: "vedoucí dílny",
      message: "Mám novinu. Snažím se ji nenapsat předem, ale jde to těžko.",
      weights: { fun: 3, spark: 2, understanding: 2, comfort: 1, trust: 1 },
      values: "Jana dnes slaví. Nejvíc ji těší zábava a jiskra, a když ji někdo nechá vyprávět.",
      scenes: [
        {
          opening: "Dneska mi nabídli vedení dílny! Už jsem to řekla i paní, co mi cvakala lístek.",
          signal: "Sotva dosedne, nakloní se přes stůl. Kabát si ještě nesundala.",
          admit: {
            note: "Jana by ráda slavila nahlas. Když věděla, proč jsi tišší, nebrala to osobně.",
            saw: "Že řekneš, jak na tom jsi, dřív než se rozpovídá o dílně.",
            insight: "pretvarka",
            warm: reaction("Tak se pohodlně opři. Dneska mám novinky já, tobě stačí poslouchat.", "Trochu mě to zarazilo, chtěla jsem slavit nahlas. Aspoň ale vím, že tiché přikyvování neznamená nezájem.", { understanding: 6, trust: 4, spark: -2 }),
            playful: reaction("Na červené? Mám novinu, která nabíjí rychleji než kafe!", "Vtip mi dal zelenou. Můžu vyprávět a nečekat, že druhá strana bude jiskřit za dva.", { fun: 6, trust: 3, spark: 2 })
          },
          answers: {
            ask: {
              note: "Jana se těšila, až si bude moct svůj velký okamžik s někým znovu prožít.",
              saw: "Že jí dáváš prostor vyprávět, co se dnes stalo.",
              insight: "vyzvy",
              warm: reaction("Jak zatleskal i kolega, který obvykle jenom kývne. To mě dostalo.", "Povýšení zní jako položka ze životopisu. Ten potlesk byl na celém dni to krásné.", { understanding: 10, spark: 4 }),
              playful: reaction("Místní žena dostala klíče od dílny. Zatím se neztratily!", "Takhle si tu radost můžu užít nahlas. Mám dokonce podtitulek.", { fun: 10, spark: 5 })
            },
            share: {
              note: "Jana zaznamenala odbočku k tramvaji ve chvíli, kdy chtěla ještě chvíli slavit.",
              saw: "Že začínáš svou historkou ve chvíli, kdy jí na jazyku visí ta její.",
              insight: "vyzvy",
              warm: reaction("Tak to měla každá cesta dneska nějaké překvapení. Já ti o těch klíčích ještě povím.", "Antikvariát zní hezky. Já jsem ale zrovna doufala v jednu otázku k dílně.", { understanding: -5, comfort: 2 }),
              playful: reaction("U nás dneska vede dílna jedna nula! Počkej, to nejlepší teprve přijde.", "Směju se, ale zároveň si beru zpátky slovo. Tohle chci dopovědět.", { fun: 4, understanding: -4 })
            }
          }
        },
        {
          opening: "Slyšíš? Když ten mlýnek přestane, mám najednou pocit, že mě poslouchá celá kavárna.",
          signal: "Směje se a pootočí si židli blíž ke stolu.",
          answers: {
            pause: {
              note: "Pro Janu přišla pauza uprostřed příběhu, který ještě chtěla dokončit.",
              saw: "Že navrhuješ pauzu uprostřed jejího vyprávění.",
              insight: "ticho",
              warm: reaction("Jo, lok si dám. Ale pak ti musím říct, jak se tvářil náš mistr.", "Kafe bodlo. Ten příběh ve mně ale pořád poskakuje.", { comfort: 3, understanding: -4 }),
              playful: reaction("Minutu? Dám mu tak pět vteřin. Pak mám pokračování.", "Baví mě ta hra, jen mi zrovna přetékají slova.", { fun: 5, understanding: -3 })
            },
            change: {
              note: "Nové téma dalo Janě příležitost ukázat i kus života mimo dílnu.",
              saw: "Že tě zajímá i její život mimo dílnu.",
              insight: "navazuj",
              warm: reaction("Tancuju swing. A po dnešku asi protancuju i cestu domů.", "O tom se mě v práci nikdo neptá. S chutí vytáhnu i své druhé já.", { understanding: 8, spark: 6 }),
              playful: {
                ...reaction("U Rezavého valčíku. Večer tančírna, přes den naolejujeme židle.", "Takhle se moje dílna a tanec ještě nikdy nepotkaly. To jméno fakt někam napíšu.", { fun: 10, spark: 4 }),
                saw: "Že ji zveš vymyslet název kavárny."
              }
            }
          }
        },
        {
          partings: {
            pause: "Vidíš, kafe je pryč a já ten příběh stihla celý. To chce talent.",
            change: "Jestli při odchodu udělám otočku, může za to ten náš rozhovor o tanci."
          },
          signal: "U věšáku jí zacinkají nové klíče. Chvíli si je prohlíží v dlani.",
          answers: {
            invite: {
              note: "Jana chtěla s někým oslavit dobrý den. Když přišlo pozvání na další rande, řekla otevřeně, jak to cítí.",
              saw: "Že se ptáš přímo a necháváš jí volbu.",
              insight: "ne",
              warm: reaction("Díky za pozvání. Další rande už nechci, ale jsem ráda, že jsme spolu dnešek oslavili.", "Měla jsem z toho večera radost. A jsem ráda, že jsem mohla rovnou říct, jak to mám.", { trust: 6, spark: -6 }),
              playful: reaction("Víš, další rande už si nepřeju. Za to dnešní kafe ti ale děkuju.", "Zasmáli jsme se spolu. Nechtěla jsem ale slíbit pokračování, o které nestojím.", { trust: 5, spark: -6 })
            },
            goodbye: {
              note: "Jana vzala rozloučení jako příjemný konec svého slavnostního dne.",
              saw: "Že se loučíš s úsměvem a nic dalšího nečekáš.",
              insight: "vrchol-konec",
              warm: reaction("Díky, tobě taky. Doma si ty klíče snad pověsím nad postel.", "O tenhle den jsem se chtěla s někým podělit. To mám splněno.", { comfort: 6, understanding: 4 }),
              playful: reaction("Běž, budu ti fandit! Já dneska protančím i přestup.", "Právě jsme vyrobili malý vítězný pochod. Takový konec se k dnešku hodí.", { fun: 8, spark: 2 })
            }
          }
        }
      ]
    }
  ];

  // People met in the city who come to the café once they said yes there. Each has the scenes of the
  // first date in Lahůdka and, under meeting, the place where the two of you met and its scenes.
  const newcomers = [
    {
      id: "viktor", name: "Viktor", withName: "Viktorem", toName: "Viktorovi", gender: "m", age: 32, job: "statik",
      message: "Tak v Lahůdce. Poznáš mě podle odřených prstů.",
      weights: { understanding: 3, comfort: 2, fun: 2, spark: 1, trust: 1 },
      values: "Viktorovi i u kafe nejvíc záleží na tom, aby mu druhý rozuměl. A ocení chvíli, kdy se nemusí nic říkat.",
      scenes: [
        {
          opening: "Ahoj. Promiň ty prsty, včera jsem konečně dal ten projekt. Kůže to nedala.",
          signal: "Ukazuje odřené prsty a snaží se tvářit, že o nic nejde.",
          answers: {
            ask: {
              note: "Viktor se chtěl pochlubit, ale nechtěl to vnucovat. Otázka mu k tomu otevřela dveře.",
              saw: "Že se ptáš na jeho den a necháš ho vyprávět.",
              insight: "vyzvy",
              warm: reaction("Že mě pořád bolí prsty. A že to stálo za to. Dvacátý šestý pokus.", "Ptá se na můj den. Tak jsem se mohl pochlubit a nemusel to vnucovat.", { understanding: 10, comfort: 4 }),
              playful: reaction("„Statik konečně dolezl, co si spočítal.“ Malé písmo, ale na titulní straně.", "Titulek! Konečně můžu ten projekt oslavit nahlas.", { fun: 8, understanding: 6 })
            },
            share: {
              note: "Viktor si historku užil, ale čekal, jestli se zeptáš na ty odřené prsty.",
              saw: "Že místo otázky vyprávíš o sobě.",
              insight: "vyzvy",
              warm: reaction("Antikvariát u zastávky? Tam jsem si kdysi koupil statiku z padesátých let.", "Hezká historka. Jen jsem doufal, že se zeptá na ty prsty.", { comfort: 4, understanding: -4 }),
              playful: reaction("Tramvaj má prostě lepší techniku. Já včera taky konečně porazil jeden chyt.", "Vtip dobrý. Svou novinku jsem si ale musel prosadit sám.", { fun: 6, understanding: -4 })
            }
          }
        },
        {
          opening: "Víš, že tenhle strop drží dva ocelové nosníky? Pardon. Profesní deformace.",
          signal: "Odmlčí se a chvíli jen drží šálek oběma rukama.",
          answers: {
            pause: {
              note: "Viktorovi se ulevilo, že ticho nemusí vyplňovat. Na stěně je ticho normální.",
              saw: "Že ticho nevyplňuješ a necháš ho v klidu dopít.",
              insight: "ticho",
              warm: reaction("To se mi líbí. Na stěně je ticho normální, tady jsem se bál, že ho budu muset vyplnit.", "Rande, kde nemusím pořád mluvit. To je vzácnost.", { comfort: 10, trust: 4 }),
              playful: reaction("Minuta ticha schválena. Mlýnek si ji zaslouží.", "Ticho s vtipem. Takhle je mi dobře.", { comfort: 6, fun: 6 })
            },
            change: {
              note: "Nová otázka Viktora potěšila. Byl rád, že nemusí mluvit o práci.",
              saw: "Že ho převedeš od nosníků k něčemu, co ho baví.",
              insight: "navazuj",
              warm: reaction("Lezení, to víš. A poslední dobou fotím mosty. Ne kvůli práci, prostě se mi líbí.", "Konečně otázka, u které nemusím myslet na práci.", { understanding: 6, spark: 4 }),
              playful: reaction("Nosník. A na stropě by visely chyty. Kafe by se nosilo po stěně.", "Tohle je přesně ten druh nesmyslu, který rád vymýšlím.", { fun: 10, spark: 3 })
            }
          }
        },
        {
          partings: {
            pause: "Ta chvíle ticha byla nejlepší část dne. Hned po tom projektu.",
            change: "Díky, že nebyla řeč jen o mostech. Teda skoro."
          },
          signal: "Obléká si bundu pomalu, jako by nechtěl, aby večer skončil.",
          answers: {
            invite: {
              note: "Viktor měl z pozvání radost a hned věděl, kam příště: na stěnu.",
              saw: "Že pozvání vyslovíš přímo.",
              insight: "zajem",
              warm: reaction("Rád. Ale příště pojď na stěnu, ukážu ti ten projekt.", "Zájem z druhé strany. Mám se na co těšit.", { spark: 10, trust: 4 }),
              playful: reaction("Beru. Druhý díl se točí na stěně, mlýnek má volno.", "Pokračování? Jasně. A tentokrát už vím, kam tě vzít.", { spark: 8, fun: 6 })
            },
            goodbye: {
              note: "Viktorovi se rozloučení líbilo, i když doufal, že se domluvíte na příště.",
              saw: "Že se loučíš včas a s poděkováním.",
              insight: "vrchol-konec",
              warm: reaction("Díky. Napiš, až budeš doma. Statik musí vědět, že všechno drží.", "Hezký konec. Škoda, že nepadlo nic o příště.", { comfort: 6, spark: -2 }),
              playful: reaction("Dej jí náskok aspoň deset vteřin. Já ti z chodníku zafandím.", "Takový konec si zapamatuju. I když jsem doufal v pokračování.", { fun: 6, spark: -2 })
            }
          }
        }
      ],
      meeting: {
        date: "stena", place: "Bouldr Smíchov", placeIn: "v Bouldru Smíchov", spot: "bouldr",
        seen: "Na stěně visí Viktor. Už třetí týden padá ze stejného chytu.",
        values: "Viktorovi na stěně nejvíc záleží na tom, aby mu druhý rozuměl. Svůj projekt chce vyřešit sám a rád se u toho zasměje.",
          scenes: [
            {
              opening: "Potřetí za sebou. Ten chyt unese tunu, to bych ti spočítal. Jen já se na něm neudržím ani pět vteřin.",
              signal: "Sedí na žíněnce, kouká nahoru a prsty si ve vzduchu přehrává kroky.",
              answers: {
                advise: {
                  note: "Viktor vzal radu jako dobře míněnou. Na řešení ale chtěl přijít sám, bez nápovědy.",
                  saw: "Že mu radíš, ještě než o radu stojí.",
                  insight: "rada",
                  warm: reaction("Aha… díky. Já jsem to chtěl vymyslet sám, ale tak jo, zkusím patu.", "Tři týdny to skládám jako puzzle. A teď mi někdo podal poslední dílek.", { understanding: -8, comfort: -2 }),
                  playful: {
                    ...reaction("Víru v sebe beru. Tu levou nohu si ale nech pro sebe.", "Vtip dobrý. Ale stejně jsem právě slyšel radu, o kterou jsem nestál.", { fun: 4, understanding: -6 }),
                    note: "Vtip Viktora pobavil, i když to pořád byla rada, o kterou nestál. Na řešení chtěl přijít sám.",
                    saw: "Že mu radíš s nadsázkou, ještě než o radu stojí."
                  }
                },
                ask: {
                  note: "Viktor byl rád, že se ptáš na jeho projekt. Řešení si mohl najít sám.",
                  saw: "Že se ptáš na jeho projekt a nic mu nenapovídáš.",
                  insight: "rada",
                  warm: reaction("Myslím, že tam musím dát patu na hranu. Ještě jsem to nezkusil, ale v hlavě to funguje.", "Ptá se a nic neradí. Teď už to musím dát, když jsem to řekl nahlas.", { understanding: 12, trust: 4 }),
                  playful: reaction("Dvacátý třetí. Podle statistiky musí dvacátý čtvrtý vyjít.", "Konečně někdo, kdo mi nevysvětluje, kam dát nohu. A ještě se u toho směju.", { fun: 8, understanding: 6 })
                }
              }
            },
            {
              opening: "Pauza. Předloktí mám jako z betonu. A to beton znám dobře.",
              signal: "Protřepává ruce a prohlíží si mozoly. Telefon nechal ve skříňce.",
              answers: {
                praise: {
                  note: "Pochvala Viktora potěšila. Zrovna dlouhý krok na začátku minulý týden vůbec nedal.",
                  saw: "Že si všímáš, co se mu povedlo, a řekneš to nahlas.",
                  insight: "pochvala",
                  warm: reaction("Fakt? Tam jsem si připadal jako lednička na laně.", "Někdo si toho všiml. Ten krok jsem minulý týden vůbec nedal.", { spark: 6, comfort: 6, understanding: 6 }),
                  playful: reaction("Potlesk beru. Ale pro jistotu si ho nech na chvíli, kdy to dolezu celé.", "Pochvala s vtipem. Takovou si zapamatuju.", { fun: 8, spark: 4 })
                },
                work: {
                  note: "Viktor odpověděl ochotně. Lézt ale chodí hlavně proto, aby na práci nemyslel.",
                  saw: "Že se zajímáš o něj. Jen zrovna o práci, od které si tu chtěl odpočinout.",
                  insight: "odpocinek",
                  warm: reaction("Jsem statik. Celý den počítám, jestli něco nespadne. Tady to aspoň vím hned.", "Zase práce. Sem chodím právě proto, abych na ni nemyslel.", { comfort: -4, understanding: 2 }),
                  playful: reaction("Počítám mosty. Takže až spadnu, řeknu ti přesně, jakou silou.", "Vtipně podané. Ale o práci se mi dneska fakt mluvit nechtělo.", { fun: 4, comfort: -3 })
                }
              }
            },
            {
              partings: {
                praise: "Tak, prsty mám na cucky. Ale s tou pochvalou se mi bude líp usínat.",
                work: "Tak, prsty mám na cucky. A hlava mi zase utíká k práci."
              },
              signal: "Zavazuje si tkaničky a nikam nespěchá.",
              answers: {
                invite: {
                  note: "Viktor měl z pozvání radost. Na stěnu chodí většinou sám.",
                  saw: "Že řekneš na rovinu, že se chceš vidět znovu.",
                  insight: "zajem",
                  warm: reaction("Jo, rád. Chodím sem skoro každý týden. Přines magnézium, bude to na dlouho.", "Lézt ve dvou je víc zábavy. Rád se nechám přemluvit.", { spark: 10, fun: 4 }),
                  playful: reaction("Příští týden zase. Ale varuju tě, dvacátý čtvrtý pokus může trvat.", "Někdo chce vidět, jak to dolezu. To se mi líbí.", { spark: 8, fun: 6 })
                },
                coffee: {
                  note: "Viktor měl z pozvání radost. S nikým z haly ještě na kafe nebyl.",
                  saw: "Že řekneš na rovinu, že se chceš vidět znovu.",
                  insight: "zajem",
                  warm: reaction("Jo, rád. Lahůdku znám, tam se dá mluvit i bez křiku.", "Kafe mimo halu. Na to se fakt těším.", { spark: 10, fun: 4 }),
                  playful: reaction("Beru. Oslava bude, i kdybych ho nedolezl.", "Někdo chce slavit se mnou. To se mi líbí.", { spark: 8, fun: 6 })
                },
                goodbye: {
                  note: "Viktorovi se rozloučení líbilo. Jen nevěděl, jestli se ještě uvidíte.",
                  saw: "Že se loučíš přátelsky a nic dalšího nenavrhuješ.",
                  insight: "vrchol-konec",
                  warm: reaction("Díky, tobě taky. Tak třeba zase někdy.", "Fajn pokec. Škoda, že jsme se nedomluvili na příště.", { comfort: 4, spark: -2 }),
                  playful: reaction("Ten chyt se nebojí ničeho. Já ale taky ne. Ahoj!", "Hezký konec. Vlastně jsem doufal, že se domluvíme na příště.", { fun: 6, spark: -2 })
                }
              }
            }
          ]
      }
    }
  ];

  // People the player meets somewhere in the city. Each has their place, the moments of that place and a
  // line for the map about what they are doing there before the two of you meet. Viktor comes from the
  // newcomers; the others are met in the city only.
  const meetings = [
    ...newcomers.map(({ meeting, message, ...person }) => ({ ...person, ...meeting })),
    {
      id: "alena", name: "Alena", withName: "Alenou", toName: "Aleně", gender: "f", age: 63, job: "knihovnice v důchodu",
      date: "tanec", place: "Tančírna Karlín", placeIn: "v Tančírně Karlín", spot: "tancirna",
      seen: "Na parketu se střídají páry. Alena je tu poprvé.",
      weights: { fun: 3, comfort: 2, trust: 2, understanding: 1, spark: 1 },
      values: "Aleně v tančírně nejvíc záleží na tom, aby se mohla smát a necítila se jako jediná, kdo neví, kam s nohama.",
      scenes: [
        {
          opening: "Já jsem Alena, tady si všichni tykají. Jsem tu poprvé a už jsem šlápla třem lidem na nohu. Celý sál to viděl.",
          signal: "Usmívá se, ale ruce drží u těla a pokukuje po ostatních párech.",
          answers: {
            laugh: {
              note: "Aleně se ulevilo, že trapas nikdo nepočítá. Bála se, že ho viděl celý sál.",
              saw: "Že její trapas zmenšíš a nerozebíráš ho.",
              insight: "reflektor",
              warm: reaction("Opravdu? Já myslela, že na mě kouká celý sál.", "Možná to nebylo tak hrozné, jak mi připadalo. Hned se mi tančí líp.", { comfort: 8, trust: 4 }),
              playful: reaction("Pět? Tak to se nemám za co stydět. Jdeme si šlapat dál!", "Smějeme se spolu, ne mně. To je velký rozdíl.", { fun: 10, comfort: 4 })
            },
            ignore: {
              note: "Alena se snažila soustředit na kroky. Pořád ale měla pocit, že na ni kouká celý sál.",
              saw: "Že se k jejímu trapasu nevracíš a jdeš rovnou tančit.",
              insight: "reflektor",
              warm: reaction("Dobře… jdeme na to.", "Asi to opravdu bylo vidět, když to radši nikdo nekomentuje.", { comfort: -4 }),
              playful: reaction("Nekoukat dolů? To je pro mě nejtěžší krok ze všech.", "Vtip pomohl. Ale pořád mám pocit, že na mě všichni koukají.", { fun: 4, comfort: -2 })
            }
          }
        },
        {
          opening: "Hudba hraje a já zapomněla, jestli se začíná levou, nebo pravou.",
          signal: "Lehce se pohupuje do rytmu, ale kroky si pořád polohlasem počítá.",
          answers: {
            beat: {
              note: "Alena se chytila rytmu, když se počítalo nahlas a společně. Společný krok ji uklidnil.",
              saw: "Že s ní jdeš do rytmu a počítáš nahlas.",
              insight: "rytmus",
              warm: reaction("Raz, dva, tři, čtyři… Ono to jde!", "Když počítáme spolu, nohy poslouchají. Najednou je z nás pár, ne dva cizí lidi.", { fun: 6, comfort: 4, trust: 4 }),
              playful: reaction("Hop! Jeden stroj, trochu vrzavý, ale jede.", "Pohyb spolu a k tomu smích. Takhle si tančírnu představuju.", { fun: 10, comfort: 2 })
            },
            chat: {
              note: "Alena ráda odpověděla, jen při povídání ztratila krok. Na parketu jí víc pomohl společný rytmus.",
              saw: "Že se zajímáš o ni, i když zrovna hraje hudba.",
              insight: "rytmus",
              warm: reaction("Vnuk mi dal kurz k narozeninám… ajaj, teď jsem ztratila krok.", "Ráda bych povídala, ale u toho nestíhám nohy.", { understanding: 4, comfort: -3 }),
              playful: reaction("Poprvé! Ale díky, že to zní, jako bych byla stálice.", "Vtipné. Jen jsem kvůli tomu úplně vypadla z rytmu.", { fun: 4, comfort: -2 })
            }
          }
        },
        {
          partings: {
            beat: "Hraje poslední písnička. Jestli ji vydržím, tak jen díky tomu počítání.",
            chat: "Hraje poslední písnička. Dneska se víc povídalo než tancovalo."
          },
          signal: "Rozhlíží se po sále a pak se zastaví pohledem u tebe.",
          answers: {
            ask: {
              note: "Alena měla z otázky radost. Ocenila, že se ptáš a necháváš jí volbu.",
              saw: "Že se ptáš a necháváš jí na výběr.",
              insight: "souhlas",
              warm: reaction("Ráda. Ale pomalu, ať to dotančím.", "Hezky se zeptat, to tady umí málokdo. Ráda řeknu ano.", { trust: 6, fun: 4 }),
              playful: reaction("Jen jednou? To beru. Já ti to pak vrátím.", "Zeptat se s vtipem, to se mi líbí. A že mám na výběr.", { fun: 8, trust: 4 })
            },
            thanks: {
              note: "Aleně se rozloučení líbilo. Na poslední tanec by ale ještě měla chuť.",
              saw: "Že se loučíš s poděkováním.",
              insight: "vrchol-konec",
              warm: reaction("Taky děkuju. Za týden jdu zase.", "Hezký konec. Jen jsem si potichu přála ještě jeden tanec.", { comfort: 6 }),
              playful: reaction("Vyřiď jim, že moje taky. Ahoj za týden!", "S úsměvem se odchází líp. Ještě jeden tanec by ale neuškodil.", { fun: 6 })
            }
          }
        }
      ]
    },
    {
      id: "tadeas", name: "Tadeáš", withName: "Tadeášem", toName: "Tadeášovi", gender: "m", age: 23, job: "student architektury",
      date: "hra", place: "Herna U Kostky", placeIn: "v Herně U Kostky", spot: "kostka",
      seen: "U velkého stolu hraje Petřina parta. Tadeáš je tu poprvé.",
      weights: { comfort: 3, trust: 2, fun: 2, understanding: 1, spark: 1 },
      values: "Tadeášovi u stolu nejvíc záleží na tom, aby se necítil jako nováček, na kterého všichni čekají.",
      scenes: [
        {
          opening: "Petra to vysvětlila za minutu a půl. Takže dřevo se mění za ovce? Nebo ovce za dřevo? Asi je na mně vidět, že plavu.",
          signal: "Karty drží jako vějíř a usmívá se trochu moc.",
          answers: {
            reassure: {
              note: "Tadeáše uklidnilo, že jeho nejistota není tak vidět, jak se bál.",
              saw: "Že ho uklidníš a jeho zmatek nezvětšuješ.",
              insight: "pruhlednost",
              warm: reaction("Fakt? Já myslel, že to mám napsané na čele.", "Uf. Takže to není tak vidět, jak jsem si myslel.", { comfort: 10, trust: 4 }),
              playful: reaction("Tak to jsem v dobré společnosti. Ovce za dřevo, beru.", "Konečně se tomu můžu zasmát a nemusím dělat, že všemu rozumím.", { fun: 8, comfort: 6 })
            },
            explain: {
              note: "Tadeáš ocenil snahu, ale nové vysvětlování mu potvrdilo, že je jeho zmatek vidět.",
              saw: "Že mu pravidla vysvětluješ znovu a důkladně.",
              insight: "pruhlednost",
              warm: reaction("Jo… tři fáze. Jasně. Teda… můžeš znova tu druhou?", "Teď už všichni vědí, že to nechápu. Kéž bych se nezeptal.", { comfort: -4, understanding: 2 }),
              playful: reaction("Zlý loupežník je jediné, co jsem pochopil.", "Vtipné. Ale pořád mám pocit, že to na mně všichni vidí.", { fun: 4, comfort: -3 })
            }
          }
        },
        {
          opening: "Proč se všichni smějou, když někdo řekne „ovce na střeše“?",
          signal: "Směje se s ostatními, ale vždycky o vteřinu později.",
          answers: {
            include: {
              note: "Tadeášovi pomohlo, že ho do vtipu někdo pustil. Přestal se cítit jako host.",
              saw: "Že ho do vtipu pustíš, místo aby zůstal stranou.",
              insight: "vylouceni",
              warm: reaction("Aha! Tak teď už se směju taky. Na střechu si dám pozor.", "Najednou sedím u stolu, ne jen vedle něj.", { trust: 8, comfort: 4 }),
              playful: reaction("Jeden z vás? Tak to si tu ovci schovám taky.", "Někdo mě vzal mezi sebe. To je víc než výhra.", { fun: 6, trust: 6 })
            },
            along: {
              note: "Tadeáš se smál s ostatními, ale vtipu nerozuměl a cítil se trochu mimo.",
              saw: "Že se směješ s ostatními a jemu vtip nevysvětlíš.",
              insight: "vylouceni",
              warm: reaction("Jo… asi jo.", "Všichni se smějou něčemu, u čeho jsem nebyl. Zase jsem jen vedle.", { trust: -4, comfort: -4 }),
              playful: reaction("Klasika… jasně.", "Smích beze mě. Malá věc, ale štípe.", { fun: 2, trust: -4, comfort: -2 })
            }
          }
        },
        {
          partings: {
            include: "Tak, prohrál jsem. Ale na ovci na střeše už nezapomenu.",
            along: "Tak, prohrál jsem. A pořád nevím, co je s tou ovcí."
          },
          signal: "Skládá krabici pečlivě a pomalu, jako by se mu nechtělo domů.",
          answers: {
            invite: {
              note: "Tadeáš měl z pozvání radost. Bál se, že ho parta jen snesla.",
              saw: "Že mu dáš najevo, že s ním příště počítáš.",
              insight: "zajem",
              warm: reaction("Fakt? Tak jo, přijdu. Rád.", "Někdo chce, abych přišel. Tohle mi chybělo.", { trust: 8, comfort: 4 }),
              playful: reaction("Odvetu beru. A ovci si nechám, zasloužím si ji.", "Odveta znamená, že se se mnou počítá.", { fun: 6, trust: 6 })
            },
            goodbye: {
              note: "Tadeášovi se rozloučení líbilo. Nevěděl ale, jestli se s ním příště počítá.",
              saw: "Že se loučíš přátelsky a nic dalšího neříkáš.",
              insight: "vrchol-konec",
              warm: reaction("Díky, ty taky.", "Hezký konec. Jen nevím, jestli mě sem ještě někdo pozve.", { comfort: 4, trust: -2 }),
              playful: reaction("Ovce mi budou chybět. Ahoj!", "Vtipný konec. Škoda, že nepadlo nic o příště.", { fun: 6, trust: -2 })
            }
          }
        }
      ]
    },
    {
      id: "zdenek", name: "Zdeněk", withName: "Zdeňkem", toName: "Zdeňkovi", gender: "m", age: 67, job: "strojvedoucí v důchodu",
      date: "utulek", place: "Psí útulek Troja", placeIn: "v psím útulku v Troji", spot: "utulek",
      seen: "Zdeněk právě bere na vodítko Bertíka, který táhne jako lokomotiva.",
      weights: { trust: 3, understanding: 2, comfort: 2, fun: 1, spark: 1 },
      values: "Zdeňkovi nejvíc záleží na tom, aby ho druzí brali jako rovnocenného, ne jako starého pána, kterému je potřeba pomáhat.",
      scenes: [
        {
          opening: "Já jsem Zdeněk, u psů se tyká. Čtyřicet let jsem řídil vlaky a teď mě řídí Bertík.",
          signal: "Vodítko drží oběma rukama a trochu se zadýchává, ale směje se.",
          answers: {
            take: {
              note: "Zdeněk pomoc nechtěl odmítnout nahrubo. Cítil se ale jako někdo, kdo už nic nezvládne.",
              saw: "Že mu bereš vodítko z ruky, aby se nenadřel.",
              insight: "pomoc",
              warm: reaction("To je dobrý, zvládnu to. Ještě nejsem z cukru.", "Myslí to dobře. Ale připadám si jako děda, kterého je potřeba převést přes silnici.", { trust: -4, comfort: -3 }),
              playful: reaction("Výměna strojvůdce se hlásí předem. Ale tak jo, chvíli ho vem.", "Vtipně podané. Stejně mě trochu píchlo, že mi nevěří.", { fun: 4, trust: -4, comfort: -2 })
            },
            subtle: {
              note: "Zdeňkovi pomoc přišla vhod, protože nebyla vidět. Vodítko pořád držel on.",
              saw: "Že pomáháš, ale vodítko mu necháváš.",
              insight: "pomoc",
              warm: reaction("Vidíš? Hned jde líp. Ty máš na psy ruku.", "Bertík zpomalil a já to pořád vedu sám. Takovou pomoc beru.", { trust: 8, comfort: 4 }),
              playful: reaction("Pamlsek! Tak to na něj platí líp než moje píšťalka.", "Bertík zpomalil a já si nemusel připadat jako na odpis.", { fun: 6, trust: 6 })
            }
          }
        },
        {
          opening: "Lidi mi říkají, že na útulek nemají čas. Já mám paradoxně víc času, od té doby co sem chodím.",
          signal: "Sedne si na lavičku a Bertík mu položí hlavu na koleno.",
          answers: {
            busy: {
              note: "Zdeněk tě chápal, jen se nedostal k tomu, co chtěl říct: že mu útulek čas spíš přidává.",
              saw: "Že místo otázky mluvíš o tom, jak nic nestíháš.",
              insight: "cas",
              warm: reaction("To znám. Taky jsem to říkal, než jsem sem začal chodit.", "Chápu. Jen jsem chtěl říct, proč sem chodím, a nedostal jsem se k tomu.", { understanding: -4, comfort: 2 }),
              playful: reaction("Recept mám, jen se ti nebude líbit. Hodina týdně tady.", "Vtipné. Ale tu hlavní myšlenku jsem musel nacpat do vtipu.", { fun: 4, understanding: -3 })
            },
            ask: {
              note: "Zdeněk rád vysvětlil, proč mu útulek čas spíš přidává. Málokdo se ho na to zeptal.",
              saw: "Že se ptáš, jak to myslí, a necháš ho to vysvětlit.",
              insight: "cas",
              warm: reaction("Když tu někomu dám hodinu, mám pak pocit, že ten den k něčemu byl. A najednou mi nepřipadá krátký.", "Konečně se někdo zeptal. Tohle jsem zatím nikomu nevysvětlil.", { understanding: 10, trust: 4 }),
              playful: reaction("Vyrábí! Hodina tady a zbytek týdne mi připadá delší. Vysvětli to fyzikům.", "Pobavilo mě to. A mohl jsem říct, co si fakt myslím.", { fun: 6, understanding: 6 })
            }
          }
        },
        {
          partings: {
            busy: "Tak, Bertík je vyvenčený. A tvůj kalendář snad aspoň trochu taky.",
            ask: "Tak, Bertík je vyvenčený a já taky. Dlouho jsem si takhle nepovídal."
          },
          signal: "Bertík ti olízne ruku a Zdeněk se tomu směje.",
          answers: {
            invite: {
              note: "Zdeněk měl radost, že se k němu někdo chce přidat. Noví dobrovolníci se často už nevrátí.",
              saw: "Že se ptáš na další směnu a chceš přijít zas.",
              insight: "zajem",
              warm: reaction("Chodím sem každý týden. Bertík bude rád. A já taky.", "Někdo chce přijít znovu. Tak to dneska mělo smysl dvakrát.", { trust: 6, comfort: 4 }),
              playful: reaction("Dluží, to je pravda. Příště si to s ním vyřídíš.", "Někdo se chce vrátit. To bývá málokdy.", { fun: 4, trust: 6 })
            },
            goodbye: {
              note: "Zdeňkovi se rozloučení líbilo. Jen nevěděl, jestli se ještě uvidíte.",
              saw: "Že se loučíš přátelsky a nic dalšího neslibuješ.",
              insight: "vrchol-konec",
              warm: reaction("Ty taky. Dveře útulku jsou otevřené každý den.", "Hezký den. Jen nevím, jestli tě tu ještě uvidím.", { comfort: 4, trust: -2 }),
              playful: reaction("Vyřídím. Ale brzdy si on šetří na zmrzlinu.", "S úsměvem se loučí líp. Jestli ale přijdeš zas, to nevím.", { fun: 6, trust: -2 })
            }
          }
        }
      ]
    },
    {
      id: "simona", name: "Simona", withName: "Simonou", toName: "Simoně", gender: "f", age: 39, job: "dispečerka záchranky",
      date: "plavani", place: "Plovárna Podolí", placeIn: "na Plovárně Podolí", spot: "plovarna",
      seen: "Z vyhřívaného bazénu stoupá pára. Simona plave už čtvrtý kilometr.",
      weights: { comfort: 3, understanding: 2, trust: 2, fun: 1, spark: 1 },
      values: "Simoně po noční směně nejvíc záleží na klidu. Ráda si ale popovídá, když nemusí nic vysvětlovat.",
      scenes: [
        {
          opening: "Uf. Pára je dneska tak hustá, že nevidím ani konec dráhy.",
          signal: "Opírá se o okraj, zhluboka dýchá a kouká, jestli odpovíš.",
          answers: {
            talk: {
              note: "Simona byla ráda, že s ní někdo promluvil. Sama by nezačala, myslela si, že každý chce mít klid.",
              saw: "Že s ní promluvíš, i když se neznáte.",
              insight: "cizi",
              warm: reaction("Nejlepší. Po noční je to jediné místo, kde se mi nechce spát ani křičet.", "Fajn, někdo si chce povídat. Myslela jsem, že tady každý chce mít klid.", { comfort: 6, understanding: 4 }),
              playful: reaction("Medaili beru. Čaj taky. Plavu tu po každé noční.", "Vtipný začátek. Rozhovor s cizím člověkem mi zvedl náladu víc, než bych čekala.", { fun: 8, comfort: 4 })
            },
            swim: {
              note: "Simona by si ráda popovídala, ale sama nezačala. Myslela si, že chceš mít klid.",
              saw: "Že ji pozdravíš a plaveš dál.",
              insight: "cizi",
              warm: reaction("Díky, tobě taky.", "Škoda. Docela jsem měla chuť si s někým prohodit pár slov.", { comfort: 2, understanding: -3 }),
              playful: reaction("Plav, ať ti zbude aspoň jedno ucho.", "Vtipné, ale krátké. Klidně bych si povídala dál.", { fun: 4, understanding: -2 })
            }
          }
        },
        {
          opening: "Víš, co je na noční nejhorší? Že to pak v hlavě ještě dlouho zvoní.",
          signal: "Zavře oči a nechá páru stoupat. Ramena má pořád zvednutá.",
          answers: {
            quiet: {
              note: "Simoně udělalo dobře, že ticho nemusela vysvětlovat. Zaznělo nahlas, takže ho nebrala jako odmlku.",
              saw: "Že jí nabídneš ticho a řekneš to nahlas.",
              insight: "ticho",
              warm: reaction("Díky. Přesně to potřebuju.", "Ticho, o které nemusím prosit. A nikdo se neurazí.", { comfort: 10, trust: 4 }),
              playful: reaction("Když bude hořet, zavolej radši hasiče. Ale díky.", "Vtip a pak klid. Lepší kombinaci jsem si nemohla přát.", { comfort: 6, fun: 6 })
            },
            night: {
              note: "Simona ocenila zájem, ale po noční potřebovala hlavně vypnout. Otázka ji vrátila zpátky do práce.",
              saw: "Že se zajímáš o její noc, i když má zavřené oči.",
              insight: "odpocinek",
              warm: reaction("Dvě resuscitace po telefonu a jeden kocour na stromě. Promiň, teď o tom fakt nechci.", "Myslí to hezky. Ale teď jsem si přála, aby to v hlavě přestalo zvonit.", { comfort: -4, understanding: 2 }),
              playful: reaction("Babička volala, že jí v kuchyni přistál dron. Byl to netopýr. A teď už dost, jo?", "Pobavila jsem se. Ale právě teď jsem chtěla na práci zapomenout.", { fun: 4, comfort: -3 })
            }
          }
        },
        {
          partings: {
            quiet: "Ta chvíle ticha mi spravila celé ráno.",
            night: "Tak, v hlavě už zvoní jen trochu."
          },
          signal: "Zívá a v ruce už drží kartičku na turniket.",
          answers: {
            tea: {
              note: "Simona by čaj jindy ráda, ale teď už chtěla domů. Nevěděla, jak to říct, aby to neznělo odmítavě.",
              saw: "Že ji ještě chceš zdržet, i když už drží kartičku.",
              insight: "konec",
              warm: reaction("To je milé… ale já už fakt padám. Možná jindy.", "Ráda bych, ale oči se mi zavírají. Nevěděla jsem, jak to říct, aby to neznělo jako ne.", { comfort: -3, trust: 2 }),
              playful: reaction("Tobě zamrznou nápady, mně se zavírají oči. Tak jindy?", "Hezká nabídka, jen ve špatnou chvíli. Doufám, že to nevyznělo jako ne napořád.", { fun: 2, comfort: -3 })
            },
            go: {
              note: "Simona ocenila, že se rozhovor nenatahoval. Po noční už chtěla hlavně spát.",
              saw: "Že si všimneš, že je unavená, a pustíš ji domů.",
              insight: "konec",
              warm: reaction("Díky, že to chápeš. Taky bylo fajn.", "Rozhovor, který skončil přesně ve chvíli, kdy jsem potřebovala.", { comfort: 8, trust: 4 }),
              playful: reaction("U turniketu ještě žádná dispečerka neusnula. Ale díky. Ahoj!", "Vtipné rozloučení a přesně včas.", { fun: 6, comfort: 6 })
            }
          }
        }
      ]
    }
  ];

  // The second date: the same person on a walk, with the walk's moments and their own scenes. Only
  // someone who has a second date and said yes to it at the door of the café goes on one.
  const seconds = people.filter(person => person.second).map(person => ({
    ...person, date: "druhe", scenes: person.second.scenes, values: person.second.values,
    message: person.second.message, place: person.second.place, spot: person.second.spot
  }));

  // The places on the city map with their spot on the drawing and where the name goes beside the pin. The
  // café holds the first dates, the other places the walks and meetings that name them as their spot.
  // The places that are always open come first, the walks last.
  const city = [
    { id: "lahudka", name: "Kavárna Lahůdka", district: "Vinohrady", label: "Lahůdka", start: "Přisednout si", x: 290, y: 300, side: "left" },
    { id: "bouldr", name: "Bouldr Smíchov", district: "Smíchov", label: "Bouldr", start: "Jít lézt", x: 106, y: 352, side: "left" },
    { id: "tancirna", name: "Tančírna Karlín", district: "Karlín", label: "Tančírna", start: "Jít tančit", x: 314, y: 226, side: "left" },
    { id: "kostka", name: "Herna U Kostky", district: "Žižkov", label: "U Kostky", start: "Přisednout ke hře", x: 360, y: 258, side: "below" },
    { id: "utulek", name: "Psí útulek Troja", district: "Troja", label: "Útulek", start: "Jít venčit", x: 300, y: 46, side: "right" },
    { id: "plovarna", name: "Plovárna Podolí", district: "Podolí", label: "Plovárna", start: "Jít plavat", x: 208, y: 404, side: "right" },
    { id: "stromovka", name: "Stromovka", district: "Bubeneč", label: "Stromovka", start: "Vyrazit na procházku", x: 262, y: 122, side: "right" },
    { id: "naplavka", name: "Náplavka u Vltavy", district: "Nové Město", label: "Náplavka", start: "Vyrazit na procházku", x: 216, y: 346, side: "right" }
  ];

  // What each kind of scene has apart from the café: its moments, the words for admitting tiredness where
  // the week can lead, and how its pages say where it happens. A meeting is with someone met in the city.
  const cafe = { moments, admit, at: "U stolu", from: "u stolu" };
  const kinds = {
    druhe: { moments: walk, admit: walkAdmit, at: "Na procházce", from: "z procházky" },
    stena: { moments: wall, admit: null, meeting: true, at: "Na bouldru", from: "na bouldru" },
    tanec: { moments: dance, admit: null, meeting: true, at: "V tančírně", from: "z tančírny" },
    hra: { moments: game, admit: null, meeting: true, at: "U herního stolu", from: "od herního stolu" },
    utulek: { moments: shelter, admit: null, meeting: true, at: "Na procházce se psy", from: "z venčení" },
    plavani: { moments: pool, admit: null, meeting: true, at: "Na plovárně", from: "z plovárny" }
  };

  function kindOf(person) {
    return person?.date ? kinds[person.date] : cafe;
  }

  function secondOf(person) {
    return seconds.find(item => item.id === person.id) || null;
  }

  // The first date in the café with someone met in the city.
  function firstOf(person) {
    return newcomers.find(item => item.id === person.id) || null;
  }

  // The scene a yes at the end of this one opens: the walk after the café, the café after the city.
  function nextOf(person) {
    if (!person.date) return secondOf(person);
    return isMeeting(person) ? firstOf(person) : null;
  }

  function isSecond(person) {
    return person?.date === "druhe";
  }

  function isMeeting(person) {
    return Boolean(kindOf(person)?.meeting);
  }

  function momentsOf(person) {
    return kindOf(person).moments;
  }

  function admitOf(person) {
    return kindOf(person).admit;
  }

  // Only the dates the week leads to can start tired: the café and the walk with someone from the week.
  // A call without a person means the café, as everywhere else.
  function fromWeek(person) {
    return !person || (!isMeeting(person) && people.some(item => item.id === person.id));
  }

  // The key a scene is kept under: the person, and after a dot the walk or the meeting.
  function dateKey(person) {
    return person?.date ? `${person.id}.${person.date}` : person.id;
  }

  // The intentions open in a moment. Admitting tiredness is open only in the first one, and only when tired.
  function intentsAt(index, arrival, person) {
    const intents = { ...momentsOf(person)[index].intents };
    if (index === 0 && fromWeek(person) && tiredness(arrival)) intents.admit = admitOf(person);
    return intents;
  }

  // What the player can choose in a moment: every open intention except those kept only for older games.
  function offeredAt(index, arrival, person) {
    return Object.fromEntries(Object.entries(intentsAt(index, arrival, person)).filter(([, intent]) => !intent.retired));
  }

  function validMove(index, move, arrival, person) {
    return !!move && typeof move.intent === "string" && typeof move.tone === "string" &&
      Object.hasOwn(intentsAt(index, arrival, person), move.intent) && Object.hasOwn(tones, move.tone);
  }

  function validGuess(value) {
    return Number.isInteger(value) && value >= 1 && value <= 10;
  }

  // A saved date, checked against the moments of the date it belongs to: the café, or the walk.
  function restoreRun(raw, person) {
    const steps = momentsOf(person);
    // The battery the player came with from the week, if the date started there.
    const arrival = fromWeek(person) && raw && Number.isInteger(raw.arrival) && raw.arrival >= 0 && raw.arrival <= 100
      ? raw.arrival : undefined;
    if (raw && Array.isArray(raw.moves) && raw.moves.length <= steps.length &&
        typeof raw.showReply === "boolean" && (!raw.showReply || raw.moves.length > 0) &&
        Array.from(raw.moves).every((move, index) => validMove(index, move, arrival, person))) {
      const run = { moves: raw.moves.map(({ intent, tone }) => ({ intent, tone })), showReply: raw.showReply };
      if (arrival !== undefined) {
        run.arrival = arrival;
        // The week the date belongs to. A date started before weeks had numbers belongs to the first.
        const week = raw.week;
        const count = value => Number.isSafeInteger(value) && value >= 1;
        run.week = week && count(week.id) && count(week.round) ? { id: week.id, round: week.round } : { id: 1, round: 1 };
      }
      // A finished date either waits for the guess or keeps it: a whole number from 1 to 10, or null when
      // skipped. A date finished before there were guesses opens in the Other Side as if it was skipped.
      if (run.moves.length === steps.length && !run.showReply) {
        if (raw.guess === null || validGuess(raw.guess)) run.guess = raw.guess;
        else if (raw.guessing === true) run.guessing = true;
        else run.guess = null;
      }
      // A yes at the door that the journal has already counted.
      if (raw.counted === true && run.moves.length === steps.length) run.counted = true;
      return run;
    }
    return { moves: [], showReply: false };
  }

  // One line and its answer. With a tired arrival, a first move that leaves the tiredness unsaid also
  // carries its cost, kept apart from what the line itself did.
  function exchange(person, index, move, arrival) {
    const admitted = index === 0 && move.intent === "admit";
    const intent = admitted ? admitOf(person) : momentsOf(person)[index].intents[move.intent];
    const answer = admitted ? person.scenes[0].admit : person.scenes[index].answers[move.intent];
    const level = index === 0 && !admitted && fromWeek(person) ? tiredness(arrival) : null;
    return { line: intent[move.tone], note: answer.note, saw: answer.saw, insight: answer.insight, ...answer[move.tone],
      fatigue: level ? fatigue[level] : null };
  }

  function opening(person, index, moves) {
    const scene = person.scenes[index];
    return scene.partings ? scene.partings[moves[index - 1].intent] : scene.opening;
  }

  // Where the five meters end after a list of effects, each kept on the 0 to 100 scale.
  function tally(effectsList) {
    const totals = Object.fromEntries(meters.map(meter => [meter.id, baseline]));
    for (const effects of effectsList) {
      for (const [id, delta] of Object.entries(effects)) totals[id] += delta;
    }
    for (const id of Object.keys(totals)) totals[id] = Math.max(0, Math.min(100, totals[id]));
    return totals;
  }

  // Where the five meters ended after the moves that were actually played.
  function standing(person, moves, arrival) {
    return tally(moves.flatMap((move, index) => {
      const result = exchange(person, index, move, arrival);
      return result.fatigue ? [result.effects, result.fatigue] : [result.effects];
    }));
  }

  // A rating out of 10. The meters count by what matters to the person.
  function rate(weights, values) {
    let sum = 0;
    let weight = 0;
    for (const meter of meters) {
      sum += values[meter.id] * weights[meter.id];
      weight += weights[meter.id];
    }
    return Math.max(1, Math.min(10, Math.round(5 + (sum / weight - baseline) / 3)));
  }

  // How the person would rate the evening out of 10.
  function rating(person, moves, arrival) {
    return rate(person.weights, standing(person, moves, arrival));
  }

  // The guess next to the person's own rating, and the insight the comparison leads to. Only a guess
  // that was actually made can show the liking gap, and after a spoken no the no is what counts.
  function verdict(person, run) {
    const actual = rating(person, run.moves, run.arrival);
    const guess = validGuess(run.guess) ? run.guess : null;
    const difference = guess === null ? null : actual - guess;
    const declined = run.moves.some((move, index) => exchange(person, index, move, run.arrival).insight === "ne");
    let insight = null;
    if (difference !== null && difference >= 2) insight = declined ? "ne" : "liking-gap";
    return { actual, guess, difference, declined, insight };
  }

  // The intention at the end that opens the next scene: the café's invitation, the coffee at the gym.
  function openerOf(person) {
    const [id] = Object.entries(momentsOf(person).at(-1).intents).find(([, intent]) => intent.opens) || [];
    return id || null;
  }

  // Whether an invitation at the end opens another scene, and the person says yes to it. Jana says no.
  function acceptsInvite(person) {
    const opener = openerOf(person);
    return Boolean(nextOf(person) && opener) && person.scenes.at(-1).answers[opener].insight !== "ne";
  }

  // A scene that ended with that invitation, and a yes to it, opens the next one: the walk after a first
  // date, the café after a meeting in the city. The yes counts from the moment the player hears it.
  function agreed(person, run) {
    if (!acceptsInvite(person) || run.moves.length !== momentsOf(person).length) return false;
    return run.moves.at(-1).intent === openerOf(person) && !verdict(person, run).declined;
  }

  return {
    tones, meters, baseline, insights, moments, walk, wall, dance, game, shelter, pool, people, newcomers, seconds, meetings, city,
    kinds, arrivals, admit, walkAdmit, fatigue, tiredness, kindOf, secondOf, firstOf, nextOf, isSecond, isMeeting, momentsOf,
    admitOf, fromWeek, dateKey, intentsAt, offeredAt, restoreRun, validGuess, exchange, opening, tally, standing, rate, rating,
    verdict, openerOf, acceptsInvite, agreed
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = cafeStory;
