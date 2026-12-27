(() => {
  "use strict";
  const doc = document, root = doc.documentElement;
  const companion = doc.currentScript.dataset.host === "companion";
  const storage = "calix.preview.v1.";
  const scene = storage + (companion ? "companion" : "aurora");
  const main = storage + "aurora";
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const theme = s => s === "cottage" ? "cottage" : "orchard";
  const initial = get(scene);
  root.dataset.scene = theme(initial ?? get(main));
  if (companion && !initial) set(scene, root.dataset.scene);
  const refresh = () => {
    doc.querySelectorAll("[data-choose]").forEach(button => {
      button.setAttribute("aria-pressed",String(root.dataset.scene === button.dataset.choose));
    });
    doc.querySelectorAll("img[data-orchard]").forEach(image => {
      const url = image.dataset[root.dataset.scene];
      if (url && image.getAttribute("src") !== url) image.src = url;
    });
    doc.dispatchEvent(new CustomEvent("calix-preview", { detail: { theme: root.dataset.scene, hidden: false } }));
  };
  const choose = (value, persist) => {
    root.dataset.scene = theme(value);
    if (persist) set(scene, root.dataset.scene);
    refresh();
  };
  window.addEventListener("storage", e => {
    if (e.key === scene) choose(e.newValue, false);
  });
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    if (get(scene) != null) choose(get(scene),false);
  });
  doc.addEventListener("click", e => {
    const hit = e.target.closest("button");
    if (!hit) return;
    if (hit.dataset.choose) choose(hit.dataset.choose, true);
    if (hit.hasAttribute("data-dismiss")) hit.closest("dialog")?.close();
  });
  doc.addEventListener("DOMContentLoaded", refresh, {once:true});
})();
