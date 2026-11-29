// Týden: the player plans seven evenings around a date on Thursday and a wedding on Saturday,
// then lives the week. Social battery, money and wellbeing follow each evening, and how fast
// company drains the battery depends on how the player recharges.
const weekStory = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const { people } = story;
  const saveKey = "klapne-to.week.v1";

  const days = [
    { short: "Po", name: "pondělí", at: "v pondělí", work: true },
    { short: "Út", name: "úterý", at: "v úterý", work: true },
    { short: "St", name: "středa", at: "ve středu", work: true },
    { short: "Čt", name: "čtvrtek", at: "ve čtvrtek", work: true },
    { short: "Pá", name: "pátek", at: "v pátek", work: true },
    { short: "So", name: "sobota", at: "v sobotu", work: false },
    { short: "Ne", name: "neděle", at: "v neděli", work: false }
  ];

  // Where the week starts, what a working day and a night do, and where the reserve begins.
  const start = { battery: 62, money: 3200, mood: 62 };
  const workday = { battery: -10, mood: -2 };
  const night = 10;
  const reserve = 25;

  // Company costs more and quiet gives more to someone who recharges alone, and the other way round.
  // Everyone tires after company, only the amount differs.
  const styles = {
    samota: { label: "Dobíjím se o samotě", hint: "Lidi tě baví, ale potom potřebuješ klid.", social: 1.3, alone: 1.3 },
    lide: { label: "Dobíjím se mezi lidmi", hint: "Klidu ti stačí trochu, nabije tě společnost.", social: 0.7, alone: 0.7 },
    jakkdy: { label: "Jak kdy", hint: "Někdy klid, jindy lidi.", social: 1, alone: 1 }
  };

  const tags = {
    odpocinek: "odpočinek",
    kamaradi: "kamarádi",
    konicek: "koníček",
    prace: "práce",
    rande: "rande",
    udalost: "událost"
  };

  // Evenings the player can plan. Battery, money and mood are what one evening changes.
  const activities = {
    sam: { title: "Večer jen pro sebe", detail: "seriál a čaj", tag: "odpocinek", kind: "alone", battery: 25, money: 0, mood: 2 },
    spanek: { title: "Brzy do postele", detail: "telefon zůstane v kuchyni", tag: "odpocinek", kind: "sleep", battery: 15, money: 0, mood: 2 },
    beh: { title: "Běh podél Vltavy", detail: "jen ty a sluchátka", tag: "konicek", kind: "alone", battery: 10, money: 0, mood: 4 },
    lezeni: { title: "Lezení s Ondrou", detail: "Bouldr Smíchov · 19:00", tag: "kamaradi", kind: "social", battery: -15, money: -290, mood: 5 },
    deskovky: { title: "Deskovky u Petry", detail: "přijde i někdo nový", tag: "kamaradi", kind: "social", battery: -20, money: -150, mood: 5 },
    keramika: { title: "Kurz keramiky", detail: "první vlastní hrnek", tag: "konicek", kind: "social", battery: -10, money: -650, mood: 6 },
    prescas: { title: "Přesčas v práci", detail: "prezentace na pondělí", tag: "prace", kind: "work", battery: -15, money: 900, mood: -6 }
  };

  // Two evenings are agreed before the week starts.
  const fixed = {
    3: { id: "rande", detail: "Lahůdka · 18:00", tag: "rande", kind: "social", battery: -25, money: -380, mood: 6 },
    5: { id: "svatba", title: "Svatba Lucie", detail: "obřad ve dvě, pak tanec do rána", tag: "udalost", kind: "social", battery: -35, money: -1500, mood: 6 }
  };
  const dateDay = 3;
  const weddingDay = 5;
  const free = days.map((_, index) => index).filter(index => !fixed[index]);

  function empty() {
    return { style: null, person: null, plan: days.map(() => null), lived: false };
  }

  function partner(state) {
    return people.find(person => person.id === state.person) || null;
  }

  // What happens on an evening: the agreed date or wedding, a planned activity, or nothing yet.
  function evening(state, index) {
    if (index === dateDay) {
      const person = partner(state);
      return { ...fixed[dateDay], title: person ? `Rande s ${person.withName}` : "Rande v Lahůdce" };
    }
    if (fixed[index]) return fixed[index];
    const id = state.plan[index];
    return id ? { id, ...activities[id] } : null;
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

  // Saves are checked one field at a time; anything unknown starts that part again.
  function restore(raw) {
    const state = empty();
    if (!raw || typeof raw !== "object") return state;
    if (typeof raw.style === "string" && Object.hasOwn(styles, raw.style)) state.style = raw.style;
    if (people.some(person => person.id === raw.person)) state.person = raw.person;
    if (Array.isArray(raw.plan) && raw.plan.length === days.length) {
      state.plan = Array.from(raw.plan, (id, index) =>
        !fixed[index] && typeof id === "string" && Object.hasOwn(activities, id) ? id : null);
    }
    state.lived = raw.lived === true && complete(state);
    return state;
  }

  function ready(state) {
    return Boolean(state.style && state.person);
  }

  function missing(state) {
    return free.filter(index => !state.plan[index]);
  }

  function complete(state) {
    return ready(state) && missing(state).length === 0;
  }

  function choose(state, style, person) {
    if (!Object.hasOwn(styles, style) || !people.some(item => item.id === person)) return state;
    return { ...state, style, person, lived: false };
  }

  // Planning or clearing one free evening. The agreed evenings stay as they are.
  function assign(state, index, id) {
    if (!free.includes(index) || (id !== null && !Object.hasOwn(activities, id))) return state;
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
    let { battery, money, mood } = start;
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
    const friends = planned.some(id => activities[id].tag === "kamaradi");
    const broke = evenings.some(item => item.money < 0);
    if (!friends) mood = clamp(mood - 8);
    if (broke) mood = clamp(mood - 8);
    return { evenings, end: { battery, money, mood }, friends, broke };
  }

  function moodWord(value) {
    if (value >= 80) return "výborná";
    if (value >= 60) return "dobrá";
    if (value >= 40) return "ujde";
    if (value >= 20) return "nic moc";
    return "na dně";
  }

  // Each person in the café answers the date in their own voice, by how much battery was left for it.
  const dateLines = {
    klara: {
      good: "Tohle bylo přesně to, co jsem po týdnu ve škole potřebovala. Kdy zas?",
      mid: "Bylo to milé. Jen mi přišlo, že jsi myšlenkami jinde.",
      low: "Klížily se ti oči. Dáme si to znovu, až se vyspíš?"
    },
    marek: {
      good: "Dlouho jsem se tak nenasmál. Zopakujeme to?",
      mid: "Fajn večer. Jen mi přišlo, že tě něco tíží.",
      low: "Vypadáš unaveně. Nechceš to dneska zkrátit?"
    },
    jana: {
      good: "Díky za krásný večer. Ráda bych v tom pokračovala.",
      mid: "Příjemné povídání. Příště možná v klidnějším týdnu?",
      low: "Dneska jsi nějak bez energie. Zkusíme to jindy?"
    }
  };

  function level(value) {
    if (value >= 40) return "good";
    if (value >= reserve) return "mid";
    return "low";
  }

  // How the week went, what the others noticed, and which card it teaches.
  function outcome(state) {
    const week = simulate(state);
    const { evenings, end } = week;
    const low = evenings.filter(item => item.low).length;
    const drained = evenings.filter(item => item.drained).length;
    let verdict = { title: "Týden ti sedl", lead: "Síly ti vystačily na všechno, na čem ti záleželo." };
    if (drained || end.mood < 40) {
      verdict = { title: "Týden tě vyždímal", lead: "Baterka došla dřív než týden. Na pohodě je to znát." };
    } else if (low || end.mood < 60) {
      verdict = { title: "Týden se dal, ale na rezervu", lead: "Většinu večerů zvládneš, některé ale jdou na dluh." };
    } else if (!week.friends) {
      verdict = { title: "Odpočinutý týden bez kamarádů", lead: "Baterka je nabitá, jen kamarádi se ptají, kde jsi." };
    }

    const voices = [];
    const person = partner(state);
    if (person) {
      voices.push({ who: person.name, text: dateLines[person.id][level(evenings[dateDay].before)] });
    }
    const wedding = {
      good: "Díky za tanec s babičkou. Ještě teď o něm mluví.",
      mid: "Jsem ráda, že jsi tu. Na parket ale musíš aspoň jednou!",
      low: "Jsem ráda, že jsi tu. Ale vypadáš na pokraji sil, klidně si běž dřív lehnout."
    };
    voices.push({ who: "Lucie", text: wedding[level(evenings[weddingDay].before)] });
    if (!week.friends) {
      voices.push({ who: "Petra", text: "Deskovky bez tebe nejsou ono. Přijdeš příště?" });
    } else if (state.plan.includes("deskovky")) {
      voices.push({ who: "Petra", text: "Příště hrajeme Krycí jména. Počítám s tebou." });
    } else {
      voices.push({ who: "Ondra", text: "Ten převis příště dáme. Držím ti místo na laně." });
    }
    if (state.plan.filter(id => id === "prescas").length >= 2) {
      voices.push({ who: "Šéfová", text: "Za prezentaci díky. Ale po šesté tě tu už nechci vidět." });
    }
    if (week.broke) {
      const lowest = Math.min(...evenings.map(item => item.money));
      voices.push({ who: "Banka", text: `Zůstatek na účtu: −${Math.abs(lowest).toLocaleString("cs-CZ")} Kč.` });
    }

    return { ...week, verdict, voices, insight: low || drained ? "unava" : "odpocinek" };
  }

  const insightIds = ["unava", "odpocinek"];

  // Keeps the plan in storage when it can, and in this tab when it cannot. A change is applied to the
  // plan as it is saved now, so two tabs that plan different evenings keep both evenings.
  function openPlan(storage) {
    let cached = null;

    function read() {
      let raw = null;
      try {
        raw = storage?.getItem(saveKey) ?? null;
      } catch {
        if (cached) return cached;
      }
      if (cached && cached.raw === raw) return cached;
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch {
        // A damaged save starts the week again.
      }
      cached = { raw, state: restore(data), temporary: false };
      return cached;
    }

    function update(change) {
      const current = read();
      const state = change(current.state);
      if (state === current.state) return current;
      const value = JSON.stringify(state);
      const next = { raw: current.raw, state, temporary: false };
      try {
        storage.setItem(saveKey, value);
        next.raw = value;
      } catch {
        next.temporary = true;
      }
      cached = next;
      return next;
    }

    return { read, update };
  }

  return {
    saveKey, days, start, reserve, styles, tags, activities, fixed, dateDay, weddingDay, free, insightIds,
    empty, partner, evening, charge, restore, ready, missing, complete, choose, assign, live, clear,
    simulate, moodWord, outcome, openPlan
  };
})();

if (typeof module !== "undefined") module.exports = weekStory;
