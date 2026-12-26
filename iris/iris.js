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
  let word='account for', n=0, back=false, dark=false;
  const origin=location.protocol==='file:'?'*':location.origin;
  const words=tabs.map(b=>b.dataset.word);
  const send=(op) => frame.contentWindow.postMessage({app:'iris',op,word,n,back,dark},origin);
  function labels(){
    $('#position').textContent=(n+1)+' / '+words.length;
    $('#kind').textContent=back?'뒷면':'앞면';
    $('#reveal').textContent=back?'앞면 보기':'정답 보기';
    $('#tone').setAttribute('aria-label',dark?'밝은 카드로 보기':'어두운 카드로 보기');
    $('#tone').setAttribute('aria-pressed',String(dark));
    $('#sheet').classList.toggle('dark',dark);
    for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.word===word));
  }
  function repaint(scroll=false){
    const count=words.length;
    n=((n%count)+count)%count;
    word=words[n];labels();send('render');
    if(scroll && frame.getBoundingClientRect().top < -10) $('.pagebar').scrollIntoView({block:'start'});
  }
  function go(step){n+=step;back=false;repaint(true);}
  function flip(){back=!back;repaint(true);}
  const navigate=key=>{
    if(key==='ArrowRight')go(1);
    else if(key==='ArrowLeft')go(-1);
    else if(key==='Space')flip();
  };
  window.addEventListener('message',e=>{
    if(e.source!==frame.contentWindow || (origin!=='*'&&e.origin!==origin) || e.data?.app!=='iris')return;
    const {op,height,kind,key}=e.data;
    if(op==='layout' && Number.isFinite(height) && height>0 && height<25000){
      if(Number(frame.height)!==height)frame.height=String(height);
      if(kind)$('#kind').textContent=kind;
      frame.dataset.ready='1';
    }else if(op==='key')navigate(key);
  });
  for(const b of tabs)b.addEventListener('click',()=>{
    if(b.dataset.word===word)return;
    word=b.dataset.word;n=words.indexOf(word);back=false;repaint();
  });
  $('#prev').addEventListener('click',()=>go(-1));
  $('#more').addEventListener('click',()=>go(1));
  $('#reveal').addEventListener('click',flip);
  $('#tone').addEventListener('click',()=>{dark=!dark;labels();send('theme');});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.repeat)return;
    const r=frame.getBoundingClientRect();
    if(r.bottom<0 || r.top>window.innerHeight-65)return;
    if(e.target.closest('input,select,textarea,summary,button,a,[contenteditable]'))return;
    if(['ArrowRight','ArrowLeft','Space'].includes(e.code)){e.preventDefault();navigate(e.code);}
  });
  frame.addEventListener('load',()=>repaint());
  const guide=$('#guide');
  $('#migrate').addEventListener('click',()=>guide.showModal());
  guide.addEventListener('click',e=>{
    if(e.target!==guide)return;
    const r=guide.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)guide.close();
  });
  repaint();
})();
