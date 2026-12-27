(() => {
  const toggle = document.querySelector('.toggle');
  const header = toggle.closest('header');
  const menu = document.querySelector('#global');
  const small = matchMedia('(max-width: 980px)');
  const setOpen = (open, restore = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstChild.textContent = open ? '닫기' : '메뉴';
    menu.hidden = small.matches && !open;
    if (restore && !toggle.hidden) toggle.focus();
  };
  function reset() {
    toggle.hidden = !small.matches;
    setOpen(false, small.matches && menu.contains(document.activeElement));
  }
  reset();
  header.classList.add('enhanced');
  small.addEventListener('change', reset);
  toggle.addEventListener('click', () => setOpen(menu.hidden, !menu.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && small.matches && !menu.hidden) setOpen(false, true);
  });
  document.addEventListener('click', event => {
    if (small.matches && !menu.hidden && !header.contains(event.target)) setOpen(false, !event.target.closest('a, button, input, select, textarea'));
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  window.addEventListener('pageshow', reset);

  for (const img of document.querySelectorAll('main img, footer img')) {
    function fallback() {
      img.hidden = true;
      const art = img.closest('.art');
      if (art && !art.classList.contains('laminae')) art.hidden = true;
      const label = img.closest('.screen')?.querySelector('.fallback');
      if (label) label.hidden = false;
    }
    img.addEventListener('error', fallback, {once:true});
    if (img.complete && !img.naturalWidth) fallback();
  }

  const filter = document.querySelector('.filters');
  if (filter) {
    filter.hidden = false;
    const options = filter.querySelectorAll('button');
    const rows = document.querySelectorAll('li[data-category]');
    options.forEach(option => option.addEventListener('click', () => {
      const chosen = option.dataset.filter;
      options.forEach(button => button.setAttribute('aria-pressed', String(button === option)));
      rows.forEach(row => row.hidden = chosen !== '전체' && row.dataset.category !== chosen);
    }));
  }

  const input = document.querySelector('#search');
  if (input) {
    const search = document.querySelector('.lookup');
    const resources = document.querySelector('#resources');
    const faq = document.querySelector('#faq');
    const count = document.querySelector('#count');
    const clear = search.querySelector('[data-clear]');
    search.hidden = false;
    const normalize = s => s.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[\s·.]+/g, '');
    const matches = (value, words) => words.every(word => normalize(value).includes(word));
    function update() {
      const query = input.value.trim();
      const words = query ? query.split(/\s+/).map(normalize) : [];
      let links = 0, questions = 0;
      resources.querySelectorAll('.manual').forEach(group => {
        const name = group.querySelector('h3').textContent;
        const alias = {calix:'캘릭스 오로라 Aurora',companion:'캘릭스 컴패니언 확장팩',lexift:'렉시프트', 'anv-extended':'Anki 앙키 AnkiVoice'}[group.id] || '';
        const targets = group.querySelectorAll('a');
        targets.forEach(link => {
          let extra = link.href.includes('vesper') ? '베스퍼 Vesper iOS iPhone 아이폰' : '';
          if (link.textContent.includes('배포 버전') || link.href.includes('#install')) extra += ' 설치 다운로드';
          if (group.id === 'lexift' && link.textContent === '사용 설명서') extra += ' 한글 발음 변환 일본어 중국어 러시아어';
          if (link.textContent === '오류 제보') extra += ' 오류를 발견 버그 신고';
          link.hidden = !matches(name + alias + link.textContent + extra, words);
          if (!link.hidden) links++;
        });
        group.hidden = ![...targets].some(link => !link.hidden);
      });
      faq.querySelectorAll('details').forEach(item => {
        item.hidden = !matches(item.textContent, words);
        if (!item.hidden) questions++;
      });
      faq.hidden = !questions;
      resources.hidden = !links;
      document.querySelector('#empty').hidden = Boolean(links + questions);
      clear.hidden = !input.value;
      count.textContent = query ? '검색 결과 ' + (links + questions) + '건' : '';
    }
    clear.addEventListener('click', () => {
      input.value = '';
      update();
      input.focus();
    });
    input.addEventListener('input', update);
    window.addEventListener('pageshow', update);
    update();
  }

  const topic = document.querySelector('#topic');
  if (topic) {
    const product = document.querySelector('#product');
    const form = document.querySelector('#inquiry');
    const fields = document.querySelector('#inquiry-fields');
    const sender = document.querySelector('#sender');
    const reply = document.querySelector('#reply');
    const message = document.querySelector('#message');
    const subject = document.querySelector('#subject');
    const send = document.querySelector('#send');
    const result = document.querySelector('#result');
    const direct = document.querySelector('#direct-mail');
    const address = document.querySelector('.address');
    // The CDN may rewrite mailto links before its email decoder runs.
    const recipient = form.action.split('/').pop();
    const copy = document.querySelector('#copy');
    const status = document.querySelector('#copied');
    const params = new URLSearchParams(location.search);
    for (const [select, key] of [[topic, 'type'], [product, 'product']]) {
      const option = [...select.options].find(el => el.value === params.get(key));
      if (option) select.value = option.value;
    }
    function updateMail() {
      const type = topic.selectedOptions[0].text;
      const project = product.value ? product.selectedOptions[0].text : '';
      subject.value = '[' + (project || 'Lutein Studio') + '] ' + type;
      direct.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject.value);
      document.querySelector('#tech').hidden = topic.value !== 'tech';
    }
    [topic, product].forEach(el => el.addEventListener('change', updateMail));
    window.addEventListener('pageshow', updateMail);
    updateMail();
    function notify(text, failed = false) {
      result.textContent = text;
      direct.hidden = !failed;
    }
    form.addEventListener('input', event => {
      if (event.target === sender || event.target === message) event.target.setCustomValidity('');
      if (!send.disabled && result.textContent) notify('');
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (send.disabled || document.querySelector('#honeypot').value) return;
      sender.setCustomValidity(sender.value.trim() ? '' : '이름을 입력해 주세요.');
      message.setCustomValidity(message.value.trim() ? '' : '문의 내용을 입력해 주세요.');
      if (!form.reportValidity()) return;
      updateMail();
      const data = {
        name: sender.value.trim(),
        email: reply.value.trim(),
        '문의 유형': topic.selectedOptions[0].text,
        '관련 프로젝트': product.selectedOptions[0].text,
        message: message.value.trim(),
        _subject: subject.value,
        _url: document.querySelector('#form-url').value,
        _template: 'table',
        _honey: ''
      };
      fields.disabled = send.disabled = true;
      send.textContent = '보내는 중…';
      form.setAttribute('aria-busy', 'true');
      notify('');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);
      try {
        const response = await fetch(form.dataset.endpoint, {
          method: 'POST',
          headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
          body: JSON.stringify(data),
          credentials: 'omit',
          referrerPolicy: 'origin',
          signal: controller.signal
        });
        const receipt = response.ok ? await response.json() : null;
        if (!(receipt?.success === true || receipt?.success === 'true') ||
            /activat|confirm your (?:email|form)/i.test(receipt.message || '')) {
          notify('접수를 확인하지 못했습니다. 입력한 내용은 그대로 남아 있습니다.', true);
          return;
        }
        form.reset();
        updateMail();
        notify('문의가 접수되었습니다. 입력하신 이메일로 답변드리겠습니다.');
      } catch {
        notify('전송 결과를 확인할 수 없습니다. 입력한 내용은 그대로 남아 있습니다.', true);
      } finally {
        clearTimeout(timeout);
        fields.disabled = send.disabled = false;
        send.textContent = '문의 보내기';
        form.setAttribute('aria-busy', 'false');
      }
    });
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(recipient);
        status.textContent = '주소를 복사했습니다.';
      } catch {
        const selection = window.getSelection();
        if (selection) selection.selectAllChildren(address);
        status.textContent = '자동 복사가 되지 않았습니다. 주소를 직접 복사해 주세요.';
      }
    });
  }
})();
