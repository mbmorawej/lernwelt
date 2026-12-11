// UHEE V027.5.3 — evidence-bound geometry calibration, not fit-to-case.
export function calibrateScale(report,references,{relativeTolerance=.02}={}){
 if(!report?.sha256||!Array.isArray(report.geometry?.sizeMm)||report.geometry.sizeMm.length!==3)throw Error('Modellidentität oder Abmessungen fehlen');
 if(!Array.isArray(references)||!references.length||references.length>3)throw Error('1–3 Referenzen erforderlich');
 if(!Number.isFinite(relativeTolerance)||relativeTolerance<=0||relativeTolerance>.05)throw Error('Ungültige Toleranz');
 const axes=new Set(),rows=references.map(r=>{
  if(!Number.isInteger(r.axis)||r.axis<0||r.axis>2||axes.has(r.axis))throw Error('Achsen müssen eindeutig sein');axes.add(r.axis);
  const raw=report.geometry.sizeMm[r.axis],mm=Number(r.mm),source=String(r.source??'').trim();
  if(!Number.isFinite(raw)||raw<=0||!Number.isFinite(mm)||mm<=0||source.length<5)throw Error('Positive Referenzabmessung und Quelle erforderlich');
  return {axis:r.axis,rawMm:raw,referenceMm:mm,source,kind:r.kind==='hypothesis'?'hypothesis':'user-reference-unverified',factor:mm/raw};
 });
 const factor=rows.reduce((s,r)=>s+r.factor,0)/rows.length;
 if(!Number.isFinite(factor)||factor<1e-6||factor>1e6)throw Error('Maßstabsfaktor außerhalb des Prüfbereichs');
 const errors=rows.map(r=>Math.abs(r.rawMm*factor-r.referenceMm)/r.referenceMm);
 const consistent=errors.every(e=>e<=relativeTolerance);
 return {version:'027.5.3',asset:report.asset,sourceHash:report.sha256,sourceSizeMm:[...report.geometry.sizeMm],references:rows,relativeTolerance,maxRelativeError:Math.max(...errors),factor,derivedSizeMm:report.geometry.sizeMm.map(x=>x*factor),status:!consistent?'inconsistent':rows.some(r=>r.kind==='hypothesis')?'unit-hypothesis':rows.length<2?'single-reference':'consistent-user-references',canPreview:consistent,scaleVerified:false,approval:false,limitations:['Uniform scale only; no fit-to-case','User references not independently verified','Reference must describe the same overall model bounding box','No electrical or mating approval']};
}
export function geometryCandidates(report){
 const raw=report.geometry.sizeMm,axes=[0,1,2].sort((a,b)=>raw[a]-raw[b]),[thin,mid,long]=axes;
 return {axes:{thin,mid,long},meshCandidates:report.meshes.map(m=>{const s=m.sizeMm,ordered=[...s].sort((a,b)=>a-b),thinRatio=ordered[0]/Math.max(ordered[2],1e-9),elongation=ordered[2]/Math.max(ordered[1],1e-9),tags=[];if(thinRatio<.05)tags.push('thin-surface');if(elongation>3)tags.push('elongated');if(s[long]<raw[long]*.12&&s[mid]>raw[mid]*.45)tags.push('transverse-end-candidate');return {name:m.name,path:m.path,sizeMm:s,minMm:m.minMm,maxMm:m.maxMm,tags,verified:false}}),approval:false,method:'Shape ratios only; no semantic classification or connector anchors'};
}
export function inspectRearObstruction(T,assembly,validation){
 const io=validation?.rules?.find(r=>r.id==='rear-io-plane');if(!io?.shieldBoundsMm||!Number.isFinite(io.rearPlaneMm))return {status:'unknown',reason:'Rear plane unavailable',approval:false};
 const caseRoot=assembly.children[0],boardRoot=assembly.children[1],plane=io.rearPlaneMm/1000;assembly.updateMatrixWorld(true);
 // Case-specific guard: this rear plane lies on -Z, as confirmed by named chassis planar mesh.
 const steel=[],shield=[],ports=[];caseRoot.traverse(o=>{if(o.isMesh&&/steel.chassis.panels/i.test(o.name))steel.push(o)});boardRoot.traverse(o=>{if(!o.isMesh)return;if(/rear.io.shield/i.test(o.name))shield.push(o);if(/^Audio_jacks_[245678]$/i.test(o.name))ports.push(o)});
 if(!steel.length||!shield.length||!ports.length)return {status:'unknown',reason:'Named mesh evidence incomplete',approval:false};
 const planar=steel.some(o=>{const b=new T.Box3().setFromObject(o,true),s=b.getSize(new T.Vector3());return s.z<.00005&&Math.abs(b.getCenter(new T.Vector3()).z-plane)<.0001});
 const boardBounds=new T.Box3().setFromObject(boardRoot,true);if(!planar||boardBounds.max.z<=plane+.05)return {status:'unknown',reason:'Rear -Z orientation not confirmed',approval:false};
 const ray=new T.Raycaster(),direction=new T.Vector3(0,0,1),p=new T.Vector3(),out=[];
 function hit(meshes,origin){let best=null;for(const o of meshes){const materials=[].concat(o.material||[]),original=materials.map(m=>m.side); // temporarily clone materials to avoid modifying shared source
 const old=o.material,clones=materials.map(m=>{const c=m.clone();c.side=T.DoubleSide;return c});o.material=Array.isArray(old)?clones:clones[0];try{ray.set(origin,direction);ray.near=0;ray.far=.025;for(const h of ray.intersectObject(o,false)){if(Math.abs(h.point.z-plane)>.002)continue;if(!best||h.distance<best.distance)best={mesh:o.name,distance:h.distance,pointMm:h.point.toArray().map(x=>x*1000)}}}finally{o.material=old;clones.forEach(m=>m.dispose())}}return best}
 for(const o of ports){const b=new T.Box3().setFromObject(o,true),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),samples=[];for(const [dx,dy] of [[0,0],[-.2,0],[.2,0],[0,-.2],[0,.2]]){p.set(c.x+dx*s.x,c.y+dy*s.y,plane-.01);samples.push({originMm:p.toArray().map(x=>x*1000),steel:hit(steel,p),shield:hit(shield,p)})}out.push({mesh:o.name,centerMm:c.toArray().map(x=>x*1000),steelBlocked:samples.filter(x=>x.steel).length,shieldBlocked:samples.filter(x=>x.shield).length,samples})}
 return {status:'sampled',rearPlaneMm:io.rearPlaneMm,ports:out,approval:false,limitations:['Five projected points per audio mesh; not plug insertion or exact opening','Shield and steel tested separately; intersections within 2 mm of rear plane','No geometry cut or physical certification']};
}
export function runCalibrationTests(){
 const r={asset:'fixture',sha256:'test',geometry:{sizeMm:[3100,13200,27500]},meshes:[]},ref=(axis,mm,kind='reference')=>({axis,mm,source:'fixture reference',kind}),a=calibrateScale(r,[ref(0,31),ref(2,275)]),b=calibrateScale(r,[ref(0,31),ref(2,500)]),h=calibrateScale(r,[ref(2,275,'hypothesis')]);let rejected=false;try{calibrateScale(r,[ref(0,0)])}catch{rejected=true}let duplicate=false;try{calibrateScale(r,[ref(0,31),ref(0,31)])}catch{duplicate=true}
 return [{name:'uniform reference calibration',pass:a.factor===.01&&a.canPreview&&a.derivedSizeMm[2]===275},{name:'inconsistent references blocked',pass:!b.canPreview&&b.status==='inconsistent'},{name:'hypothesis never verified',pass:h.status==='unit-hypothesis'&&!h.scaleVerified&&!h.approval},{name:'invalid reference rejected',pass:rejected},{name:'duplicate axis rejected',pass:duplicate},{name:'raw dimensions unchanged',pass:r.geometry.sizeMm[2]===27500}];
}
