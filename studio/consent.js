/* Shared by the static Lutein Studio sites. Load before any optional storage access. */
(() => {
  'use strict';
  if (window.StudioConsent) return;

  const key = 'ls_consent';
  const days = 180;
  function readChoice() {
    try {
      const match = document.cookie.match(/(?:^|;\s*)ls_consent=v1\.([01])([01])(?:;|$)/);
      if (match) return { preferences: match[1] === '1', external: match[2] === '1' };
    } catch { /* Storage is unavailable. Default to required features only. */ }
    return null;
  }

  let choice = readChoice();
  let temporary = false;
  const allows = name => (name === 'preferences' || name === 'external') && choice?.[name] === true;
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
      detail: { preferences: allows('preferences'), external: allows('external'),
        preferencesChanged: previous?.preferences !== next?.preferences }
    }));
  }
  function choose(preferences, external) {
    const encoded = 'v1.' + Number(preferences) + Number(external);
    try {
      document.cookie = key + '=' + encoded + '; Path=/; Max-Age=' + days * 86400 +
        '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    } catch { /* Use a page-only decision if cookies are blocked. */ }
    const saved = readChoice();
    temporary = saved?.preferences !== preferences || saved?.external !== external;
    update({preferences, external}, true);
    if (!temporary) channel?.postMessage('refresh');
  }
  function refresh() {
    const next = readChoice();
    if (temporary && !next) return;
    if (next?.preferences === choice?.preferences && next?.external === choice?.external) return;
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
  window.StudioConsent = Object.freeze({ allows, local:local.api, session:session.api, open:() => openSettings?.(),
    get mapLabel() { return (messages[document.documentElement.lang] || messages.en).map; } });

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
      intro: "쿠키로 동의 여부를 기억합니다. 환경설정 저장과 외부 지도는 선택할 수 있습니다.",
      reject: "모두 거부",
      accept: "모두 동의",
      save: "선택 저장",
      close: "닫기",
      essential: "필수 쿠키",
      retention: "동의 여부만 이 브라우저에 180일간 저장합니다. Lutein Studio의 모든 사이트에 적용됩니다.",
      always: "항상 사용",
      preferences: "환경설정 저장",
      storage: "언어, 배경, 읽던 위치와 즐겨찾기를 브라우저에 저장합니다. 끄면 기존 설정을 읽거나 변경하지 않습니다.",
      external: "외부 지도",
      provider: "지도를 열면 OpenStreetMap에 IP 주소와 브라우저 정보가 전송됩니다.",
      policy: "개인정보 처리방침",
      blocked: "쿠키가 차단되어 이 페이지에서만 적용됩니다.",
      map: "외부 지도 사용 설정",
      change: "사이트 하단의 ‘쿠키 설정’에서 언제든 변경할 수 있습니다."
    },
    "en": {
      settings: "Cookie settings",
      intro: "Allow Lutein Studio sites to remember your preferences or load external maps.",
      reject: "Reject all",
      accept: "Accept all",
      save: "Save choices",
      close: "Close",
      essential: "Required cookie",
      retention: "Stores only these two choices in your browser for 180 days, across Lutein Studio sites.",
      always: "Always on",
      preferences: "Save preferences",
      storage: "Stores language, backgrounds, reading progress and favorites in your browser. When off, existing settings are left untouched and unused.",
      external: "External maps",
      provider: "Loading a map sends your IP address and browser information to OpenStreetMap.",
      policy: "Privacy policy",
      blocked: "Cookies are blocked. Your choice applies to this page only.",
      map: "Manage map consent",
      change: "Change your choices at any time in Cookie settings at the bottom of the site."
    },
    "ja": {
      settings: "Cookie 設定",
      intro: "Lutein Studio の各サイトで、設定の保存や外部地図の表示を許可するか選べます。",
      reject: "すべて拒否",
      accept: "すべて許可",
      save: "選択を保存",
      close: "閉じる",
      essential: "必須 Cookie",
      retention: "この2つの選択のみをブラウザーに180日間保存します。Lutein Studio の各サイトで共通です。",
      always: "常に有効",
      preferences: "設定の保存",
      storage: "言語、背景、読んだ位置、お気に入りをブラウザーに保存します。オフにすると保存済みの設定は読み書きしません。",
      external: "外部地図",
      provider: "地図を表示すると IP アドレスとブラウザー情報が OpenStreetMap に送信されます。",
      policy: "プライバシーポリシー",
      blocked: "Cookie がブロックされているため、このページのみで有効です。",
      map: "外部地図の設定",
      change: "ページ下部の「Cookie 設定」でいつでも変更できます。"
    },
    "zh-Hans": {
      settings: "Cookie 设置",
      intro: "请选择是否允许 Lutein Studio 网站保存您的偏好或加载外部地图。",
      reject: "全部拒绝",
      accept: "全部接受",
      save: "保存选择",
      close: "关闭",
      essential: "必要 Cookie",
      retention: "仅在此浏览器中保存这两项选择，有效期为 180 天，适用于所有 Lutein Studio 网站。",
      always: "始终开启",
      preferences: "保存偏好",
      storage: "在浏览器中保存语言、背景、阅读进度和收藏。关闭后不会读取或修改已有设置。",
      external: "外部地图",
      provider: "加载地图时，您的 IP 地址和浏览器信息会发送给 OpenStreetMap。",
      policy: "隐私政策",
      blocked: "Cookie 已被阻止，您的选择仅在当前页面生效。",
      map: "设置外部地图权限",
      change: "您可以随时在页脚的“Cookie 设置”中更改选择。"
    },
    "zh-Hant": {
      settings: "Cookie 設定",
      intro: "請選擇是否允許 Lutein Studio 網站儲存您的偏好或載入外部地圖。",
      reject: "全部拒絕",
      accept: "全部接受",
      save: "儲存選擇",
      close: "關閉",
      essential: "必要 Cookie",
      retention: "僅在此瀏覽器儲存這兩項選擇，有效期限為 180 天，適用於所有 Lutein Studio 網站。",
      always: "一律啟用",
      preferences: "儲存偏好",
      storage: "在瀏覽器中儲存語言、背景、閱讀進度和收藏。關閉後不會讀取或修改現有設定。",
      external: "外部地圖",
      provider: "載入地圖時，您的 IP 位址和瀏覽器資訊會傳送給 OpenStreetMap。",
      policy: "隱私權政策",
      blocked: "Cookie 已遭封鎖，您的選擇只適用於目前頁面。",
      map: "設定外部地圖權限",
      change: "您可以隨時在頁尾的「Cookie 設定」變更選擇。"
    },
    "id": {
      settings: "Pengaturan cookie",
      intro: "Pilih apakah situs Lutein Studio boleh menyimpan preferensi atau menampilkan peta eksternal.",
      reject: "Tolak semua",
      accept: "Izinkan semua",
      save: "Simpan pilihan",
      close: "Tutup",
      essential: "Cookie wajib",
      retention: "Hanya kedua pilihan ini yang disimpan selama 180 hari di peramban ini untuk semua situs Lutein Studio.",
      always: "Selalu aktif",
      preferences: "Simpan preferensi",
      storage: "Simpan bahasa, latar, posisi bacaan, dan favorit di peramban. Jika nonaktif, pengaturan tersimpan tidak dibaca atau diubah.",
      external: "Peta eksternal",
      provider: "Saat peta dimuat, alamat IP dan informasi peramban dikirim ke OpenStreetMap.",
      policy: "Kebijakan privasi",
      blocked: "Cookie diblokir. Pilihan hanya berlaku di halaman ini.",
      map: "Atur izin peta",
      change: "Ubah pilihan kapan saja di Pengaturan cookie di bagian bawah situs."
    },
    "fr": {
      settings: "Paramètres des cookies",
      intro: "Autorisez les sites Lutein Studio à mémoriser vos préférences ou à afficher des cartes externes.",
      reject: "Tout refuser",
      accept: "Tout accepter",
      save: "Enregistrer",
      close: "Fermer",
      essential: "Cookie nécessaire",
      retention: "Seuls ces deux choix sont conservés pendant 180 jours dans ce navigateur pour tous les sites de Lutein Studio.",
      always: "Toujours actif",
      preferences: "Enregistrer les préférences",
      storage: "La langue, le fond, la position de lecture et les favoris sont enregistrés dans le navigateur. Si cette option est désactivée, les préférences existantes ne sont ni lues ni modifiées.",
      external: "Cartes externes",
      provider: "Afficher une carte transmet votre adresse IP et des informations sur votre navigateur à OpenStreetMap.",
      policy: "Confidentialité",
      blocked: "Les cookies sont bloqués. Ce choix ne vaut que pour cette page.",
      map: "Autoriser les cartes",
      change: "Modifiez vos choix à tout moment dans les paramètres des cookies en bas de page."
    },
    "ru": {
      settings: "Настройки cookie",
      intro: "Разрешить сайтам Lutein Studio сохранять ваши настройки или загружать внешние карты?",
      reject: "Отклонить всё",
      accept: "Разрешить всё",
      save: "Сохранить",
      close: "Закрыть",
      essential: "Обязательный cookie",
      retention: "Только эти два решения хранятся в браузере 180 дней и действуют на всех сайтах Lutein Studio.",
      always: "Всегда включён",
      preferences: "Сохранение настроек",
      storage: "Язык, фон, место чтения и избранное сохраняются в браузере. Если отключить, прежние настройки не будут считываться или меняться.",
      external: "Внешние карты",
      provider: "При загрузке карты IP-адрес и сведения о браузере отправляются в OpenStreetMap.",
      policy: "Конфиденциальность",
      blocked: "Cookie заблокированы. Выбор действует только на этой странице.",
      map: "Настроить доступ к картам",
      change: "Изменить выбор можно в настройках cookie внизу страницы."
    },
    "kk": {
      settings: "Cookie баптаулары",
      intro: "Lutein Studio сайттарына баптауларды сақтауға немесе сыртқы карталарды жүктеуге рұқсат бересіз бе?",
      reject: "Бәрінен бас тарту",
      accept: "Бәріне рұқсат",
      save: "Таңдауды сақтау",
      close: "Жабу",
      essential: "Міндетті cookie",
      retention: "Браузерде тек осы екі таңдау 180 күн сақталады. Барлық Lutein Studio сайттарына қолданылады.",
      always: "Үнемі қосулы",
      preferences: "Баптауларды сақтау",
      storage: "Тіл, фон, оқу орны мен таңдаулылар браузерде сақталады. Өшірсеңіз, сақталған баптаулар оқылмайды әрі өзгермейді.",
      external: "Сыртқы карталар",
      provider: "Карта жүктелгенде IP мекенжайы мен браузер туралы мәліметтер OpenStreetMap қызметіне жіберіледі.",
      policy: "Құпиялық саясаты",
      blocked: "Cookie бұғатталған. Таңдау тек осы бетке қолданылады.",
      map: "Карта рұқсатын реттеу",
      change: "Таңдауыңызды беттің төменгі жағындағы cookie баптауларынан өзгерте аласыз."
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
    .notice h3 { display:flex; align-items:center; gap:8px; font-size:16px; letter-spacing:-.035em }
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
    .info a { display:inline-block; color:var(--ink); margin-top:6px; text-underline-offset:3px }
    dialog .choices button { width:100% }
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
      .notice .choices { max-width:none; min-width:165px }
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
        <label class="option">
          <span><strong id="ls-external" data-copy="external"></strong><span class="explanation" id="ls-provider" data-copy="provider"></span></span>
          <input type="checkbox" role="switch" name="external" aria-labelledby="ls-external" aria-describedby="ls-provider">
          <span class="switch" aria-hidden="true"></span>
        </label>
        <p class="info"><span data-copy="change"></span><br><a href="/privacy/#article-36" target="_blank" rel="noopener" data-copy="policy"></a></p>
        <div class="choices">
          <button type="button" class="reject" data-copy="reject"></button>
          <button type="button" class="save" data-copy="save"></button>
        </div>
      </dialog>
      <div hidden role="status" class="status" data-copy="blocked"></div>`;
    const find = selector => shadow.querySelector(selector);
    const notice = find('.notice'), dialog = find('dialog'), status = find('.status');
    const preferences = find('[name=preferences]'), external = find('[name=external]');
    const gate = document.getElementById('language-gate');
    const labels = () => messages[document.documentElement.lang] || messages.en;
    function localize() {
      const t = labels();
      for (const el of shadow.querySelectorAll('[data-copy]')) el.textContent = t[el.dataset.copy];
      find('.dismiss').setAttribute('aria-label', t.close);
      find('.close').setAttribute('aria-label', t.close);
      for (const anchor of document.querySelectorAll('[data-cookie-settings]')) {
        anchor.textContent = anchor.hasAttribute('data-map') ? t.map : t.settings;
        anchor.setAttribute('aria-haspopup','dialog');
      }
    }
    let dismissed = false;
    const dismiss = () => { dismissed = true; notice.hidden = true; };
    find('.dismiss').addEventListener('click', dismiss);
    notice.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
    const visibility = () => { notice.hidden = dismissed || !!choice || dialog.open || !!(gate && !gate.hidden); };
    const setChecked = () => {
      preferences.checked = allows('preferences');
      external.checked = allows('external');
    };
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
      setChecked();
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
      button.addEventListener('click', () => choose(false, false));
    }
    find('.accept').addEventListener('click', () => choose(true, true));
    find('.save').addEventListener('click', () => choose(preferences.checked, external.checked));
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
