const test = require("node:test");
const assert = require("node:assert/strict");
const { people, moments, tones, rating, restoreRun, exchange, verdict } = require("../game/story.js");

const choices = moments.map(moment => Object.keys(moment.intents).flatMap(intent =>
  Object.keys(tones).map(tone => ({ intent, tone }))
));
const person = id => people.find(candidate => candidate.id === id);
const play = (...moves) => moves.map(([intent, tone]) => ({ intent, tone }));

test("every evening gets a whole-number rating from 1 to 10", () => {
  for (const someone of people) {
    assert.ok(someone.toName.trim());
    assert.equal(rating(someone, []), 5);
    for (const first of choices[0]) {
      for (const second of choices[1]) {
        for (const third of choices[2]) {
          const score = rating(someone, [first, second, third]);
          assert.ok(Number.isInteger(score) && score >= 1 && score <= 10);
        }
      }
    }
  }
});

test("the rating follows what each person cares about", () => {
  // The example from the design document: a quiet, attentive evening Klára would rate 8 out of 10.
  assert.equal(rating(person("klara"), play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"])), 8);
  // Jana came to share her news. Talking over it and pausing her story costs more than any parting.
  const heard = rating(person("jana"), play(["ask", "warm"], ["change", "warm"], ["invite", "warm"]));
  const talkedOver = rating(person("jana"), play(["share", "warm"], ["pause", "warm"], ["invite", "warm"]));
  assert.ok(heard - talkedOver >= 2);
  // Marek dislikes joking on command and a rushed new topic; a calm evening suits him.
  const calm = rating(person("marek"), play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]));
  const rushed = rating(person("marek"), play(["ask", "playful"], ["change", "warm"], ["invite", "warm"]));
  assert.ok(calm > rushed);
});

test("a guess is kept only for a finished date", () => {
  const full = choices.map(options => options[0]);
  assert.deepEqual(restoreRun({ moves: full, showReply: false, guess: 7 }), { moves: full, showReply: false, guess: 7 });
  assert.deepEqual(restoreRun({ moves: full, showReply: false, guess: null }), { moves: full, showReply: false, guess: null });
  for (const guess of [0, 11, 5.5, "7", true, {}]) {
    assert.deepEqual(restoreRun({ moves: full, showReply: false, guess, guessing: true }), { moves: full, showReply: false, guessing: true });
  }
  assert.deepEqual(restoreRun({ moves: full.slice(0, 2), showReply: false, guess: 7 }), { moves: full.slice(0, 2), showReply: false });
  assert.deepEqual(restoreRun({ moves: full, showReply: true, guess: 7 }), { moves: full, showReply: true });
});

test("a date waits for the guess only once the last answer has been read", () => {
  const full = choices.map(options => options[0]);
  assert.deepEqual(restoreRun({ moves: full, showReply: false, guessing: true }), { moves: full, showReply: false, guessing: true });
  // Unfinished dates, including one still showing the last answer, ask for the guess later.
  assert.deepEqual(restoreRun({ moves: full.slice(0, 2), showReply: false, guessing: true }), { moves: full.slice(0, 2), showReply: false });
  assert.deepEqual(restoreRun({ moves: full, showReply: true, guessing: true }), { moves: full, showReply: true });
});

test("a date finished before there were guesses opens in the Other Side as skipped", () => {
  const full = choices.map(options => options[0]);
  // This is how a finished date was saved before the guess existed.
  assert.deepEqual(restoreRun({ moves: full, showReply: false }), { moves: full, showReply: false, guess: null });
  for (const guess of [0, 11, 5.5, "7", true, {}, undefined]) {
    assert.deepEqual(restoreRun({ moves: full, showReply: false, guess }), { moves: full, showReply: false, guess: null });
  }
  for (const guessing of [false, "true", 1]) {
    assert.deepEqual(restoreRun({ moves: full, showReply: false, guessing }), { moves: full, showReply: false, guess: null });
  }
});

test("only a guess that was made can show the liking gap", () => {
  const quiet = play(["ask", "warm"], ["pause", "warm"], ["invite", "warm"]);
  const klara = person("klara");
  assert.equal(rating(klara, quiet), 8);
  const at = guess => verdict(klara, { moves: quiet, showReply: false, guess });
  assert.deepEqual(at(5), { actual: 8, guess: 5, difference: 3, declined: false, insight: "liking-gap" });
  assert.equal(at(6).insight, "liking-gap");
  for (const guess of [7, 8, 9, 10, null]) assert.equal(at(guess).insight, null, String(guess));
  assert.deepEqual(at(null), { actual: 8, guess: null, difference: null, declined: false, insight: null });
  // Inviting Klára or Marek shows what a direct invitation does, whatever the guess.
  for (const id of ["klara", "marek"]) {
    for (const tone of Object.keys(tones)) {
      assert.equal(exchange(person(id), 2, { intent: "invite", tone }).insight, "zajem");
    }
  }
});

test("after a spoken no the comparison points to the no, not to asking again", () => {
  const jana = person("jana");
  const declined = play(["ask", "playful"], ["change", "playful"], ["invite", "warm"]);
  const actual = rating(jana, declined);
  const result = verdict(jana, { moves: declined, showReply: false, guess: actual - 5 });
  assert.equal(result.declined, true);
  assert.equal(result.insight, "ne");
  // Saying goodbye instead keeps the liking gap for the same underestimate.
  const parted = play(["ask", "playful"], ["change", "playful"], ["goodbye", "warm"]);
  const parting = verdict(jana, { moves: parted, showReply: false, guess: rating(jana, parted) - 2 });
  assert.equal(parting.declined, false);
  assert.equal(parting.insight, "liking-gap");
});
