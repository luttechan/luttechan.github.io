(() => {
  const q = (s, root=document) => root.querySelector(s);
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
})();
