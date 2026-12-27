"use strict";
// 각 노선의 고정점을 연결하고 정렬한 뒤, 일반역을 해당 구간의 길이에 따라 나눈다.
const maps={}, artboards={};
const dist = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp = (v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const eq=(a,b)=>dist(a,b)<0.05;
const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const turnCost=(a,b)=>(1-Math.cos(b-a))**1.45;
function options(a,b){
  const x=b[0]-a[0],y=b[1]-a[1],dx=Math.abs(x),dy=Math.abs(y),r=Math.min(dx,dy);
  if(r<.05||Math.abs(dx-dy)<.05)return [[b]];
  const u=r*Math.sign(x),v=r*Math.sign(y);
  return [[[a[0]+u,a[1]+v],b],[[b[0]-u,b[1]-v],b]];
}
// 시작/끝 방향을 함께 비교해 불필요한 굴절과 되돌아가는 선을 줄인다.
function octagonal(control){
  let states=[{cost:0,angle:null,pts:[control[0]],indices:[0]}];
  for(let i=1;i<control.length;i++){
    const a=control[i-1],b=control[i];
    if(eq(a,b)){for(const s of states)s.indices.push(s.pts.length-1);continue}
    states=options(a,b).map(candidate=>{
      let best;
      for(const s of states){
        let angle=s.angle,p=a,cost=s.cost;
        for(const next of candidate){
          let d=dir(p,next);
          if(angle!==null)cost+=turnCost(angle,d);
          p=next;angle=d;
        }
        if(!best||cost<best.cost)best={cost,angle,pts:s.pts.concat(candidate),indices:s.indices.concat(s.pts.length+candidate.length-1)};
      }
      return best;
    });
  }
  return states.sort((a,b)=>a.cost-b.cost)[0];
}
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
