const links = document.querySelectorAll("a[data-privacy-dialog]");
if (links.length && typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
  const modal = document.createElement("dialog");
  modal.className = "privacy-dialog";
  modal.setAttribute("aria-labelledby", "privacy-popup-title");
  modal.innerHTML = `<header class="privacy-dialog-header">
    <h2 id="privacy-popup-title">개인정보처리방침</h2>
    <button type="button" autofocus>닫기</button>
  </header><div class="privacy-content" tabindex="0" role="region" aria-label="개인정보처리방침 본문"></div>`;
  document.body.append(modal);
  const content = modal.querySelector(".privacy-content");
  let policy, opener;

  modal.querySelector("button").addEventListener("click", () => modal.close());
  modal.addEventListener("close", () => opener?.focus());
  for (const link of links) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", async event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      modal.showModal();
      content.scrollTop = 0;
      if (content.querySelector("h2")) return;
      content.textContent = "불러오는 중";
      try {
        policy ??= fetch(link.href, { credentials: "same-origin" }).then(async response => {
          if (!response.ok) throw new Error("Policy request failed");
          const page = new DOMParser().parseFromString(await response.text(), "text/html");
          const copy = page.querySelector("[data-policy-copy]");
          if (!copy) throw new Error("Policy content not found");
          return copy;
        });
        const copy = await policy;
        const body = document.importNode(copy, true);
        for (const anchor of body.querySelectorAll("a[href]")) {
          anchor.href = new URL(anchor.getAttribute("href"), link.href).href;
        }
        content.replaceChildren(...body.childNodes);
      } catch {
        policy = undefined;
        if (modal.open) window.location.assign(link.href);
      }
    });
  }
}
