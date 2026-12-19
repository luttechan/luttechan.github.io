// Isolate the shared navigation from product and legacy manual styles.
(() => {
  const root = new URL('./', document.currentScript.src);
  const host = document.querySelector('lutte-bar');
  if (!host) return;
  const ui = host.attachShadow({mode:'open'});
  const home = location.pathname === root.pathname || location.pathname === root.pathname + 'index.html';
  const links = [
    ['Projects', home ? '#projects' : new URL('index.html#projects',root)],
    ['Family',new URL('lutte_family/',root)],
    ['Note',new URL('note.html',root)],
    ['Cloné',new URL('clone.html',root)],
    ['Contact',new URL('contact.html',root)],
    ['GitHub ↗','https://github.com/luttechan']
  ];
  ui.innerHTML = `
    <style>
      :host{display:block;position:relative;z-index:120;background:#080808;color:#fafafa;flex:none}
      div,nav{display:flex;align-items:center;justify-content:space-between}
      div{width:min(1240px,88%);margin:auto;height:80px;border-bottom:1px solid #303030;box-sizing:border-box;font:650 14px/1.5 LutteSans,system-ui,sans-serif;letter-spacing:0}
      nav{gap:30px}
      a{display:flex;text-decoration:none;color:inherit;transition:color .18s;padding-block:10px}
      a:hover{color:#aaa}
      a[aria-current]{text-decoration:underline;text-underline-offset:7px}
      button{display:none;color:inherit;background:none;border:0;width:44px;height:44px;cursor:pointer}
      :focus-visible{outline:2px solid white;outline-offset:3px}
      @media(max-width:760px){
        div{height:64px}
        svg{width:34px}
        button{display:flex;align-items:center;justify-content:end;gap:8px;width:82px;font:650 14px LutteSans,sans-serif;padding:0}
        button:before{content:"Menu"}
        button:after{content:"+";font-size:22px}
        button[aria-expanded=true]:after{content:"−"}
        nav{display:none;position:absolute;top:100%;left:0;right:0;background:#080808;box-shadow:0 15px 26px #0007;padding:12px 6% 20px}
        button[aria-expanded=true]+nav{display:block}
        nav a{padding:13px 0;font-size:17px;border-bottom:1px solid #292929}
      }
    </style>
    <div>
      <a href="${root}" aria-label="Lutté Home"><svg width="44" height="32" viewBox="0 0 44 32" fill="currentColor" aria-hidden="true"><path d="M0 29 13 3h8L8 29zm11 0L24 3h8L19 29zm11 0L35 3h8L30 29z"/></svg></a>
      <button type="button" aria-label="Menu" aria-expanded="false" aria-controls="links"></button>
      <nav aria-label="Lutté" id="links"></nav>
    </div>`;
  const nav=ui.querySelector('nav'), menu=ui.querySelector('button');
  for(const [name,href] of links){
    const a=document.createElement('a');
    a.href=href;
    a.textContent=name;
    if(!a.hash && a.pathname===location.pathname) a.setAttribute('aria-current','page');
    nav.append(a);
  }
  const close=()=>menu.setAttribute('aria-expanded','false');
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
  nav.onclick=close;
  document.addEventListener('click',e=>{if(!e.composedPath().includes(host))close()});
  document.addEventListener('focusin',e=>{if(e.target!==host)close()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}
  });
})();
