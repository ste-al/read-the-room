// Týden: the player plans seven evenings around a date on Thursday and one more agreed evening,
// then lives the week. Social battery, money and wellbeing follow each evening, and how fast
// company drains the battery depends on how the player recharges. The next week starts where the
// last one ended.
const weekStory = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const { people } = story;
  // Each answer, each evening and the week itself have their own key, so two tabs that plan different
  // evenings at the same moment never overwrite each other. The week key holds the week's number and
  // what it carried over, so moving to another week is one write: if it fails, the last saved week
  // stays whole. Evenings and the lived mark name the week they belong to; a value left from another
  // week reads as empty.
  const savePrefix = "klapne-to.week.v2.";
  // The previous version kept a single week under these keys and may still be open in another tab.
  // Its keys are read once, to move that week over, and never written.
  const legacyPrefix = "klapne-to.week.v1.";
  const site = "https://ste-al.github.io/read-the-room/";
  const cap = text => text[0].toUpperCase() + text.slice(1);

  const days = [
    { short: "Po", name: "pondělí", at: "v pondělí", work: true },
    { short: "Út", name: "úterý", at: "v úterý", work: true },
    { short: "St", name: "středa", at: "ve středu", work: true },
    { short: "Čt", name: "čtvrtek", at: "ve čtvrtek", work: true },
    { short: "Pá", name: "pátek", at: "v pátek", work: true },
    { short: "So", name: "sobota", at: "v sobotu", work: false },
    { short: "Ne", name: "neděle", at: "v neděli", work: false }
  ];

  // Where the first week starts, what a working day and a night do, and where the reserve begins.
  // Every week brings the same budget until payday; what was left or overspent carries over.
  const start = { battery: 62, money: 3200, mood: 62 };
  const budget = 3200;
  const workday = { battery: -10, mood: -2 };
  const night = 10;
  const reserve = 25;

  // Company costs more and quiet gives more to someone who recharges alone, and the other way round.
  // Everyone tires after company, only the amount differs.
  const styles = {
    samota: {
      label: "Dobíjím se o samotě", short: "klid", result: "Dobíjíš se o samotě",
      about: "Ve společnosti se ve hře unavíš rychleji, zato klid tě nabije víc.", share: "Dobíjím se o samotě.", social: 1.3, alone: 1.3
    },
    lide: {
      label: "Dobíjím se mezi lidmi", short: "lidi", result: "Dobíjíš se mezi lidmi",
      about: "Ve společnosti se ve hře unavíš pomaleji, zato klid tě nabije méně.", share: "Dobíjím se mezi lidmi.", social: 0.7, alone: 0.7
    },
    jakkdy: {
      label: "Jak kdy", short: "jak kdy", result: "Někdy klid, jindy lidi",
      about: "Ve hře tě společnost neunaví rychleji ani pomaleji a klid tě nenabije víc ani méně.",
      share: "Dobíjím se jak kdy: někdy klidem, jindy mezi lidmi.", social: 1, alone: 1
    }
  };

  // Kinds of evening, in the order the choice lists them.
  const tags = {
    odpocinek: "odpočinek",
    konicek: "koníček",
    kamaradi: "kamarádi",
    rodina: "rodina",
    pomoc: "pomoc",
    udalost: "událost",
    prace: "práce",
    rande: "rande"
  };

  // Evenings the player can plan. Battery, money and mood are what one evening changes.
  const activities = {
    sam: { title: "Večer jen pro sebe", detail: "seriál a čaj", tag: "odpocinek", kind: "alone", battery: 25, money: 0, mood: 2 },
    spanek: { title: "Brzy do postele", detail: "telefon zůstane v kuchyni", tag: "odpocinek", kind: "sleep", battery: 15, money: 0, mood: 2 },
    beh: { title: "Běh podél Vltavy", detail: "jen ty a sluchátka", tag: "konicek", kind: "alone", battery: 10, money: 0, mood: 4 },
    lezeni: { title: "Lezení s Ondrou", detail: "Bouldr Smíchov · 19:00", tag: "kamaradi", kind: "social", battery: -15, money: -290, mood: 5 },
    deskovky: { title: "Deskovky u Petry", detail: "přijde i někdo nový", tag: "kamaradi", kind: "social", battery: -20, money: -150, mood: 5 },
    keramika: { title: "Kurz keramiky", detail: "první vlastní hrnek", tag: "konicek", kind: "social", battery: -10, money: -650, mood: 6 },
    prescas: { title: "Přesčas v práci", detail: "prezentace na pondělí", tag: "prace", kind: "work", battery: -15, money: 900, mood: -6 },
    joga: { title: "Lekce jógy", detail: "hodina dechu a protažení", tag: "konicek", kind: "alone", battery: 10, money: -250, mood: 4 },
    kino: { title: "Kino s Petrou", detail: "film, u kterého se nemusí mluvit", tag: "kamaradi", kind: "social", battery: -10, money: -250, mood: 4 },
    online: { title: "Hry online s partou", detail: "sluchátka, pizza a pokec", tag: "kamaradi", kind: "social", battery: -5, money: -200, mood: 3 },
    rodice: { title: "Večeře u rodičů", detail: "máma uvaří svíčkovou", tag: "rodina", kind: "social", battery: -10, money: 0, mood: 4 },
    utulek: { title: "Venčení psů z útulku", detail: "dobrovolnická směna", tag: "pomoc", kind: "social", battery: -5, money: 0, mood: 6 },
    koncert: { title: "Koncert v Lucerně", detail: "kapela, na kterou se těšíš půl roku", tag: "udalost", kind: "social", battery: -25, money: -750, mood: 8 }
  };

  // Every week has a date in Lahůdka on Thursday and one more agreed evening, which changes from week
  // to week. Once the person said yes to a second date, the page shows that Thursday as a walk; the week
  // counts it the same. Each agreed evening has a host who says how the player looked. An evening with friends
  // counts as seeing them; the two weeks without one come first, so a second week without friends
  // can follow soon.
  const date = { id: "rande", detail: "Lahůdka · 18:00", tag: "rande", kind: "social", battery: -25, money: -380, mood: 6 };
  const dateDay = 3;
  const events = [
    {
      id: "svatba", day: 5, title: "Svatba Lucie", detail: "obřad ve dvě, pak tanec do rána", tag: "udalost", kind: "social",
      battery: -35, money: -1500, mood: 6, host: "Lucie",
      phrase: "v sobotu tě čeká svatba kamarádky Lucie", brief: "v sobotu svatba", to: "na svatbu",
      lines: {
        good: "Díky za tanec s babičkou. Ještě teď o něm mluví.",
        mid: "Jsem ráda, že jsi tu. Na parket ale musíš aspoň jednou!",
        low: "Jsem ráda, že jsi tu. Ale vypadáš na pokraji sil, klidně si běž dřív lehnout."
      }
    },
    {
      id: "oslava", day: 6, title: "Babiččiny osmdesátiny", detail: "celá rodina u jednoho stolu", tag: "rodina", kind: "social",
      battery: -25, money: -400, mood: 6, host: "Babička",
      phrase: "v neděli tě čekají babiččiny osmdesátiny", brief: "v neděli oslava", to: "na oslavu",
      lines: {
        good: "To je radost tě vidět! Ještě si přidej svíčkovou.",
        mid: "Vypadáš pobledle, dítě. Najez se pořádně.",
        low: "Vypadáš úplně vyčerpaně, dítě. Lehni si na gauč, my to tu zvládneme."
      }
    },
    {
      id: "narozeniny", day: 4, title: "Ondrovy narozeniny", detail: "bar U Vystřelenýho oka, od osmi", tag: "kamaradi", kind: "social",
      battery: -30, money: -500, mood: 6, host: "Ondra",
      phrase: "v pátek tě čekají Ondrovy narozeniny", brief: "v pátek narozeniny", to: "na narozeniny",
      lines: {
        good: "Bez tebe by to nebylo ono. Díky za ten přípitek!",
        mid: "Jsem rád, že jsi tu. Klidně si sedni, tancovat nemusíš.",
        low: "Jsem rád, že jsi tu, ale vypadáš na pokraji sil. Běž domů, dort ti schovám."
      }
    },
    {
      id: "stehovani", day: 5, title: "Petra se stěhuje", detail: "krabice, schody a na konec pizza", tag: "kamaradi", kind: "social",
      battery: -20, money: -150, mood: 5, host: "Petra",
      phrase: "v sobotu pomáháš Petře se stěhováním", brief: "v sobotu stěhování", to: "ke stěhování",
      lines: {
        good: "Bez tebe bych ty schody nedala. Pizza je na mě!",
        mid: "Díky za pomoc. Na těžké krabice máme stěhováky, tobě patří ty lehké.",
        low: "Vypadáš na pokraji sil. Dones ještě tuhle lampu a běž si lehnout."
      }
    }
  ];

  function eventOf(round) {
    return events[(round - 1) % events.length];
  }

  // The agreed evenings of a week, by day.
  function fixedFor(round) {
    const event = eventOf(round);
    return { [dateDay]: date, [event.day]: event };
  }

  function freeDays(round) {
    const fixed = fixedFor(round);
    return days.map((_, index) => index).filter(index => !fixed[index]);
  }

  const counter = value => Number.isSafeInteger(value) && value >= 1;

  // A state without a week number is the first week.
  function roundOf(state) {
    return counter(state.round) ? state.round : 1;
  }

  // Which stored week this is. Unlike the round it never repeats, even after starting again.
  function idOf(state) {
    return counter(state.id) ? state.id : 1;
  }

  // The first week, as the tests and older code know it.
  const fixed = fixedFor(1);
  const weddingDay = events[0].day;
  const free = freeDays(1);

  function empty() {
    return { id: 1, round: 1, carry: null, style: null, person: null, plan: days.map(() => null), lived: false, thursday: null };
  }

  function partner(state) {
    return people.find(person => person.id === state.person) || null;
  }

  // What happens on an evening: the agreed date or event, a planned activity, or nothing yet.
  function evening(state, index) {
    if (index === dateDay) {
      const person = partner(state);
      return { ...date, title: person ? `Rande s ${person.withName}` : "Rande v Lahůdce" };
    }
    const agreed = fixedFor(roundOf(state))[index];
    if (agreed) return agreed;
    const id = state.plan[index];
    return id ? { id, ...activities[id] } : null;
  }

  // Where this week starts: the first one fresh, every next one from the end of the last.
  function startOf(state) {
    if (roundOf(state) === 1 || !state.carry) return { ...start };
    return { battery: state.carry.battery, money: state.carry.money + budget, mood: state.carry.mood };
  }

  function round(value) {
    return Math.sign(value) * Math.round(Math.abs(value));
  }

  // How much an evening moves the battery for this player.
  function charge(activity, style) {
    const factor = styles[style] || styles.jakkdy;
    if (activity.kind === "social") return round(activity.battery * factor.social);
    if (activity.kind === "alone") return round(activity.battery * factor.alone);
    return activity.battery;
  }

  const clamp = value => Math.min(100, Math.max(0, value));

  // What carries over from one week to the next: where the battery, the money and the mood ended,
  // and whether the player saw no friends that week.
  function validCarry(carry) {
    return !!carry && typeof carry === "object" &&
      Number.isInteger(carry.battery) && carry.battery >= 0 && carry.battery <= 100 &&
      Number.isInteger(carry.mood) && carry.mood >= 0 && carry.mood <= 100 &&
      Number.isSafeInteger(carry.money) && typeof carry.lonely === "boolean";
  }

  // Saves are checked one field at a time; anything unknown starts that part again.
  function restore(raw) {
    const state = empty();
    if (!raw || typeof raw !== "object") return state;
    if (counter(raw.id)) state.id = raw.id;
    if (counter(raw.round)) state.round = raw.round;
    if (state.round > 1 && validCarry(raw.carry)) {
      const { battery, money, mood, lonely } = raw.carry;
      state.carry = { battery, money, mood, lonely };
    }
    if (typeof raw.style === "string" && Object.hasOwn(styles, raw.style)) state.style = raw.style;
    if (people.some(person => person.id === raw.person)) state.person = raw.person;
    if (Array.isArray(raw.plan) && raw.plan.length === days.length) {
      const fixed = fixedFor(state.round);
      state.plan = Array.from(raw.plan, (id, index) =>
        !fixed[index] && typeof id === "string" && Object.hasOwn(activities, id) ? id : null);
    }
    state.lived = raw.lived === true && complete(state);
    if (state.person && thursdays.includes(raw.thursday)) state.thursday = raw.thursday;
    return state;
  }

  function ready(state) {
    return Boolean(state.style && state.person);
  }

  function missing(state) {
    return freeDays(roundOf(state)).filter(index => !state.plan[index]);
  }

  function complete(state) {
    return ready(state) && missing(state).length === 0;
  }

  // Answering the same again changes nothing, so a lived week stays lived. Another person's Thursday
  // is not the date started with the last one.
  function choose(state, style, person) {
    if (!Object.hasOwn(styles, style) || !people.some(item => item.id === person)) return state;
    if (state.style === style && state.person === person) return state;
    return { ...state, style, person, lived: false, thursday: state.person === person ? state.thursday : null };
  }

  function setStyle(state, style) {
    if (!Object.hasOwn(styles, style) || state.style === style) return state;
    return { ...state, style, lived: false };
  }

  function setPerson(state, person) {
    if (!people.some(item => item.id === person) || state.person === person) return state;
    return { ...state, person, lived: false, thursday: null };
  }

  // Which date this week's Thursday became once it was started: the first one in the café, or the walk.
  // It stays with the week and the person in every tab, whatever each tab has played since.
  const thursdays = ["prvni", "druhe"];

  function setThursday(state, kind) {
    if (!state.person || !thursdays.includes(kind) || state.thursday === kind) return state;
    return { ...state, thursday: kind };
  }

  // Planning or clearing one free evening. The agreed evenings stay as they are.
  function assign(state, index, id) {
    if (!freeDays(roundOf(state)).includes(index) || (id !== null && !Object.hasOwn(activities, id))) return state;
    if (state.plan[index] === id) return state;
    const plan = [...state.plan];
    plan[index] = id;
    return { ...state, plan, lived: false };
  }

  function live(state) {
    return complete(state) ? { ...state, lived: true } : state;
  }

  function clear(state) {
    return { ...state, plan: days.map(() => null), lived: false };
  }

  // The week day by day. Unplanned evenings change nothing, so the plan can be previewed as it grows.
  function simulate(state) {
    let { battery, money, mood } = startOf(state);
    const evenings = days.map((day, index) => {
      if (day.work) {
        battery = clamp(battery + workday.battery);
        mood = clamp(mood + workday.mood);
      }
      const before = battery;
      const activity = evening(state, index);
      let delta = 0;
      let low = false;
      let drained = false;
      let shift = 0;
      if (activity) {
        delta = charge(activity, state.style);
        low = activity.kind === "social" && before < reserve;
        drained = delta < 0 && before + delta <= 0;
        shift = (low ? -4 : activity.mood) + (drained ? -10 : 0);
        money += activity.money;
      }
      const after = clamp(before + delta);
      mood = clamp(mood + shift);
      battery = clamp(after + night);
      return { index, day, activity, before, after, delta, low, drained, money, mood };
    });
    const planned = state.plan.filter(Boolean);
    const evenWithFriends = planned.some(id => activities[id].tag === "kamaradi");
    const friends = evenWithFriends || eventOf(roundOf(state)).tag === "kamaradi";
    const broke = evenings.some(item => item.money < 0);
    // A second week without friends weighs more than the first.
    const lonely = !friends && roundOf(state) > 1 && Boolean(state.carry?.lonely);
    if (!friends) mood = clamp(mood - (lonely ? 12 : 8));
    if (broke) mood = clamp(mood - 8);
    return { evenings, start: startOf(state), end: { battery, money, mood }, friends, evenWithFriends, lonely, broke };
  }

  function moodWord(value) {
    if (value >= 80) return "výborná";
    if (value >= 60) return "dobrá";
    if (value >= 40) return "ujde";
    if (value >= 20) return "nic moc";
    return "na dně";
  }

  // How the person from the café sees the player arrive, by how much battery was left for the date.
  // Whether they meet again is decided by the date itself in the café.
  const dateLines = {
    klara: {
      good: "Vypadáš odpočatě. Po schůzkách ti tu energii trochu závidím.",
      mid: "Vypadáš trochu duchem jinde. Těžký týden?",
      low: "Klíží se ti oči. Dlouhý týden, viď?"
    },
    marek: {
      good: "Vypadáš odpočatě. Těšil jsem se, že si v klidu popovídáme.",
      mid: "Vypadáš, že tě něco tíží. Nemusíš hned mluvit.",
      low: "Vypadáš unaveně. Klidně si chvíli jen sedni."
    },
    jana: {
      good: "Ty záříš! A to ještě nevíš, co ti povím.",
      mid: "Vypadáš dneska tišeji. Nevadí, já mám novinek dost.",
      low: "Dneska jsi nějak bez energie. Nevadí, mluvit můžu já."
    }
  };

  function level(value) {
    if (value >= 40) return "good";
    if (value >= reserve) return "mid";
    return "low";
  }

  // Why the mood ended low, from what really happened that week.
  function moodReason(state, week, threshold) {
    if (week.start.mood < threshold) return "Pohoda byla nízko už od pondělí a týden ji dost nezvedl.";
    if (week.broke) return "Pohodu ubral účet v mínusu.";
    if (state.plan.filter(id => id === "prescas").length >= 2) return "Pohodu ubraly přesčasy.";
    if (week.lonely) return "Pohodu ubraly dva týdny bez kamarádů.";
    if (!week.friends) return "Pohodu ubral týden bez kamarádů.";
    if (week.evenings.some(item => item.low)) return "Pohodu ubraly večery na rezervu.";
    return "Chyběly večery, které tě těší.";
  }

  // How the week went, what the others noticed, and which card it teaches.
  function outcome(state) {
    const week = simulate(state);
    const { evenings, end } = week;
    const low = evenings.filter(item => item.low).length;
    const drained = evenings.filter(item => item.drained).length;
    // A week that ends on the reserve did not suit the player, however calm its evenings were. A low
    // mood without an empty battery says what lowered it.
    let verdict = { title: "Týden ti sedl", lead: "Síly ti vystačily na všechno, na čem ti záleželo." };
    if (drained) {
      verdict = { title: "Týden tě vyždímal", lead: "Baterka došla dřív než týden. Na pohodě je to znát." };
    } else if (end.mood < 40) {
      verdict = { title: "Baterka vydržela, pohoda ne", lead: `Pohoda skončila na dně. ${moodReason(state, week, 40)}` };
    } else if (low || end.battery < reserve) {
      verdict = { title: "Týden se dal, ale na rezervu", lead: "Většinu večerů zvládneš, některé ale jdou na dluh." };
    } else if (end.mood < 60) {
      verdict = { title: "Týden se dal, pohoda jen ujde", lead: `Síly ti vystačily. ${moodReason(state, week, 60)}` };
    } else if (!week.friends) {
      verdict = { title: "Odpočinutý týden bez kamarádů", lead: "Odpočinku máš dost, jen kamarádi se ptají, kde jsi." };
    }

    const voices = [];
    const person = partner(state);
    if (person) {
      voices.push({ who: person.name, text: dateLines[person.id][level(evenings[dateDay].before)] });
    }
    const event = eventOf(roundOf(state));
    voices.push({ who: event.host, text: event.lines[level(evenings[event.day].before)] });
    let friend = null;
    if (week.lonely) friend = { who: "Petra", text: "Už dva týdny o tobě nevím. Je všechno v pohodě?" };
    else if (!week.friends) friend = { who: "Petra", text: "Deskovky bez tebe nejsou ono. Přijdeš příště?" };
    else if (state.plan.includes("deskovky")) friend = { who: "Petra", text: "Příště hrajeme Krycí jména. Počítám s tebou." };
    else if (state.plan.includes("lezeni")) friend = { who: "Ondra", text: "Ten převis příště dáme. Držím ti místo na laně." };
    else if (week.evenWithFriends) friend = { who: "Petra", text: "Díky za společnost. Bez tebe by to byl jen obyčejný večer." };
    if (friend && friend.who !== event.host) voices.push(friend);
    if (state.plan.filter(id => id === "prescas").length >= 2) {
      voices.push({ who: "Šéfová", text: "Za prezentaci díky. Ale po šesté tě tu už nechci vidět." });
    }
    if (week.broke) {
      const amount = value => `${Math.abs(value).toLocaleString("cs-CZ")} Kč`;
      const lowest = evenings.reduce((min, item) => item.money < min.money ? item : min);
      const at = lowest.day.at[0].toUpperCase() + lowest.day.at.slice(1);
      voices.push({
        who: "Banka",
        text: end.money < 0 ? `Zůstatek na účtu: −${amount(end.money)}.` : `${at} byl váš účet v mínusu ${amount(lowest.money)}.`
      });
    }

    // The card about planned rest belongs to a week that never touched the reserve. A week that starts
    // tired because of the last one teaches what a weekend carries into the next week.
    const rested = !low && !drained && end.battery >= reserve;
    let insight = rested ? "odpocinek" : "unava";
    if (roundOf(state) > 1 && week.start.battery < 40) insight = "vikend";
    return { ...week, verdict, voices, insight };
  }

  // The next week starts where this one ended. Only a lived week can go on.
  function nextWeek(state) {
    if (!state.lived) return state;
    const { end, friends } = simulate(state);
    return {
      ...state, id: idOf(state) + 1, round: roundOf(state) + 1, plan: days.map(() => null), lived: false, thursday: null,
      carry: { battery: end.battery, money: end.money, mood: end.mood, lonely: !friends }
    };
  }

  // Back to the first week, with the same answers and an empty plan.
  function restart(state) {
    if (roundOf(state) === 1 && !state.carry) return state;
    return { ...state, id: idOf(state) + 1, round: 1, carry: null, plan: days.map(() => null), lived: false, thursday: null };
  }

  const insightIds = ["unava", "odpocinek", "vikend"];

  // A few everyday choices that set how company and quiet work for the player. It is not a personality
  // test: a clear majority picks the style, anything else stays in between.
  const quiz = [
    {
      title: "Pátek večer",
      question: "Je pátek večer a máš za sebou náročný týden. Co tě nabije nejvíc?",
      answers: { samota: "Gauč, seriál a telefon na tichý režim.", lide: "Sraz s partou, klidně i s lidmi, které neznám.", jakkdy: "Záleží na tom, jak náročný týden to byl." }
    },
    {
      title: "Po večírku",
      question: "Druhý den po večírku, který se ti líbil…",
      answers: { lide: "…mám chuť to zopakovat.", jakkdy: "…je mi fajn, ale další akci si dám až za pár dní.", samota: "…potřebuju den, kdy nikoho neuvidím." }
    },
    {
      title: "Polední pauza",
      question: "V práci máš hodinu na oběd. Kam s ní?",
      answers: { jakkdy: "Jednou tak, jednou tak.", samota: "Projít se se sluchátky v uších.", lide: "Na oběd s kolegy, čím víc, tím líp." }
    },
    {
      title: "Nečekaná zpráva",
      question: "Kamarádka ti nečekaně napíše, jestli nejdeš hned teď na víno.",
      answers: { samota: "Dneska radši ne, mám v plánu klid.", jakkdy: "Podle toho, co mám za sebou.", lide: "Jasně, za deset minut jsem tam!" }
    },
    {
      title: "Po dlouhém dni",
      question: "Po dlouhém dni plném lidí…",
      answers: { lide: "…mě ještě baví zajít na skleničku.", samota: "…si nejradši dám aspoň hodinu ticha.", jakkdy: "…mi stačí krátká pauza a jsem zase v pohodě." }
    }
  ];

  function quizCounts(answers) {
    if (!Array.isArray(answers) || answers.length !== quiz.length ||
        !answers.every(answer => typeof answer === "string" && Object.hasOwn(styles, answer))) return null;
    return Object.fromEntries(Object.keys(styles).map(style => [style, answers.filter(answer => answer === style).length]));
  }

  // Whether no answer kind won outright, so the result stays in between.
  function quizTie(answers) {
    const counts = quizCounts(answers);
    if (!counts) return false;
    const top = Math.max(...Object.values(counts));
    return Object.values(counts).filter(count => count === top).length > 1;
  }

  function quizStyle(answers) {
    const counts = quizCounts(answers);
    if (!counts) return null;
    if (quizTie(answers)) return "jakkdy";
    const top = Math.max(...Object.values(counts));
    return Object.keys(counts).find(style => counts[style] === top);
  }

  // The shared result says how the player recharges and how the answers fell, never the answers.
  function quizShareText(answers) {
    const style = quizStyle(answers);
    if (!style) return null;
    const counts = quizCounts(answers);
    const tally = Object.keys(styles).map(id => `${styles[id].short} ${counts[id]}`).join(" · ");
    return `Klapne to? · Jak se dobíjím\n${styles[style].share}\n${cap(tally)}\nJak se dobíjíš ty? ${site}#tyden`;
  }

  // The week key comes last: a week that was never saved is saved only together with everything else.
  const fields = ["style", "person", ...days.map((_, index) => `day.${index}`), "lived", "thursday", "week"];

  // The week counts as lived only for the plan it was lived with. Any change to the plan ends that.
  function signature(state) {
    return [idOf(state), roundOf(state), state.style, state.person, ...state.plan.map(id => id || "-")].join("|");
  }

  // An evening is stored with the number of its week.
  function plannedIn(value, id) {
    const tag = `${id}:`;
    return typeof value === "string" && value.startsWith(tag) ? value.slice(tag.length) : null;
  }

  // The Thursday's date is stored with its week and its person.
  function thursdayIn(value, id, person) {
    const tag = `${id}:${person}:`;
    if (typeof value !== "string" || !value.startsWith(tag)) return null;
    const kind = value.slice(tag.length);
    return thursdays.includes(kind) ? kind : null;
  }

  function fromFields(values) {
    let week = null;
    try {
      week = JSON.parse(values.week);
    } catch {
      // A damaged week starts the first one again.
    }
    if (!week || typeof week !== "object") week = {};
    const id = counter(week.id) ? week.id : 1;
    const state = restore({
      id, round: week.round, carry: week.carry, style: values.style, person: values.person,
      plan: days.map((_, index) => plannedIn(values[`day.${index}`], id)), thursday: thursdayIn(values.thursday, id, values.person)
    });
    state.lived = complete(state) && values.lived === signature(state);
    return state;
  }

  // What a state looks like in storage. An evening that reads the same in the new state keeps its stored
  // value, so moving to another week changes the week key only.
  function toFields(next, current) {
    const id = idOf(next);
    const round = roundOf(next);
    const wanted = {
      week: JSON.stringify({ id, round, carry: round > 1 ? next.carry : null }),
      style: next.style, person: next.person, lived: current.values.lived
    };
    const agreed = fixedFor(round);
    next.plan.forEach((activity, index) => {
      const field = `day.${index}`;
      const value = agreed[index] ? null : activity;
      wanted[field] = value === plannedIn(current.values[field], id) ? current.values[field] : value && `${id}:${value}`;
    });
    const thursday = next.person ? next.thursday : null;
    wanted.thursday = thursday === thursdayIn(current.values.thursday, id, next.person)
      ? current.values.thursday : thursday && `${id}:${next.person}:${thursday}`;
    // The lived mark is written when the week is lived and removed when that week's plan is cleared.
    if (next.lived) wanted.lived = signature(next);
    else if (id === idOf(current.state) && next.plan.every(item => item === null)) wanted.lived = null;
    return wanted;
  }

  // The week as the previous version kept it: one plan without a number, lived when its mark matched.
  function legacy(storage) {
    try {
      const value = field => storage.getItem(legacyPrefix + field);
      const plan = days.map((_, index) => value(`day.${index}`));
      if (value("style") === null && value("person") === null && plan.every(id => id === null)) return null;
      const state = restore({ style: value("style"), person: value("person"), plan });
      const mark = [state.style, state.person, ...state.plan.map(id => id || "-")].join("|");
      return { ...state, lived: complete(state) && value("lived") === mark };
    } catch {
      return null;
    }
  }

  // Keeps the plan in storage when it can, and in this tab when it cannot. Each change writes only the
  // fields it changes. A field the browser could not store stays in this tab with the stored value it
  // replaced, and the next change writes it too. If another tab changes that field meanwhile, or clears
  // the storage, the other tab's value wins.
  function openPlan(storage) {
    const pending = new Map();
    // The values last read from storage. If reading fails for a while, the week goes on with them.
    const known = new Map();

    function stored(field) {
      try {
        const value = storage?.getItem(savePrefix + field) ?? null;
        known.set(field, value);
        return { value, known: true };
      } catch {
        return { value: known.get(field) ?? null, known: false };
      }
    }

    function read() {
      const values = {};
      for (const field of fields) {
        const disk = stored(field);
        const local = pending.get(field);
        if (local && disk.known && disk.value !== local.base) pending.delete(field);
        values[field] = pending.has(field) ? pending.get(field).value : disk.value;
      }
      return { state: fromFields(values), values, temporary: pending.size > 0 };
    }

    function write(field, value, base) {
      try {
        if (value === null) storage.removeItem(savePrefix + field);
        else storage.setItem(savePrefix + field, value);
        known.set(field, value);
        pending.delete(field);
      } catch {
        pending.set(field, { value, base });
      }
    }

    function update(change) {
      const current = read();
      const next = change(current.state);
      if (next === current.state) return current;
      const wanted = toFields(next, current);
      for (const field of fields) {
        const local = pending.get(field);
        if (wanted[field] === current.values[field] && !local) continue;
        // A week never saved before waits while any other field is unsaved, so half of a week is
        // never read back as the whole of it.
        if (field === "week" && stored("week").value === null && [...pending.keys()].some(key => key !== "week")) {
          pending.set("week", { value: wanted.week, base: null });
          continue;
        }
        write(field, wanted[field], local ? local.base : stored(field).value);
      }
      return read();
    }

    // Called when another tab removed a field or cleared the storage: the unsaved copy goes too.
    // A removal that arrives after the field was saved again is an old one and changes nothing.
    function forget(field) {
      for (const name of field === null ? [...pending.keys()] : [field]) {
        try {
          if (storage?.getItem(savePrefix + name) != null) continue;
        } catch {
          // The removal still counts when the store cannot be read right now.
        }
        pending.delete(name);
      }
    }

    // A week from the previous version moves over the first time this version finds no week of its own.
    let moved = null;
    try {
      if (storage && storage.getItem(savePrefix + "week") === null) moved = legacy(storage);
    } catch {
      // Without a readable store there is nothing to move.
    }
    if (moved) update(() => moved);

    return { read, update, forget };
  }

  return {
    savePrefix, legacyPrefix, site, days, start, budget, reserve, styles, tags, activities, events, fixed, dateDay, weddingDay, free,
    insightIds, quiz, empty, partner, eventOf, fixedFor, freeDays, evening, roundOf, idOf, startOf, charge, restore, ready, missing, complete,
    choose, setStyle, setPerson, setThursday, assign, live, clear, nextWeek, restart, simulate, moodWord, level, outcome,
    quizCounts, quizTie, quizStyle, quizShareText, openPlan
  };
})();

if (typeof module !== "undefined") module.exports = weekStory;
