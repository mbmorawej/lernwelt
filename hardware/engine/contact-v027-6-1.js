// Signed geometric evidence in model millimetres. No model or material edits.
export const release='027.6.1-r1';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mul=(a,k)=>a.map(x=>x*k);
const len=a=>Math.hypot(...a),rot=(r,a)=>r.map(x=>dot(x,a)),vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
const apply=(pose,p)=>rot(pose.rotation,p).map((x,i)=>x+pose.translationMm[i]);
function side(meshes,p,n,t){
 let plus=0,minus=0;
 for(const m of meshes??[]){
  if(!vec(m.centerMm))continue;
  const x=dot(sub(m.centerMm,p),n);
  if(x>t)plus++;if(x< -t)minus++
 }
 const total=plus+minus;
 return {plus,minus,sign:total>=3&&Math.max(plus,minus)>=.75*total?Math.sign(plus-minus):0}
}
function classify(pose,pairs,holes,board,dst){
 const out={approval:false,state:'unknown',matched:pairs.length};
 if(pairs.length<3||!pose?.rotation||!vec(pose.translationMm))return out;
 const rims=pairs.map(p=>holes.get(p.from));
 if(rims.some(x=>!x))return out;
 const h=rims[0],n=h.axis,world=rot(pose.rotation,n),seat=pairs[0].positionMm;
 if(!vec(world)||Math.abs(len(world)-1)>.001||rims.some((r,i)=>dot(r.axis,n)<.999||Math.abs(r.depthMm-h.depthMm)>.1||Math.abs(dot(sub(r.positionMm,h.positionMm),n))>.1||Math.abs(dot(sub(pairs[i].positionMm,seat),world))>.1))return out;
 const mid=sub(h.positionMm,mul(n,-h.depthMm/2)),component=side(board.meshes,mid,n,h.depthMm/2+.1),interior=side(dst.meshes,seat,world,1);
 const offsets=rims.map((r,i)=>dot(sub(apply(pose,r.positionMm),pairs[i].positionMm),world));
 const residual=Math.max(...offsets.map(Math.abs));
 // A support body should terminate at the seat and continue away from the interior.
 const supports=new Set();
 for(const m of dst.meshes??[]){
  if(!vec(m.minMm)||!vec(m.maxMm))continue;
  const center=m.minMm.map((x,i)=>(x+m.maxMm[i])/2),half=dot(sub(m.maxMm,m.minMm),world.map(Math.abs))/2;
  const d=dot(sub(center,seat),world)*interior.sign;
  if(!interior.sign||Math.abs(d+half)>.08||d-half>-.3)continue;
  for(const [i,p] of pairs.entries())if(p.positionMm.every((x,j)=>x>=m.minMm[j]-.08&&x<=m.maxMm[j]+.08))supports.add(i)
 }
 Object.assign(out,{component,interior,thicknessMm:h.depthMm,supports:supports.size,normal:world,originMm:seat,maxPlaneErrorMm:residual});
 if(!component.sign||!interior.sign||supports.size!==pairs.length)return out;
 out.state=component.sign!==interior.sign?'outward':component.sign<0?'opposite-rim':residual>.08?'offset':'supported';
 return out
}
function pairReview(hit,fit,direction){
 const pts=(hit.segmentsMm??[]).flat().filter(vec);
 const near=pts.length>0&&pts.every(p=>fit.pairs.some(q=>len(sub(p,q.positionMm))<=4));
 const box=hit.overlapBoundsMm;
 let planeBandMm=null;
 if(direction.normal&&vec(box?.minMm)&&vec(box?.maxMm)){
  const center=box.minMm.map((x,i)=>(x+box.maxMm[i])/2);
  planeBandMm=Math.abs(dot(sub(center,direction.originMm),direction.normal))+dot(sub(box.maxMm,box.minMm),direction.normal.map(Math.abs))/2
 }
 const incomplete=!!(hit.limitReached||hit.localizationError);
 const state=hit.properCrossings>0?'crossing':direction.state==='supported'&&near&&planeBandMm!==null&&planeBandMm<=.05&&!hit.localizationError?'support-contact-candidate':!incomplete&&hit.sampledTrianglePairs>0&&hit.parallelRegionsMm?.length===hit.sampledTrianglePairs?'coplanar-review':'unresolved';
 return {state,planeBandMm,near,incomplete,properCrossings:hit.properCrossings??null,approval:false}
}
function paths(face,depth){
 const ports=face?.ports??[];
 const rows=ports.map((p,i)=>{
  const samples=p.samples??[],rays=depth?.ports?.[i]?.samples??[];
  let blocked=0,clear=0,unknown=0;
  samples.forEach((s,j)=>{
   const q=rays[j];
   if(!q||!vec(q.originMm)||!vec(s.originMm)||len(sub(q.originMm,s.originMm))>.001||!Array.isArray(q.hits)||!('steel' in s)||!('shield' in s))unknown++;
   else if(s.steel!=null||s.shield!=null||q.hits.length)blocked++;else clear++
  });
  return {index:i,clear,blocked,unknown,approval:false}
 });
 return {rows,clear:rows.reduce((s,x)=>s+x.clear,0),total:rows.reduce((s,x)=>s+x.clear+x.blocked+x.unknown,0),approval:false}
}
export function review(engine,records,poses,audits,shield){
 const holes=new Map((engine.source?.holes??[]).map(h=>[h.id,h]));
 const variants={};
 for(const [key,v] of Object.entries(engine.variants)){
  const check=(p,pairs)=>classify(p,pairs,holes,records.board,records[key]);
  const rows=v.candidates.map(p=>check(p,p.pairs));
  const full=rows.map((r,i)=>({...r,index:i})).filter(r=>r.matched===v.seats.length);
  const ok=full.filter(r=>r.state==='supported');
  const preferred=!v.partial&&engine.compatibility!=='incompatible'&&ok.length===1&&!full.some(r=>r.state==='unknown')?ok[0].index:null;
  const audited={};
  for(const [k,a] of Object.entries(v.auditedPoses)){
   const direction=check(poses[k],a.fit.pairs);
   audited[k]={direction,pairs:(audits[k]?.hits??[]).map((h,index)=>({index,...pairReview(h,a.fit,direction)})),approval:false}
  }
  variants[key]={rows,preferred,audited,approval:false}
 }
 return {release,variants,rear:{before:paths(shield?.before,shield?.depthBefore),after:paths(shield?.after,shield?.depthAfter),afterPairs:shield?.collisionAfter?.hits?.length??null},approval:false,limitations:['Mesh-center majority and support bounds are estimates','Only retained poses compared','Surface crossings do not measure solid penetration','Local port rays do not certify plug clearance']}
}

export function contactTests(){
 const t=(name,pass)=>({name,pass:!!pass});
 const centers=z=>[0,1,2].map(x=>({centerMm:[x,0,z]}));
 const board={meshes:centers(4)},dst={meshes:[...centers(10),{centerMm:[1,1,-1],minMm:[-1,-1,-2],maxMm:[5,5,0]}]};
 const pairs=[[0,0,0],[4,0,0],[0,4,0]].map((positionMm,from)=>({positionMm,from}));
 const holes=new Map(pairs.map(p=>[p.from,{axis:[0,0,1],positionMm:p.positionMm,depthMm:1.6}]));
 const pose={rotation:[[1,0,0],[0,1,0],[0,0,1]],translationMm:[0,0,0]};
 const check=(p=pose,b=board,d=dst)=>classify(p,pairs,holes,b,d),r=check();
 const hit={segmentsMm:[[[0,0,0],[1,0,0]]],overlapBoundsMm:{minMm:[0,0,0],maxMm:[4,4,0]},properCrossings:0};
 const sample={originMm:[0,0,0],steel:null,shield:null},port=s=>({ports:[{samples:[s]}]}),path=hits=>paths(port(sample),port({...sample,hits}));
 return [t('contact side inferred',r.state==='supported'),t('support bounds required',check(pose,board,{meshes:centers(10)}).state==='unknown'),
 t('outward rejected',check(pose,{meshes:centers(-5)}).state==='outward'),
 t('offset detected',check({...pose,translationMm:[0,0,.2]}).state==='offset'),
 t('balanced sides unresolved',check(pose,{meshes:[...centers(5),...centers(-5)]}).state==='unknown'),
 t('opposite rim rejected',check(pose,{meshes:centers(-5)},{meshes:[...centers(-4),{centerMm:[1,1,1],minMm:[-1,-1,0],maxMm:[5,5,2]}]}).state==='opposite-rim'),
 t('local support candidate',pairReview(hit,{pairs},r).state==='support-contact-candidate'),
 t('strict crossing overrides proximity',pairReview({...hit,properCrossings:1},{pairs},r).state==='crossing'),
 t('partial retained',pairReview({...hit,limitReached:true},{pairs},r).incomplete),
 t('missing sample unresolved',pairReview({},{pairs},r).state==='unresolved'),
 t('clear through layers',path([]).clear===1),t('deep obstruction',path([{}]).clear===0),
 t('unmatched rays',paths(port(sample),port({...sample,originMm:[2,0,0],hits:[]})).rows[0].unknown===1),
 t('no contact approval',!r.approval&&!pairReview(hit,{pairs},r).approval)]
}