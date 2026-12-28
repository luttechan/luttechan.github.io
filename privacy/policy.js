(() => {
  const contents = document.querySelector('#contents');
  const links = [...contents.querySelectorAll('a')];
  const parts = links.map(link => document.getElementById(link.hash.slice(1)));
  const narrow = matchMedia('(max-width: 980px)');
  const resize = () => { contents.open = !narrow.matches; };
  resize();
  narrow.addEventListener('change', resize);
  contents.addEventListener('click', event => {
    if (narrow.matches && event.target.closest('a')) contents.open = false;
  });
  contents.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.open) {
      contents.open = false;
      contents.querySelector('summary').focus();
    }
  });

  let active;
  let pending = false;
  function highlight() {
    pending = false;
    let current;
    for (let i = 0; i < parts.length && parts[i].getBoundingClientRect().top <= 124; i++) {
      current = links[i];
    }
    if (current === active) return;
    active?.removeAttribute('aria-current');
    active = current;
    active?.setAttribute('aria-current', 'location');
    if (active && !narrow.matches && contents.open && !contents.matches(':focus-within,:hover')) {
      const nav = contents.parentElement;
      const rect = active.getBoundingClientRect();
      const area = nav.getBoundingClientRect();
      if (rect.bottom > area.bottom) nav.scrollTop += rect.bottom - area.bottom + 5;
      if (rect.top < area.top) nav.scrollTop += rect.top - area.top - 5;
    }
  }
  function queue() {
    if (!pending) requestAnimationFrame(highlight);
    pending = true;
  }
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue);
  addEventListener('pageshow', queue);
  document.fonts.ready.then(queue);
  queue();
})();
