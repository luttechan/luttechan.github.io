"use strict";
// 각 노선의 고정점을 연결하고 정렬한 뒤, 일반역을 해당 구간의 길이에 따라 나눈다.
const maps={}, artboards={};
const dist = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp = (v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const eq=(a,b)=>dist(a,b)<0.05;
const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const turnCost=(a,b)=>(1-Math.cos(b-a))**1.45;
function cleanPoly(pts){
  const result=[];
  for(const p of pts){
    if(result.length&&eq(result.at(-1),p))continue;
    if(result.length>1&&turnCost(dir(result.at(-2),result.at(-1)),dir(result.at(-1),p))<.0001) result.pop();
    result.push(p);
  }
  return result;
}
const lineById = new Map(lines.map(l=>[l.id,l]));
const lineRoot=l=>l.parent?lineRoot(lineById.get(l.parent)):l;
