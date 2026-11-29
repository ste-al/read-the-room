const test = require("node:test");
const assert = require("node:assert/strict");
const { people, moments, tones, opening, exchange, restoreRun } = require("../game/story.js");

const choices = moments.map(moment => Object.keys(moment.intents).flatMap(intent =>
  Object.keys(tones).map(tone => ({ intent, tone }))
));

test("every possible date restores the dialogue that was actually played", () => {
  for (const person of people) {
    for (const first of choices[0]) {
      for (const second of choices[1]) {
        for (const third of choices[2]) {
          const moves = [first, second, third];
          const played = moves.map((move, index) => {
            assert.ok(opening(person, index, moves.slice(0, index)));
            return exchange(person, index, move);
          });
          const restored = restoreRun(JSON.parse(JSON.stringify({ moves, showReply: false })));
          assert.deepEqual(restored.moves, moves);
          for (const [index, move] of restored.moves.entries()) {
            assert.deepEqual(exchange(person, index, move), played[index]);
            assert.equal(played[index].line, moments[index].intents[move.intent][move.tone]);
            for (const field of ["reply", "thought", "note"]) {
              assert.equal(typeof played[index][field], "string");
              assert.ok(played[index][field].trim());
            }
          }
        }
      }
    }
  }
});

test("both the intention and the tone change the line, reply and thought", () => {
  for (const person of people) {
    for (const [index, moves] of choices.entries()) {
      const versions = moves.map(move => exchange(person, index, move));
      for (const field of ["line", "reply", "thought"]) {
        assert.equal(new Set(versions.map(version => version[field])).size, moves.length);
      }
    }
  }
});

test("the same line is heard differently by each person", () => {
  for (const [index, moves] of choices.entries()) {
    for (const move of moves) {
      const exchanges = people.map(person => exchange(person, index, move));
      assert.equal(new Set(exchanges.map(result => result.line)).size, 1);
      assert.equal(new Set(exchanges.map(result => result.reply)).size, people.length);
      assert.equal(new Set(exchanges.map(result => result.thought)).size, people.length);
    }
  }
});

test("the farewell remembers what happened when the grinder went quiet", () => {
  for (const person of people) {
    const withPause = [choices[0][0], { intent: "pause", tone: "warm" }];
    const withQuestion = [choices[0][0], { intent: "change", tone: "warm" }];
    assert.equal(opening(person, 2, withPause), person.scenes[2].partings.pause);
    assert.notEqual(opening(person, 2, withPause), opening(person, 2, withQuestion));
  }
});

test("restoring an interrupted date keeps the reply visible without sharing mutable moves", () => {
  const raw = { moves: [choices[0][1]], showReply: true };
  const restored = restoreRun(raw);
  assert.deepEqual(restored, raw);
  assert.notEqual(restored.moves[0], raw.moves[0]);
});

test("incompatible or damaged saves restart only the affected conversation", () => {
  for (const raw of [
    null, {}, { moves: [], showReply: true },
    { moves: [null], showReply: false },
    { moves: [choices[1][0]], showReply: false },
    { moves: [{ intent: "ask", tone: "__proto__" }], showReply: true },
    { moves: [{ intent: "constructor", tone: "warm" }], showReply: false },
    { moves: [choices[0][0]], showReply: "yes" },
    { moves: choices.map(moves => moves[0]).concat(choices[0][0]), showReply: false }
  ]) {
    assert.deepEqual(restoreRun(raw), { moves: [], showReply: false });
  }
});
