const works = document.querySelector('.works');
const views = document.querySelector('.views');
views.hidden = false;
for (const button of views.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    works.dataset.layout = button.dataset.mode;
    for (const option of views.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
  });
}

const player = document.querySelector('#player');
const video = player.querySelector('video');
const contact = document.querySelector('#contact');
const copy = contact.querySelector('.copy');
const address = contact.querySelector('.email');

function enableDialog(dialog, selector, onOpen) {
  if (!dialog.showModal) return;
  for (const link of document.querySelectorAll(selector)) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      onOpen();
    });
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

enableDialog(player, '.film', () => {
  video.play().catch(() => {
    // Keep native controls available when playback requires another gesture.
    if (player.open) video.focus();
  });
});
player.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});
enableDialog(contact, '[data-contact]', () => {
  copy.textContent = '주소 복사';
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.textContent = '복사 완료';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    copy.textContent = '주소 선택됨';
  }
});
