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
      // The verdict says only what happened: an empty battery, evenings on the reserve, or why the mood fell.
      const { lead } = result.verdict;
      assert.equal(/Baterka došla/.test(lead), result.evenings.some(item => item.drained), plan.join());
      if (/na dluh/.test(lead)) assert.ok(result.evenings.some(item => item.low) || result.end.battery < reserve, plan.join());
      if (/přesčasy/.test(lead)) assert.ok(plan.filter(id => id === "prescas").length >= 2, plan.join());
      if (/bez kamarádů/.test(lead)) assert.equal(result.friends, false, plan.join());
      assert.doesNotMatch(lead, /od pondělí/);
      assert.equal(result.voices[1].who, "Lucie");
      titles.add(result.verdict.title);
      cards.add(result.insight);
      dates.add(result.voices[0].text);
      weddings.add(result.voices[1].text);
    }
  }
  assert.equal(titles.size, 6);
  // The card about the weekend belongs to the weeks after the first.
  assert.deepEqual([...cards].sort(), ["odpocinek", "unava"]);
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
    id: 1, round: 1, carry: null, style: "samota", person: "marek", plan: ["sam", null, null, null, null, null, null], lived: false,
    thursday: null
  });
  // A later week keeps a valid carry only; the plan follows that week's agreed evenings.
  const carry = { battery: 30, money: -210, mood: 41, lonely: true };
  assert.deepEqual(week.restore({ round: 2, carry, plan: ["sam", "sam", "sam", "sam", "sam", "sam", "sam"] }),
    { ...week.empty(), round: 2, carry, plan: ["sam", "sam", "sam", null, "sam", "sam", null] });
  for (const bad of [{ ...carry, battery: 101 }, { ...carry, money: 2.5 }, { ...carry, money: 2 ** 53 }, { ...carry, lonely: "no" }, "x", null]) {
    assert.equal(week.restore({ round: 3, carry: bad }).carry, null);
  }
  for (const round of [0, -1, 1.5, "2", 2 ** 53]) assert.equal(week.restore({ round, carry }).round, 1);
  for (const id of [0, -3, 2.5, "7", 2 ** 53]) assert.equal(week.restore({ id }).id, 1);
  assert.deepEqual(week.restore({ id: 1206, round: 1001, carry: { ...carry, money: 1001750 } }).carry.money, 1001750);
  assert.equal(week.restore({ round: 1, carry }).carry, null);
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

test("the quiz picks a clear majority and stays in between otherwise", () => {
  const { quiz, quizStyle } = week;
  assert.equal(quiz.length, 5);
  const firsts = new Set();
  const texts = new Set();
  for (const item of quiz) {
    assert.ok(item.question.trim());
    assert.deepEqual(Object.keys(item.answers).sort(), Object.keys(styles).sort());
    for (const text of Object.values(item.answers)) {
      assert.ok(text.trim() && !texts.has(text), text);
      texts.add(text);
    }
    firsts.add(Object.keys(item.answers)[0]);
  }
  // The answers are not always in the same order.
  assert.ok(firsts.size > 1);
  assert.equal(quizStyle(["samota", "samota", "samota", "samota", "samota"]), "samota");
  assert.equal(quizStyle(["lide", "lide", "lide", "samota", "samota"]), "lide");
  assert.equal(quizStyle(["samota", "samota", "lide", "jakkdy", "jakkdy"]), "jakkdy");
  assert.equal(quizStyle(["samota", "samota", "lide", "lide", "jakkdy"]), "jakkdy");
  assert.equal(quizStyle(["samota", "samota", "lide", "jakkdy", "lide"]), "jakkdy");
  for (const bad of [null, [], ["samota"], ["samota", "samota", "samota", "samota", "nic"], ["toString", "lide", "lide", "lide", "lide"]]) {
    assert.equal(quizStyle(bad), null);
  }
  // The quiz sets only how the player recharges; the date is asked for on its own.
  const state = week.setStyle(week.empty(), "lide");
  assert.deepEqual([state.style, state.person, week.ready(state)], ["lide", null, false]);
  assert.equal(week.setStyle(state, "lide"), state);
  assert.equal(week.setStyle(state, "nic"), state);
  assert.equal(week.ready(week.setPerson(state, "jana")), true);
  assert.equal(week.setPerson(state, "nikdo"), state);
});

test("every week has a date on Thursday and one more agreed evening that changes from week to week", () => {
  const ids = [];
  for (let round = 1; round <= 8; round++) {
    const agreed = week.fixedFor(round);
    const event = week.eventOf(round);
    assert.equal(agreed[dateDay].id, "rande");
    assert.equal(agreed[event.day], event);
    assert.notEqual(event.day, dateDay);
    assert.deepEqual(week.freeDays(round), days.map((_, index) => index).filter(index => index !== dateDay && index !== event.day));
    ids.push(event.id);
    for (const level of ["good", "mid", "low"]) assert.ok(event.lines[level].trim(), event.id + level);
    assert.ok(event.host.trim() && event.title.trim() && Object.hasOwn(tags, event.tag));
    // The plan, the teaser and the warnings name the evening with its own day.
    assert.ok(event.phrase.startsWith(days[event.day].at + " "), event.id);
    assert.ok(event.brief.startsWith(days[event.day].at + " "), event.id);
    assert.match(event.to, /^(na|ke?) /);
  }
  assert.deepEqual(ids.slice(0, 4), ["svatba", "oslava", "narozeniny", "stehovani"]);
  assert.deepEqual(ids.slice(4), ids.slice(0, 4));
  assert.deepEqual(week.fixedFor(1), fixed);
  // Each kind of evening has activities to choose from, and the new friends' evenings count as friends.
  for (const tag of Object.keys(tags).filter(tag => tag !== "rande")) {
    assert.ok(Object.values(activities).some(activity => activity.tag === tag) || week.events.some(event => event.tag === tag), tag);
  }
  for (const id of ["kino", "online"]) {
    assert.equal(week.simulate({ ...week.empty(), style: "jakkdy", person: "klara", plan: [id, null, null, null, null, null, null] }).friends, true);
  }
});

test("the next week starts where the last one ended", () => {
  const first = week.restore(lived(calm));
  const end = week.simulate(first).end;
  const second = week.nextWeek(first);
  assert.deepEqual([second.round, second.lived, second.plan], [2, false, days.map(() => null)]);
  assert.deepEqual(second.carry, { battery: end.battery, money: end.money, mood: end.mood, lonely: false });
  assert.deepEqual(week.startOf(second), { battery: end.battery, money: end.money + week.budget, mood: end.mood });
  assert.equal(week.nextWeek(second), second);
  assert.deepEqual([second.style, second.person], [first.style, first.person]);
  // The second week has grandma's birthday on Sunday, with Friday and Saturday free.
  const plan = ["sam", "lezeni", "spanek", null, "deskovky", "sam", null];
  const planned = { ...second, plan, lived: true };
  assert.equal(week.complete(planned), true);
  const result = week.outcome(planned);
  assert.equal(result.evenings[0].before, end.battery - 10);
  assert.equal(result.evenings[6].activity.title, "Babiččiny osmdesátiny");
  assert.equal(result.voices[1].who, "Babička");
  assert.equal(week.nextWeek(planned).round, 3);
  assert.deepEqual([3, 4, 5].map(round => week.eventOf(round).host), ["Ondra", "Petra", "Lucie"]);
});

test("a week started tired teaches the weekend card, and a second lonely week weighs more", () => {
  const drained = week.restore(lived(busy));
  const tired = week.nextWeek(drained);
  assert.equal(tired.carry.lonely, false);
  assert.ok(week.startOf(tired).battery < 40);
  const calmSecond = { ...tired, plan: ["sam", "sam", "spanek", null, "deskovky", "sam", null], lived: true };
  assert.equal(week.outcome(calmSecond).insight, "vikend");
  const rested = week.nextWeek(week.restore(lived(["sam", "sam", "sam", null, "sam", null, "sam"])));
  assert.ok(week.startOf(rested).battery >= 40);
  assert.equal(rested.carry.lonely, true);
  const alone = { ...rested, plan: ["sam", "sam", "spanek", null, "beh", "sam", null], lived: true };
  const lonely = week.outcome(alone);
  assert.equal(lonely.lonely, true);
  assert.ok(lonely.voices.some(voice => voice.who === "Petra" && /dva týdny/.test(voice.text)));
  const notLonely = week.outcome({ ...alone, carry: { ...alone.carry, lonely: false } });
  assert.equal(notLonely.end.mood - lonely.end.mood, 4);
  assert.notEqual(lonely.insight, "vikend");
});

test("a birthday or a move with friends counts as seeing them, and the host speaks once", () => {
  const quiet = ["sam", "sam", "spanek", null, null, null, "sam"];
  for (const round of [3, 4]) {
    const event = week.eventOf(round);
    const plan = [...quiet];
    for (const index of week.freeDays(round)) plan[index] ??= "sam";
    const state = { ...week.empty(), round, carry: { battery: 60, money: 500, mood: 60, lonely: true }, style: "jakkdy", person: "jana", plan, lived: true };
    const result = week.outcome(state);
    assert.deepEqual([result.friends, result.lonely], [true, false], event.id);
    assert.notEqual(result.verdict.title, "Odpočinutý týden bez kamarádů");
    assert.equal(week.nextWeek(state).carry.lonely, false);
    for (const id of ["sam", "deskovky", "lezeni", "kino"]) {
      const voices = week.outcome({ ...state, plan: plan.map((item, index) => index === plan.indexOf("sam") ? id : item) }).voices;
      const who = voices.map(voice => voice.who);
      assert.equal(new Set(who).size, who.length, `${event.id} ${id}: ${who}`);
      assert.ok(voices.every(voice => !/bez tebe nejsou|dva týdny/.test(voice.text)), event.id);
    }
  }
});

test("the quiz result can be shared without the answers", () => {
  const { quiz, quizCounts, quizTie, quizShareText } = week;
  for (const item of quiz) assert.ok(item.title.trim() && item.title.length < 20, item.title);
  for (const style of Object.values(styles)) {
    for (const field of ["short", "result", "about", "share"]) assert.ok(style[field].trim(), field);
  }
  assert.deepEqual(quizCounts(["samota", "lide", "samota", "jakkdy", "samota"]), { samota: 3, lide: 1, jakkdy: 1 });
  assert.equal(quizCounts(["samota"]), null);
  assert.equal(quizTie(["samota", "samota", "lide", "lide", "jakkdy"]), true);
  assert.equal(quizTie(["samota", "samota", "samota", "lide", "lide"]), false);
  const text = quizShareText(["samota", "lide", "samota", "jakkdy", "samota"]);
  assert.equal(text, `Klapne to? · Jak se dobíjím\nDobíjím se o samotě.\nKlid 3 · lidi 1 · jak kdy 1\nJak se dobíjíš ty? ${week.site}#tyden`);
  for (const item of quiz) {
    for (const answer of Object.values(item.answers)) assert.ok(!text.includes(answer));
  }
  assert.match(quizShareText(["samota", "samota", "lide", "lide", "jakkdy"]), /jak kdy: někdy klidem/);
  assert.equal(quizShareText(["nic", "nic", "nic", "nic", "nic"]), null);
});

test("starting again from the first week keeps the answers and drops the rest", () => {
  const first = { ...week.restore(lived(calm, "samota", "marek")) };
  assert.equal(week.restart(first), first);
  const third = week.nextWeek({ ...week.nextWeek(first), plan: ["sam", "sam", "sam", null, "sam", "sam", null], lived: true });
  assert.equal(third.round, 3);
  const again = week.restart({ ...third, plan: ["beh", null, null, null, null, "sam", null] });
  assert.deepEqual(again, { ...week.empty(), id: third.id + 1, style: "samota", person: "marek" });
  assert.deepEqual([first.id, week.nextWeek(first).id, third.id], [1, 2, 3]);
  assert.deepEqual(week.startOf(again), start);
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

  // The next week keeps its number and carry, and a week lived earlier does not count for it.
  tab.update(state => week.setPerson(week.setStyle(state, "jakkdy"), "klara"));
  calm.forEach((id, index) => { if (id) tab.update(state => week.assign(state, index, id)); });
  tab.update(week.live);
  storage.writes.length = 0;
  const second = tab.update(week.nextWeek).state;
  assert.equal(second.round, 2);
  assert.deepEqual(planned(storage), second);
  assert.deepEqual(storage.writes, [week.savePrefix + "week"]);
  assert.deepEqual(JSON.parse(storage.getItem(week.savePrefix + "week")), { id: second.id, round: 2, carry: second.carry });
  assert.equal(planned(storage).lived, false);
  tab.update(state => week.assign(state, 6, "sam"));
  assert.equal(planned(storage).plan[6], null);
  tab.update(week.clear);
  assert.deepEqual([planned(storage).round, planned(storage).carry], [2, second.carry]);

  // Without any storage the plan lives in the tab.
  const blocked = week.openPlan(null);
  assert.equal(blocked.update(state => week.choose(state, "samota", "klara")).temporary, true);
  assert.equal(blocked.read().state.style, "samota");
});

test("moving to the next week with a full store keeps the last saved week whole", () => {
  const storage = memoryStorage();
  const tab = week.openPlan(storage);
  tab.update(state => week.choose(state, "jakkdy", "klara"));
  calm.forEach((id, index) => { if (id) tab.update(state => week.assign(state, index, id)); });
  const first = tab.update(week.live).state;
  storage.full = true;
  const moved = tab.update(week.nextWeek);
  assert.deepEqual([moved.state.round, moved.state.plan, moved.temporary], [2, days.map(() => null), true]);
  // After a reload the first week comes back as it was, lived, with its plan.
  assert.deepEqual(planned(storage), first);
  // Once there is space, the next change saves the new week in one piece.
  storage.full = false;
  const saved = tab.update(state => week.assign(state, 0, "joga"));
  assert.equal(saved.temporary, false);
  const reloaded = planned(storage);
  assert.deepEqual([reloaded.round, reloaded.carry, reloaded.plan[0]], [2, moved.state.carry, "joga"]);
  assert.deepEqual(week.startOf(reloaded), week.startOf(moved.state));
});

test("a week from the previous version moves over once, still lived, and its old tab cannot touch it", () => {
  const storage = memoryStorage();
  const old = (field, value) => storage.setItem(week.legacyPrefix + field, value);
  old("style", "samota");
  old("person", "marek");
  calm.forEach((id, index) => { if (id) old(`day.${index}`, id); });
  old("lived", ["samota", "marek", ...calm.map(id => id || "-")].join("|"));
  storage.writes.length = 0;
  const tab = week.openPlan(storage);
  const moved = tab.read();
  assert.deepEqual([moved.state.style, moved.state.person, moved.state.plan, moved.state.lived, moved.temporary],
    ["samota", "marek", calm, true, false]);
  assert.ok(storage.writes.every(key => key.startsWith(week.savePrefix)));
  assert.equal(storage.writes.at(-1), week.savePrefix + "week");
  // The old version keeps its own keys. What it writes later stays there.
  old("day.0", "beh");
  old("person", "jana");
  assert.deepEqual(planned(storage), moved.state);
  assert.equal(week.openPlan(storage).read().state.plan[0], "sam");
  // A plan changed after it was lived is not lived after the move either.
  const other = memoryStorage();
  other.setItem(week.legacyPrefix + "style", "jakkdy");
  other.setItem(week.legacyPrefix + "person", "klara");
  calm.forEach((id, index) => { if (id) other.setItem(week.legacyPrefix + `day.${index}`, index === 0 ? "beh" : id); });
  other.setItem(week.legacyPrefix + "lived", ["jakkdy", "klara", ...calm.map(id => id || "-")].join("|"));
  assert.equal(planned(other).lived, false);
  assert.equal(planned(other).plan[0], "beh");
  // Nothing to move writes nothing.
  const fresh = memoryStorage();
  week.openPlan(fresh);
  assert.deepEqual(fresh.writes, []);
});

test("a move that does not fit is tried again on the next visit", () => {
  const storage = memoryStorage();
  storage.setItem(week.legacyPrefix + "style", "lide");
  storage.setItem(week.legacyPrefix + "person", "jana");
  storage.setItem(week.legacyPrefix + "day.0", "keramika");
  storage.full = true;
  const tab = week.openPlan(storage);
  assert.deepEqual([tab.read().state.plan[0], tab.read().temporary], ["keramika", true]);
  assert.equal(storage.getItem(week.savePrefix + "week"), null);
  storage.full = false;
  const later = week.openPlan(storage).read();
  assert.deepEqual([later.state.style, later.state.person, later.state.plan[0], later.temporary], ["lide", "jana", "keramika", false]);
  assert.notEqual(storage.getItem(week.savePrefix + "week"), null);
});

test("every week the game can reach is read back, however long it runs", () => {
  const storage = memoryStorage();
  const tab = week.openPlan(storage);
  tab.update(state => week.choose(state, "jakkdy", "marek"));
  let last = null;
  for (let round = 1; round <= 160; round++) {
    for (const index of week.freeDays(round)) tab.update(state => week.assign(state, index, "prescas"));
    last = tab.update(week.live).state;
    assert.deepEqual([last.round, last.lived], [round, true]);
    assert.deepEqual(planned(storage), last);
    tab.update(week.nextWeek);
  }
  const after = planned(storage);
  assert.equal(after.round, 161);
  assert.ok(after.carry.money > 1000000, String(after.carry.money));
  assert.deepEqual(after.carry, week.nextWeek(last).carry);
});

test("a mood carried low from last week is not blamed on an empty battery", () => {
  const first = week.restore(lived(["prescas", "prescas", "prescas", null, "prescas", null, "sam"]));
  const second = week.nextWeek(first);
  assert.ok(second.carry.mood < 40, String(second.carry.mood));
  const result = week.outcome({ ...second, plan: ["sam", "sam", "sam", null, "sam", "sam", null], lived: true });
  assert.ok(!result.evenings.some(item => item.drained));
  assert.equal(result.verdict.title, "Baterka vydržela, pohoda ne");
  assert.match(result.verdict.lead, /od pondělí/);
  assert.doesNotMatch(result.verdict.lead, /Baterka došla/);
});

test("the date a Thursday became is kept with its week and its person in every tab", () => {
  const storage = memoryStorage();
  const one = week.openPlan(storage);
  const two = week.openPlan(storage);
  one.update(state => week.choose(state, "jakkdy", "klara"));
  calm.forEach((id, index) => { if (id) one.update(state => week.assign(state, index, id)); });
  one.update(week.live);
  // Nobody started the date yet.
  assert.equal(two.read().state.thursday, null);
  one.update(state => week.setThursday(state, "prvni"));
  assert.equal(storage.getItem(week.savePrefix + "thursday"), "1:klara:prvni");
  assert.equal(two.read().state.thursday, "prvni");
  // Starting it again with the same kind writes nothing, and a lived week stays lived.
  storage.writes.length = 0;
  const same = one.update(state => week.setThursday(state, "prvni")).state;
  assert.deepEqual(storage.writes, []);
  assert.equal(same.lived, true);
  assert.equal(week.setThursday(same, "kavarna"), same);
  assert.equal(week.setThursday(week.empty(), "prvni").thursday, null);
  // The next week, another person or starting over leave it behind, without writing the old key again.
  storage.writes.length = 0;
  const next = one.update(week.nextWeek).state;
  assert.deepEqual([next.thursday, storage.writes], [null, [week.savePrefix + "week"]]);
  one.update(state => week.setThursday(state, "druhe"));
  assert.equal(storage.getItem(week.savePrefix + "thursday"), "2:klara:druhe");
  // Choosing someone else for Thursday forgets which date the old one became.
  assert.equal(one.update(state => week.setPerson(state, "marek")).state.thursday, null);
  assert.equal(two.read().state.thursday, null);
  one.update(state => week.setPerson(state, "klara"));
  assert.equal(two.read().state.thursday, null);
  assert.equal(one.update(week.restart).state.thursday, null);
  for (const raw of ["2:klara:jinde", "2:jana:druhe", "1:klara:druhe", 7]) {
    assert.equal(week.restore({ id: 2, person: "klara", thursday: raw }).thursday, null);
  }
});
