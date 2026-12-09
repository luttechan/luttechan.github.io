const legacyVesper = /^#vesper-(home|classes|records)(?:-[0-9]+)?$/;
if (document.body.dataset.guide === "aurora" && legacyVesper.test(location.hash)) {
  location.replace(new URL(`vesper/${location.search}${location.hash}`, location.href));
} else {
  if (matchMedia("(max-width: 48rem)").matches) document.querySelector(".contents details").open = false;
  const contents = [...document.querySelectorAll(".contents a[href^='#']")];
  function markChapter() {
    const target = document.getElementById(location.hash.slice(1));
    const chapter = target?.closest(".manual-chapter");
    for (const link of contents) {
      if (chapter && link.hash === "#" + chapter.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  markChapter();
  window.addEventListener("hashchange", markChapter);
}

if (typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
  const dialog = document.createElement("dialog");
  dialog.className = "guide-lightbox";
  dialog.setAttribute("aria-labelledby", "guide-lightbox-title");
  dialog.innerHTML = `<header><h2 id="guide-lightbox-title"></h2><button type="button" autofocus>닫기</button></header>
    <figure><img alt=""><figcaption><a>원본 이미지</a></figcaption></figure>`;
  document.body.append(dialog);
  const title = dialog.querySelector("h2");
  const image = dialog.querySelector("img");
  const original = dialog.querySelector("a");
  let opener;

  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => opener?.focus({ preventScroll: true }));
  for (const link of document.querySelectorAll("[data-guide-image]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      title.textContent = link.closest("figure").querySelector("figcaption").textContent.trim();
      image.alt = link.querySelector("img").alt;
      image.src = original.href = link.href;
      dialog.showModal();
    });
  }
}
