(() => {
  "use strict";
  const doc = document, root = doc.documentElement;
  const companion = doc.currentScript.dataset.host === "companion";
  const storage = "calix.preview.v1.";
  const scene = storage + (companion ? "companion" : "aurora");
  const main = storage + "aurora", mode = storage + "public";
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const theme = s => s === "cottage" ? "cottage" : "orchard";
  const initial = get(scene);
  root.dataset.scene = theme(initial ?? get(main));
  if (companion && !initial) set(scene, root.dataset.scene);
  root.toggleAttribute("data-public", get(mode) === "1");
  const refresh = () => {
    const hidden = root.hasAttribute("data-public");
    if (hidden) {
      doc.querySelectorAll("video, audio").forEach(e => e.pause());
      doc.querySelectorAll("dialog[open]:not([data-safe])").forEach(e => e.close());
    }
    doc.querySelectorAll("[data-hide-toggle]").forEach(button => {
      button.setAttribute("aria-pressed",String(hidden));
      button.title = (hidden ? "공공장소 모드 해제" : "공공장소 모드") + " (Ctrl + Shift + P)";
    });
    doc.querySelectorAll("[data-choose]").forEach(button => {
      button.setAttribute("aria-pressed",String(root.dataset.scene === button.dataset.choose));
    });
    if (!hidden) doc.querySelectorAll("img[data-orchard]").forEach(image => {
      const url = image.dataset[root.dataset.scene];
      if (url && image.getAttribute("src") !== url) image.src = url;
    });
    doc.dispatchEvent(new CustomEvent("calix-preview", { detail: { theme: root.dataset.scene, hidden } }));
  };
  const quiet = (activate, store) => {
    if (root.hasAttribute("data-public") === activate) return;
    root.toggleAttribute("data-public", activate);
    if (store) set(mode, activate ? "1" : "0");
    refresh();
    if (activate && companion) doc.querySelector("[data-shield] a")?.focus({preventScroll:true});
  };
  const toggle = () => quiet(!root.hasAttribute("data-public"), true);
  const choose = (value, persist) => {
    root.dataset.scene = theme(value);
    if (persist) set(scene, root.dataset.scene);
    refresh();
  };
  window.addEventListener("storage", e => {
    if (e.key === mode) quiet(e.newValue === "1", false);
    if (e.key === scene) choose(e.newValue, false);
  });
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    if (get(mode) != null) quiet(get(mode) === "1", false);
    if (get(scene) != null) choose(get(scene),false);
  });
  window.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && !e.altKey && (e.code === "KeyP" || e.key.toLowerCase()==="p")) {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
  });
  doc.addEventListener("click", e => {
    const hit = e.target.closest("button");
    if (!hit) return;
    if (hit.hasAttribute("data-hide-toggle")) toggle();
    if (hit.dataset.choose) choose(hit.dataset.choose, true);
    if (hit.hasAttribute("data-preferences")) doc.querySelector("#site-settings").showModal();
    if (hit.hasAttribute("data-dismiss")) hit.closest("dialog")?.close();
  });
  const forward = () => {
    if (companion || root.hasAttribute("data-public")) return;
    const alias = location.hash.slice(1);
    if (!["story", "genesis", "gallery", "archive", "bond", "room", "world-end", "return-route", "graduation"].includes(alias)) return;
    const link = doc.querySelector("a[data-companion]");
    if (link) location.replace(link.href + "#open/" + alias);
  };
  doc.addEventListener("DOMContentLoaded", () => {
    doc.addEventListener("calix-preview", forward);
    window.addEventListener("hashchange", forward);
    refresh();
  }, {once:true});
})();
