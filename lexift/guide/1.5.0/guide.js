(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const chapters = all('.chapter');
  const links = all('#contents nav a');
  const contents = $('#contents');
  const mobile = matchMedia('(max-width: 850px)');
  const languages = $('#languages');
  const search = $('#contents input');
  const pager = $('.pager');
  const previous = $('#previous');
  const next = $('#next');
  const fold = () => { contents.open = !mobile.matches; };
  mobile.addEventListener('change', fold);
  fold();

  let active = -1;
  function updateIndex() {
    const line = $('.bar').getBoundingClientRect().bottom + 65;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 6;
    let selected = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (chapters[i].getBoundingClientRect().top <= line) selected = i;
    }
    if (atBottom) selected = chapters.length - 1;
    if (active === selected) return;
    active = selected;
    links.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (!mobile.matches && !search.value && !contents.contains(document.activeElement)) {
      const aside = $('aside');
      const rect = aside.getBoundingClientRect();
      const link = links[active].getBoundingClientRect();
      if (link.bottom > rect.bottom || link.top < rect.top)
        aside.scrollTop += link.top - rect.top - rect.height * .4;
    }
    for (const a of all('#languages a')) a.hash = chapters[active].id;
    for (const [a, index] of [[previous, active-1], [next, active+1]]) {
      if (chapters[index]) {
        a.href = '#' + chapters[index].id;
        a.removeAttribute('aria-disabled');
        a.title = links[index].textContent;
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled','true');
        a.removeAttribute('title');
      }
    }
  }
  pager.hidden = false;
  let pending = false;
  function queueUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {pending = false; updateIndex()});
  }
  for (const name of ['scroll','resize','load','hashchange','pageshow']) {
    window.addEventListener(name, queueUpdate, {passive:true});
  }
  updateIndex();
  const normalize = text => text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,'');
  const texts = chapters.map(c => normalize(c.textContent));
  function filter() {
    const term = normalize(search.value);
    links.forEach((link,i) => { link.hidden = !texts[i].includes(term); });
    for (const group of all('#contents nav > div')) group.hidden = !group.querySelector('a:not([hidden])');
    $('#contents [role=status]').hidden = links.some(link => !link.hidden);
  }
  search.addEventListener('input', filter);
  function clear() { search.value = ''; filter(); }
  search.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      links.find(a => !a.hidden)?.click();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      clear();
      if (mobile.matches) contents.open = false;
      $('#contents summary').focus();
    }
  });
  for (const a of links) a.addEventListener('click', () => {
    clear();
    if (mobile.matches) contents.open = false;
    search.blur();
  });
  const dialog = $('dialog');
  document.addEventListener('keydown', event => {
    if (event.isComposing || dialog.open || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'Escape' && languages.open) {
      languages.open = false;
      $('#languages summary').focus();
    }
    if (event.key === '/' && event.target !== search) {
      event.preventDefault();
      contents.open = true;
      search.focus();
      search.select();
    }
  });
  document.addEventListener('click', event => {
    if (!languages.contains(event.target)) languages.open = false;
  });
  for (const shot of all('.shot')) shot.addEventListener('click', () => {
    const image = shot.querySelector('img');
    const enlarged = $('dialog img');
    enlarged.src = image.src;
    enlarged.alt = image.alt;
    $('#image-title').textContent = shot.dataset.title;
    dialog.showModal();
    dialog.scrollTop = 0;
    enlarged.parentElement.scrollTo(0,0);
  });
  $('dialog button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  let expanded;
  window.addEventListener('beforeprint', () => {
    expanded = all('.chapter details:not([open])');
    expanded.forEach(item => item.open = true);
    all('.shot img').forEach(img => img.loading = 'eager');
  });
  window.addEventListener('afterprint', () => expanded?.forEach(item => item.open = false));
})();
