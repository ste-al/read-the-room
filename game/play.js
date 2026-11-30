(() => {
  "use strict";
  const {
    tones, meters, baseline, insights, people, newcomers, seconds, meetings, city, exchange, opening, restoreRun, standing, tiredness,
    intentsAt, offeredAt, kindOf, secondOf, nextOf, isSecond, isMeeting, momentsOf, admitOf, fromWeek, dateKey
  } = cafeStory;
  const { prefix, partners, catalog } = cafeJournal;
  const { landings, savePrefix: dailyPrefix } = dailyStory;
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
  const dailySaves = dailyStory.openSaves(storage);
  const { saved, found, guesses, accepted } = journal;
  // Shown once on a date page that a link to a walk led to before the walk was open.
  let dateNote = "";

  // The first place on a date where each insight turns up, for the journal's locked cards. The café
  // comes before the walks.
  const places = {};
  for (const person of partners) {
    for (const [index, moment] of momentsOf(person).entries()) {
      for (const [id, intent] of Object.entries(moment.intents)) {
        // A hint points only to a choice the player can still make.
        if (intent.retired) continue;
        const insight = person.scenes[index].answers[id].insight;
        if (!places[insight]) places[insight] = { person, index };
      }
    }
  }
  const dailyInsights = new Set(dailyStory.situations.flatMap(situation =>
    situation.moments.flatMap(moment => Object.values(moment.options).map(option => option.insight))));
  // Cards that only a date started from the week with a tired battery hands out.
  const arrivalInsights = new Set(partners.filter(fromWeek).map(person => person.scenes[0].admit.insight));

  // Each scene is kept on its own: the café with a person, the walk with them, and a meeting in the city.
  function getRun(person) {
    const key = dateKey(person);
    if (!runs.has(key)) {
      let data;
      try {
        data = JSON.parse(sessionStorage.getItem(prefix + key));
      } catch {
        // A blocked store or an old, incomplete save starts a fresh conversation.
      }
      runs.set(key, restoreRun(data, person));
    }
    return runs.get(key);
  }

  function storeRun(person, run) {
    const key = dateKey(person);
    runs.set(key, run);
    try {
      sessionStorage.setItem(prefix + key, JSON.stringify(run));
    } catch {
      // This tab can still play through to the end using the in-memory run.
    }
  }

  function routeOf(person) {
    if (isMeeting(person)) return `#setkani/${person.id}`;
    return `#rande/${person.id}${isSecond(person) ? "/druhe" : ""}`;
  }

  // How the pages of each kind of scene say where it happens: at the table, on the walk, at the gym… A
  // date is seen through the eyes of a counterpart, a meeting through those of the other person.
  function wordsOf(person) {
    const { at, from } = kindOf(person);
    return { at, from, eyes: isMeeting(person) ? "druhého" : "svého protějšku" };
  }

  // What follows a name wherever a scene is listed: nothing for the café.
  function sceneTag(person) {
    if (isSecond(person)) return " · druhé rande";
    return isMeeting(person) ? ` · ${person.place}` : "";
  }

  // The walks someone said yes to.
  function openWalks() {
    return seconds.filter(person => accepted.has(person.id));
  }

  // Who sits in the café: the people from the week, and whoever said yes to coffee in the city.
  function cafePeople() {
    return [...people, ...newcomers.filter(person => accepted.has(person.id))];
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

  // What the guess and the Other Side rate: the evening of a date, or a meeting in the city, which can also
  // be in the morning.
  function occasion(person) {
    return isMeeting(person) ? { noun: "setkání", liked: "líbilo" } : { noun: "večer", liked: "líbil" };
  }

  // Czech past tense follows the person's grammatical gender.
  function g(person, masculine, feminine) {
    return person.gender === "f" ? feminine : masculine;
  }

  // "s Klárou", but "se Zdeňkem" and "se Simonou".
  function withWho(person) {
    return `${/^[sSzZšŠžŽ]/.test(person.withName) ? "se" : "s"} ${person.withName}`;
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

  // What a card offers for a scene: to start it, to go on with it, to finish the guess, or its Other Side.
  function cardAction(person, start) {
    const run = getRun(person);
    if (run.moves.length === momentsOf(person).length && !run.showReply) {
      return run.guessing ? "Dokončit odhad" : "Otevřít Druhou stranu";
    }
    if (run.moves.length || run.arrival !== undefined) {
      return run.week ? `Pokračovat v rande z ${run.week.round}. týdne` : isMeeting(person) ? "Pokračovat v setkání" : "Pokračovat v rande";
    }
    return start;
  }

  function dateCard(person, start) {
    return `<a class="person-card" href="${routeOf(person)}">
        ${personLabel(person)}
        <p>„${person.message}“</p>
        <span class="card-action">${cardAction(person, start)}<span aria-hidden="true">→</span></span>
      </a>`;
  }

  // Brings a list of cards up to date. Cards are added and removed one by one, so the card the player is
  // on stays where it is.
  function syncCards(list, persons, start) {
    for (const card of Array.from(list.children)) {
      if (!persons.some(person => routeOf(person) === card.getAttribute("href"))) card.remove();
    }
    persons.forEach((person, index) => {
      if (list.querySelector(`[href="${routeOf(person)}"]`)) return;
      const holder = document.createElement("div");
      holder.innerHTML = dateCard(person, start(person));
      list.insertBefore(holder.firstElementChild, list.children.item(index));
    });
  }

  // Brings the café up to date after a yes or a cleared journal in another tab: who sits at the tables
  // and the invitations to a walk. When the card the player was on goes away, focus goes to the heading.
  function syncWalks() {
    const section = document.getElementById("walks");
    if (!section) return;
    const inside = main.contains(document.activeElement) && document.activeElement !== main;
    syncCards(document.getElementById("cafe-people"), cafePeople(), () => "Přisednout si");
    const walks = openWalks();
    const list = section.querySelector(".people");
    if (!walks.length || !list) section.innerHTML = walksContent();
    else syncCards(list, walks, walk => `Vyrazit · ${walk.place}`);
    section.hidden = !walks.length;
    if (inside && !main.contains(document.activeElement)) {
      const heading = main.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  // Invitations to a walk, from whoever said yes at the door.
  function walksContent() {
    const walks = openWalks();
    return walks.length ? `<h2 class="section-title" id="walks-title">Pozvání na druhé rande</h2>
      <div class="people">${walks.map(person => dateCard(person, `Vyrazit · ${person.place}`)).join("")}</div>` : "";
  }

  function home(focus) {
    const cards = cafePeople().map(person => dateCard(person, "Přisednout si")).join("");
    showPage(`<section class="hero">
      <div class="hero-copy"><p class="eyebrow">Kavárna Lahůdka</p>
        <h1>S kým si dáš kafe?</h1>
        <p>Vyber si společnost ke stolu. Po třech replikách zjistíš, jak váš rozhovor prožíval ten druhý.</p>
      </div>
      <img src="game/lahudka.svg" width="528" height="300" alt="U okna v podvečerní kavárně čekají dva šálky.">
    </section>
    <section aria-label="S kým se můžeš setkat" class="people" id="cafe-people">${cards}</section>
    <section class="walks" id="walks" aria-labelledby="walks-title"${openWalks().length ? "" : " hidden"}>${walksContent()}</section>
    <div class="teasers">${cityTeaser()}${dailyTeaser()}${weekTeaser()}</div>`, "Kavárna Lahůdka", focus);
  }

  function cityTeaser() {
    return `<a class="city-teaser" href="#mesto"><span class="eyebrow">Město · Praha</span>
      <strong>Kam dnes vyrazíš?</strong>
      <span class="card-action">Otevřít mapu<span aria-hidden="true">→</span></span></a>`;
  }

  // Names the way Czech lists them: "Klára, Marek a Jana".
  function namesList(names) {
    return names.length > 1 ? `${names.slice(0, -1).join(", ")} a ${names.at(-1)}` : names.join("");
  }

  // Who is at a place on the map and where its card leads. The café holds the first dates. A walk
  // lights up once its person said yes at the door, a meeting is there any time.
  function placeState(place) {
    if (place.id === "lahudka") {
      return { lit: true, href: "#kavarna", action: place.start, who: `U stolů čekají ${namesList(cafePeople().map(person => person.name))}.` };
    }
    const person = [...seconds, ...meetings].find(candidate => candidate.spot === place.id);
    if (isSecond(person) && !accepted.has(person.id)) {
      return { lit: false, who: `Sem tě pozve ${person.name}, když ${g(person, "mu", "jí")} na konci prvního rande navrhneš další setkání.` };
    }
    const who = isMeeting(person) ? person.seen : `${person.name}: „${person.message}“`;
    return { lit: true, href: routeOf(person), action: cardAction(person, place.start), who };
  }

  function placeItem(place, index) {
    const state = placeState(place);
    const body = `<span class="pin-number" aria-hidden="true">${index + 1}</span>
      <span class="place-text"><span class="eyebrow">${place.district}${state.lit ? "" : " · zatím zavřeno"}</span>
        <strong>${place.name}</strong><span class="place-who">${state.who}</span></span>
      ${state.lit ? `<span class="card-action">${state.action}<span aria-hidden="true">→</span></span>` : ""}`;
    return `<li class="${state.lit ? "open" : "closed"}" data-place="${place.id}" data-state="${[state.lit, state.href, state.action].join("|")}">
      ${state.lit ? `<a class="place-card" href="${state.href}">${body}</a>` : `<div class="place-card">${body}</div>`}</li>`;
  }

  // One pin on the map. An open place is a real link, so a pointer can follow it, also into a new tab.
  // The keyboard and screen readers use the list of places, so the pin stays out of the tab order.
  const labels = { left: 'x="-24" y="6" text-anchor="end"', right: 'x="24" y="6" text-anchor="start"', below: 'x="0" y="40" text-anchor="middle"' };

  function pinItem(place, index) {
    const { lit, href } = placeState(place);
    const inner = `${lit ? `<title>${place.name}</title><circle class="halo" r="26"></circle>` : ""}<circle class="dot" r="16"></circle>
      <text class="num" y="6">${index + 1}</text>
      <text class="name" ${labels[place.side]}>${place.label}</text>`;
    const where = `transform="translate(${place.x} ${place.y})" data-place="${place.id}" data-state="${lit}|${href || ""}"`;
    return lit ? `<a class="pin lit" href="${href}" tabindex="-1" ${where}>${inner}</a>` : `<g class="pin" ${where}>${inner}</g>`;
  }

  // A schematic Prague: the Vltava from south to north with its bend around Holešovice, two parks and a
  // pin for each place. The numbered list beside it says the same in words and holds the links for the
  // keyboard and screen readers, so the drawing is left out for them.
  function cityMap() {
    const pins = city.map(pinItem).join("");
    return `<svg class="city-map" viewBox="0 0 400 440" aria-hidden="true">
      <rect class="land" width="400" height="440" rx="24"></rect>
      <ellipse class="park" cx="255" cy="134" rx="48" ry="22"></ellipse>
      <ellipse class="park" cx="116" cy="250" rx="26" ry="40"></ellipse>
      <path class="river" d="M172 452 C166 410 160 372 164 340 C168 300 178 262 186 226 C192 200 214 192 250 192 C300 192 340 184 346 150 C352 114 330 92 292 90 C252 88 228 92 212 80 C196 66 190 40 186 -12"></path>
      <text class="river-name" x="100" y="318">Vltava</text>
      <g class="north" transform="translate(38 46)"><path d="M0 -18 L8 4 L0 -1 L-8 4 Z"></path><text y="22">S</text></g>
      <g class="pins">${pins}</g>
    </svg>`;
  }

  function cityPage(focus) {
    showPage(`<header class="page-title"><p class="eyebrow">Praha</p><h1>Kam dnes vyrazíš?</h1>
      <p>Místa svítí, když tam na tebe někdo čeká. Další se rozsvítí, až tě tam někdo pozve.</p></header>
      <div class="city">
        <div class="city-figure">${cityMap()}</div>
        <ol class="places" id="places" aria-label="Místa na mapě">${city.map(placeItem).join("")}</ol>
      </div>`, "Město", focus);
  }

  // Brings the map up to date after a yes or a cleared journal in another tab. Only the places and pins
  // that changed are drawn again, so a click under way on another pin still lands. When the card the
  // player was on goes away, focus goes to the heading.
  function syncCity() {
    const list = document.getElementById("places");
    if (!list) return;
    const inside = list.contains(document.activeElement);
    const pins = main.querySelector(".city-map .pins");
    city.forEach((place, index) => {
      const item = list.children.item(index);
      const holder = document.createElement("template");
      holder.innerHTML = placeItem(place, index).trim();
      const next = holder.content.firstElementChild;
      if (item.dataset.state !== next.dataset.state) item.replaceWith(next);
      else item.querySelector(".place-who").textContent = next.querySelector(".place-who").textContent;
      // A pin is drawn inside the map's SVG, so it is parsed there.
      const drawing = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      drawing.innerHTML = pinItem(place, index);
      const pin = pins.querySelector(`[data-place="${place.id}"]`);
      if (pin.dataset.state !== drawing.firstElementChild.dataset.state) pin.replaceWith(drawing.firstElementChild);
    });
    if (inside && !list.contains(document.activeElement)) {
      const heading = main.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  function intentLabel(person, index, intent) {
    return intent === "admit" ? admitOf(person).label : momentsOf(person)[index].intents[intent].label;
  }

  function takeDateNote() {
    const note = dateNote;
    dateNote = "";
    return note ? `<p class="daily-note">${note}</p>` : "";
  }

  // How the player arrives from the week, and what the person reads from it.
  function arrivalCue(person, arrival) {
    const level = tiredness(arrival);
    const seen = level === "low" ? ` ${person.name} si všímá, že se ti klíží oči.`
      : level === "mid" ? ` ${person.name} si všímá, že jsi dneska tišší.` : "";
    return `<div class="cue arrival"><h2>Jak na tom jsi</h2><p>Přicházíš s ${arrival} % baterky.${seen}</p></div>`;
  }

  // In the Other Side: what the tiredness did when it stayed unsaid.
  function fatigueBlock(person, arrival, result) {
    if (!result.fatigue) return "";
    const read = tiredness(arrival) === "low"
      ? `${person.name} ${g(person, "viděl", "viděla")}, že se ti klíží oči, ale ${g(person, "nevěděl", "nevěděla")} proč.`
      : `${person.name} si ${g(person, "všiml", "všimla")}, že jsi tišší, a ${g(person, "nevěděl", "nevěděla")}, jestli je to kvůli ${g(person, "němu", "ní")}.`;
    return `<div class="fatigue"><span class="label">Únava z týdne</span><p>Baterka na začátku rande: ${arrival} %. ${read}</p>${shiftList(result.fatigue)}</div>`;
  }

  function dateHeader(person, index, run) {
    const steps = momentsOf(person);
    const progress = steps.map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`).join("");
    const where = isSecond(person) ? `Druhé rande · ${person.place}` : isMeeting(person) ? person.place : "Kavárna Lahůdka";
    return `<header class="page-title">
      <p class="eyebrow">${where}${run.week ? ` · rande z ${run.week.round}. týdne` : ""} · moment ${index + 1} ze ${steps.length}</p>
      <h1>${steps[index].title}</h1>
      <div class="progress" aria-hidden="true">${progress}</div>
    </header>${takeDateNote()}`;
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
    const moment = momentsOf(person)[index];
    const intentLabels = Object.entries(offeredAt(index, run.arrival, person)).map(([id, intent]) => [id, intent.label]);
    showPage(`${dateHeader(person, index, run)}<div class="play-grid">
      <section class="voice" aria-label="${wordsOf(person).at}">${personLabel(person)}
        <blockquote>„${opening(person, index, run.moves)}“</blockquote>
        <div class="cue"><h2>Čeho si můžeš všimnout</h2><p>${person.scenes[index].signal}</p></div>
        ${index === 0 && run.arrival !== undefined ? arrivalCue(person, run.arrival) : ""}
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
      document.getElementById("line").textContent = "„" + exchange(person, index, choice(), run.arrival).line + "“";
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
    const result = exchange(person, index, run.moves[index], run.arrival);
    const last = index === momentsOf(person).length - 1;
    // A yes at the door counts from the moment it is heard, even if the player leaves before the guess.
    if (last && journal.recordYes(person, run)) storeRun(person, run);
    showPage(`${dateHeader(person, index, run)}<div class="conversation">
      <div class="my-line"><span class="label">Tvoje replika</span><p>„${result.line}“</p></div>
      <section class="voice">${personLabel(person)}<blockquote>„${result.reply}“</blockquote></section>
      <button class="primary" id="next" type="button">${last ? "Otevřít Druhou stranu" : "Pokračovat"} <span aria-hidden="true">→</span></button>
    </div>`, `Odpověď ${wordsOf(person).at.toLowerCase()}`, focus);
    document.getElementById("next").addEventListener("click", () => {
      if (!run.showReply) return;
      run.showReply = false;
      // After the last answer the date waits for the player's guess before the Other Side opens.
      if (run.moves.length === momentsOf(person).length) run.guessing = true;
      storeRun(person, run);
      showDate(person);
    });
  }

  // Admitting tiredness is an alternative only after a tired arrival, and the tiredness counts there too.
  function comparison(person, index, move, arrival) {
    const open = offeredAt(index, arrival, person);
    const alternatives = catalog.filter(item => item.person === person && item.index === index && !item.tired &&
      Object.hasOwn(open, item.intent) && (item.intent !== move.intent || item.tone !== move.tone));
    const options = alternatives.map(item =>
      `<option value="${item.key}">${intentLabel(person, index, item.intent)} · ${tones[item.tone]}</option>`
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
        <h2 id="verdict-title">Jak ${occasion(person).noun} hodnotí ${person.name}</h2>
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
      message = `${person.name} si ${occasion(person).noun} ${g(person, "užil", "užila")} víc, než ukazoval tvůj odhad. ` +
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
      <p>Tipni si, jak se ${person.toName} ${occasion(person).noun} ${occasion(person).liked}. Pak uvidíš, jak to bylo doopravdy.</p></header>
      ${takeDateNote()}
      <form class="panel guess" novalidate>
        <fieldset><legend>Jak se ${person.toName} ${occasion(person).noun} ${occasion(person).liked}? <span class="sr-only">1 znamená vůbec, 10 moc.</span></legend>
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
    const counted = run.counted;
    const { results, outcome, fresh, agreed } = journal.openRecap(person, run);
    if (run.counted !== counted) storeRun(person, run);
    const steps = momentsOf(person);
    const words = wordsOf(person);
    const meeting = isMeeting(person);
    const cards = results.map((result, index) => {
      const move = run.moves[index];
      const key = [dateKey(person), index, move.intent, move.tone].join(".") + (result.fatigue ? "." + tiredness(run.arrival) : "");
      const stored = saved.has(key);
      return `<article class="memory">
        <h2>${steps[index].title}</h2>
        <p class="spoken"><strong>Ty</strong> „${result.line}“</p>
        <p class="spoken"><strong>${person.name}</strong> „${result.reply}“</p>
        <div class="noticed"><span class="label">${person.name} si ${g(person, "všiml", "všimla")}</span><p>${result.saw}</p></div>
        <div class="thought"><span class="label">V duchu</span><blockquote>„${result.thought}“</blockquote></div>
        <div class="why"><span class="label">Proč</span><p class="note">${result.note}</p>${shiftList(result.effects)}</div>
        ${fatigueBlock(person, run.arrival, result)}
        <div class="insight">${insightBody(result.insight, 3, fresh.has(result.insight))}</div>
        <div class="recap-actions"><button class="save" data-note="${key}" ${stored ? "disabled" : ""}>
          ${stored ? rememberLabel() : "Uložit chvíli do deníku"}</button></div>
        ${comparison(person, index, move, run.arrival)}
      </article>`;
    }).join("");
    // A card that one of the moments already shows is not marked new a second time.
    const verdictIsNew = fresh.has(outcome.insight) && !results.some(result => result.insight === outcome.insight);
    // A yes is followed by a message with the invitation: to a walk after the café, to the café after a
    // meeting in the city.
    const invitation = agreed ? nextOf(person) : null;
    showPage(`<header class="page-title reveal"><p class="eyebrow">Cestou domů · ${person.name}${sceneTag(person)}</p>
      <h1>Druhá strana</h1><p>Vrať se ke třem chvílím ${words.from} očima ${words.eyes}.</p></header>
      ${takeDateNote()}
      ${verdictPanel(person, outcome, verdictIsNew)}
      <div class="memories">${cards}</div>
      ${standingPanel(person, standing(person, run.moves, run.arrival), `Jak ${occasion(person).noun} ${g(person, "vnímal", "vnímala")} ${person.name}`,
        `${words.at} je nevidíš, stejně jako v životě.`)}
      ${invitation ? `<section class="panel invitation" aria-labelledby="invitation-title" data-next="${invitation.id}">
        <h2 id="invitation-title">${isSecond(invitation) ? "Pozvání na druhé rande" : "Pozvání na kafe"}</h2>
        <p>${person.name} ti ${g(person, "napsal", "napsala")}: „${invitation.message}“</p>
        <div class="end-actions">${nextActions(invitation)}</div></section>` : ""}
      <div class="end-actions">${meeting ? `<a class="${invitation ? "secondary" : "primary"}" href="#mesto">Vybrat jiné místo</a>`
        : `<a class="${invitation ? "secondary" : "primary"}" href="#kavarna">Vybrat jiné rande</a>`}
        <button type="button" class="secondary" id="replay">${meeting ? "Zahrát setkání znovu" : "Zahrát stejné rande znovu"}</button>
        ${tiredness(run.arrival) ? '<button type="button" class="secondary" id="replay-rested">Zahrát rande bez únavy</button>' : ""}</div>`, "Druhá strana", focus);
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
        const result = exchange(item.person, item.index, item, run.arrival);
        output.innerHTML = `<p><strong>Ty</strong> „${result.line}“</p>
          <p><strong>${person.name}</strong> „${result.reply}“</p><p><strong>V duchu</strong> „${result.thought}“</p>
          ${shiftList(result.effects)}${result.fatigue ? `<p class="fatigue-label">Únava z týdne</p>${shiftList(result.fatigue)}` : ""}`;
      });
    }
    document.getElementById("replay").addEventListener("click", () => {
      // The same date from the week starts again with the same battery.
      storeRun(person, restoreRun({ moves: [], showReply: false, arrival: run.arrival, week: run.week }, person));
      showDate(person);
    });
    // Or as an ordinary date, without the week behind it.
    document.getElementById("replay-rested")?.addEventListener("click", () => {
      storeRun(person, restoreRun(null, person));
      showDate(person);
    });
    // A next scene already played is opened again or played again, never started over without asking.
    document.getElementById("next-again")?.addEventListener("click", () => {
      // The invitation may have been cleared in another tab meanwhile; then nothing is wiped.
      if (!accepted.has(invitation.id)) {
        syncInvitation();
        return;
      }
      storeRun(invitation, restoreRun(null, invitation));
      location.hash = routeOf(invitation);
    });
  }

  // An Other Side open while the yes behind its invitation is cleared in another tab loses the invitation.
  // Its other actions come first again, and focus that was in the invitation goes to the heading.
  function syncInvitation() {
    const panel = main.querySelector(".invitation[data-next]");
    if (!panel || accepted.has(panel.dataset.next)) return;
    const inside = panel.contains(document.activeElement);
    panel.remove();
    main.querySelector(".end-actions > a.secondary")?.classList.replace("secondary", "primary");
    if (inside) {
      const heading = main.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  // What an invitation offers: the next scene, the rest of it, or its Other Side and a new one.
  const nextWords = {
    walk: { start: "Vyrazit na druhé rande", going: "Pokračovat v druhém rande", again: "Zahrát druhé rande znovu", side: "Druhá strana procházky" },
    cafe: { start: "Přisednout si v Lahůdce", going: "Pokračovat v rande", again: "Zahrát rande znovu", side: "Druhá strana rande" }
  };

  function nextActions(next) {
    const words = nextWords[isSecond(next) ? "walk" : "cafe"];
    const run = getRun(next);
    const done = run.moves.length === momentsOf(next).length && !run.showReply && !run.guessing;
    if (done) {
      return `<button class="primary" type="button" id="next-again">${words.again} <span aria-hidden="true">→</span></button>
        <a class="secondary" href="${routeOf(next)}">${words.side}</a>`;
    }
    const going = run.moves.length > 0 || run.arrival !== undefined;
    return `<a class="primary" href="${routeOf(next)}">${going ? words.going : words.start} <span aria-hidden="true">→</span></a>`;
  }

  function showDate(person, focus = true) {
    const run = getRun(person);
    if (run.showReply) reply(person, run, focus);
    else if (run.moves.length < momentsOf(person).length) choose(person, run, focus);
    else if (run.guessing) guessPage(person, run, focus);
    else recap(person, run, focus);
  }

  function todayDaily() {
    return dailyStory.forDay(dailyStory.dayKey());
  }

  // Opens a day's situation as it is saved now and tidies away days that are long gone.
  function openDaily(day) {
    daily = dailySaves.read(day);
    try {
      const keys = [];
      for (let i = 0; i < storage.length; i++) {
        const name = storage.key(i);
        if (name && name.startsWith(dailyPrefix)) keys.push(name.slice(dailyPrefix.length));
      }
      for (const key of dailyStory.older(keys, day.key)) {
        storage.removeItem(dailyPrefix + key);
        dailySaves.forget(key);
      }
    } catch {
      // Without storage there is nothing to tidy up.
    }
    return daily;
  }

  function commitDaily(day, shown, option) {
    dailySaves.advance(day, shown, option);
    route();
  }

  function finishedDaily(day, run) {
    return !run.showReply && run.moves.length === day.situation.moments.length;
  }

  function dailyCaption(day) {
    const current = dailyStory.forNumber(day.number).situation;
    return `Situace dne č. ${day.number} · ${day.situation === current ? "stejná pro všechny" : "scéna z dřívější verze hry"}`;
  }

  function teaserContent() {
    const { day, run } = dailySaves.read(todayDaily());
    const action = finishedDaily(day, run) ? "Dnešní výsledek" : run.moves.length ? "Dohrát situaci" : "Zahrát si";
    return `<span class="eyebrow">${dailyCaption(day)}</span>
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

  // Explain a redirected link, a change of day or progress that only lives in this tab.
  function dailyNote(day) {
    const today = todayDaily();
    let note = dailyRedirect;
    dailyRedirect = "";
    if (!note && day.number < today.number) {
      note = `Tohle je Situace dne č. ${day.number} z ${dateLabel(day.key)} Mezitím začala nová.
        <a href="#situace">Zahrát dnešní situaci č. ${today.number}</a>`;
    }
    const storageNote = daily.temporary ? '<p class="storage-note">Poslední tahy jsou uložené jen v této kartě. Po obnovení nebo zavření stránky o ně můžeš přijít.</p>' : "";
    return (note ? `<p class="daily-note">${note}</p>` : "") + storageNote;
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
    showPage(`<header class="page-title"><p class="eyebrow">${dailyCaption(day)}</p>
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
      history.replaceState(null, "", location.hash.replace("/druha-strana", ""));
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
  function dailyRoute(match, sharedId, focus) {
    const today = todayDaily();
    const number = match[1] ? Number(match[1]) : today.number;
    const available = number === today.number || (number >= 1 && number < today.number &&
      dailySaves.read(dailyStory.forNumber(number)).run.moves.length > 0);
    const requested = available ? dailyStory.forNumber(number, sharedId) : today;
    const { day } = dailySaves.read(requested);
    const shared = available && sharedId === requested.situation.id;
    const sameScene = day.situation === requested.situation;
    if (number > today.number) {
      dailyRedirect = `Situace dne č. ${number} u tebe ještě nezačala. Dnes je na řadě č. ${today.number}.`;
    } else if (!available && number >= 1) {
      dailyRedirect = `Situace dne č. ${number} už skončila. Dnes je na řadě č. ${today.number}.`;
    } else if (shared && !sameScene) {
      dailyRedirect = `Odkaz vede na scénu „${requested.situation.title}“. Tvoje situace pro tento den je „${day.situation.title}“.`;
    }
    const other = available && Boolean(match[2]);
    const query = shared && sameScene ? "?scena=" + encodeURIComponent(sharedId) : "";
    const path = `#situace/${day.number}${other ? "/druha-strana" : ""}${query}`;
    if (location.hash !== path) history.replaceState(null, "", path);
    if (other) dailyRecap(day, focus);
    else showDaily(day, focus);
  }

  // Týden: seven evenings around a Thursday date and a Saturday wedding, planned and then lived.
  const weekPlan = weekStory.openPlan(storage);
  const weekInsights = new Set(weekStory.insightIds);
  const { days: weekDays, reserve } = weekStory;
  // The evening whose options are open, with the week it was opened in ({ id, index }), and which part of
  // the setup is open: the quiz, its result or the settings. The plan is shown otherwise. The quiz
  // answers stay in this tab until the quiz ends.
  let weekPicker = null;
  let weekStep = null;
  let weekQuiz = { index: 0, answers: [] };
  // Shown once after a link asked for a result the week does not have yet.
  let weekRedirect = "";

  const cap = text => text[0].toUpperCase() + text.slice(1);

  function evenings(count) {
    return count === 1 ? "večer" : count >= 2 && count <= 4 ? "večery" : "večerů";
  }

  function koruny(value, sign = false) {
    const prefix = value < 0 ? "−" : sign && value > 0 ? "+" : "";
    return `${prefix}${Math.abs(value).toLocaleString("cs-CZ")}\u00a0Kč`;
  }

  function percent(value) {
    return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}\u00a0%`;
  }

  function weekStorageNote(temporary) {
    return temporary ? '<p class="storage-note">Plán týdne je uložený jen v této kartě. Po obnovení nebo zavření stránky o něj můžeš přijít.</p>' : "";
  }

  function weekNote() {
    const note = weekRedirect;
    weekRedirect = "";
    return note ? `<p class="daily-note">${note}</p>` : "";
  }

  // The first week is just "your week"; every next one has its number.
  function weekTitle(state) {
    const round = weekStory.roundOf(state);
    return round > 1 ? `Tvůj ${round}. týden` : "Tvůj týden";
  }

  function weekTeaserContent() {
    const { state } = weekPlan.read();
    const left = weekStory.missing(state).length;
    let title = `Ve čtvrtek rande, ${weekStory.eventOf(weekStory.roundOf(state)).brief}`;
    let action = "Naplánovat týden";
    if (state.lived) {
      title = weekStory.outcome(state).verdict.title;
      action = "Jak týden dopadl";
    } else if (weekStory.complete(state)) {
      title = "Plán je hotový";
      action = "Prožít týden";
    } else if (weekStory.ready(state)) {
      title = `Zbývá naplánovat ${left} ${evenings(left)}`;
      action = "Pokračovat v plánu";
    } else if (!state.style) {
      title = "Pět otázek o tom, jak se dobíjíš";
      action = "Začít kvízem";
    }
    return `<span class="eyebrow">${weekTitle(state)} · plán večerů</span>
      <strong>${title}</strong>
      <span class="card-action">${action}<span aria-hidden="true">→</span></span>`;
  }

  // A lived week opens its result straight away.
  function weekTeaserHref() {
    return weekPlan.read().state.lived ? "#tyden/vysledek" : "#tyden";
  }

  function weekTeaser() {
    return `<a class="week-teaser" href="${weekTeaserHref()}">${weekTeaserContent()}</a>`;
  }

  // Draws the week again after another tab changed it, with keyboard focus kept on the same control.
  function redrawWeek() {
    const active = document.activeElement;
    const inside = main.contains(active);
    let selector = null;
    if (inside && active.id) selector = `#${active.id}`;
    else if (inside && active.dataset.plan !== undefined) selector = `[data-plan="${active.dataset.plan}"]`;
    else if (inside && active.dataset.pick !== undefined) selector = `[data-pick="${active.dataset.pick}"]`;
    route(false);
    if (!inside) return;
    const heading = main.querySelector("h1");
    const target = (selector && main.querySelector(selector)) || heading;
    if (target === heading) heading.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  function meter(kind, value) {
    return `<span class="meter ${kind}" aria-hidden="true"><i style="width: ${value}%"></i></span>`;
  }

  // Battery, money and wellbeing. On the result page each value is set against Monday's.
  function weekStats(values, heading, from) {
    const was = text => from ? `<span class="stat-note">v pondělí ${text}</span>` : "";
    const stat = (label, value, more) => `<div><dt>${label}</dt><dd class="stat-value">${value}</dd><dd class="stat-more">${more}</dd></div>`;
    return `<section class="panel week-stats" aria-labelledby="stats-title"><h2 id="stats-title">${heading}</h2>
      <dl>
        ${stat("Sociální baterka", `${values.battery} %`, meter("battery", values.battery) + (from ? was(`${from.battery} %`) : ""))}
        ${stat("Peníze", koruny(values.money), from ? was(koruny(from.money)) : '<span class="stat-note">do výplaty</span>')}
        ${stat("Pohoda", weekStory.moodWord(values.mood), meter("mood", values.mood) + (from ? was(weekStory.moodWord(from.mood)) : ""))}
      </dl></section>`;
  }

  // One question of the quiz at a time. Going back keeps the answers already given.
  function weekQuizPage(current, focus) {
    const { state, temporary } = current;
    const { quiz } = weekStory;
    const index = Math.min(weekQuiz.index, quiz.length - 1);
    const item = quiz[index];
    const last = index === quiz.length - 1;
    const entries = Object.entries(item.answers);
    const checked = entries.findIndex(([style]) => style === weekQuiz.answers[index]);
    const progress = quiz.map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`).join("");
    const event = weekStory.eventOf(weekStory.roundOf(state));
    const intro = state.style
      ? "Odpověz, jak to máš teď. Výsledek nastaví, jak tě ve hře unaví společnost a nabije klid."
      : `Ve čtvrtek máš rande a ${event.phrase}. Než naplánuješ zbylé večery, zjisti, jak se dobíjíš. Podle toho tě ve hře unaví společnost a nabije klid.`;
    let other = "";
    if (index > 0) other = '<button class="secondary" type="button" id="quiz-back">Předchozí otázka</button>';
    else if (state.style) other = '<button class="secondary" type="button" id="quiz-cancel">Zpět k nastavení</button>';
    showPage(`<header class="page-title"><p class="eyebrow">Kvíz · otázka ${index + 1} z ${quiz.length}</p>
        <h1>${item.title}</h1>
        <div class="progress" aria-hidden="true">${progress}</div></header>
      ${weekStorageNote(temporary)}
      ${weekNote()}
      ${index === 0 ? `<p class="week-intro">${intro}</p>` : ""}
      <form class="panel controls week-quiz" novalidate>
        <fieldset><legend>${item.question}</legend><div class="options moves">${radios("answer", entries, checked)}</div></fieldset>
        <p class="form-error" id="quiz-error" role="alert"></p>
        <div class="guess-actions"><button class="primary" type="submit">${last ? "Ukázat výsledek" : "Další otázka"} <span aria-hidden="true">→</span></button>
          ${other}</div>
      </form>`, `${item.title} · Kvíz`, focus);
    const form = main.querySelector("form");
    const error = document.getElementById("quiz-error");
    form.addEventListener("change", () => { error.textContent = ""; });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const answer = form.elements.answer.value;
      if (!answer) {
        error.textContent = "Vyber jednu z odpovědí.";
        form.querySelector("input").focus();
        return;
      }
      weekQuiz.answers[index] = answer;
      if (!last) {
        // A quiz once started goes on to its end, even if another tab answers it meanwhile.
        weekQuiz.index = index + 1;
        weekStep = "quiz";
      } else {
        const style = weekStory.quizStyle(weekQuiz.answers.slice(0, quiz.length));
        weekPlan.update(current => weekStory.setStyle(current, style));
        weekStep = "result";
      }
      weekRoute("#tyden", true);
    });
    document.getElementById("quiz-back")?.addEventListener("click", () => {
      // An answer picked here but not confirmed yet is still there on the way back.
      if (form.elements.answer.value) weekQuiz.answers[index] = form.elements.answer.value;
      weekQuiz.index = index - 1;
      weekRoute("#tyden", true);
    });
    document.getElementById("quiz-cancel")?.addEventListener("click", () => {
      weekStep = "settings";
      weekQuiz = { index: 0, answers: [] };
      weekRoute("#tyden", true);
    });
  }

  // What the result means in the game, shown on an evening with friends and one alone, next to the
  // setting in between.
  function styleExample(style) {
    const { deskovky, sam } = weekStory.activities;
    const drain = Math.abs(weekStory.charge(deskovky, style));
    const usualDrain = Math.abs(weekStory.charge(deskovky, "jakkdy"));
    const gain = weekStory.charge(sam, style);
    const usualGain = weekStory.charge(sam, "jakkdy");
    if (drain === usualDrain && gain === usualGain) {
      return `${deskovky.title} tě stojí ${drain}\u00a0% baterky a večer jen pro sebe tě nabije o ${gain}\u00a0%.`;
    }
    const setting = `při nastavení ${weekStory.styles.jakkdy.label}`;
    return `${deskovky.title} tě stojí ${drain}\u00a0% baterky, ${setting} ${usualDrain}\u00a0%.
      Večer jen pro sebe tě nabije o ${gain}\u00a0%, ${setting} o ${usualGain}\u00a0%.`;
  }

  function weekQuizResult(current, focus) {
    const { state, temporary } = current;
    const answers = weekQuiz.answers.slice(0, weekStory.quiz.length);
    const id = weekStory.quizStyle(answers);
    const style = weekStory.styles[id];
    const counts = weekStory.quizCounts(answers);
    // Each count stays on one line with its label.
    const tally = Object.entries(weekStory.styles).map(([key, item]) => `${item.short.replaceAll(" ", "\u00a0")}\u00a0${counts[key]}`).join(" · ");
    const tie = weekStory.quizTie(answers) ? "Odpovědi se rozdělily nastejno, a tak vychází něco mezi. " : "";
    showPage(`<header class="page-title reveal"><p class="eyebrow">Kvíz · výsledek</p>
        <h1>${style.result}</h1><p>${tie}${style.about}</p></header>
      ${weekStorageNote(temporary)}
      <div class="quiz-result">
        <section class="panel" aria-labelledby="meaning-title"><h2 id="meaning-title">Co to znamená ve hře</h2>
          <p>${styleExample(id)}</p>
          <p class="fineprint">Kvíz není psychologický test. Jen nastaví, jak se ve hře chová tvoje sociální baterka.
            Udělat ho znovu můžeš kdykoli v nastavení týdne.</p></section>
        <section class="share-card" aria-label="Náhled sdílení">
          <p class="share-head"><span>Klapne to? · Jak se dobíjím</span><span aria-hidden="true">náhled sdílení</span></p>
          <p class="share-line">${style.share}</p>
          <p class="share-tally"><span class="sr-only">Odpovědi: </span>${cap(tally)}</p>
        </section>
        <div class="end-actions"><button class="primary" type="button" id="quiz-done">${state.person ? "Zpět k plánu" : "Naplánovat týden"} <span aria-hidden="true">→</span></button>
          <button class="secondary" type="button" id="share"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>Sdílet výsledek</button></div>
        <p class="share-status" id="share-status" role="status"></p>
        <label class="share-copy" hidden>Výsledek ke zkopírování<textarea readonly rows="4"></textarea></label>
      </div>`, "Výsledek kvízu", focus);
    document.getElementById("share").addEventListener("click", () => shareResult(weekStory.quizShareText(answers)));
    document.getElementById("quiz-done").addEventListener("click", () => {
      weekStep = null;
      weekQuiz = { index: 0, answers: [] };
      weekRoute("#tyden", true);
    });
  }

  // Who the date is with, the quiz again, and a way back to the first week.
  function weekSettings(current, focus) {
    const { state, temporary } = current;
    const again = weekStory.ready(state);
    const round = weekStory.roundOf(state);
    const event = weekStory.eventOf(round);
    const personOptions = people.map(person =>
      `<label class="option"><input type="radio" name="person" value="${person.id}"${state.person === person.id ? " checked" : ""}>
        <span>${person.name}, ${person.age}</span></label>`).join("");
    const lead = again
      ? `Ve čtvrtek máš rande a ${event.phrase}. Tady změníš, s kým na rande půjdeš, a můžeš znovu udělat kvíz.`
      : `Ve čtvrtek máš rande a ${event.phrase}. Zbývá vybrat, s kým na rande půjdeš.`;
    showPage(`<header class="page-title"><p class="eyebrow">Týden · plán večerů</p><h1>${again ? "Nastavení týdne" : weekTitle(state)}</h1>
        <p>${lead}</p></header>
      ${weekStorageNote(temporary)}
      ${weekNote()}
      ${state.lived ? '<p class="daily-note">Tenhle týden už máš prožitý. Když tu něco změníš, prožiješ ho znovu.</p>' : ""}
      <form class="panel controls week-setup" novalidate>
        <div class="week-style"><p><span class="label">Jak se dobíjíš</span> <strong>${weekStory.styles[state.style].result}</strong></p>
          <button class="secondary small" type="button" id="quiz-again">Udělat kvíz znovu</button></div>
        <fieldset><legend>S kým máš ve čtvrtek rande?</legend><div class="options">${personOptions}</div></fieldset>
        <p class="form-error" id="setup-error" role="alert"></p>
        <div class="guess-actions"><button class="primary" type="submit">${again ? "Uložit" : "Naplánovat týden"} <span aria-hidden="true">→</span></button>
          ${again ? '<button class="secondary" type="button" id="setup-back">Zpět k plánu</button>' : ""}</div>
      </form>
      ${round > 1 ? `<section class="panel week-restart" aria-labelledby="restart-title"><h2 id="restart-title">Začít od prvního týdne</h2>
        <p>Baterka, peníze i pohoda se vrátí tam, kde začínal první týden, a plán se vyprázdní. Výsledek kvízu i rande zůstanou.</p>
        <button class="secondary" type="button" id="week-restart">Začít znovu od 1. týdne</button></section>` : ""}`,
      again ? "Nastavení týdne" : weekTitle(state), focus);
    const form = main.querySelector("form");
    const error = document.getElementById("setup-error");
    form.addEventListener("change", () => { error.textContent = ""; });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const person = form.elements.person.value;
      if (!person) {
        error.textContent = "Vyber, s kým máš rande.";
        form.querySelector('input[name="person"]').focus();
        return;
      }
      weekStep = null;
      // The date is saved only when it changed in this form. Another tab may have changed it meanwhile.
      weekPlan.update(current => person !== state.person || !current.person ? weekStory.setPerson(current, person) : current);
      weekRoute("#tyden", true);
    });
    document.getElementById("quiz-again").addEventListener("click", () => {
      weekStep = "quiz";
      weekQuiz = { index: 0, answers: [] };
      weekRoute("#tyden", true);
    });
    document.getElementById("setup-back")?.addEventListener("click", () => {
      weekStep = null;
      weekRoute("#tyden", true);
    });
    document.getElementById("week-restart")?.addEventListener("click", () => {
      weekStep = null;
      weekPlan.update(weekStory.restart);
      weekRoute("#tyden", true);
      document.getElementById("notice").textContent = "Začíná znovu první týden.";
    });
  }

  // What one evening asks of the battery, and a warning when it runs low.
  function eveningNotes(item, firstBroke, event) {
    const notes = [];
    if (item.low) {
      if (item.index === weekStory.dateDay) notes.push(`Na rande dorazíš s ${item.before}\u00a0% baterky.`);
      else if (item.index === event.day) notes.push(`${cap(event.to)} dorazíš s ${item.before}\u00a0% baterky.`);
      else notes.push("Půjdeš tam na rezervu.");
    }
    if (item.drained) notes.push("Baterka dojde úplně.");
    if (item.index === firstBroke) notes.push("Účet se dostane do mínusu.");
    return notes.length ? `<p class="evening-warning">${notes.join(" ")}</p>` : "";
  }

  function weekPickerPanel(state, index) {
    const day = weekDays[index];
    const option = (id, activity) => {
      const chosen = state.plan[index] === id;
      return `<li><button class="pick" type="button" data-pick="${id}"${chosen ? ' aria-current="true"' : ""}>
        <span class="pick-title">${activity.title}${chosen ? ' <small>naplánováno</small>' : ""}</span>
        <span class="pick-detail">${activity.detail}</span>
        <span class="pick-effects">${percent(weekStory.charge(activity, state.style))} baterky · ${activity.money ? koruny(activity.money, true) : "zdarma"}</span></button></li>`;
    };
    const groups = Object.entries(weekStory.tags).map(([tag, label]) => {
      const options = Object.entries(weekStory.activities).filter(([, activity]) => activity.tag === tag)
        .map(([id, activity]) => option(id, activity)).join("");
      return options ? `<div class="pick-group"><h4>${cap(label)}</h4><ul class="picks">${options}</ul></div>` : "";
    }).join("");
    return `<div class="picker" id="picker" role="group" aria-labelledby="picker-title">
      <h3 id="picker-title" tabindex="-1">Co ${day.at}?</h3>
      <div class="pick-groups">${groups}</div>
      <div class="picker-actions">${state.plan[index] ? '<button class="secondary" type="button" data-pick="">Odebrat z plánu</button>' : ""}
        <button class="secondary" type="button" id="picker-close">Zavřít</button></div>
    </div>`;
  }

  function weekDay(state, item, firstBroke, event) {
    const { index, day, activity } = item;
    const open = weekPicker?.id === weekStory.idOf(state) && weekPicker.index === index;
    const toggle = (text, extra) => `<button class="${extra}" type="button" data-plan="${index}" aria-expanded="${open}"${open ? ' aria-controls="picker"' : ""}>${text}</button>`;
    let body = toggle(`+ Naplánovat večer<span class="sr-only"> ${day.at}</span>`, "plan-slot");
    if (activity) {
      const agreed = index === weekStory.dateDay || index === event.day;
      // A Thursday that is a walk says where the walk is. It costs the week the same as a date in the café.
      let { title, detail } = activity;
      const thursday = index === weekStory.dateDay ? thursdayDate(state) : null;
      if (thursday && isSecond(thursday)) {
        title = `Druhé rande s ${thursday.withName}`;
        detail = detail.replace("Lahůdka", thursday.place);
      }
      body = `<div class="evening ${activity.tag}${agreed ? " agreed" : ""}">
        <div class="evening-head"><div><p class="evening-title">${title}</p><p class="evening-detail">${detail}</p></div>
          <p class="evening-side"><span class="tag ${activity.tag}">${weekStory.tags[activity.tag]}</span>
            <span class="evening-charge"><span class="sr-only">Baterka </span>${percent(item.delta)}</span></p></div>
        <p class="evening-forecast">Baterka z ${item.before} % na ${item.after} %${activity.money ? ` · ${koruny(activity.money, true)}` : ""}</p>
        ${eveningNotes(item, firstBroke, event)}
        ${agreed ? '<p class="evening-agreed">Domluvené předem</p>' : toggle(`Změnit<span class="sr-only"> večer ${day.at}</span>`, "secondary small")}
      </div>`;
    }
    return `<li class="day"><h2 class="day-name"><span aria-hidden="true">${day.short}</span><span class="sr-only">${cap(day.name)}</span></h2>
      <div class="day-body">${body}${open ? weekPickerPanel(state, index) : ""}</div></li>`;
  }

  // The date on this week's Thursday: one already started from this week, or else the next one with the
  // person, which is the walk once they said yes to it.
  function thursdayDate(state) {
    const person = weekStory.partner(state);
    if (!person) return null;
    // Once this Thursday's date was started, the week says which one it is, in every tab.
    if (state.thursday === "druhe" && secondOf(person)) return secondOf(person);
    if (state.thursday === "prvni") return person;
    const id = weekStory.idOf(state);
    const walk = secondOf(person) && accepted.has(person.id) ? secondOf(person) : null;
    if (walk && getRun(walk).week?.id === id) return walk;
    if (getRun(person).week?.id === id) return person;
    return walk || person;
  }

  // A week after the first one goes on from where the last one ended. A week with an evening among
  // friends already has them, so it does not warn about missing them.
  function weekCarry(state) {
    const round = weekStory.roundOf(state);
    if (round === 1 || !state.carry) return "";
    const lonely = state.carry.lonely && weekStory.eventOf(round).tag !== "kamaradi"
      ? " Kamarádi tě minulý týden neviděli. Když je neuvidíš ani tenhle, pohoda klesne víc." : "";
    return `<p class="week-carry">Týden navazuje na minulý. Baterka a pohoda jsou tam, kde minulý týden skončily, a na účet ti přibylo ${koruny(weekStory.budget)}.${lonely}</p>`;
  }

  function weekPlanPage(current, focus) {
    const { state, temporary } = current;
    const person = weekStory.partner(state);
    const event = weekStory.eventOf(weekStory.roundOf(state));
    const { evenings: rows, start, end } = weekStory.simulate(state);
    const firstBroke = rows.findIndex(item => item.money < 0);
    const left = weekStory.missing(state);
    // A choice opened in another week, or for an evening that is no longer free, closes.
    if (weekPicker && (weekPicker.id !== weekStory.idOf(state) || !weekStory.freeDays(weekStory.roundOf(state)).includes(weekPicker.index))) {
      weekPicker = null;
    }
    const note = weekRedirect || (state.lived ? "Tenhle týden už máš prožitý. Když plán změníš, prožiješ ho znovu." : "");
    weekRedirect = "";
    showPage(`<header class="page-title"><p class="eyebrow">Týden · plán večerů</p><h1>${weekTitle(state)}</h1>
        <p>Ve čtvrtek máš ${isSecond(thursdayDate(state)) ? "druhé rande" : "rande"} s ${person.withName} a ${event.phrase}. Zbylé večery naplánuj tak, aby ti na obojí zbyla síla.</p></header>
      ${weekStorageNote(temporary)}
      ${note ? `<p class="daily-note">${note}${state.lived ? ' <a href="#tyden/vysledek">Jak týden dopadl</a>' : ""}</p>` : ""}
      ${weekCarry(state)}
      ${weekStats(start, "Na začátku týdne")}
      <p class="week-settings"><span>${weekStory.styles[state.style].label} · rande s ${person.withName}</span>
        <button class="secondary small" type="button" id="week-setup">Změnit</button></p>
      <ol class="week">${rows.map(item => weekDay(state, item, firstBroke, event)).join("")}</ol>
      <section class="panel week-forecast" aria-labelledby="forecast-title"><h2 id="forecast-title">Na konci týdne</h2>
        <p>Baterka ${end.battery} %, na účtu ${koruny(end.money)}, pohoda ${weekStory.moodWord(end.mood)}.</p>
        ${left.length ? `<p class="hint">Zbývá naplánovat ${left.length} ${evenings(left.length)}.</p>` : ""}</section>
      <p class="form-error" id="week-error" role="alert"></p>
      <div class="end-actions"><button class="primary" type="button" id="live">Prožít týden <span aria-hidden="true">→</span></button></div>`,
      weekTitle(state), focus);

    const list = main.querySelector(".week");
    // The page is drawn again from the plan as it is saved now, which another tab may have changed.
    function redraw() {
      weekRoute("#tyden", false);
      return Boolean(main.querySelector(".week"));
    }
    function openFor(index) {
      weekPicker = { id: weekStory.idOf(weekPlan.read().state), index };
      if (redraw()) document.getElementById("picker-title")?.focus();
    }
    function backTo(index) {
      weekPicker = null;
      if (!redraw()) return;
      const target = main.querySelector(`[data-plan="${index}"]`) || main.querySelector("h1");
      if (target.tagName === "H1") target.tabIndex = -1;
      target.focus();
    }
    list.addEventListener("click", event => {
      const toggle = event.target.closest("[data-plan]");
      const pick = event.target.closest("[data-pick]");
      if (toggle) {
        const index = Number(toggle.dataset.plan);
        if (weekPicker?.index === index) backTo(index);
        else openFor(index);
      } else if (pick && weekPicker) {
        // The choice counts only for the week it was opened in, and is announced once it is in the plan.
        const { id: opened, index } = weekPicker;
        const choice = pick.dataset.pick || null;
        const saved = weekPlan.update(current => weekStory.idOf(current) === opened ? weekStory.assign(current, index, choice) : current).state;
        const applied = weekStory.idOf(saved) === opened && saved.plan[index] === choice;
        backTo(index);
        let message = "Plán se mezitím změnil v jiné kartě. Vyber večer znovu.";
        if (applied) message = choice ? `${cap(weekDays[index].name)}: ${weekStory.activities[choice].title}.` : `${cap(weekDays[index].name)} čeká na naplánování.`;
        document.getElementById("notice").textContent = message;
      } else if (event.target.closest("#picker-close") && weekPicker) {
        backTo(weekPicker.index);
      }
    });
    list.addEventListener("keydown", event => {
      if (event.key === "Escape" && weekPicker !== null && event.target.closest(".picker")) backTo(weekPicker.index);
    });
    document.getElementById("week-setup").addEventListener("click", () => {
      weekStep = "settings";
      weekPicker = null;
      weekRoute("#tyden", true);
    });
    document.getElementById("live").addEventListener("click", () => {
      const missing = weekStory.missing(weekPlan.read().state);
      if (missing.length) {
        document.getElementById("week-error").textContent =
          `Naplánuj ještě ${missing.length} ${evenings(missing.length)}: ${missing.map(index => weekDays[index].name).join(", ")}.`;
        main.querySelector(`[data-plan="${missing[0]}"]`).focus();
        return;
      }
      weekPlan.update(weekStory.live);
      location.hash = "#tyden/vysledek";
    });
  }

  function weekResult(current, focus) {
    const { state, temporary } = current;
    const result = weekStory.outcome(state);
    const person = weekStory.partner(state);
    const fresh = journal.discover(result.insight);
    const rows = result.evenings.map(item => {
      const level = item.after === 0 ? "empty" : item.after < reserve ? "low" : "ok";
      const badges = [item.low ? "na rezervu" : "", item.drained ? "baterka došla" : ""].filter(Boolean)
        .map(text => `<span class="badge ${text === "baterka došla" ? "danger" : "warn"}">${text}</span>`).join(" ");
      return `<li><span class="day-name"><span aria-hidden="true">${item.day.short}</span><span class="sr-only">${cap(item.day.name)}</span></span>
        <span class="log-title">${item.activity.title}${badges ? ` ${badges}` : ""}</span>
        ${meter(`battery ${level}`, item.after)}<strong class="figure">${item.after} %</strong></li>`;
    }).join("");
    const voices = result.voices.map(voice => `<li><strong>${voice.who}</strong><p>„${voice.text}“</p></li>`).join("");
    // Every week has its own Thursday. A date of this week that is under way keeps its own battery, also
    // before its first line. Otherwise this Thursday is the next date with the person: the walk once they
    // said yes to it, the café before that. A date from another week or from outside the week can still
    // be finished, but a new one starts with this Thursday's battery and takes its place.
    const week = { id: weekStory.idOf(state), round: weekStory.roundOf(state) };
    const date = thursdayDate(state);
    const run = getRun(date);
    const kind = isSecond(date) ? "druhé rande" : "rande";
    const ours = run.week?.id === week.id;
    const finished = run.moves.length === momentsOf(date).length && !run.showReply && !run.guessing;
    const going = !finished && (run.moves.length > 0 || run.arrival !== undefined);
    const arrival = result.evenings[weekStory.dateDay].before;
    let dateAction = `<button class="primary" type="button" id="date-start">Zahrát ${kind} s ${person.withName}${finished && ours ? " znovu" : ""} <span aria-hidden="true">→</span></button>`;
    let arrivalNote = `Na ${kind} dorazíš s ${arrival} % baterky.` + (tiredness(arrival) ? " Únava se ukáže hned v první chvíli." : "");
    if (going && ours) {
      dateAction = `<a class="primary" href="${routeOf(date)}">Pokračovat v ${isSecond(date) ? "druhém rande" : "rande"} s ${person.withName} <span aria-hidden="true">→</span></a>`;
      arrivalNote = `Rande už běží. Začalo s ${run.arrival} % baterky.`;
    } else if (going) {
      const from = run.week ? `z ${run.week.round}. týdne` : isSecond(date) ? "mimo Týden" : "z kavárny";
      arrivalNote += ` Rozehrané ${kind} ${from} můžeš ještě dohrát. Nové ho nahradí.`;
      dateAction += `<a class="secondary" href="${routeOf(date)}">Dohrát ${kind} ${from}</a>`;
    }
    const next = weekStory.eventOf(weekStory.roundOf(state) + 1);
    const lonely = result.friends || next.tag === "kamaradi" ? "" : " Kamarádi tě tenhle týden neviděli. Když je neuvidíš ani příští, pohoda klesne víc.";
    showPage(`<header class="page-title reveal"><p class="eyebrow">${weekTitle(state)} · jak dopadl</p>
        <h1>${result.verdict.title}</h1><p>${result.verdict.lead}</p></header>
      ${weekStorageNote(temporary)}
      <div class="week-result">
        ${weekStats(result.end, "Na konci týdne", result.start)}
        <section class="panel week-log-panel" aria-labelledby="log-title"><h2 id="log-title">Baterka po každém večeru</h2>
          <ol class="week-log">${rows}</ol>
          <p class="fineprint">${weekStory.styles[state.style].label}. Pod ${reserve} % jede baterka na rezervu.</p></section>
        <section aria-labelledby="voices-title"><h2 class="section-title" id="voices-title">Jak to viděli ostatní</h2>
          <ul class="voices">${voices}</ul></section>
        <div class="insight">${insightBody(result.insight, 2, fresh)}</div>
        ${arrivalNote ? `<p class="week-arrival">${arrivalNote}</p>` : ""}
        <div class="end-actions">${dateAction}
          <button class="secondary" type="button" id="replan">Naplánovat jinak</button>
          <a class="secondary" href="#tyden">Zpět k plánu</a></div>
        <section class="panel week-next" aria-labelledby="next-title"><h2 id="next-title">Další týden</h2>
          <p>Navazuje na tenhle. Začneš s baterkou ${result.end.battery}\u00a0% a na účet ti přibude ${koruny(weekStory.budget)},
            takže budeš mít ${koruny(result.end.money + weekStory.budget)}. ${cap(next.phrase)}.${lonely}</p>
          <button class="primary" type="button" id="next-week">Naplánovat další týden <span aria-hidden="true">→</span></button></section>
      </div>`, "Jak dopadl týden", focus);
    updateCount();
    if (fresh) document.getElementById("notice").textContent = `Nový poznatek v deníku: ${insights[result.insight].title}`;
    document.getElementById("replan").addEventListener("click", () => {
      weekPlan.update(weekStory.clear);
      location.hash = "#tyden";
    });
    document.getElementById("next-week").addEventListener("click", () => {
      weekPlan.update(weekStory.nextWeek);
      location.hash = "#tyden";
    });
    document.getElementById("date-start")?.addEventListener("click", () => {
      storeRun(date, restoreRun({ moves: [], showReply: false, arrival, week }, date));
      // The week remembers which date its Thursday became, for every tab.
      weekPlan.update(current => weekStory.idOf(current) === week.id ? weekStory.setThursday(current, isSecond(date) ? "druhe" : "prvni") : current);
      location.hash = routeOf(date);
    });
  }

  function weekRoute(hash, focus) {
    const current = weekPlan.read();
    if (hash === "#tyden/vysledek") {
      if (current.state.lived) {
        weekResult(current, focus);
        return;
      }
      weekRedirect = "Týden ještě není prožitý. Naplánuj všechny večery a pak ho prožij.";
      history.replaceState(null, "", "#tyden");
    }
    const { state } = current;
    if (weekStep === "result" && weekStory.quizStyle(weekQuiz.answers.slice(0, weekStory.quiz.length))) weekQuizResult(current, focus);
    else if (weekStep === "quiz" || !state.style) weekQuizPage(current, focus);
    else if (weekStep === "settings" || !state.person) weekSettings(current, focus);
    else weekPlanPage(current, focus);
  }

  // A battery in each band of tiredness, for moments saved with it.
  const tiredArrival = { mid: cafeStory.arrivals.low, low: 0 };

  function savedMomentCard(item) {
    const result = exchange(item.person, item.index, item, item.tired ? tiredArrival[item.tired] : undefined);
    const band = item.tired === "low" ? `pod ${cafeStory.arrivals.low} %` : `pod ${cafeStory.arrivals.mid} %`;
    const card = document.createElement("article");
    card.className = "journal-card";
    card.dataset.moment = item.key;
    card.innerHTML = `<p class="eyebrow">${item.person.name}${sceneTag(item.person)} · ${momentsOf(item.person)[item.index].title}${item.tired ? " · z Týdne" : ""}</p>
      <h3>${intentLabel(item.person, item.index, item.intent)} · ${tones[item.tone]}</h3>
      <p>${result.note}</p>
      <details><summary>Připomenout rozhovor</summary>
        <p><strong>Ty</strong> „${result.line}“</p><p><strong>${item.person.name}</strong> „${result.reply}“</p>
        <p><strong>V duchu</strong> „${result.thought}“</p>
        ${result.fatigue ? `<p class="fatigue-label">Únava z týdne, baterka ${band}</p>${shiftList(result.fatigue)}` : ""}</details>`;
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
    if (average > 0) return `${lead} o ${amount(average)} níž, než jak to vnímal protějšek. Možná se líbíš víc, než si myslíš.`;
    return `${lead} o ${amount(average)} výš, než jak to vnímal protějšek.`;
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
      document.getElementById("guess-list").innerHTML = partners.filter(person => guesses.has(dateKey(person))).map(person => {
        const { guess, actual } = guesses.get(dateKey(person));
        return `<li><strong>${person.name}${sceneTag(person)}</strong><span>tvůj odhad ${guess} · ${person.name} ${actual} z 10</span></li>`;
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
      let hint = "Najdeš ho cestou domů, když si tipneš, jak se to protějšku líbilo.";
      const title = place && momentsOf(place.person)[place.index].title;
      if (place && !place.person.date) hint = `Najdeš ho na rande ${withWho(place.person)} ve chvíli „${title}“.`;
      else if (dailyInsights.has(id)) hint = "Najdeš ho v Situaci dne.";
      else if (place && isSecond(place.person)) {
        hint = `Najdeš ho na druhém rande ${withWho(place.person)} ve chvíli „${title}“. ` +
          `Na druhé rande se jde, když na konci prvního navrhneš další setkání a ${place.person.name} souhlasí.`;
      }
      else if (id === "vikend") hint = "Najdeš ho v dalším Týdnu, když začne s vybitou baterkou.";
      else if (weekInsights.has(id)) hint = "Najdeš ho v Týdnu, až ho prožiješ.";
      else if (arrivalInsights.has(id)) hint = "Najdeš ho na rande, na které přijdeš z Týdne s vybitou baterkou.";
      else if (place) hint = `Najdeš ho ${place.person.placeIn} při setkání ${withWho(place.person)} ve chvíli „${title}“.`;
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

  // The person on a date or meeting link. A link to a walk that is not open leads to the first date and
  // says why.
  function datePerson(hash) {
    const meeting = /^#setkani\/([a-z]+)$/.exec(hash);
    if (meeting) return meetings.find(candidate => candidate.id === meeting[1]) || null;
    const match = /^#rande\/([a-z]+)(\/druhe)?$/.exec(hash);
    const newcomer = match && newcomers.find(candidate => candidate.id === match[1]);
    if (newcomer) {
      // A coffee with someone met in the city waits for their yes there.
      const met = meetings.find(candidate => candidate.id === newcomer.id);
      if (journal.recordYes(met, getRun(met))) storeRun(met, getRun(met));
      if (!accepted.has(newcomer.id)) {
        dateNote = `Rande ${withWho(newcomer)} v Lahůdce se otevře, až ${g(newcomer, "ho", "ji")} ${met.placeIn} pozveš na kafe a ${newcomer.name} souhlasí.`;
        history.replaceState(null, "", routeOf(met));
        return met;
      }
      if (!match[2]) return newcomer;
      dateNote = `Druhé rande ${withWho(newcomer)} hra zatím nemá.`;
      history.replaceState(null, "", routeOf(newcomer));
      return newcomer;
    }
    const person = match && people.find(candidate => candidate.id === match[1]);
    if (!person || !match[2]) return person || null;
    if (journal.recordYes(person, getRun(person))) storeRun(person, getRun(person));
    const walk = secondOf(person);
    if (walk && accepted.has(person.id)) return walk;
    dateNote = walk
      ? `Druhé rande ${withWho(person)} se otevře, až na konci prvního navrhneš další setkání a ${person.name} souhlasí.`
      : `Druhé rande ${withWho(person)} hra zatím nemá.`;
    history.replaceState(null, "", routeOf(person));
    return person;
  }

  function route(focus = true) {
    const person = datePerson(location.hash);
    const hash = location.hash;
    const entry = hash.startsWith("#denik/") ? hash.slice("#denik/".length) : null;
    const [dailyPath, query] = hash.split("?");
    const situation = /^#situace(?:\/(\d+))?(\/druha-strana)?$/.exec(dailyPath);
    for (const link of document.querySelectorAll("nav a")) link.removeAttribute("aria-current");
    if (hash === "#denik" || entry !== null) {
      document.getElementById("journal-link").setAttribute("aria-current", "page");
      journalPage(focus, entry && Object.hasOwn(insights, entry) ? entry : null);
    } else if (hash === "#tyden" || hash === "#tyden/vysledek") {
      document.getElementById("week-link").setAttribute("aria-current", "page");
      weekRoute(hash, focus);
    } else if (situation) {
      document.getElementById("daily-link").setAttribute("aria-current", "page");
      dailyRoute(situation, new URLSearchParams(query).get("scena"), focus);
    } else if (hash === "#mesto" || isMeeting(person) || isSecond(person)) {
      document.getElementById("city-link").setAttribute("aria-current", person ? "location" : "page");
      if (person) showDate(person, focus);
      else cityPage(focus);
    } else {
      document.getElementById("cafe-link").setAttribute("aria-current", person ? "location" : "page");
      if (person) showDate(person, focus);
      else home(focus);
    }
  }

  window.addEventListener("hashchange", () => {
    // Leaving the week, or coming back to it, closes an open choice and an unfinished quiz.
    weekPicker = null;
    weekStep = null;
    weekQuiz = { index: 0, answers: [] };
    route();
  });
  window.addEventListener("storage", event => {
    if (!storage || event.storageArea !== storage) return;
    // Another tab played a situation further, or the storage was cleared.
    if (event.key === null || event.key.startsWith(dailyPrefix)) {
      if (event.newValue === null) dailySaves.forget(event.key === null ? null : event.key.slice(dailyPrefix.length));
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
    // Another tab planned the week further, lived it or cleared the storage.
    if (event.key === null || event.key.startsWith(weekStory.savePrefix)) {
      if (event.newValue === null) weekPlan.forget(event.key === null ? null : event.key.slice(weekStory.savePrefix.length));
      const teaser = main.querySelector(".week-teaser");
      if (teaser) {
        teaser.setAttribute("href", weekTeaserHref());
        teaser.innerHTML = weekTeaserContent();
      }
      // The quiz and the settings keep the answers the player is still choosing.
      if (location.hash.startsWith("#tyden") && !main.querySelector("form.week-setup, form.week-quiz, .quiz-result")) redrawWeek();
    }
    if (!journal.receive(event.key, event.newValue)) return;
    updateCount();
    syncJournal();
    // A yes in another tab opens the walk here too: in the café and on the week's Thursday.
    if (event.key === null || event.key.startsWith(prefix + "second.")) {
      syncWalks();
      syncCity();
      syncInvitation();
      if (location.hash.startsWith("#tyden") && !main.querySelector("form.week-setup, form.week-quiz, .quiz-result")) redrawWeek();
    }
    for (const button of main.querySelectorAll("[data-note]")) {
      button.disabled = saved.has(button.dataset.note);
      button.textContent = button.disabled ? rememberLabel() : "Uložit chvíli do deníku";
    }
  });
  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });
  // A first date this tab played before walks existed, or before the journal counted its yes, may still
  // hold one. It is counted once; a journal cleared after that stays cleared.
  for (const person of [...people, ...meetings]) {
    if (journal.recordYes(person, getRun(person))) storeRun(person, getRun(person));
  }
  updateCount();
  route(false);
})();
