(() => {
  const stage = document.querySelector('.new-year-stage');
  if (!stage || !window.CSS?.supports('width: 1cqw') || !document.fonts) return;

  const preview = stage.querySelector('.screen');
  const reopen = stage.querySelector('.new-year-reopen');
  const card = stage.querySelector('#new-year-2027');
  const close = card.querySelector('.new-year-close');
  const image = card.querySelector('img');
  const key = 'studio.newyear.2027.dismissed';
  const settings = window.StudioConsent?.local;
  let loading;
  let dismissed = settings?.getItem(key) === '1';

  function showPreview(restoreFocus = false) {
    card.hidden = true;
    preview.hidden = false;
    reopen.hidden = false;
    if (restoreFocus) reopen.focus({ preventScroll: true });
  }

  async function showCard(restoreFocus = false) {
    try {
      image.loading = 'eager';
      loading ??= Promise.all([
        image.decode(),
        document.fonts.load('32px "Lutein Greeting 2027"', card.querySelector('figcaption').textContent)
      ]);
      const [, faces] = await loading;
      if (dismissed) return;
      if (!faces.length) throw new Error('Greeting font unavailable');
      const moveFocus = restoreFocus || preview.matches(':focus') || reopen.matches(':focus');
      preview.hidden = true;
      reopen.hidden = true;
      card.hidden = false;
      if (moveFocus) close.focus({ preventScroll: true });
    } catch {
      loading = undefined;
      if (restoreFocus) reopen.hidden = false;
    }
  }

  function dismiss() {
    dismissed = true;
    settings?.setItem(key, '1');
    showPreview(true);
  }

  close.addEventListener('click', dismiss);
  reopen.addEventListener('click', () => {
    dismissed = false;
    settings?.removeItem(key);
    showCard(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || event.isComposing || event.defaultPrevented || card.hidden) return;
    if (stage.contains(event.target) || (event.target === document.body && stage.getBoundingClientRect().bottom > 0)) dismiss();
  });

  function sync() {
    const next = settings?.getItem(key) === '1';
    if (next === dismissed) return;
    dismissed = next;
    if (dismissed) showPreview(card.contains(document.activeElement));
    else showCard();
  }
  window.addEventListener('storage', event => {
    if (event.key === key && window.StudioConsent?.allows('preferences')) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  document.addEventListener('studio:consent', event => {
    if (event.detail.preferences) sync();
  });

  if (dismissed) showPreview();
  else showCard();
})();
