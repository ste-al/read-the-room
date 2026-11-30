// The journal keeps found insights, saved moments, the latest guess for each date and who agreed to a
// second one. Every entry has its own key, so two tabs can add to it independently and follow each other
// through storage events. Without storage it still works until the page is closed or reloaded.
const cafeJournal = (() => {
  const story = typeof cafeStory === "undefined" ? require("./story.js") : cafeStory;
  const {
    tones, insights, people, newcomers, seconds, meetings, exchange, rating, validGuess, verdict, momentsOf, fromWeek, dateKey,
    acceptsInvite, agreed
  } = story;
  const prefix = "klapne-to.cafe.v1.";
  const notePrefix = prefix + "note.";
  const insightPrefix = prefix + "insight.";
  const guessPrefix = prefix + "guess.";
  const secondPrefix = prefix + "second.";
  // Every scene the journal knows: the first dates in the café, with those from the week and those met in
  // the city, then the walks and the meetings in the city.
  const partners = [...people, ...newcomers, ...seconds, ...meetings];
  // Whose yes opens a next scene, kept under "second.<id>": the walk after the café, or the café after the
  // city.
  const invitable = [...new Set([...seconds, ...newcomers].map(person => person.id))];

  // Every moment that can be saved: one for each scene, moment, intention and tone. On a date the week
  // leads to, a first moment played tired is a moment of its own, saved with how tired it was, and
  // admitting the tiredness is one more intention there.
  const catalog = [];
  for (const person of partners) {
    const tiring = fromWeek(person);
    for (const [index, moment] of momentsOf(person).entries()) {
      for (const intent of [...Object.keys(moment.intents), ...(index === 0 && tiring ? ["admit"] : [])]) {
        for (const tone of Object.keys(tones)) {
          const item = { key: [dateKey(person), index, intent, tone].join("."), person, index, intent, tone, tired: null };
          catalog.push(item);
          if (index === 0 && tiring && intent !== "admit") {
            for (const tired of ["mid", "low"]) catalog.push({ ...item, key: `${item.key}.${tired}`, tired });
          }
        }
      }
    }
  }

  // The latest guess for each person is kept as "guess:rating", both whole numbers from 1 to 10.
  function readGuess(value) {
    const match = /^(10|[1-9]):(10|[1-9])$/.exec(value || "");
    return match ? { guess: Number(match[1]), actual: Number(match[2]) } : null;
  }

  function open(storage) {
    const saved = new Set();
    const found = new Set();
    // The latest guess for each scene, by its key: "klara" for the café, "klara.druhe" for the walk,
    // "viktor.stena" for the meeting at the climbing gym.
    const guesses = new Map();
    // Who said yes to the next scene, and whose yes is not in storage yet.
    const accepted = new Set();
    const unsaved = new Set();
    let lasting = !!storage;

    try {
      if (storage) {
        for (const item of catalog) {
          if (storage.getItem(notePrefix + item.key) === "1") saved.add(item.key);
        }
        for (const id of Object.keys(insights)) {
          if (storage.getItem(insightPrefix + id) === "1") found.add(id);
        }
        for (const person of partners) {
          const record = readGuess(storage.getItem(guessPrefix + dateKey(person)));
          if (record) guesses.set(dateKey(person), record);
        }
        for (const id of invitable) {
          if (storage.getItem(secondPrefix + id) === "1") accepted.add(id);
        }
      }
    } catch {
      lasting = false;
    }

    function write(key, value) {
      if (!storage) return false;
      try {
        storage.setItem(key, value);
        return true;
      } catch {
        lasting = false;
        return false;
      }
    }

    // A yes that could not be stored stays in this tab and is tried again with the next change.
    function retry() {
      for (const id of unsaved) {
        if (write(secondPrefix + id, "1")) unsaved.delete(id);
      }
    }

    function accept(id) {
      if (accepted.has(id) && !unsaved.has(id)) return;
      accepted.add(id);
      if (write(secondPrefix + id, "1")) unsaved.delete(id);
      else unsaved.add(id);
    }

    // A scene that ended with a yes opens the next one for good, from the moment the answer is heard: the
    // walk after a first date, the café after a meeting in the city. The yes counts once: the run keeps a
    // mark, so a journal cleared later stays cleared until a new scene ends with a new yes. Returns whether
    // this call counted it, and the run needs saving.
    function recordYes(person, run) {
      retry();
      if (run.counted || !agreed(person, run)) return false;
      run.counted = true;
      accept(person.id);
      return true;
    }

    // A yes heard before the journal knew about walks: a saved moment with the answer to the invitation.
    for (const person of people) {
      const heard = Object.keys(tones).some(tone => saved.has(`${person.id}.2.invite.${tone}`));
      if (heard && acceptsInvite(person) && !accepted.has(person.id)) accept(person.id);
    }

    function saveNote(key) {
      if (!catalog.some(item => item.key === key)) return;
      retry();
      saved.add(key);
      write(notePrefix + key, "1");
    }

    // Seeing an insight in the Other Side adds it to the journal. Returns true the first time.
    function discover(id) {
      if (found.has(id)) return false;
      found.add(id);
      write(insightPrefix + id, "1");
      return true;
    }

    // The guess is written once, when the player makes or skips it. Coming back to an older
    // Other Side later never changes the journal's latest guess.
    function finishGuess(person, run, guess) {
      if (!run.guessing || (guess !== null && !validGuess(guess))) return false;
      retry();
      delete run.guessing;
      run.guess = guess;
      if (guess !== null) {
        const record = { guess, actual: rating(person, run.moves, run.arrival) };
        guesses.set(dateKey(person), record);
        write(guessPrefix + dateKey(person), record.guess + ":" + record.actual);
      }
      return true;
    }

    // What the Other Side shows for a finished date. The insights it reveals go to the journal,
    // and fresh lists those seen for the first time, in the order they appear. A first date that
    // ended with a yes at the door opens the second one, for good, and shows its invitation while the
    // walk is open.
    function openRecap(person, run) {
      const fresh = new Set();
      const results = run.moves.map((move, index) => exchange(person, index, move, run.arrival));
      const outcome = verdict(person, run);
      for (const id of [...results.map(result => result.insight), outcome.insight]) {
        if (id && discover(id)) fresh.add(id);
      }
      recordYes(person, run);
      return { results, outcome, fresh, agreed: agreed(person, run) && accepted.has(person.id) };
    }

    // Applies a change made in another tab. Returns true when the journal changed.
    function receive(key, value) {
      if (key === null) {
        saved.clear();
        found.clear();
        guesses.clear();
        accepted.clear();
        unsaved.clear();
        return true;
      }
      if (key.startsWith(notePrefix)) {
        const note = key.slice(notePrefix.length);
        if (!catalog.some(item => item.key === note)) return false;
        if (value === "1") saved.add(note);
        else saved.delete(note);
        return true;
      }
      if (key.startsWith(insightPrefix)) {
        const id = key.slice(insightPrefix.length);
        if (!Object.hasOwn(insights, id)) return false;
        if (value === "1") found.add(id);
        else found.delete(id);
        return true;
      }
      if (key.startsWith(guessPrefix)) {
        const date = key.slice(guessPrefix.length);
        if (!partners.some(person => dateKey(person) === date)) return false;
        const record = readGuess(value);
        if (record) guesses.set(date, record);
        else guesses.delete(date);
        return true;
      }
      if (key.startsWith(secondPrefix)) {
        const id = key.slice(secondPrefix.length);
        if (!invitable.includes(id)) return false;
        if (value === "1") {
          accepted.add(id);
          unsaved.delete(id);
        } else {
          accepted.delete(id);
          unsaved.delete(id);
        }
        return true;
      }
      return false;
    }

    return {
      saved, found, guesses, accepted, saveNote, discover, finishGuess, openRecap, recordYes, receive,
      get lasting() {
        return lasting;
      }
    };
  }

  return { prefix, partners, invitable, catalog, open };
})();

if (typeof module !== "undefined" && module.exports) module.exports = cafeJournal;
