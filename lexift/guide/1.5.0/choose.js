(() => {
  for (const tag of navigator.languages || [navigator.language]) {
    const match = /^(zh|ko|ja|en)(?:-|$)/i.exec(tag);
    if (!match) continue;
    const lang = match[1].toLowerCase() === 'zh'
      ? (/(Hant|TW|HK|MO)/i.test(tag) ? 'zh-Hant' : 'zh-Hans')
      : match[1].toLowerCase();
    const link = document.querySelector('nav [lang="' + lang + '"]');
    if (link) {
      link.hash = location.hash;
      location.replace(link.href);
      return;
    }
  }
  location.replace(document.querySelector('nav [lang="en"]').href + location.hash);
})();
