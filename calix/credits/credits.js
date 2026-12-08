{
  const canvas = document.querySelector("[data-atlas]");
  const control = document.querySelector(".credits-pause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const atlas = new Image();
  const poses = [
    [0, 1600], [1, 170], [2, 130], [3, 160], [0, 950],
    [15, 200], [16, 420], [15, 170], [17, 220], [18, 240], [19, 320], [18, 220], [0, 1100],
  ];
  let current = 0;
  let paused = false;
  let ready = false;
  let timer;

  function render(cell) {
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = atlas.naturalWidth / 5;
    const height = atlas.naturalHeight / 4;
    context.imageSmoothingQuality = "high";
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(atlas, (cell % 5) * width, Math.floor(cell / 5) * height, width, height, 0, 0, canvas.width, canvas.height);
  }

  function advance() {
    const [frame, duration] = poses[current];
    render(frame);
    current = (current + 1) % poses.length;
    timer = setTimeout(advance, duration);
  }

  function update() {
    clearTimeout(timer);
    control.hidden = !ready || reduced.matches;
    control.setAttribute("aria-pressed", String(paused));
    control.textContent = paused ? "동작 재생" : "동작 멈추기";
    if (!ready) return;
    if (reduced.matches) render(0);
    else if (!paused && !document.hidden) advance();
  }

  control.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  atlas.addEventListener("load", () => { ready = true; update(); }, { once: true });
  atlas.src = canvas.dataset.atlas;
}
