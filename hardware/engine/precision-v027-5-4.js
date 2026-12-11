// UHEE V027.5.4 — localized, hash-bound experimental shield aperture variant.
export const release='027.5.4-r1';
export const boardHash='b21d4ca8391b6ab35c024aa3aa128461dd7d75daf271f5a0d39ed71cc3a67938';
export const caseHash='3c3c94cd948f91285110e57324067c7f827efa278b2f210ea8cae137e282bde7';
const audioNames=[2,4,5,6,7,8].map(n=>'Audio_jacks_'+n);
export function appendCalibrationEvent(history,key,action,result,at=new Date().toISOString()){
 if(!['evaluate','discard'].includes(action)||!result||!key)throw Error('Kalibrierungsnachweis fehlt');
 return [...history,{sequence:history.length+1,release,key,action,at,result:JSON.parse(JSON.stringify(result))}];
}
export function designAudioApertures(board,c,rear){
 if(board?.sha256!==boardHash||c?.sha256!==caseHash)throw Error('Nur geprüfte Modellidentitäten unterstützt');
 if(rear?.status!=='sampled'||!audioNames.every(n=>rear.ports?.some(p=>p.mesh===n&&p.steelBlocked===0&&p.shieldBlocked===5&&p.samples?.every(s=>s.shield?.mesh==='Rear_IO_shield_2'))))throw Error('Erwarteter Shield-Nachweis fehlt');
 const face=board.meshes.find(m=>m.name==='Rear_IO_shield_2');
 if(!face||face.triangles!==2||face.vertices!==4||face.sizeMm[2]>.001||Math.abs(face.sizeMm[0]-158.75)>.01||Math.abs(face.sizeMm[1]-44.45)>.01)throw Error('Shield-Topologie stimmt nicht');
 const holes=audioNames.map(name=>{const m=board.meshes.find(x=>x.name===name);if(!m||Math.abs(m.sizeMm[0]-m.sizeMm[1])>.05||Math.abs(m.sizeMm[0]-8)>.05||m.minMm[2]>face.minMm[2]+.01||m.maxMm[2]<face.minMm[2]-.01)throw Error('Audio-Hülle nicht bestätigt: '+name);return {mesh:name,centerMm:[m.centerMm[0],m.centerMm[1]],radiusMm:Math.max(m.sizeMm[0],m.sizeMm[1])/2+.1,clearanceAssumptionMm:.1}});
 for(let i=0;i<holes.length;i++){const h=holes[i],r=h.radiusMm,[x,y]=h.centerMm;if(x-r<=face.minMm[0]||x+r>=face.maxMm[0]||y-r<=face.minMm[1]||y+r>=face.maxMm[1])throw Error('Öffnung außerhalb Shield');for(let j=0;j<i;j++){const q=holes[j];if(Math.hypot(x-q.centerMm[0],y-q.centerMm[1])<=r+q.radiusMm)throw Error('Öffnungen überlappen')}}
 return {release,boardHash,caseHash,face:face.name,minMm:face.minMm,maxMm:face.maxMm,holes,status:'diagnostic-envelope-variant',approval:false,limitations:['Only six audio envelope apertures; not connector bore or plug clearance','0.1 mm clearance is experimental, not manufacturer tolerance','Other ports, chassis rim, shield side walls, physical fit remain open']};
}
export function createShieldVariant(T,source,design){
 const clone=source.clone(true);clone.updateMatrixWorld(true);const matches=[];clone.traverse(o=>{if(o.isMesh&&o.name===design.face)matches.push(o)});if(matches.length!==1)throw Error('Shield mesh nicht eindeutig');
 const mesh=matches[0],g=mesh.geometry,p=g.attributes.position,idx=g.index;
 if(p.count!==4||(idx?.count??p.count)!==6)throw Error('Shield source topology mismatch');
 const verts=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000));
 const [lo,hi]=[design.minMm,design.maxMm],z=lo[2],near=(a,b)=>Math.abs(a-b)<.01;
 if(!verts.every(v=>near(v.z,z)&&(near(v.x,lo[0])||near(v.x,hi[0]))&&(near(v.y,lo[1])||near(v.y,hi[1])))||new Set(verts.map(v=>[Math.abs(v.x-lo[0])<.01?0:1,Math.abs(v.y-lo[1])<.01?0:1].join(','))).size!==4)throw Error('Shield ist kein erwartetes Rechteck');
 let area=0,sign=0;for(let i=0;i<6;i+=3){const [a,b,c]=[0,1,2].map(j=>verts[idx?idx.getX(i+j):i+j]);const cross=b.clone().sub(a).cross(c.clone().sub(a));if(!sign)sign=Math.sign(cross.z);if(Math.sign(cross.z)!==sign)throw Error('Uneinheitliche Quellnormalen');area+=Math.abs(cross.z)/2}
 if(Math.abs(area-(hi[0]-lo[0])*(hi[1]-lo[1]))>.1)throw Error('Shield Fläche stimmt nicht');
 const V=(x,y)=>new T.Vector2(x,y),outer=[V(lo[0],lo[1]),V(hi[0],lo[1]),V(hi[0],hi[1]),V(lo[0],hi[1])],holes=design.holes.map(h=>Array.from({length:64},(_,i)=>V(h.centerMm[0]+h.radiusMm*Math.cos(-i*Math.PI/32),h.centerMm[1]+h.radiusMm*Math.sin(-i*Math.PI/32))));
 const triangles=T.ShapeUtils.triangulateShape(outer,holes),flat=outer.concat(...holes),inverse=mesh.matrixWorld.clone().invert(),positions=[],uv=[],indices=[];let newArea=0;
 for(const v of flat){positions.push(...new T.Vector3(v.x/1000,v.y/1000,z/1000).applyMatrix4(inverse).toArray());uv.push((v.x-lo[0])/(hi[0]-lo[0]),(v.y-lo[1])/(hi[1]-lo[1]))}
 for(const tri of triangles){let [a,b,c]=tri;const cross=(flat[b].x-flat[a].x)*(flat[c].y-flat[a].y)-(flat[b].y-flat[a].y)*(flat[c].x-flat[a].x);if(Math.sign(cross)!==sign)[b,c]=[c,b];indices.push(a,b,c);newArea+=Math.abs(cross)/2}
 const expected=area-design.holes.reduce((s,h)=>s+32*h.radiusMm**2*Math.sin(Math.PI/32),0);if(Math.abs(newArea-expected)>.01)throw Error('Triangulation area mismatch');
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingBox();mesh.geometry=geometry;clone.updateMatrixWorld(true);
 return {root:clone,geometry,metrics:{sourceAreaMm2:area,newAreaMm2:newArea,removedAreaMm2:area-newArea,triangles:triangles.length,holes:design.holes.length,approval:false}};
}
export function gpuFeatureEvidence(report,board,scale=.01){
 if(!report?.geometry||!board?.meshes||!Number.isFinite(scale)||scale<=0)return null;
 const dims=report.geometry.sizeMm,axes=[0,1,2].sort((a,b)=>dims[a]-dims[b]),[thin,mid,long]=axes,extent=report.geometry;
 const candidates=report.meshes.map(m=>{const s=m.sizeMm.map(x=>x*scale),center=m.centerMm??m.minMm.map((x,i)=>(x+m.maxMm[i])/2),tags=[];
 if(s[thin]<=3&&s[mid]<=10&&s[long]>=40&&s[long]<=100&&Math.abs(center[mid]-extent.centerMm[mid])>dims[mid]*.3)tags.push('edge-strip-candidate');
 if(s[long]<=25&&s[mid]>=60&&Math.abs(center[long]-extent.centerMm[long])>dims[long]*.35)tags.push('bracket-end-candidate');
 return {name:m.name,sizeMm:s,centerMm:center.map(x=>x*scale),tags,verified:false}}).filter(x=>x.tags.length);
 const slot=board.meshes.find(m=>m.name==='PCIe_x16_slot_1_2');
 return {scaleHypothesis:scale,candidates,slotBoundsMm:slot?.sizeMm??null,reference:'https://pcisig.com/PCIExpress/Spec/CEM/CardElectromechanical_6.0.1',status:'unverified',approval:false,limitations:['Bounding-box candidate comparison only, not edge-finger or bracket datum measurement','No verified product-specific reference; no installation transform']};
}
export function runPrecisionTests(T){
 const f={factor:.01,approval:false},h=appendCalibrationEvent([], 'gpu','evaluate',f,'fixture'),d=appendCalibrationEvent(h,'gpu','discard',f,'fixture');let fail=false;try{designAudioApertures({}, {}, {})}catch{fail=true}
 const root=new T.Group(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.02,0,0,.02,.02,0,0,.02,0],3));g.setIndex([0,1,2,0,2,3]);const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));m.name='Rear_IO_shield_2';root.add(m);const design={face:m.name,minMm:[0,0,0],maxMm:[20,20,0],holes:[{centerMm:[10,10],radiusMm:4.1}]};const variant=createShieldVariant(T,root,design),ray=new T.Raycaster(new T.Vector3(.01,.01,-.01),new T.Vector3(0,0,1));const originalHit=ray.intersectObject(root,true).length>0,variantHit=ray.intersectObject(variant.root,true).length>0;ray.set(new T.Vector3(.001,.001,-.01),new T.Vector3(0,0,1));const rimHit=ray.intersectObject(variant.root,true).length>0;const same=m.geometry===g;variant.geometry.dispose();g.dispose();m.material.dispose();
 return [{name:'discard retains evaluated calibration',pass:d.length===2&&d[0].result.factor===.01&&d[1].action==='discard'&&h.length===1},{name:'unknown asset repair rejected',pass:fail},{name:'diagnostic aperture opens center ray',pass:originalHit&&!variantHit},{name:'shield rim preserved',pass:rimHit},{name:'source geometry unchanged',pass:same},{name:'diagnostic variant never approves',pass:variant.metrics.approval===false}];
}

export function inspectOtherRearGroups(T,assembly,validation){
 const rule=validation?.rules?.find(r=>r.id==='rear-io-plane');if(!Number.isFinite(rule?.rearPlaneMm))return {status:'unknown',approval:false};
 const plane=rule.rearPlaneMm/1000,groups=new Map(),steel=[],shield=[];assembly.updateMatrixWorld(true);
 assembly.children[0].traverse(o=>{if(o.isMesh&&/steel.chassis.panels/i.test(o.name))steel.push(o)});
 assembly.children[1].traverse(o=>{if(!o.isMesh)return;if(/rear.io.shield/i.test(o.name))shield.push(o);const key=/^LAN_jack_[12]$/i.test(o.name)?'LAN':/^Antenna_connectors_and_button/i.test(o.name)?'Antenne / Taster':/^Rear_IO_port_shells/i.test(o.name)?'Weitere I/O-Gehäuse':null;if(!key)return;const b=new T.Box3().setFromObject(o,true);if(groups.has(key))groups.get(key).union(b);else groups.set(key,b)});
 if(!steel.some(o=>{const b=new T.Box3().setFromObject(o,true);return b.getSize(new T.Vector3()).z<.00005&&Math.abs(b.getCenter(new T.Vector3()).z-plane)<.0001})||!shield.length)return {status:'unknown',approval:false};
 const ray=new T.Raycaster(),direction=new T.Vector3(0,0,1),changes=[],results=[];
 try{for(const o of [...steel,...shield]){const original=o.material,clones=[].concat(original).map(m=>{const c=m.clone();c.side=T.DoubleSide;return c});changes.push({o,original,clones});o.material=Array.isArray(original)?clones:clones[0]}
 const hit=(list)=>list.some(o=>ray.intersectObject(o,false).some(h=>Math.abs(h.point.z-plane)<=.002));
 for(const [name,b] of groups){let steelBlocked=0,shieldBlocked=0,total=0;for(let i=0;i<8;i++)for(let j=0;j<8;j++){ray.set(new T.Vector3(b.min.x+(b.max.x-b.min.x)*(i+.5)/8,b.min.y+(b.max.y-b.min.y)*(j+.5)/8,plane-.01),direction);ray.near=0;ray.far=.025;total++;if(hit(steel))steelBlocked++;if(hit(shield))shieldBlocked++}results.push({name,total,steelBlocked,shieldBlocked})}
 }finally{for(const {o,original,clones} of changes){o.material=original;clones.forEach(m=>m.dispose())}}
 return {status:results.length?'projected-group-samples':'unknown',groups:results,approval:false,limitations:['Bounding box projections; may include spaces between connectors','No individual socket or plug access certification','Rear -Z geometry only']};
}
