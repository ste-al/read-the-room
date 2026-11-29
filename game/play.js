(() => {
  "use strict";
  const { tones, meters, baseline, insights, moments, people, exchange, opening, restoreRun, standing } = cafeStory;
  const { prefix, catalog } = cafeJournal;
  const { landings } = dailyStory;
  const dailyPrefix = "klapne-to.daily.v1.";
  const main = document.querySelector("main");
  const runs = new Map();
  // Today's Situace dne and how far the player got. It is loaded again when the day changes.
  let daily = null;
  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    // A blocked store keeps the journal only for this visit.
  }
  const journal = cafeJournal.open(storage);
  const { saved, found, guesses } = journal;

  // The first place in the café where each insight turns up, for the journal's locked cards.
  const places = {};
  for (const person of people) {
    for (const [index, moment] of moments.entries()) {
      for (const intent of Object.keys(moment.intents)) {
        const insight = person.scenes[index].answers[intent].insight;
        if (!places[insight]) places[insight] = { person, index };
      }
    }
  }
  const dailyInsights = new Set(dailyStory.situations.flatMap(situation =>
    situation.moments.flatMap(moment => Object.values(moment.options).map(option => option.insight))));

  function getRun(person) {
    if (!runs.has(person.id)) {
      let data;
      try {
        data = JSON.parse(sessionStorage.getItem(prefix + person.id));
      } catch {
        // A blocked store or an old, incomplete save starts a fresh conversation.
      }
      runs.set(person.id, restoreRun(data));
    }
    return runs.get(person.id);
  }

  function storeRun(person, run) {
    runs.set(person.id, run);
    try {
      sessionStorage.setItem(prefix + person.id, JSON.stringify(run));
    } catch {
      // This tab can still play through to the end using the in-memory run.
    }
  }

  function points(count) {
    return count === 1 ? "bod" : count >= 2 && count <= 4 ? "body" : "bodů";
  }

  function updateCount() {
    document.getElementById("count").textContent = saved.size + found.size;
  }

  function showPage(html, title, focus = true) {
    main.innerHTML = html;
    document.title = title + " · Klapne to?";
    if (focus) {
      const heading = main.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  // Czech past tense follows the person's grammatical gender.
  function g(person, masculine, feminine) {
    return person.gender === "f" ? feminine : masculine;
  }

  function avatar(person) {
    return `<span class="avatar ${person.id}" aria-hidden="true">${person.name[0]}</span>`;
  }

  function personLabel(person) {
    return `<div class="speaker">${avatar(person)}<div><strong>${person.name}, ${person.age}</strong>
      <span>${person.job}</span></div></div>`;
  }

  function shiftList(effects) {
    const items = meters.filter(meter => effects[meter.id]).map(meter => {
      const delta = effects[meter.id];
      return `<li class="${delta > 0 ? "up" : "down"}">${meter.label} ${delta > 0 ? "+" : "−"}${Math.abs(delta)}</li>`;
    }).join("");
    return `<ul class="shifts" aria-label="Jak se pohnuly ukazatele">${items}</ul>`;
  }

  function insightBody(id, level, fresh = false) {
    const item = insights[id];
    const source = item.source.url
      ? `<a href="${item.source.url}" target="_blank" rel="noopener noreferrer">${item.source.label}<span class="sr-only"> (otevře se v novém okně)</span></a>`
      : item.source.label;
    return `<p class="eyebrow">Poznatek · ${item.category}${fresh ? ' <span class="new">Nový v deníku</span>' : ""}</p>
      <h${level}>${item.title}</h${level}>
      <p>${item.text}</p>
      <p class="tip"><strong>Do života:</strong> ${item.tip}</p>
      <p class="source">Zdroj: ${source}</p>`;
  }

  function standingPanel(person, values, heading, unseen) {
    const top = Math.max(...Object.values(person.weights));
    const rows = meters.map(meter => {
      const key = person.weights[meter.id] === top;
      return `<li${key ? ' class="key"' : ""}><span>${meter.label}${key ? " <small>nejdůležitější</small>" : ""}</span>
        <span class="bar" aria-hidden="true"><i style="width: ${values[meter.id]}%"></i></span>
        <strong>${values[meter.id]}</strong></li>`;
    }).join("");
    return `<section class="standing panel" aria-labelledby="standing-title">
      <h2 id="standing-title">${heading}</h2>
      <p>${person.values}</p>
      <ul class="meters">${rows}</ul>
      <p class="fineprint">Všech pět ukazatelů začínalo na ${baseline} ze 100. ${unseen}</p>
    </section>`;
  }

  function home(focus) {
    const cards = people.map(person => {
      const run = getRun(person);
      let action = "Přisednout si";
      if (run.moves.length) action = "Pokračovat v rande";
      if (run.moves.length === moments.length && !run.showReply) action = "Otevřít Druhou stranu";
      return `<a class="person-card" href="#rande/${person.id}">
        ${personLabel(person)}
        <p>„${person.message}“</p>
        <span class="card-action">${action}<span aria-hidden="true">→</span></span>
      </a>`;
    }).join("");
    showPage(`<section class="hero">
      <div class="hero-copy"><p class="eyebrow">Kavárna Lahůdka</p>
        <h1>S kým si dáš kafe?</h1>
        <p>Vyber si společnost ke stolu. Po třech replikách zjistíš, jak váš rozhovor prožíval ten druhý.</p>
      </div>
      <img src="game/lahudka.svg" width="528" height="300" alt="U okna v podvečerní kavárně čekají dva šálky.">
    </section>
    <section aria-label="S kým se můžeš setkat" class="people">${cards}</section>
    ${dailyTeaser()}`, "Kavárna Lahůdka", focus);
  }

  function dateHeader(index) {
    const progress = moments.map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`).join("");
    return `<header class="page-title">
      <p class="eyebrow">Kavárna Lahůdka · moment ${index + 1} ze ${moments.length}</p>
      <h1>${moments[index].title}</h1>
      <div class="progress" aria-hidden="true">${progress}</div>
    </header>`;
  }

  // The first option starts selected unless checked says otherwise; -1 leaves the choice open.
  function radios(name, entries, checked = 0) {
    return entries.map(([value, label], i) =>
      `<label class="option"><input type="radio" name="${name}" value="${value}" ${i === checked ? "checked" : ""}>
        <span>${label}</span></label>`
    ).join("");
  }

  function choose(person, run, focus) {
    const index = run.moves.length;
    const moment = moments[index];
    const intentLabels = Object.entries(moment.intents).map(([id, intent]) => [id, intent.label]);
    showPage(`${dateHeader(index)}<div class="play-grid">
      <section class="voice" aria-label="U stolu">${personLabel(person)}
        <blockquote>„${opening(person, index, run.moves)}“</blockquote>
        <div class="cue"><h2>Čeho si můžeš všimnout</h2><p>${person.scenes[index].signal}</p></div>
      </section>
      <form class="panel controls">
        <fieldset><legend>Co chceš udělat?</legend>
          <div class="options">${radios("intent", intentLabels)}</div></fieldset>
        <fieldset><legend>Jak to řekneš?</legend>
          <div class="options tones">${radios("tone", Object.entries(tones))}</div></fieldset>
        <div class="line-preview"><span class="label">Tvoje replika</span><p id="line" aria-live="polite"></p></div>
        <button class="primary" type="submit">Říct <span aria-hidden="true">→</span></button>
      </form></div>`, moment.title, focus);
    const form = main.querySelector("form");
    function choice() {
      return { intent: form.elements.intent.value, tone: form.elements.tone.value };
    }
    function preview() {
      document.getElementById("line").textContent = "„" + exchange(person, index, choice()).line + "“";
    }
    preview();
    form.addEventListener("change", preview);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (run.showReply || run.moves.length !== index) return;
      run.moves.push(choice());
      run.showReply = true;
      storeRun(person, run);
      showDate(person);
    });
  }

  function reply(person, run, focus) {
    const index = run.moves.length - 1;
    const result = exchange(person, index, run.moves[index]);
    showPage(`${dateHeader(index)}<div class="conversation">
      <div class="my-line"><span class="label">Tvoje replika</span><p>„${result.line}“</p></div>
      <section class="voice">${personLabel(person)}<blockquote>„${result.reply}“</blockquote></section>
      <button class="primary" id="next" type="button">${index === moments.length - 1 ? "Otevřít Druhou stranu" : "Pokračovat"} <span aria-hidden="true">→</span></button>
    </div>`, "Odpověď u stolu", focus);
    document.getElementById("next").addEventListener("click", () => {
      if (!run.showReply) return;
      run.showReply = false;
      // After the last answer the date waits for the player's guess before the Other Side opens.
      if (run.moves.length === moments.length) run.guessing = true;
      storeRun(person, run);
      showDate(person);
    });
  }

  function comparison(person, index, move) {
    const alternatives = catalog.filter(item => item.person === person && item.index === index &&
      (item.intent !== move.intent || item.tone !== move.tone));
    const options = alternatives.map(item =>
      `<option value="${item.key}">${moments[index].intents[item.intent].label} · ${tones[item.tone]}</option>`
    ).join("");
    return `<details class="compare"><summary>Co kdyby…</summary>
      <label>Jiná replika <select><option value="">Vyber jinou možnost</option>${options}</select></label>
      <div class="alternative" aria-live="polite"></div></details>`;
  }

  function rememberLabel() {
    return journal.lasting ? "Uloženo v deníku" : "Uloženo pro tuto návštěvu";
  }

  function verdictPanel(person, outcome, isNew) {
    const theirs = `<p><span>${person.name}</span><strong>${outcome.actual}</strong><span>z 10</span></p>`;
    if (outcome.guess === null) {
      return `<section class="verdict panel" aria-labelledby="verdict-title">
        <h2 id="verdict-title">Jak večer hodnotí ${person.name}</h2>
        <div class="scores">${theirs}</div>
        <p>Příště si nejdřív zkus tipnout, jak to ${person.toName} připadalo. Teprve pak uvidíš, jak dobře čteš lidi.</p>
      </section>`;
    }
    const { difference } = outcome;
    let message = "Skoro trefa, liší se o jeden bod.";
    if (difference === 0) message = "Přesná trefa.";
    if (difference <= -2) {
      message = `Tvůj odhad byl o ${-difference} ${points(-difference)} výš. Projdi si chvíle níž a uvidíš, co ${person.toName} chybělo.`;
    }
    if (outcome.insight) {
      // After a spoken no the panel points to the no, not to advice about asking again.
      message = `${person.name} si večer ${g(person, "užil", "užila")} víc, než ukazoval tvůj odhad. ` +
        (outcome.declined
          ? `Další rande ale nechce a ${g(person, "jeho", "její")} odpověď u dveří platí. `
          : "Lidé po rozhovoru často podceňují, jak moc se druhému líbili. ") +
        `Víc v poznatku <a href="#denik/${outcome.insight}">${insights[outcome.insight].title}</a>.` +
        (isNew ? ' <span class="new">Nový v deníku</span>' : "");
    }
    return `<section class="verdict panel" aria-labelledby="verdict-title">
      <h2 id="verdict-title">Tvůj odhad a skutečnost</h2>
      <div class="scores"><p><span>Tvůj odhad</span><strong>${outcome.guess}</strong><span>z 10</span></p>${theirs}</div>
      <p>${message}</p>
    </section>`;
  }

  function guessPage(person, run, focus) {
    const scale = Array.from({ length: 10 }, (_, i) =>
      `<label class="option"><input type="radio" name="guess" value="${i + 1}"><span>${i + 1}</span></label>`).join("");
    showPage(`<header class="page-title reveal"><p class="eyebrow">Cestou domů · ${person.name}</p>
      <h1>Než otevřeš Druhou stranu</h1>
      <p>Tipni si, jak se ${person.toName} večer líbil. Pak uvidíš, jak to bylo doopravdy.</p></header>
      <form class="panel guess" novalidate>
        <fieldset><legend>Jak se ${person.toName} večer líbil? <span class="sr-only">1 znamená vůbec, 10 moc.</span></legend>
          <div class="options scale">${scale}</div>
          <div class="scale-ends" aria-hidden="true"><span>1 · vůbec</span><span>10 · moc</span></div>
        </fieldset>
        <p class="form-error" id="guess-error" role="alert"></p>
        <div class="guess-actions"><button class="primary" type="submit">Ukázat Druhou stranu <span aria-hidden="true">→</span></button>
          <button class="secondary" type="button" id="skip-guess">Přeskočit odhad</button></div>
      </form>`, "Tvůj odhad", focus);
    const form = main.querySelector("form");
    const error = document.getElementById("guess-error");
    function finish(guess) {
      if (!journal.finishGuess(person, run, guess)) return;
      storeRun(person, run);
      showDate(person);
    }
    form.addEventListener("change", () => {
      error.textContent = "";
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const value = form.elements.guess.value;
      if (!value) {
        error.textContent = "Vyber číslo od 1 do 10, nebo odhad přeskoč.";
        form.querySelector("input").focus();
        return;
      }
      finish(Number(value));
    });
    document.getElementById("skip-guess").addEventListener("click", () => finish(null));
  }

  function recap(person, run, focus) {
    const { results, outcome, fresh } = journal.openRecap(person, run);
    const cards = results.map((result, index) => {
      const move = run.moves[index];
      const key = [person.id, index, move.intent, move.tone].join(".");
      const stored = saved.has(key);
      return `<article class="memory">
        <h2>${moments[index].title}</h2>
        <p class="spoken"><strong>Ty</strong> „${result.line}“</p>
        <p class="spoken"><strong>${person.name}</strong> „${result.reply}“</p>
        <div class="noticed"><span class="label">${person.name} si ${g(person, "všiml", "všimla")}</span><p>${result.saw}</p></div>
        <div class="thought"><span class="label">V duchu</span><blockquote>„${result.thought}“</blockquote></div>
        <div class="why"><span class="label">Proč</span><p class="note">${result.note}</p>${shiftList(result.effects)}</div>
        <div class="insight">${insightBody(result.insight, 3, fresh.has(result.insight))}</div>
        <div class="recap-actions"><button class="save" data-note="${key}" ${stored ? "disabled" : ""}>
          ${stored ? rememberLabel() : "Uložit chvíli do deníku"}</button></div>
        ${comparison(person, index, move)}
      </article>`;
    }).join("");
    // A card that one of the moments already shows is not marked new a second time.
    const verdictIsNew = fresh.has(outcome.insight) && !results.some(result => result.insight === outcome.insight);
    showPage(`<header class="page-title reveal"><p class="eyebrow">Cestou domů · ${person.name}</p>
      <h1>Druhá strana</h1><p>Vrať se ke třem chvílím u stolu očima svého protějšku.</p></header>
      ${verdictPanel(person, outcome, verdictIsNew)}
      <div class="memories">${cards}</div>
      ${standingPanel(person, standing(person, run.moves), `Jak večer ${g(person, "vnímal", "vnímala")} ${person.name}`,
        "U stolu je nevidíš, stejně jako v životě.")}
      <div class="end-actions"><a class="primary" href="#kavarna">Vybrat jiné rande</a>
        <button type="button" class="secondary" id="replay">Zahrát stejné rande znovu</button></div>`, "Druhá strana", focus);
    updateCount();
    if (fresh.size) {
      document.getElementById("notice").textContent = (fresh.size === 1 ? "Nový poznatek v deníku: " : "Nové poznatky v deníku: ") +
        [...fresh].map(id => insights[id].title).join(", ");
    }
    for (const button of main.querySelectorAll("[data-note]")) {
      button.addEventListener("click", () => {
        journal.saveNote(button.dataset.note);
        updateCount();
        button.textContent = rememberLabel();
        button.disabled = true;
        document.getElementById("notice").textContent = button.closest("article").querySelector("h2").textContent + " · " + rememberLabel();
      });
    }
    for (const details of main.querySelectorAll(".compare")) {
      const select = details.querySelector("select");
      select.addEventListener("change", () => {
        const item = catalog.find(entry => entry.key === select.value);
        const output = details.querySelector(".alternative");
        if (!item) {
          output.replaceChildren();
          return;
        }
        const result = exchange(item.person, item.index, item);
        output.innerHTML = `<p><strong>Ty</strong> „${result.line}“</p>
          <p><strong>${person.name}</strong> „${result.reply}“</p><p><strong>V duchu</strong> „${result.thought}“</p>
          ${shiftList(result.effects)}`;
      });
    }
    document.getElementById("replay").addEventListener("click", () => {
      storeRun(person, restoreRun(null));
      showDate(person);
    });
  }

  function showDate(person, focus = true) {
    const run = getRun(person);
    if (run.showReply) reply(person, run, focus);
    else if (run.moves.length < moments.length) choose(person, run, focus);
    else if (run.guessing) guessPage(person, run, focus);
    else recap(person, run, focus);
  }

  function todayDaily() {
    return dailyStory.forDay(dailyStory.dayKey());
  }

  // What is saved for a day, with the situation the save was started with. A day without a save
  // gets its own situation again. Null when storage is blocked; the run in memory counts then.
  function savedDaily(day) {
    try {
      return dailyStory.resolve(dailyStory.forNumber(day.number), JSON.parse(storage.getItem(dailyPrefix + day.key)));
    } catch {
      return null;
    }
  }

  function memoryDaily(day) {
    return daily && daily.day.key === day.key ? daily : null;
  }

  function startedDaily(day) {
    const found = savedDaily(day) || memoryDaily(day);
    return Boolean(found && found.run.moves.length);
  }

  // Opens a day's situation as it is saved now and tidies away days that are long gone.
  function openDaily(day) {
    daily = savedDaily(day) || memoryDaily(day) || { day, run: { moves: [], showReply: false } };
    try {
      const keys = [];
      for (let i = 0; i < storage.length; i++) {
        const name = storage.key(i);
        if (name && name.startsWith(dailyPrefix)) keys.push(name.slice(dailyPrefix.length));
      }
      for (const key of dailyStory.older(keys, day.key)) storage.removeItem(dailyPrefix + key);
    } catch {
      // Without storage there is nothing to tidy up.
    }
    return daily;
  }

  function storeDaily() {
    try {
      storage.setItem(dailyPrefix + daily.day.key, JSON.stringify({ situation: daily.day.situation.id, ...daily.run }));
    } catch {
      // The run in memory still lets this tab finish the situation.
    }
  }

  // A move, or going on from a reply, belongs to the day and the state this page showed.
  // If another tab has played on meanwhile, its saved state wins and is shown instead.
  function commitDaily(day, shown, option) {
    const current = savedDaily(day) || memoryDaily(day) || { day, run: shown };
    const { run, written } = dailyStory.step(current.day.situation, current.run, shown, option);
    daily = { day: current.day, run };
    if (written) storeDaily();
    showDaily(current.day);
  }

  function finishedDaily(day, run) {
    return !run.showReply && run.moves.length === day.situation.moments.length;
  }

  function teaserContent() {
    const today = todayDaily();
    const { day, run } = savedDaily(today) || memoryDaily(today) || { day: today, run: { moves: [], showReply: false } };
    const action = finishedDaily(day, run) ? "Dnešní výsledek" : run.moves.length ? "Dohrát situaci" : "Zahrát si";
    return `<span class="eyebrow">Situace dne č. ${day.number} · stejná pro všechny</span>
      <strong>${day.situation.title}</strong>
      <span class="card-action">${action}<span aria-hidden="true">→</span></span>`;
  }

  function dailyTeaser() {
    return `<a class="daily-teaser" href="#situace">${teaserContent()}</a>`;
  }

  // Someone else in the scene, like a friend or a parent.
  function sideLabel(name) {
    return `<div class="speaker"><span class="avatar side" aria-hidden="true">${name[0]}</span><div><strong>${name}</strong></div></div>`;
  }

  // Shown once after a link led somewhere other than the situation it asked for.
  let dailyRedirect = "";

  function dateLabel(key) {
    const [, month, date] = key.split("-").map(Number);
    return `${date}. ${month}.`;
  }

  // A line under the heading when the page is not today's situation.
  function dailyNote(day) {
    if (dailyRedirect) {
      const note = dailyRedirect;
      dailyRedirect = "";
      return `<p class="daily-note">${note}</p>`;
    }
    const today = todayDaily();
    if (day.number >= today.number) return "";
    // The date ends with a full stop, which also ends the sentence.
    return `<p class="daily-note">Tohle je Situace dne č. ${day.number} z ${dateLabel(day.key)} Mezitím začala nová.
      <a href="#situace">Zahrát dnešní situaci č. ${today.number}</a></p>`;
  }

  function dailyHeader(day, index) {
    const { moments: steps } = day.situation;
    const progress = steps.map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`).join("");
    return `<header class="page-title">
      <p class="eyebrow">Situace dne č. ${day.number} · tah ${index + 1} ze ${steps.length}</p>
      <h1>${steps[index].title}</h1>
      <div class="progress" aria-hidden="true">${progress}</div>
    </header>${dailyNote(day)}`;
  }

  function dailyChoose(day, run, focus) {
    const { situation } = day;
    const index = run.moves.length;
    const moment = situation.moments[index];
    const entries = dailyStory.order(situation, index).map(option => [option, moment.options[option].label]);
    showPage(`${dailyHeader(day, index)}
      ${index === 0 ? `<section class="panel setting" aria-labelledby="setting-title"><h2 id="setting-title">${situation.title}</h2>
        <p>${situation.setting}</p></section>` : ""}
      <div class="play-grid">
        <section class="voice" aria-label="Co se děje">
          ${moment.scene ? `<p class="scene">${moment.scene}</p>` : ""}
          ${moment.speaker ? sideLabel(moment.speaker) : personLabel(situation.person)}
          <blockquote>„${moment.opening}“</blockquote>
          <div class="cue"><h2>Čeho si můžeš všimnout</h2><p>${moment.signal}</p></div>
        </section>
        <form class="panel controls" novalidate>
          <fieldset><legend>Co uděláš?</legend>
            <div class="options moves">${radios("move", entries, -1)}</div></fieldset>
          <p class="form-error" id="move-error" role="alert"></p>
          <div class="line-preview"><span class="label">Tvoje replika</span><p id="line" aria-live="polite">Vyber tah a uvidíš, co řekneš.</p></div>
          <button class="primary" type="submit">Udělat tah <span aria-hidden="true">→</span></button>
        </form></div>`, `${moment.title} · Situace dne`, focus);
    const form = main.querySelector("form");
    const error = document.getElementById("move-error");
    form.addEventListener("change", () => {
      error.textContent = "";
      document.getElementById("line").textContent = "„" + moment.options[form.elements.move.value].line + "“";
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const option = form.elements.move.value;
      if (!option) {
        error.textContent = "Vyber jeden ze tří tahů.";
        form.querySelector("input").focus();
        return;
      }
      commitDaily(day, run, option);
    });
  }

  function dailyReply(day, run, focus) {
    const { situation } = day;
    const index = run.moves.length - 1;
    const result = dailyStory.exchange(situation, index, run.moves[index]);
    const last = index === situation.moments.length - 1;
    showPage(`${dailyHeader(day, index)}<div class="conversation">
      <div class="my-line"><span class="label">Tvoje replika</span><p>„${result.line}“</p></div>
      <section class="voice">${result.speaker ? sideLabel(result.speaker) : personLabel(situation.person)}
        <blockquote>„${result.reply}“</blockquote></section>
      <button class="primary" id="next" type="button">${last ? "Ukázat výsledek" : "Pokračovat"} <span aria-hidden="true">→</span></button>
    </div>`, "Odpověď · Situace dne", focus);
    document.getElementById("next").addEventListener("click", () => commitDaily(day, run));
  }

  async function shareResult(text) {
    const status = document.getElementById("share-status");
    const copy = main.querySelector(".share-copy");
    status.textContent = "";
    if (navigator.share) {
      try {
        await navigator.share({ text });
        status.textContent = "Hotovo, výsledek je nasdílený.";
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Výsledek je ve schránce. Vlož ho kamarádům do chatu.";
    } catch {
      const area = copy.querySelector("textarea");
      area.value = text;
      copy.hidden = false;
      area.focus();
      area.select();
      status.textContent = "Výsledek se nepodařilo zkopírovat. Zkopíruj si ho z pole níž.";
    }
  }

  function dailyResult(day, run, focus) {
    const { situation } = day;
    const landed = run.moves.map((option, index) => dailyStory.landing(situation, index, option));
    const words = landed.map(kind => landings[kind].word);
    const result = dailyStory.outcome(situation, run.moves);
    const rows = run.moves.map((option, index) => `<li><span class="square ${landed[index]}" aria-hidden="true"></span>
      <span>${situation.moments[index].options[option].label}</span><strong class="${landed[index]}">${words[index]}</strong></li>`).join("");
    const later = day.number < todayDaily().number ? "Dnešní situace už čeká." : "Zítra přijde nová situace.";
    showPage(`<header class="page-title"><p class="eyebrow">Situace dne č. ${day.number} · stejná pro všechny</p>
        <h1>${situation.title}</h1></header>${dailyNote(day)}
      <div class="daily-result">
        <p class="panel setting">${situation.setting}</p>
        <section class="panel tally" aria-labelledby="moves-title"><h2 id="moves-title">Tvoje tři tahy</h2><ol>${rows}</ol></section>
        <div class="outcome"><h2>${result}</h2><p>Proč, ukáže Druhá strana. ${later}</p></div>
        <section class="share-card" aria-label="Náhled sdílení">
          <p class="share-head"><span>Klapne to? · Situace dne č. ${day.number}</span><span aria-hidden="true">náhled sdílení</span></p>
          <div class="squares" role="img" aria-label="Výsledek: ${words.join(", ")}">${landed.map(kind => `<i class="square ${kind}"></i>`).join("")}</div>
          <p class="share-line">${dailyStory.shareLine(situation, run.moves)}</p>
        </section>
        <div class="end-actions"><a class="secondary" href="#situace/${day.number}/druha-strana">Druhá strana</a>
          <button class="primary" type="button" id="share"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>Sdílet výsledek</button></div>
        <p class="share-status" id="share-status" role="status"></p>
        <label class="share-copy" hidden>Výsledek ke zkopírování<textarea readonly rows="4"></textarea></label>
      </div>`, "Situace dne", focus);
    document.getElementById("share").addEventListener("click", () => shareResult(dailyStory.shareText(day, run.moves)));
  }

  function dailyComparison(situation, index, chosen) {
    const options = dailyStory.order(situation, index).filter(option => option !== chosen)
      .map(option => `<option value="${option}">${situation.moments[index].options[option].label}</option>`).join("");
    return `<details class="compare" data-index="${index}"><summary>Co kdyby…</summary>
      <label>Jiný tah <select><option value="">Vyber jiný tah</option>${options}</select></label>
      <div class="alternative" aria-live="polite"></div></details>`;
  }

  function dailyRecap(asked, focus) {
    const { day, run } = openDaily(asked);
    if (!finishedDaily(day, run)) {
      // The Other Side opens only after the last move.
      history.replaceState(null, "", `#situace/${day.number}`);
      showDaily(day, focus);
      return;
    }
    const { situation } = day;
    const { person } = situation;
    const fresh = new Set();
    const results = run.moves.map((option, index) => dailyStory.exchange(situation, index, option));
    for (const result of results) {
      if (journal.discover(result.insight)) fresh.add(result.insight);
    }
    const cards = results.map((result, index) => `<article class="memory">
        <h2>${situation.moments[index].title}</h2>
        <p class="spoken"><strong>Ty</strong> „${result.line}“</p>
        <p class="spoken"><strong>${result.speaker || person.name}</strong> „${result.reply}“</p>
        <div class="noticed"><span class="label">${person.name} si ${g(person, "všiml", "všimla")}</span><p>${result.saw}</p></div>
        <div class="thought"><span class="label">V duchu</span><blockquote>„${result.thought}“</blockquote></div>
        <div class="why"><span class="label">Proč</span><p class="note">${result.note}</p>${shiftList(result.effects)}</div>
        <div class="insight">${insightBody(result.insight, 3, fresh.has(result.insight))}</div>
        ${dailyComparison(situation, index, run.moves[index])}
      </article>`).join("");
    showPage(`<header class="page-title reveal"><p class="eyebrow">Situace dne č. ${day.number} · ${situation.title}</p>
        <h1>Druhá strana</h1><p>Projdi si svoje tři tahy tak, jak je ${g(person, "prožil", "prožila")} ${person.name}.</p></header>
      ${dailyNote(day)}
      <div class="memories">${cards}</div>
      ${standingPanel(person, dailyStory.standing(situation, run.moves), `Jak to ${g(person, "vnímal", "vnímala")} ${person.name}`,
        "Během situace je nevidíš, stejně jako v životě.")}
      <div class="end-actions"><a class="primary" href="#situace/${day.number}">Zpět na výsledek</a>
        <a class="secondary" href="#kavarna">Do kavárny</a></div>`, "Druhá strana · Situace dne", focus);
    updateCount();
    if (fresh.size) {
      document.getElementById("notice").textContent = (fresh.size === 1 ? "Nový poznatek v deníku: " : "Nové poznatky v deníku: ") +
        [...fresh].map(id => insights[id].title).join(", ");
    }
    for (const details of main.querySelectorAll(".compare")) {
      const index = Number(details.dataset.index);
      const select = details.querySelector("select");
      select.addEventListener("change", () => {
        const output = details.querySelector(".alternative");
        if (!Object.hasOwn(situation.moments[index].options, select.value)) {
          output.replaceChildren();
          return;
        }
        const result = dailyStory.exchange(situation, index, select.value);
        output.innerHTML = `<p><strong>Ty</strong> „${result.line}“</p>
          <p><strong>${result.speaker || person.name}</strong> „${result.reply}“</p><p><strong>V duchu</strong> „${result.thought}“</p>
          <p><strong>Výsledek:</strong> ${landings[dailyStory.landing(situation, index, select.value)].word}</p>
          ${shiftList(result.effects)}`;
      });
    }
  }

  function showDaily(asked, focus = true) {
    const { day, run } = openDaily(asked);
    if (run.showReply) dailyReply(day, run, focus);
    else if (run.moves.length < day.situation.moments.length) dailyChoose(day, run, focus);
    else dailyResult(day, run, focus);
  }

  // #situace is today's situation. A number keeps a shared or unfinished earlier day: that one
  // opens if the player has started it, otherwise today's opens with a note.
  function dailyRoute(match, focus) {
    const today = todayDaily();
    let day = today;
    let other = Boolean(match[2]);
    if (match[1]) {
      const number = Number(match[1]);
      if (number === today.number || (number >= 1 && number < today.number && startedDaily(dailyStory.forNumber(number)))) {
        day = dailyStory.forNumber(number);
      } else {
        other = false;
        if (number > today.number) dailyRedirect = `Situace dne č. ${number} u tebe ještě nezačala. Dnes je na řadě č. ${today.number}.`;
        else if (number >= 1) dailyRedirect = `Situace dne č. ${number} už skončila. Dnes je na řadě č. ${today.number}.`;
      }
    }
    const path = `#situace/${day.number}${other ? "/druha-strana" : ""}`;
    if (location.hash !== path) history.replaceState(null, "", path);
    if (other) dailyRecap(day, focus);
    else showDaily(day, focus);
  }

  function savedMomentCard(item) {
    const result = exchange(item.person, item.index, item);
    const card = document.createElement("article");
    card.className = "journal-card";
    card.dataset.moment = item.key;
    card.innerHTML = `<p class="eyebrow">${item.person.name} · ${moments[item.index].title}</p>
      <h3>${moments[item.index].intents[item.intent].label} · ${tones[item.tone]}</h3>
      <p>${result.note}</p>
      <details><summary>Připomenout rozhovor</summary>
        <p><strong>Ty</strong> „${result.line}“</p><p><strong>${item.person.name}</strong> „${result.reply}“</p>
        <p><strong>V duchu</strong> „${result.thought}“</p></details>`;
    return card;
  }

  function amount(value) {
    const size = Math.abs(value);
    return Number.isInteger(size) ? `${size} ${points(size)}` : `${size.toLocaleString("cs-CZ")} bodu`;
  }

  function guessSummary() {
    const differences = [...guesses.values()].map(({ guess, actual }) => actual - guess);
    const mean = values => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 10) / 10;
    const average = mean(differences);
    const spread = mean(differences.map(Math.abs));
    const lead = differences.length === 1 ? "Odhaduješ" : "V průměru odhaduješ";
    if (spread < 1) {
      return differences.length === 1 ? "Tvůj odhad sedí přesně." : "Tvoje odhady zatím sedí. V průměru se od skutečnosti liší méně než o bod.";
    }
    if (differences.some(value => value > 0) && differences.some(value => value < 0)) {
      return `Jednou tipuješ výš, jindy níž. Od skutečnosti se tvůj odhad liší v průměru o ${amount(spread)}.`;
    }
    if (average > 0) return `${lead} o ${amount(average)} níž, než jak večer vnímal protějšek. Možná se líbíš víc, než si myslíš.`;
    return `${lead} o ${amount(average)} výš, než jak večer vnímal protějšek.`;
  }

  function syncJournal() {
    const grid = document.getElementById("journal-insights");
    if (!grid) return;
    const focused = document.activeElement;
    const empty = !found.size && !saved.size;
    document.getElementById("journal-progress").textContent = `${found.size} z ${grid.childElementCount} poznatků`;
    document.getElementById("journal-start").hidden = !empty;
    document.getElementById("saved-section").hidden = empty;
    document.getElementById("no-moments").hidden = saved.size > 0;
    document.getElementById("guess-section").hidden = guesses.size === 0;
    if (guesses.size) {
      document.getElementById("guess-summary").textContent = guessSummary();
      document.getElementById("guess-list").innerHTML = people.filter(person => guesses.has(person.id)).map(person => {
        const { guess, actual } = guesses.get(person.id);
        return `<li><strong>${person.name}</strong><span>tvůj odhad ${guess} · ${person.name} ${actual} z 10</span></li>`;
      }).join("");
    }

    for (const card of grid.children) {
      const id = card.dataset.insight;
      const unlocked = found.has(id);
      const state = unlocked ? "insight-entry" : "locked";
      if (card.classList.contains(state)) continue;
      card.className = "journal-card " + state;
      // The liking gap belongs to the guess on the way home, not to a moment at the table.
      const place = places[id];
      let hint = "Najdeš ho cestou domů, když si tipneš, jak se protějšku večer líbil.";
      if (place) hint = `Najdeš ho na rande s ${place.person.withName} ve chvíli „${moments[place.index].title}“.`;
      else if (dailyInsights.has(id)) hint = "Najdeš ho v Situaci dne.";
      card.innerHTML = unlocked ? insightBody(id, 3) : `<p class="eyebrow">${insights[id].category}</p>
        <h3>Zatím neobjeveno</h3>
        <p>${hint}</p>`;
    }

    // Keep existing details and links in place when another tab updates the journal.
    const list = document.getElementById("saved-moments");
    for (const card of Array.from(list.children)) {
      if (!saved.has(card.dataset.moment)) card.remove();
    }
    const entries = catalog.filter(item => saved.has(item.key));
    entries.forEach((item, index) => {
      const current = list.children.item(index);
      if (current?.dataset.moment !== item.key) list.insertBefore(savedMomentCard(item), current);
    });
    if (focused && (!focused.isConnected || focused.closest("[hidden]"))) {
      main.querySelector("h1").focus({ preventScroll: true });
    }
  }

  function journalPage(focus, target) {
    const cards = Object.keys(insights).map(id => `<article id="poznatek-${id}" data-insight="${id}"></article>`).join("");
    showPage(`<header class="page-title"><h1 tabindex="-1">Deník poznatků</h1><p id="journal-progress"></p></header>
      ${!journal.lasting ? '<p class="storage-note">Prohlížeč nepovolil trvalé uložení. Deník zůstane dostupný do zavření nebo obnovení stránky.</p>' : ""}
      <div class="empty" id="journal-start"><h2>První stránka je zatím volná.</h2>
        <p>Po prvním rande sem přibudou poznatky z Druhé strany a chvíle, které si uložíš.</p>
        <a class="primary" href="#kavarna">Vybrat si rande <span aria-hidden="true">→</span></a></div>
      <section aria-labelledby="insights-title"><h2 class="section-title" id="insights-title">Poznatky</h2>
        <div class="journal" id="journal-insights">${cards}</div></section>
      <section aria-labelledby="guesses-title" id="guess-section"><h2 class="section-title" id="guesses-title">Tvoje odhady</h2>
        <p id="guess-summary"></p><ul class="guesses" id="guess-list"></ul></section>
      <section aria-labelledby="moments-title" id="saved-section"><h2 class="section-title" id="moments-title">Uložené chvíle</h2>
        <div class="journal" id="saved-moments"></div>
        <p class="hint" id="no-moments">Zatím tu žádná není. Uložit si ji můžeš na konci rande v Druhé straně.</p></section>`, "Deník poznatků", focus);
    syncJournal();
    // A link to one insight opens the journal at its card.
    const card = target && document.getElementById("poznatek-" + target);
    if (card) {
      const heading = card.querySelector("h3");
      heading.tabIndex = -1;
      if (focus) heading.focus({ preventScroll: true });
      card.scrollIntoView({ block: "start" });
    }
  }

  function route(focus = true) {
    const hash = location.hash;
    const person = people.find(p => hash === "#rande/" + p.id);
    const entry = hash.startsWith("#denik/") ? hash.slice("#denik/".length) : null;
    const situation = /^#situace(?:\/(\d+))?(\/druha-strana)?$/.exec(hash);
    for (const link of document.querySelectorAll("nav a")) link.removeAttribute("aria-current");
    if (hash === "#denik" || entry !== null) {
      document.getElementById("journal-link").setAttribute("aria-current", "page");
      journalPage(focus, entry && Object.hasOwn(insights, entry) ? entry : null);
    } else if (situation) {
      document.getElementById("daily-link").setAttribute("aria-current", "page");
      dailyRoute(situation, focus);
    } else {
      document.getElementById("cafe-link").setAttribute("aria-current", person ? "location" : "page");
      if (person) showDate(person, focus);
      else home(focus);
    }
  }

  window.addEventListener("hashchange", () => route());
  window.addEventListener("storage", event => {
    if (!storage || event.storageArea !== storage) return;
    // Another tab played a situation further, or the storage was cleared.
    if (event.key === null || event.key.startsWith(dailyPrefix)) {
      const teaser = main.querySelector(".daily-teaser");
      if (teaser) teaser.innerHTML = teaserContent();
      if (daily && (event.key === null || event.key === dailyPrefix + daily.day.key) && location.hash.startsWith("#situace")) {
        // The page is drawn again from what is saved now. The event may describe an older write.
        const inside = main.contains(document.activeElement);
        route(false);
        if (inside) {
          const heading = main.querySelector("h1");
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
    }
    if (!journal.receive(event.key, event.newValue)) return;
    updateCount();
    syncJournal();
    for (const button of main.querySelectorAll("[data-note]")) {
      button.disabled = saved.has(button.dataset.note);
      button.textContent = button.disabled ? rememberLabel() : "Uložit chvíli do deníku";
    }
  });
  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });
  updateCount();
  route(false);
})();
