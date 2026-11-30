const test = require("node:test");
const assert = require("node:assert/strict");
const { insights, people } = require("../game/story.js");
const week = require("../game/week.js");

const { days, activities, styles, tags, fixed, free, dateDay, weddingDay, start, reserve } = week;
const ids = Object.keys(activities);
const clamp = value => Math.min(100, Math.max(0, value));

// Every way to fill the five free evenings.
function* plans() {
  for (let n = 0; n < ids.length ** free.length; n++) {
    const plan = days.map(() => null);
    let rest = n;
    for (const index of free) {
      plan[index] = ids[rest % ids.length];
      rest = Math.floor(rest / ids.length);
    }
    yield plan;
  }
}

const calm = ["sam", "lezeni", "spanek", null, "deskovky", null, "sam"];
const busy = ["lezeni", "deskovky", "keramika", null, "deskovky", null, "lezeni"];
const lived = (plan, style = "jakkdy", person = "klara") => ({ style, person, plan, lived: true });

test("every evening says what it is, what it costs and where it belongs", () => {
  assert.equal(days.length, 7);
  assert.deepEqual(free, [0, 1, 2, 4, 6]);
  assert.equal(fixed[dateDay].id, "rande");
  assert.equal(fixed[weddingDay].id, "svatba");
  const titles = new Set();
  for (const activity of [...Object.values(activities), ...Object.values(fixed)]) {
    for (const field of ["detail", "tag", "kind"]) assert.ok(activity[field]?.trim(), field);
    assert.ok(Object.hasOwn(tags, activity.tag), activity.tag);
    assert.ok(["alone", "sleep", "social", "work"].includes(activity.kind), activity.kind);
    for (const field of ["battery", "money", "mood"]) assert.ok(Number.isInteger(activity[field]), field);
    assert.ok(activity.battery !== 0 && Math.abs(activity.battery) <= 40);
    if (activity.title) {
      assert.ok(!titles.has(activity.title), activity.title);
      titles.add(activity.title);
    }
  }
  for (const id of week.insightIds) {
    assert.ok(Object.hasOwn(insights, id), id);
    assert.match(insights[id].source.url, /^https:\/\/doi\.org\//);
  }
  // The date is with someone from the café, named in the right case.
  for (const person of people) {
    assert.equal(week.evening({ ...week.empty(), person: person.id }, dateDay).title, `Rande s ${person.withName}`);
  }
});

test("company costs more and quiet gives more to someone who recharges alone", () => {
  for (const activity of Object.values(activities)) {
    const [alone, either, crowd] = ["samota", "jakkdy", "lide"].map(style => week.charge(activity, style));
    if (activity.kind === "social") {
      // Everyone tires after company; only the amount differs.
      assert.ok(alone < either && either < crowd && crowd < 0, activity.title);
    } else if (activity.kind === "alone") {
      assert.ok(alone > either && either > crowd && crowd > 0, activity.title);
    } else {
      assert.ok(alone === either && either === crowd, activity.title);
    }
  }
  assert.deepEqual(Object.keys(styles), ["samota", "lide", "jakkdy"]);
});

test("the week runs day by day and every ending can happen", () => {
  const titles = new Set();
  const cards = new Set();
  const dates = new Set();
  const weddings = new Set();
  for (const style of Object.keys(styles)) {
    for (const plan of plans()) {
      const result = week.outcome(lived(plan, style));
      let battery = start.battery;
      let money = start.money;
      for (const item of result.evenings) {
        const expected = clamp(battery + (item.day.work ? -10 : 0));
        assert.equal(item.before, expected);
        assert.equal(item.after, clamp(item.before + item.delta));
        assert.equal(item.low, item.activity.kind === "social" && item.before < reserve);
        money += item.activity.money;
        assert.equal(item.money, money);
        assert.ok(item.mood >= 0 && item.mood <= 100);
        battery = clamp(item.after + 10);
      }
      assert.equal(result.end.battery, battery);
      assert.equal(result.end.money, money);
      assert.equal(result.broke, result.evenings.some(item => item.money < 0));
      assert.ok(week.insightIds.includes(result.insight));
      // A calm verdict and the card about planned rest both need a week that never touched the reserve.
      const rested = result.end.battery >= reserve && !result.evenings.some(item => item.low || item.drained);
      if (["Týden ti sedl", "Odpočinutý týden bez kamarádů"].includes(result.verdict.title)) assert.ok(rested, plan.join());
      assert.equal(result.insight, rested ? "odpocinek" : "unava", plan.join());
      assert.equal(result.voices[1].who, "Lucie");
      titles.add(result.verdict.title);
      cards.add(result.insight);
      dates.add(result.voices[0].text);
      weddings.add(result.voices[1].text);
    }
  }
  assert.equal(titles.size, 4);
  assert.deepEqual([...cards].sort(), [...week.insightIds].sort());
  assert.equal(weddings.size, 3);
  // Klára's three answers to the date: rested, tired and running on empty.
  assert.equal(dates.size, 3);
  // Each person describes how the player arrives. Whether they meet again is up to the date in the café.
  const arrivals = [["sam", "sam", "sam", null, "sam", null, "sam"], ["sam", "deskovky", "deskovky", null, "sam", null, "sam"],
    ["beh", "deskovky", "deskovky", null, "sam", null, "sam"]];
  for (const person of people) {
    const lines = arrivals.map(plan => week.outcome(lived(plan, "jakkdy", person.id)).voices[0]);
    assert.ok(lines.every(line => line.who === person.name));
    assert.equal(new Set(lines.map(line => line.text)).size, 3, person.id);
    for (const { text } of lines) assert.doesNotMatch(text, /znovu|zopak|pokračov|příště|jindy|kdy zas|nechci/i);
  }
});

test("an unplanned evening changes nothing, so the plan can be previewed as it grows", () => {
  const state = { ...week.empty(), style: "lide", person: "jana" };
  const { evenings, end } = week.simulate(state);
  for (const index of free) {
    assert.equal(evenings[index].activity, null);
    assert.equal(evenings[index].delta, 0);
  }
  assert.equal(evenings[dateDay].activity.title, "Rande s Janou");
  assert.equal(end.money, start.money + fixed[dateDay].money + fixed[weddingDay].money);
  assert.deepEqual(week.missing(state), free);
  assert.equal(week.complete(state), false);
  assert.deepEqual(week.missing({ ...state, plan: calm }), []);
});

test("the same week can suit one person and drain another", () => {
  for (const style of ["jakkdy", "lide"]) {
    const result = week.outcome(lived(calm, style));
    assert.equal(result.verdict.title, "Týden ti sedl", style);
    assert.equal(result.insight, "odpocinek");
  }
  // Someone who recharges alone needs a quiet Friday before the wedding.
  const alone = week.outcome(lived(calm, "samota"));
  assert.ok(alone.evenings[weddingDay].drained);
  assert.equal(alone.insight, "unava");
  const quietFriday = week.outcome(lived(["sam", "lezeni", "spanek", null, "sam", null, "deskovky"], "samota"));
  assert.equal(quietFriday.verdict.title, "Týden ti sedl");
});

test("an overloaded week drains everyone and empties the account", () => {
  for (const style of Object.keys(styles)) {
    const result = week.outcome(lived(busy, style));
    assert.equal(result.verdict.title, "Týden tě vyždímal", style);
    assert.equal(result.insight, "unava");
    assert.ok(result.evenings[dateDay].low);
    assert.equal(result.voices.at(-1).who, "Banka");
    assert.equal(result.voices.at(-1).text, "Zůstatek na účtu: −210 Kč.");
  }
  // Back above zero by Sunday: the bank names the day of the overdraft, not a balance.
  const recovered = week.outcome(lived(["keramika", "keramika", "keramika", null, "sam", null, "prescas"]));
  assert.equal(recovered.end.money, 270);
  assert.equal(recovered.voices.at(-1).text, "V sobotu byl váš účet v mínusu 630 Kč.");
  const tired = week.outcome(lived(busy, "jakkdy", "marek"));
  assert.deepEqual(tired.voices[0], { who: "Marek", text: "Vypadáš unaveně. Klidně si chvíli jen sedni." });
});

test("a rested week without friends shows who missed the player", () => {
  const result = week.outcome(lived(["sam", "sam", "beh", null, "sam", null, "spanek"]));
  assert.equal(result.friends, false);
  assert.equal(result.verdict.title, "Odpočinutý týden bez kamarádů");
  assert.ok(result.voices.some(voice => voice.who === "Petra" && /bez tebe/.test(voice.text)));
  const lateCourse = week.outcome(lived(["keramika", "spanek", "spanek", null, "spanek", null, "keramika"], "samota"));
  assert.ok(lateCourse.end.battery < reserve);
  assert.equal(lateCourse.verdict.title, "Týden se dal, ale na rezervu");
  assert.equal(lateCourse.insight, "unava");
  const work = week.outcome(lived(["prescas", "lezeni", "prescas", null, "sam", null, "sam"]));
  assert.ok(work.voices.some(voice => voice.who === "Šéfová"));
});

test("a damaged save keeps what is valid and starts the rest again", () => {
  const empty = week.empty();
  for (const raw of [null, {}, "x", 7, [], { plan: "sam" }, { plan: [] }, { style: "toString", person: "__proto__" }]) {
    assert.deepEqual(week.restore(raw), empty);
  }
  const raw = { style: "samota", person: "marek", plan: ["sam", "__proto__", 3, "keramika", "constructor", "beh", "nic"], lived: true };
  assert.deepEqual(week.restore(raw), {
    style: "samota", person: "marek", plan: ["sam", null, null, null, null, null, null], lived: false
  });
  assert.equal(week.restore({ ...lived(calm), lived: "yes" }).lived, false);
  assert.equal(week.restore(lived(calm)).lived, true);
  assert.equal(week.restore({ ...lived(calm), person: "nikdo" }).lived, false);
});

test("planning changes only free evenings and asks to live the week again", () => {
  const state = week.restore(lived(calm));
  assert.equal(week.assign(state, dateDay, "sam"), state);
  assert.equal(week.assign(state, 0, "nic"), state);
  assert.equal(week.assign(state, 0, "__proto__"), state);
  assert.equal(week.assign(state, 9, "sam"), state);
  const changed = week.assign(state, 0, "beh");
  assert.equal(changed.plan[0], "beh");
  assert.equal(changed.lived, false);
  assert.equal(state.plan[0], "sam");
  const cleared = week.assign(changed, 0, null);
  assert.equal(week.live(cleared), cleared);
  assert.equal(week.live(week.assign(cleared, 0, "sam")).lived, true);
  assert.equal(week.assign(state, 0, "sam"), state);
  assert.equal(week.choose(state, "jakkdy", "klara"), state);
  assert.equal(week.choose(state, "nikdy", "klara"), state);
  assert.equal(week.choose(state, "lide", "nikdo"), state);
  assert.deepEqual(week.clear(state), { ...state, plan: days.map(() => null), lived: false });
});

// Reads still work when the browser has no space for another write. Every stored key is recorded.
function memoryStorage() {
  const values = new Map();
  return {
    full: false,
    writes: [],
    getItem: key => values.get(key) ?? null,
    removeItem(key) {
      values.delete(key);
      this.writes.push(key);
    },
    clear: () => values.clear(),
    setItem(key, value) {
      if (this.full) throw new Error("QuotaExceededError");
      values.set(key, String(value));
      this.writes.push(key);
    }
  };
}

function planned(storage) {
  return week.openPlan(storage).read().state;
}

test("two tabs that plan different evenings at the same moment keep both", () => {
  const storage = memoryStorage();
  const a = week.openPlan(storage);
  const b = week.openPlan(storage);
  a.update(state => week.choose(state, "lide", "marek"));
  storage.writes.length = 0;
  // A saves Monday while B, which read the plan before that, is choosing Tuesday.
  b.update(state => {
    a.update(inner => week.assign(inner, 0, "keramika"));
    return week.assign(state, 1, "lezeni");
  });
  assert.deepEqual(planned(storage).plan.slice(0, 2), ["keramika", "lezeni"]);
  assert.equal(planned(storage).person, "marek");
  assert.deepEqual(storage.writes, [week.savePrefix + "day.0", week.savePrefix + "day.1"]);
});

test("a full store keeps a tab's evening until it can be saved, unless another tab changes that evening", () => {
  const storage = memoryStorage();
  const a = week.openPlan(storage);
  const b = week.openPlan(storage);
  a.update(state => week.choose(state, "jakkdy", "jana"));
  storage.full = true;
  assert.equal(a.update(state => week.assign(state, 2, "keramika")).temporary, true);
  assert.equal(planned(storage).plan[2], null);
  // B plans another evening once there is space; A keeps its own unsaved one next to it.
  storage.full = false;
  b.update(state => week.assign(state, 4, "deskovky"));
  const seen = a.read();
  assert.deepEqual([seen.state.plan[2], seen.state.plan[4], seen.temporary], ["keramika", "deskovky", true]);
  // A's next change saves the waiting evening too.
  assert.equal(a.update(state => week.assign(state, 6, "sam")).temporary, false);
  assert.deepEqual(planned(storage).plan, [null, null, "keramika", null, "deskovky", null, "sam"]);

  // When B changes the same evening, B's choice wins over A's unsaved one.
  storage.full = true;
  a.update(state => week.assign(state, 0, "prescas"));
  storage.full = false;
  b.update(state => week.assign(state, 0, "beh"));
  assert.deepEqual([a.read().state.plan[0], a.read().temporary], ["beh", false]);
  // A change that changes nothing writes nothing.
  storage.writes.length = 0;
  a.update(state => week.assign(state, week.dateDay, "sam"));
  a.update(state => week.assign(state, 0, "beh"));
  assert.deepEqual(storage.writes, []);
});

test("a storage cleared in another tab takes the unsaved plan with it", () => {
  const storage = memoryStorage();
  const tab = week.openPlan(storage);
  storage.full = true;
  tab.update(state => week.choose(state, "samota", "jana"));
  tab.update(state => week.assign(state, 0, "keramika"));
  assert.equal(tab.read().temporary, true);
  storage.clear();
  tab.forget(null);
  assert.deepEqual(tab.read().state, week.empty());
  storage.full = false;
  tab.update(state => week.assign(state, 1, "lezeni"));
  assert.deepEqual(planned(storage), { ...week.empty(), plan: [null, "lezeni", null, null, null, null, null] });
  // A field removed in another tab drops its unsaved copy here as well.
  storage.full = true;
  tab.update(state => week.assign(state, 2, "beh"));
  tab.forget("day.2");
  assert.equal(tab.read().state.plan[2], null);
});

test("an old removal does not cancel a newer unsaved evening", () => {
  const storage = memoryStorage();
  const a = week.openPlan(storage);
  const b = week.openPlan(storage);
  b.update(state => week.choose(state, "jakkdy", "klara"));
  b.update(state => week.assign(state, 0, "lezeni"));
  // B frees Monday and plans a run there straight away.
  b.update(state => week.assign(state, 0, null));
  b.update(state => week.assign(state, 0, "beh"));
  // A sees the run, but with a full store its pottery stays only in A.
  storage.full = true;
  a.update(state => week.assign(state, 0, "keramika"));
  // The event about the freed Monday arrives only now.
  a.forget("day.0");
  assert.deepEqual([a.read().state.plan[0], a.read().temporary], ["keramika", true]);
});

test("a store that cannot be read for a while keeps the week that was already planned", () => {
  const storage = memoryStorage();
  const tab = week.openPlan(storage);
  tab.update(state => week.choose(state, "samota", "marek"));
  tab.update(state => week.assign(state, 0, "keramika"));
  const getItem = storage.getItem;
  storage.getItem = () => { throw new Error("SecurityError"); };
  storage.full = true;
  const during = tab.update(state => week.assign(state, 1, "lezeni"));
  assert.deepEqual([during.state.style, during.state.person, during.state.plan.slice(0, 2), during.temporary],
    ["samota", "marek", ["keramika", "lezeni"], true]);
  // Once the store works again, the next change saves the waiting evening.
  storage.getItem = getItem;
  storage.full = false;
  tab.update(state => week.assign(state, 2, "spanek"));
  assert.deepEqual(planned(storage).plan.slice(0, 3), ["keramika", "lezeni", "spanek"]);
});

test("a lived week stays lived until its plan really changes", () => {
  const storage = memoryStorage();
  const tab = week.openPlan(storage);
  tab.update(state => week.choose(state, "jakkdy", "klara"));
  calm.forEach((id, index) => { if (id) tab.update(state => week.assign(state, index, id)); });
  assert.equal(tab.update(week.live).state.lived, true);
  storage.writes.length = 0;
  tab.update(state => week.assign(state, 0, calm[0]));
  tab.update(state => week.choose(state, "jakkdy", "klara"));
  assert.deepEqual(storage.writes, []);
  assert.equal(planned(storage).lived, true);
  assert.equal(tab.update(state => week.assign(state, 0, "beh")).state.lived, false);
  assert.equal(tab.update(state => week.choose(state, "lide", "klara")).state.lived, false);
  tab.update(week.clear);
  assert.equal(storage.getItem(week.savePrefix + "lived"), null);
  assert.deepEqual(planned(storage).plan, days.map(() => null));

  // Without any storage the plan lives in the tab.
  const blocked = week.openPlan(null);
  assert.equal(blocked.update(state => week.choose(state, "samota", "klara")).temporary, true);
  assert.equal(blocked.read().state.style, "samota");
});
