const test = require("node:test");
const assert = require("node:assert/strict");
const story = require("../game/story.js");
const { open, catalog } = require("../game/journal.js");

const { people, seconds, tones, walk, secondOf, agreed, restoreRun, intentsAt, exchange, rating, standing, verdict } = story;
const person = id => people.find(candidate => candidate.id === id);
const play = (...moves) => moves.map(([intent, tone]) => ({ intent, tone }));
const finished = moves => ({ moves, showReply: false, guess: null });

// A shared store that can run out of space.
function memoryStorage() {
  const values = new Map();
  return {
    full: false,
    getItem: key => (values.has(key) ? values.get(key) : null),
    setItem(key, value) {
      if (this.full) throw new Error("QuotaExceededError");
      values.set(key, String(value));
    }
  };
}

function* paths(partner, arrival) {
  const options = story.momentsOf(partner).map((_, index) => Object.keys(intentsAt(index, arrival, partner))
    .flatMap(intent => Object.keys(tones).map(tone => ({ intent, tone }))));
  for (const first of options[0]) {
    for (const second of options[1]) {
      for (const third of options[2]) yield [first, second, third];
    }
  }
}

const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;

test("only a yes at the door of the café opens the walk", () => {
  const invite = play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]);
  const goodbye = play(["ask", "warm"], ["pause", "warm"], ["goodbye", "playful"]);
  assert.deepEqual(seconds.map(item => item.id), ["klara", "marek"]);
  for (const id of ["klara", "marek"]) {
    assert.equal(agreed(person(id), finished(invite)), true, id);
    assert.equal(agreed(person(id), finished(goodbye)), false, id);
    // The yes counts as soon as it is heard, before the guess and the Other Side.
    assert.equal(agreed(person(id), { moves: invite, showReply: true }), true, id);
    assert.equal(agreed(person(id), { moves: invite, showReply: false, guessing: true }), true, id);
    assert.equal(agreed(person(id), finished(invite.slice(0, 2))), false, id);
    // A walk does not open another walk.
    assert.equal(agreed(secondOf(person(id)), finished(invite)), false, id);
  }
  // Jana says no when invited, and her no stands.
  assert.equal(secondOf(person("jana")), null);
  assert.equal(verdict(person("jana"), finished(invite)).declined, true);
  assert.equal(agreed(person("jana"), finished(invite)), false);
});

test("a walk keeps its own moments apart from the café", () => {
  const klara = secondOf(person("klara"));
  const moves = play(["celebrate", "warm"], ["deep", "playful"], ["hug", "warm"]);
  const run = restoreRun({ moves, showReply: false, guess: 7, arrival: 30, week: { id: 2, round: 2 } }, klara);
  assert.deepEqual(run, { moves, showReply: false, guess: 7, arrival: 30, week: { id: 2, round: 2 } });
  // The same moves are not a café date, and the café's moves are not a walk.
  assert.deepEqual(restoreRun({ moves, showReply: false }), { moves: [], showReply: false });
  const cafe = play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]);
  assert.deepEqual(restoreRun({ moves: cafe, showReply: false }, klara), { moves: [], showReply: false });
  assert.equal(story.dateKey(klara), "klara.druhe");
  assert.equal(story.dateKey(person("klara")), "klara");
  assert.deepEqual(walk.map(moment => moment.title), ["Novinka", "Lavička", "Na rozloučenou"]);
});

test("a tired walk can be admitted in its own words, and costs the same when unsaid", () => {
  for (const partner of seconds) {
    const intents = intentsAt(0, 20, partner);
    assert.ok(Object.hasOwn(intents, "admit"));
    assert.doesNotMatch(intents.admit.playful, /kafe/);
    assert.equal(Object.hasOwn(intentsAt(0, 80, partner), "admit"), false);
    assert.equal(Object.hasOwn(intentsAt(1, 20, partner), "admit"), false);
    const admitted = exchange(partner, 0, { intent: "admit", tone: "warm" }, 20);
    assert.equal(admitted.insight, "pretvarka");
    assert.equal(admitted.fatigue, null);
    assert.ok(admitted.reply.trim() && admitted.thought.trim());
    const unsaid = exchange(partner, 0, { intent: "celebrate", tone: "warm" }, 20);
    assert.deepEqual(unsaid.fatigue, story.fatigue.low);
    // Every path through a tired walk can be played and rated.
    for (const moves of paths(partner, 20)) {
      const value = rating(partner, moves, 20);
      assert.ok(Number.isInteger(value) && value >= 1 && value <= 10);
    }
  }
});

test("on a walk, joy shared and a closer question count, and each walk can go well or less well", () => {
  for (const partner of seconds) {
    const ratings = [...paths(partner)].map(moves => ({ moves, value: rating(partner, moves) }));
    const by = (index, intent) => average(ratings.filter(item => item.moves[index].intent === intent).map(item => item.value));
    assert.ok(by(0, "celebrate") > by(0, "congratulate") + 0.5, partner.id);
    assert.ok(by(1, "deep") > by(1, "light"), partner.id);
    const values = ratings.map(item => item.value);
    assert.ok(Math.max(...values) - Math.min(...values) >= 3, partner.id);
    // Every meter stays on the 0 to 100 scale.
    for (const { moves } of ratings) {
      for (const value of Object.values(standing(partner, moves))) assert.ok(value >= 0 && value <= 100);
    }
  }
});

test("asking for a hug is answered by the person: Klára says yes, Marek says no, and both answers count", () => {
  const klara = exchange(secondOf(person("klara")), 2, { intent: "hug", tone: "warm" });
  const marek = exchange(secondOf(person("marek")), 2, { intent: "hug", tone: "warm" });
  for (const result of [klara, marek]) {
    assert.equal(result.insight, "souhlas");
    assert.ok(result.effects.trust > 0);
  }
  assert.match(klara.reply, /^Jo/);
  assert.match(marek.reply, /ještě ne/);
  // A no is a good answer in either tone, and asking still builds trust.
  for (const tone of Object.keys(tones)) {
    const answer = exchange(secondOf(person("marek")), 2, { intent: "hug", tone });
    assert.equal(answer.insight, "souhlas");
    assert.ok(answer.effects.trust > 0);
    assert.doesNotMatch(answer.reply, /^Jo/);
  }
});

test("the journal remembers a yes for good, and only a yes", () => {
  const shared = memoryStorage();
  const tab = open(shared);
  const other = open(shared);
  const key = "klapne-to.cafe.v1.second.";
  const invite = play(["share", "warm"], ["change", "playful"], ["invite", "playful"]);
  const goodbye = play(["share", "warm"], ["change", "playful"], ["goodbye", "warm"]);
  assert.equal(tab.openRecap(person("jana"), finished(invite)).agreed, false);
  assert.equal(tab.openRecap(person("klara"), finished(goodbye)).agreed, false);
  assert.equal(shared.getItem(key + "jana"), null);
  assert.equal(shared.getItem(key + "klara"), null);
  assert.equal(tab.openRecap(person("klara"), finished(invite)).agreed, true);
  assert.equal(shared.getItem(key + "klara"), "1");
  assert.ok(tab.accepted.has("klara"));
  // A later date that ends without a yes does not take it back.
  tab.openRecap(person("klara"), finished(goodbye));
  assert.ok(tab.accepted.has("klara"));
  // The other tab hears about it, and a fresh visit reads it.
  assert.ok(other.receive(key + "klara", "1"));
  assert.ok(other.accepted.has("klara"));
  assert.deepEqual([...open(shared).accepted], ["klara"]);
  assert.equal(other.receive(key + "jana", "1"), false);
  assert.ok(other.receive(null, null));
  assert.equal(other.accepted.size, 0);
});

test("moments and guesses from a walk are kept apart from the café's", () => {
  const shared = memoryStorage();
  const journal = open(shared);
  const klara = secondOf(person("klara"));
  const walkItems = catalog.filter(item => item.person === klara);
  // Six intentions with two tones on three moments, the tired variants of the first, and admitting.
  assert.equal(walkItems.length, 3 * 2 * 2 + 2 * 2 * 2 + 2);
  assert.ok(walkItems.every(item => item.key.startsWith("klara.druhe.")));
  assert.ok(walkItems.some(item => item.key === "klara.druhe.0.celebrate.warm.low"));
  journal.saveNote("klara.druhe.1.deep.warm");
  assert.equal(shared.getItem("klapne-to.cafe.v1.note.klara.druhe.1.deep.warm"), "1");
  const moves = play(["celebrate", "warm"], ["deep", "warm"], ["hug", "warm"]);
  const run = { moves, showReply: false, guessing: true };
  assert.ok(journal.finishGuess(klara, run, 6));
  assert.equal(shared.getItem("klapne-to.cafe.v1.guess.klara.druhe"), `6:${rating(klara, moves)}`);
  assert.equal(shared.getItem("klapne-to.cafe.v1.guess.klara"), null);
  assert.deepEqual(open(shared).guesses.get("klara.druhe"), { guess: 6, actual: rating(klara, moves) });
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.marek.druhe", "3:7"));
  assert.equal(journal.receive("klapne-to.cafe.v1.guess.jana.druhe", "3:7"), false);
});

test("a yes is kept from the moment it is heard, also when the player leaves before the guess", () => {
  const shared = memoryStorage();
  const journal = open(shared);
  const invite = play(["ask", "playful"], ["change", "warm"], ["invite", "warm"]);
  // The last answer is on the screen and the guess has not been made.
  assert.equal(journal.recordYes(person("marek"), { moves: invite, showReply: true }), true);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.marek"), "1");
  assert.equal(journal.recordYes(person("marek"), { moves: invite.slice(0, 2), showReply: true }), false);
  assert.equal(journal.recordYes(secondOf(person("marek")), { moves: invite, showReply: true }), false);
});

test("a yes saved as a moment before walks existed opens the walk", () => {
  const shared = memoryStorage();
  for (const key of ["klara.2.invite.warm", "jana.2.invite.playful", "marek.2.goodbye.warm"]) {
    shared.setItem("klapne-to.cafe.v1.note." + key, "1");
  }
  const journal = open(shared);
  assert.deepEqual([...journal.accepted], ["klara"]);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.klara"), "1");
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.jana"), null);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.marek"), null);
});

test("a yes that does not fit in storage is saved with the next change that fits", () => {
  const shared = memoryStorage();
  const journal = open(shared);
  const invite = play(["share", "warm"], ["pause", "playful"], ["invite", "playful"]);
  shared.full = true;
  const recap = journal.openRecap(person("klara"), finished(invite));
  // The walk is open in this tab, but nothing is stored yet.
  assert.equal(recap.agreed, true);
  assert.ok(journal.accepted.has("klara"));
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.klara"), null);
  assert.equal(journal.lasting, false);
  // Space frees up and the player saves a moment: the yes goes in first.
  shared.full = false;
  journal.saveNote("klara.0.share.warm");
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.klara"), "1");
  assert.deepEqual([...open(shared).accepted], ["klara"]);
});

test("a yes counts once, so a journal cleared later stays cleared until a new date ends with a yes", () => {
  const klara = person("klara");
  const invite = play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]);
  const key = "klapne-to.cafe.v1.second.klara";
  const first = memoryStorage();
  const tab = open(first);
  const heard = { moves: invite, showReply: true };
  assert.equal(tab.recordYes(klara, heard), true);
  assert.equal(heard.counted, true);
  assert.equal(tab.recordYes(klara, heard), false);
  // The tab keeps the finished date with its mark. Only a finished date keeps one.
  const kept = restoreRun(JSON.parse(JSON.stringify({ ...heard, showReply: false, guess: 7 })), klara);
  assert.equal(kept.counted, true);
  assert.equal(restoreRun({ moves: invite.slice(0, 2), showReply: false, counted: true }, klara).counted, undefined);
  // Another tab clears the storage and this one reloads: the old answer does not open the walk again.
  const cleared = memoryStorage();
  const reloaded = open(cleared);
  assert.equal(reloaded.recordYes(klara, kept), false);
  assert.equal(reloaded.openRecap(klara, kept).agreed, false);
  assert.equal(cleared.getItem(key), null);
  assert.equal(reloaded.accepted.size, 0);
  // A new date that ends with a yes opens it.
  const again = { moves: invite, showReply: true };
  assert.equal(reloaded.recordYes(klara, again), true);
  assert.equal(cleared.getItem(key), "1");
  assert.equal(reloaded.openRecap(klara, { ...kept }).agreed, true);
});

test("a finished date from before the mark is counted once, the first time this version opens it", () => {
  const klara = person("klara");
  const shared = memoryStorage();
  const journal = open(shared);
  const older = restoreRun({ moves: play(["share", "playful"], ["change", "warm"], ["invite", "playful"]), showReply: false, guess: 5 }, klara);
  assert.equal(older.counted, undefined);
  assert.equal(journal.recordYes(klara, older), true);
  assert.equal(older.counted, true);
  assert.equal(shared.getItem("klapne-to.cafe.v1.second.klara"), "1");
  assert.equal(open(memoryStorage()).recordYes(klara, older), false);
});
