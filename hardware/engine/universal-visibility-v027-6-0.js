// UHEE V027.6.0 — name-independent static visibility evidence.
// No physical opening, product defect or repair inferred from an occluded view.
export const release='027.6.0-r1';
const materialList=m=>Array.isArray(m)?m:[m];
const defaults={maxTargets:200,maxTriangles:200000,maxRays:5000,maxTriangleVisits:30000000,grid:3,maxTexturePixels:4194304,maxTextureTotalPixels:8388608};
const finite=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
function meshesOf(root){const a=[];root.traverse(m=>{if(m.isMesh&&m.geometry?.attributes.position)a.push(m)});return a}
function pathKey(m,root){const a=[];for(let n=m;n!==root&&n.parent;n=n.parent)a.unshift(n.parent.children.indexOf(n));return a.join('/')}
function visible(m){for(let n=m;n;n=n.parent)if(n.visible===false)return false;return true}
function materialSignature(m){return materialList(m.material).map(x=>x?.uuid??null)}
function materialEvidence(m){return materialList(m.material).map(x=>x?{type:x.type,side:x.side,transparent:x.transparent,opacity:x.opacity,alphaTest:x.alphaTest,alphaHash:!!x.alphaHash,depthWrite:x.depthWrite,depthTest:x.depthTest,alphaMode:x.alphaTest>0?(x.transparent?'mask+blend':'mask'):x.transparent?'blend':'opaque',baseColorTexture:!!x.map,alphaTexture:!!x.alphaMap,transmission:x.transmission??0}:null)}
function signature(m,root){return {path:pathKey(m,root),geometryUuid:m.geometry.uuid,vertices:m.geometry.attributes.position.count,indices:m.geometry.index?.count??null,worldMatrix:m.matrixWorld.elements.map(x=>Math.round(x*1e9)/1e9),materials:materialSignature(m)}}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function staticMesh(m){return !m.isSkinnedMesh&&!m.isInstancedMesh&&!m.geometry.morphAttributes?.position?.length}
function supportedMaterial(T,m){return m&&(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.isMeshBasicMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshToonMaterial||m.isMeshNormalMaterial)&&!m.isShaderMaterial&&!m.alphaHash&&!m.clippingPlanes?.length&&(m.transmission??0)===0&&m.depthTest!==false&&m.depthWrite!==false&&(m.blending===T.NormalBlending||m.blending===T.NoBlending)&&m.colorWrite!==false&&m.wireframe!==true}
function textureReader(T,o){
 const cache=new Map(),ignored=new Set(),requested=new Set();let total=0;
 function load(tex,channel){
  requested.add(tex.uuid);const k=tex.uuid+':'+channel;if(cache.has(k))return cache.get(k);
  let result=null;try{const im=tex.image,w=im?.width,h=im?.height,n=w*h;
   if(!tex.isCompressedTexture&&!tex.isVideoTexture&&!tex.isDataArrayTexture&&!tex.isData3DTexture&&Number.isSafeInteger(n)&&n>0&&n<=o.maxTexturePixels&&total+n<=o.maxTextureTotalPixels){
    let pixels;if(im.data instanceof Uint8Array||im.data instanceof Uint8ClampedArray){if(tex.format===T.RGBAFormat&&im.data.length===n*4&&tex.type===T.UnsignedByteType)pixels=im.data}
    else if(typeof document!=='undefined'||typeof OffscreenCanvas!=='undefined'){const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,w,h);pixels=ctx.getImageData(0,0,w,h).data}
    if(pixels){total+=n;let lo=255,hi=0;for(let i=channel;i<pixels.length;i+=4){lo=Math.min(lo,pixels[i]);hi=Math.max(hi,pixels[i])}result={w,h,pixels,lo:lo/255,hi:hi/255,channel}}
   }
  }catch{}cache.set(k,result);return result
 }
 function sample(tex,h,channel){
  if(!tex)return {lo:1,hi:1,source:'constant'};const data=load(tex,channel);if(!data)return {lo:0,hi:1,source:'texture-unreadable'};
  if(data.lo===data.hi)return {lo:data.lo,hi:data.hi,source:'uniform-texture-channel'};
  const uv=tex.channel===0||tex.channel===undefined?h.uv:tex.channel===1?h.uv1:null;
  // Actual mip level/derivatives unknown; use global channel interval rather than invent a texel.
  if(!uv||tex.mapping!==T.UVMapping||tex.generateMipmaps||tex.mipmaps?.length||![T.NearestFilter,T.LinearFilter].includes(tex.minFilter)||![T.NearestFilter,T.LinearFilter].includes(tex.magFilter))return {lo:data.lo,hi:data.hi,source:'global-texture-range'};
  const matrix=tex.matrixAutoUpdate?new T.Matrix3().setUvTransform(tex.offset.x,tex.offset.y,tex.repeat.x,tex.repeat.y,tex.rotation,tex.center.x,tex.center.y):tex.matrix;
  const p=tex.transformUv.call({mapping:tex.mapping,matrix,wrapS:tex.wrapS,wrapT:tex.wrapT,flipY:tex.flipY},uv.clone());
  const wrap=(i,n,mode)=>mode===T.RepeatWrapping?((i%n)+n)%n:mode===T.MirroredRepeatWrapping?(()=>{const j=((i%(2*n))+2*n)%(2*n);return j<n?j:2*n-1-j})():Math.max(0,Math.min(n-1,i));
  const read=(x,y)=>data.pixels[(wrap(y,data.h,tex.wrapT)*data.w+wrap(x,data.w,tex.wrapS))*4+channel]/255;
  if(tex.minFilter===T.NearestFilter&&tex.magFilter===T.NearestFilter){const v=read(Math.floor(p.x*data.w),Math.floor(p.y*data.h));return {lo:v,hi:v,source:'nearest-uv'}}
  const x=p.x*data.w-.5,y=p.y*data.h-.5,ix=Math.floor(x),iy=Math.floor(y),values=[read(ix,iy),read(ix+1,iy),read(ix,iy+1),read(ix+1,iy+1),read(Math.floor(p.x*data.w),Math.floor(p.y*data.h))];
  return {lo:Math.min(...values),hi:Math.max(...values),source:'uv-filter-range'}
 }
 return {sample,ignore:m=>{for(const t of [m.map,m.alphaMap])if(t)ignored.add(t.uuid)},stats:()=>({opaqueTextureBypasses:ignored.size,alphaTexturesRequested:requested.size,texturesRead:[...cache.values()].filter(Boolean).length,pixelsRead:total,unreadable:[...cache.values()].filter(x=>!x).length})}
}
function classify(T,h,dir,m,reader){
 if(!m||m.visible===false)return {state:'discarded',reason:'material-hidden'};
 if(!h.face?.normal)return {state:'uncertain',reason:'missing-normal'};
 const n=h.face.normal.clone().applyMatrix3(new T.Matrix3().getNormalMatrix(h.object.matrixWorld)).normalize(),d=n.dot(dir);
 if(Math.abs(d)<1e-10)return {state:'uncertain',reason:'grazing-face'};
 if(m.side===T.FrontSide&&d>0||m.side===T.BackSide&&d<0)return {state:'discarded',reason:'backface-culling'};
 if(!supportedMaterial(T,m))return {state:'uncertain',reason:'unsupported-render-state'};
 // In standard opaque Three materials, base color texture alpha is not a cutout unless alphaTest/transparent is active.
 if(!m.transparent&&!(m.alphaTest>0)){reader.ignore(m);return {state:'opaque',reason:'opaque-render-mode'}};
 const a=reader.sample(m.map,h,3),b=reader.sample(m.alphaMap,h,1),opacity=m.opacity??1,lo=a.lo*b.lo*opacity,hi=a.hi*b.hi*opacity,evidence={lo,hi,sources:[a.source,b.source]};
 if(m.alphaTest>0){if(hi<m.alphaTest)return {state:'discarded',reason:'alpha-test-discard',evidence};if(lo<m.alphaTest)return {state:'uncertain',reason:'alpha-test-range-crosses-cutoff',evidence};if(!m.transparent)return {state:'opaque',reason:'alpha-test-pass',evidence}}
 if(hi===0)return {state:'discarded',reason:'zero-blend-alpha',evidence};
 return {state:'uncertain',reason:'blending-or-transparency',evidence}
}
// Area-weighted dominant normal of actual world triangles. Sign deliberately ambiguous.
// Least variance of world vertices estimates the thin direction, never front/back.
function thinDirection(T,m){
 const p=m.geometry.attributes.position,q=new T.Vector3(),mean=new T.Vector3();
 const A=Array(9).fill(0),V=[1,0,0,0,1,0,0,0,1];
 for(let k=0;k<p.count;k++){
  const d=q.fromBufferAttribute(p,k).applyMatrix4(m.matrixWorld).sub(mean);
  mean.addScaledVector(d,1/(k+1));
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)A[3*i+j]+=d.getComponent(i)*d.getComponent(j)*k/(k+1)
 }
 if(!A.every(Number.isFinite))return null;
 function rotate(a,i,j,c,s){const x=a[i],y=a[j];a[i]=c*x-s*y;a[j]=s*x+c*y}
 for(let step=0;step<24;step++){
  const [i,j]=[[0,1],[0,2],[1,2]].sort(([a,b],[c,d])=>Math.abs(A[3*c+d])-Math.abs(A[3*a+b]))[0];
  if(Math.abs(A[3*i+j])<=1e-12*(A[0]+A[4]+A[8]))break;
  const angle=.5*Math.atan2(2*A[3*i+j],A[4*j]-A[4*i]),c=Math.cos(angle),s=Math.sin(angle);
  for(let k=0;k<3;k++){for(const M of [A,V])rotate(M,3*k+i,3*k+j,c,s)}
  for(let k=0;k<3;k++)rotate(A,3*i+k,3*j+k,c,s)
 }
 const [a,b,c]=[0,1,2].sort((x,y)=>A[4*x]-A[4*y]);
 if(!(A[4*b]>1e-8*A[4*c]))return null;
 const ratio=Math.max(0,A[4*a])/A[4*b],axis=new T.Vector3(V[a],V[a+3],V[a+6]).normalize();
 return {ratio,axis}
}
function geometryAxis(T,m){
 const g=m.geometry,p=g.attributes.position,idx=g.index,n=idx?.count??p.count,groups=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e=new T.Vector3(),f=new T.Vector3();let area=0,degenerate=0;
 for(let i=0;i+2<n;i+=3){a.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m.matrixWorld);b.fromBufferAttribute(p,idx?idx.getX(i+1):i+1).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(p,idx?idx.getX(i+2):i+2).applyMatrix4(m.matrixWorld);e.subVectors(b,a);f.subVectors(c,a).cross(e);const w=f.length();if(!Number.isFinite(w)||w<=1e-20){degenerate++;continue}f.multiplyScalar(1/w);const v=f.toArray(),j=v.reduce((k,x,l)=>Math.abs(x)>Math.abs(v[k])?l:k,0);if(v[j]<0)f.negate();const key=f.toArray().map(x=>Math.round(x*20)).join(',');let row=groups.get(key);if(!row){row={sum:new T.Vector3(),area:0};groups.set(key,row)}row.sum.addScaledVector(f,w);row.area+=w;area+=w}
 const best=[...groups.values()].sort((a,b)=>b.area-a.area)[0];if(!best)return null;
 const thin=thinDirection(T,m),use=thin&&thin.ratio<.20,normal=best.sum.normalize();
 return {axis:use?thin.axis:normal,axisMethod:use?'thin-axis-pca':'area-normal',varianceRatio:thin?.ratio??null,faceAxis:normal.toArray(),dominantAreaFraction:best.area/area,degenerate}
}
function frame(T,axis){const hint=Math.abs(axis.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0),u=hint.cross(axis).normalize(),v=axis.clone().cross(u).normalize();return {u,v}}
function projectBounds(T,mesh,u,v,region){
 const p=mesh.geometry.attributes.position,q=new T.Vector3(),r={u0:Infinity,u1:-Infinity,v0:Infinity,v1:-Infinity};
 const add=q=>{const x=q.dot(u),y=q.dot(v);r.u0=Math.min(r.u0,x);r.u1=Math.max(r.u1,x);r.v0=Math.min(r.v0,y);r.v1=Math.max(r.v1,y)};
 if(region){for(const x of [region.min.x,region.max.x])for(const y of [region.min.y,region.max.y])for(const z of [region.min.z,region.max.z])add(q.set(x,y,z))}
 else for(let i=0;i<p.count;i++)add(q.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));return r
}
function addCount(map,key,value){let r=map.get(key);if(!r){r={...value,rays:0};map.set(key,r)}else if(value.alphaEvidence&&r.alphaEvidence){r.alphaEvidence={lo:Math.min(r.alphaEvidence.lo,value.alphaEvidence.lo),hi:Math.max(r.alphaEvidence.hi,value.alphaEvidence.hi),sources:[...new Set([...r.alphaEvidence.sources,...value.alphaEvidence.sources])]}}r.rays++}
export function inspectVisibility(T,root,options={}){
 const o={...defaults,...options};root.updateWorldMatrix(true,true);const original=meshesOf(root),out={release,status:'sampled',method:'name-independent bounded two-sided geometry-normal ray sampling; not rendered pixels',scope:'static mesh or explicit world region',targets:[],skipped:[],meshCount:original.length,approval:false,limitations:['Only sampled directions and rays; not proof of complete visibility or geometry validity','Dominant normal is a hypothesis, not a required viewing direction','Occlusion may be intentional; no design intent inferred','Texture sampling conservative; unsupported shaders, mip levels or blend ordering may be unknown','No physical openings, automatic material correction or engineering approval']};
 if(!original.length)return {...out,status:'unknown',reason:'no-meshes',coverage:{targetsRequested:0,targetsEntered:0,rays:0}};
 const copy=root.clone(true);copy.matrix.copy(root.matrixWorld);copy.matrixAutoUpdate=false;copy.updateMatrixWorld(true);const clones=meshesOf(copy);if(clones.length!==original.length)return {...out,status:'unknown',reason:'clone-mismatch'};
 const records=[],reader=textureReader(T,o),privateMaterials=[],ray=new T.Raycaster(),whole=new T.Box3().setFromObject(copy,true),distance=Math.max(whole.getSize(new T.Vector3()).length()*2,.001);let tri=0,work=0,rays=0,entered=0,limit=false;
 const requested=new Set(options.targetIds??original.map((_,i)=>'mesh-'+i));const regions=options.regions??{};
 try{
 for(let i=0;i<clones.length;i++){const m=clones[i],src=original[i],id='mesh-'+i,g=m.geometry,n=g.index?.count??g.attributes.position.count,count=Math.floor(n/3),box=new T.Box3().setFromObject(m,true),record={id,mesh:m,signature:signature(src,root),name:src.name??'',count,box,original:materialList(src.material),hidden:!visible(src)};
  record.reason=!staticMesh(src)?'dynamic-geometry':n%3||!count?'invalid-topology':!Number.isFinite(m.matrixWorld.determinant())||Math.abs(m.matrixWorld.determinant())<1e-20?'singular-transform':tri+count>o.maxTriangles?'triangle-budget':null;
  if(!record.reason&&!record.hidden&&record.original.some(x=>!x))record.reason='missing-material';if(!record.reason&&!record.hidden){tri+=count;const mat=record.original.map(x=>{const a=x.clone();a.side=T.DoubleSide;a.visible=true;privateMaterials.push(a);return a});m.material=Array.isArray(src.material)?mat:mat[0]}
  records.push(record)
 }
 const lookup=new Map(records.map(r=>[r.mesh,r]));
 for(const r of records){if(!requested.has(r.id))continue;const base={meshId:r.id,label:r.name,signature:r.signature,triangleCount:r.count,materials:materialEvidence(original[Number(r.id.slice(5))]),approval:false};
  if(r.reason||r.hidden||entered>=o.maxTargets||limit){out.skipped.push({...base,reason:r.reason??(r.hidden?'hidden-by-scene':limit?'ray-or-work-budget':'target-budget')});continue}
  const a=geometryAxis(T,r.mesh);if(!a){out.skipped.push({...base,reason:'no-nondegenerate-direction'});continue}
  let region=null;const rr=regions[r.id];if(rr){if(!finite(rr.minMm)||!finite(rr.maxMm)||rr.minMm.some((x,i)=>x>rr.maxMm[i])){out.skipped.push({...base,reason:'invalid-region'});continue}region=new T.Box3(new T.Vector3(...rr.minMm.map(x=>x/1000)),new T.Vector3(...rr.maxMm.map(x=>x/1000)));if(!region.intersectsBox(r.box)){out.skipped.push({...base,reason:'region-outside-target'});continue}}
  entered++;const {u,v}=frame(T,a.axis),bounds=projectBounds(T,r.mesh,u,v,region),center=(region??r.box).getCenter(new T.Vector3()),sides=[],blockers=new Map(),geoBlockers=new Map();
  for(const sign of [-1,1]){const dir=a.axis.clone().multiplyScalar(-sign),counts={attempted:0,geometryHit:0,geometryMiss:0,geometricallyOpen:0,opaqueBlocked:0,uncertain:0,clearNormal:0,targetCulled:0,targetDiscarded:0,unsupportedGeometry:0,hiddenBySelf:0,nearestExternal:{}},reasons={};
   for(let i=0;i<o.grid&&!limit;i++)for(let j=0;j<o.grid&&!limit;j++){
    const origin=center.clone().addScaledVector(u,bounds.u0+(i+.5)/o.grid*(bounds.u1-bounds.u0)-center.dot(u)).addScaledVector(v,bounds.v0+(j+.5)/o.grid*(bounds.v1-bounds.v0)-center.dot(v)).addScaledVector(a.axis,sign*distance);
    ray.set(origin,dir);ray.near=0;ray.far=distance*2;const candidates=records.filter(x=>!x.hidden&&ray.ray.intersectsBox(x.box)),cost=candidates.filter(x=>!x.reason).reduce((s,x)=>s+x.count,0);
    if(rays>=o.maxRays||work+cost>o.maxTriangleVisits){limit=true;break}rays++;work+=cost;counts.attempted++;
    const hits=ray.intersectObjects(candidates.filter(x=>!x.reason).map(x=>x.mesh),false),inRegion=h=>!region||region.containsPoint(h.point),targetHits=hits.filter(h=>h.object===r.mesh&&inRegion(h)),first=targetHits[0];if(!first){counts.geometryMiss++;continue}counts.geometryHit++;
    const eps=Math.max(distance*1e-9,1e-9),earlier=hits.filter(h=>h.distance<first.distance-eps),external=earlier.find(h=>h.object!==r.mesh);const nearest=earlier.slice().reverse().find(h=>h.object!==r.mesh);
    if(nearest){const b=lookup.get(nearest.object),gap=(first.distance-nearest.distance)*1000;
     const z=counts.nearestExternal[b.id]??={rays:0,minGapMm:gap,maxGapMm:gap};
     z.rays++;z.minGapMm=Math.min(z.minGapMm,gap);z.maxGapMm=Math.max(z.maxGapMm,gap)}
    if(!external)counts.geometricallyOpen++;else{const b=lookup.get(external.object);addCount(geoBlockers,b.id,{meshId:b.id,label:b.name,signature:b.signature})}
    if(candidates.some(x=>x.reason)){counts.uncertain++;counts.unsupportedGeometry++;continue}
    const evalHit=h=>classify(T,h,dir,lookup.get(h.object).original[h.face?.materialIndex??0],reader);
    let target=null,hadUncertain=false,culled=true;for(const h of targetHits){const c=evalHit(h);if(c.state==='uncertain')hadUncertain=true;if(c.reason!=='backface-culling')culled=false;if(c.state==='opaque'){target=h;break}}
    if(!target){if(hadUncertain)counts.uncertain++;else if(culled)counts.targetCulled++;else counts.targetDiscarded++;continue}
    const before=hits.filter(h=>h.distance<target.distance-eps&&(!inRegion(h)||h.object!==r.mesh));let opaque=false,unknown=hadUncertain,self=false;const seen=new Set();
    for(const h of before){const b=lookup.get(h.object),c=evalHit(h);reasons[c.reason]=(reasons[c.reason]??0)+1;if(c.state==='discarded')continue;if(b===r){self=true;continue}if(c.state==='opaque')opaque=true;else unknown=true;
     const key=b.id+':'+c.state+':'+c.reason;if(!seen.has(key)){seen.add(key);addCount(blockers,key,{meshId:b.id,label:b.name,signature:b.signature,state:c.state,reason:c.reason,materials:materialEvidence(original[Number(b.id.slice(5))]),alphaEvidence:c.evidence??null})}
    }
    if(self)counts.hiddenBySelf++;else if(opaque)counts.opaqueBlocked++;else if(unknown)counts.uncertain++;else counts.clearNormal++;
   }
   sides.push({direction:a.axis.clone().multiplyScalar(sign).toArray(),...counts,reasons,complete:counts.attempted===o.grid*o.grid})
  }
  const sum=k=>sides.reduce((n,x)=>n+x[k],0),hits=sum('geometryHit');
  const visibility=limit?'partial':!hits?'no-hit':sum('clearNormal')?'clear-samples':sum('uncertain')?'uncertain':sum('opaqueBlocked')===hits?'opaque-samples':'mixed-or-culled';
  out.targets.push({...base,visibility,status:limit?'partial':'sampled',regionMm:rr??null,axis:a.axis.toArray(),dominantAreaFraction:a.dominantAreaFraction,axisMethod:a.axisMethod,varianceRatio:a.varianceRatio,faceAxis:a.faceAxis,axisSign:'ambiguous',sides,blockers:[...blockers.values()],geometryBlockers:[...geoBlockers.values()],cullingCandidate:sides.some(x=>x.targetCulled>0),interpretation:'visibility evidence only; intended visibility and repair eligibility unknown'})
 }
 }finally{privateMaterials.forEach(m=>m.dispose())}
 const missing=[...requested].filter(id=>!records.some(r=>r.id===id));for(const meshId of missing)out.skipped.push({meshId,reason:'target-not-found'});
 out.status=out.targets.length?(out.skipped.length||limit?'partial':'sampled'):'unknown';
 out.coverage={targetsRequested:requested.size,targetsEntered:entered,targetsComplete:out.targets.filter(x=>x.status==='sampled').length,trianglesPrepared:tri,rays,triangleVisitUpperBound:work,limits:o.maxRays,workLimit:o.maxTriangleVisits};out.textureEvidence=reader.stats();return out
}
// Explicit user-selected inspection only, on display clones. All actual blockers eligible,
// but no canonical mutation, no automatic repair, no geometry changes.
export function applyVisibilityInspection(T,root,evidence,targetId){
 if(!root||!evidence||!targetId)return [];root.updateWorldMatrix(true,true);const target=evidence.targets?.find(t=>t.meshId===targetId);if(!target)return [];
 const meshes=meshesOf(root),changes=[],selected=meshes[Number(targetId.slice(5))];if(!selected||!same(signature(selected,root),target.signature))return [];
 const map=new Map(target.blockers.map(b=>[b.meshId,b]));for(const [id,b] of map){const mesh=meshes[Number(id.slice(5))];if(!mesh||mesh===selected||!same(signature(mesh,root),b.signature))continue;const original=mesh.material,clones=materialList(original).map(m=>{const c=m.clone();c.transparent=true;c.opacity=Math.min(m.opacity??1,.18);c.depthWrite=false;return c});mesh.material=Array.isArray(original)?clones:clones[0];changes.push({mesh,original,clones})}
 return changes
}
export function runVisibilityTests(T){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),root=new T.Group(),target=new T.Mesh(new T.BoxGeometry(.1,.1,.002),mat),cover=new T.Mesh(new T.PlaneGeometry(.14,.14),mat);root.add(target,cover);cover.position.z=.02;
 const opts={targetIds:['mesh-0']},a=inspectVisibility(T,root,opts),t0=a.targets[0],pos=t0.sides.find(x=>x.direction[2]>.9),neg=t0.sides.find(x=>x.direction[2]<-.9);
 target.name='Arbitrary_99';cover.name='anything';const b=inspectVisibility(T,root,opts),view=root.clone(true),changes=applyVisibilityInspection(T,view,a,'mesh-0');
 const shifted=root.clone(true);shifted.children[1].position.x+=.1;const changedPose=applyVisibilityInspection(T,shifted,a,'mesh-0');const moved=root.clone(true);moved.children.reverse();const wrong=applyVisibilityInspection(T,moved,a,'mesh-0');
 const rotated=new T.Group(),parent=new T.Group();rotated.add(parent);parent.rotation.set(.4,.6,.2);parent.add(target.clone(),cover.clone());const ob=inspectVisibility(T,rotated,opts);
 const texture=new T.DataTexture(new Uint8Array([255,255,255,0,255,255,255,255]),2,1,T.RGBAFormat);texture.generateMipmaps=false;texture.minFilter=texture.magFilter=T.NearestFilter;texture.needsUpdate=true;
 const cutmat=new T.MeshBasicMaterial({side:T.DoubleSide,map:texture,alphaTest:.5}),mask=root.clone(true);mask.children[1].material=cutmat;const m=inspectVisibility(T,mask,opts),mp=m.targets[0].sides.find(x=>x.direction[2]>.9);
 const plain=new T.MeshBasicMaterial({side:T.DoubleSide,map:texture}),opaque=root.clone(true);opaque.children[1].material=plain;const op=inspectVisibility(T,opaque,opts).targets[0].sides.find(x=>x.direction[2]>.9);
 const unknownMat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.5}),unknown=root.clone(true);unknown.children[1].material=unknownMat;const un=inspectVisibility(T,unknown,opts).targets[0].sides.find(x=>x.direction[2]>.9);
 const single=new T.Group(),one=new T.MeshBasicMaterial(),plane=new T.Mesh(new T.PlaneGeometry(.1,.1),one);single.add(plane);const c=inspectVisibility(T,single),budget=inspectVisibility(T,root,{maxRays:1}),all=inspectVisibility(T,root),region=inspectVisibility(T,root,{...opts,regions:{'mesh-0':{minMm:[-20,-20,-2],maxMm:[20,20,2]}}}),invalid=inspectVisibility(T,root,{...opts,regions:{'mesh-0':{minMm:[1,0,0],maxMm:[0,1,1]}}});
 const t=(name,pass)=>({name,pass:!!pass}),tests=[t('unnamed arbitrary target and blocker',pos?.opaqueBlocked===9&&neg?.clearNormal===9),t('renaming has no effect on evidence counts',same(t0.sides,b.targets[0].sides)),t('geometry blocker distinguished from visual blocker',pos.geometricallyOpen===0&&t0.geometryBlockers.length===1),t('opaque color texture alpha ignored without mask or blend',op.opaqueBlocked===9),t('alpha mask sampled both opaque and discarded',mp.clearNormal>0&&mp.opaqueBlocked>0&&mp.geometricallyOpen===0),t('blended blocker remains uncertain',un.uncertain===9),t('actual geometry normal on oblique target',Math.abs(ob.targets[0].axis[2])<.95&&ob.targets[0].sides.some(s=>s.opaqueBlocked===9)),t('one sided planar target culling evidence',c.targets[0].sides.some(s=>s.targetCulled===9)),t('all meshes eligible without semantic labels',all.coverage.targetsRequested===2&&all.coverage.targetsComplete===2),t('explicit target region accepted',region.targets[0]?.regionMm!==null&&region.targets[0]?.sides.some(x=>x.geometryHit>0)),t('invalid region refused',invalid.skipped[0]?.reason==='invalid-region'),t('budget explicit partial',budget.status==='partial'&&budget.coverage.rays===1),t('selected blocker clone only',changes.length===1&&changes[0].mesh===view.children[1]&&view.children[0].material===mat),t('original material untouched',!mat.transparent&&mat.opacity===1&&mat.depthWrite),t('wrong mesh identity refused',wrong.length===0),t('changed blocker pose refused',changedPose.length===0),t('empty scan unknown',inspectVisibility(T,new T.Group()).status==='unknown'),t('no automatic repair or approval',!a.approval&&!t0.approval&&a.targets.every(t=>!t.approval))];
 const disk=new T.Mesh(new T.CylinderGeometry(1,1,.08,32),mat);
 disk.rotation.set(.57,.72,.23);disk.position.set(1,5,7);disk.updateMatrixWorld();
 const fit=geometryAxis(T,disk),expected=new T.Vector3(0,1,0).applyQuaternion(disk.quaternion);
 const cube=new T.Mesh(new T.BoxGeometry(),mat);
 const opaqueMat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}),sample=new T.Mesh(new T.PlaneGeometry(),opaqueMat);
 const probe=inspectVisibility(T,sample);
 tests.push(t('nearest geometric obstacle',pos?.nearestExternal?.['mesh-1']?.rays===9&&Math.abs(pos.nearestExternal['mesh-1'].minGapMm-19)<.001),t('open side no obstacle',Object.keys(neg.nearestExternal).length===0),t('mask texture actually sampled',m.textureEvidence.alphaTexturesRequested===1&&m.textureEvidence.pixelsRead>0),
 t('unreadable mask stays uncertain',inspectVisibility(T,mask,{...opts,maxTexturePixels:0}).targets[0].sides.some(s=>s.uncertain>0)),
 t('rotated thin cylinder axis',Math.abs(fit.axis.dot(expected))>.9999&&fit.axisMethod==='thin-axis-pca'),
 t('symmetric fallback',geometryAxis(T,cube).axisMethod==='area-normal'),
 t('opaque map bypass counted',probe.textureEvidence.opaqueTextureBypasses===1&&probe.textureEvidence.pixelsRead===0),
 t('opaque map not requested',probe.textureEvidence.alphaTexturesRequested===0),
 t('partial visibility recorded',t0.visibility==='clear-samples'),
 t('sign remains unknown',t0.axisSign==='ambiguous'),
 t('axis evidence serialized',Number.isFinite(t0.varianceRatio)&&t0.faceAxis.length===3),
 t('limited samples inconclusive',inspectVisibility(T,root,{...opts,maxRays:1}).targets[0]?.visibility==='partial'));
 disk.geometry.dispose();cube.geometry.dispose();sample.geometry.dispose();opaqueMat.dispose();
 changes.forEach(c=>c.clones.forEach(m=>m.dispose()));[mat,cutmat,plain,unknownMat,one].forEach(m=>m.dispose());texture.dispose();root.traverse(m=>m.geometry?.dispose());plane.geometry.dispose();return tests
}
