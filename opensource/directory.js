(() => {
  const directory = document.querySelector(".os-collection");
  if (!directory) return;
  const cards = [...directory.querySelectorAll("[data-repository]")];
  const buttons = [...directory.querySelectorAll("[data-show]")];
  const status = directory.querySelector("#os-status");
  for (const card of cards) {
    const select = card.querySelector("[data-tag]");
    if (!select) continue;
    const name = card.querySelector("h3").textContent.trim();
    const root = card.querySelector("h3 a").href;
    const source = card.querySelector("[data-source]");
    const license = card.querySelector("[data-license]");
    const defaultLicense = license.firstChild.nodeValue;
    const update = () => {
      const option = select.selectedOptions[0];
      if (!option || !/^[a-f0-9]{40}$/.test(option.value)) return;
      const item = name + " " + option.textContent;
      license.firstChild.nodeValue = option.dataset.licenseLabel || (card.dataset.repository === "Calix" ? "MIT License" : defaultLicense);
      source.href = root + "/tree/" + option.value;
      license.href = root + "/blob/" + option.value + "/" + license.dataset.license;
      source.setAttribute("aria-label", item + " 소스 코드");
      license.setAttribute("aria-label", item + " " + license.textContent.trim());
    };
    update();
    select.addEventListener("change", () => {
      update();
      status.textContent = name + " " + select.selectedOptions[0].textContent + "의 소스와 라이선스를 선택했습니다.";
    });
    window.addEventListener("pageshow", update);
    select.closest("label").hidden = false;
  }
  for (const current of buttons) {
    current.addEventListener("click", () => {
      for (const button of buttons) button.setAttribute("aria-pressed", String(button === current));
      let count = 0;
      for (const card of cards) {
        card.hidden = current.dataset.show !== "전체" && card.dataset.platform !== current.dataset.show;
        if (!card.hidden) count++;
      }
      status.textContent = current.textContent + " 프로젝트 " + count + "개";
    });
  }
  directory.querySelector(".os-filters").hidden = false;
})();
