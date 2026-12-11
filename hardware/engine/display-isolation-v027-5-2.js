// UHEE V027.5.2 — strictly separated rendering and engineering copies.
// Object3D clones share immutable source geometry/textures. Only display transforms
// and private display materials may change. Never dispose shared resources from a clone.
export function makeAssembly(T,caseRoot,boardRoot,pose){
 const g=new T.Group(),c=new T.Group(),b=new T.Group(),mounted=new T.Group(),R=pose.rotation,p=pose.translationMm.map(x=>x/1000);
 c.name='Gehäuse';b.name='Mainboard';c.add(caseRoot.clone(true));
 mounted.matrixAutoUpdate=false;mounted.matrix.set(R[0][0],R[0][1],R[0][2],p[0],R[1][0],R[1][1],R[1][2],p[1],R[2][0],R[2][1],R[2][2],p[2],0,0,0,1);
 mounted.add(boardRoot.clone(true));b.add(mounted);g.add(c,b);g.updateMatrixWorld(true);return g;
}
export function snapshotEngineering(roots,poseMap,validation,audits){
 const matrices={};for(const [k,root] of Object.entries(roots)){const rows=[];root.traverse(o=>{rows.push([o.uuid,o.parent?.uuid??null,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray(),o.matrixAutoUpdate,o.matrix.toArray(),o.geometry?.uuid??null])});matrices[k]=rows}
 return JSON.stringify({matrices,poseMap,validation,audits});
}
export function screenDelta(T,camera,target,dx,dy,height){
 const distance=Math.max(camera.position.distanceTo(target),.00001),unit=2*distance*Math.tan(camera.fov*Math.PI/360)/Math.max(height,1);
 return new T.Vector3(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar(dx*unit).addScaledVector(new T.Vector3(0,1,0).applyQuaternion(camera.quaternion),-dy*unit);
}
export function rotateDisplay(T,part,camera,dx,dy){
 part.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(part,true);if(box.isEmpty())return;
 // display wrappers are direct children of an identity assembly group.
 const center=box.getCenter(new T.Vector3()),pivot=part.parent.worldToLocal(center.clone()),parentQ=part.parent.getWorldQuaternion(new T.Quaternion()).invert(),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion).applyQuaternion(parentQ),right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion).applyQuaternion(parentQ),q=new T.Quaternion().setFromAxisAngle(up,dx*.008).multiply(new T.Quaternion().setFromAxisAngle(right,dy*.008));
 part.position.sub(pivot).applyQuaternion(q).add(pivot);part.quaternion.premultiply(q);part.updateMatrixWorld(true);
}
export function summarizeRear(audit,board){
 if(!audit)return null;const hits=audit.hits??[],audio=hits.filter(h=>/^Audio_jacks/i.test(h.boardMesh)&&/steel.chassis.panels/i.test(h.caseMesh)),points=audio.flatMap(h=>(h.segmentsMm??[]).flat()),bounds=points.length?{minMm:[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))),maxMm:[0,1,2].map(i=>Math.max(...points.map(p=>p[i])))}:null;
 const port=audit.portAccess?.groups?.find(g=>g.name==='Audio'),ys=(port?.blockedPointsMm??[]).map(p=>p[1]),deltas=(audit.pcie?.slots??[]).map(s=>s.deltaYmm).filter(Number.isFinite),shield=board?.meshes?.filter(m=>/rear.io.shield/i.test(m.name)&&m.triangles===2&&Math.min(...m.sizeMm)<.01)??[];
 return {audio:{meshPairs:audio.length,segmentBoundsMm:bounds,blocked:port?.blocked??null,total:port?.total??null,blockedYRangeMm:ys.length?[Math.min(...ys),Math.max(...ys)]:null,diagnosis:'Sampled audio/steel intersections; edge interference suspected, exact aperture and safe cut not certified'},shield:{meshPairs:hits.filter(h=>/rear.io.shield/i.test(h.boardMesh)).length,flatFaceCandidates:shield.map(m=>({name:m.name,sizeMm:m.sizeMm,triangles:m.triangles})),diagnosis:'Flat face candidate may obscure ports; inspect actual triangles before altering'},standoffs:{meshPairs:hits.filter(h=>h.contactCandidate).length,verified:false},pcie:{covers:audit.pcie?.coverCandidates?.length??0,deltasMm:deltas,spreadMm:deltas.length?Math.max(...deltas)-Math.min(...deltas):null,diagnosis:'Uniform offset is not a bracket fit measurement; no translation authorized'},approval:false};
}
export function inspectGpuGeometry(report){
 const bracket=report.meshes.filter(m=>/bracket|i.?o.plate|slot.blech|slot.cover|backplate.*io/i.test(m.path+' '+m.name)),edge=report.meshes.filter(m=>/pcie|pci.express|edge.connector|gold.finger/i.test(m.path+' '+m.name));
 return {status:'unverified',asset:report.asset,sha256:report.sha256,sizeMm:report.geometry.sizeMm,meshCount:report.geometry.meshCount,bracketCandidates:bracket.map(m=>({name:m.name,path:m.path,minMm:m.minMm,maxMm:m.maxMm,sizeMm:m.sizeMm})),edgeCandidates:edge.map(m=>({name:m.name,path:m.path,minMm:m.minMm,maxMm:m.maxMm,sizeMm:m.sizeMm})),meshNames:report.meshes.map(m=>m.name),scaleVerified:false,approval:false,limitations:['Raw GLB metres assumed; physical scale not verified','Names and bounds are not mating anchors','No GPU mounting transform or bracket fit computed']};
}
export function runDisplayTests(T){
 const c=new T.Group(),b=new T.Group();b.position.set(1,2,3);c.updateMatrixWorld(true);b.updateMatrixWorld(true);const roots={case:c,board:b},pose={rotation:[[1,0,0],[0,1,0],[0,0,1]],translationMm:[12,20,30]},poses={initial:pose},v={initial:{approval:false}},a={initial:{hits:[{id:1}]}},before=snapshotEngineering(roots,poses,v,a),g=makeAssembly(T,c,b,pose);
 g.children[0].position.x+=.1;g.children[1].quaternion.setFromAxisAngle(new T.Vector3(0,1,0),.7);g.updateMatrixWorld(true);const after=snapshotEngineering(roots,poses,v,a),reset=makeAssembly(T,c,b,pose);
 return [{name:'display transform leaves engineering snapshot unchanged',pass:before===after},{name:'canonical roots never reparented',pass:!c.parent&&!b.parent},{name:'fresh display restores original position',pass:reset.children.every(x=>x.position.lengthSq()===0)&&reset.children[1].quaternion.w===1},{name:'display and audit assembly are independent',pass:g.children[1].uuid!==reset.children[1].uuid&&reset.children[1].children[0].matrix.elements[12]===.012}];
}
