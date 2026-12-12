// Model millimetres. Rigid hypotheses only, no mutation or automatic assembly.
export const release='027.6.0-r1';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),dist=(a,b)=>norm(sub(a,b)),unit=a=>a.map(v=>v/norm(a)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
const valid=a=>a&&vec(a.positionMm)&&vec(a.axis)&&Math.abs(norm(a.axis)-1)<.001&&Number.isFinite(a.radiusMm)&&a.radiusMm>0;
const rotate=(R,p)=>R.map(r=>dot(r,p)),apply=(pose,p)=>rotate(pose.rotation,p).map((v,i)=>v+pose.translationMm[i]);
function frame(a,b,sign){
 const z=unit(a.axis).map(v=>sign*v),d=sub(b.positionMm,a.positionMm),y=cross(z,d);
 if(norm(y)<1||Math.abs(dot(z,d))>.25||Math.abs(dot(a.axis,b.axis))<.998)return null;
 return [cross(unit(y),z),unit(y),z]
}
export function ports(report){
 const m=report?.mounting,all=m?.circles??[],tips=m?.components?.candidates??[],holes=[];
 const circles=all.slice(0,512).filter(valid);
 for(let i=0;i<circles.length;i++){
  const a=circles[i];let mate=null,depth=Infinity;
  for(const b of circles){
   const d=sub(b.positionMm,a.positionMm),h=Math.abs(dot(d,a.axis));
   if(h<.2||h>8||h>=depth||Math.abs(a.radiusMm-b.radiusMm)>.05||Math.abs(dot(a.axis,b.axis))<.999||norm(cross(d,a.axis))>.05)continue;
   mate=b;depth=h
  }
  if(mate)holes.push({id:a.id,other:mate.id,positionMm:a.positionMm,axis:unit(sub(mate.positionMm,a.positionMm)),radiusMm:a.radiusMm,depthMm:depth})
 }
 const seats=tips.slice(0,128).filter(valid).map(({id,axis,positionMm,radiusMm})=>({id,axis,positionMm,radiusMm}));
 return {holes,seats,partial:all.length>512||tips.length>128||!!m?.components?.skipped?.length||circles.length!==all.length||seats.length!==tips.length}
}
function score(pose,holes,seats){
 const edges=[];
 for(const a of holes){
  const pos=apply(pose,a.positionMm),axis=rotate(pose.rotation,a.axis);
  for(const b of seats){
   const e=dist(pos,b.positionMm);
   if(e<=.5&&Math.abs(dot(axis,b.axis))>=.998)edges.push({from:a.id,to:b.id,other:a.other,errorMm:e,positionMm:b.positionMm,radiusDeltaMm:a.radiusMm-b.radiusMm})
  }
 }
 const used=new Set(),taken=new Set(),pairs=[];
 for(const e of edges.sort((a,b)=>a.errorMm-b.errorMm)){
  if(used.has(e.from)||used.has(e.other)||taken.has(e.to))continue;
  used.add(e.from);if(e.other!=null)used.add(e.other);taken.add(e.to);pairs.push(e)
 }
 const pts=pairs.map(p=>p.positionMm),independent=pts.length>=3&&pts.slice(2).some(p=>norm(cross(sub(pts[1],pts[0]),sub(p,pts[0])))>1);
 return {pairs,matched:pairs.length,independent,rmsMm:pairs.length?Math.sqrt(pairs.reduce((s,p)=>s+p.errorMm**2,0)/pairs.length):null}
}
export function solve(holes,seats){
 const out={status:'insufficient',hypotheses:0,comparisons:0,candidates:[],approval:false};
 if(holes.length>128||seats.length>64)return {...out,status:'budget'};
 if([holes,seats].some(a=>a.some(x=>!valid(x)||x.id==null)||new Set(a.map(x=>x.id)).size!==a.length))return {...out,status:'invalid'};
 if(holes.length<3||seats.length<3)return out;
 const best=out.candidates;
 outer:for(let i=0;i<holes.length;i++)for(let j=i+1;j<holes.length;j++){
  const a=holes[i],b=holes[j],f=frame(a,b,1);if(!f)continue;
  const length=dist(a.positionMm,b.positionMm);
  for(const u of seats)for(const v of seats){
   if(++out.comparisons>250000){out.truncated=true;break outer}
   if(u===v||Math.abs(dist(u.positionMm,v.positionMm)-length)>1)continue;
   for(const sign of [-1,1]){
    const g=frame(u,v,sign);if(!g)continue;
    if(out.hypotheses>=1500||(out.hypotheses+1)*holes.length*seats.length>1500000){out.truncated=true;break outer}
    out.hypotheses++;
    const R=[0,1,2].map(r=>[0,1,2].map(c=>g.reduce((s,w,k)=>s+w[r]*f[k][c],0)));
    const pose={rotation:R,translationMm:sub(u.positionMm,rotate(R,a.positionMm))},m=score(pose,holes,seats);
    if(!m.independent)continue;
    const dup=best.findIndex(x=>dist(x.translationMm,pose.translationMm)<.1&&x.rotation.every((row,k)=>dist(row,R[k])<.001));
    if(dup>=0){if(best[dup].matched>m.matched||best[dup].matched===m.matched&&best[dup].rmsMm<=m.rmsMm)continue;best.splice(dup,1)}
    best.push({...pose,...m});best.sort((x,y)=>y.matched-x.matched||x.rmsMm-y.rmsMm);if(best.length>4)best.pop()
   }
  }
 }
 const [a,b]=best;
 out.status=out.truncated?'budget':!a?'no-match':b&&a.matched===b.matched&&Math.abs(a.rmsMm-b.rmsMm)<.05?'ambiguous':'candidate';
 return out
}
function contacts(audit,matched){
 return (audit?.hits??[]).map((h,index)=>{
  const points=(h.segmentsMm??[]).flat().filter(vec);
  const local=points.length>0&&points.every(p=>matched.some(m=>dist(p,m.positionMm)<=4));
  return {index,samples:points.length,status:h.limitReached||h.localizationError||!points.length?'unresolved':local?'near-anchor-review':'interference-review',approval:false}
 })
}
const cache=new WeakMap();
export function assembly(records,poses={},audits={}){
 const src=records.board??records.single;
 const out={release,approval:false,physicalScaleVerified:false,variants:{},tolerancesMm:{alignment:.5,contactReview:4},limitations:['Paired rims and polygon seats are hypotheses','Greedy matching, bounded search, best four retained','No solid, insertion path or thread verification','Collision samples refer only to their audited pose']};
 if(!src)return {...out,status:'pending'};
 const a=ports(src);out.source=a;
 const probes=src.boreProbes?.rows??[];
 const blocked=new Set(probes.filter(x=>x.blocked>0).flatMap(x=>[x.from,x.to]));
 const usable=a.holes.filter(h=>!blocked.has(h.id)&&!blocked.has(h.other));
 out.excludedRimEnds=a.holes.length-usable.length;
 out.probesComplete=!!src.boreProbes&&!src.boreProbes.incomplete&&usable.length>0&&usable.every(h=>probes.some(p=>p.clear===9&&((p.from===h.id&&p.to===h.other)||(p.to===h.id&&p.from===h.other))));
 for(const key of ['case','repairCase']){
  const dst=records[key];if(!dst)continue;
  const b=ports(dst);let entry=cache.get(dst);
  if(!entry||entry.src!==src){entry={src,result:solve(usable,b.seats)};cache.set(dst,entry)}
  const v=out.variants[key]={...entry.result,seats:b.seats,partial:!!(!out.probesComplete||a.partial||b.partial||entry.result.truncated),auditedPoses:{},approval:false};
  for(const k of key==='case'?['initial','alternative']:['repair']){
   if(!poses[k])continue;
   const fit=score(poses[k],a.holes,b.seats),hits=contacts(audits[k],fit.pairs);
   v.auditedPoses[k]={fit,hits,auditStatus:audits[k]?.status??'missing',approval:false}
  }
 }
 out.status=records.case?'diagnostic':'single';
 out.compatibility=records.compatibility?.status==='incompatible'?'incompatible':'unverified';
 return out
}

// Short two-sided geometric probes between paired rims, independent of materials.
export function probeBores(T,root,report){
 const holes=ports(report).holes,seen=new Set(),rows=[],meshes=[],mat=new T.MeshBasicMaterial({side:T.DoubleSide});
 let visits=0,incomplete=false;
 try{
 root.updateWorldMatrix(true,true);
 root.traverse(m=>{
  if(!m.isMesh)return;
  if(m.isSkinnedMesh||m.isInstancedMesh||m.geometry?.morphAttributes?.position?.length||!m.geometry?.attributes?.position){incomplete=true;return}
  const proxy=new T.Mesh(m.geometry,mat);proxy.matrixWorld.copy(m.matrixWorld);
  const box=new T.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld);
  meshes.push({proxy,box,cost:Math.ceil((m.geometry.index?.count??m.geometry.attributes.position.count)/3)})
 });
 for(const a of holes){
  if(seen.has(a.id)||seen.has(a.other))continue;
  if(rows.length>=64){incomplete=true;break}
  seen.add(a.id);seen.add(a.other);
  const dir=new T.Vector3(...a.axis),u=dir.clone().cross(Math.abs(dir.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),v=dir.clone().cross(u);
  const row={from:a.id,to:a.other,clear:0,blocked:0,unknown:0,approval:false};rows.push(row);
  for(let i=0;i<9;i++){
   const angle=i*Math.PI/4,r=i?a.radiusMm*.55/1000:0;
   const start=new T.Vector3(...a.positionMm).multiplyScalar(.001).addScaledVector(dir,-.00005).addScaledVector(u,r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle));
   const ray=new T.Raycaster(start,dir,0,(a.depthMm+.1)/1000);
   const bounds=new T.Box3().setFromPoints([start,ray.ray.at(ray.far,new T.Vector3())]).expandByScalar(1e-8);
   let blocked=false,unknown=incomplete||!meshes.length;
   for(const m of meshes){
    if(!bounds.intersectsBox(m.box))continue;
    if(visits+m.cost>12000000){unknown=incomplete=true;break}
    visits+=m.cost;if(ray.intersectObject(m.proxy,false).length){blocked=true;break}
   }
   row[blocked?'blocked':unknown?'unknown':'clear']++
  }
 }
 return {rows,visits,incomplete,approval:false,scope:'9 local segment samples per paired rim, all static surfaces, no diameter guarantee'}
 }finally{mat.dispose()}
}
export function assemblyTests(T){
 const point=(x,y,i)=>({id:String(i),positionMm:[x,y,0],axis:[0,0,1],radiusMm:2});
 const a=[point(0,0,0),point(20,0,1),point(0,30,2),point(7,11,3)];
 const b=a.map(p=>({...p,positionMm:[5,p.positionMm[0]+2,p.positionMm[1]-8],axis:[1,0,0]}));
 const t=(name,pass)=>({name,pass:!!pass}),s=solve(a,b),p=s.candidates[0],quad=[point(0,0,0),point(10,0,1),point(0,10,2),point(10,10,3)];
 const rim={mounting:{circles:[a[0],{...a[0],id:'b',positionMm:[0,0,2]}]}};
 const mat=new T.MeshBasicMaterial(),mesh=new T.Mesh(new T.PlaneGeometry(.02,.02),mat);mesh.position.z=.001;
 const closed=probeBores(T,mesh,rim);mesh.position.z=.004;const open=probeBores(T,mesh,rim);mesh.geometry.dispose();mat.dispose();
 const audit={hits:[{segmentsMm:[[[5,2,-8],[5,2,-8.5]]]},{segmentsMm:[[[22,22,22],[30,30,30]]]},{limitReached:true}]};
 const hits=contacts(audit,p?.pairs??[]);
 return [t('rigid arbitrary orientation',p?.matched===4&&p.rmsMm<1e-7),t('proper rotation',p&&dot(cross(p.rotation[0],p.rotation[1]),p.rotation[2])>.9999),
 t('renamed points',solve(a.map(v=>({...v,mesh:'arbitrary'})),b).candidates[0]?.matched===4),
 t('no implicit scaling',solve(a,b.map(v=>({...v,positionMm:v.positionMm.map(x=>x*5)}))).status==='no-match'),
 t('ambiguous symmetry',solve(quad,quad).status==='ambiguous'),t('noncollinear requirement',solve([a[0],a[1],point(40,0,4)],b).status==='no-match'),
 t('insufficient data',solve([],b).status==='insufficient'),t('invalid coordinate',solve([...a,{...a[0],id:'z',positionMm:[NaN,0,0]}],b).status==='invalid'),
 t('bounded search',solve(Array(129).fill(a[0]),b).status==='budget'),t('unique IDs',solve([...a,a[0]],b).status==='invalid'),
 t('both rim ends',ports(rim).holes.length===2),t('blocked rims excluded',assembly({board:{...rim,boreProbes:closed}}).excludedRimEnds===2),t('clear rims retained',assembly({board:{...rim,boreProbes:open}}).probesComplete),t('blocked opening',closed.rows[0]?.blocked===9),t('clear opening',open.rows[0]?.clear===9),
 t('near anchor',hits[0].status==='near-anchor-review'),t('remote intersection',hits[1].status==='interference-review'),t('partial intersection',hits[2].status==='unresolved'),
 t('no automatic assembly',!s.approval&&!assembly({}).approval&&hits.every(v=>!v.approval))]
}
