(() => {
  "use strict";
  const $ = q => document.querySelector(q);
  const many = q => [...document.querySelectorAll(q)];
  const quiet = () => document.documentElement.hasAttribute("data-public");
  const menu = $(".menu");
  function expand(on) {
    menu.setAttribute("aria-expanded",String(on));
    menu.setAttribute("aria-label",on?"메뉴 닫기":"메뉴 열기");
  }
  menu.addEventListener("click", () => expand(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => {if(!menu.contains(e.target))expand(false)});
  document.addEventListener("keydown", e => {
    if (e.key==="Escape" && menu.getAttribute("aria-expanded")==="true") {expand(false);menu.focus()}
  });
  const friends = {
    clone:["클로네 로랑","Cloné Laurent","“이쪽 자리 비워 뒀어. 오늘 한 페이지는 나랑 같이 넘겨.”"],
    gana:["가나","Gana","“왔어? 초콜릿 녹여서 코코아 만들어 뒀어. 네 잔은 여기.”"]
  };
  const paths = new Map(Object.entries({
    home:"동료", orchard:"별빛 과수원", story:"스토리", gallery:"갤러리", archive:"기록 보관소",
    settings:"어시스턴트 설정", room:"소꿉집", bond:"호감도", map:"지도",
    "world-end":"적색종말", genesis:"창세", "return-route":"귀환", graduation:"졸업 기록"
  }));
  let actor="clone", scene="lamp", screen="01-lounge", current=0, slides=[];
  const stills=[["clone-spring","클로네와 보낸 봄"],["gana-rain","가나와 정류장에서"],["gana-lamp","가나와 밤의 책상"],["clone-blossom","클로네와 사과나무 아래"]];
  const viewer=$("#viewer"), prompt=$("#opener");
  const setImage=(node,key,alt)=>{
    const url="media/"+key+".webp";
    if (node.getAttribute("src")!==url) node.src=url;
    node.alt=alt;
  };
  const paint = () => {
    if(quiet()) {expand(false);return}
    const cottage=document.documentElement.dataset.scene==="cottage";
    $("[data-word]").textContent=cottage?"소꿉집":"별빛 과수원";
    const [name,english,text]=friends[actor];
    $("#cast").dataset.actor=actor;
    $("[data-name]").textContent=name;
    $("[data-latin]").textContent=english;
    $("[data-blurb]").textContent=text;
    setImage($("[data-picture]"),actor+"-hello",name);
    setImage($("[data-memory]"),actor+"-"+scene,name+" / "+$("[data-story="+scene+"]").textContent);
    setImage($("[data-screen-preview]"),screen,"Companion "+$("[data-screen='"+screen+"']").textContent);
    if (!$(".stills").children.length) for(const [i,[file,label]] of stills.entries()){
      const b=document.createElement("button");
      b.className="frame";
      b.type="button";
      b.dataset.zoom=String(i);
      b.setAttribute("aria-label",label+" 크게 보기");
      const img=document.createElement("img");
      img.width=1672;img.height=941;img.loading="lazy";
      setImage(img,file,label);
      const mark=document.createElement("span");mark.textContent="0"+(i+1);
      b.append(img,mark);
      $(".stills").append(b);
    }
  };
  document.addEventListener("calix-preview",paint);
  paint();
  const groups = {who:v=>actor=v, story:v=>scene=v, screen:v=>screen=v};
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
    if(button.dataset.route)open(button.dataset.route);
    const key=button.dataset.zoom;
    if(key===undefined)return;
    if(key==="cast"||key==="story"){
      const part=key==="cast"?"hello":scene;
      slides=Object.entries(friends).map(([id,profile])=>[id+"-"+part,profile[0]]);
      current=actor==="clone"?0:1;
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
    if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();show(e.key==="ArrowLeft"?-1:1)}
  });
  let press;
  viewer.addEventListener("pointerdown",e=>{press=[e.clientX,e.clientY]});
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
