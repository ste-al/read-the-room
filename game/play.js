(() => {
  "use strict";
  const { tones, meters, baseline, insights, moments, people, exchange, opening, restoreRun, standing } = cafeStory;
  const main = document.querySelector("main");
  const prefix = "klapne-to.cafe.v1.";
  const notePrefix = prefix + "note.";
  const insightPrefix = prefix + "insight.";
  const runs = new Map();
  const saved = new Set();
  const found = new Set();
  let noteStorage;
  let canKeepNotes = true;

  // A separate key for each note lets two tabs add different moments independently.
  const catalog = [];
  // The first place in the café where each insight turns up, for the journal's locked cards.
  const places = {};
  for (const person of people) {
    for (const [index, moment] of moments.entries()) {
      for (const intent of Object.keys(moment.intents)) {
        const insight = person.scenes[index].answers[intent].insight;
        if (!places[insight]) places[insight] = { person, index };
        for (const tone of Object.keys(tones)) {
          catalog.push({ key: [person.id, index, intent, tone].join("."), person, index, intent, tone });
        }
      }
    }
  }

  function loadNotes() {
    try {
      noteStorage = window.localStorage;
      for (const item of catalog) {
        if (noteStorage.getItem(notePrefix + item.key) === "1") saved.add(item.key);
      }
      for (const id of Object.keys(insights)) {
        if (noteStorage.getItem(insightPrefix + id) === "1") found.add(id);
      }
    } catch {
      canKeepNotes = false;
    }
  }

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

  function saveNote(key) {
    saved.add(key);
    try {
      noteStorage.setItem(notePrefix + key, "1");
    } catch {
      canKeepNotes = false;
    }
    updateCount();
  }

  // Seeing an insight in the Other Side adds it to the journal. Returns true the first time.
  function discover(id) {
    if (found.has(id)) return false;
    found.add(id);
    try {
      noteStorage.setItem(insightPrefix + id, "1");
    } catch {
      canKeepNotes = false;
    }
    return true;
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

  function standingPanel(person, run) {
    const values = standing(person, run.moves);
    const top = Math.max(...Object.values(person.weights));
    const rows = meters.map(meter => {
      const key = person.weights[meter.id] === top;
      return `<li${key ? ' class="key"' : ""}><span>${meter.label}${key ? " <small>nejdůležitější</small>" : ""}</span>
        <span class="bar" aria-hidden="true"><i style="width: ${values[meter.id]}%"></i></span>
        <strong>${values[meter.id]}</strong></li>`;
    }).join("");
    return `<section class="standing panel" aria-labelledby="standing-title">
      <h2 id="standing-title">Jak večer ${g(person, "vnímal", "vnímala")} ${person.name}</h2>
      <p>${person.values}</p>
      <ul class="meters">${rows}</ul>
      <p class="fineprint">Všech pět ukazatelů začínalo na ${baseline} ze 100. U stolu je nevidíš, stejně jako v životě.</p>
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
    <section aria-label="S kým se můžeš setkat" class="people">${cards}</section>`, "Kavárna Lahůdka", focus);
  }

  function dateHeader(index) {
    const progress = moments.map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`).join("");
    return `<header class="page-title">
      <p class="eyebrow">Kavárna Lahůdka · moment ${index + 1} ze ${moments.length}</p>
      <h1>${moments[index].title}</h1>
      <div class="progress" aria-hidden="true">${progress}</div>
    </header>`;
  }

  function radios(name, entries) {
    return entries.map(([value, label], i) =>
      `<label class="option"><input type="radio" name="${name}" value="${value}" ${i === 0 ? "checked" : ""}>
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
      run.showReply = false;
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
    return canKeepNotes ? "Uloženo v deníku" : "Uloženo pro tuto návštěvu";
  }

  function recap(person, run, focus) {
    const fresh = [];
    const cards = run.moves.map((move, index) => {
      const result = exchange(person, index, move);
      const key = [person.id, index, move.intent, move.tone].join(".");
      const stored = saved.has(key);
      const isNew = discover(result.insight);
      if (isNew) fresh.push(insights[result.insight].title);
      return `<article class="memory">
        <h2>${moments[index].title}</h2>
        <p class="spoken"><strong>Ty</strong> „${result.line}“</p>
        <p class="spoken"><strong>${person.name}</strong> „${result.reply}“</p>
        <div class="noticed"><span class="label">${person.name} si ${g(person, "všiml", "všimla")}</span><p>${result.saw}</p></div>
        <div class="thought"><span class="label">V duchu</span><blockquote>„${result.thought}“</blockquote></div>
        <div class="why"><span class="label">Proč</span><p class="note">${result.note}</p>${shiftList(result.effects)}</div>
        <div class="insight">${insightBody(result.insight, 3, isNew)}</div>
        <div class="recap-actions"><button class="save" data-note="${key}" ${stored ? "disabled" : ""}>
          ${stored ? rememberLabel() : "Uložit chvíli do deníku"}</button></div>
        ${comparison(person, index, move)}
      </article>`;
    }).join("");
    showPage(`<header class="page-title reveal"><p class="eyebrow">Cestou domů · ${person.name}</p>
      <h1>Druhá strana</h1><p>Vrať se ke třem chvílím u stolu očima svého protějšku.</p></header>
      <div class="memories">${cards}</div>
      ${standingPanel(person, run)}
      <div class="end-actions"><a class="primary" href="#kavarna">Vybrat jiné rande</a>
        <button type="button" class="secondary" id="replay">Zahrát stejné rande znovu</button></div>`, "Druhá strana", focus);
    updateCount();
    if (fresh.length) {
      document.getElementById("notice").textContent =
        (fresh.length === 1 ? "Nový poznatek v deníku: " : "Nové poznatky v deníku: ") + fresh.join(", ");
    }
    for (const button of main.querySelectorAll("[data-note]")) {
      button.addEventListener("click", () => {
        saveNote(button.dataset.note);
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
    else if (run.moves.length === moments.length) recap(person, run, focus);
    else choose(person, run, focus);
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

  function syncJournal() {
    const grid = document.getElementById("journal-insights");
    if (!grid) return;
    const focused = document.activeElement;
    const empty = !found.size && !saved.size;
    document.getElementById("journal-progress").textContent = `${found.size} z ${grid.childElementCount} poznatků`;
    document.getElementById("journal-start").hidden = !empty;
    document.getElementById("saved-section").hidden = empty;
    document.getElementById("no-moments").hidden = saved.size > 0;

    for (const card of grid.children) {
      const id = card.dataset.insight;
      const unlocked = found.has(id);
      const state = unlocked ? "insight-entry" : "locked";
      if (card.classList.contains(state)) continue;
      card.className = "journal-card " + state;
      const place = places[id];
      card.innerHTML = unlocked ? insightBody(id, 3) : `<p class="eyebrow">${insights[id].category}</p>
        <h3>Zatím neobjeveno</h3>
        <p>Najdeš ho na rande s ${place.person.withName} ve chvíli „${moments[place.index].title}“.</p>`;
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

  function journal(focus) {
    const cards = Object.keys(insights).map(id => `<article data-insight="${id}"></article>`).join("");
    showPage(`<header class="page-title"><h1 tabindex="-1">Deník poznatků</h1><p id="journal-progress"></p></header>
      ${!canKeepNotes ? '<p class="storage-note">Prohlížeč nepovolil trvalé uložení. Deník zůstane dostupný do zavření nebo obnovení stránky.</p>' : ""}
      <div class="empty" id="journal-start"><h2>První stránka je zatím volná.</h2>
        <p>Po prvním rande sem přibudou poznatky z Druhé strany a chvíle, které si uložíš.</p>
        <a class="primary" href="#kavarna">Vybrat si rande <span aria-hidden="true">→</span></a></div>
      <section aria-labelledby="insights-title"><h2 class="section-title" id="insights-title">Poznatky</h2>
        <div class="journal" id="journal-insights">${cards}</div></section>
      <section aria-labelledby="moments-title" id="saved-section"><h2 class="section-title" id="moments-title">Uložené chvíle</h2>
        <div class="journal" id="saved-moments"></div>
        <p class="hint" id="no-moments">Zatím tu žádná není. Uložit si ji můžeš na konci rande v Druhé straně.</p></section>`, "Deník poznatků", focus);
    syncJournal();
  }

  function route(focus = true) {
    const hash = location.hash;
    const person = people.find(p => hash === "#rande/" + p.id);
    for (const link of document.querySelectorAll("nav a")) link.removeAttribute("aria-current");
    if (hash === "#denik") {
      document.getElementById("journal-link").setAttribute("aria-current", "page");
      journal(focus);
    } else {
      document.getElementById("cafe-link").setAttribute("aria-current", person ? "location" : "page");
      if (person) showDate(person, focus);
      else home(focus);
    }
  }

  window.addEventListener("hashchange", () => route());
  window.addEventListener("storage", event => {
    if (event.storageArea !== noteStorage) return;
    if (event.key === null) {
      saved.clear();
      found.clear();
    } else if (event.key.startsWith(notePrefix)) {
      const key = event.key.slice(notePrefix.length);
      if (!catalog.some(item => item.key === key)) return;
      if (event.newValue === "1") saved.add(key);
      else saved.delete(key);
    } else if (event.key.startsWith(insightPrefix)) {
      const id = event.key.slice(insightPrefix.length);
      if (!Object.hasOwn(insights, id)) return;
      if (event.newValue === "1") found.add(id);
      else found.delete(id);
    } else {
      return;
    }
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
  loadNotes();
  updateCount();
  route(false);
})();
