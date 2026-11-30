const test = require("node:test");
const assert = require("node:assert/strict");
const story = require("../game/story.js");
const { open, catalog, partners } = require("../game/journal.js");

const {
  people, seconds, meetings, city, tones, meters, baseline, wall, moments, momentsOf, dateKey, fromWeek, isMeeting, intentsAt,
  restoreRun, exchange, opening, rating, standing, verdict, agreed, acceptsInvite
} = story;
const viktor = meetings.find(person => person.id === "viktor");
const play = (...moves) => moves.map(([intent, tone]) => ({ intent, tone }));

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value))
  };
}

function* paths(person) {
  const options = momentsOf(person).map((_, index) => Object.keys(intentsAt(index, undefined, person))
    .flatMap(intent => Object.keys(tones).map(tone => ({ intent, tone }))));
  for (const first of options[0]) {
    for (const second of options[1]) {
      for (const third of options[2]) yield [first, second, third];
    }
  }
}

const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;

test("every place on the map has someone to meet, and every walk and meeting has its place", () => {
  const ids = city.map(place => place.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes("lahudka"));
  for (const place of city) {
    for (const field of ["name", "district", "label", "start"]) assert.ok(place[field].trim(), `${place.id} ${field}`);
    // Inside the drawing, with room for the pin.
    assert.ok(place.x >= 30 && place.x <= 370 && place.y >= 30 && place.y <= 410, place.id);
  }
  const away = [...seconds, ...meetings];
  for (const person of away) assert.ok(ids.includes(person.spot), `${dateKey(person)} has no place`);
  // What the map says about them: a walk's invitation, or what someone met in the city is doing there.
  for (const person of seconds) assert.ok(person.message.trim());
  for (const person of meetings) assert.ok(person.seen.trim() && !person.message);
  // The café holds the first dates; each other place has exactly one walk or meeting.
  for (const place of city.filter(item => item.id !== "lahudka")) {
    assert.equal(away.filter(person => person.spot === place.id).length, 1, place.id);
  }
  assert.ok(people.every(person => !person.spot));
});

test("the meeting at the climbing gym has its own three moments and is kept on its own", () => {
  assert.ok(isMeeting(viktor));
  assert.equal(momentsOf(viktor), wall);
  assert.notEqual(wall, moments);
  assert.equal(dateKey(viktor), "viktor.stena");
  assert.ok(partners.includes(viktor));
  assert.ok(!people.includes(viktor));
  const moves = play(["ask", "warm"], ["praise", "playful"]);
  assert.deepEqual(restoreRun({ moves, showReply: true }, viktor), { moves, showReply: true });
  // Moves from the café do not belong here, and the café cannot take the gym's moves.
  assert.deepEqual(restoreRun({ moves: play(["ask", "warm"], ["pause", "warm"]), showReply: false }, viktor),
    { moves: [], showReply: false });
  assert.deepEqual(restoreRun({ moves: play(["advise", "warm"]), showReply: true }, people[0]), { moves: [], showReply: false });
});

test("nobody comes to the gym from the week, so the meeting never starts tired", () => {
  assert.equal(fromWeek(viktor), false);
  assert.ok([...people, ...seconds].every(fromWeek));
  const run = restoreRun({ moves: [], showReply: false, arrival: 10, week: { id: 2, round: 2 } }, viktor);
  assert.deepEqual(run, { moves: [], showReply: false });
  assert.deepEqual(Object.keys(intentsAt(0, 10, viktor)), ["advise", "ask"]);
  assert.equal(exchange(viktor, 0, { intent: "ask", tone: "warm" }, 10).fatigue, null);
  const items = catalog.filter(item => item.person === viktor);
  // Six intentions with two tones on three moments, nothing tired and nothing to admit.
  assert.equal(items.length, 3 * 2 * 2);
  assert.ok(items.every(item => item.key.startsWith("viktor.stena.") && item.tired === null && item.intent !== "admit"));
});

test("at the gym, asking beats advice nobody asked for and praise beats talk about work", () => {
  const all = [...paths(viktor)];
  const ratings = all.map(moves => rating(viktor, moves));
  const mean = (index, intent) => average(all.filter(moves => moves[index].intent === intent).map(moves => rating(viktor, moves)));
  assert.ok(mean(0, "ask") > mean(0, "advise"));
  assert.ok(mean(1, "praise") > mean(1, "work"));
  assert.ok(mean(2, "invite") > mean(2, "goodbye"));
  // The meeting can go badly or very well, and every reading stays on the 0 to 100 scale.
  assert.equal(Math.min(...ratings), 4);
  assert.equal(Math.max(...ratings), 9);
  assert.equal(rating(viktor, play(["ask", "warm"], ["praise", "warm"], ["invite", "playful"])), 9);
  assert.equal(rating(viktor, play(["advise", "warm"], ["work", "warm"], ["goodbye", "warm"])), 4);
  for (const moves of all) {
    for (const value of Object.values(standing(viktor, moves))) assert.ok(value >= 0 && value <= 100);
  }
  assert.deepEqual(standing(viktor, []), Object.fromEntries(meters.map(meter => [meter.id, baseline])));
  // Viktor weighs the meters in his own way.
  const profile = person => JSON.stringify(meters.map(meter => person.weights[meter.id]));
  assert.ok(people.every(person => profile(person) !== profile(viktor)));
});

test("advice is the same card whether it was given or held back, and each answer says what Viktor noticed", () => {
  for (const tone of Object.keys(tones)) {
    assert.equal(exchange(viktor, 0, { intent: "advise", tone }).insight, "rada");
    assert.equal(exchange(viktor, 0, { intent: "ask", tone }).insight, "rada");
    assert.equal(exchange(viktor, 1, { intent: "praise", tone }).insight, "pochvala");
    assert.equal(exchange(viktor, 1, { intent: "work", tone }).insight, "odpocinek");
  }
  const advice = exchange(viktor, 0, { intent: "advise", tone: "warm" });
  assert.ok(advice.effects.understanding < 0);
  assert.match(advice.saw, /radíš/);
});

test("the question about work asks about work in both tones", () => {
  for (const tone of Object.keys(tones)) assert.match(wall[1].intents.work[tone], /živíš/);
});

test("the goodbye at the lockers remembers what happened on the mat", () => {
  const praised = opening(viktor, 2, play(["ask", "warm"], ["praise", "warm"]));
  const asked = opening(viktor, 2, play(["ask", "warm"], ["work", "warm"]));
  assert.notEqual(praised, asked);
  assert.match(praised, /pochval/);
  assert.match(asked, /práci/);
});

test("Viktor's yes at the lockers does not open a walk, and the journal keeps the meeting apart", () => {
  const shared = memoryStorage();
  const journal = open(shared);
  const moves = play(["ask", "playful"], ["praise", "warm"], ["invite", "warm"]);
  assert.equal(acceptsInvite(viktor), false);
  assert.equal(agreed(viktor, { moves, showReply: false }), false);
  assert.equal(verdict(viktor, { moves, showReply: false, guess: 5 }).declined, false);
  const run = { moves, showReply: false, guessing: true };
  assert.ok(journal.finishGuess(viktor, run, 5));
  const actual = rating(viktor, moves);
  assert.equal(shared.getItem("klapne-to.cafe.v1.guess.viktor.stena"), `5:${actual}`);
  const recap = journal.openRecap(viktor, run);
  assert.equal(recap.agreed, false);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.viktor"), null);
  assert.deepEqual([...recap.fresh], ["rada", "pochvala", "zajem", "liking-gap"]);
  journal.saveNote("viktor.stena.1.praise.warm");
  const again = open(shared);
  assert.ok(again.saved.has("viktor.stena.1.praise.warm"));
  assert.deepEqual(again.guesses.get("viktor.stena"), { guess: 5, actual });
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.viktor.stena", "6:8"));
  assert.equal(journal.receive("klapne-to.cafe.v1.guess.viktor", "6:8"), false);
  assert.equal(journal.receive("klapne-to.cafe.v1.second.viktor", "1"), false);
});
