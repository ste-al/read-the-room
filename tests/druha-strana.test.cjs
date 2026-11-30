const test = require("node:test");
const assert = require("node:assert/strict");
const { people, newcomers, seconds, meetings, moments, momentsOf, tones, meters, baseline, insights, exchange, standing, verdict } = require("../game/story.js");
const { situations } = require("../game/daily.js");
const week = require("../game/week.js");

const meterIds = meters.map(meter => meter.id).sort();
const choicesOf = person => momentsOf(person).map(moment => Object.keys(moment.intents).flatMap(intent =>
  Object.keys(tones).map(tone => ({ intent, tone }))
));
const choices = choicesOf(people[0]);

test("every reaction says what the person noticed, how the meters moved and what it teaches", () => {
  // The café with everyone, also those met in the city, the walk with whoever has one, and the meetings.
  for (const person of [...people, ...newcomers, ...seconds, ...meetings]) {
    assert.ok(["f", "m"].includes(person.gender));
    assert.ok(person.withName.trim() && person.values.trim());
    for (const [index, moves] of choicesOf(person).entries()) {
      for (const move of moves) {
        const result = exchange(person, index, move);
        assert.equal(typeof result.saw, "string");
        assert.ok(result.saw.trim());
        assert.ok(Object.hasOwn(insights, result.insight), result.insight);
        const shifts = Object.entries(result.effects);
        assert.ok(shifts.length > 0);
        for (const [id, delta] of shifts) {
          assert.ok(meterIds.includes(id), id);
          assert.ok(Number.isInteger(delta) && delta !== 0 && Math.abs(delta) <= 15, `${id} ${delta}`);
        }
      }
    }
  }
});

test("every insight can be found on a date, at a meeting, in Situace dne, in the week or on the way home and says where it comes from", () => {
  const used = new Set();
  for (const person of [...people, ...newcomers, ...seconds, ...meetings]) {
    for (const scene of person.scenes) {
      for (const answer of Object.values(scene.answers)) used.add(answer.insight);
      // Admitting tiredness on a date that starts from a tired week.
      if (scene.admit) used.add(scene.admit.insight);
    }
  }
  for (const situation of situations) {
    for (const moment of situation.moments) {
      for (const option of Object.values(moment.options)) used.add(option.insight);
    }
  }
  // The liking gap needs the player's own guess, so no moment hands it out.
  assert.ok(!used.has("liking-gap"));
  const klara = people.find(person => person.id === "klara");
  const quiet = [{ intent: "ask", tone: "warm" }, { intent: "pause", tone: "warm" }, { intent: "invite", tone: "warm" }];
  used.add(verdict(klara, { moves: quiet, showReply: false, guess: 5 }).insight);
  // A lived week hands out one card: a calm week one, an overloaded week the other.
  for (const plan of [["sam", "lezeni", "spanek", null, "deskovky", null, "sam"],
    ["lezeni", "deskovky", "keramika", null, "deskovky", null, "lezeni"]]) {
    used.add(week.outcome({ style: "jakkdy", person: "klara", plan, lived: true }).insight);
  }
  // A week that starts tired because of the last one teaches the weekend card.
  const drained = week.nextWeek(week.restore({ style: "jakkdy", person: "klara", lived: true,
    plan: ["lezeni", "deskovky", "keramika", null, "deskovky", null, "lezeni"] }));
  used.add(week.outcome({ ...drained, plan: ["sam", "sam", "spanek", null, "deskovky", "sam", null], lived: true }).insight);
  assert.deepEqual([...used].sort(), Object.keys(insights).sort());
  for (const item of Object.values(insights)) {
    for (const field of ["category", "title", "text", "tip"]) assert.ok(item[field].trim(), field);
    assert.ok(item.source.label.trim());
    if (item.source.url) assert.match(item.source.url, /^https:\/\//);
  }
});

test("Marek notices a request for a headline only in the playful version of the question", () => {
  const marek = people.find(person => person.id === "marek");
  const warm = exchange(marek, 0, { intent: "ask", tone: "warm" });
  const playful = exchange(marek, 0, { intent: "ask", tone: "playful" });
  assert.match(playful.saw, /titulk/);
  assert.doesNotMatch(warm.saw, /titulk/);
  assert.notEqual(playful.note, warm.note);
  assert.ok(playful.effects.comfort < 0 && warm.effects.comfort > 0);
});

test("Jana's new topic unlocks the topic-switch card in both tones", () => {
  const jana = people.find(person => person.id === "jana");
  for (const tone of Object.keys(tones)) {
    assert.equal(exchange(jana, 1, { intent: "change", tone }).insight, "navazuj");
  }
});

test("when the tones move a meter in opposite directions, the explanation follows the tone", () => {
  for (const person of [...people, ...newcomers, ...meetings]) {
    for (const [index, scene] of person.scenes.entries()) {
      for (const intent of Object.keys(scene.answers)) {
        const warm = exchange(person, index, { intent, tone: "warm" });
        const playful = exchange(person, index, { intent, tone: "playful" });
        const opposite = meters.some(({ id }) => {
          const a = warm.effects[id] || 0;
          const b = playful.effects[id] || 0;
          return (a < 0 && b >= 0) || (b < 0 && a >= 0);
        });
        if (opposite) {
          assert.notEqual(warm.note, playful.note, `${person.id} ${index} ${intent}: note`);
          assert.notEqual(warm.saw, playful.saw, `${person.id} ${index} ${intent}: saw`);
        }
      }
    }
  }
});

test("each person weighs the five meters differently", () => {
  const profiles = people.map(person => {
    assert.deepEqual(Object.keys(person.weights).sort(), meterIds);
    return JSON.stringify(meters.map(meter => person.weights[meter.id]));
  });
  assert.equal(new Set(profiles).size, people.length);
});

test("the meters stay on the 0 to 100 scale for every possible date", () => {
  for (const person of people) {
    assert.deepEqual(standing(person, []), Object.fromEntries(meterIds.map(id => [id, baseline])));
    for (const first of choices[0]) {
      for (const second of choices[1]) {
        for (const third of choices[2]) {
          const values = standing(person, [first, second, third]);
          assert.deepEqual(Object.keys(values).sort(), meterIds);
          for (const value of Object.values(values)) assert.ok(value >= 0 && value <= 100);
        }
      }
    }
  }
});

test("the meters add up the moments that were actually played", () => {
  const klara = people.find(person => person.id === "klara");
  const moves = [{ intent: "ask", tone: "warm" }, { intent: "pause", tone: "warm" }];
  const values = standing(klara, moves);
  assert.equal(values.comfort, baseline + 6 + 12);
  assert.equal(values.understanding, baseline + 8);
  assert.equal(values.trust, baseline + 4);
  assert.equal(values.fun, baseline);
});

test("a spoken no stays a no in the Other Side", () => {
  const jana = people.find(person => person.id === "jana");
  for (const tone of Object.keys(tones)) {
    const result = exchange(jana, 2, { intent: "invite", tone });
    assert.equal(result.insight, "ne");
    assert.match(result.reply, /nechci|nepřeju/);
    assert.doesNotMatch(result.thought, /vlastně chci|možná příště/i);
  }
});
