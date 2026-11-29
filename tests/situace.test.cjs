const test = require("node:test");
const assert = require("node:assert/strict");
const { meters, insights, people } = require("../game/story.js");
const daily = require("../game/daily.js");

const { situations } = daily;
const meterIds = meters.map(meter => meter.id).sort();
const filled = value => typeof value === "string" && value.trim().length > 0;

// Every way through a situation: one option in each of the three moments.
function paths(situation) {
  const [first, second, third] = situation.moments.map(moment => Object.keys(moment.options));
  return first.flatMap(a => second.flatMap(b => third.map(c => [a, b, c])));
}

test("every situation has three moments with three complete options", () => {
  const ids = new Set(people.map(person => person.id));
  for (const situation of situations) {
    for (const field of ["id", "title", "setting"]) assert.ok(filled(situation[field]), `${situation.id} ${field}`);
    const { person } = situation;
    assert.ok(!ids.has(person.id) && !ids.has(situation.id), person.id);
    ids.add(person.id).add(situation.id);
    assert.ok(["f", "m"].includes(person.gender));
    assert.ok(person.age >= 18);
    for (const field of ["name", "job", "values"]) assert.ok(filled(person[field]), `${person.id} ${field}`);
    assert.deepEqual(Object.keys(person.weights).sort(), meterIds);
    for (const weight of Object.values(person.weights)) assert.ok(Number.isInteger(weight) && weight > 0);
    for (const band of ["high", "mid", "low"]) assert.ok(filled(situation.outcomes[band]), `${situation.id} ${band}`);
    const agrees = situation.moments[2] && Object.values(situation.moments[2].options).some(option => option.agrees);
    assert.equal(filled(situation.outcomes.agreed), Boolean(agrees), `${situation.id} agreed`);

    assert.equal(situation.moments.length, 3);
    const spoken = new Set();
    for (const moment of situation.moments) {
      for (const field of ["title", "opening", "signal"]) assert.ok(filled(moment[field]), `${situation.id} ${field}`);
      for (const field of ["scene", "speaker"]) assert.ok(moment[field] === undefined || filled(moment[field]));
      const options = Object.values(moment.options);
      assert.equal(options.length, 3);
      assert.equal(new Set(options.map(option => option.label)).size, 3);
      for (const option of options) {
        for (const field of ["label", "line", "reply", "thought", "saw", "note"]) {
          assert.ok(filled(option[field]), `${situation.id} ${option.label} ${field}`);
        }
        for (const field of ["line", "reply", "thought"]) {
          assert.ok(!spoken.has(option[field]), option[field]);
          spoken.add(option[field]);
        }
        assert.ok(option.speaker === undefined || filled(option.speaker));
        assert.ok(Object.hasOwn(insights, option.insight), option.insight);
        const shifts = Object.entries(option.effects);
        assert.ok(shifts.length > 0);
        for (const [id, delta] of shifts) {
          assert.ok(meterIds.includes(id), id);
          assert.ok(Number.isInteger(delta) && delta !== 0 && Math.abs(delta) <= 15, `${id} ${delta}`);
        }
      }
    }
  }
});

test("every moment has a move that works and one that does not, and every ending can happen", () => {
  for (const situation of situations) {
    situation.moments.forEach((moment, index) => {
      const landed = Object.keys(moment.options).map(option => daily.landing(situation, index, option));
      assert.ok(landed.includes("good"), `${situation.id} ${index}`);
      assert.ok(landed.some(kind => kind !== "good"), `${situation.id} ${index}`);
    });
    const endings = new Set(paths(situation).map(moves => daily.outcome(situation, moves)));
    assert.deepEqual([...endings].sort(), Object.values(situation.outcomes).sort(), situation.id);
  }
});

test("the best move does not always come first", () => {
  const positions = [0, 0, 0];
  let moments = 0;
  for (const situation of situations) {
    situation.moments.forEach((moment, index) => {
      const order = daily.order(situation, index);
      assert.deepEqual([...order].sort(), Object.keys(moment.options).sort());
      positions[order.findIndex(option => daily.landing(situation, index, option) === "good")] += 1;
      moments += 1;
    });
  }
  assert.ok(positions[0] <= moments / 2, String(positions));
  assert.ok(positions.every(count => count > 0), String(positions));
});

test("a meeting the person has just agreed to is how the situation ends", () => {
  // The last moves that agree to meet, named one by one, so a lost or a new agreement shows up here.
  const agreeing = situations.flatMap(situation => Object.entries(situation.moments[2].options)
    .filter(([, option]) => option.agrees).map(([id]) => `${situation.id}/${id}`));
  assert.deepEqual(agreeing, ["hlasovka/farma", "mama/pozvat", "spenat/pujcit", "svatba/cislo",
    "poletech/ctvrtek", "pise/patek", "tramvaj/dilna"]);
  // Each of them ends that way whichever two moves came before it, and no other last move does.
  for (const situation of situations) {
    for (const moves of paths(situation)) {
      const agreed = agreeing.includes(`${situation.id}/${moves[2]}`);
      assert.equal(daily.ending(situation, moves) === "agreed", agreed, `${situation.id} ${moves}`);
      if (agreed) assert.equal(daily.shareLine(situation, moves), `${situation.outcomes.agreed}. Zvládneš to taky?`);
    }
  }
});

test("each day has one situation for everyone, and the situations take turns", () => {
  assert.equal(daily.forDay(daily.first).number, 1);
  // A clock set before the first day still shows the first situation.
  assert.equal(daily.forDay("2026-01-01").number, 1);
  const days = Array.from({ length: situations.length * 2 }, (_, i) => {
    const date = new Date(2026, 10, 29 + i, 12);
    return daily.forDay(daily.dayKey(date));
  });
  days.forEach((day, i) => {
    assert.equal(day.number, i + 1);
    assert.equal(day.situation, situations[i % situations.length]);
  });
  // Every number has its own day, so a link can name the situation it came from.
  for (const number of [1, 2, 5, 6, 33, 400]) {
    const day = daily.forNumber(number);
    assert.equal(daily.forDay(day.key).number, number);
    assert.equal(day.situation, situations[(number - 1) % situations.length]);
  }
  // The local calendar day counts, also across a change to summer time.
  assert.equal(daily.dayKey(new Date(2027, 2, 27, 23, 59)), "2027-03-27");
  assert.equal(daily.forDay("2027-03-29").number - daily.forDay("2027-03-28").number, 1);
  assert.equal(daily.forDay("2027-10-31").number - daily.forDay("2027-10-30").number, 1);
});

test("a damaged save starts today's situation again", () => {
  const [situation] = situations;
  const ids = situation.moments.map(moment => Object.keys(moment.options)[0]);
  assert.deepEqual(daily.restore(situation, { moves: ids, showReply: false }), { moves: ids, showReply: false });
  assert.deepEqual(daily.restore(situation, { moves: ids.slice(0, 1), showReply: true }), { moves: ids.slice(0, 1), showReply: true });
  for (const raw of [
    null, {}, "x", { moves: [], showReply: true },
    { moves: ids.slice(0, 1), showReply: "yes" },
    { moves: ["__proto__"], showReply: false },
    { moves: ["constructor"], showReply: true },
    { moves: [ids[1]], showReply: false },
    { moves: [...ids, ids[0]], showReply: false },
    { moves: [1], showReply: false }
  ]) {
    assert.deepEqual(daily.restore(situation, raw), { moves: [], showReply: false });
  }
});

test("the shared result shows how the moves landed, not which moves they were", () => {
  for (const situation of situations) {
    const number = situations.indexOf(situation) + 1;
    for (const moves of paths(situation)) {
      const text = daily.shareText({ number, situation }, moves);
      const lines = text.split("\n");
      assert.equal(lines[0], `Klapne to? · Situace dne č. ${number}`);
      assert.match(lines[1], /^(🟩|🟨|🟥){3}$/u);
      const dare = ["agreed", "high"].includes(daily.ending(situation, moves)) ? "Zvládneš to taky?" : "Zvládneš to líp?";
      assert.equal(lines[2], `${daily.outcome(situation, moves)}. ${dare}`);
      assert.equal(lines[3], `https://ste-al.github.io/read-the-room/#situace/${number}?scena=${situation.id}`);
      for (const moment of situation.moments) {
        for (const option of Object.values(moment.options)) {
          assert.ok(!text.includes(option.label) && !text.includes(option.line), option.label);
        }
      }
    }
  }
});

test("two tabs that send different moves at once keep the move that was saved first", () => {
  const [situation] = situations;
  const start = { moves: [], showReply: false };
  // Both tabs show the first moment. The second tab's move reaches storage first.
  const second = daily.step(situation, start, start, "zapirat");
  assert.deepEqual(second, { run: { moves: ["zapirat"], showReply: true }, written: true });
  const first = daily.step(situation, second.run, start, "priznat");
  assert.deepEqual(first, { run: { moves: ["zapirat"], showReply: true }, written: false });
  // A tab still showing an older reply cannot go on and overwrite the saved move.
  const stale = { moves: ["priznat"], showReply: true };
  assert.equal(daily.step(situation, second.run, stale).written, false);
  const onward = daily.step(situation, second.run, second.run);
  assert.deepEqual(onward, { run: { moves: ["zapirat"], showReply: false }, written: true });
  // Moves that do not fit the moment are not written either.
  for (const option of ["priznat", "prochazka", "__proto__", 7]) {
    assert.equal(daily.step(situation, onward.run, onward.run, option).written, false);
  }
  assert.equal(daily.step(situation, onward.run, onward.run).written, false);
});

test("a saved day goes on with the situation it was started with", () => {
  const find = id => situations.find(situation => situation.id === id);
  const day = daily.forNumber(6);
  assert.equal(day.situation.id, "spenat");
  // Saves name no situation from the time when five situations took turns. Day 6 was Ondřej's then.
  const legacy = { moves: ["priznat", "predstavit"], showReply: true };
  assert.deepEqual(daily.resolve(day, legacy), { day: { ...day, situation: find("kamaradka") }, run: legacy });
  // A save names its situation now, and the name wins over the day's turn.
  const named = { situation: "svatba", moves: ["pomoct"], showReply: false };
  assert.deepEqual(daily.resolve(day, named), { day: { ...day, situation: find("svatba") }, run: { moves: ["pomoct"], showReply: false } });
  // The first five days had the same situations in both turns.
  const first = daily.forNumber(1);
  assert.deepEqual(daily.resolve(first, legacy), { day: first, run: legacy });
  // A day without a save, or with one that fits no situation, starts the day's own situation.
  const empty = { moves: [], showReply: false };
  for (const raw of [null, {}, { moves: ["priznat"], showReply: "yes" },
    { situation: "svatba", moves: ["priznat"], showReply: false }, { situation: "nikdo", moves: ["priznat"], showReply: false }]) {
    assert.deepEqual(daily.resolve(day, raw), { day, run: empty });
  }
});

test("saved days stay for a week, so another tab can still finish one after midnight", () => {
  const keys = ["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-28", "2026-11-29", "2026-11-30", "nonsense"];
  assert.deepEqual(daily.older(keys, "2026-11-29"), ["2026-11-20", "2026-11-21"]);
  // A tab that opens the next day keeps yesterday's progress for a tab still playing it.
  assert.deepEqual(daily.older(["2026-11-29"], "2026-11-30"), []);
  // After the clock went back a day, the later day keeps its progress too.
  assert.deepEqual(daily.older(["2026-11-30"], "2026-11-29"), []);
  // The week counts across the end of a month.
  assert.deepEqual(daily.older(["2026-11-30", "2026-12-01"], "2026-12-08"), ["2026-11-30"]);
});

// Reads still succeed when the browser has no space for another write.
function limitedStorage() {
  const values = new Map();
  return {
    full: false,
    getItem: key => values.get(key) ?? null,
    clear: () => values.clear(),
    setItem(key, value) {
      if (this.full) throw new Error("QuotaExceededError");
      values.set(key, value);
    }
  };
}

test("a full store lets a tab play on and save every move when space returns", () => {
  const day = daily.forNumber(1);
  const storage = limitedStorage();
  const tab = daily.openSaves(storage);
  const reload = () => daily.openSaves(storage).read(day).run;
  storage.full = true;
  tab.advance(day, tab.read(day).run, "priznat");
  assert.ok(tab.read(day).temporary);
  assert.deepEqual(tab.read(day).run, { moves: ["priznat"], showReply: true });
  assert.deepEqual(reload().moves, []);
  storage.full = false;
  tab.advance(day, tab.read(day).run);
  assert.equal(tab.read(day).temporary, false);
  assert.deepEqual(reload(), { moves: ["priznat"], showReply: false });

  storage.full = true;
  tab.advance(day, tab.read(day).run, "predstavit");
  tab.read(daily.forNumber(2));
  tab.advance(day, tab.read(day).run);
  tab.advance(day, tab.read(day).run, "prochazka");
  assert.deepEqual(reload().moves, ["priznat"]);
  storage.full = false;
  tab.advance(day, tab.read(day).run);
  assert.deepEqual(reload(), { moves: ["priznat", "predstavit", "prochazka"], showReply: false });
});

test("a tab with unsaved moves respects a peer's new save and a cleared store", () => {
  const day = daily.forNumber(1);
  const storage = limitedStorage();
  const a = daily.openSaves(storage), b = daily.openSaves(storage);
  storage.full = true;
  a.advance(day, a.read(day).run, "priznat");
  const unsaved = a.read(day).run;
  storage.full = false;
  b.advance(day, b.read(day).run, "zapirat");
  a.advance(day, unsaved);
  assert.deepEqual(a.read(day).run, { moves: ["zapirat"], showReply: true });
  assert.equal(a.read(day).temporary, false);
  assert.deepEqual(b.read(day).run, a.read(day).run);

  // An earlier removal arrives after the peer's save and this tab's next move.
  storage.full = true;
  a.advance(day, a.read(day).run);
  a.forget(day.key);
  assert.deepEqual(a.read(day).run, { moves: ["zapirat"], showReply: false });

  const tomorrow = daily.forNumber(2);
  a.advance(tomorrow, a.read(tomorrow).run, "priznat");
  storage.clear();
  a.forget(null);
  assert.deepEqual(a.read(day).run.moves, []);
  assert.deepEqual(a.read(tomorrow).run.moves, []);
});

test("a shared number can open its original scene and preserves a recipient's existing game", () => {
  const today = daily.forNumber(6);
  const original = daily.forNumber(6, "kamaradka");
  assert.equal(original.situation.person.name, "Ondřej");
  assert.equal(today.situation.person.name, "Eva");
  assert.equal(daily.forNumber(6, "svatba").situation, today.situation);
  assert.equal(daily.forNumber(6, "unknown").situation, today.situation);
  assert.match(daily.shareText(original, ["priznat", "predstavit", "prochazka"]), /#situace\/6\?scena=kamaradka$/);
  const tab = daily.openSaves(limitedStorage());
  assert.equal(tab.read(original).day.situation, original.situation);
  assert.equal(tab.read(today).day.situation, today.situation);
  tab.advance(today, tab.read(today).run, "rict");
  assert.equal(tab.read(original).day.situation, today.situation);
  assert.deepEqual(tab.read(original).run, { moves: ["rict"], showReply: true });
  tab.advance(original, tab.read(original).run);
  assert.ok(tab.read(today).run.showReply);
});
