const test = require("node:test");
const assert = require("node:assert/strict");
const story = require("../game/story.js");
const { open, catalog, partners, invitable } = require("../game/journal.js");

const {
  people, newcomers, seconds, meetings, city, kinds, tones, meters, baseline, wall, moments, momentsOf, dateKey, fromWeek,
  isMeeting, firstOf, nextOf, intentsAt, offeredAt, restoreRun, exchange, opening, rating, standing, verdict, agreed, acceptsInvite
} = story;
const meeting = id => meetings.find(person => person.id === id);
const viktor = meeting("viktor");
const coffee = newcomers.find(person => person.id === "viktor");
const play = (...moves) => moves.map(([intent, tone]) => ({ intent, tone }));
const profile = person => JSON.stringify(meters.map(meter => person.weights[meter.id]));

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value))
  };
}

// Every game the player can play now, without intentions kept only for older games.
function* paths(person) {
  const options = momentsOf(person).map((_, index) => Object.keys(offeredAt(index, undefined, person))
    .flatMap(intent => Object.keys(tones).map(tone => ({ intent, tone }))));
  for (const first of options[0]) {
    for (const second of options[1]) {
      for (const third of options[2]) yield [first, second, third];
    }
  }
}

const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const mean = (person, index, intent) => average([...paths(person)].filter(moves => moves[index].intent === intent)
  .map(moves => rating(person, moves)));

test("eight places on the map, each with someone to meet, and every walk and meeting has its place", () => {
  const ids = city.map(place => place.id);
  assert.equal(ids.length, 8);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes("lahudka"));
  for (const place of city) {
    for (const field of ["name", "district", "label", "start"]) assert.ok(place[field].trim(), `${place.id} ${field}`);
    assert.ok(["left", "right", "below"].includes(place.side), place.id);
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
  assert.ok([...people, ...newcomers].every(person => !person.spot));
});

test("every meeting has its own three moments, is kept on its own and never starts tired", () => {
  assert.deepEqual(meetings.map(person => person.id), ["viktor", "alena", "tadeas", "zdenek", "simona"]);
  const seen = new Set();
  for (const person of meetings) {
    assert.ok(isMeeting(person));
    assert.ok(kinds[person.date].meeting);
    const steps = momentsOf(person);
    assert.equal(steps.length, 3);
    assert.notEqual(steps, moments);
    assert.ok(!seen.has(steps));
    seen.add(steps);
    assert.equal(dateKey(person), `${person.id}.${person.date}`);
    assert.ok(partners.includes(person));
    assert.ok(!people.includes(person));
    assert.equal(fromWeek(person), false);
    for (const field of ["place", "placeIn", "values"]) assert.ok(person[field].trim(), `${person.id} ${field}`);
    for (const field of ["at", "from"]) assert.ok(kinds[person.date][field].trim());
    // A save from the week does not make anyone in the city tired.
    assert.deepEqual(restoreRun({ moves: [], showReply: false, arrival: 10, week: { id: 2, round: 2 } }, person),
      { moves: [], showReply: false });
    assert.deepEqual(Object.keys(intentsAt(0, 10, person)), Object.keys(steps[0].intents));
    const items = catalog.filter(item => item.person === person);
    // Every intention with two tones on three moments, nothing tired and nothing to admit.
    assert.equal(items.length, steps.reduce((sum, moment) => sum + Object.keys(moment.intents).length * 2, 0));
    assert.ok(items.every(item => item.key.startsWith(dateKey(person) + ".") && item.tired === null && item.intent !== "admit"));
    // Moves from the café do not belong here.
    assert.deepEqual(restoreRun({ moves: play(["ask", "warm"], ["pause", "warm"]), showReply: false }, person),
      { moves: [], showReply: false });
  }
  assert.deepEqual(restoreRun({ moves: play(["advise", "warm"]), showReply: true }, people[0]), { moves: [], showReply: false });
  assert.ok([...people, ...seconds].every(fromWeek));
  // Everyone weighs the meters in their own way.
  const everyone = [...people, ...meetings.filter(person => person.id !== "viktor")];
  assert.equal(new Set([...everyone, viktor].map(profile)).size, everyone.length + 1);
});

test("in every meeting each moment has a better and a worse move, and each can go badly or well", () => {
  const better = {
    viktor: [["ask", "advise"], ["praise", "work"], ["coffee", "goodbye"]],
    alena: [["laugh", "ignore"], ["beat", "chat"], ["ask", "thanks"]],
    tadeas: [["reassure", "explain"], ["include", "along"], ["invite", "goodbye"]],
    zdenek: [["subtle", "take"], ["ask", "busy"], ["invite", "goodbye"]],
    simona: [["talk", "swim"], ["quiet", "night"], ["go", "tea"]]
  };
  for (const person of meetings) {
    better[person.id].forEach(([good, worse], index) => {
      assert.ok(mean(person, index, good) > mean(person, index, worse), `${person.id} ${index} ${good}`);
    });
    const ratings = [...paths(person)].map(moves => rating(person, moves));
    assert.ok(Math.min(...ratings) <= 5 && Math.max(...ratings) >= 8, person.id);
    for (const moves of paths(person)) {
      for (const value of Object.values(standing(person, moves))) assert.ok(value >= 0 && value <= 100);
    }
    assert.deepEqual(standing(person, []), Object.fromEntries(meters.map(meter => [meter.id, baseline])));
  }
  assert.equal(rating(viktor, play(["ask", "warm"], ["praise", "warm"], ["coffee", "playful"])), 9);
  assert.equal(rating(viktor, play(["advise", "warm"], ["work", "warm"], ["goodbye", "warm"])), 4);
});

test("each new place teaches its own cards, the same in both tones", () => {
  const cards = {
    viktor: [["rada", "rada"], ["pochvala", "odpocinek"], ["zajem", "vrchol-konec"]],
    alena: [["reflektor", "reflektor"], ["rytmus", "rytmus"], ["souhlas", "vrchol-konec"]],
    tadeas: [["pruhlednost", "pruhlednost"], ["vylouceni", "vylouceni"], ["zajem", "vrchol-konec"]],
    zdenek: [["pomoc", "pomoc"], ["cas", "cas"], ["zajem", "vrchol-konec"]],
    simona: [["cizi", "cizi"], ["ticho", "odpocinek"], ["konec", "konec"]]
  };
  for (const person of meetings) {
    momentsOf(person).forEach((_, index) => {
      Object.keys(offeredAt(index, undefined, person)).forEach((intent, order) => {
        for (const tone of Object.keys(tones)) {
          assert.equal(exchange(person, index, { intent, tone }).insight, cards[person.id][index][order], `${person.id} ${index} ${intent}`);
        }
      });
    });
  }
  const advice = exchange(viktor, 0, { intent: "advise", tone: "warm" });
  assert.ok(advice.effects.understanding < 0);
  assert.match(advice.saw, /radíš/);
  for (const tone of Object.keys(tones)) assert.match(wall[1].intents.work[tone], /živíš/);
});

test("the last moment of every meeting remembers what happened in the second", () => {
  for (const person of meetings) {
    const [first, second] = momentsOf(person).map(moment => Object.keys(moment.intents));
    const one = opening(person, 2, play([first[0], "warm"], [second[0], "warm"]));
    const other = opening(person, 2, play([first[0], "warm"], [second[1], "warm"]));
    assert.ok(one && other && one !== other, person.id);
  }
  assert.match(opening(viktor, 2, play(["ask", "warm"], ["praise", "warm"])), /pochval/);
  assert.match(opening(viktor, 2, play(["ask", "warm"], ["work", "warm"])), /práci/);
});

test("Viktor's yes to coffee at the lockers opens a first date with him in Lahůdka", () => {
  assert.equal(firstOf(viktor), coffee);
  assert.equal(nextOf(viktor), coffee);
  assert.ok(acceptsInvite(viktor));
  const moves = play(["ask", "playful"], ["praise", "warm"], ["coffee", "warm"]);
  assert.ok(agreed(viktor, { moves, showReply: true }));
  assert.equal(agreed(viktor, { moves: play(["ask", "playful"], ["praise", "warm"], ["goodbye", "warm"]), showReply: false }), false);
  assert.ok(invitable.includes("viktor"));
  const shared = memoryStorage();
  const journal = open(shared);
  const run = { moves, showReply: false, guessing: true };
  assert.ok(journal.finishGuess(viktor, run, 5));
  const actual = rating(viktor, moves);
  assert.equal(shared.getItem("klapne-to.cafe.v1.guess.viktor.stena"), `5:${actual}`);
  const recap = journal.openRecap(viktor, run);
  assert.equal(recap.agreed, true);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.viktor"), "1");
  assert.deepEqual([...recap.fresh], ["rada", "pochvala", "zajem", "liking-gap"]);
  journal.saveNote("viktor.stena.1.praise.warm");
  const again = open(shared);
  assert.ok(again.accepted.has("viktor"));
  assert.ok(again.saved.has("viktor.stena.1.praise.warm"));
  assert.deepEqual(again.guesses.get("viktor.stena"), { guess: 5, actual });
  // Another tab hears about it; a key for someone with nothing to open is not his.
  const other = open(memoryStorage());
  assert.ok(other.receive("klapne-to.cafe.v1.second.viktor", "1"));
  assert.ok(other.accepted.has("viktor"));
  assert.equal(other.receive("klapne-to.cafe.v1.second.alena", "1"), false);
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.viktor.stena", "6:8"));
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.viktor", "6:8"));
  assert.equal(journal.receive("klapne-to.cafe.v1.guess.alena", "6:8"), false);
  // Nobody else in the city has a scene to open.
  for (const person of meetings.filter(item => item !== viktor)) {
    assert.equal(nextOf(person), null);
    assert.equal(acceptsInvite(person), false);
  }
});

test("the coffee with Viktor is a first date of its own, outside the week", () => {
  assert.ok(!coffee.date && !isMeeting(coffee));
  assert.equal(momentsOf(coffee), moments);
  assert.equal(dateKey(coffee), "viktor");
  assert.equal(fromWeek(coffee), false);
  assert.ok(partners.includes(coffee) && !people.includes(coffee));
  assert.deepEqual(Object.keys(intentsAt(0, 10, coffee)), ["ask", "share"]);
  const items = catalog.filter(item => item.person === coffee);
  assert.equal(items.length, 3 * 2 * 2);
  assert.ok(items.every(item => item.key.startsWith("viktor.") && !item.key.startsWith("viktor.stena") && item.tired === null));
  // He says yes at the door too, but there is no walk after it.
  assert.equal(nextOf(coffee), null);
  assert.equal(acceptsInvite(coffee), false);
  const moves = play(["ask", "warm"], ["pause", "warm"], ["invite", "playful"]);
  assert.equal(agreed(coffee, { moves, showReply: false }), false);
  assert.equal(verdict(coffee, { moves, showReply: false, guess: 7 }).declined, false);
  // The café notices his news when the player asks about his day.
  assert.ok(mean(coffee, 0, "ask") > mean(coffee, 0, "share"));
  for (const tone of Object.keys(tones)) assert.equal(exchange(coffee, 0, { intent: "share", tone }).insight, "vyzvy");
  const ratings = [...paths(coffee)].map(path => rating(coffee, path));
  assert.ok(Math.min(...ratings) >= 5 && Math.max(...ratings) <= 9);
  assert.notEqual(opening(coffee, 2, play(["ask", "warm"], ["pause", "warm"])), opening(coffee, 2, play(["ask", "warm"], ["change", "warm"])));
});

test("a meeting at the gym played before the coffee keeps its words, its rating and no yes to coffee", () => {
  // Offered before: the climbing invitation. It is no longer offered, but a game or a saved moment with it
  // reads as it was played and does not open the café.
  assert.deepEqual(Object.keys(offeredAt(2, undefined, viktor)), ["coffee", "goodbye"]);
  assert.ok(Object.hasOwn(intentsAt(2, undefined, viktor), "invite"));
  const climbed = play(["ask", "warm"], ["praise", "warm"], ["invite", "warm"]);
  assert.deepEqual(restoreRun({ moves: climbed, showReply: false, guess: 7 }, viktor), { moves: climbed, showReply: false, guess: 7 });
  const answer = exchange(viktor, 2, { intent: "invite", tone: "warm" });
  assert.equal(answer.line, "Lezeš tu i příští týden? Můžeme to zkusit spolu.");
  assert.match(answer.reply, /Chodím sem skoro každý týden/);
  assert.equal(agreed(viktor, { moves: climbed, showReply: false }), false);
  const shared = memoryStorage();
  const journal = open(shared);
  assert.equal(journal.recordYes(viktor, { moves: climbed, showReply: false }), false);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.viktor"), null);
  assert.ok(catalog.some(item => item.key === "viktor.stena.2.invite.warm"));
  assert.ok(catalog.some(item => item.key === "viktor.stena.2.coffee.warm"));
  // A finished meeting keeps the rating it had: the warm advice, work with a joke and a playful goodbye.
  assert.equal(rating(viktor, play(["advise", "warm"], ["work", "playful"], ["goodbye", "playful"])), 4);
  assert.equal(rating(viktor, climbed), 8);
});

test("advice with a joke explains itself as a joke, and the warm advice keeps its words and scores", () => {
  const warm = exchange(viktor, 0, { intent: "advise", tone: "warm" });
  const playful = exchange(viktor, 0, { intent: "advise", tone: "playful" });
  assert.notEqual(warm.note, playful.note);
  assert.notEqual(warm.saw, playful.saw);
  assert.match(playful.note, /Vtip/);
  assert.match(playful.saw, /nadsázkou/);
  assert.deepEqual(warm.effects, { understanding: -8, comfort: -2 });
  assert.deepEqual(playful.effects, { fun: 4, understanding: -6 });
});
