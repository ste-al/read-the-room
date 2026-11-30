const test = require("node:test");
const assert = require("node:assert/strict");
const story = require("../game/story.js");
const { open, catalog } = require("../game/journal.js");
const week = require("../game/week.js");

const { people, moments, tones, meters, admit, fatigue, tiredness, intentsAt, exchange, restoreRun, standing, tally, rating } = story;
const toneIds = Object.keys(tones);
const options = (index, arrival) => Object.keys(intentsAt(index, arrival)).flatMap(intent => toneIds.map(tone => ({ intent, tone })));

function* paths(arrival) {
  for (const first of options(0, arrival)) {
    for (const second of options(1, arrival)) {
      for (const third of options(2, arrival)) yield [first, second, third];
    }
  }
}

const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;

test("a date from the week keeps the battery it started with, and only a tired one can admit it", () => {
  // A date from the week belongs to its week. One started before weeks had numbers belongs to the first.
  assert.deepEqual(restoreRun({ moves: [], showReply: false, arrival: 18, week: { id: 4, round: 2 } }),
    { moves: [], showReply: false, arrival: 18, week: { id: 4, round: 2 } });
  assert.deepEqual(restoreRun({ moves: [], showReply: false, arrival: 18 }), { moves: [], showReply: false, arrival: 18, week: { id: 1, round: 1 } });
  for (const week of [null, "2", { id: 0, round: 1 }, { id: 2, round: 1.5 }, { id: 2 }]) {
    assert.deepEqual(restoreRun({ moves: [], showReply: false, arrival: 18, week }).week, { id: 1, round: 1 });
  }
  assert.deepEqual(restoreRun({ moves: [], showReply: false, week: { id: 4, round: 2 } }), { moves: [], showReply: false });
  for (const arrival of [-1, 101, 2.5, "18", null]) {
    assert.deepEqual(restoreRun({ moves: [], showReply: false, arrival }), { moves: [], showReply: false });
  }
  const admitted = { moves: [{ intent: "admit", tone: "warm" }], showReply: true };
  for (const arrival of [0, 24, 25, 39]) assert.equal(restoreRun({ ...admitted, arrival }).moves.length, 1, arrival);
  for (const arrival of [40, 100, undefined]) assert.equal(restoreRun({ ...admitted, arrival }).moves.length, 0, arrival);
  // Only the first moment knows the tiredness.
  const later = { moves: [{ intent: "ask", tone: "warm" }, { intent: "admit", tone: "warm" }], showReply: true, arrival: 10 };
  assert.deepEqual(restoreRun(later), { moves: [], showReply: false });
  for (let battery = 0; battery <= 100; battery++) {
    assert.equal(tiredness(battery), battery < 25 ? "low" : battery < 40 ? "mid" : null);
    // The week's voices read the battery by the same lines.
    assert.equal(week.level(battery), { low: "low", mid: "mid" }[tiredness(battery)] ?? "good");
  }
  assert.equal(tiredness(undefined), null);
});

test("tiredness left unsaid costs the first moment; saying it costs nothing", () => {
  for (const person of people) {
    for (const tone of toneIds) {
      for (const intent of Object.keys(moments[0].intents)) {
        const move = { intent, tone };
        assert.deepEqual(exchange(person, 0, move, 15).fatigue, fatigue.low);
        assert.deepEqual(exchange(person, 0, move, 30).fatigue, fatigue.mid);
        for (const arrival of [40, undefined]) assert.equal(exchange(person, 0, move, arrival).fatigue, null);
        const result = exchange(person, 0, move, 15);
        assert.deepEqual(standing(person, [move], 15), tally([result.effects, fatigue.low]));
        // The line and the answer stay the same; only the cost is added.
        assert.deepEqual({ ...result, fatigue: null }, exchange(person, 0, move));
      }
      assert.equal(exchange(person, 0, { intent: "admit", tone }, 10).fatigue, null);
      for (const index of [1, 2]) {
        for (const move of options(index, 10)) assert.equal(exchange(person, index, move, 10).fatigue, null);
      }
    }
  }
  for (const costs of Object.values(fatigue)) {
    for (const [id, value] of Object.entries(costs)) {
      assert.ok(meters.some(meter => meter.id === id) && value < 0);
    }
  }
});

test("a more tired arrival costs more, by fixed amounts on each side of the lines", () => {
  const klara = people.find(person => person.id === "klara");
  const ask = { intent: "ask", tone: "warm" };
  const cost = arrival => exchange(klara, 0, ask, arrival).fatigue;
  assert.deepEqual(cost(0), { spark: -6, fun: -4, comfort: -2 });
  assert.deepEqual(cost(24), { spark: -6, fun: -4, comfort: -2 });
  assert.deepEqual(cost(25), { spark: -3, fun: -2 });
  assert.deepEqual(cost(39), { spark: -3, fun: -2 });
  assert.equal(cost(40), null);
  // On its own, Klára's warm question adds 6 to comfort and 8 to understanding.
  assert.deepEqual(standing(klara, [ask], 24), { comfort: 54, spark: 44, fun: 46, understanding: 58, trust: 50 });
  assert.deepEqual(standing(klara, [ask], 25), { comfort: 56, spark: 47, fun: 48, understanding: 58, trust: 50 });
  assert.deepEqual(standing(klara, [ask], 40), { comfort: 56, spark: 50, fun: 50, understanding: 58, trust: 50 });
});

test("every person answers an admitted tiredness in both tones, in their own words", () => {
  const seen = new Set();
  for (const person of people) {
    const answer = person.scenes[0].admit;
    assert.equal(answer.insight, "pretvarka");
    for (const field of ["note", "saw"]) assert.ok(answer[field].trim(), person.id + field);
    for (const tone of toneIds) {
      const result = exchange(person, 0, { intent: "admit", tone }, 12);
      assert.equal(result.line, admit[tone]);
      for (const field of ["reply", "thought"]) {
        assert.ok(result[field].trim());
        assert.ok(!seen.has(result[field]), result[field]);
        seen.add(result[field]);
      }
      for (const id of Object.keys(result.effects)) assert.ok(meters.some(meter => meter.id === id));
    }
  }
});

test("every tired date plays to the end, and saying it out loud brings back what tiredness costs", () => {
  for (const person of people) {
    const rested = [...paths(undefined)].map(moves => rating(person, moves));
    for (const arrival of [12, 33]) {
      const admitted = [];
      const unsaid = [];
      for (const moves of paths(arrival)) {
        const value = rating(person, moves, arrival);
        assert.ok(Number.isInteger(value) && value >= 1 && value <= 10);
        const restored = restoreRun(JSON.parse(JSON.stringify({ moves, showReply: false, guess: 5, arrival, week: { id: 3, round: 3 } })));
        assert.deepEqual(restored, { moves, showReply: false, guess: 5, arrival, week: { id: 3, round: 3 } });
        if (moves[0].intent === "admit") admitted.push(value);
        else {
          unsaid.push(value);
          // Tiredness never makes an unsaid evening better.
          assert.ok(value <= rating(person, moves), `${person.id} ${JSON.stringify(moves)}`);
        }
      }
      assert.ok(mean(unsaid) < mean(rested), person.id + arrival);
      assert.ok(mean(admitted) > mean(unsaid), person.id + arrival);
      // Saying it brings the evening back to about where a rested date ends, not above it.
      assert.ok(Math.abs(mean(admitted) - mean(rested)) <= 0.5, `${person.id} ${mean(admitted)} ${mean(rested)}`);
    }
  }
});

test("the journal keeps admitted moments and rates a tired date with its tiredness", () => {
  for (const person of people) {
    for (const tone of toneIds) assert.ok(catalog.some(item => item.key === `${person.id}.0.admit.${tone}`));
  }
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
  const journal = open(storage);
  const jana = people.find(person => person.id === "jana");
  const moves = [{ intent: "share", tone: "playful" }, { intent: "pause", tone: "warm" }, { intent: "invite", tone: "warm" }];
  const run = { moves, showReply: false, guessing: true, arrival: 14 };
  assert.ok(journal.finishGuess(jana, run, 6));
  assert.equal(values.get("klapne-to.cafe.v1.guess.jana"), `6:${rating(jana, moves, 14)}`);
  assert.ok(rating(jana, moves, 14) < rating(jana, moves));
  const { results, fresh } = journal.openRecap(jana, run);
  assert.deepEqual(results[0].fatigue, fatigue.low);
  assert.equal(results[1].fatigue, null);
  assert.ok(!fresh.has("pretvarka"));
  const honest = { ...run, moves: [{ intent: "admit", tone: "warm" }, ...moves.slice(1)], guess: 6 };
  delete honest.guessing;
  assert.ok(journal.openRecap(jana, honest).fresh.has("pretvarka"));
  journal.saveNote("jana.0.admit.warm");
  assert.equal(values.get("klapne-to.cafe.v1.note.jana.0.admit.warm"), "1");
  // A first moment played tired is a moment of its own, saved next to the rested one.
  journal.saveNote("jana.0.ask.playful");
  journal.saveNote("jana.0.ask.playful.low");
  assert.equal(values.get("klapne-to.cafe.v1.note.jana.0.ask.playful.low"), "1");
  assert.deepEqual([...open(storage).saved].sort(), ["jana.0.admit.warm", "jana.0.ask.playful", "jana.0.ask.playful.low"]);
  const item = catalog.find(entry => entry.key === "jana.0.ask.playful.low");
  assert.deepEqual([item.intent, item.tone, item.tired], ["ask", "playful", "low"]);
  for (const key of ["jana.0.admit.warm.low", "jana.1.pause.warm.low", "jana.0.ask.playful.none"]) {
    assert.ok(!catalog.some(entry => entry.key === key), key);
  }
});
