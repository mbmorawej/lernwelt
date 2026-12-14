import {recheck} from './topology-v027-6-3.js';
import {sampleOverlap} from './clearance-v027-6-2.js';
// V027.6.3 – localized static triangle surface intersection audit; not solid penetration certification.
import {splitComponents} from './mounting-v027-4-4.js';
export async function inspectAssembly(caseRoot,boardRoot,T,validation){
 const {MeshBVH}=await import('https://esm.sh/three-mesh-bvh@0.8.3?deps=three@0.170.0');
 const skipped=[],collect=(root,side)=>{const a=[];let serial=0;root.updateWorldMatrix(true,true);root.traverse(o=>{if(!o.isMesh)return;const meshId=serial++;if(o.isSkinnedMesh||o.isInstancedMesh||o.geometry?.morphAttributes?.position?.length||!o.geometry?.attributes?.position){skipped.push(side+':'+o.name);return}const g=o.geometry.clone();g.clearGroups();g.setDrawRange(0,Infinity);g.computeBoundingBox();a.push({meshId,o,g,box:g.boundingBox.clone().applyMatrix4(o.matrixWorld),tree:null})});return a};
 const ca=collect(caseRoot,'case'),bo=collect(boardRoot,'board');let tested=0,broad=0;const hits=[],errors=[];try{
 for(const a of ca)for(const b of bo){broad++;if(!a.box.intersectsBox(b.box))continue;tested++;try{if(!a.tree)a.tree=new MeshBVH(a.g,{indirect:true});if(!b.tree){b.tree=new MeshBVH(b.g,{indirect:true});b.g.boundsTree=b.tree}const m=a.o.matrixWorld.clone().invert().multiply(b.o.matrixWorld);if(a.tree.intersectsGeometry(b.g,m)){
 const contactCandidate=/standoff/i.test(a.o.name)&&/printed.circuit.board|pcb/i.test(b.o.name);
 const box=a.box.clone().intersect(b.box),segments=[],parallelRegions=[],line=new T.Line3(),na=new T.Vector3(),nb=new T.Vector3();const cap=contactCandidate?20000:1024;let properCrossings=0,sampled=0,limitReached=false,localizationError=null;
 try{a.tree.bvhcast(b.tree,m,{intersectsTriangles:(t1,t2)=>{
  t1.getNormal(na);t2.getNormal(nb);const parallel=Math.abs(na.dot(nb))>1-1e-10;
  if(!t1.intersectsTriangle(t2,parallel?null:line,true))return false;
  sampled++;
  if(!parallel){
   const worldTri=t=>[t.a,t.b,t.c].map(p=>p.clone().applyMatrix4(a.o.matrixWorld));
   const A=worldTri(t1),B=worldTri(t2);
   const crosses=(u,v)=>{const plane=new T.Plane().setFromCoplanarPoints(...u),ds=v.map(p=>plane.distanceToPoint(p));return Math.min(...ds)<-1e-5&&Math.max(...ds)>1e-5};
   if(line.start.clone().applyMatrix4(a.o.matrixWorld).distanceTo(line.end.clone().applyMatrix4(a.o.matrixWorld))>1e-5&&crosses(A,B)&&crosses(B,A))properCrossings++
  }
  if(parallel){const p=new T.Box3().setFromPoints([t1.a,t1.b,t1.c].map(v=>v.clone().applyMatrix4(a.o.matrixWorld)));const q=new T.Box3().setFromPoints([t2.a,t2.b,t2.c].map(v=>v.clone().applyMatrix4(a.o.matrixWorld)));const overlap=p.intersect(q);if(!overlap.isEmpty()&&parallelRegions.length<24)parallelRegions.push({minMm:overlap.min.toArray().map(x=>x*1000),maxMm:overlap.max.toArray().map(x=>x*1000)})}
  else if(segments.length<(contactCandidate?1500:160))segments.push([line.start,line.end].map(v=>v.clone().applyMatrix4(a.o.matrixWorld).toArray().map(x=>x*1000)));
  if(sampled>=cap){limitReached=true;return true}return false;
 }})}catch(err){localizationError=err.message}
 const classification=contactCandidate?'mount-contact-candidate':/rear.io.shield/i.test(b.o.name)?'shield-contact-or-overlap':'possible-interference';
 let overlap;
 try{overlap=hits.length<128?sampleOverlap(T,a,b,box):{status:'budget',approval:false}}catch{overlap={status:'unknown',approval:false}}
 hits.push({caseId:a.meshId,boardId:b.meshId,overlap,cap,caseMesh:a.o.name,boardMesh:b.o.name,contactCandidate,classification,segmentsMm:segments,parallelRegionsMm:parallelRegions,overlapBoundsMm:{minMm:box.min.toArray().map(x=>x*1000),maxMm:box.max.toArray().map(x=>x*1000)},properCrossings,crossingToleranceMm:.01,sampledTrianglePairs:sampled,limitReached,localizationError,verifiedContact:false})
 }}catch(e){errors.push({caseMesh:a.o.name,boardMesh:b.o.name,error:e.message})}}
 const io=validation?.rules?.find(r=>r.id==='rear-io-plane'),rear=ca.find(a=>/steel.chassis.panels_2$/i.test(a.o.name));let aperture={status:'unknown'};
 if(io?.shieldBoundsMm&&rear){try{if(!rear.tree)rear.tree=new MeshBVH(rear.g,{indirect:true});const plane=io.rearPlaneMm/1000,sz=rear.box.getSize(new T.Vector3()),axis=[sz.x,sz.y,sz.z].indexOf(Math.min(sz.x,sz.y,sz.z)),uv=[0,1,2].filter(i=>i!==axis),lo=io.shieldBoundsMm.minMm.map(v=>v/1000),hi=io.shieldBoundsMm.maxMm.map(v=>v/1000),inv=rear.o.matrixWorld.clone().invert(),blocked=[];let total=0;for(let i=0;i<8;i++)for(let j=0;j<20;j++){const pos=new T.Vector3();pos.setComponent(axis,plane-.01);pos.setComponent(uv[0],lo[uv[0]]+(hi[uv[0]]-lo[uv[0]])*(i+.5)/8);pos.setComponent(uv[1],lo[uv[1]]+(hi[uv[1]]-lo[uv[1]])*(j+.5)/20);const d=new T.Vector3().setComponent(axis,1),ray=new T.Ray(pos,d).applyMatrix4(inv),h=rear.tree.raycastFirst(ray,T.DoubleSide);total++;if(h){const world=h.point.clone().applyMatrix4(rear.o.matrixWorld);if(Math.abs(world.getComponent(axis)-plane)<.001)blocked.push(world.toArray().map(v=>v*1000))}}aperture={status:'sampled-only',total,blocked:blocked.length,blockedPointsMm:blocked,mesh:rear.o.name,limitations:'Samples one rear panel mesh, not all obstacles or exact aperture boundary'} }catch(e){aperture={status:'error',message:e.message}}}
 let portAccess={status:'unknown',groups:[]},pcie={status:'unknown',coverCandidates:[],slots:[]};
 if(io?.shieldBoundsMm&&rear){try{
 const sz=rear.box.getSize(new T.Vector3()),axis=[sz.x,sz.y,sz.z].indexOf(Math.min(sz.x,sz.y,sz.z)),uv=[0,1,2].filter(i=>i!==axis),plane=io.rearPlaneMm/1000;
 const panels=ca.filter(a=>/steel.chassis.panels/i.test(a.o.name));
 for(const a of panels){if(!a.tree)a.tree=new MeshBVH(a.g,{indirect:true});a.inv=a.o.matrixWorld.clone().invert()}
 const groups=new Map();
 for(const b of bo){let key=/^Audio_jacks/i.test(b.o.name)?'Audio':/^LAN_jack/i.test(b.o.name)?'LAN':/^Antenna_connectors/i.test(b.o.name)?'Antenne / Taster':/^Rear_IO_port_shells/i.test(b.o.name)?'Weitere I/O-Portgehäuse':null;if(!key)continue;if(!groups.has(key))groups.set(key,b.box.clone());else groups.get(key).union(b.box)}
 for(const [name,box] of groups){let blocked=0,total=0;const points=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++){const pos=new T.Vector3();pos.setComponent(axis,plane-.006);pos.setComponent(uv[0],box.min.getComponent(uv[0])+(box.max.getComponent(uv[0])-box.min.getComponent(uv[0]))*(i+.5)/8);pos.setComponent(uv[1],box.min.getComponent(uv[1])+(box.max.getComponent(uv[1])-box.min.getComponent(uv[1]))*(j+.5)/8);const dir=new T.Vector3().setComponent(axis,1);total++;let hitPoint=null;
 for(const a of panels){const ray=new T.Ray(pos.clone(),dir.clone()).applyMatrix4(a.inv);const hs=a.tree.raycast(ray,T.DoubleSide);for(const h of hs){const p=h.point.clone().applyMatrix4(a.o.matrixWorld);if(Math.abs(p.getComponent(axis)-plane)<=.002){hitPoint=p;break}}if(hitPoint)break}
 if(hitPoint){blocked++;points.push(hitPoint.toArray().map(x=>x*1000))}}
 portAccess.groups.push({name,total,blocked,blockedPointsMm:points,boundsMm:{minMm:box.min.toArray().map(x=>x*1000),maxMm:box.max.toArray().map(x=>x*1000)}})}
 portAccess.status=groups.size?'projected-group-samples':'unknown';portAccess.limitations='Samples projected connector group bounding boxes against named steel panels within 2 mm of rear plane. Not individual socket aperture or plug insertion verification.';
 // Detect individual covers from connected mesh islands; fixed Y-up layout only.
 if(axis===2){for(const a of ca.filter(a=>/expansion.slot.covers/i.test(a.o.name))){const p=a.g.attributes.position,idx=a.g.index;if(p.count>100000)continue;const vertices=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(a.o.matrixWorld).toArray().map(x=>x*1000)),indices=Array.from({length:idx?.count??p.count},(_,i)=>idx?idx.getX(i):i);for(const island of splitComponents(vertices,indices)){const bb=new T.Box3().setFromPoints(island.map(p=>new T.Vector3(...p))),size=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3());if(size.x>=60&&size.y>=5&&size.y<=24&&size.z<=15&&!pcie.coverCandidates.some(c=>Math.abs(c.centerMm[1]-center.y)<.8))pcie.coverCandidates.push({mesh:a.o.name,centerMm:center.toArray(),sizeMm:size.toArray(),minMm:bb.min.toArray(),maxMm:bb.max.toArray()})}}
 pcie.coverCandidates.sort((a,b)=>b.centerMm[1]-a.centerMm[1]);const rule=validation?.rules?.find(r=>r.id==='pcie');for(const center of rule?.slotCentersMm??[]){const c=pcie.coverCandidates.reduce((best,p)=>!best||Math.abs(p.centerMm[1]-center[1])<Math.abs(best.centerMm[1]-center[1])?p:best,null);pcie.slots.push({centerMm:center,nearestCoverMm:c?.centerMm??null,deltaYmm:c?center[1]-c.centerMm[1]:null})}pcie.status=pcie.coverCandidates.length?'cover-center-candidates':'unknown';pcie.limitations='Y-up rear-Z case only; cover centers are not open bracket apertures. Vertical difference does not certify PCIe bracket fit or insertion.'}
 }catch(e){portAccess.error=e.message;pcie.error=e.message}}
 let topology;try{topology=recheck(T,MeshBVH,caseRoot,boardRoot,hits)}catch(e){topology={status:'error',error:e.message,approval:false}}
 const contactCandidates=hits.filter(h=>h.contactCandidate).length;return {topology,version:'027.6.3',contactCandidates,needsReview:hits.length-contactCandidates,status:errors.length||skipped.length?'incomplete':hits.length?'surface-intersections-found':'no-surface-intersections-detected',broadPairs:broad,testedPairs:tested,hits,skipped,errors,aperture,portAccess,pcie,approval:false,limitations:['Static triangle surfaces only; coplanar contact may be intentional','No enclosed-solid containment, penetration depth, or insertion-path test','No automatic mechanical approval','Intersection segments are sampled; parallel triangle overlap boxes are approximate, not exact intersection polygons','Names classify contact candidates only, not verified acceptable contact']};
 }finally{for(const a of [...ca,...bo])a.g.dispose()}
}
