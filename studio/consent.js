/* Shared by the static Lutein Studio sites. Load before any optional storage access. */
(() => {
  'use strict';
  if (window.StudioConsent) return;

  const key = 'ls_consent';
  const days = 180;
  function readChoice() {
    try {
      // Keep the preference from the old two-option format. Ignore its second flag.
      const match = document.cookie.match(/(?:^|;\s*)ls_consent=(?:v2\.([01])|v1\.([01])[01])(?:;|$)/);
      if (match) return { preferences: (match[1] ?? match[2]) === '1' };
    } catch { /* Storage is unavailable. Default to required features only. */ }
    return null;
  }

  let choice = readChoice();
  let temporary = false;
  const allows = name => name === 'preferences' && choice?.preferences === true;
  const persistent = () => allows('preferences') && !temporary;
  function settingsStore(name) {
    // Keep controls usable on this page even without a storage opt-in.
    const memory = new Map();
    function write(k, value) {
      if (persistent()) {
        try {
          if (value === null) window[name].removeItem(k);
          else window[name].setItem(k, value);
          memory.delete(k);
          return;
        } catch { /* Private browsing or quota limit */ }
      }
      memory.set(k, value);
    }
    return {
      api: Object.freeze({
        getItem(k) {
          if (memory.has(k)) return memory.get(k);
          if (persistent()) {
            try { return window[name].getItem(k); } catch { /* Unavailable */ }
          }
          return null;
        },
        setItem(k, value) { write(k, String(value)); },
        removeItem(k) { write(k, null); }
      }),
      clear() { memory.clear(); },
      flush() {
        if (persistent()) for (const [k, value] of memory) write(k, value);
      }
    };
  }
  const local = settingsStore('localStorage');
  const session = settingsStore('sessionStorage');
  let openSettings = null, channel, updateUI;
  function update(next, localChange) {
    const previous = choice;
    choice = next;
    if (!allows('preferences') || !localChange) {
      local.clear();
      session.clear();
    } else {
      local.flush();
      session.flush();
    }
    updateUI?.(localChange);
    document.dispatchEvent(new CustomEvent('studio:consent', {
      detail: { preferences: allows('preferences'), preferencesChanged: previous?.preferences !== next?.preferences }
    }));
  }
  function choose(preferences) {
    const encoded = 'v2.' + Number(preferences);
    try {
      document.cookie = key + '=' + encoded + '; Path=/; Max-Age=' + days * 86400 +
        '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    } catch { /* Use a page-only decision if cookies are blocked. */ }
    const saved = readChoice();
    temporary = saved?.preferences !== preferences;
    update({preferences}, true);
    if (!temporary) channel?.postMessage('refresh');
  }
  function refresh() {
    const next = readChoice();
    if (temporary && !next) return;
    if (next?.preferences === choice?.preferences) return;
    temporary = false;
    update(next, false);
  }
  try {
    channel = new BroadcastChannel('lutein-studio-consent-v1');
    channel.addEventListener('message', refresh);
  } catch { /* Focus and visibility also cover browsers without BroadcastChannel. */ }
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.StudioConsent = Object.freeze({ allows, local:local.api, session:session.api, open:() => openSettings?.() });

  // An embedded iris preview or Calix policy uses the choice shown on its parent site.
  try {
    if (parent !== window && parent.location.origin === location.origin && parent.StudioConsent) {
      openSettings = () => parent.StudioConsent.open();
      parent.document.addEventListener('studio:consent', refresh);
      window.addEventListener('pagehide', () => parent.document.removeEventListener('studio:consent', refresh), {once:true});
      return;
    }
  } catch { /* An unrelated embedding site cannot consent on the visitor's behalf. */ }
  const messages = {
    "ko": {
      settings: "쿠키 설정",
      intro: "언어 설정과 즐겨찾기를 이 브라우저에 저장할까요?",
      reject: "필수만 사용",
      accept: "저장 허용",
      save: "저장",
      close: "닫기",
      essential: "필수 쿠키",
      retention: "이 브라우저에 쿠키 설정을 180일간 저장합니다.",
      always: "항상 사용",
      preferences: "환경설정 저장",
      storage: "언어, 배경, 읽던 위치, 즐겨찾기를 저장합니다. 꺼 두면 저장된 정보를 불러오지 않습니다.",
      policy: "개인정보 처리방침",
      blocked: "쿠키가 차단되어 설정이 이 페이지에만 적용됩니다."
    },
    "en": {
      settings: "Cookie settings",
      intro: "Save your language, favorites and other preferences in this browser?",
      reject: "Essential only",
      accept: "Allow saving",
      save: "Save",
      close: "Close",
      essential: "Essential cookie",
      retention: "This cookie remembers your choice in this browser for 180 days.",
      always: "Always on",
      preferences: "Save preferences",
      storage: "Save your language, background, reading progress and favorites. Turning this off keeps your saved preferences but stops using them.",
      policy: "Privacy policy",
      blocked: "Cookies are blocked. Your choice only applies to this page."
    },
    "ja": {
      settings: "Cookie 設定",
      intro: "言語やお気に入りなどの設定をこのブラウザーに保存しますか？",
      reject: "必須のみ",
      accept: "保存を許可",
      save: "保存",
      close: "閉じる",
      essential: "必須 Cookie",
      retention: "このブラウザーに Cookie の設定を180日間保存します。",
      always: "常に有効",
      preferences: "設定の保存",
      storage: "言語、背景、読んでいた位置、お気に入りを保存します。オフにすると、再びオンにするまで保存済みの情報は使用しません。",
      policy: "プライバシーポリシー",
      blocked: "Cookie がブロックされているため、設定はこのページにのみ適用されます。"
    },
    "zh-Hans": {
      settings: "Cookie 设置",
      intro: "要在此浏览器中保存语言设置和收藏等偏好吗？",
      reject: "仅必要项",
      accept: "允许保存",
      save: "保存",
      close: "关闭",
      essential: "必要 Cookie",
      retention: "在此浏览器中保存您的 Cookie 设置，有效期为 180 天。",
      always: "始终开启",
      preferences: "保存偏好",
      storage: "保存语言、背景、阅读进度和收藏。关闭后，已保存的信息会保留，但在重新开启前不会使用。",
      policy: "隐私政策",
      blocked: "Cookie 已被阻止，设置仅对当前页面生效。"
    },
    "zh-Hant": {
      settings: "Cookie 設定",
      intro: "要在此瀏覽器中儲存語言設定和收藏等偏好嗎？",
      reject: "僅必要項目",
      accept: "允許儲存",
      save: "儲存",
      close: "關閉",
      essential: "必要 Cookie",
      retention: "在此瀏覽器中保留您的 Cookie 設定 180 天。",
      always: "一律啟用",
      preferences: "儲存偏好",
      storage: "儲存語言、背景、閱讀進度和收藏。關閉後，已儲存的資訊會保留，但在重新開啟前不會使用。",
      policy: "隱私權政策",
      blocked: "Cookie 已遭封鎖，設定僅適用於目前的頁面。"
    },
    "id": {
      settings: "Pengaturan cookie",
      intro: "Simpan pilihan bahasa, favorit, dan preferensi lainnya di peramban ini?",
      reject: "Hanya yang wajib",
      accept: "Izinkan",
      save: "Simpan",
      close: "Tutup",
      essential: "Cookie wajib",
      retention: "Cookie ini menyimpan pilihan Anda di peramban ini selama 180 hari.",
      always: "Selalu aktif",
      preferences: "Simpan preferensi",
      storage: "Simpan bahasa, latar belakang, posisi terakhir membaca, dan favorit. Jika fitur ini dinonaktifkan, data yang tersimpan tidak akan digunakan hingga Anda mengaktifkannya kembali.",
      policy: "Kebijakan privasi",
      blocked: "Cookie diblokir. Pilihan Anda hanya berlaku di halaman ini."
    },
    "fr": {
      settings: "Paramètres des cookies",
      intro: "Enregistrer votre langue, vos favoris et vos autres préférences dans ce navigateur ?",
      reject: "Essentiels uniquement",
      accept: "Autoriser",
      save: "Enregistrer",
      close: "Fermer",
      essential: "Cookie nécessaire",
      retention: "Ce cookie mémorise votre choix dans ce navigateur pendant 180 jours.",
      always: "Toujours actif",
      preferences: "Enregistrer les préférences",
      storage: "Enregistrez votre langue, votre arrière-plan, votre progression de lecture et vos favoris. Si vous désactivez cette option, le site cesse d’utiliser ces données sans les supprimer.",
      policy: "Politique de confidentialité",
      blocked: "Les cookies sont bloqués. Ce choix ne vaut que pour cette page."
    },
    "ru": {
      settings: "Настройки cookie",
      intro: "Сохранить язык, избранное и другие настройки в этом браузере?",
      reject: "Только обязательные",
      accept: "Разрешить",
      save: "Сохранить",
      close: "Закрыть",
      essential: "Обязательный cookie",
      retention: "Этот файл cookie запоминает ваш выбор в этом браузере на 180 дней.",
      always: "Всегда включён",
      preferences: "Сохранение настроек",
      storage: "Запоминать язык, фон, место, где вы остановились при чтении, и избранное. Если отключить эту функцию, сохранённые данные останутся в браузере и не будут использоваться до её повторного включения.",
      policy: "Политика конфиденциальности",
      blocked: "Cookie заблокированы. Выбор действует только на этой странице."
    },
    "kk": {
      settings: "Cookie баптаулары",
      intro: "Тіл, таңдаулылар және басқа баптаулар осы браузерде сақталсын ба?",
      reject: "Тек міндеттілері",
      accept: "Рұқсат беру",
      save: "Сақтау",
      close: "Жабу",
      essential: "Міндетті cookie",
      retention: "Бұл cookie файлы таңдауыңызды осы браузерде 180 күн сақтайды.",
      always: "Үнемі қосулы",
      preferences: "Баптауларды сақтау",
      storage: "Тіл, фон, оқуды тоқтатқан жеріңіз бен таңдаулылар сақталады. Бұл мүмкіндікті өшірсеңіз, сақталған деректер оны қайта қосқанша қолданылмайды.",
      policy: "Құпиялық саясаты",
      blocked: "Cookie файлдары бұғатталған. Таңдауыңыз тек осы бетте қолданылады."
    }
  };
  const layout = `
    :host {
      all:initial; display:contents;
      --ink:#191b1f;
      --muted:#565860;
      --accent:#b80c31;
      --paper:#fffefc;
      --line:#dcdad7;
      color-scheme:light;
      font:500 14px/1.55 StudioReading, Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif;
      color:var(--ink);
      letter-spacing:-.018em;
      text-align:left;
      word-break:keep-all;
      overflow-wrap:anywhere;
      -webkit-text-size-adjust:100%;
    }
    *, *::after, *::before { box-sizing:border-box }
    :is([hidden],dialog:not([open])) { display:none !important }
    button, a { font:inherit; font-weight:650; letter-spacing:inherit; color:inherit }
    button { border:0; background:none; cursor:pointer; touch-action:manipulation }
    :focus-visible, input:focus-visible + .switch { outline:3px solid var(--accent); outline-offset:3px }
    .notice,dialog,.status {
      color:var(--ink); background:var(--paper); border:1px solid var(--line); border-radius:18px;
      box-shadow:0 8px 44px rgb(22 19 28 / .16), 0 1px 6px rgb(22 19 28 / .04);
      max-height:calc(100vh - 30px); max-height:calc(100dvh - 30px - env(safe-area-inset-bottom));
      overflow:auto; overscroll-behavior:contain; text-align:left;
    }
    .notice,.status {
      position:fixed; inset:auto 0 max(20px,env(safe-area-inset-bottom)); z-index:2147483500;
      width:min(940px,calc(100% - 40px)); margin-inline:auto; padding:18px 22px;
    }
    .notice { display:flex; align-items:center; justify-content:space-between; gap:12px 24px }
    .status { pointer-events:none; width:fit-content; max-width:calc(100% - 28px); padding:12px 18px }
    h2,h3,p { margin:0; font:inherit; letter-spacing:inherit }
    h2,h3 { font-weight:740; color:var(--ink); line-height:1.35 }
    h2 { font-size:21px }
    h3 { font-size:15px }
    .notice h3 { padding-right:18px; display:flex; align-items:center; gap:8px; font-size:16px; letter-spacing:-.035em }
    .notice h3::before { content:""; width:8px; height:8px; border-radius:50%; background:#dc143c }
    p, .explanation { display:block; color:var(--muted); font-size:14px; margin-top:5px; text-wrap:pretty }
    .choices,.actions { display:flex; flex-wrap:wrap; align-items:center; gap:10px }
    .actions { flex:none; max-width:48%; justify-content:flex-end; gap:6px 20px }
    .choices { gap:8px; align-items:stretch }
    .choices button {
      flex:1; padding:9px 16px; min-height:43px; line-height:1.35; border:1px solid #bdbbc0;
      border-radius:11px; font-size:14px; background:#fff;
    }
    .notice .choices { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)) }
    .notice .choices button { min-width:96px }
    .choices button { overflow-wrap:anywhere }
    .sub { color:var(--ink); background:none; text-decoration:underline; text-underline-offset:4px; padding:6px 1px; min-height:38px }
    dialog {
      width:min(492px,calc(100% - 28px)); max-width:none; margin:auto; padding:0 26px 22px;
      position:fixed; inset:0; z-index:2147483550; font:inherit;
    }
    dialog::backdrop { background:rgb(13 14 24 / .48) }
    dialog header { display:flex; align-items:center; justify-content:space-between; padding:18px 0 12px; border-bottom:1px solid var(--ink) }
    .close { display:grid; place-items:center; width:40px; height:40px; margin-right:-7px; border-radius:50% }
    .option { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:16px; padding:17px 0; border-bottom:1px solid var(--line) }
    label { cursor:pointer }
    input { position:absolute; width:1px; height:1px; clip-path:inset(50%); margin:0 }
    .option strong { font-weight:735; font-size:15px }
    .notice { padding-right:55px }
    .notice .dismiss { position:absolute; display:grid; place-items:center; top:50%; right:8px; transform:translateY(-50%); width:38px; height:38px; border-radius:50%; color:var(--muted) }
    :host([data-docked]) .status { bottom:calc(82px + env(safe-area-inset-bottom)) }
    @media(min-height:715px) and (max-width:1480px) {
      :host([data-docked]) .notice { inset-block-end:calc(80px + env(safe-area-inset-bottom)) }
    }
    @media(max-width:780px) {
      .notice .dismiss { right:5px; top:5px; transform:none; width:34px; height:34px }
    }
    .required { color:var(--muted); max-width:95px; font-weight:650; font-size:13px; text-align:right }
    .switch { display:block; width:44px; height:26px; border-radius:13px; background:#76787e; padding:3px; border:1px solid transparent }
    .switch::after { content:""; background:white; display:block; width:18px; height:18px; border-radius:50%; box-shadow:0 1px 2px #0002 }
    input:checked + .switch { background:var(--accent) }
    input:checked + .switch::after { transform:translateX(18px) }
    .info { font-size:13px; margin:14px 0 18px }
    .info a { display:inline-block; color:var(--ink); text-underline-offset:3px }
    dialog .choices button { min-width:0; width:100% }
    .choices .save { background:var(--ink); border-color:var(--ink); color:white }
    @media(hover:hover) {
      .choices button:hover,.close:hover,.dismiss:hover { background:#f1efec; border-color:var(--ink) }
      .choices .save:hover { background:#35363a }
      .sub:hover,.info a:hover { color:var(--accent) }
    }
    @media(max-width:780px) {
      .notice { display:block; width:min(510px,calc(100% - 24px)); inset-block-end:max(12px,env(safe-area-inset-bottom)); padding:16px 18px }
      .actions { max-width:none; margin-top:12px; gap:7px 12px; justify-content:space-between }
      .notice .choices { flex:1; max-width:68% }
      .notice .choices button { min-width:0; padding-inline:8px }
    }
    @media(max-width:500px) {
      dialog { padding:0 18px 18px }
      dialog header { padding:11px 0 9px }
      .option { gap:10px; padding:14px 0 }
      .choices button { padding-inline:10px; font-size:13px }
      p,.explanation,.sub { font-size:13px }
      .notice { padding:14px 16px; border-radius:15px }
      .notice .choices { max-width:none; min-width:min(100%,165px) }
      :host(:not(:lang(ko))) .notice .choices { flex-basis:100% }
      .actions { margin-top:10px }
    }
    @media (max-height:450px) { .notice { max-height:65dvh; inset-block-end:8px } }
    @media(prefers-reduced-motion:no-preference) { .switch::after { transition:transform .17s ease } }
    @media(forced-colors:active) {
      .switch { border-color:ButtonText }
      .switch::after { background:ButtonText }
      input:checked + .switch { background:Highlight }
      input:checked + .switch::after { background:HighlightText }
    }
    @media print { :host { display:none !important } }
  `;

  function mount() {
    const host = document.createElement('div');
    host.id = 'ls-privacy';
    host.toggleAttribute('data-docked', !!document.querySelector('.scene-dock,.map-footer'));
    const shadow = host.attachShadow({mode:'open'});
    shadow.innerHTML = `<style>${layout}</style>
      <section hidden class="notice" role="region" aria-labelledby="ls-banner-title" aria-describedby="ls-overview">
        <div>
          <h3 id="ls-banner-title" lang="en">Lutein Studio</h3>
          <p id="ls-overview" data-copy="intro"></p>
        </div>
        <div class="actions">
          <button type="button" class="sub" aria-haspopup="dialog" data-copy="settings"></button>
          <div class="choices">
            <button type="button" class="reject" data-copy="reject"></button>
            <button type="button" class="accept" data-copy="accept"></button>
          </div>
        </div>
        <button class="dismiss" type="button">
          <svg width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path d="m5 5 14 14m0-14L5 19"/></svg>
        </button>
      </section>
      <dialog aria-labelledby="ls-title">
        <header>
          <h2 id="ls-title" data-copy="settings" tabindex="-1"></h2>
          <button type="button" class="close" autofocus>
            <svg width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path d="m5 5 14 14m0-14L5 19"/></svg>
          </button>
        </header>
        <div class="option">
          <div><h3 data-copy="essential"></h3><p data-copy="retention"></p></div>
          <span class="required" data-copy="always"></span>
        </div>
        <label class="option">
          <span><strong id="ls-prefs" data-copy="preferences"></strong><span class="explanation" id="ls-storage" data-copy="storage"></span></span>
          <input type="checkbox" role="switch" name="preferences" aria-labelledby="ls-prefs" aria-describedby="ls-storage">
          <span class="switch" aria-hidden="true"></span>
        </label>
        <p class="info"><a href="/privacy/#article-36" target="_blank" rel="noopener" data-copy="policy"></a></p>
        <div class="choices">
          <button type="button" class="reject" data-copy="reject"></button>
          <button type="button" class="save" data-copy="save"></button>
        </div>
      </dialog>
      <div hidden role="status" class="status" data-copy="blocked"></div>`;
    const find = selector => shadow.querySelector(selector);
    const notice = find('.notice'), dialog = find('dialog'), status = find('.status');
    const preferences = find('[name=preferences]');
    const gate = document.getElementById('language-gate');
    const labels = () => messages[document.documentElement.lang] || messages.en;
    function localize() {
      const t = labels();
      for (const el of shadow.querySelectorAll('[data-copy]')) el.textContent = t[el.dataset.copy];
      find('.dismiss').setAttribute('aria-label', t.close);
      find('.close').setAttribute('aria-label', t.close);
      for (const anchor of document.querySelectorAll('[data-cookie-settings]')) {
        anchor.textContent = t.settings;
        anchor.setAttribute('aria-haspopup','dialog');
      }
    }
    let dismissed = false;
    const dismiss = () => { dismissed = true; notice.hidden = true; };
    find('.dismiss').addEventListener('click', dismiss);
    notice.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
    const visibility = () => { notice.hidden = dismissed || !!choice || dialog.open || !!(gate && !gate.hidden); };
    let hideStatus;
    updateUI = localChange => {
      if (dialog.open) dialog.close();
      visibility();
      clearTimeout(hideStatus);
      status.hidden = !(temporary && localChange);
      if (!status.hidden) hideStatus = setTimeout(() => { status.hidden = true; }, 6000);
    };
    openSettings = () => {
      if (dialog.open) return;
      refresh();
      preferences.checked = allows('preferences');
      dialog.showModal();
      visibility();
    };
    find('.sub').addEventListener('click', openSettings);
    find('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', visibility);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    for (const button of shadow.querySelectorAll('.reject')) {
      button.addEventListener('click', () => choose(false));
    }
    find('.accept').addEventListener('click', () => choose(true));
    find('.save').addEventListener('click', () => choose(preferences.checked));
    shadow.addEventListener('keydown', e => e.stopPropagation());
    document.addEventListener('click', e => {
      const trigger = e.target.closest?.('[data-cookie-settings]');
      if (!trigger || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      openSettings();
    });
    if (gate) {
      document.addEventListener('gaclanguagechange', localize);
      new MutationObserver(visibility).observe(gate, {attributes:true,attributeFilter:['hidden']});
    }
    localize();
    visibility();
    document.body.appendChild(host);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
