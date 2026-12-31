(() => {
  const q = (s, root=document) => root.querySelector(s);
  const tabs = Array.from(document.querySelectorAll(".demo-tabs [role=tab]"));
  const menu = q(".menu");
  const dismiss = () => {
    menu.setAttribute("aria-label", "메뉴 열기");
    menu.setAttribute("aria-expanded", "false");
  };
  menu.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true") return dismiss();
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "메뉴 닫기");
  });
  document.addEventListener("click", e => { if (!menu.contains(e.target)) dismiss(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      dismiss();
      menu.focus();
    }
  });
  const select = (idx, focus=false) => {
    const choice = tabs[(idx + tabs.length) % tabs.length];
    for (const item of tabs) {
      const on = item === choice;
      item.setAttribute("aria-selected", String(on));
      item.tabIndex = on ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !on;
    }
    if (focus) choice.focus({preventScroll:true});
    const bar = choice.parentElement;
    if (bar.scrollWidth > bar.clientWidth) {
      bar.scrollLeft = choice.offsetLeft - bar.offsetLeft - (bar.clientWidth - choice.clientWidth)/2;
    }
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", e => {
      const target = {Home:0, End:tabs.length-1, ArrowLeft:i-1, ArrowRight:i+1}[e.key];
      if (target === undefined) return;
      e.preventDefault();
      select(target, true);
    });
  });
  document.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => {
    const current = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
    select(current + Number(button.dataset.page));
  }));
  const film = q("#film");
  const still = q("#still");
  if (!film || !still) return;
  const movie = q("video", film);
  function show(dialog, from) {
    dialog.showModal();
    dialog.addEventListener("close", () => from.focus({preventScroll:true}), {once:true});
  }
  for (const d of [film, still]) {
    q("[data-close]",d).addEventListener("click", () => d.close());
    d.addEventListener("click", event => {
      if (event.target === d) d.close();
    });
  }
  document.querySelectorAll("[data-film]").forEach(link => link.addEventListener("click", e => {
    if (!film.showModal || e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    show(film, link);
    movie.currentTime = 0;
    movie.play().catch(() => {});
  }));
  film.addEventListener("close", () => movie.pause());
  window.addEventListener("pagehide", () => movie.pause());
  document.querySelectorAll("button[data-view]").forEach(button => {
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => {
      const artwork = q("img",button).cloneNode(false);
      if (!still.showModal) return window.open(artwork.src, "_blank", "noopener");
      artwork.loading = "eager";
      q("header span",still).textContent = button.dataset.view;
      const content = q("div",still);
      content.replaceChildren(artwork);
      show(still,button);
      content.scrollTo(0,0);
    });
  });
  const viaHash = () => {
    const key = location.hash.slice(1);
    if (!key || document.getElementById(key)) return;
    // Record cards now live in the study statistics chapter.
    const id = key === "studio" ? "stats" : key;
    const index = tabs.findIndex(tab => tab.id === "tab-" + id);
    if (index < 0) return;
    select(index);
    q(".tour").scrollIntoView();
  };
  window.addEventListener("hashchange",viaHash);
  viaHash();
})();
