// Both footer links remain ordinary links with scripting disabled.
(() => {
  'use strict';
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const links = document.querySelectorAll('a[data-privacy-dialog], a[data-terms-dialog]');
  if (!links.length) return;

  const modal = document.createElement('dialog');
  modal.id = 'calix-legal';
  modal.setAttribute('aria-labelledby', 'calix-legal-title');
  modal.innerHTML = '<div class="legal-bar"><h2 id="calix-legal-title"></h2>' +
    '<a target="_blank" rel="noopener">새 창<span aria-hidden="true"> ↗</span></a>' +
    '<button type="button" autofocus>닫기</button></div>';
  const title = modal.querySelector('h2');
  const openPage = modal.querySelector('a');
  let opener;
  const label = (frame, url, text) => {
    title.textContent = text;
    frame.title = text;
    openPage.href = url;
  };
  modal.querySelector('button').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener('close', () => {
    modal.querySelector('iframe')?.remove();
    opener?.focus({preventScroll:true});
  });
  document.body.append(modal);

  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (new URL(link.href).origin !== location.origin) return;
      e.preventDefault();
      opener = link;
      const frame = document.createElement('iframe');
      label(frame, link.href, link.textContent);
      frame.addEventListener('load', () => {
        if (!modal.open || !frame.isConnected) return;
        const doc = frame.contentDocument;
        if (!doc?.querySelector('[data-policy-copy]')) {
          modal.close();
          location.assign(link.href);
          return;
        }
        doc.documentElement.classList.add('in-dialog');
        label(frame, doc.URL, doc.querySelector('h1').textContent);
        for (const anchor of doc.querySelectorAll('.policy-text a[href]')) {
          if (anchor.protocol === 'mailto:' || anchor.getAttribute('href').startsWith('#')) continue;
          anchor.target = '_blank';
          anchor.rel = 'noopener';
        }
        doc.addEventListener('keydown', key => {
          if (key.key === 'Escape' && !key.defaultPrevented) {
            key.preventDefault();
            modal.close();
          }
        });
        doc.defaultView.addEventListener('hashchange', () => { openPage.href = doc.URL; });
      });
      frame.src = link.href;
      modal.append(frame);
      modal.showModal();
    });
  }
})();
