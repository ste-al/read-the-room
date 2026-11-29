const test = require("node:test");
const assert = require("node:assert/strict");
const { people, moments, tones, rating, restoreRun } = require("../game/story.js");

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
  for (const guess of [0, 11, 5.5, "7", true, {}, undefined]) {
    assert.deepEqual(restoreRun({ moves: full, showReply: false, guess }), { moves: full, showReply: false });
  }
  assert.deepEqual(restoreRun({ moves: full.slice(0, 2), showReply: false, guess: 7 }), { moves: full.slice(0, 2), showReply: false });
  assert.deepEqual(restoreRun({ moves: full, showReply: true, guess: 7 }), { moves: full, showReply: true });
});
