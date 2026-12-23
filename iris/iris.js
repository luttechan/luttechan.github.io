(() => {
  'use strict';
  const $ = (key) => document.querySelector(key);
  const frame = $('#cards');
  const tabs = [...document.querySelectorAll('[data-word]')];
  const motion = window.matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  const hero = $('.hero');
  hero.addEventListener('pointermove', (e) => {
    if (!motion.matches) return;
    const r = hero.getBoundingClientRect();
    const a = (e.clientX-r.left)/r.width, b = (e.clientY-r.top)/r.height;
    $('.bloom').style.setProperty('--turn', (4.6*(a-.5) + 1.5*(b-.5))+'deg');
  }, {passive:true});
  hero.addEventListener('pointerleave', () => $('.bloom').style.removeProperty('--turn'));
  let word='run', n=0, back=false, dark=false, app;
  const getSize = () => {
    if (!app) return;
    const px=Math.ceil(app.height());
    if(px>0 && Math.abs(px - Number(frame.height))>0)frame.height=String(px);
  };
  function repaint(scroll=false) {
    if(!app)return;
    const count=app.size(word);
    n=((n%count)+count)%count;
    const kind=app.render(word,n,back,dark);
    $('#kind').textContent=kind;
    $('#position').textContent=(n+1)+' / '+count;
    $('#prompt').textContent=word;
    $('#particle').textContent=word==='charge'?'는':'은';
    $('#reveal').textContent=back?'앞면 보기':'정답 보기';
    $('#tone').setAttribute('aria-label',dark?'밝은 카드로 보기':'어두운 카드로 보기');
    $('#tone').setAttribute('aria-pressed',String(dark));
    $('#sheet').classList.toggle('dark',dark);
    for (const b of tabs) b.setAttribute('aria-pressed',String(b.dataset.word===word));
    getSize();
    if (scroll && frame.getBoundingClientRect().top < -10) $('.pagebar').scrollIntoView({block:'start'});
  }
  function go(step){ n+=step;back=false;repaint(true); }
  function flip(){back=!back;repaint(true);}
  function keys(e){
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    const r=frame.getBoundingClientRect();
    if (r.bottom<0 || r.top>window.innerHeight-65)return;
    if(e.target.closest('input,select,textarea,summary,button,a,[contenteditable]'))return;
    if(e.key==='ArrowRight'){e.preventDefault();go(1);}
    else if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}
    else if(e.code==='Space'){e.preventDefault();flip();}
  }
  function ready() {
    if (app || !frame.contentWindow.irisCards) return;
    app=frame.contentWindow.irisCards;
    for (const b of tabs) {
      b.addEventListener('click', () => {
        if(b.dataset.word===word)return;
        word=b.dataset.word;n=0;back=false;repaint();
      });
    }
    $('#prev').addEventListener('click',()=>go(-1));
    $('#more').addEventListener('click',()=>go(1));
    $('#reveal').addEventListener('click',flip);
    $('#tone').addEventListener('click',()=>{
      dark=!dark;app.theme(dark);
      $('#tone').setAttribute('aria-label',dark?'밝은 카드로 보기':'어두운 카드로 보기');
      $('#tone').setAttribute('aria-pressed',String(dark));
      $('#sheet').classList.toggle('dark',dark);
      getSize();
    });
    document.addEventListener('keydown',keys);
    frame.contentDocument.addEventListener('keydown',keys);
    app.onLayout(getSize);
    repaint();
    frame.dataset.ready='1';
  }
  frame.addEventListener('load',ready);
  ready();
})();
