// UHEE V027.5.5: double-layer shield diagnostics; no source mutation.
import {createShieldVariant,designAudioApertures,appendCalibrationEvent as oldEvent} from './precision-v027-5-4.js';
export const release='027.5.5-r1';
export function appendCalibrationEvent(...args){const h=oldEvent(...args);h[h.length-1].release=release;return h}
export function disposeLayerVariant(v){for(const g of v?.ownedGeometries??[])g.dispose()}
function named(root,name){const a=[];root.traverse(o=>{if(o.isMesh&&o.name===name)a.push(o)});if(a.length!==1)throw Error('Mesh nicht eindeutig: '+name);return a[0]}
function trianglesWorld(T,m){
 const g=m.geometry,p=g.attributes.position,idx=g.index,uv=g.attributes.uv;
 if(!p||((idx?.count??p.count)%3))throw Error('Ungültige Dreiecke');
 return Array.from({length:(idx?.count??p.count)/3},(_,i)=>Array.from({length:3},(_,j)=>{const k=idx?idx.getX(i*3+j):i*3+j;return {p:new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(m.matrixWorld).multiplyScalar(1000),uv:uv?[uv.getX(k),uv.getY(k)]:[0,0]}}))
}
function area(T,t){return t[1].p.clone().sub(t[0].p).cross(t[2].p.clone().sub(t[0].p))}
export function inspectInnerFace(T,mesh,design){
 const lo=design.minMm,hi=design.maxMm,z0=lo[2],z1=z0+.4,near=(x,y)=>Math.abs(x-y)<.003;
 const ts=trianglesWorld(T,mesh),back=[],sides=[];if(ts.length!==10||mesh.geometry.attributes.position.count!==20)throw Error('Shield_1 Topologie nicht erwartet');
 for(const t of ts){if(!t.every(v=>(near(v.p.z,z0)||near(v.p.z,z1))&&(near(v.p.x,lo[0])||near(v.p.x,hi[0]))&&(near(v.p.y,lo[1])||near(v.p.y,hi[1]))))throw Error('Shield_1 Eckpunkte unbekannt');
 if(t.every(v=>near(v.p.z,z1)))back.push(t);else {const planes=[['x',lo[0]],['x',hi[0]],['y',lo[1]],['y',hi[1]]].filter(([a,b])=>t.every(v=>near(v.p[a],b)));if(planes.length!==1)throw Error('Nicht zuordenbare Shield-Seitenfläche');sides.push({plane:planes[0].join(':'),t})}}
 if(back.length!==2||sides.length!==8||new Set(sides.map(s=>s.plane)).size!==4)throw Error('Rückfläche/Seiten nicht vollständig');
 const expected=(hi[0]-lo[0])*(hi[1]-lo[1]),cross=back.map(t=>area(T,t)),sign=Math.sign(cross[0].z);if(!sign||cross.some(v=>Math.sign(v.z)!==sign)||Math.abs(cross.reduce((s,v)=>s+Math.abs(v.z)/2,0)-expected)>.1)throw Error('Rückflächenfläche oder Normalen ungültig');
 const corners=new Set(back.flat().map(v=>[near(v.p.x,lo[0])?0:1,near(v.p.y,lo[1])?0:1].join(',')));if(corners.size!==4)throw Error('Rückflächen-Ecken fehlen');
 for(const [a,b] of [['x',lo[0]],['x',hi[0]],['y',lo[1]],['y',hi[1]]]){const rows=sides.filter(s=>s.plane===[a,b].join(':'));const a0=(a==='x'?hi[1]-lo[1]:hi[0]-lo[0])*.4;if(rows.length!==2||Math.abs(rows.reduce((s,r)=>s+area(T,r.t).length()/2,0)-a0)>.02)throw Error('Seitenwandfläche ungültig')}
 return {back,sides,sign,z0,z1,sourceAreaMm2:expected};
}
export function createDoubleShield(T,source,design){
 const front=createShieldVariant(T,source,design);let innerGeometry;
 try{const root=front.root;root.updateMatrixWorld(true);const inner=named(root,'Rear_IO_shield_1'),outer=named(root,'Rear_IO_shield_2');if(Array.isArray(inner.material)||Array.isArray(outer.material))throw Error('Mehrfachmaterial nicht unterstützt');
 const checked=inspectInnerFace(T,inner,design),{z0,z1,sign}=checked,inverse=inner.matrixWorld.clone().invert(),positions=[],uv=[];
 const push=(p,tex)=>{positions.push(...p.clone().multiplyScalar(.001).applyMatrix4(inverse).toArray());uv.push(...tex)};
 for(const {t} of checked.sides)for(const v of t)push(v.p,v.uv);
 let rearArea=0;for(let t of trianglesWorld(T,outer)){t=t.map(v=>({p:new T.Vector3(v.p.x,v.p.y,z1),uv:v.uv}));if(Math.sign(area(T,t).z)!==sign)t=[t[0],t[2],t[1]];rearArea+=area(T,t).length()/2;for(const v of t)push(v.p,v.uv)}
 if(Math.abs(rearArea-front.metrics.newAreaMm2)>.1)throw Error('Rückflächen-Triangulierung stimmt nicht');
 // Opening walls follow exactly the same polygon vertices as the outer aperture.
 let walls=0;for(const h of design.holes){for(let i=0;i<64;i++){const point=(j,z)=>new T.Vector3(h.centerMm[0]+h.radiusMm*Math.cos(-j*Math.PI/32),h.centerMm[1]+h.radiusMm*Math.sin(-j*Math.PI/32),z);
 const a=point(i,z0),b=point(i+1,z0),c=point(i+1,z1),d=point(i,z1);
 let ts=[[a,b,c],[a,c,d]];for(let t of ts){const normal=t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])),center=t.reduce((s,p)=>s.add(p),new T.Vector3()).multiplyScalar(1/3);if(normal.dot(new T.Vector3(h.centerMm[0]-center.x,h.centerMm[1]-center.y,0))<0)t=[t[0],t[2],t[1]];for(const p of t)push(p,[0,(p.z-z0)/.4]);walls++}}}
 innerGeometry=new T.BufferGeometry();innerGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));innerGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));innerGeometry.computeVertexNormals();innerGeometry.computeBoundingBox();inner.geometry=innerGeometry;root.updateMatrixWorld(true);
 return {root,ownedGeometries:[front.geometry,innerGeometry],metrics:{...front.metrics,innerFace:{sourceAreaMm2:checked.sourceAreaMm2,newAreaMm2:rearArea,triangles:front.metrics.triangles},outerSideTrianglesPreserved:8,apertureWallTriangles:walls,thicknessMm:.4,approval:false}};
 }catch(e){front.geometry.dispose();innerGeometry?.dispose();throw e}
}
export function inspectDepth(T,assembly,validation){
 const rule=validation?.rules?.find(r=>r.id==='rear-io-plane');if(!Number.isFinite(rule?.rearPlaneMm))return {status:'unknown',approval:false};
 assembly.updateMatrixWorld(true);const plane=rule.rearPlaneMm/1000,blockers=[],ports=[];
 assembly.children[0].traverse(o=>{if(o.isMesh&&/steel.chassis.panels/i.test(o.name))blockers.push({o,kind:'steel'})});
 assembly.children[1].traverse(o=>{if(!o.isMesh)return;if(/rear.io.shield/i.test(o.name))blockers.push({o,kind:'shield'});if(/^Audio_jacks_[245678]$/.test(o.name))ports.push(o)});
 if(ports.length!==6||!blockers.some(x=>x.kind==='steel')||!blockers.some(x=>x.kind==='shield'))return {status:'unknown',approval:false};
 const changes=[],ray=new T.Raycaster(),direction=new T.Vector3(0,0,1),rows=[];
 try{for(const {o} of blockers){const old=o.material,clones=[].concat(old).map(m=>{const c=m.clone();c.side=T.DoubleSide;return c});changes.push({o,old,clones});o.material=Array.isArray(old)?clones:clones[0]}
 for(const o of ports){const box=new T.Box3().setFromObject(o,true),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()),samples=[];for(const [dx,dy] of [[0,0],[-.2,0],[.2,0],[0,-.2],[0,.2]]){ray.set(new T.Vector3(c.x+dx*s.x,c.y+dy*s.y,plane-.01),direction);ray.near=0;ray.far=.025;
 const hits=[];for(const {o,kind} of blockers)for(const h of ray.intersectObject(o,false)){if(Math.abs(h.point.z-plane)>.002)continue;const zMm=h.point.z*1000;if(!hits.some(x=>x.mesh===o.name&&Math.abs(x.zMm-zMm)<.001))hits.push({mesh:o.name,kind,zMm,depthMm:zMm-rule.rearPlaneMm})}hits.sort((a,b)=>a.zMm-b.zMm);samples.push({originMm:ray.ray.origin.toArray().map(x=>x*1000),hits})}
 rows.push({mesh:o.name,samples,blocked:samples.filter(s=>s.hits.length).length})}
 }finally{for(const {o,old,clones} of changes){o.material=old;clones.forEach(m=>m.dispose())}}
 return {status:'sampled',ports:rows,total:30,blocked:rows.reduce((s,r)=>s+r.blocked,0),approval:false,limitations:['Only named steel and shield layers within +/-2mm of rear plane; not full plug insertion or all internal objects']};
}
export function identifyRearComponents(T,root){
 root.updateMatrixWorld(true);const results=[];root.traverse(o=>{if(!o.isMesh||!(/^(LAN_jack_[12]|Antenna_connectors_and_button|Rear_IO_port_shells)/i.test(o.name)))return;
 const ts=trianglesWorld(T,o),parent=ts.map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i},weld=new Map();
 for(let i=0;i<ts.length;i++)for(const v of ts[i]){const key=v.p.toArray().map(x=>Math.round(x/.005)).join(',');if(weld.has(key))parent[find(i)]=find(weld.get(key));else weld.set(key,i)}
 const groups=new Map();for(let i=0;i<ts.length;i++){const k=find(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(...ts[i].map(v=>v.p))}
 for(const [id,vs] of groups){const box=new T.Box3().setFromPoints(vs),size=box.getSize(new T.Vector3()).toArray();if(box.min.z> -244.5||size[0]<1||size[1]<1)continue;results.push({mesh:o.name,component:id,minMm:box.min.toArray(),maxMm:box.max.toArray(),sizeMm:size,typeCandidate:/^LAN/.test(o.name)?'LAN':/^Antenna/.test(o.name)?'Antenne / Taster':'USB / Display / anderer Port: unbekannt',verified:false})}
 });return {status:'candidates',components:results,approval:false,limitations:['Connected triangle groups per mesh; duplicates across materials possible','No connector classification from size alone, no extra apertures cut']};
}
export function runLayerTests(T){
 const root=new T.Group(),mat=new T.MeshBasicMaterial({side:T.DoubleSide}),make=(name,verts,inds)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flat().map(x=>x/1000),3));g.setIndex(inds);const m=new T.Mesh(g,mat);m.name=name;root.add(m);return m};
 const p=[[0,0,0],[20,0,0],[20,20,0],[0,20,0]],q=p.map(v=>[v[0],v[1],.4]),front=make('Rear_IO_shield_2',p,[0,2,1,0,3,2]);const verts=q.slice(),idx=[0,1,2,0,2,3];for(let i=0;i<4;i++){const j=(i+1)%4,k=verts.length;verts.push(p[i],p[j],q[j],q[i]);idx.push(k,k+1,k+2,k,k+2,k+3)}const inner=make('Rear_IO_shield_1',verts,idx),d={face:front.name,minMm:[0,0,0],maxMm:[20,20,0],holes:[{centerMm:[10,10],radiusMm:4.1}]};root.updateMatrixWorld(true);
 const g0=front.geometry,g1=inner.geometry,one=createShieldVariant(T,root,d),two=createDoubleShield(T,root,d),ray=new T.Raycaster(),hits=(r,x,y)=>{ray.set(new T.Vector3(x/1000,y/1000,-.01),new T.Vector3(0,0,1));return ray.intersectObject(r,true).map(h=>h.object.name)};
 const a=hits(root,10,10),b=hits(one.root,10,10),c=hits(two.root,10,10),rim=hits(two.root,1,1);let reject=false;try{inspectInnerFace(T,front,d)}catch{reject=true}
 const res=[{name:'two original layers block',pass:a.includes(front.name)&&a.includes(inner.name)},{name:'single opening exposes second blocker',pass:!b.includes(front.name)&&b.includes(inner.name)},{name:'paired apertures clear sample',pass:c.length===0},{name:'outer rim retained',pass:rim.includes(front.name)&&rim.includes(inner.name)},{name:'eight side triangles retained',pass:two.metrics.outerSideTrianglesPreserved===8},{name:'thickness wall triangles generated',pass:two.metrics.apertureWallTriangles===128},{name:'source geometry unchanged',pass:front.geometry===g0&&inner.geometry===g1},{name:'unexpected topology rejected',pass:reject},{name:'no mechanical approval',pass:two.metrics.approval===false}];one.geometry.dispose();disposeLayerVariant(two);g0.dispose();g1.dispose();mat.dispose();return res
}

// Raw mesh profile under an explicitly unverified uniform scale. No fit-to-slot.
export function inspectGpuCandidateProfiles(T,root,evidence){
 if(!evidence||evidence.scaleHypothesis!==.01)return {status:'unknown',approval:false};
 root.updateMatrixWorld(true);const candidates=[];
 for(const c of evidence.candidates){const m=named(root,c.name),tri=trianglesWorld(T,m),pts=tri.flat().map(v=>v.p.clone().multiplyScalar(evidence.scaleHypothesis)),box=new T.Box3().setFromPoints(pts),s=box.getSize(new T.Vector3()).toArray(),axes=[0,1,2].sort((a,b)=>s[b]-s[a]),axis=axes[0],bins=Array.from({length:24},()=>({vertices:0,min:[Infinity,Infinity],max:[-Infinity,-Infinity]})),cross=axes.slice(1);
 for(const p of pts){const v=p.toArray(),i=Math.min(23,Math.max(0,Math.floor((v[axis]-box.min.getComponent(axis))/Math.max(s[axis],1e-9)*24))),b=bins[i];b.vertices++;for(let k=0;k<2;k++){b.min[k]=Math.min(b.min[k],v[cross[k]]);b.max[k]=Math.max(b.max[k],v[cross[k]])}}
 candidates.push({name:c.name,tags:c.tags,triangles:tri.length,dimensionsMm:s,profileAxis:axis,crossAxes:cross,bins:bins.map((b,i)=>({fromMm:box.min.getComponent(axis)+s[axis]*i/24,toMm:box.min.getComponent(axis)+s[axis]*(i+1)/24,triangleVertexSamples:b.vertices,crossBoundsMm:b.vertices?{min:b.min,max:b.max}:null})),verified:false});
 }
 return {status:'unverified-profile',scaleHypothesis:.01,candidates,approval:false,limitations:['Vertex distribution only; empty bin does not prove a notch or gap','No product-specific reference or mating datum','PCI-SIG CEM is a general mechanical standard; exact model identity still unknown']};
}
