"use strict";
draftRoutes();
const $=id=>document.getElementById(id);
const stage=$("stage"),drawing=$("drawing"),rail=$("rail");
const mobileQuery=matchMedia("(max-width:849px)");
const mobile=()=>mobileQuery.matches;
const iconPaths={
 calendar:"M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1",
 share:"M7 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm14-7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm0 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM6.8 10.8l9.5-4.7m-9.5 7.1 9.5 4.7",
 download:"M12 3v12M6.5 10l5.5 5.5 5.5-5.5M4 15v4c0 1 .9 2 2 2h12c1.1 0 2-1 2-2v-4",
 close:"M6 6l12 12M6 18 18 6",xCircle:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9l6 6m-6 0 6-6",
 search:"M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5",
 reset:"M3.4 5v5h5M3.5 10a8.4 8.4 0 1 1 1.6 7.2",
 left:"M15 5 8 12l7 7",right:"M9 5l7 7-7 7",down:"m5 9 7 7 7-7",
 info:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5",
 sort:"M7 20V4M3 8l4-4 4 4m6-4v16m-4-4 4 4 4-4",
 book:"M12 6Q8 3 2.5 5v14Q8 17 12 20q4-3 9.5-1V5Q16 3 12 6v14",
 sliders:"M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
 rotate:"M3 5v5h5M3.7 9.5a8.6 8.6 0 1 1 1.5 8M9 10h6v5H9z",
 plus:"M4 12h16M12 4v16",minus:"M4 12h16",
 fit:"M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v3m0 14v3M2 12h3m14 0h3M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
 full:"M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",exit:"M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4",
 copy:"M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-1-1-1H5Q3 3 3 5v9q0 2 2 2",
 out:"M5.5 18.5l13-13M7 5.5h11.5V17",
 station:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
 color:"M4 19a3 3 0 0 0 6-1V3H4Zm6-8 7-7 4 4-12 12m2-5h10v6H7m0-4v.1",
 file:"M14 3H5v18h14V8l-5-5v5h5M9 12h6m-6 4h6",
 photo:"M3 5h18v14H3Zm0 11 5-5 4 4 3-3 6 6M16 8h.1",
 back:"M20 12H4m7-7-7 7 7 7"
};
const svgIcon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[k]}"/></svg>`;
const ic=k=>`<i data-icon="${k}">${svgIcon(k)}</i>`;
document.querySelectorAll("[data-icon]").forEach(e=>e.innerHTML=svgIcon(e.dataset.icon));
document.querySelector(".ticks").innerHTML="<i></i>".repeat(15);
const areas=Object.keys(regions), stations=new Map();
const titleOf=l=>/^\d호선$/.test(l.name)?"수도권 "+l.name:l.name;
for(const l of lines){
  for(const n of new Set(l.paths.flat())){
    const key=l.zone+":"+n;
    if(!stations.has(key))stations.set(key,{key,z:l.zone,n,name:label(n),lines:[]});
    stations.get(key).lines.push(l);
  }
}
const types=["open","future","uncertain"];
const defaults={z:"all",year:2040,open:true,future:true,uncertain:false,route:null,station:null};
let bilingual=false;
let state={...defaults},sortMode=0,previous=null,visible=[],origin=null;
const filtering=l=>l.year===0?state.open:l.year===null?state.uncertain:state.future&&l.year<=state.year;
const inArea=l=>state.z==="all"||l.zone===state.z;
const visibleAt=s=>s.lines.filter(filtering);
const exactLabel=n=>n==="총신대입구"?"총신대입구(이수)":n==="대전역@혁신도시"?"대전역(혁신도시)":label(n);
const stationName=s=>exactLabel(s.n);
const stopCount=l=>new Set(l.paths.flat()).size;
const phrase=l=>l.year===0?l.stage:l.year===null?"시기 미정 · "+l.stage:l.year+"년 "+l.stage;
const shortStage=l=>l.year===0?l.stage:l.year===null?"시기 미정":l.year+"년";
function termini(l) {
  const path=l.paths[0],a=exactLabel(path[0]),b=exactLabel(path.at(-1));
  if(path.length===1)return a+" 정차";
  return a===b?a+" 순환":a+" – "+b+(l.paths.length>1?" 외 "+(l.paths.length-1)+"구간":"");
}
function badge(l){
  const code=l.badge||"·";
  return `<span class="line-id${code.length>1?" wide":""}${code.length>3?" extra":""}" style="background:${l.color};color:${contrasting(l.color)}">${esc(code)}</span>`;
}
function tag(l){
  return `<span class="tag${l.year===null?" delay":""}">${shortStage(l)}</span>`;
}
function entry(l,extra=""){
  return `<button class="item" data-route="${l.id}" title="${esc(titleOf(l)+" · "+termini(l)+" · "+phrase(l))}">${badge(l)}<span><strong>${esc(titleOf(l))}${l.year===0?"":tag(l)}</strong><small>${esc(extra||termini(l))}</small></span>${ic("right")}</button>`;
}
function stationEntry(s){
  const list=s.lines.map(l=>l.name);
  return `<button class="stop-result" data-station="${esc(s.key)}"><i class="spot">${svgIcon("station")}</i><span><strong>${esc(stationName(s))}</strong><small>${regions[s.z].name} · ${esc(list.join(" · "))}</small></span>${ic("right")}</button>`;
}
const linkOut=(title,url)=>`<a target="_blank" rel="noreferrer noopener" href="${esc(url)}">${esc(title)}${ic("out")}</a>`;
const refs=ids=>`<div class="source-links">${ids.map(k=>linkOut(...sources[k])).join("")}</div>`;
const codeButton=l=>`<button class="code" data-copy="${l.color}" title="HEX 색상 복사"><i class="swatch" style="--color:${l.color}"></i>${l.color}${ic("copy")}</button>`;
function colorCard(l){
  const c=colorInfo(l);
  return `<div class="colorcard">${codeButton(l)}
    <span>${c.source?linkOut(c.text,c.source):c.text}</span>
    ${c.cmyk?`<span>CMYK ${c.cmyk.join(" · ")}</span><span>PANTONE ${c.pantone}</span>`:""}</div>`;
}
function linesList(){
  const list=visible.filter(inArea);
  $("count").textContent=list.length;
  const cmp=(a,b)=>a.name.localeCompare(b.name,"ko",{numeric:true});
  if(sortMode===1)list.sort(cmp);
  else if(sortMode===2)list.sort((a,b)=>(a.year??Infinity)-(b.year??Infinity)||cmp(a,b));
  else if(state.z==="all"){
    const buckets=areas.map(z=>list.filter(l=>l.zone===z));
    list.length=0;
    for(let i=0;i<Math.max(...buckets.map(b=>b.length));i++)for(const b of buckets)if(b[i])list.push(b[i]);
  }
  $("sort").firstElementChild.textContent=["기본순","가나다순","연도순"][sortMode];
  $("list").innerHTML=list.map(l=>entry(l)).join("")||'<p class="blank">조건에 맞는 노선이 없습니다.</p>';
  $("list").scrollTop=0;
}
let noteTimer;
function say(message){
  const box=$("notice");
  clearTimeout(noteTimer);box.textContent=message;box.hidden=false;
  noteTimer=setTimeout(()=>box.hidden=true,2600);
}
function cleanKey(str){return str.toLowerCase().replace(/[\s·.()_-]/g,"")}
function search(){
  const q=cleanKey($("search").value.trim()),list=$("searchResults"),typing=!!q;
  list.hidden=!typing;
  $("clearSearch").hidden=!typing;
  document.querySelector(".search-box kbd").hidden=typing;
  $("settings").hidden=typing||!!(state.route||state.station);
  $("detail").hidden=typing||!(state.route||state.station);
  if(!typing){list.innerHTML="";return}
  const score=(value,zone)=>{
    const v=cleanKey(value);
    const pos=v.indexOf(q);
    return pos<0?10000:(pos===0?(v===q?0:5):20+pos)+(zone===state.z?0:1);
  };
  const order=items=>items.filter(x=>x.score<10000).sort((a,b)=>a.score-b.score);
  const rr=order(lines.map(l=>({l,score:Math.min(score(l.name,l.zone),score(titleOf(l),l.zone),score(regions[l.zone].name+l.name,l.zone))})));
  const ss=order([...stations.values()].map(s=>{
    const name=stationName(s);
    const value=Math.min(score(name,s.z),score(name+"역",s.z),score(regions[s.z].name+name,s.z),score(romanized(s.z,s.n)||"",s.z));
    return {s,score:value};
  }));
  const stops=ss.length?`<h2>역 · 경유지 <small>${ss.length}</small></h2>`+ss.map(({s})=>stationEntry(s)).join(""):"";
  const routes=rr.length?`<h2>노선 · 사업 <small>${rr.length}</small></h2>`+rr.map(({l})=>entry(l,regions[l.zone].name+" · "+termini(l))).join(""):"";
  list.innerHTML=((ss[0]?.score??1e5)<(rr[0]?.score??1e5)?stops+routes:routes+stops)||'<p class="blank">일치하는 역이나 노선이 없습니다.</p>';list.scrollTop=0;
}
function clearQuery(){$("search").value="";search()}
function stopButton(l,n){
  const key=l.zone+":"+n,s=stations.get(key);
  const more=[...new Set(visibleAt(s).map(lineRoot))].filter(t=>t!==lineRoot(l));
  const colors=more.map(t=>`<i title="${esc(t.name)}" style="background:${t.color}"></i>`).join("");
  return `<button class="stop" data-station="${esc(key)}" style="--color:${l.color}">${esc(exactLabel(n))}<small>${colors}</small></button>`;
}
function lineInfo(l){
  const connected=lines.filter(a=>lineRoot(l)===lineRoot(a)&&a!==l);
  const count=l.year===0?stopCount(l)+"개 역":"주요 경유지 "+stopCount(l)+"곳";
  let html=`<div class="detail-title">${badge(l)}<h2>${esc(titleOf(l))}</h2></div>
    <div class="intro">${tag(l)}${l.year===0?regions[l.zone].name:esc(l.stage)} · ${count}
    ${l.note?"<p>"+esc(l.note)+"</p>":""}</div>${colorCard(l)}`;
  if(connected.length)html+=`<h3>연결 구간 <small>${connected.length}</small></h3>`+connected.map(c=>entry(c)).join("");
  html+=`<h3>자료 출처</h3>${refs(l.sources)}<h3>${l.year===0?"정차역":"주요 경유지"} <small>선택하면 위치 보기</small></h3>`;
  for(const [i,path] of l.paths.entries()){
    if(l.paths.length>1)html+=`<span class="section-label">${i+1}구간 · ${esc(label(path[0]))} – ${esc(label(path.at(-1)))}</span>`;
    html+='<div class="stops">'+path.map(n=>stopButton(l,n)).join("")+"</div>";
  }
  return html;
}
function stationInfo(s){
  const active=visibleAt(s),other=s.lines.filter(l=>!filtering(l));
  const sub=romanized(s.z,s.n);
  const roots=new Set(active.map(lineRoot));
  const status=active.some(l=>!l.year&&l.year!==null)?(new Set(active.filter(l=>l.year===0).map(lineRoot)).size>1?"환승역":"운행 중"):"계획 경유지";
  return `<div class="detail-title"><h2>${esc(stationName(s))}</h2></div>
    <div class="intro">${sub?esc(sub)+"<br>":""}${regions[s.z].sub} · ${status}</div>
    <h3>표시 중인 노선 <small>${roots.size}</small></h3>${active.map(l=>entry(l)).join("")}
    ${other.length?"<h3>조건 밖의 노선 · 사업</h3>"+other.map(l=>entry(l)).join(""):""}`;
}
function updateDetail(){
  const article=$("detail"),item=state.route||state.station,unfocus=$("unfocus");
  document.body.classList.toggle("picked",!!item);
  unfocus.hidden=!item;
  if(!item){article.hidden=true;article.innerHTML="";return}
  const l=state.route,s=state.station;
  const name=l?titleOf(l):stationName(s);
  const reset=origin==="all"?"전국 보기":regions[state.z].name+" 전체";
  unfocus.innerHTML=esc(name)+" "+ic("close");
  unfocus.setAttribute("aria-label",name+" 선택 해제");
  article.innerHTML=`<div class="detail-top"><button class="link" data-action="back">${ic("back")}${previous?"이전 선택":reset}</button><button class="mini" data-action="unfocus" aria-label="선택 해제">${ic("close")}</button></div>`+(l?lineInfo(l):stationInfo(s));
  article.hidden=false;article.scrollTop=0;
}
function showSheet(show,detail=false){
  if(!mobile()){
    if(show)setFold(false);
    return;
  }
  document.body.classList.toggle("inspecting",show&&detail);
  document.body.classList.toggle("sheet-open",show);
  $("shade").hidden=!show||detail;
  if(!show)$("search").blur();
}
function setFold(fold){
  document.body.classList.toggle("folded",fold);
  $("fold").setAttribute("aria-expanded",!fold);
  $("fold").title=fold?"설정 펼치기":"설정 접기";
  $("fold").setAttribute("aria-label",$("fold").title);
}
function hashFor(){
  const p=new URLSearchParams();
  if(state.z!=="all")p.set("area",state.z);
  if(state.year!==2040)p.set("year",state.year);
  for(const k of types)if(state[k]!==defaults[k])p.set(k,+state[k]);
  if(state.route)p.set("line",state.route.id);
  if(state.station)p.set("stop",state.station.key);
  return p.toString();
}
function saveUrl(){
  const hash=hashFor();
  if(hash!==location.hash.slice(1)){
    try{history.replaceState(null,"",location.pathname+location.search+(hash?"#"+hash:""))}catch{}
  }
}
function ensureVisible(l){
  if(filtering(l))return "";
  if(l.year===0){state.open=true;return "운행 중인 노선을 켰습니다."}
  if(l.year===null){state.uncertain=true;return "시기 미정 사업을 켰습니다."}
  state.future=true;state.year=Math.max(l.year,state.year);
  return state.year+"년까지의 계획을 표시합니다.";
}
function restoreUrl(){
  state={...defaults};previous=null;origin=null;
  const params=new URLSearchParams(location.hash.slice(1));
  if(areas.includes(params.get("area")))state.z=params.get("area");
  if(params.has("year")&&Number.isInteger(+params.get("year")))state.year=clamp(+params.get("year"),2026,2040);
  for(const k of types)if(params.has(k))state[k]=params.get(k)==="1";
  const l=lineById.get(params.get("line")),s=stations.get(params.get("stop"));
  if(l){state.z=l.zone;ensureVisible(l);state.route=l}
  else if(s){state.z=s.z;if(!visibleAt(s).length)ensureVisible(s.lines[0]);state.station=s}
  redraw(true);
}
function goArea(z){
  if(z!=="all"&&!areas.includes(z))return;
  if(z!==state.z)orientation=null;
  state.z=z;state.route=null;state.station=null;
  previous=origin=null;showSheet(false);redraw(true);
}
function pick(l,s,back=false){
  if(!l&&!s)return;
  if(!state.route&&!state.station)origin=state.z;
  previous=back?null:state.route||state.station?{route:state.route,station:state.station}:null;
  const change=ensureVisible(l||visibleAt(s)[0]||s.lines[0]);
  if(state.z!==(l?l.zone:s.z))orientation=null;
  state.z=l?l.zone:s.z;
  state.route=l;state.station=s;
  $("search").blur();
  showSheet(true,true);
  redraw(true);
  if(change)say(change);
}
function leaveSelection(back=false){
  if(back&&previous){pick(previous.route,previous.station,true);return}
  goArea(back&&origin?origin:state.z);
}
function redraw(reset=false){
  visible=lines.filter(filtering);
  const q=$("regions").querySelector("[aria-current]");
  if(q)q.removeAttribute("aria-current");
  const nav=$("regions").querySelector('[data-region="'+state.z+'"]');
  nav.setAttribute("aria-current","page");
  if(mobile()&&nav!==q)nav.scrollIntoView({block:"nearest",inline:"nearest"});
  $("yearValue").value=state.year;
  $("year").value=state.year;
  $("mobileYear").textContent=state.year;
  document.querySelector(".slider").style.setProperty("--percent",100*(state.year-2026)/14+"%");
  for(const t of document.querySelectorAll("[data-year]"))t.classList.toggle("chosen",state.year===Number(t.dataset.year));
  $("prev").disabled=state.year<=2026;$("next").disabled=state.year>=2040;
  for(const k of types)$(k).checked=state[k];
  const local=lines.filter(inArea);
  $("actualCount").textContent=local.filter(l=>l.year===0).length;
  $("futureCount").textContent=local.filter(l=>l.year&&l.year<=state.year).length;
  $("laterCount").textContent=local.filter(l=>l.year===null).length;
  $("optionalKey").hidden=!state.uncertain;
  document.querySelector(".plan-key").hidden=!state.future;
  linesList();updateDetail();clearQuery();saveUrl();
  if(reset)fitView();
  else repaint();
}
function revise(values){
  if(values.year!==undefined)values.year=clamp(Number(values.year),2026,2040);
  Object.assign(state,values);redraw(false);
}
$("regions").innerHTML=["all",...areas].map(z=>`<button data-region="${z}">${z==="all"?"전국":regions[z].name}</button>`).join("");
$("search").addEventListener("input",search);
$("search").addEventListener("keydown",e=>{
  if(e.key==="Enter"&&!e.isComposing)$("searchResults").querySelector("button")?.click();
});
$("search").addEventListener("focus",()=>{if(mobile())showSheet(true)});
$("clearSearch").onclick=()=>{clearQuery();$("search").focus()};
$("showPanel").onclick=()=>{if(state.route||state.station)leaveSelection();showSheet(true)};
$("mobileFind").onclick=()=>{showSheet(true);$("search").focus()};
$("fold").onclick=()=>setFold(!document.body.classList.contains("folded"));
$("shade").onclick=$("sheetClose").onclick=()=>{showSheet(false);clearQuery()};
$("sort").onclick=()=>{sortMode=(sortMode+1)%3;linesList()};
$("prev").onclick=()=>revise({year:state.year-1});
$("next").onclick=()=>revise({year:state.year+1});
$("resetYear").onclick=()=>revise({year:2026});
$("year").addEventListener("input",e=>revise({year:e.target.value}));
for(const t of document.querySelectorAll("[data-year]"))t.onclick=()=>revise({year:t.dataset.year});
for(const k of types)$(k).onchange=()=>revise({[k]:$(k).checked});
$("restore").onclick=()=>revise({open:true,future:true,year:2040});
$("unfocus").onclick=()=>leaveSelection();
// The coordinates stay in SVG. Pan translates the sheet and zoom recomputes labels at a readable size.
const view={w:1,h:1,x:0,y:0,k:1,painted:1,boards:[],width:1,height:1};
const gestures=new Map();
let orientation=null;
let started=null,skipClick=false,renderTimer=0,hoverTimer=0;
const diagramOptions=(extra={})=>({zone:state.z,zoom:view.k,national:state.z==="all",mobile:mobile(),bilingual,selected:state.route,focus:state.station?.key,visible,year:state.year,future:state.future,...extra});
const viewCenter=()=>[view.w/2,view.h/2];
function fitView(){
  view.w=stage.clientWidth||1;view.h=stage.clientHeight||1;
  $("orient").hidden=state.z==="all";
  view.boards=arrangement(view.w,view.h,state.z,mobile(),orientation);
  view.width=view.w;
  view.height=Math.max(view.h,...view.boards.map(b=>b.y+b.h));
  view.k=1;view.x=0;view.y=0;
  if(state.station){
    const b=view.boards[0];
    centerStop(state.station,clamp(1.47/b.sx,1.62,8));
  }else if(state.route){
    const b=view.boards[0],pts=state.route.tracks.flatMap(t=>t.rounded.map(p=>ptAt(b,p)));
    const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),xs=Math.min(...x),xe=Math.max(...x),ys=Math.min(...y),ye=Math.max(...y);
    view.k=clamp(Math.min(view.w*.82/(xe-xs||1),view.h*.78/(ye-ys||1)),1,5);
    view.x=view.w/2-(xe+xs)*view.k/2;view.y=view.h/2-(ye+ys)*view.k/2;
    if(pts.length===1)centerStop(stations.get(state.route.zone+":"+state.route.paths[0][0]),view.k);
  }
  repaint();
}
function centerStop(s,k){
  const b=view.boards.find(b=>b.z===s.z),point=ptAt(b,maps[s.z].positions[s.n]);
  view.k=k;view.x=view.w/2-point[0]*view.k;view.y=view.h/2-point[1]*view.k;
}
function zoomMax(){return state.z==="all"?16:12}
function translate(){
  const padX=view.k>1?Math.min(100,view.w*.16):0,padY=view.k>1?Math.min(82,view.h*.2):0;
  view.x=clamp(view.x,view.w-view.width*view.k-padX,padX);
  view.y=clamp(view.y,view.h-view.height*view.k-padY,padY);
  drawing.style.transform=`translate3d(${round(view.x)}px,${round(view.y)}px,0) scale(${view.k/view.painted})`;
  $("percent").textContent=Math.round(view.k*100)+"%";
  $("minus").disabled=view.k<=1.001;
  $("plus").disabled=view.k>=zoomMax()-.001;
}
function hideTip(){clearTimeout(hoverTimer);$("tooltip").hidden=true}
function repaint(){
  clearTimeout(renderTimer);hideTip();
  const boards=view.boards.map(b=>zoomBoard(b,view.k)),empty=!visible.some(inArea);
  drawing.setAttribute("width",Math.ceil(view.width*view.k));
  drawing.setAttribute("height",Math.ceil(view.height*view.k));
  drawing.style.fontFamily=fontStack;
  drawing.setAttribute("aria-label",(regions[state.z]?.name||"전국")+" "+state.year+"년 도시·광역철도 노선도");
  drawing.innerHTML=empty?"":artwork(boards,diagramOptions());
  $("empty").hidden=!empty;
  view.painted=view.k;translate();
}
function magnify(k,at=viewCenter(),origin=at){
  hideTip();
  const start=view.k;
  view.k=clamp(k,1,zoomMax());
  view.x=at[0]-(origin[0]-view.x)*view.k/start;
  view.y=at[1]-(origin[1]-view.y)*view.k/start;
  translate();clearTimeout(renderTimer);
  renderTimer=setTimeout(repaint,100);
}
const localPoint=e=>{const a=stage.getBoundingClientRect();return [e.clientX-a.left,e.clientY-a.top]};
$("enToggle").onclick=()=>{
  bilingual=!bilingual;
  $("enToggle").setAttribute("aria-pressed",String(bilingual));
  repaint();
};
$("orient").onclick=()=>{orientation=!view.boards[0].rotated;fitView()};
$("plus").onclick=()=>magnify(view.k*1.36);
$("minus").onclick=()=>magnify(view.k/1.36);
$("fit").onclick=$("percent").onclick=()=>{
  view.k=1;view.x=0;view.y=0;repaint();
};
stage.addEventListener("wheel",e=>{
  e.preventDefault();
  if(!e.ctrlKey&&view.height>view.h+10&&view.k<=1){
    view.y-=e.deltaY*(e.deltaMode===1?24:1);translate();hideTip();
  }else magnify(view.k*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?20:1),-150,150)*(e.ctrlKey?.008:.00189)),localPoint(e));
},{passive:false});
stage.addEventListener("pointerdown",e=>{
  if(e.button!==0)return;
  hideTip();
  const p=localPoint(e);
  if(!gestures.size){skipClick=false;started=p}else skipClick=true;
  gestures.set(e.pointerId,p);
  if(e.pointerType==="touch"&&e.target.releasePointerCapture&&e.target.hasPointerCapture(e.pointerId))e.target.releasePointerCapture(e.pointerId);
});
window.addEventListener("pointermove",e=>{
  if(!gestures.has(e.pointerId))return;
  const p=localPoint(e),prev=gestures.get(e.pointerId);
  if(gestures.size===1&&!skipClick&&dist(started,p)<4)return;
  if(!stage.hasPointerCapture(e.pointerId)&&e.buttons){try{stage.setPointerCapture(e.pointerId)}catch{}}
  stage.classList.add("drag");skipClick=true;hideTip();
  if(gestures.size===1){
    view.x+=p[0]-prev[0];view.y+=p[1]-prev[1];translate();
  }else if(gestures.size===2){
    const other=[...gestures.values()].find(a=>a!==prev);
    const ratio=dist(p,other)/Math.max(10,dist(prev,other));
    magnify(view.k*ratio,mix(p,other,.5),mix(prev,other,.5));
  }
  gestures.set(e.pointerId,p);
});
function pointerDone(e){
  gestures.delete(e.pointerId);
  if(!gestures.size){stage.classList.remove("drag");started=null}
}
window.addEventListener("pointerup",pointerDone);
window.addEventListener("pointercancel",pointerDone);
window.addEventListener("blur",()=>{gestures.clear();stage.classList.remove("drag");hideTip()});
function showTip(el,p){
  const t=$("tooltip"),s=stations.get(el.dataset.station),l=lineById.get(el.dataset.route);
  if(!s&&!l)return;
  const dot=c=>`<i style="background:${c.color}"></i>`;
  const list=s?visibleAt(s):[l],cs=[...new Set(list.map(lineRoot))].map(dot).join("");
  t.innerHTML=`<b>${cs}${esc(s?stationName(s):titleOf(l))}</b><small>${esc(s?list.map(l=>l.name).join(" · "):phrase(l)+" · "+termini(l))}</small>`;
  t.hidden=false;
  t.style.left=clamp(p[0]+13,8,view.w-t.offsetWidth-8)+"px";
  t.style.top=(p[1]<t.offsetHeight+24?p[1]+18:p[1]-t.offsetHeight-12)+"px";
}
stage.addEventListener("pointermove",e=>{
  if(gestures.size||e.pointerType!=="mouse")return;
  hideTip();const el=e.target.closest("[data-station],[data-route]");
  if(el)hoverTimer=setTimeout(()=>showTip(el,localPoint(e)),230);
});
stage.addEventListener("pointerleave",hideTip);
document.addEventListener("click",e=>{
  if(stage.contains(e.target)&&skipClick){skipClick=false;return}
  const el=e.target.closest("[data-region],[data-route],[data-station],[data-action],[data-copy]");
  if(!el){
    if(stage.contains(e.target)&&(state.route||state.station))leaveSelection();
    return;
  }
  const d=el.dataset;
  if(d.region)goArea(d.region);
  if(d.route)pick(lineById.get(d.route),null);
  if(d.station)pick(null,stations.get(d.station));
  if(d.action==="unfocus")leaveSelection();
  if(d.action==="back")leaveSelection(true);
  if(d.copy)copyText(d.copy,"색상 "+d.copy+" 복사 완료",el);
});
const resize=new ResizeObserver(()=>{
  if(stage.clientWidth!==view.w||stage.clientHeight!==view.h)fitView();
});
mobileQuery.addEventListener("change",()=>{orientation=null;document.body.classList.remove("sheet-open","inspecting","folded");setFold(false);$("shade").hidden=true;fitView()});
const modal=$("modal");
function dialogPage(title,body){
  $("modalTitle").textContent=title;
  $("modalContent").innerHTML=body;$("modalContent").scrollTop=0;
  if(!modal.open)modal.showModal();
}
$("dismiss").onclick=()=>modal.close();
modal.addEventListener("click",e=>{
  if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
});
function action(name,desc,icon,id){
  return `<button class="action" id="${id}"><i class="spot">${svgIcon(icon)}</i><span><strong>${esc(name)}</strong><small>${esc(desc)}</small></span>${ic("right")}</button>`;
}
function timeline(){
  const pending=lines.filter(l=>inArea(l)&&l.year!==0);
  const years=[...new Set(pending.filter(l=>l.year).map(l=>l.year))].sort((a,b)=>a-b);
  if(pending.some(l=>l.year===null))years.push(null);
  const rows=years.map(y=>{
    const group=pending.filter(l=>l.year===y),title=y===null?"시기 미정":y+"년";
    const when=y===null?"":y>state.year?"기준 연도 이후":state.future?"표시 중":"";
    const cards=group.map(l=>entry(l,l.stage+" · "+termini(l))).join("");
    return `<section class="time-group"><button data-period="${y??"later"}"><strong>${title}</strong><span>${group.length}건</span><small>${when}</small>${ic("right")}</button>${cards}</section>`;
  }).join("");
  dialogPage((regions[state.z]?.name||"전국")+" 사업 일정",`<div class="readme"><p>연도를 누르면 그해까지의 계획을 노선도에 표시합니다. 노선을 누르면 경유지와 일정 근거를 확인할 수 있습니다.</p><p><small>개통 목표, 준공 목표, 사업기간 종료 연도 등이 포함됩니다. 시기가 정해지지 않은 사업은 맨 아래에 있습니다.</small></p></div>${rows}`);
}
$("schedule").onclick=timeline;
$("modalContent").addEventListener("click",e=>{
  const year=e.target.closest("[data-period]");
  if(e.target.closest("[data-route]"))modal.close();
  if(year){
    const k=year.dataset.period;
    modal.close();
    if(state.route||state.station)leaveSelection();
    if(k==="later")revise({uncertain:true});else revise({year:+k,future:true});
    showSheet(false);
  }
});
function describe(){
  const dated=lines.filter(l=>l.year).length,unknown=lines.filter(l=>l.year===null).length;
  const active=lines.length-dated-unknown;
  dialogPage("이용 안내 및 출처",action("노선별 색상표","HEX · 색상 근거 · Illustrator 견본","color","palette")+`<div class="readme">
    <h3>전국 6개 권역</h3>
    <p>권역명을 누르면 크게 열립니다. 휠이나 두 손가락으로 확대하고, 끌어서 이동하세요. 역을 누르면 연결 노선이, 노선을 누르면 정차역과 자료 출처가 열립니다.</p>
    <p>역 이름과 표지는 화면에 맞춰 표시합니다. 한·영 버튼을 누르면 공간에 맞춰 영문명을 함께 표시합니다. 전체 역명은 검색 또는 노선 상세에서 볼 수 있습니다. 역 사이 간격과 방향은 도식용입니다.</p>
    <h3>연도와 표시 기준</h3>
    <p><i class="sample solid"></i>운행 중인 ${active}개 노선은 모든 연도에 표시합니다. 같은 역에서 만나는 노선은 색 점을 묶었습니다. 선이 교차해도 역 기호가 없으면 환승하지 않습니다.</p>
    <p><i class="sample dash"></i>연도가 공개된 ${dated}개 구간은 기준 연도까지 누적합니다. 개통 목표와 전망, 준공 목표, 사업기간 종료 연도가 섞여 있습니다. 해당 기준은 각 노선에 표시했습니다.</p>
    <p><i class="sample dot"></i>시기 미정 ${unknown}개 구간은 연도와 관계없이 별도 표시합니다. 계획안, 추진 건의, 공사 중이지만 일정이 확정되지 않은 구간도 포함합니다.</p>
    <p>계획은 주요 경유지·가칭 역 기준이며 실제 역 위치, 환승 여부, 노선색 및 개통 시기는 바뀔 수 있습니다. 연장·분기와 정차 사업도 목록에서 한 항목으로 셉니다.</p>
    <p><small>자료 정리 기준 2026. 12. 27. · 2040년까지 공개 자료 기반 비교용 시안입니다. 실시간 운행 안내와 다를 수 있습니다.</small></p>
    <h3>자료 모음</h3>
    ${areas.map(z=>{const keys=[...new Set(lines.filter(l=>l.zone===z).flatMap(l=>l.sources))];return `<details><summary>${regions[z].name} · ${keys.length}건</summary>${refs(keys)}</details>`}).join("")}</div>`);
  $("palette").onclick=showPalette;
}
function showPalette(){
  const colors=lines.filter(l=>!l.parent||palette[l.id]);
  dialogPage("노선별 색상표",action("Illustrator 견본 저장","현재 표시 중인 노선의 RGB 색상 · ASE","download","saveAse")+`<div class="readme"><p><small>색상 코드를 누르면 복사됩니다. 지역별 수록색과 임시색을 구분했습니다. 연장 구간은 원 노선색을 따릅니다.</small></p></div>
    <div class="palette-list">${areas.map(z=>`<h3>${regions[z].name}</h3>`+colors.filter(l=>l.zone===z).map(l=>{
      const c=colorInfo(l);
      return `<div class="palette-row"><span>${esc(titleOf(l))}<small>${c.source?linkOut(c.text,c.source):c.text}</small></span>${codeButton(l)}</div>`;
    }).join("")).join("")}</div>
    <div class="readme"><h3>참고 자료</h3>${linkOut("서울시 노선별 색채 기준",seoulColors)}<br>${linkOut("국가기술표준원 색채 표준",kats)}</div>`);
  $("saveAse").onclick=downloadSwatches;
}
$("legendInfo").onclick=$("guide").onclick=describe;
// SVG keeps live text and circular arcs. No raster layer is used in the drawing.
const boardTitle=()=>(regions[state.z]?.name||"전국")+" 지하철 노선도";
const filename=ext=>boardTitle().replaceAll(" ","_")+"_"+state.year+"."+ext;
function artSize(z){
  if(state.uncertain&&z==="s")return [6500,5370];
  if(state.uncertain&&z==="b")return [3100,2080];
  return z==="all"?[7900,4530]:z==="s"?[5800,4823]:z==="j"?[2200,1060]:[2500,1570];
}
function exportDrawing(){
  const all=state.z==="all",size=artSize(state.z);
  const [width,height]=size;
  const boards=arrangement(width,height-170,state.z,false).map(b=>({...b,y:b.y+87,top:b.top+87}));
  // Compose the national vector page from the same full-detail regional drawings.
  // Shrinking a viewport must not discard labels in the downloadable artwork.
  const opts=diagramOptions({mobile:false,zoom:1,print:true,national:false});
  const body=boards.map(b=>{
    if(!all)return drawBoard(b,opts);
    const [w,h]=artSize(b.z);
    const master=arrangement(w,h-170,b.z,false)[0];
    const scale=Math.min(b.w/w,(b.h-b.head)/(h-170));
    const x=b.x+(b.w-w*scale)/2,y=b.y+b.head+(b.h-b.head-(h-170)*scale)/2;
    const title=regions[b.z].name;
    const tx=b.x+measure(title,29,800)/2,ty=b.y+b.head/2;
    return '<g id="title-'+b.z+'">'+svgText(tx,ty,title,29,800)+
      '<path d="M'+round(b.x+measure(title,29,800)+24)+' '+round(ty)+'H'+round(b.x+b.w)+'" stroke="#D7DFEC" stroke-width="1.7"/></g>'+
      '<g transform="translate('+round(x)+' '+round(y)+') scale('+scale.toFixed(7)+')">'+drawBoard(master,opts)+'</g>';
  }).join("");
  const legend=[state.open&&"실선  운행 중",state.future&&"이중선  개통 계획",state.uncertain&&"파선  시기 미정"].filter(Boolean).join("     /     ");
  const header=svgText(width*.5,47,boardTitle()+"  ·  "+state.year+"년",35,800);
  const footer=svgText(width*.5,height-42,legend+"       |       계획은 목표·전망·사업기간 기준으로 변경될 수 있습니다.       2026. 12. 27. 기준",21,540,faint);
  const content=`<svg xmlns="${svgNS}" xml:lang="ko" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${esc(fontStack)}">
    <title>${esc(boardTitle())} ${state.year}년</title>
    <rect width="${width}" height="${height}" fill="white"/>
    <g id="sheet-title">${header}${footer}</g>${body}</svg>`;
  const doc=new DOMParser().parseFromString(content,"image/svg+xml");
  if(doc.querySelector("parsererror"))throw Error("SVG 생성 오류");
  doc.querySelectorAll(".touch-line,[fill=transparent]").forEach(el=>el.remove());
  for(const b of doc.querySelectorAll("[data-zone]"))b.id="region-"+b.getAttribute("data-zone");
  let i=0;
  for(const g of doc.querySelectorAll("[data-route]"))g.id="line-"+g.getAttribute("data-route")+"-"+(++i);
  for(const labelNode of doc.querySelectorAll(".area-link path"))labelNode.remove();
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(doc.documentElement);
  return {image:new Blob([xml],{type:"image/svg+xml;charset=utf-8"}),width,height};
}
function download(blob,ext){
  const link=document.createElement("a"),url=URL.createObjectURL(blob);
  link.href=url;link.download=filename(ext);document.body.append(link);
  link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),40000);
}
async function saveFile(type){
  modal.close();
  if(!visible.some(inArea)){say("노선을 먼저 표시해 주세요.");return}
  try{
    const {image,width,height}=exportDrawing();
    if(type==="svg"){download(image,type);say("편집용 SVG를 저장했습니다.");return}
    say("고해상도 이미지를 만들고 있습니다.");
    const img=new Image(),url=URL.createObjectURL(image);
    try{
      img.src=url;await img.decode();
      const canvas=document.createElement("canvas");
      const ratio=Math.min(1,5400/width);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await new Promise(r=>canvas.toBlob(r,"image/png"));
      if(!blob)throw Error("PNG 생성 오류");
      download(blob,type);say("PNG를 저장했습니다.");
    }finally{URL.revokeObjectURL(url)}
  }catch(err){console.error(err);say("저장 중 오류가 발생했습니다. 다시 시도해 주세요.")}
}
function downloadSwatches(){
  const swatches=[...new Set(visible.filter(inArea).map(lineRoot))];
  if(!swatches.length){modal.close();say("표시할 노선을 선택해 주세요.");return}
  // Adobe Swatch Exchange 1.0, UTF-16BE names, RGB floats in big endian order.
  const bytes=[],push16=n=>bytes.push(n>>>8&255,n&255),push32=n=>{push16(n>>>16);push16(n)};
  function ascii(str){for(const c of str)bytes.push(c.charCodeAt(0))}
  ascii("ASEF");push16(1);push16(0);push32(swatches.length);
  for(const l of swatches){
    const label=regions[l.zone].name+" · "+l.name+" "+l.color;
    push16(1);push32(2+2*(label.length+1)+4+12+2);
    push16(label.length+1);for(let i=0;i<label.length;i++)push16(label.charCodeAt(i));push16(0);
    ascii("RGB ");
    const data=new DataView(new ArrayBuffer(12));
    for(let i=0;i<3;i++)data.setFloat32(4*i,parseInt(l.color.slice(1+2*i,3+2*i),16)/255,false);
    bytes.push(...new Uint8Array(data.buffer));push16(2);
  }
  download(new Blob([new Uint8Array(bytes)],{type:"application/octet-stream"}),"ase");
  modal.close();say(swatches.length+"개 노선의 색상 견본을 저장했습니다.");
}
$("save").onclick=()=>{
  dialogPage("노선도 저장",`<div class="readme"><p>${boardTitle()} · ${state.year}년<br><small>현재 표시 조건과 선택한 노선을 반영해 권역 전체를 저장합니다.</small></p></div>`+
    action("벡터 노선도 · SVG","Illustrator에서 선과 글자를 편집할 수 있습니다.","file","saveSvg")+
    action("고해상도 이미지 · PNG","이미지로 저장해 문서에 넣거나 공유합니다.","photo","savePng")+
    action("색상 견본 · ASE","Illustrator의 견본 라이브러리에서 불러올 수 있습니다.","color","saveAse"));
  $("saveSvg").onclick=()=>saveFile("svg");$("savePng").onclick=()=>saveFile("png");$("saveAse").onclick=downloadSwatches;
};
async function copyText(str,message,el){
  let ok=false;
  try{await navigator.clipboard.writeText(str);ok=true}catch{
    const field=document.createElement("textarea");field.value=str;field.style.position="fixed";field.style.opacity="0";
    (modal.open?modal:document.body).append(field);field.select();
    try{ok=document.execCommand("copy")}catch{}field.remove();
  }
  if(ok){
    if(el&&modal.open){
      const old=el.innerHTML;el.textContent="복사 완료";
      setTimeout(()=>el.innerHTML=old,1250);
    }else say(message);
  }else{
    dialogPage("직접 복사",`<label class="url-setting">아래 내용을 선택해 복사하세요.<input id="manual" readonly value="${esc(str)}"></label>`);
    $("manual").select();
  }
}
$("share").onclick=()=>{
  const url=new URL(location.protocol==="file:"?"https://luttechan.github.io/metro-2040/":location.origin+location.pathname);
  url.hash=hashFor();
  dialogPage("현재 노선도 공유",`<label class="url-setting">${boardTitle()} · ${state.year}년<br>선택한 권역, 연도, 표시 조건과 노선 또는 역을 공유합니다.<input type="text" id="shareUrl" readonly value="${esc(url.href)}"></label>`+
    action("링크 복사","이 화면으로 바로 열리는 주소를 복사합니다.","copy","copyLink"));
  $("shareUrl").onclick=e=>e.target.select();
  $("copyLink").onclick=e=>copyText(url.href,"링크를 복사했습니다.",e.currentTarget);
};
function fullState(active){
  document.body.classList.toggle("expanded",active);
  const name=active?"전체 화면 닫기":"전체 화면",b=$("fullscreen");
  b.innerHTML=ic(active?"exit":"full");b.setAttribute("aria-label",name);b.title=name;
}
$("fullscreen").onclick=async()=>{
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(document.body.classList.contains("expanded")){fullState(false);return}
  showSheet(false);fullState(true);
  try{await document.documentElement.requestFullscreen()}catch{}
};
document.addEventListener("fullscreenchange",()=>fullState(!!document.fullscreenElement));
window.addEventListener("keydown",e=>{
  if(modal.open||e.isComposing)return;
  if(e.key==="Escape"){
    if($("search").value){clearQuery();return}
    if(document.body.classList.contains("expanded")){fullState(false);return}
    if(document.body.classList.contains("sheet-open")){showSheet(false);return}
    if(state.route||state.station)leaveSelection();
    else $("search").blur();
    return;
  }
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches("input,textarea"))return;
  if(e.key==="/"){e.preventDefault();showSheet(true);$("search").focus();return}
  if(e.key==="+"||e.key==="=")magnify(view.k*1.36);
  if(e.key==="-")magnify(view.k/1.36);
  if(e.key==="0")$("fit").click();
  if(e.target===$("board")&&e.key.startsWith("Arrow")){
    e.preventDefault();
    view.x+=e.key==="ArrowLeft"?65:e.key==="ArrowRight"?-65:0;
    view.y+=e.key==="ArrowUp"?65:e.key==="ArrowDown"?-65:0;
    translate();
  }
});
window.addEventListener("hashchange",restoreUrl);
restoreUrl();
resize.observe(stage);
document.fonts.ready.then(()=>{textWidths.clear();repaint()});
