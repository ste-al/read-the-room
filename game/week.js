// Týden: the player plans seven evenings around a date on Thursday and a wedding on Saturday,
// then lives the week. Social battery, money and wellbeing follow each evening, and how fast
// company drains the battery depends on how the player recharges.
const weekStory = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const { people } = story;
  // Each answer and each evening has its own key, so two tabs that plan different evenings at the
  // same moment never overwrite each other.
  const savePrefix = "klapne-to.week.v1.";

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
    samota: { label: "Dobíjím se o samotě", hint: "Společnost tě unaví rychleji, klid tě nabije víc.", social: 1.3, alone: 1.3 },
    lide: { label: "Dobíjím se mezi lidmi", hint: "Společnost tě unaví pomaleji, klid tě nabije míň.", social: 0.7, alone: 0.7 },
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

  // Answering the same again changes nothing, so a lived week stays lived.
  function choose(state, style, person) {
    if (!Object.hasOwn(styles, style) || !people.some(item => item.id === person)) return state;
    if (state.style === style && state.person === person) return state;
    return { ...state, style, person, lived: false };
  }

  // Planning or clearing one free evening. The agreed evenings stay as they are.
  function assign(state, index, id) {
    if (!free.includes(index) || (id !== null && !Object.hasOwn(activities, id))) return state;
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

  // How the person from the café sees the player arrive, by how much battery was left for the date.
  // Whether they meet again is decided by the date itself in the café.
  const dateLines = {
    klara: {
      good: "Vypadáš odpočatě. Po schůzkách ti tu energii trochu závidím.",
      mid: "Vypadáš trochu duchem jinde. Těžký týden?",
      low: "Klíží se ti oči. Dlouhý týden, viď?"
    },
    marek: {
      good: "Vypadáš odpočatě. Zabral jsem stůl u okna, tam se dobře povídá.",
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

  // How the week went, what the others noticed, and which card it teaches.
  function outcome(state) {
    const week = simulate(state);
    const { evenings, end } = week;
    const low = evenings.filter(item => item.low).length;
    const drained = evenings.filter(item => item.drained).length;
    // A week that ends on the reserve did not suit the player, however calm its evenings were.
    let verdict = { title: "Týden ti sedl", lead: "Síly ti vystačily na všechno, na čem ti záleželo." };
    if (drained || end.mood < 40) {
      verdict = { title: "Týden tě vyždímal", lead: "Baterka došla dřív než týden. Na pohodě je to znát." };
    } else if (low || end.mood < 60 || end.battery < reserve) {
      verdict = { title: "Týden se dal, ale na rezervu", lead: "Většinu večerů zvládneš, některé ale jdou na dluh." };
    } else if (!week.friends) {
      verdict = { title: "Odpočinutý týden bez kamarádů", lead: "Odpočinku máš dost, jen kamarádi se ptají, kde jsi." };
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
      const amount = value => `${Math.abs(value).toLocaleString("cs-CZ")} Kč`;
      const lowest = evenings.reduce((min, item) => item.money < min.money ? item : min);
      const at = lowest.day.at[0].toUpperCase() + lowest.day.at.slice(1);
      voices.push({
        who: "Banka",
        text: end.money < 0 ? `Zůstatek na účtu: −${amount(end.money)}.` : `${at} byl váš účet v mínusu ${amount(lowest.money)}.`
      });
    }

    // The card about planned rest belongs to a week that never touched the reserve.
    const rested = !low && !drained && end.battery >= reserve;
    return { ...week, verdict, voices, insight: rested ? "odpocinek" : "unava" };
  }

  const insightIds = ["unava", "odpocinek"];

  const fields = ["style", "person", ...days.map((_, index) => `day.${index}`), "lived"];

  // The week counts as lived only for the plan it was lived with. Any change to the plan ends that.
  function signature(state) {
    return [state.style, state.person, ...state.plan.map(id => id || "-")].join("|");
  }

  function fromFields(values) {
    const state = restore({ style: values.style, person: values.person, plan: days.map((_, index) => values[`day.${index}`]) });
    state.lived = complete(state) && values.lived === signature(state);
    return state;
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
      const wanted = { style: next.style, person: next.person, lived: current.values.lived };
      next.plan.forEach((id, index) => { wanted[`day.${index}`] = fixed[index] ? null : id; });
      // The lived mark is written when the week is lived and removed when the plan is cleared.
      if (next.lived) wanted.lived = signature(next);
      else if (next.plan.every(id => id === null)) wanted.lived = null;
      for (const field of fields) {
        const local = pending.get(field);
        if (wanted[field] === current.values[field] && !local) continue;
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

    return { read, update, forget };
  }

  return {
    savePrefix, days, start, reserve, styles, tags, activities, fixed, dateDay, weddingDay, free, insightIds,
    empty, partner, evening, charge, restore, ready, missing, complete, choose, assign, live, clear,
    simulate, moodWord, level, outcome, openPlan
  };
})();

if (typeof module !== "undefined") module.exports = weekStory;
