"use strict";
// Exact circular fillets. Every corner has its own radius and tangent.
// A point with a station name (역=x,y) fixes its position. Intervening stops
// are set at equal travel distances along the line, including its arcs.
function routeCurve(points,radius) {
  const pts=cleanPoly(points),first=pts[0];
  const parts=[], samples=[first];
  let current=first,total=0;
  function straight(to) {
    const from=current,len=dist(current,to);
    if(len>.0001){
      parts.push({from,to,len,fromDist:total,at:t=>mix(from,to,t)});
      total+=len;samples.push(to);
    }
    current=to;
  }
  function circular(center,r,start,sweep) {
    const from=current,len=Math.abs(r*sweep);
    function at(t){const a=start+t*sweep;return [center[0]+Math.cos(a)*r,center[1]+Math.sin(a)*r]}
    const to=at(1);
    parts.push({from,to,center,r,start,sweep,len,fromDist:total,at});
    current=to;total+=len;
    const n=Math.ceil(Math.abs(sweep)*15);
    for(let i=1;i<=n;i++)samples.push(at(i/n));
  }
  // Each bend consumes a tangent on both adjacent straights. Two bends can
  // meet at exactly the same tangent, giving a clean S or a full U-turn.
  const turns=pts.map((p,i)=>{
    if(i===0||i===pts.length-1)return {length:0};
    const a=pts[i-1],b=pts[i+1];
    const incoming=dir(a,p),outgoing=dir(p,b);
    const angle=Math.atan2(Math.sin(outgoing-incoming),Math.cos(outgoing-incoming));
    if(Math.abs(angle)<.001||Math.abs(angle)>Math.PI-.001)return {length:0};
    const t=Math.tan(Math.abs(angle)/2);
    return {angle,t,incoming,length:(p.radius||radius)*t};
  });
  const consumption=pts.map((p,i)=>{
    if(!i)return 0;
    const need=turns[i-1].length+turns[i].length;
    return Math.min(1,dist(pts[i-1],p)/(need||1));
  });
  for(let i=1;i<pts.length-1;i++){
    const a=pts[i-1],p=pts[i];
    const {angle,incoming,t,length}=turns[i];
    if(!length){straight(p);continue}
    const tangent=length*Math.min(consumption[i],consumption[i+1]);
    const r=tangent/t;
    const before=mix(p,a,tangent/dist(a,p));
    const sign=Math.sign(angle);
    const center=[before[0]-Math.sin(incoming)*r*sign,before[1]+Math.cos(incoming)*r*sign];
    straight(before);
    circular(center,r,incoming-sign*Math.PI/2,angle);
  }
  straight(pts.at(-1));
  return finishCurve(pts,first,parts,samples,total);
}
function finishCurve(pts,first,parts,samples,total) {
  const geo={pts,parts,total,samples,first};
  geo.at=d=>{
    const part=parts.find(p=>d<=p.fromDist+p.len+.00001);
    return part?part.at(clamp((d-part.fromDist)/part.len,0,1)):pts.at(-1);
  };
  geo.find=(p,min=0)=>{
    let best=Infinity,loc=0;
    for(const part of parts){
      if(part.fromDist+part.len<min-.01)continue;
      let t=0;
      if(part.r){
        const a=dir(part.center,p)-part.start;
        t=Math.atan2(Math.sin(a),Math.cos(a))/part.sweep;
      }else{
        const [x,y]=part.from;
        t=((part.to[0]-x)*(p[0]-x)+(part.to[1]-y)*(p[1]-y))/(part.len**2);
      }
      t=clamp(t,0,1);
      const d=part.fromDist+part.len*t;
      const e=dist(part.at(t),p);
      if(d>=min-.01&&e<best){best=e;loc=d}
    }
    return loc;
  };
  geo.path=b=>{
    let d="M"+fmt(ptAt(b,first));
    for(const part of parts){
      d+=part.r?("A"+round(part.r*b.sx)+" "+round(part.r*b.sy)+" 0 0 "+(part.sweep>0?1:0)+" "):"L";
      d+=fmt(ptAt(b,part.to));
    }
    return d;
  };
  return geo;
}

// A complete service is drawn once. Openings, extensions and phases are intervals
// along that same centerline, including a cut IN a circular arc. No flattened paths.
function interval(curve,from,to){
  const sign=to>=from?1:-1,first=curve.at(from),parts=[],samples=[first],pts=[first];
  let total=0;
  for(const part of sign>0?curve.parts:[...curve.parts].reverse()){
    const u=clamp((from-part.fromDist)/part.len,0,1);
    const v=clamp((to-part.fromDist)/part.len,0,1);
    if(Math.abs(v-u)<1e-7)continue;
    const at=t=>part.at(u+(v-u)*t),len=part.len*Math.abs(v-u);
    const sub={from:at(0),to:at(1),len,fromDist:total,at};
    if(part.r)Object.assign(sub,{r:part.r,center:part.center,start:part.start+u*part.sweep,sweep:(v-u)*part.sweep});
    const n=part.r?Math.ceil(Math.abs(sub.sweep)*15):1;
    for(let i=1;i<=n;i++)samples.push(at(i/n));
    parts.push(sub);pts.push(sub.to);total+=len;
  }
  return finishCurve(pts,first,parts,samples,total);
}
function composeStroke(z,key,values,positions,settings,lookup,reserve){
  const path=[],span=[];
  for(const token of key.split("+")){
    const reversed=token.startsWith("-"),k=token.replace(/^-/,"");
    const [id,num]=k.split("/"),line=lineById.get(id);
    if(!line||line.zone!==z||lookup.has(k))throw Error("노선 정의 "+k);
    const stops=line.paths[+num||0];
    const piece=reversed?[...stops].reverse():stops;
    if(path.length&&path.at(-1)!==piece[0])throw Error("구간 접속 "+k);
    const index=Math.max(0,path.length-1);
    span.push({k,line,reversed,index,stops});
    path.push(...piece.slice(path.length?1:0));
  }
  const root=lineRoot(span[0].line);
  const {shape,stops}=makeDraft(values,key,path,positions,settings.radii?.[root.id]||settings.radius||18);
  const out=spreadStops(key,root,path,shape,stops);
  for(const pt of out.stops)reserve(pt.n,pt.p);
  for(const item of span){
    const {k,line,reversed,index,stops}=item;
    if(span.length===1&&!reversed){out.line=line;lookup.set(k,out);continue}
    const entries=out.stops.slice(index,index+stops.length);
    if(reversed)entries.reverse();
    const origin=entries[0].distance,last=entries.at(-1).distance;
    const segment=interval(shape,origin,last);
    const own=entries.map((s,i)=>({...s,distance:Math.abs(s.distance-origin),first:i===0,last:i===entries.length-1}));
    lookup.set(k,{key:k,line,shape:segment,stops:own,poly:segment.pts,rounded:segment.samples,length:segment.total});
  }
}
const boardsByRegion={};
function boardDesign(z,width,height,inkRoutes,plannedPins={},settings={}){
  boardsByRegion[z]={width,height,inkRoutes,plannedPins,settings};
}
function draftRoutes(){
  for(const [z,board] of Object.entries(boardsByRegion)){
    const {inkRoutes,plannedPins,width,height,settings}=board;
    artboards[z]=[width,height];
    const positions={},shared={},lookup=new Map();
    const local=lines.filter(l=>l.zone===z);
    maps[z]={positions,...settings};
    for(const l of local)for(const n of new Set(l.paths.flat()))shared[n]=(shared[n]||0)+1;
    const reserve=(n,p)=>{if(!positions[n])positions[n]=p};
    for(const [k,values] of Object.entries(inkRoutes)){
      composeStroke(z,k,values,positions,settings,lookup,reserve);
    }
    for(const [n,p] of Object.entries(plannedPins))reserve(n,p);
    for(const line of local){
      line.tracks=line.paths.map((path,i)=>{
        const k=line.id+(i?"/"+i:"");
        if(lookup.has(k))return lookup.get(k);
        if(line.year!==null&&line.year!==0&&line.paths.length===1&&path.length===1&&positions[path[0]]){
          return spreadStops(k,line,path,routeCurve([positions[path[0]]],0),[]);
        }
        if(line.year!==null)throw Error("직접 그린 선형 누락 "+k);
        const anchors=[];
        for(const [j,n] of path.entries()){
          if(positions[n]||!j||j===path.length-1||shared[n]>1){
            const p=positions[n];
            if(!p)throw Error("경유지 누락 "+k+"/"+n);
            anchors.push({i:j,p});reserve(n,p);
          }
        }
        const {pts}=octagonal(anchors.map(a=>a.p));
        const shape=routeCurve(pts,settings.proposalRadius||settings.radius||18);
        const track=spreadStops(k,line,path,shape,anchors);
        for(const pt of track.stops)reserve(pt.n,pt.p);
        return track;
      })
    }
  }
}
function makeDraft(src,key,path,positions,radius){
  const local=Object.create(positions);
  let pts=[],stops=[],last=-1;
  for(const token of names(src)){
    const [piece,r]=token.split("~");
    const pin=piece.includes("^"); // orthogonal projection onto an existing arc, leaves its curvature intact
    const [n,xy]=pin?piece.split("^"):piece.includes("=")?piece.split("="):piece.includes(",")?["",piece]:[piece,null];
    const p=xy?xy.split(",").map(Number):local[n]?.slice();
    if(r&&p)p.radius=Number(r);
    if(!p||p.length!==2||!p.every(Number.isFinite))throw Error("잘못된 좌표 "+key+" "+piece);
    if(n){
      const i=path.indexOf(n,last+1);
      if(i<0)throw Error("정거장 순서 "+key+" "+n+" "+last);
      if(!local[n])local[n]=p;
      last=i;stops.push({i,p});
    }
    if(!pin)pts.push(p);
  }
  return {shape:routeCurve(pts,radius),stops};
}
function spreadStops(k,line,path,shape,anchors){
  const points=new Map([[0,0],[path.length-1,shape.total]]);
  let last=0;
  for(const a of anchors){
    if(a.i===0||a.i===path.length-1)continue;
    const d=shape.find(a.p,last);
    points.set(a.i,d);
    last=d;
  }
  const keys=[...points.keys()].sort((a,b)=>a-b);
  const stops=path.map((n,i)=>{
    let v=points.get(i);
    if(v===undefined){
      const next=keys.findIndex(j=>j>i),a=keys[next-1],b=keys[next];
      v=points.get(a)+(points.get(b)-points.get(a))*(i-a)/(b-a);
    }
    const p=shape.at(v);
    return {n,p,distance:v,pinned:points.has(i),first:i===0,last:i===path.length-1};
  });
  return {key:k,line,shape,stops,poly:shape.pts,rounded:shape.samples,radius:18,length:shape.total};
}
