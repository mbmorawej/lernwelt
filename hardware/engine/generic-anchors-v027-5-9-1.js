// UHEE 027.5.9.1-r1: generic topology and planar boundary evidence.
// All dimensions are model-mm (glTF metre assumption), never physical certification.
import {fitCircularLoop} from './anchors-v027-4-3.js';
export const release='027.5.9.1-r1';
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a));
const finite=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),dist=(a,b)=>len(sub(a,b)),edge=(a,b)=>a<b?a+':'+b:b+':'+a;
const canonical=n=>{const i=n.reduce((k,v,j)=>Math.abs(v)>Math.abs(n[k])?j:k,0);return n[i]<0?mul(n,-1):n};
const area2=ps=>ps.reduce((s,p,i)=>{const q=ps[(i+1)%ps.length];return s+p[0]*q[1]-p[1]*q[0]},0)/2;
const inside=(p,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
const opts={weldMm:.005,planeMm:.015,normalDot:.999999,minAreaMm2:.15,maxTriangles:200000,maxVertices:300000,maxFeatures:500,maxPatches:200000,maxLoopVertices:512,maxCoaxialPairs:2000,maxGroupsPerMesh:512,maxRepresentativesPerGroup:4,maxPairChecks:150000};
function topology(vertices,indices,o){
 if(vertices.some(p=>!finite(p))||indices.length%3||indices.some(i=>!Number.isInteger(i)||i<0||i>=vertices.length))throw Error('Invalid static topology');
 const pts=[],lookup=new Map(),ids=vertices.map(p=>{const k=p.map(v=>Math.round(v/o.weldMm)).join(',');if(!lookup.has(k)){lookup.set(k,pts.length);pts.push(p)}return lookup.get(k)});
 const faces=[],edges=new Map();let degenerate=0;
 for(let i=0;i<indices.length;i+=3){const v=indices.slice(i,i+3).map(k=>ids[k]);if(new Set(v).size!==3){degenerate++;continue}
  const a=pts[v[0]],n=cross(sub(pts[v[1]],a),sub(pts[v[2]],a)),l=len(n);if(l<1e-10){degenerate++;continue}
  const f={v,n:mul(n,1/l),area:l/2,sourceTriangle:i/3};const j=faces.push(f)-1;
  for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3],key=edge(a,b);if(!edges.has(key))edges.set(key,[]);edges.get(key).push(j)}
 }
 return {pts,faces,edges,degenerate};
}
function orderedLoops(boundary,pts,max){
 const adj=new Map();for(const [a,b] of boundary){for(const [x,y] of [[a,b],[b,a]]){if(!adj.has(x))adj.set(x,[]);adj.get(x).push(y)}}
 const seen=new Set(),loops=[];let rejected=0;
 for(const start of adj.keys()){if(seen.has(start))continue;const component=[start];seen.add(start);for(let i=0;i<component.length;i++)for(const q of adj.get(component[i]))if(!seen.has(q)){seen.add(q);component.push(q)}
  if(component.length<3||component.length>max||component.some(k=>adj.get(k).length!==2)){rejected++;continue}
  const ordered=[start];let prev=start,cur=adj.get(start)[0];while(cur!==start&&ordered.length<=component.length){ordered.push(cur);const next=adj.get(cur).find(x=>x!==prev);prev=cur;cur=next}
  if(cur!==start||ordered.length!==component.length){rejected++;continue}loops.push(ordered.map(i=>pts[i]))
 }return {loops,rejected};
}
function describeLoop(points,n,o){
 const origin=points[0],vectors=points.map((p,i)=>sub(points[(i+1)%points.length],p)),long=vectors.reduce((a,b)=>len(b)>len(a)?b:a),projected=sub(long,mul(n,dot(long,n)));
 if(len(projected)<1e-8)return null;const u=canonical(unit(projected)),v=cross(n,u);
 const xy=points.map(p=>{const q=sub(p,origin);return [dot(q,u),dot(q,v)]}),z=points.map(p=>Math.abs(dot(sub(p,origin),n))),res=Math.max(...z),a=Math.abs(area2(xy));if(res>o.planeMm||a<o.minAreaMm2)return null;
 const lo=[0,1].map(i=>Math.min(...xy.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...xy.map(p=>p[i]))),size=hi.map((x,i)=>x-lo[i]),mid=lo.map((x,i)=>(x+hi[i])/2),center=add(origin,add(mul(u,mid[0]),mul(v,mid[1])));
 const circle=fitCircularLoop(points,{minRadius:.1,maxRadius:1e6,maxResidual:Math.max(o.planeMm,Math.min(...size)*.001)});
 let shape='polygon',dimensions={boundsMm:size,areaMm2:a},positionMm=center,axisU=null,axisV=null,roll='ambiguous';
 if(circle){shape='circle';dimensions={radiusMm:circle.radiusMm,diameterMm:2*circle.radiusMm,residualMm:circle.residualMm,areaMm2:a};positionMm=circle.positionMm}
 else if(size.every(x=>x>o.weldMm*4)){
  const tol=Math.max(o.planeMm,Math.min(...size)*.002),coverage=a/(size[0]*size[1]);
  const onEdge=xy.every(p=>Math.min(Math.abs(p[0]-lo[0]),Math.abs(p[0]-hi[0]),Math.abs(p[1]-lo[1]),Math.abs(p[1]-hi[1]))<=tol);
  const corners=[lo,[lo[0],hi[1]],hi,[hi[0],lo[1]]].every(c=>xy.some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<=tol*2));
  if(onEdge&&corners&&coverage>=.985&&coverage<=1.015){shape='rectangle';dimensions={widthMm:Math.max(...size),heightMm:Math.min(...size),areaMm2:a,coverage};axisU=size[0]>=size[1]?u:v;axisV=cross(n,axisU);roll=Math.abs(size[0]-size[1])<=tol?'quarter-turn ambiguous':'half-turn ambiguous'}
 }
 return {shape,dimensions,positionMm,axis:n,axisU,axisV,axisSign:'ambiguous',roll,quaternion:null,planarityResidualMm:res,vertexCount:points.length,points,origin,u,v,xy,area:a};
}
export function analyzeTopology(vertices,indices,options={}){
 const o={...opts,...options};if(vertices.length>o.maxVertices||indices.length/3>o.maxTriangles)return {status:'budget-exceeded',features:[],stats:{triangles:indices.length/3},approval:false};
 if(!Number.isFinite(o.weldMm)||o.weldMm<=0||!Number.isFinite(o.planeMm)||o.planeMm<=0)throw Error('Invalid geometry tolerance');const t=topology(vertices,indices,o),{pts,faces,edges}=t,seen=new Uint8Array(faces.length),features=[],stats={triangles:faces.length,degenerate:t.degenerate,weldedVertices:pts.length,nonManifoldEdges:[...edges.values()].filter(x=>x.length>2).length,patches:0,facesVisited:0,rejectedLoops:0,detectedFeatures:0,featureLimit:false,patchLimit:false,groupOverflow:0};
 const groups=new Map();const append=f=>{const id='feature-'+stats.detectedFeatures++;const d=f.dimensions,bin=v=>Math.round(Math.log(Math.max(v,.000001))/Math.log(1.02));const key=[f.kind,f.shape,...(f.shape==='circle'?[bin(d.radiusMm)]:[bin(d.widthMm),bin(d.heightMm)])].join(':');let group=groups.get(key);if(!group){if(groups.size>=o.maxGroupsPerMesh){stats.groupOverflow++;return}group={key,kind:f.kind,shape:f.shape,count:0,representatives:[]};groups.set(key,group)}group.count++;if(group.representatives.length<o.maxRepresentativesPerGroup)group.representatives.push({id,...f,quality:'measured-candidate',verified:false,approval:false})};
 for(let i=0;i<faces.length;i++){if(seen[i])continue;if(stats.patches>=o.maxPatches){stats.patchLimit=true;break}stats.patches++;
  const seed=faces[i],n=seed.n,p=pts[seed.v[0]],queue=[i],counts=new Map();seen[i]=1;let a=0;
  for(let j=0;j<queue.length;j++){const f=faces[queue[j]];a+=f.area;for(let k=0;k<3;k++){const x=f.v[k],y=f.v[(k+1)%3],key=edge(x,y);const old=counts.get(key);if(old)old.count++;else counts.set(key,{x,y,count:1});
   const neighbors=edges.get(key);if(neighbors.length!==2)continue;for(const z of neighbors){if(seen[z])continue;const other=faces[z];if(dot(other.n,n)<o.normalDot||other.v.some(v=>Math.abs(dot(sub(pts[v],p),n))>o.planeMm))continue;seen[z]=1;queue.push(z)}
  }}
  stats.facesVisited+=queue.length;if(a<o.minAreaMm2||queue.length<2)continue;
  const boundary=[...counts.values()].filter(e=>e.count===1).map(e=>[e.x,e.y]),l=orderedLoops(boundary,pts,o.maxLoopVertices);stats.rejectedLoops+=l.rejected;
  const normal=canonical(n),descs=l.loops.map(ps=>describeLoop(ps,normal,o)).filter(Boolean).sort((a,b)=>b.area-a.area);
  for(let j=0;j<descs.length;j++){const d=descs[j];if(d.shape==='polygon')continue;
   // Nesting is evidence for an inner contour, not proof of a through-hole or socket.
   const containers=descs.slice(0,j).filter(parent=>d.points.every(q=>{const v=sub(q,parent.origin);return inside([dot(v,parent.u),dot(v,parent.v)],parent.xy)}));
   const {points,origin,u,v,xy,area,...out}=d;
   append({...out,kind:containers.length%2?'inner-contour':'planar-contour',patchId:'patch-'+i,patchTriangles:queue.length,patchAreaMm2:a,method:'welded shared-edge coplanar triangle patch + closed contour',interpretation:'geometry only; may be a solid face, rim or opening'});
  }
 }
 const priority=f=>f.kind==='inner-contour'?0:f.shape==='circle'?1:2;const ordered=[...groups.values()].sort((a,b)=>priority(a.representatives[0])-priority(b.representatives[0])||b.representatives[0].dimensions.areaMm2-a.representatives[0].dimensions.areaMm2||a.key.localeCompare(b.key));
 for(let round=0;round<o.maxRepresentativesPerGroup;round++)for(const g of ordered){const f=g.representatives[round];if(f&&features.length<o.maxFeatures)features.push(f)}
 stats.featureLimit=features.length<stats.detectedFeatures;stats.retainedFeatures=features.length;stats.groupCount=groups.size;
 const groupSummary=ordered.map(g=>({key:g.key,kind:g.kind,shape:g.shape,count:g.count,representativeIds:g.representatives.filter(f=>features.includes(f)).map(f=>f.id)}));
 // Coaxial circle pairs are geometric hypotheses only, no bore/pin designation.
 const circles=features.filter(f=>f.shape==='circle'),pairs=[];let pairsTruncated=false,pairChecks=0;
 outer:for(let i=0;i<circles.length;i++)for(let j=i+1;j<circles.length;j++){if(++pairChecks>o.maxPairChecks){pairsTruncated=true;break outer}const a=circles[i],b=circles[j];if(Math.abs(dot(a.axis,b.axis))<.99999)continue;const d=sub(b.positionMm,a.positionMm),depth=Math.abs(dot(d,a.axis)),radial=len(sub(d,mul(a.axis,dot(d,a.axis)))),r=a.dimensions.radiusMm,tol=Math.max(o.planeMm,r*.002);
  if(depth<=o.planeMm||radial>tol||Math.abs(r-b.dimensions.radiusMm)>tol)continue;if(pairs.length>=o.maxCoaxialPairs){pairsTruncated=true;break outer}pairs.push({id:'coaxial-'+pairs.length,features:[a.id,b.id],positionMm:mul(add(a.positionMm,b.positionMm),.5),axis:a.axis,axisSign:'ambiguous',depthMm:depth,radiusMm:r,radialResidualMm:radial,kind:'coaxial-contour-pair',verified:false,approval:false});
 }
 return {status:stats.patchLimit?'partial':'sampled',features,groupSummary,coaxialPairs:pairs,stats:{...stats,pairsTruncated,pairChecks,pairScope:'retained circular representatives only'},approval:false};
}
export function inspectUniversalAnchors(root,report={},options={}){
 const o={...opts,...options};root.updateMatrixWorld(true);const meshes=[],skipped=[],features=[],coaxialPairs=[],pools=[];let triangles=0,vertices=0,ordinal=0,totalTriangles=0,visited=0,degenerate=0,detected=0;
 root.traverse(m=>{if(!m.isMesh||!m.geometry?.attributes.position)return;const meshId='mesh-'+ordinal++,g=m.geometry,p=g.attributes.position,idx=g.index,n=idx?.count??p.count;
 const base={meshId,name:m.name??'',sourcePath:report.meshes?.find(x=>x.id===meshId)?.path??null,inputTriangles:Math.floor(n/3),inputVertices:p.count};totalTriangles+=base.inputTriangles;
 let reason=m.isSkinnedMesh||m.isInstancedMesh||g.morphAttributes?.position?.length?'dynamic-geometry':n%3?'invalid-index-count':triangles+n/3>o.maxTriangles?'triangle-budget':vertices+p.count>o.maxVertices?'vertex-budget':null;
 if(reason){skipped.push({...base,reason});return}
 triangles+=n/3;vertices+=p.count;
 try{const e=m.matrixWorld.elements,vs=Array.from({length:p.count},(_,i)=>{const x=p.getX(i),y=p.getY(i),z=p.getZ(i);return [1000*(e[0]*x+e[4]*y+e[8]*z+e[12]),1000*(e[1]*x+e[5]*y+e[9]*z+e[13]),1000*(e[2]*x+e[6]*y+e[10]*z+e[14])]});
 const r=analyzeTopology(vs,Array.from({length:n},(_,i)=>idx?idx.getX(i):i),{...o,maxFeatures:o.maxGroupsPerMesh*o.maxRepresentativesPerGroup});
 visited+=r.stats.facesVisited??0;degenerate+=r.stats.degenerate??0;detected+=r.stats.detectedFeatures??0;
 const row={...base,status:r.status,stats:r.stats,detectedFeatures:r.stats.detectedFeatures??0,representativePool:r.features.length,retainedFeatures:0,groups:r.groupSummary??[]};meshes.push(row);
 const candidates=r.features.map(f=>({...f,id:meshId+'/'+f.id,meshId,sourcePath:base.sourcePath,assetSha256:report.sha256??null}));
 const pairs=(r.coaxialPairs??[]).map(pair=>({...pair,id:meshId+'/'+pair.id,features:pair.features.map(x=>meshId+'/'+x),meshId,assetSha256:report.sha256??null}));
 pools.push({row,candidates,pairs});
 }catch(e){skipped.push({...base,reason:'analysis-error',error:String(e.message??e)})}});
 // Round robin across all meshes, not traversal-order exhaustion. Each pool internally groups repeated facets.
 for(let round=0;features.length<o.maxFeatures&&pools.some(p=>p.candidates.length>round);round++)for(const p of pools){if(features.length>=o.maxFeatures)break;if(p.candidates[round]){features.push(p.candidates[round]);p.row.retainedFeatures++}}
 const retained=new Set(features.map(f=>f.id));let pairCandidates=0;for(const p of pools){pairCandidates+=p.pairs.length;for(const pair of p.pairs)if(pair.features.every(id=>retained.has(id))&&coaxialPairs.length<o.maxCoaxialPairs)coaxialPairs.push(pair);for(const g of p.row.groups)g.representativeIds=g.representativeIds.map(x=>p.row.meshId+'/'+x).filter(x=>retained.has(x))}
 const processed=visited+degenerate,fullyProcessed=meshes.filter(m=>m.status==='sampled'&&(m.stats.facesVisited??0)+(m.stats.degenerate??0)===m.inputTriangles).length;
 return {release,status:!meshes.length?'unknown':skipped.length||fullyProcessed!==ordinal?'partial':'sampled',assetSha256:report.sha256??null,coordinateSystem:'root world, glTF Y-up',unit:'model-mm',physicalScaleVerified:false,tolerances:{weldMm:o.weldMm,planeMm:o.planeMm,normalDot:o.normalDot,minAreaMm2:o.minAreaMm2},budgets:{maxTriangles:o.maxTriangles,maxVertices:o.maxVertices,maxFeatures:o.maxFeatures,maxPatchesPerMesh:o.maxPatches,maxLoopVertices:o.maxLoopVertices,maxCoaxialPairs:o.maxCoaxialPairs,maxGroupsPerMesh:o.maxGroupsPerMesh,maxRepresentativesPerGroup:o.maxRepresentativesPerGroup,maxPairChecks:o.maxPairChecks},trianglesScanned:triangles,verticesScanned:vertices,coverage:{totalMeshes:ordinal,enteredMeshes:meshes.length,fullyProcessedMeshes:fullyProcessed,totalTriangles,visitedNondegenerateTriangles:visited,degenerateTriangles:degenerate,accountedTriangles:processed,trianglePercent:totalTriangles?100*processed/totalTriangles:null,scope:'triangle traversal only, not completeness of feature detection'},retention:{detected,retained:features.length,omitted:detected-features.length,groupOverflow:meshes.reduce((n,m)=>n+m.stats.groupOverflow,0),pairCandidates,pairsRetained:coaxialPairs.length,method:'dimension groups (2% log bins), inner/circle priority, round robin across meshes; not geometric deduplication',pairScope:'retained representative subset, not exhaustive'},meshes,skipped,features,coaxialPairs,nameHints:(report.candidates??[]).map(x=>({...x,quality:'semantic-hint',verified:false})),verifiedAnchors:[],approval:false,limitations:['Static triangle topology only; grouped retention does not imply feature completeness','Welding grid is approximate; material splits are not merged across meshes','Planar contour is not a mating point; axis polarity and roll unresolved','Coaxial pairs sampled from representatives only','No standard type, pinout, insertion clearance or physical scale inferred','No source mesh mutation; no automatic approval']};
}
export function attachAnchorEvidence(u,scans){
 u.release=release;u.anchorEngine={release,scans:[],approval:false};
 for(const x of u.scans){const a=scans[x.key]?.universalAnchors;if(!a)continue;const p=x.passport;p.geometricAnchorCandidates=a.features.map(f=>({id:f.id,kind:f.kind,shape:f.shape,positionMm:f.positionMm,axis:f.axis,axisU:f.axisU,axisV:f.axisV,axisSign:f.axisSign,roll:f.roll,dimensions:f.dimensions,meshId:f.meshId,sourceSha256:a.assetSha256,quality:'measured-candidate',verified:false}));p.evidence.push({kind:'generic-anchor-scan',version:release,assetSha256:a.assetSha256,scope:'candidate geometry only'});u.anchorEngine.scans.push({key:x.key,status:a.status,features:a.features.length,coaxialPairs:a.coaxialPairs.length,nameHints:a.nameHints.length,triangles:a.trianglesScanned,coverage:a.coverage,retention:a.retention,skipped:a.skipped.length,verified:0})}
 return u;
}
export function runGenericAnchorTests(T){
 const rect=[[0,0,0],[20,0,0],[20,10,0],[0,10,0]],idx=[0,1,2,0,2,3],scan=(v,i,o)=>analyzeTopology(v,i,o),r=scan(rect,idx),f=r.features[0],rot=p=>[p[0]*.6-p[1]*.8+7,p[0]*.8+p[1]*.6+9,p[2]+3],rr=scan(rect.map(rot),idx);
 const ring=(radius,z)=>Array.from({length:32},(_,i)=>[radius*Math.cos(i*Math.PI/16),radius*Math.sin(i*Math.PI/16),z]);
 const ann=ring(5,0).concat(ring(2,0)),ai=Array.from({length:32},(_,i)=>{const j=(i+1)%32;return [i,j,32+j,i,32+j,32+i]}).flat(),ar=scan(ann,ai);
 const double=scan(ann.concat(ann.map(p=>[p[0],p[1],p[2]+3])),ai.concat(ai.map(i=>i+64)));
 const ell=scan(ann.map(p=>[2*p[0],p[1],p[2]]),ai),tri=scan(rect,[0,1,2]),nonMan=scan(rect,idx.concat([0,2,1])),cut=scan(rect,idx,{maxTriangles:1});
 const raw=JSON.stringify(rect),root=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(.02,.01,.004),new T.MeshBasicMaterial());mesh.name='unnamed';root.add(mesh);mesh.position.set(.03,.04,.05);const src=Array.from(mesh.geometry.attributes.position.array),m=inspectUniversalAnchors(root,{sha256:'f'.repeat(64),candidates:[{type:'usb',positionMm:[1,2,3]}]});mesh.name='fake cpu socket';const m2=inspectUniversalAnchors(root);const boxOk=m.features.length>=6&&m.features.every(x=>x.shape==='rectangle'),untouched=src.every((x,i)=>x===mesh.geometry.attributes.position.array[i]);mesh.geometry.dispose();mesh.material.dispose();
 const t=(name,pass)=>({name,pass:!!pass});
 return [t('rectangle patch measured',f?.shape==='rectangle'&&Math.abs(f.dimensions.widthMm-20)<1e-6&&Math.abs(f.dimensions.heightMm-10)<1e-6),t('rotated and translated rectangle',rr.features[0]?.shape==='rectangle'&&dist(rr.features[0].positionMm,rot([10,5,0]))<1e-6),t('orthogonal frame',Math.abs(dot(f.axisU,f.axisV))<1e-8&&dot(cross(f.axisU,f.axisV),f.axis)>.999),t('inner circular contour in annulus',ar.features.some(x=>x.kind==='inner-contour'&&x.shape==='circle'&&Math.abs(x.dimensions.radiusMm-2)<1e-5)),t('outer circular contour not called hole',ar.features.some(x=>x.kind==='planar-contour'&&x.shape==='circle')),t('coaxial separate planes',double.coaxialPairs.some(p=>Math.abs(p.depthMm-3)<1e-6)),t('ellipse not circular',ell.features.every(x=>x.shape!=='circle')),t('single triangle not interface',tri.features.length===0),t('nonmanifold recorded',nonMan.stats.nonManifoldEdges>0),t('budget failure explicit',cut.status==='budget-exceeded'),t('closed solid box surfaces not holes',boxOk&&m.features.every(x=>x.kind==='planar-contour')),t('name independent features',m.features.length===m2.features.length&&m.features.every((x,i)=>x.shape===m2.features[i].shape&&dist(x.positionMm,m2.features[i].positionMm)<1e-8)),t('semantic hints separate',m.nameHints.length===1&&m.nameHints[0].quality==='semantic-hint'),t('world transform applied',m.features.some(x=>Math.abs(x.positionMm[0]-40)<.001)),t('source asset trace',m.features.every(x=>x.assetSha256==='f'.repeat(64))),t('geometry immutable',untouched&&JSON.stringify(rect)===raw),t('axis sign and roll unresolved',m.features.every(x=>x.axisSign==='ambiguous'&&x.quaternion===null)),t('empty scan stays unknown',inspectUniversalAnchors(new T.Group()).status==='unknown'),t('never approves',!m.approval&&!m.physicalScaleVerified&&m.verifiedAnchors.length===0&&m.features.every(x=>!x.verified&&!x.approval))];
}

export function runCoverageTests(T){
 const root=new T.Group(),material=new T.MeshBasicMaterial(),add=(n,x)=>{const m=new T.Mesh(new T.BoxGeometry(.02,.01,.004),material);m.name=n;m.position.x=x;root.add(m);return m};for(let i=0;i<8;i++)add('dense-'+i,i*.04);add('late',.5);
 const a=inspectUniversalAnchors(root,{}, {maxFeatures:9}),b=inspectUniversalAnchors(root,{}, {maxFeatures:9}),c=inspectUniversalAnchors(root,{}, {maxFeatures:1}),d=inspectUniversalAnchors(root,{}, {maxTriangles:12}),e=inspectUniversalAnchors(root,{}, {maxPatches:1}),f=inspectUniversalAnchors(root,{}, {maxGroupsPerMesh:1,maxRepresentativesPerGroup:1});
 const t=(name,pass)=>({name,pass:!!pass});const tests=[t('retention cannot stop mesh analysis',a.coverage.fullyProcessedMeshes===9&&c.coverage.fullyProcessedMeshes===9),t('late mesh gets representative',a.features.some(x=>x.meshId==='mesh-8')),t('actual triangle traversal accounted',a.coverage.accountedTriangles===108&&a.coverage.trianglePercent===100),t('retention counts separate',a.retention.detected===54&&a.retention.retained===9&&a.retention.omitted===45),t('deterministic representative allocation',JSON.stringify(a.features)===JSON.stringify(b.features)),t('budget skip precise',d.status==='partial'&&d.skipped.length===8&&d.skipped.every(x=>x.reason==='triangle-budget')),t('patch budget records true partial coverage',e.status==='partial'&&e.coverage.accountedTriangles<108),t('group overflow does not stop traversal',f.coverage.fullyProcessedMeshes===9&&f.retention.groupOverflow>0),t('all pair references retained',a.coaxialPairs.every(p=>p.features.every(id=>a.features.some(x=>x.id===id))))];root.traverse(m=>m.geometry?.dispose());material.dispose();return tests;
}
