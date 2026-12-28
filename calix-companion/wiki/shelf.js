/* The two galleries share anonymous reading marks on this browser only. */
(() => {
  "use strict";
  const $ = (selector, el = document) => el.querySelector(selector);
  const all = (selector, el = document) => Array.from(el.querySelectorAll(selector));
  const hidden = () => document.documentElement.hasAttribute("data-public");
  const people = all(".actor-file");
  const cards = all("[data-card]");
  const collection = document.body.dataset.collection;
  const voices = collection === "voices";
  const search = $(".catalog-search input");
  const counter = $(".counter");
  const empty = $("#blank");
  const activeList = () => (voices ? document.getElementById(actor) : $(".covers"));
  const normalize = (text) => text.normalize("NFC").replace(/\s+/g, "").toLowerCase();
  const toggle = (ref, state) => ref.setAttribute("aria-pressed", String(state));
  const byId = new Map(cards.map((tile) => [tile.dataset.card, tile]));
  const keys = ["read", "starred"];
  const prefix = "calix.wiki.gallery." + collection + ".";
  const marked = { read: new Set(), starred: new Set() };
  let actor = "clone",
    scope = "all",
    series = "";
  let writable = true;

  function record(id, k, checked) {
    if (!byId.has(id)) return;
    if (checked) marked[k].add(id);
    else marked[k].delete(id);
    if (writable)
      try {
        if (checked) window.StudioConsent.local.setItem(prefix + k + "." + id, "1");
        else window.StudioConsent.local.removeItem(prefix + k + "." + id);
      } catch {
        writable = false;
      }
  }
  function updateCard(card) {
    const id = card.dataset.card,
      star = marked.starred.has(id);
    const btn = $(".pin", card);
    toggle(btn, star);
    btn.title = star ? "즐겨찾기 해제" : "즐겨찾기";
    const read = marked.read.has(id);
    card.toggleAttribute("data-finished", read);
    const play = $(".speak", card);
    play.setAttribute("aria-label", play.dataset.label + (read ? ", 읽음" : ""));
  }
  function progress() {
    for (const el of voices ? people : [$(".shelf")]) {
      const count = all("[data-finished]", el).length;
      $("[data-count]", el).textContent = count;
      const bar = $("progress", el);
      if (bar) bar.value = count;
    }
  }
  function restore() {
    try {
      for (const k of keys) {
        for (const id of byId.keys()) {
          if (window.StudioConsent.local.getItem(prefix + k + "." + id) === "1") marked[k].add(id);
          else marked[k].delete(id);
        }
      }
    } catch {
      writable = false;
    }
    cards.forEach(updateCard);
    progress();
  }
  function showActor(person) {
    const current = person.id === actor;
    person.hidden = !current;
    if (!current || hidden()) return;
    const img = $("[data-sheet]", person);
    if (!img.hasAttribute("src")) img.src = img.dataset.sheet;
    calixDolls.pose(person, calixDolls.greetings[actor]);
  }
  function draw() {
    if (hidden()) return;
    people.forEach(showActor);
    for (const btn of all(".pick-person button")) toggle(btn, btn.dataset.actor === actor);
    for (const btn of all("[data-view]")) toggle(btn, btn.dataset.view === scope);
    for (const btn of all("[data-series-choice]")) toggle(btn, btn.dataset.seriesChoice === series);
    const terms = search.value.trim().split(/\s+/).map(normalize);
    const parent = activeList();
    let count = 0;
    for (const tile of all("[data-card]", parent)) {
      const id = tile.dataset.card;
      const match =
        (!series || tile.closest("[data-series]").dataset.series === series) &&
        terms.every((t) => normalize(tile.dataset.title).includes(t)) &&
        (scope === "all" ||
          (scope === "starred" && marked.starred.has(id)) ||
          (scope === "new" && !marked.read.has(id)));
      tile.hidden = !match;
      if (match) count++;
    }
    for (const section of all(".voice-series", parent)) {
      section.hidden = !$("[data-card]:not([hidden])", section);
    }
    counter.textContent = count + (voices ? "개" : "편");
    empty.hidden = !!count;
    if (!count) {
      $("p", empty).textContent = search.value.trim()
        ? "검색 결과가 없습니다."
        : scope === "starred"
          ? "즐겨찾기가 비어 있습니다."
          : scope === "new"
            ? "모두 읽었습니다."
            : "해당 항목이 없습니다.";
    }
    $(".slip-book", parent)?.append(empty);
    if (!voices) $(".covers").hidden = !count;
  }
  function reset() {
    series = "";
    scope = "all";
    search.value = "";
  }
  function route(initial = false) {
    if (hidden()) return;
    const hash = location.hash.slice(1);
    const tile = hash.startsWith("play-") && byId.get(hash.slice(5));
    const requested = tile?.closest?.(".actor-file")?.id || hash;
    if (voices) actor = people.find((p) => p.id === requested)?.id || "clone";
    reset();
    draw();
    if (tile) {
      const target = $(".speak", tile);
      requestAnimationFrame(() => {
        if (hidden() || $("#speech").open || location.hash.slice(1) !== hash) return;
        target.scrollIntoView({ block: "center", behavior: "instant" });
        target.focus({ preventScroll: true });
        tile.classList.add("spotlight");
        target.addEventListener("blur", () => tile.classList.remove("spotlight"), { once: true });
      });
    } else if (!initial || people.some((p) => p.id === hash)) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  for (const card of cards) {
    const btn = $(".speak", card);
    btn.dataset.label = btn.getAttribute("aria-label");
  }
  for (const img of all("[data-sheet]")) {
    img.addEventListener("error", () => (img.closest(".doll").hidden = true));
    img.addEventListener("load", () => (img.closest(".doll").hidden = false));
  }
  restore();
  route(true);
  search.addEventListener("input", draw);
  window.addEventListener("hashchange", () => route());
  document.addEventListener("calix-preview", () => {
    if (hidden()) search.value = "";
    else route(true);
  });
  document.addEventListener("calix-read", (event) => {
    if (hidden() || !byId.has(event.detail)) return;
    record(event.detail, "read", true);
    updateCard(byId.get(event.detail));
    progress();
  });
  // Keep a stable keyboard target after reading a chapter in the unread view.
  function redrawAfter(card) {
    const visible = cards.filter((c) => !c.hidden && c.getClientRects().length);
    const pos = visible.indexOf(card);
    draw();
    if (pos < 0 || !card.hidden) return;
    const neighbor =
      visible.slice(pos + 1).find((c) => !c.hidden) ||
      visible
        .slice(0, pos)
        .reverse()
        .find((c) => !c.hidden);
    const target = neighbor ? $(".speak", neighbor) : $("#blank button");
    target?.focus({ preventScroll: true });
    if (target && target.getBoundingClientRect().top > innerHeight - 50)
      target.scrollIntoView({ block: "center" });
  }
  $("#speech").addEventListener("close", () => {
    if (hidden() || $("#speech").open || scope !== "new") return;
    redrawAfter(document.activeElement.closest("[data-card]"));
  });
  document.addEventListener("studio:consent", ({detail}) => {
    if (detail.preferencesChanged && detail.preferences) {
      restore();
      if (!$("#speech").open) draw();
    }
  });
  window.addEventListener("storage", (e) => {
    if (!window.StudioConsent?.allows("preferences")) return;
    if (!writable || (e.key && !e.key.startsWith(prefix))) return;
    restore();
    if (!$("#speech").open) draw();
  });
  $(".shelf").addEventListener("click", (e) => {
    if (hidden()) return;
    const btn = e.target.closest("button");
    if (!btn) return;
    const b = btn.dataset;
    if (btn.matches(".pin")) {
      const card = btn.closest("[data-card]"),
        id = card.dataset.card;
      record(id, "starred", !marked.starred.has(id));
      updateCard(card);
      if (scope === "starred") redrawAfter(card);
    } else if (b.actor) {
      if (actor === b.actor) return;
      actor = b.actor;
      series = "";
      search.value = "";
      try {
        history.pushState(null, "", "#" + actor);
      } catch {
        location.hash = actor;
      }
      draw();
    } else if (b.view) {
      scope = b.view;
      draw();
    } else if ("seriesChoice" in b) {
      series = b.seriesChoice;
      draw();
    } else if ("clear" in b) {
      reset();
      draw();
      search.focus();
    }
  });
})();
