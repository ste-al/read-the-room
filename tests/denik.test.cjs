const test = require("node:test");
const assert = require("node:assert/strict");
const { people, rating } = require("../game/story.js");
const { open, catalog } = require("../game/journal.js");

const person = id => people.find(candidate => candidate.id === id);
const play = (...moves) => moves.map(([intent, tone]) => ({ intent, tone }));
const quiet = play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]);
const guessKey = "klapne-to.cafe.v1.guess.klara";

// The same object stands for the localStorage that two tabs share.
function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
    keys: () => [...values.keys()]
  };
}

// A date that has just shown its last answer and now waits for the guess.
const waiting = moves => ({ moves: moves.map(move => ({ ...move })), showReply: false, guessing: true });

test("coming back to an older Other Side keeps the newer guess", () => {
  const shared = memoryStorage();
  const first = open(shared);
  const second = open(shared);
  const klara = person("klara");
  const older = waiting(quiet);
  assert.ok(first.finishGuess(klara, older, 2));
  first.openRecap(klara, older);
  assert.equal(shared.getItem(guessKey), "2:8");
  // The second tab plays the same date again and guesses 9. The first tab hears about it.
  const newer = waiting(quiet);
  assert.ok(second.finishGuess(klara, newer, 9));
  second.openRecap(klara, newer);
  assert.ok(first.receive(guessKey, shared.getItem(guessKey)));
  // Back in the first tab, the player opens the older Other Side again, twice.
  const again = first.openRecap(klara, older);
  first.openRecap(klara, older);
  assert.equal(again.outcome.guess, 2);
  assert.equal(shared.getItem(guessKey), "9:8");
  assert.deepEqual(first.guesses.get("klara"), { guess: 9, actual: 8 });
  assert.deepEqual(second.guesses.get("klara"), { guess: 9, actual: 8 });
  assert.deepEqual(open(shared).guesses.get("klara"), { guess: 9, actual: 8 });
});

test("a guess is written once, when it is made or skipped", () => {
  const shared = memoryStorage();
  const journal = open(shared);
  const klara = person("klara");
  const run = waiting(quiet);
  for (const guess of [0, 11, 5.5]) assert.equal(journal.finishGuess(klara, run, guess), false);
  assert.ok(run.guessing);
  assert.ok(journal.finishGuess(klara, run, null));
  assert.deepEqual(run, { moves: quiet, showReply: false, guess: null });
  // A skipped guess leaves the list of guesses alone, and the date cannot be guessed afterwards.
  assert.equal(shared.getItem(guessKey), null);
  assert.equal(journal.finishGuess(klara, run, 5), false);
  assert.equal(journal.finishGuess(klara, { moves: quiet, showReply: false, guess: null }, 5), false);
  assert.equal(journal.guesses.size, 0);
});

test("the Other Side adds the liking gap only for an evening that was underestimated", () => {
  const klara = person("klara");
  const marek = person("marek");
  for (const [someone, guess] of [[klara, 10], [klara, 7], [klara, null], [marek, null]]) {
    const journal = open(memoryStorage());
    const run = waiting(quiet);
    journal.finishGuess(someone, run, guess);
    const { results, fresh } = journal.openRecap(someone, run);
    assert.equal(results[2].insight, "zajem");
    assert.ok(!journal.found.has("liking-gap"), `${someone.id} ${guess}`);
    assert.ok(!fresh.has("liking-gap"));
  }
  const journal = open(memoryStorage());
  const run = waiting(quiet);
  journal.finishGuess(klara, run, 5);
  const { fresh } = journal.openRecap(klara, run);
  assert.deepEqual([...fresh], ["doptavani", "ticho", "zajem", "liking-gap"]);
  // Seen once, nothing is new the next time.
  assert.equal(journal.openRecap(klara, run).fresh.size, 0);
});

test("after a spoken no the Other Side does not hand out advice to ask again", () => {
  const jana = person("jana");
  const moves = play(["ask", "playful"], ["change", "playful"], ["invite", "warm"]);
  const journal = open(memoryStorage());
  const run = waiting(moves);
  journal.finishGuess(jana, run, rating(jana, moves) - 5);
  const { outcome, fresh } = journal.openRecap(jana, run);
  assert.equal(outcome.insight, "ne");
  assert.ok(!journal.found.has("liking-gap"));
  assert.deepEqual([...fresh], ["vyzvy", "navazuj", "ne"]);
});

test("changes from another tab reach the journal, unknown keys do not", () => {
  const journal = open(memoryStorage());
  const note = catalog[0].key;
  assert.ok(journal.receive("klapne-to.cafe.v1.note." + note, "1"));
  assert.ok(journal.saved.has(note));
  assert.ok(journal.receive("klapne-to.cafe.v1.insight.ticho", "1"));
  assert.ok(journal.found.has("ticho"));
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.marek", "6:7"));
  assert.deepEqual(journal.guesses.get("marek"), { guess: 6, actual: 7 });
  assert.ok(journal.receive("klapne-to.cafe.v1.guess.marek", "0:7"));
  assert.ok(!journal.guesses.has("marek"));
  for (const key of ["klapne-to.cafe.v1.note.nobody.0.ask.warm", "klapne-to.cafe.v1.insight.__proto__",
    "klapne-to.cafe.v1.guess.nobody", "klapne-to.cafe.v1.klara", "other"]) {
    assert.equal(journal.receive(key, "1"), false, key);
  }
  assert.ok(journal.receive(null, null));
  assert.equal(journal.saved.size + journal.found.size + journal.guesses.size, 0);
});

test("without storage the journal still works for this visit", () => {
  const blocked = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); }
  };
  for (const storage of [null, blocked]) {
    const journal = open(storage);
    assert.equal(journal.lasting, false);
    const klara = person("klara");
    const run = waiting(quiet);
    assert.ok(journal.finishGuess(klara, run, 3));
    journal.openRecap(klara, run);
    journal.saveNote(catalog[0].key);
    assert.ok(journal.found.has("liking-gap"));
    assert.ok(journal.saved.has(catalog[0].key));
    assert.deepEqual(journal.guesses.get("klara"), { guess: 3, actual: 8 });
  }
  assert.equal(open(memoryStorage()).lasting, true);
});
