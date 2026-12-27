"use strict";
// 화면에는 RGB를 사용한다. 서울시 인쇄용 지정값은 별개로 보존한다.
const palette = {
  s1: ["004A85","seoul",[100,74,27,0],"2945C"],
  s2: ["00A23F","seoul",[87,0,100,0],"354C"],
  s3: ["ED6C00","seoul",[0,75,100,0],"1505C"],
  s4: ["009BCE","seoul",[80,18,10,0],"2995C"],
  s5: ["794698","seoul",[62,80,0,0],"2587C"],
  s6: ["7C4932","seoul",[53,80,100,30],"168C"],
  s7: ["6E7E31","seoul",[65,50,100,10],"5757C"],
  s8: ["D11D70","seoul",[10,100,25,0],"213C"],
  s9: ["A49D87","seoul",[42,36,47,0],"7536C"],
  sgj: ["6AC2B3","seoul",[58,0,36,0],"3248C"],
  ssb: ["ECA300","seoul",[6,43,97,0],"124C"],
  ssn: ["B81B30","seoul",[25,95,85,0],"711C"],
  si1: ["B4C7E7","seoul",[50,20,0,0],"278C"],
  sarex: ["0079AC","seoul",[100,55,30,0],"641C"],
  sui: ["BACC50","seoul",[34,6,100,0],"382C"],
  ssl: ["5E7DBB","seoul",[70,45,0,0],"2124C"],
  sug: ["F0831E","seoul",[10,65,100,0],"152C"],
  sev: ["44A436","seoul",[60,7,100,0],"368C"],
  si2: ["F4A462","seoul",[0,45,62,0],"714C"],
  sgp: ["957326","seoul",[48,56,100,5],"126C"],
  sgc: ["007A62","seoul",[97,49,78,10],"3298C"],
  sgg: ["0B318F","seoul",[100,97,45,0],"2738C"],
  ssh: ["5EAC41","seoul",[70,10,100,0],"361C"],
  b1: ["F06A00","busan-1"],
  b2: ["81BF48","busan-2"],
  b3: ["BB8C00","busan-3"],
  b4: ["217DCB","busan-4"],
  d1: ["D93F5C","daegu-1"],
  d2: ["00AA80","daegu-2"],
  d3: ["FFB100","daegu-3"],
  dgm: ["004A85","daegyeong"],
  be: ["004A85","donghae"],
  sga: ["AB087D","gtx-a"],
  sgb: ["234699","gtx-b"],
  sgt: ["306E5B","gtx-c"],
  c1: ["007448","daejeon-1"],
  g1: ["009088","gwangju-1"],
  by: ["59C3B8","yangsan"],
  c2: ["5FC0B9","daejeon-2"],
  g2: ["0471C3","gwangju-2"],
  bg: ["8652A1","busan-gimhae-lrt"],
  b5: ["D6406A","busan-sasang-hadan"],
  sdb: ["B21E36","dongbuk"],
  ssa: ["F04938","sinansan"]
};
const seoulColors="https://news.seoul.go.kr/culture/files/2025/05/68219503904018.57272657.pdf";
const kats="https://www.kats.go.kr/content.do?cmsid=85";
function colorInfo(line){
  const base=lineRoot(line);
  const entry=palette[line.id]||palette[base.id];
  if(!entry)return {text:"도식용 임시색",source:null};
  const [hex,ref,cmyk,pantone]=entry;
  const inherited=line!==base&&!palette[line.id];
  const standard=/^([bd][1-4]|[cg]1)$/.test(base.id);
  return {text:inherited?"기존 노선색":ref==="seoul"?"서울시 RGB":standard?"색채표준 sRGB":"한국철도도감 수록색",
    source:ref==="seoul"?seoulColors:"https://k-raildex.com/lines/line-"+ref+"/",
    cmyk,pantone,standard,hex};
}
for(const l of lines){
  if(palette[l.id])l.color="#"+palette[l.id][0];
  else if(l.parent)l.color=lineById.get(l.parent).color;
}
