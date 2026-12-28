/* Static Companion character reference. Loaded with the site's preferences.js. */
(() => {
  "use strict";
  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const one = (selector, at = document) => at.querySelector(selector);
  const many = (selector, at = document) => Array.from(at.querySelectorAll(selector));
  const quiet = () => root.hasAttribute("data-public");
  const make = (type, text) => {
    const el = document.createElement(type);
    if (text != null) el.textContent = text;
    return el;
  };
  const svg = (id) => {
    const ns = "http://www.w3.org/2000/svg",
      icon = document.createElementNS(ns, "svg"),
      use = document.createElementNS(ns, "use");
    icon.classList.add("ic", "ic-" + id);
    icon.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#ic-" + id);
    icon.append(use);
    return icon;
  };
  const setting = (k) => "calix.wiki." + k;
  const load = (k) => {
    try {
      return window.StudioConsent.local.getItem(setting(k));
    } catch {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      window.StudioConsent.local.setItem(setting(k), v);
    } catch {}
  };
  const system = matchMedia("(prefers-color-scheme: dark)");
  const compact = matchMedia("(max-width: 960px), (max-height: 455px)");
  let mode = load("mode"),
    size = load("size");
  document.addEventListener("studio:consent", ({detail}) => {
    if (detail.preferencesChanged && detail.preferences) {
      mode = load("mode");
      size = load("size");
      appearance();
    }
  });
  function appearance() {
    if (!["light", "dark", "auto"].includes(mode)) mode = "auto";
    if (!["15", "17", "20"].includes(size)) size = "17";
    root.style.setProperty("--body-size", size + "px");
    root.toggleAttribute("data-night", mode === "dark" || (mode === "auto" && system.matches));
    for (const btn of many("button[data-mode],button[data-size]")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.mode === mode || btn.dataset.size === size));
    }
  }
  system.addEventListener("change", appearance);
  appearance();
  const focus = (el) => el?.focus({ preventScroll: true });
  let refresh = () => {},
    hideIndex = () => {};
  if (!document.body.dataset.collection) {
    const parts = many(".part"),
      toc = byId("toc"),
      drawer = byId("index"),
      finder = byId("search"),
      q = one(".search-field input");
    const titles = new Map(parts.map((s) => [s.id, one(".fold span", s).textContent]));
    const nameOf = (s) => [s.id.slice(2) + ". ", titles.get(s.id)].join("");
    const results = byId("results");
    let toastTimer, marked;
    function notify(text) {
      const n = one(".message");
      n.textContent = text;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        n.textContent = "";
      }, 2000);
    }
    async function copyAnchor(key) {
      const url = new URL(location.href);
      url.search = "";
      url.hash = key === "top" ? "" : key;
      try {
        await navigator.clipboard.writeText(url.href);
        notify("주소를 복사했습니다.");
      } catch {
        if (!quiet()) window.prompt("문서 주소", url.href);
      }
    }
    function fold(button, show) {
      button.setAttribute("aria-expanded", String(show));
      byId(button.getAttribute("aria-controls")).hidden = !show;
    }
    const toggleAll = byId("toc-mode"),
      branches = many(".branch button", toc);
    function refreshToggle() {
      const all = branches.every((b) => b.getAttribute("aria-expanded") === "true");
      toggleAll.setAttribute("aria-expanded", String(all));
      toggleAll.textContent = all ? "모두 접기" : "모두 펼치기";
    }
    toggleAll.onclick = () => {
      const expand = toggleAll.getAttribute("aria-expanded") !== "true";
      for (const b of branches) fold(b, expand);
      refreshToggle();
    };
    const links = new Map(many(".branch a").map((a) => [a.hash.slice(1), a]));
    const scrollBox = one(".toc-body");
    function revealAnchor(a) {
      const holder = scrollBox.getBoundingClientRect(),
        pos = a.getBoundingClientRect();
      if (pos.top < holder.top || pos.bottom > holder.bottom)
        scrollBox.scrollTop += pos.top - holder.top - holder.height * 0.42;
    }
    let active = "",
      beforeRoot = "",
      frame = 0;
    function marker(id, manual = false) {
      if (id === active && !manual) return;
      const a = links.get(id);
      if (!a) return;
      const num = id.split(".")[0].slice(2);
      if (num !== beforeRoot && !drawer.open) {
        for (const b of branches) {
          const group = b.closest(".branch");
          if (!group.dataset.manual) fold(b, group.dataset.branch === num);
        }
        refreshToggle();
        beforeRoot = num;
      }
      const lead = a.closest(".branch");
      const current = a.closest("[hidden]") ? one("a", lead) : a;
      active = id;
      for (const el of many("[aria-current]", toc)) el.removeAttribute("aria-current");
      current.setAttribute("aria-current", "location");
      if (!drawer.open && !scrollBox.matches(":hover") && !toc.contains(document.activeElement))
        revealAnchor(current);
    }
    function updateScroll() {
      frame = 0;
      if (quiet() || drawer.open) return;
      const top = one(".mast").offsetHeight + 48;
      let activePart = parts[0];
      for (const part of parts) {
        if (!part.getClientRects().length) continue;
        if (part.getBoundingClientRect().top > top) break;
        activePart = part;
      }
      marker(activePart.id);
    }
    function nextFrame() {
      if (!frame) frame = requestAnimationFrame(updateScroll);
    }
    window.addEventListener("scroll", nextFrame, { passive: true });
    window.addEventListener("resize", nextFrame, { passive: true });
    function go(id, target, track = true) {
      const el = byId(id);
      if (!el || quiet()) return;
      drawer.close();
      finder.close();
      const part = el.closest(".part");
      if (part) {
        for (let s = part; s; s = s.parentElement.closest(".part")) fold(one(".fold", s), true);
      }
      if (track && location.hash !== "#" + id) {
        try {
          history.pushState(null, "", "#" + id);
        } catch {
          location.hash = id;
        }
      }
      if (marked) marked.classList.remove("search-flash");
      const scrollable = target || el;
      if (target) {
        marked = target;
        target.classList.add("search-flash");
      }
      if (id === "top") window.scrollTo({ top: 0, behavior: "instant" });
      else scrollable.scrollIntoView({ block: target ? "center" : "start", behavior: "instant" });
      focus(target?.matches("button") ? target : el);
      if (part) marker(part.id, true);
      else nextFrame();
    }
    function route() {
      const id = location.hash.slice(1);
      const legacy = { "s-6.1": "clone", "s-6.2": "lisette", "s-6.3": "kana" };
      if (Object.hasOwn(legacy, id)) return location.replace("voices.html#" + legacy[id]);
      if (id.startsWith("play-") && Object.hasOwn(calixCompanionScenes, id.slice(5))) {
        if (id.includes("-voice-")) return location.replace("voices.html#" + id);
        if (id.startsWith("play-special-")) return location.replace("episodes.html#" + id);
      }
      if (/^(s-\d+(?:\.\d+)*|doc|top|end|play-[\w-]+)$/.test(id)) go(id, null, false);
    }
    window.addEventListener("hashchange", route);
    function showNav() {
      if (quiet()) return;
      if (compact.matches) {
        drawer.append(toc);
        if (!drawer.open) drawer.showModal();
      }
      const a = links.get(active);
      if (a) {
        const b = one("button", a.closest(".branch"));
        if (b) fold(b, true);
        refreshToggle();
        marker(active, true);
        revealAnchor(a);
      }
      focus(a || toc);
    }
    drawer.addEventListener("close", () => {
      if (!drawer.open) {
        byId("toc-seat").append(toc);
        nextFrame();
      }
    });
    compact.addEventListener("change", () => {
      if (drawer.open) drawer.close();
    });
    // Only headings, displayed prose and public scene titles are indexed. No spoilers.
    const norm = (s) => s.normalize("NFC").toLowerCase().replace(/\s/g, "");
    const catalog = many(
      "article .hd,article [data-text],.profile tr,.speak,.pairs tbody tr,.callnames tbody tr",
    ).map((el) => {
      const part = el.closest(".part");
      const top = part.closest(".d1");
      const play = el.dataset.speak;
      const type = play ? (el.matches(".voice") ? "상황" : "대화") : el.matches(".hd") ? "문단" : "본문";
      const text = play
        ? calixCompanionScenes[play].title
        : el.matches(".hd")
          ? nameOf(part)
          : el.matches("tr")
            ? Array.from(el.cells)
                .map((x) => x.textContent)
                .join("  ")
            : el.textContent;
      const category = top === part ? nameOf(top) : nameOf(top) + " / " + titles.get(part.id);
      return { type, text, where: category, part, el, search: norm(text), context: norm(category) };
    });
    for (const [id, item] of Object.entries(calixCompanionScenes)) {
      const voice = id.includes("-voice-");
      if (!voice && !id.startsWith("special-")) continue;
      const who = [...new Set(item.lines.map((l) => l[0]).filter(Boolean))].join(" ");
      const name = voice ? "상호작용 대사" : "특별 에피소드";
      const where = name + " / " + who;
      catalog.push({
        type: voice ? "상황" : "에피소드",
        text: item.title,
        where,
        context: norm(where),
        search: norm(item.title),
        path: (voice ? "voices" : "episodes") + ".html#play-" + id,
      });
    }
    const shortcuts = ["s-1", "s-2", "s-3", "s-4", "s-5", "s-6", "s-7", "s-8"];
    function search() {
      const raw = q.value.trim(),
        term = norm(raw);
      const found = term
        ? catalog
            .flatMap((entry) => {
              const { type, search, context } = entry;
              if (
                search.includes(term) ||
                (type === "상황" && (context + search.replace("/", "")).includes(term))
              )
                return [entry];
              if (
                raw.split(/\s+/).length > 1 &&
                raw.split(/\s+/).every((w) => (context + search).includes(norm(w)))
              )
                return [entry];
              return [];
            })
            .sort((a, b) => (a.type === "문단" ? 0 : 1) - (b.type === "문단" ? 0 : 1))
        : shortcuts.map((id) => catalog.find((x) => x.type === "문단" && x.part.id === id));
      one(".result-count").textContent = term ? "검색 결과 " + found.length + "건" : "바로가기";
      const nodes = found.map((r) => {
        const a = make("a");
        a.href = r.path || "#" + (r.el.id && r.el.matches(".speak") ? r.el.id : r.part.id);
        if (term) a.append(make("small", r.type + "  /  " + r.where));
        const line = make("span"),
          idx = r.text.toLowerCase().indexOf(raw.toLowerCase());
        if (idx >= 0 && term) {
          const left = Math.max(0, idx - 38),
            end = Math.min(r.text.length, idx + raw.length + 65);
          line.append(
            (left ? "…" : "") + r.text.slice(left, idx),
            make("mark", r.text.substr(idx, raw.length)),
            r.text.slice(idx + raw.length, end) + (end < r.text.length ? "…" : ""),
          );
        } else line.textContent = r.text;
        a.append(line);
        a.addEventListener("click", (e) => {
          if (r.path) {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) finder.close();
            return;
          }
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          e.stopPropagation();
          go(a.hash.slice(1), r.type === "문단" ? null : r.el);
        });
        return a;
      });
      results.replaceChildren(...nodes);
      results.scrollTop = 0;
    }
    q.addEventListener("input", search);
    q.form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!e.isComposing) one("a", results)?.click();
    });
    function openDialog(id) {
      if (quiet()) return;
      if (id === "index") return showNav();
      if (id === "search") {
        q.value = "";
        search();
      }
      const d = byId(id);
      if (!d.open) d.showModal();
      if (id === "search") focus(q);
    }
    finder.addEventListener("keydown", (e) => {
      if (e.isComposing || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
      const items = many("#results a"),
        index = items.indexOf(document.activeElement);
      e.preventDefault();
      const el = items[index + (e.key === "ArrowDown" ? 1 : -1)] || q;
      focus(el);
      if (el !== q) el.scrollIntoView({ block: "nearest" });
    });
    document.addEventListener("keydown", (e) => {
      if (
        e.key !== "/" ||
        e.isComposing ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        quiet() ||
        one("dialog[open]")
      )
        return;
      e.preventDefault();
      openDialog("search");
    });
    document.addEventListener("click", (e) => {
      if (quiet() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href^="#"]');
      if (a) {
        e.preventDefault();
        go(a.hash.slice(1));
        return;
      }
      const b = e.target.closest("button");
      if (!b) return;
      const k = b.dataset;
      if (k.open && k.open !== "display") return openDialog(k.open);
      if (k.copy) return void copyAnchor(k.copy);
      if (b.hasAttribute("data-to-toc")) return showNav();
      if (b.classList.contains("fold") || b.matches(".branch button")) {
        fold(b, b.getAttribute("aria-expanded") !== "true");
        if (b.closest(".branch")) {
          b.closest(".branch").dataset.manual = "yes";
          refreshToggle();
          marker(active, true);
        } else nextFrame();
      }
    });
    refresh = nextFrame;
    hideIndex = () => {
      q.value = "";
      results.replaceChildren();
    };
    if (!quiet() && location.hash) {
      route();
      document.fonts.ready.then(() => {
        if (!quiet() && !one("dialog[open]") && window.scrollY < 2) route();
      });
    }
  }
  const speech = byId("speech"),
    playback = one(".playback"),
    panels = one(".panels"),
    tap = one(".utterance"),
    previous = one("[data-turn='-1']"),
    next = one("[data-turn='1']"),
    now = byId("now"),
    dismiss = one(".dismiss", speech);
  const actors = { 클로네: "clone", 리제트: "lisette", 가나: "kana" };
  // Source crop anchors follow the original drawing, and stay still between turns.
  const portraits = {
    clone: [
      ["clone-hello", 56, 34],
      ["clone-lamp", 32, 30],
      ["clone-rain", 72, 38],
      ["clone-blossom", 35, 33],
    ],
    lisette: [
      ["lisette-hello", 53, 37],
      ["lisette-lamp", 68, 32],
      ["lisette-rain", 45, 37],
      ["lisette-blossom", 50, 31],
    ],
    kana: [
      ["kana-stars", 74, 41],
      ["kana-lamp", 75, 43],
      ["door-night", 73, 51],
      ["door-light", 73, 51],
    ],
  };
  const sceneFaces = {
    "special-01": { clone: 0, lisette: 1 },
    "special-02": { clone: 1, kana: 2 },
    "special-03": { kana: 1 },
    "special-04": { kana: 0 },
    "special-05": { kana: 2, clone: 1 },
    "clone-cheek": { clone: 1 },
    "clone-blush": { clone: 2 },
    "clone-time": { clone: 0, kana: 0 },
    "lisette-counter": { clone: 1, lisette: 2 },
    "lisette-funeral": { clone: 0, lisette: 0 },
  };
  function faceOf(key, data, who) {
    const preset = sceneFaces[key]?.[who];
    const slot =
      preset ??
      (who === "kana"
        ? /조명|불 좀|이불|꺄아|비명|장난/.test(data.title)
          ? 2
          : /책|독서|커피|코코아|집중|문구|산책|어둠|대화/.test(data.title)
            ? 1
            : /휴식|약속|생일/.test(data.title)
              ? 3
              : 0
        : /비 오는|우산|눈 오는|질투/.test(data.title)
          ? 2
          : /휴식|식성|목표 달성|산책/.test(data.title)
            ? 3
            : /심야|밤|집중|하루 종료|푸딩|대화|간식/.test(data.title)
              ? 1
              : 0);
    const [name, x, y] = portraits[who][slot];
    const src = (name.startsWith("kana-") ? "" : "../media/") + name + ".webp";
    return { src, x: x + "%", y: y + "%" };
  }
  let activePlay = null,
    press = null;
  function stage(key, scene) {
    const cast = Array.from(new Set(scene.lines.map((l) => actors[l[0]]).filter(Boolean)));
    const sd = scene.lines.length <= 4;
    speech.toggleAttribute("data-sd", sd);
    if (sd) calixDolls.set(speech, scene);
    speech.classList.toggle("no-photo", !cast.length);
    panels.replaceChildren(
      ...cast.map((who) => {
        const { src, x, y } = faceOf(key, scene, who);
        const pane = make("div"),
          img = make("img");
        pane.dataset.actor = who;
        img.style.setProperty("--x", x);
        img.style.setProperty("--y", y);
        img.alt = "";
        img.addEventListener(
          "error",
          () => {
            if (!pane.isConnected || activePlay?.id !== key) return;
            pane.remove();
            if (!panels.childElementCount) speech.classList.add("no-photo");
          },
          { once: true },
        );
        if (sd) {
          const cell = make("span");
          cell.className = "doll";
          cell.append(img);
          pane.append(cell);
          img.src = "art/sd-" + who + ".webp";
        } else {
          img.src = src;
          pane.append(img);
        }
        return pane;
      }),
    );
  }
  function render() {
    if (!activePlay || quiet()) return;
    const { id, index } = activePlay,
      lines = calixCompanionScenes[id].lines;
    const [who, text] = lines[index],
      last = index === lines.length - 1;
    const actor = actors[who];
    byId("page").textContent = index + 1 + " / " + lines.length;
    const content = make("p", who == null ? text : "「" + text + "」");
    if (who == null) {
      content.className = "direction";
      now.replaceChildren(content);
    } else {
      const name = make("strong", who);
      name.dataset.actor = actor || "other";
      now.replaceChildren(name, content);
    }
    for (const panel of panels.children) {
      panel.classList.toggle("lit", actor === panel.dataset.actor);
      if (speech.hasAttribute("data-sd")) calixDolls.show(panel, id, lines, index);
    }
    if (last && document.body.dataset.collection)
      document.dispatchEvent(new CustomEvent("calix-read", { detail: id }));
    tap.scrollTop = 0;
    press = null;
    speech.toggleAttribute("data-last", last);
    const single = lines.length === 1;
    speech.toggleAttribute("data-solo", single);
    playback.hidden = single;
    if (document.activeElement === previous && index === 0) focus(tap);
    previous.disabled = index === 0;
    one(".track i").style.width = ((index + 1) / lines.length) * 100 + "%";
    if (last) next.replaceChildren(svg("reload"), "다시 보기");
    else next.replaceChildren("다음", svg("right"));
  }
  function start(btn) {
    if (quiet() || activePlay || speech.open) return;
    const id = btn.dataset.speak,
      item = calixCompanionScenes[id];
    if (!item?.lines?.length) {
      btn.disabled = true;
      return;
    }
    activePlay = { id, index: 0, from: btn, y: window.scrollY };
    byId("scene-title").textContent = item.title;
    stage(id, item);
    render();
    speech.showModal();
    focus(tap);
  }
  function clean() {
    if (!activePlay) return;
    const last = activePlay;
    activePlay = null;
    press = null;
    now.replaceChildren();
    panels.replaceChildren();
    byId("scene-title").textContent = "";
    byId("page").textContent = "";
    if (!quiet() && last.from.isConnected) {
      focus(last.from);
      if (Math.abs(window.scrollY - last.y) > 0.5) window.scrollTo({ top: last.y, behavior: "instant" });
    }
  }
  function stop() {
    if (speech.open) speech.close();
    clean();
  }
  function turn(delta, restart = false) {
    if (!activePlay || !speech.open || quiet()) return;
    const { id, index } = activePlay,
      limit = calixCompanionScenes[id].lines.length;
    const nextPos = restart && index === limit - 1 ? 0 : index + delta;
    if (nextPos < 0 || nextPos >= limit || nextPos === index) return;
    activePlay.index = nextPos;
    render();
  }
  speech.addEventListener("close", () => {
    if (!speech.open) clean();
  });
  dismiss.onclick = stop;
  previous.onclick = () => turn(-1);
  next.onclick = () => turn(1, true);
  speech.addEventListener("cancel", (e) => {
    e.preventDefault();
    stop();
  });
  tap.addEventListener("pointerdown", (e) => {
    press = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: !e.isPrimary || e.button !== 0 };
  });
  tap.addEventListener("pointermove", (e) => {
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5)
      press.moved = true;
  });
  tap.addEventListener("pointercancel", () => {
    if (press) press.moved = true;
  });
  tap.addEventListener(
    "scroll",
    () => {
      if (press) press.moved = true;
    },
    { passive: true },
  );
  tap.addEventListener("click", (e) => {
    const p = press;
    press = null;
    if (e.defaultPrevented || (p && (p.moved || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5))) return;
    if (window.getSelection()?.toString()) return;
    turn(1);
  });
  for (const d of many("dialog")) {
    d.addEventListener("keydown", (e) => {
      if (!d.open || e.isComposing || e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === "Tab") {
        const nodes = many("a[href],button:enabled,input,[tabindex='0']", d).filter(
          (el) => el.getClientRects().length > 0,
        );
        if (
          nodes.length &&
          ((e.shiftKey && document.activeElement === nodes[0]) ||
            (!e.shiftKey && document.activeElement === nodes.at(-1)))
        ) {
          e.preventDefault();
          focus(e.shiftKey ? nodes.at(-1) : nodes[0]);
        }
        return;
      }
      if (d !== speech) return;
      const confirm = e.key === "Enter" || e.key === " ";
      if (e.repeat && (confirm || ["ArrowLeft", "ArrowRight", "Escape"].includes(e.key))) {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        stop();
      } else if (e.key === "ArrowRight" || (confirm && document.activeElement === tap)) {
        e.preventDefault();
        turn(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        turn(-1);
      }
    });
    if (d !== speech)
      d.addEventListener("click", (e) => {
        if (e.target !== d) return;
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      });
  }
  document.addEventListener("click", (e) => {
    if (quiet() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const b = e.target.closest("button");
    if (!b) return;
    const k = b.dataset;
    if (k.speak) return start(b);
    if (k.open === "display" && !byId("display").open) byId("display").showModal();
    if (k.mode || k.size) {
      if (k.mode) {
        mode = k.mode;
        save("mode", mode);
      }
      if (k.size) {
        size = k.size;
        save("size", size);
      }
      appearance();
      refresh();
    }
  });
  function visibility() {
    if (quiet()) {
      stop();
      one(".message").textContent = "";
      hideIndex();
      for (const d of many("dialog[open]")) d.close();
      return;
    }
    for (const img of many("img[data-src]")) if (!img.hasAttribute("src")) img.src = img.dataset.src;
    refresh();
  }
  document.addEventListener("calix-preview", visibility);
  visibility();
})();
