// Classic scripts also run when index.html is opened directly from disk.
const cafeStory = (() => {
  const tones = { warm: "Vřele", playful: "S nadsázkou" };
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

  function reaction(reply, thought) {
    return { reply, thought };
  }

  const people = [
    {
      id: "klara", name: "Klára", age: 31, job: "učitelka",
      message: "Já budu ta s kruhy pod očima. A s opravdovou radostí, že tě vidím.",
      scenes: [
        {
          opening: "Promiň, třídní schůzky. Jeden tatínek mi vysvětloval, že jeho syn není líný, jen energeticky úsporný.",
          signal: "Směje se vlastnímu vtipu. Telefon pořád drží v ruce.",
          answers: {
            ask: {
              note: "Klára po schůzkách ocenila otázku, na kterou si mohla odpověď vymyslet sama.",
              warm: reaction("Jedna žákyně mi nechala na stole mandarinku. Na tu jsem skoro zapomněla.", "Celé odpoledne se mě někdo ptá na známky. Tohle byla první otázka na mě."),
              playful: reaction("Učitelka přežila třídní schůzky. Mandarinka sehrála zásadní roli.", "Konečně někdo přistoupil na můj vtip. Ten telefon už můžu schovat.")
            },
            share: {
              note: "Historka z cesty dala Kláře možnost nechat práci chvíli v práci.",
              warm: reaction("Antikvariát? Tak už vím, kde vystoupím v sobotu.", "Bylo fajn nemuset hned podávat hlášení ze školy. A na knížky já slyším."),
              playful: reaction("Uděluju jedničku za účast. A tramvaji důtku.", "Na tenhle nesmysl mám přesně dost energie. Konečně mi naskočil vlastní vtip.")
            }
          }
        },
        {
          opening: "Ten mlýnek právě přehlušil celou moji větu. Asi pedagogický zásah.",
          signal: "Mlýnek utichne. Klára promne oči a zvedne šálek oběma rukama.",
          answers: {
            pause: {
              note: "Po dni plném mluvení bylo pro Kláru příjemné dopít kávu v tichu.",
              warm: reaction("Díky. To je dneska moje první opravdová přestávka.", "Nemusím ani na rande vyplňovat každou vteřinu. To se mi ulevilo."),
              playful: reaction("Minutu schvaluju. Výjimečně ani nezazvoním.", "Vtip mi dovolil zmlknout, aniž bych musela vysvětlovat únavu.")
            },
            change: {
              note: "Změna tématu Kláru potěšila, i když musela chvíli hledat slova.",
              warm: reaction("Pěstuju na balkoně rajčata. Mám letos celé dvě. Rajčata, ne rostliny.", "Rajčata mi udělala radost. Jen mi po tom dni trvá najít začátek věty."),
              playful: reaction("Kabinet bez porad. Na dveřích by byl zákaz prezenčních listin.", "Vymýšlet bláznivé názvy je přesně ten druh domácího úkolu, který dnes ještě zvládnu.")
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
              note: "Klára měla chuť na další setkání a sama navrhla, kdy by jí vyšlo.",
              warm: reaction("Jo. V neděli po obědě? To i moje třída obvykle spí.", "Je hezké vědět, že je zájem i z druhé strany. Neděle mě napadla hned."),
              playful: reaction("Beru. V neděli má mlýnek volno, můžeme se projít.", "Druhý díl zní jako pozvání přesně v duchu dneška. Dokonce už vím kam.")
            },
            goodbye: {
              note: "Klára si z krátkého rozloučení odnesla hlavně to, že mohla v klidu domů.",
              warm: reaction("Díky. Právě mi jede přímá, aspoň v ní neusnu ve stoje.", "Na další domlouvání mi dnes docházejí slova. Tohle byl hezký konec."),
              playful: reaction("Běž. Já ti napíšu omluvenku, kdyby ujela.", "Takhle nějak jsem se chtěla cestou domů smát.")
            }
          }
        }
      ]
    },
    {
      id: "marek", name: "Marek", age: 34, job: "knihař",
      message: "Zabral jsem stůl u okna. Tam je slyšet i člověka naproti.",
      scenes: [
        {
          opening: "Ahoj. Snad nevadí ten stůl u okna. U baru bychom na sebe museli mluvit přes mlýnek.",
          signal: "Posune vedlejší židli od topení. Jídelní lístek už má zavřený.",
          answers: {
            ask: {
              note: "Markovi vyhovovala otázka na jeden konkrétní moment.",
              warm: reaction("V jedné staré vazbě jsem našel jízdenku do Brna. Čtyřicet let tam držela místo.", "O práci se mi povídá dobře, když můžu začít jedním skutečným detailem."),
              playful: reaction("Místní muž konečně našel konec lepicí pásky. Víc po mně dnes redakce nedostane.", "Na povel vtipkuju nerad. Snad ta jedna věta na rozehřátí stačí.")
            },
            share: {
              note: "V příběhu o cestě si Marek našel detail, na který se mohl sám doptat.",
              warm: reaction("Počkej, ten antikvariát se zelenými dveřmi? Tam nosím knížky na výměnu.", "Zelené dveře znám. Najednou vím, čím se do hovoru zapojit."),
              playful: reaction("Jestli to byla dvaadvacítka, s tou mám taky záporné skóre.", "Společného soupeře už máme. To je jednodušší začátek než mluvit o sobě.")
            }
          }
        },
        {
          opening: "Teď je tu najednou slyšet i déšť na parapetu.",
          signal: "Mlýnek utichne. Marek sleduje kapky a zůstává otočený k tobě.",
          answers: {
            pause: {
              note: "Marek se v krátké pauze cítil dobře a potom sám navázal.",
              warm: reaction("Jo. Mimochodem, tuhle vůni kávy miluju. Připomíná mi dědovu kuchyň.", "Ticho nebylo moje selhání. Za tu chvíli mě samotného něco napadlo."),
              playful: reaction("Souhlas. Třeba se pak ozve i ten déšť.", "Pobavilo mě, že jsme tu pauzu pojmenovali. Už nemusím vymýšlet, jak ji zachránit.")
            },
            change: {
              note: "Marek potřeboval na novou otázku pár vteřin, i když chtěl odpovědět.",
              warm: reaction("Chodím nahrávat ptáky k řece. Promiň, chvíli mi trvá přepnout z práce.", "Chtěl jsem něco říct už předtím. Teď si to musím celé přeskládat."),
              playful: reaction("U Tichého mlýnku. Počkat, to je vlastně docela dobré jméno.", "Další rychlá otázka mě trochu zaskočila. Ale to jméno si zapamatuju.")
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
              warm: reaction("Můžu ti napsat zítra? Dnes už mám plnou hlavu.", "Pozvání mě potěšilo. Datum si ale potřebuju promyslet v klidu."),
              playful: reaction("Necháš mi do zítřka čas na scénář? Pak se ozvu.", "Druhý díl zní lákavě. Vtipem se mi líp říká, že potřebuju čas.")
            },
            goodbye: {
              note: "Klidné rozloučení dalo Markovi prostor udělat poslední krok po svém.",
              warm: reaction("Taky díky. Pošlu ti fotku, až budu mít tu novou vazbu hotovou.", "Ještě se mi nechce úplně zmizet. S fotkou budu mít záminku napsat."),
              playful: reaction("Držím palce. Já půjdu pěšky, mám v plánu remízu.", "Cestou se můžu zase v klidu nadechnout. Hezká poslední věta se hodí do zásoby.")
            }
          }
        }
      ]
    },
    {
      id: "jana", name: "Jana", age: 52, job: "vedoucí dílny",
      message: "Mám novinu. Snažím se ji nenapsat předem, ale jde to těžko.",
      scenes: [
        {
          opening: "Dneska mi nabídli vedení dílny! Už jsem to řekla i paní, co mi cvakala lístek.",
          signal: "Sotva dosedne, nakloní se přes stůl. Kabát si ještě nesundala.",
          answers: {
            ask: {
              note: "Jana se těšila, až si bude moct svůj velký okamžik s někým znovu prožít.",
              warm: reaction("Jak zatleskal i kolega, který obvykle jenom kývne. To mě dostalo.", "Povýšení zní jako položka ze životopisu. Ten potlesk byl na celém dni to krásné."),
              playful: reaction("Místní žena dostala klíče od dílny. Zatím se neztratily!", "Takhle si tu radost můžu užít nahlas. Mám dokonce podtitulek.")
            },
            share: {
              note: "Jana zaznamenala odbočku k tramvaji ve chvíli, kdy chtěla ještě chvíli slavit.",
              warm: reaction("Tak to měla každá cesta dneska nějaké překvapení. Já ti o těch klíčích ještě povím.", "Antikvariát zní hezky. Já jsem ale zrovna doufala v jednu otázku k dílně."),
              playful: reaction("U nás dneska vede dílna jedna nula! Počkej, to nejlepší teprve přijde.", "Směju se, ale zároveň si beru zpátky slovo. Tohle chci dopovědět.")
            }
          }
        },
        {
          opening: "Slyšíš? Když ten mlýnek přestane, mám najednou pocit, že mě poslouchá celá kavárna.",
          signal: "Směje se a pootočí si židli blíž ke stolu.",
          answers: {
            pause: {
              note: "Pro Janu přišla pauza uprostřed příběhu, který ještě chtěla dokončit.",
              warm: reaction("Jo, lok si dám. Ale pak ti musím říct, jak se tvářil náš mistr.", "Kafe bodlo. Ten příběh ve mně ale pořád poskakuje."),
              playful: reaction("Minutu? Dám mu tak pět vteřin. Pak mám pokračování.", "Baví mě ta hra, jen mi zrovna přetékají slova.")
            },
            change: {
              note: "Nové téma dalo Janě příležitost ukázat i kus života mimo dílnu.",
              warm: reaction("Tancuju swing. A po dnešku asi protancuju i cestu domů.", "O tom se mě v práci nikdo neptá. S chutí vytáhnu i své druhé já."),
              playful: reaction("U Rezavého valčíku. Večer tančírna, přes den naolejujeme židle.", "Takhle se moje dílna a tanec ještě nikdy nepotkaly. To jméno fakt někam napíšu.")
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
              warm: reaction("Díky za pozvání. Další rande už nechci, ale jsem ráda, že jsme spolu dnešek oslavili.", "Měla jsem z toho večera radost. A jsem ráda, že jsem mohla rovnou říct, jak to mám."),
              playful: reaction("Víš, další rande už si nepřeju. Za to dnešní kafe ti ale děkuju.", "Zasmáli jsme se spolu. Nechtěla jsem ale slíbit pokračování, o které nestojím.")
            },
            goodbye: {
              note: "Jana vzala rozloučení jako příjemný konec svého slavnostního dne.",
              warm: reaction("Díky, tobě taky. Doma si ty klíče snad pověsím nad postel.", "O tenhle den jsem se chtěla s někým podělit. To mám splněno."),
              playful: reaction("Běž, budu ti fandit! Já dneska protančím i přestup.", "Právě jsme vyrobili malý vítězný pochod. Takový konec se k dnešku hodí.")
            }
          }
        }
      ]
    }
  ];

  function validMove(index, move) {
    return !!move && typeof move.intent === "string" && typeof move.tone === "string" &&
      Object.hasOwn(moments[index].intents, move.intent) && Object.hasOwn(tones, move.tone);
  }

  function restoreRun(raw) {
    if (raw && Array.isArray(raw.moves) && raw.moves.length <= moments.length &&
        typeof raw.showReply === "boolean" && (!raw.showReply || raw.moves.length > 0) &&
        Array.from(raw.moves).every((move, index) => validMove(index, move))) {
      return { moves: raw.moves.map(({ intent, tone }) => ({ intent, tone })), showReply: raw.showReply };
    }
    return { moves: [], showReply: false };
  }

  function exchange(person, index, move) {
    const intent = moments[index].intents[move.intent];
    const answer = person.scenes[index].answers[move.intent];
    return { line: intent[move.tone], note: answer.note, ...answer[move.tone] };
  }

  function opening(person, index, moves) {
    const scene = person.scenes[index];
    return scene.partings ? scene.partings[moves[index - 1].intent] : scene.opening;
  }

  return { tones, moments, people, restoreRun, exchange, opening };
})();

if (typeof module !== "undefined" && module.exports) module.exports = cafeStory;
