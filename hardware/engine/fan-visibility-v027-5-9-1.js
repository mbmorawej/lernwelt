// V027.5.9.1: sampled fan visibility diagnostics, not airflow or clearance proof.
const fanPattern=/(?:fan|lüfter|luefter|ventilator).*?(?:blade|rotor|propeller)|(?:blade|rotor|propeller).*?(?:fan|lüfter|luefter|ventilator)/i;
const xrayPattern=/steel.chassis|motherboard.tray|psu.shroud|front.bezel/i;
const materialList=m=>Array.isArray(m)?m:[m];
const isOpaque=m=>m&&m.visible!==false&&!m.transparent&&(m.opacity??1)>=.99&&!m.alphaMap&&!m.alphaTest&&!m.map;
const name=m=>m.name||'(unnamed)';
export function inspectFanVisibility(T,root,{maxFans=12,grid=7}={}){
 root.updateMatrixWorld(true);const original=[],meshes=[],targets=[];root.traverse(m=>{if(m.isMesh&&m.geometry?.attributes.position){meshes.push(m);if(fanPattern.test(m.name)||/^(?:fan|lüfter|luefter|ventilator)(?:[_. -]?\d+)?$/i.test(m.name))targets.push(m)}});
 const base={version:'027.5.9.1-r1',method:'sampled static rays through fan blade mesh from both sides of thinnest AABB axis; not rendered pixels',status:targets.length?'sampled':'not-detected',fanCount:targets.length,omittedFans:Math.max(0,targets.length-maxFans),fans:[],approval:false,limitations:['Fan names select diagnostic targets, not proof of component semantics','AABB thin-axis is a view hypothesis; oblique fans may need other angles','Texture alpha and shader effects not evaluated; opaque classification conservative','No airflow, mounting or physical vent clearance proven','No source mesh or material modification']};
 if(!targets.length)return base;
 // Raycast private shallow clones with independent materials; original materials never changed.
 const clone=root.clone(true),copy=[];clone.updateMatrixWorld(true);clone.traverse(m=>{if(m.isMesh&&m.geometry?.attributes.position)copy.push(m)});
 if(copy.length!==meshes.length)return {...base,status:'unknown',error:'clone mismatch'};
 const lookup=new Map(copy.map((m,i)=>[m,i]));
 const eligible=copy.filter(m=>{for(let p=m;p;p=p.parent)if(p.visible===false)return false;return true});
 const bounds=new T.Box3().setFromObject(clone,true),size=bounds.getSize(new T.Vector3()),margin=Math.max(size.length()*.05,.01),ray=new T.Raycaster();
 const hitMat=h=>materialList(h.object.material)[h.face?.materialIndex??0];
 const normalHits=(origin,dir,objects)=>{ray.set(origin,dir);ray.near=0;ray.far=Infinity;return ray.intersectObjects(objects,false)};
 // Geometry-only target intersection: clone just its material to DoubleSide temporarily.
 for(const source of targets.slice(0,maxFans)){
  const index=meshes.indexOf(source),target=copy[index],box=new T.Box3().setFromObject(target,true),sz=box.getSize(new T.Vector3()).toArray(),center=box.getCenter(new T.Vector3()).toArray(),axis=sz.indexOf(Math.min(...sz)),plane=[0,1,2].filter(i=>i!==axis),sides=[];
  if(!eligible.includes(target)||sz.some(v=>!Number.isFinite(v)||v<=0)){base.fans.push({meshId:'mesh-'+index,name:name(source),status:'unknown',reason:'hidden-or-invalid-target'});continue}
  const saved=target.material,ds=materialList(saved).map(m=>{const n=m.clone();n.side=T.DoubleSide;return n});
  try{for(const sign of [-1,1]){
   const counts={sampled:0,geometryHit:0,normalTargetHit:0,clearNormal:0,opaqueBlocked:0,uncertainBlocked:0,cullingOnly:0,xrayClearCandidate:0},blockers=new Map();
   for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
    const u=(i+.5)/grid*2-1,v=(j+.5)/grid*2-1;if(u*u+v*v>.9)continue;counts.sampled++;
    const p=center.slice();p[plane[0]]+=u*sz[plane[0]]*.5;p[plane[1]]+=v*sz[plane[1]]*.5;p[axis]=sign>0?bounds.max.getComponent(axis)+margin:bounds.min.getComponent(axis)-margin;
    const origin=new T.Vector3(...p),dir=new T.Vector3();dir.setComponent(axis,-sign);
    target.material=Array.isArray(saved)?ds:ds[0];const geom=normalHits(origin,dir,[target])[0];target.material=saved;if(!geom)continue;counts.geometryHit++;
    const direct=normalHits(origin,dir,[target])[0];if(direct)counts.normalTargetHit++;
    const hits=normalHits(origin,dir,eligible.filter(m=>m!==target)).filter(h=>h.distance<geom.distance-1e-6&&hitMat(h)?.visible!==false);
    const opaque=hits.find(h=>isOpaque(hitMat(h))),unknown=hits.find(h=>!isOpaque(hitMat(h))&&(hitMat(h)?.opacity??1)>.25);
    if(opaque)counts.opaqueBlocked++;else if(unknown)counts.uncertainBlocked++;else if(!direct)counts.cullingOnly++;else counts.clearNormal++;
    if(direct&&!hits.some(h=>!xrayPattern.test(h.object.name)&&(isOpaque(hitMat(h))||(hitMat(h)?.opacity??1)>.25)))counts.xrayClearCandidate++;
    const h=opaque??unknown;if(h){const id='mesh-'+lookup.get(h.object);let b=blockers.get(id);if(!b){b={meshId:id,name:name(h.object),rays:0,opaqueRays:0};blockers.set(id,b)}b.rays++;if(opaque)b.opaqueRays++}
   }
   sides.push({direction:{axis:['X','Y','Z'][axis],sign},...counts,blockers:[...blockers.values()].sort((a,b)=>b.rays-a.rays)});
  }}finally{target.material=saved;ds.forEach(m=>m.dispose())}
  const blockers=[...new Set(sides.flatMap(s=>s.blockers.filter(b=>b.rays>0&&xrayPattern.test(b.name)).map(b=>b.meshId)))];
  base.fans.push({meshId:'mesh-'+index,name:name(source),status:'sampled',axisHypothesis:['X','Y','Z'][axis],sides,diagnosticBlockerIds:blockers,cullingCorrectionCandidate:sides.some(s=>s.cullingOnly>0&&s.opaqueBlocked===0&&s.uncertainBlocked===0),approval:false});
 }
 return base;
}
// Only display clones can be changed. Do not edit canonical materials or geometry.
// Proven unobstructed back-face candidates get local double sided rendering; opaque blockers
// stay opaque in normal mode. Fan inspection mode is an explicit, nonphysical visual aid.
export function applyFanDisplay(T,displayRoot,evidence,{inspection=false}={}){
 if(!displayRoot||!evidence?.fans?.length)return [];
 const byId=new Map();let i=0;displayRoot.traverse(m=>{if(m.isMesh&&m.geometry?.attributes.position)byId.set('mesh-'+i++,m)});
 const targets=new Map(evidence.fans.filter(f=>f.cullingCorrectionCandidate).map(f=>[f.meshId,f.name])),blockers=new Map(inspection?evidence.fans.flatMap(f=>f.sides?.flatMap(s=>s.blockers.filter(b=>f.diagnosticBlockerIds?.includes(b.meshId)).map(b=>[b.meshId,b.name]))??[]):[]),changes=[];
 for(const id of new Set([...targets.keys(),...blockers.keys()])){
  const mesh=byId.get(id);if(!mesh||name(mesh)!==(targets.get(id)??blockers.get(id)))continue;const original=mesh.material,clones=materialList(original).map(m=>{const n=m.clone();if(targets.has(id))n.side=T.DoubleSide;if(blockers.has(id)){n.transparent=true;n.opacity=.18;n.depthWrite=false}return n});
  mesh.material=Array.isArray(original)?clones:clones[0];changes.push({mesh,original,clones});
 }return changes;
}
export function runFanTests(T){
 const root=new T.Group(),mat=new T.MeshBasicMaterial({side:T.DoubleSide}),blade=new T.Mesh(new T.PlaneGeometry(.1,.1),mat);blade.name='Fan_blades';root.add(blade);
 const coverMat=new T.MeshBasicMaterial({side:T.DoubleSide}),cover=new T.Mesh(new T.PlaneGeometry(.12,.12),coverMat);cover.name='Steel_chassis_panels_1';cover.position.z=.01;root.add(cover);
 // blade thickness must be nonzero: use a thin box.
 blade.geometry.dispose();blade.geometry=new T.BoxGeometry(.1,.1,.002);
 const a=inspectFanVisibility(T,root),f=a.fans[0],pos=f.sides.find(s=>s.direction.sign===1),neg=f.sides.find(s=>s.direction.sign===-1),view=root.clone(true),changes=applyFanDisplay(T,view,a,{inspection:true});
 const tilted=new T.Group(),oneSide=new T.MeshBasicMaterial(),sheet=new T.Mesh(new T.PlaneGeometry(.1,.1),oneSide);sheet.name='Fan_blades';sheet.rotation.x=.06;tilted.add(sheet);const back=inspectFanVisibility(T,tilted),backView=tilted.clone(true),backChanges=applyFanDisplay(T,backView,back);const mismatched=root.clone(true);mismatched.children[1].name='Different mesh';const mismatch=applyFanDisplay(T,mismatched,a,{inspection:true});
 const t=(name,pass)=>({name,pass:!!pass}),tests=[t('fan selected',a.fanCount===1),t('opaque cover blocks one side',pos.opaqueBlocked===pos.geometryHit&&pos.geometryHit>0),t('opposite side clear',neg.clearNormal===neg.geometryHit&&neg.geometryHit>0),t('xray candidate separately counted',pos.xrayClearCandidate===pos.geometryHit),t('normal opaque cover preserved',applyFanDisplay(T,root.clone(true),a).length===0),t('inspection changes only blocker clone',changes.length===1&&changes[0].mesh.name===cover.name&&changes[0].mesh.material.opacity===.18),t('canonical material unchanged',cover.material===coverMat&&!coverMat.transparent&&coverMat.opacity===1),t('unknown unnamed model',inspectFanVisibility(T,new T.Group()).status==='not-detected'),t('unobstructed culled backface detected',back.fans[0]?.cullingCorrectionCandidate===true),t('backface material correction isolated',backChanges.length===1&&backChanges[0].mesh.material.side===T.DoubleSide&&sheet.material===oneSide&&oneSide.side!==T.DoubleSide),t('wrong mesh identity never changed',mismatch.length===0),t('no approval',!a.approval&&!f.approval)];
 [...changes,...backChanges,...mismatch].forEach(c=>c.clones.forEach(m=>m.dispose()));sheet.geometry.dispose();oneSide.dispose();root.traverse(m=>m.geometry?.dispose());mat.dispose();coverMat.dispose();return tests;
}
