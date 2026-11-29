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

test("a reply that agrees to meet again never ends with a no", () => {
  for (const situation of situations) {
    for (const moves of paths(situation)) {
      const last = situation.moments[2].options[moves[2]];
      if (last.agrees) assert.notEqual(daily.outcome(situation, moves), situation.outcomes.low, `${situation.id} ${moves}`);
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
      const dare = daily.ending(situation, moves) === "high" ? "Zvládneš to taky?" : "Zvládneš to líp?";
      assert.equal(lines[2], `${daily.outcome(situation, moves)}. ${dare}`);
      assert.equal(lines[3], daily.address);
      for (const moment of situation.moments) {
        for (const option of Object.values(moment.options)) {
          assert.ok(!text.includes(option.label) && !text.includes(option.line), option.label);
        }
      }
    }
  }
});
