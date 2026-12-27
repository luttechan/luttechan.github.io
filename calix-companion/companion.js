(() => {
  "use strict";
  const $ = q => document.querySelector(q);
  const many = q => [...document.querySelectorAll(q)];
  const quiet = () => document.documentElement.hasAttribute("data-public");
  if(location.protocol==="file:")for(const a of many('a[href^="wiki/"]'))a.setAttribute("href",a.getAttribute("href").replace("wiki/","wiki/index.html"));
  const menu = $(".menu");
  function expand(on) {
    menu.setAttribute("aria-expanded",String(on));
    menu.setAttribute("aria-label",on?"메뉴 닫기":"메뉴 열기");
  }
  menu.addEventListener("click", () => expand(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => {if(!menu.contains(e.target))expand(false)});
  matchMedia("(max-width:980px)").addEventListener("change",()=>expand(false));
  document.addEventListener("focusin",e=>{
    if(!e.target.closest(".menu,#nav"))expand(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key==="Escape" && menu.getAttribute("aria-expanded")==="true") {expand(false);menu.focus()}
  });
  const paths = new Map(Object.entries({
    home:"동료", orchard:"별빛 과수원", story:"스토리", gallery:"갤러리", archive:"기록 보관소",
    settings:"어시스턴트 설정", room:"소꿉집", bond:"호감도", map:"지도",
    "world-end":"적색종말", genesis:"창세", "return-route":"귀환", graduation:"졸업 기록"
  }));
  let owner="clone", scene="lamp", screen="companion-lounge", current=0, slides=[];
  const stills=[
    ["orbit-orchard", "오늘도 너의 궤도에서."],
    ["orbit-cottage", "토끼 인형을 끌어안고"],
    ["clone-spring", "사과나무 울타리에서"],
    ["clone-stars", "별똥별이 지는 밤"],
    ["clone-recall", "봄날의 일기장"],
    ["clone-cottage", "잠들기 전"],
    ["cover-orchard", "토마토와 저녁 산책"],
    ["lisette-spring", "리제트와 사과꽃"],
    ["lisette-stars", "레몬나무 아래서"]
  ];
  const viewer=$("#viewer"), prompt=$("#opener");
  const setImage=(node,key,alt)=>{
    const url="media/"+key+".webp";
    if (node.getAttribute("src")!==url) node.src=url;
    node.alt=alt;
  };
  const stories={
    "lamp": {
      "place": "밤의 책상",
      "title": "맞은편 자리",
      "clone": [
        "클로네가 가위바위보를 하자더니, 이기자마자 딸기 컵을 가져갔다.",
        "내 앞에는 사과가 그려진 컵이 남았다.",
        "다 마시고 보니 컵 바닥에 작은 별이 있었다. 클로네는 내가 그걸 볼 때까지 턱을 괴고 기다렸다."
      ],
      "lisette": [
        "리제트가 맞은편에서 레몬차를 홀짝였다. 내가 문제를 풀 때마다 찻잔을 조금씩 밀어 왔다.",
        "마지막 문제를 풀었을 땐 손등에 잔이 닿았다.",
        "찻잔 밑에 쪽지가 있었다. ‘다 풀면 저랑 한 바퀴만 돌아요.’"
      ]
    },
    "rain": {
      "place": "정류장",
      "title": "우산이 기운 쪽",
      "clone": [
        "우산은 하나였다. 클로네는 내가 가방부터 챙기는 게 불만인 눈치였다.",
        "자꾸 우산이 내 쪽으로 기울었다. 클로네는 팔이 아픈지 벌써 두 번이나 손을 바꿨다.",
        "정류장에 도착하니 클로네의 한쪽 어깨가 다 젖어 있었다. 돌아올 땐 내가 우산을 들었다."
      ],
      "lisette": [
        "정류장까지 뛰어오느라 리제트의 운동화가 흠뻑 젖었다.",
        "우산을 반씩 쓰자길래 손잡이를 같이 잡았다. 녀석은 자꾸만 내 쪽으로 밀었다.",
        "집 앞에 와서야 눈치챘다. 머리핀에 달린 병아리에서 빗물이 뚝뚝 떨어졌다."
      ]
    },
    "blossom": {
      "place": "사과나무 아래",
      "title": "접힌 꽃잎",
      "clone": [
        "클로네가 두꺼운 책을 전부 가져오랬다. 사과꽃 한 송이에 전공 책 세 권을 얹었다.",
        "일주일 뒤, 노트 속 꽃을 본 클로네가 입술을 삐죽였다. 꽃잎 하나가 접혀 있었다.",
        "나는 그 모양 그대로 노트에 따라 그렸다. 다른 꽃이랑 헷갈리지 않게."
      ],
      "lisette": [
        "리제트가 내 노트를 펼쳐 보였다. 종이 사이에 사과꽃 한 송이가 납작하게 눌려 있었다.",
        "꽃잎 하나가 접혀 있었다. 펴 주려는데 리제트가 얼른 노트를 덮었다.",
        "그래야 나중에 우리 꽃을 알아볼 수 있단다."
      ]
    }
  };
  const chapter=$("#memory-card");
  function memoryPage(){
    if(quiet())return;
    const doc=stories[scene];
    const by=owner==="lisette"?"리제트":"클로네";
    $("#memory-label").textContent=by+"의 추억";
    setImage($("[data-memo-photo]"),owner+"-"+scene,by+", "+doc.place);
    $("[data-memo-place]").textContent=doc.title;
    $("[data-memo-lines]").replaceChildren(...doc[owner].map(line=>{
      const p=document.createElement("p");p.textContent=line;return p
    }));
    $("[data-memo-num]").textContent=(Object.keys(stories).indexOf(scene)+1)+" / 3";
    chapter.scrollTop=0;
  }
  $("[data-story-action]").addEventListener("click",()=>{
    if(quiet())return;
    memoryPage();chapter.showModal()
  });
  $("[data-enter-archive]").addEventListener("click",()=>{
    chapter.close();open("archive")
  });
  many("[data-step]").forEach(b=>b.addEventListener("click",()=>{
    const keys=Object.keys(stories);
    $("[data-story="+keys[(keys.indexOf(scene)+Number(b.dataset.step)+3)%3]+"]").click();
    memoryPage()
  }));
  chapter.addEventListener("keydown",e=>{
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
      e.preventDefault();
      $(e.key==="ArrowRight"?'[data-step="1"]':'[data-step="-1"]').click()
    }
  });
  $("[data-read-first]").addEventListener("click",()=>{if(!quiet())$(".lr-cover")?.click()});
  // Short lines from the two companions' bond scenes.
  const greetings={
    clone:[
      [0,"오늘도 먼저 왔네. 딱히 기다린 건 아니지만, 한 바퀴 돌래?"],
      [1,"이 리본, 내 거야. 잘 어울리는 건… 알고 있었거든?"],
      [0,"이쪽 자리 비워 뒀어. 오늘 한 페이지는 나랑 같이 넘겨."],
      [3,"으응? 나도 방금 왔는데? ……근데 너, 잠깐이라며. 두 시간이 잠깐이야?"]
    ],
    lisette:[
      [1,"감도는 어떠세요? ……아, 바로 옆에 계시지. 헤헤."],
      [0,"한 번에 성공했냐고요? 어…… 오늘은 한 번이요."],
      [2,"이거 항로도에 꽂아도 되죠? 제가 자꾸 같은 데서 길을 잃거든요."],
      [8,"아까 갈림길에서 일부러 왼쪽으로 갔어요. 오른쪽은 너무 금방 끝나잖아요."]
    ]
  };
  for(const b of many("[data-react]")){
    const actor=b.dataset.react;
    const hour=new Date().getHours();
    const pool=hour<6||hour>=21?[2,3]:hour<12?[0,1]:hour<17?[0,2]:[1,3];
    let i=pool[Math.floor(Math.random()*pool.length)];
    // Let the grid reserve the tallest speech bubble at the actual font size.
    for(const [,line] of greetings[actor]){
      const gauge=document.createElement("span");
      gauge.className="chat-measure";
      gauge.setAttribute("aria-hidden","true");
      gauge.dataset.text=line;
      b.closest(".chat").append(gauge);
    }
    function greet(){
      const [,line]=greetings[actor][i];
      const k=actor==="clone"?2:3;
      const x=(i%k)*100/(k-1),y=Math.floor(i/k)*100;
      b.firstElementChild.style.backgroundPosition=x+"% "+y+"%";
      $("#hello-"+actor).textContent=line;
    }
    greet();
    b.addEventListener("click",()=>{
      if(quiet())return;
      i=(i+1)%greetings[actor].length;
      greet();
      if(!matchMedia("(prefers-reduced-motion:reduce)").matches)b.animate([{transform:"rotate(-4deg)"},{transform:"translateY(-5px) rotate(4deg)"},{transform:"none"}],{duration:235});
    })
  }
  const secret=$(".secret"),crew=$(".little-crew"),hero=$(".hero");
  secret.addEventListener("click",()=>{
    const hide=secret.getAttribute("aria-expanded")==="true";
    secret.setAttribute("aria-expanded",String(!hide));
    secret.firstElementChild.hidden=hide;
    secret.lastElementChild.hidden=!hide;
    const reaction=$("[data-react=lisette]");
    reaction.firstElementChild.style.backgroundPosition=hide?"100% 100%":"50% 100%";
    $("#hello-lisette").textContent=hide?"……업무상 존경하고 있습니다.":"선배한테 너무 들러붙지 마세요.";
  });
  const lamp=$(".lamp");
  const light=on=>{
    lamp.setAttribute("aria-pressed",String(on));
    lamp.querySelector(".lamp-switch span").textContent=on?"불 끄기":"불 켜기";
    lamp.querySelector("img").alt=on?"불을 켜자 미소 짓는 가나":"어두운 방 문틈으로 고개를 내민 가나";
  };
  lamp.addEventListener("click",()=>{if(!quiet())light(lamp.getAttribute("aria-pressed")!=="true")});
  let timer;
  function stopLoading(){
    clearTimeout(timer);
    crew.hidden=true;
  }
  function waitForHero(){
    stopLoading();
    if(quiet()||(hero.complete&&hero.naturalWidth))return;
    timer=setTimeout(()=>{if(!quiet()&&hero.getAttribute("src")&&!hero.complete)crew.hidden=false},180)
  }
  hero.addEventListener("load",stopLoading);
  hero.addEventListener("error",stopLoading);
  const destinations={
    "companion-lounge":["home","Calix에서 만나기"],
    "companion-lisette":["","리제트 만나기"],
    "companion-heart":["bond","호감도 확인"],
    "companion-comedy":["","외전 1화 읽기"],
    "companion-memories":["archive","추억 돌아보기"],
    "companion-options":["settings","환경설정 열기"]
  };
  for(const tab of many("[data-story]"))tab.dataset.caption=tab.textContent;
  const paint = () => {
    waitForHero();
    if(quiet()) {expand(false);light(false);return}
    for(const el of many("img[data-asset]"))setImage(el,el.dataset.asset,el.alt);
    hero.alt=document.documentElement.dataset.scene==="cottage"
      ?"잠든 클로네에게 담요를 덮어 주는 리제트":"별빛 과수원에서 함께 사진을 찍는 클로네와 리제트";
    setImage($("[data-picture]"),"clone-hello","클로네 로랑과의 첫 만남");
    setImage($("[data-lisette]"),"lisette-hello","리제트 로셰와의 첫 만남");
    const leaf=stories[scene];
    $("[data-book-title]").textContent=leaf.title;
    $("[data-page-excerpt]").textContent=leaf[owner][owner==="clone"?0:scene==="lamp"?1:2];
    $("[data-excerpt]").hidden=owner!=="clone";
    $("[data-lise-excerpt]").hidden=owner!=="lisette";
    for(const [i,tab] of many("[data-story]").entries()){
      tab.textContent=(owner==="lisette"?"제"+(i+1)+"화. "+stories[tab.dataset.story].title:tab.dataset.caption);
    }
    setImage($("[data-memory]"),owner+"-"+scene,(owner==="lisette"?"리제트":"클로네")+"의 추억, "+$("[data-story="+scene+"]").textContent);
    setImage($("[data-screen-preview]"),screen,"Companion "+$("[data-screen='"+screen+"']").textContent);
    const [route,label]=destinations[screen];
    const action=$("[data-screen-action]");
    action.dataset.route=route;
    action.querySelector("span").textContent=label;

    if (!$(".stills").children.length) for(const [i,[file,label]] of stills.entries()){
      const b=document.createElement("button");
      b.className="frame";
      b.type="button";
      b.dataset.zoom=String(i);
      b.setAttribute("aria-label",label+" 크게 보기");
      const img=document.createElement("img");
      img.width=1672;img.height=941;img.loading="lazy";
      setImage(img,file,label);
      const mark=document.createElement("span");mark.textContent=String(i+1).padStart(2,"0");
      b.append(img,mark);
      $(".stills").append(b);
    }
  };
  document.addEventListener("calix-preview",paint);
  paint();
  const groups = {owner:v=>owner=v, story:v=>scene=v, screen:v=>screen=v};
  for(const [name,update] of Object.entries(groups)){
    const group=many("[data-"+name+"]");
    for(const element of group) element.addEventListener("click",()=>{
      for(const item of group)item.setAttribute("aria-pressed",String(element===item));
      update(element.dataset[name]);
      paint();
    });
  }
  const show = step => {
    current=(current+step+slides.length)%slides.length;
    const [src,title]=slides[current];
    setImage($("[data-large]"),src,title);
    $("#viewer span").textContent=title;
    for (const key of ["[data-prev]","[data-next]"]) $(key).hidden=slides.length<2;
  };
  const open = target => {
    if(!paths.has(target)||quiet())return;
    const config=$("#site-settings");
    if(config.open)config.close();
    $("#target-name").textContent=paths.get(target);
    $("#deep").href="calix-companion://open/"+target;
    if(location.hash!=="#open/"+target)history.replaceState(null,"","#open/"+target);
    if(!prompt.open)prompt.showModal();
  };
  const locationTarget = () => {
    const id=location.hash.slice(1);
    if(["genesis","world-end","return-route","graduation","bond","room","map"].includes(id)) return id;
    return id.match(/^open\/([a-z-]+)$/)?.[1];
  };
  prompt.addEventListener("close",()=>{
    if(!quiet() && locationTarget() && !prompt.open)history.replaceState(null,"",location.href.split("#")[0]);
  });
  const restoreRoute = () => {
    if (quiet()) return;
    const dst=locationTarget();
    if(paths.has(dst)) open(dst);
    else if (prompt.open) prompt.close();
  };
  window.addEventListener("hashchange",restoreRoute);
  document.addEventListener("calix-preview", restoreRoute);
  restoreRoute();
  document.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button || quiet())return;
    if(button.dataset.route)return open(button.dataset.route);
    if(button.hasAttribute("data-screen-action")){
      if(screen==="companion-comedy")$(".lr-cover")?.click();
      else if(screen==="companion-lisette")location.hash="lisette";
      return;
    }

    const key=button.dataset.zoom;
    if(key===undefined)return;
    if(key==="cast"||key==="lisette"){
      slides=[["clone-hello","클로네 로랑"],["lisette-hello","리제트 로셰"]];
      current=key==="lisette"?1:0;
    }else if(key==="comic"){
      slides=[["day-off","리제~ 오늘 저녁에 뭐 먹을래?"]]; current=0;
    }else if(key==="story"){
      slides=many("[data-story]").map(b=>[owner+"-"+b.dataset.story,b.textContent]);
      current=slides.findIndex(([k])=>k===owner+"-"+scene);
    }else if(key==="desk"){
      slides=many("[data-screen]").map(b=>[b.dataset.screen,b.textContent]);
      current=slides.findIndex(([k])=>k===screen);
    }else {slides=stills;current=Number(key)}
    show(0);
    viewer.showModal();
  });
  $("[data-prev]").addEventListener("click",()=>show(-1));
  $("[data-next]").addEventListener("click",()=>show(1));
  viewer.addEventListener("keydown",e=>{
    if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();show(e.key==="ArrowLeft"?-1:1)}
  });
  let press;
  viewer.addEventListener("pointerdown",e=>{
    press=e.isPrimary&&e.target.matches("[data-large]")?[e.clientX,e.clientY]:null;
  });
  viewer.addEventListener("pointerup",e=>{
    if(!press)return;
    const dx=e.clientX-press[0],dy=e.clientY-press[1];press=null;
    if(Math.abs(dx)>56&&Math.abs(dx)>2*Math.abs(dy))show(dx>0?-1:1);
  });
  viewer.addEventListener("pointercancel",()=>press=null);
  for(const d of many("dialog"))d.addEventListener("click",e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
})();
