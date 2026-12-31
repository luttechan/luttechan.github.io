(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cycle = (index, size) => (index + size) % size;

  const menu = $('.menu');
  const nav = $('#navlinks');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.mast')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  // Local demonstrations. Keyboard shortcuts only apply inside the instrument.
  const samples = {
    Q: [['입력기 전환', '한국어', '日本語', 'ja']],
    J: [['한일 변환', '와타시', '私', 'ja', ['ㅇ','오','와','왙','와타','와탓','와타시']]],
    C: [['간체 변환', '니하오', '你好', 'zh-Hans', ['ㄴ','니','닣','니하','니항','니하오']]],
    T: [
      ['번체 변환', '셰셰', '謝謝', 'zh-Hant', ['ㅅ','셰','솃','셰셰']],
      ['주음부호', '셰셰', 'ㄒㄧㄝ ㄒㄧㄝ', 'zh-Hant', ['ㅅ','셰','솃','셰셰']]
    ],
    R: [['러시아어', '프리벳', 'привет', 'ru'], ['러시아어', 'privet', 'привет', 'ru']]
  };
  const keys = all('[data-key]');
  const line = $('.monitor-line');
  const reading = $('#reading');
  const converted = $('#converted');
  let selected = 'J', variant = 0, typing, keyUp;
  function playKey(key, replay = false) {
    clearTimeout(typing);
    clearTimeout(keyUp);
    if (!replay) variant = key === selected ? (variant + 1) % samples[key].length : 0;
    selected = key;
    const [label, input, output, lang, frames] = samples[key][variant];
    $('#sample-mode').textContent = label;
    $('#sample-combo').textContent = 'Caps + ' + key + (key === 'T' && variant ? ' × 2' : '');
    for (const button of keys) {
      const active = button.dataset.key === key;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('strike', active && !reduced.matches);
    }
    keyUp = setTimeout(() => keys.forEach(button => button.classList.remove('strike')), 115);
    reading.lang = /^[a-z]/i.test(input) ? 'en' : 'ko';
    converted.lang = lang;
    line.classList.toggle('long', output.length > 5);
    const sequence = frames || Array.from(input, (_, i) => input.slice(0, i + 1));
    const done = () => {
      line.dataset.phase = 'done';
      reading.textContent = input;
      converted.textContent = output;
      $('#sample-text').textContent = label + ', ' + input + ' → ' + output;
    };
    if (reduced.matches || key === 'Q') return done();
    line.dataset.phase = 'typing';
    let index = 0;
    function type() {
      if (index === sequence.length) return done();
      reading.textContent = sequence[index++];
      typing = setTimeout(type, index === sequence.length ? 170 : frames ? 71 : 103);
    }
    type();
  }
  keys.forEach(button => button.addEventListener('click', () => playKey(button.dataset.key)));
  $('.cap.caps').addEventListener('click', () => playKey(selected, true));
  $('.keys').addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toUpperCase();
    if (Object.hasOwn(samples, key)) {
      event.preventDefault();
      $('[data-key="' + key + '"]').focus({preventScroll:true});
      playKey(key);
    }
  });
  playKey('J', true);

  const tabs = all('.demo-tabs [role="tab"]');
  let active = 0;
  function activate(index, focus = false) {
    active = cycle(index, tabs.length);
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== active;
    });
    const tab = tabs[active];
    if (focus) tab.focus({preventScroll:true});
    const strip = tab.parentElement;
    const gap = tab.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (gap < 0 || gap + tab.offsetWidth > strip.clientWidth) {
      strip.scrollBy({left:gap + (tab.offsetWidth - strip.clientWidth) / 2, behavior:reduced.matches ? 'instant' : 'smooth'});
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      const map = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:tabs.length-1};
      if (Object.hasOwn(map, event.key)) {
        event.preventDefault();
        activate(map[event.key], true);
      }
    });
  });
  all('[data-step]').forEach(button => button.addEventListener('click', () => activate(active + Number(button.dataset.step))));
  const tones = all('[data-tone]');
  tones.forEach(tone => tone.addEventListener('click', () => {
    $('.tone-dial output').textContent = tone.dataset.tone;
    tones.forEach(item => item.setAttribute('aria-pressed', String(item === tone)));
  }));
  all('dialog').forEach(dialog => {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientY < box.top || event.clientX > box.right || event.clientY > box.bottom) dialog.close();
    });
  });
  const zoom = $('#zoom');
  all('.screen').forEach(button => button.addEventListener('click', () => {
    const shot = $('img', button);
    const image = $('.image-scroll img', zoom);
    $('#zoom-title').textContent = tabs[active].textContent;
    image.alt = shot.alt;
    image.src = shot.currentSrc || shot.src;
    zoom.showModal();
    image.parentElement.scrollTo(0,0);
  }));

  const film = $('#film');
  const pause = $('[data-pause]', film);
  const scenes = [
    ['일본어','J','콘니치와','こんにちは','ja'],
    ['중국어 간체','C','니하오','你好','zh-Hans'],
    ['중국어 번체','T','셰셰','謝謝','zh-Hant'],
    ['러시아어','R','프리벳','привет','ru'],
    ['러시아어','R','privet','привет','ru'],
    ['병음 성조','4','ke','kè','zh-Latn']
  ];
  let scene = 0, step = 0, playing = false, frameTimer, ended = false;
  function draw() {
    clearTimeout(frameTimer);
    const [mode, key, input, result, lang] = scenes[scene];
    const word = $('.film-input', film);
    const candidates = $('.film-candidates', film);
    const atCandidate = step === input.length + 1;
    const finished = step > input.length + 1;
    $('.film-mode', film).textContent = mode + '　 Caps + ' + key;
    word.lang = finished ? lang : /^[a-z]/i.test(input) ? 'en' : 'ko';
    word.textContent = finished ? result : input.slice(0, step);
    candidates.replaceChildren();
    if (atCandidate && key !== '4') {
      const span = document.createElement('span');
      span.lang = lang;
      span.textContent = '1　' + result;
      candidates.append(span, 'Space ↵');
    } else if (finished) {
      candidates.textContent = input + ' → ' + result;
    } else if (atCandidate) candidates.textContent = 'Caps + 4';
    $('output', film).textContent = mode + ', ' + input + ' → ' + result;
    $('.counter', film).textContent = (scene + 1) + ' / ' + scenes.length;
    pause.textContent = playing ? '일시 정지' : ended ? '다시 보기' : '재생';
    if (!playing || !film.open) return;
    frameTimer = setTimeout(() => {
      if (finished) {
        if (scene === scenes.length - 1) {
          playing = false;
          ended = true;
        } else {
          scene++;
          step = 0;
        }
      } else step = reduced.matches ? input.length + 2 : step + 1;
      draw();
    }, finished ? 1650 : atCandidate ? 960 : step === input.length ? 440 : step ? 170 : 350);
  }
  function jump(index) {
    scene = cycle(index, scenes.length);
    ended = false;
    step = playing && !reduced.matches ? 0 : scenes[scene][2].length + 2;
    draw();
  }
  $('#play-demo').addEventListener('click', () => {
    film.showModal();
    playing = !reduced.matches;
    jump(0);
  });
  pause.addEventListener('click', () => {
    playing = !playing;
    if (ended) jump(0);
    else draw();
  });
  $('[data-prev]', film).addEventListener('click', () => jump(scene - 1));
  $('[data-next]', film).addEventListener('click', () => jump(scene + 1));
  film.addEventListener('close', () => {
    playing = false;
    clearTimeout(frameTimer);
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    playKey(selected, true);
    if (film.open) { playing = false; jump(scene); }
  });
})();
