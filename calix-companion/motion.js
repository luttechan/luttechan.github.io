import { clearTrails, motionAllowed, pulse, sweep } from "./light.js?v=sky6";

const one = selector => document.querySelector(selector);
const hot = "a[href],button,summary,[role=tab]";
const gallery = document.body.dataset.collection;
const motif = gallery === "episodes" ? "iris" : gallery ? "petals" : one(".intro") ? "daybreak" : "orbit";
const quiet = () => !motionAllowed() || navigator.connection?.saveData;
let changing = 0, visited = -5000;

function strip(el, theme, reverse = false, tag = "pass", ms = 610) {
  if (!el?.isConnected || quiet()) return;
  const box = el.getBoundingClientRect();
  if (box.bottom < 0 || box.y >= innerHeight || !box.width || !box.height) return;
  sweep(el, {
    x: box.x, y: Math.max(0,box.y), width: box.width, height: Math.min(92,box.height),
  }, theme, reverse, ms, tag);
}

function greet() {
  if (quiet() || performance.now() - visited < 450) return;
  visited = performance.now();
  const dialog = one("dialog[open]");
  if (dialog) return strip(dialog, "orbit");
  if (scrollY <= 8) {
    const head = one(".catalog-head") || one(".navline") || one(".mast > div");
    strip(head, motif, false, "pass", 710);
  } else {
    sweep(document.body, {x:0, y:0, width:innerWidth, height:76}, motif, false, 565);
  }
}

function end() {
  clearTrails();
  cancelAnimationFrame(changing);
}

function sparkle(btn, e, type) {
  const r = btn.getBoundingClientRect();
  if (!r.width || !r.height || r.bottom < 0 || r.top >= innerHeight) return;
  const inBounds = e.detail && e.clientX >= r.left && e.clientX <= r.right &&
    e.clientY >= r.top && e.clientY <= r.bottom;
  pulse(btn, type === "hover" ? {x:r.right-5, y:r.top+7} :
    inBounds ? {x:e.clientX, y:e.clientY} : {x:r.left+r.width/2, y:r.top+r.height/2}, type);
}

document.addEventListener("click", e => {
  if (quiet() || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof Element)) return;
  const btn = e.target.closest(hot);
  if (!btn || btn.matches(":disabled,[aria-disabled=true]") || btn.closest("[data-shield]")) return;
  const pin = btn.matches(".pin,[data-pin]");
  const tab = btn.matches("[data-actor],[data-choose],[data-screen],[data-story],[data-owner],[data-view],[data-series-choice]");
  sparkle(btn,e,pin ? btn.matches("[aria-pressed=true]") ? "return" : "complete" :
    btn.matches("[data-react]") ? "complete" : tab ? "pick" : "tap");
  if (!tab) return;
  cancelAnimationFrame(changing);
  changing = requestAnimationFrame(() => {
    if (quiet()) return;
    if (btn.dataset.actor) {
      const card = document.getElementById(btn.dataset.actor);
      strip(card, btn.dataset.actor === "lisette" ? "ribbon" : "petals", false, "leaf", 540);
    } else if (btn.matches("[data-screen],[data-owner],[data-story]")) {
      strip(one(btn.hasAttribute("data-screen") ? "[data-screen-preview]" : "[data-memory]"),
        "tide", false, "leaf", 570);
    } else if (btn.hasAttribute("data-choose")) {
      strip(btn.closest("dialog") || one(".navline"), "orbit", btn.dataset.choose === "cottage", "switch");
    } else {
      const list = one(".actor-file:not([hidden]) .slip-book:not([hidden]),.covers:not([hidden])");
      strip(list, "ribbon", false, "leaf", 450);
    }
  });
}, true);

let shimmer = -500;
function glint(e) {
  if (performance.now()-shimmer < 165 || (e.type === "pointerover" && (e.buttons || e.pointerType !== "mouse"))) return;
  if (!(e.target instanceof Element) || quiet()) return;
  const btn = e.target.closest(hot);
  if (!btn || btn.matches(":disabled") || (e.relatedTarget instanceof Node && btn.contains(e.relatedTarget)) ||
      (e.type === "focusin" && !btn.matches(":focus-visible")) ||
      !btn.matches(".navline a,.mast a,.mast button,.switch-pages a,.pick-person button,.pin,.cta,.story-start,[data-react]")) return;
  shimmer = performance.now();
  sparkle(btn, e, "hover");
}
document.addEventListener("focusin",glint);
document.addEventListener("pointerover",glint,{passive:true});
document.addEventListener("toggle",e=>{
  if (e.newState !== "open" || !(e.target instanceof HTMLDialogElement)) return;
  strip(e.target, e.target.id === "speech" ? "petals" : "iris",false,"open",495);
},true);
document.addEventListener("beforetoggle",e=>{
  if (e.newState !== "closed" || !(e.target instanceof HTMLDialogElement) || quiet()) return;
  const d=e.target, b=d.getBoundingClientRect();
  requestAnimationFrame(()=>{
    if (!quiet() && !d.open && !one("dialog[open]")) {
      sweep(document.body,{x:b.x,y:b.y,width:b.width,height:Math.min(b.height,74)},"iris",true,350,"fold");
    }
  });
},true);
const name = one("#now");
if (name) new MutationObserver(()=>{
  if (quiet() || !name.closest("dialog[open]")) return;
  const speaker = name.querySelector("strong");
  if (!speaker) return;
  const b = speaker.getBoundingClientRect();
  pulse(speaker, {x:b.right+8,y:b.top+5}, "hover");
}).observe(name, {childList:true});

addEventListener("pageshow",e=>{ if (e.persisted || visited < 0) greet(); });
addEventListener("pagehide",end);
addEventListener("resize",clearTrails);
addEventListener("beforeprint",end);
document.addEventListener("visibilitychange",()=>document.hidden?end():greet());
let paused=quiet();
document.addEventListener("calix-preview",()=>{
  const next=quiet();
  if (next) end();
  else if (paused) greet();
  paused=next;
});
if (document.readyState === "complete") greet();
