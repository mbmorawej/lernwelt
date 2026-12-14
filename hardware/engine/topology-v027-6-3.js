import {sampleOverlap} from './clearance-v027-6-2.js';
export const release='027.6.3-r1';
// Work in world metres. Exact shared positions only. Never cap an open rim.
export function topology(T,root,build=false){
 const report={status:'complete',approval:false,meshCount:0,triangles:0,openEdges:0,nonManifold:0,windingErrors:0,sharedSeams:0,degenerate:0,closed:0,rebuilt:0,flipped:0,components:[],boundarySamplesMm:[],skipped:[]};
 const shells=[],vertices=[],keys=new Map(),edges=new Map(),faces=[],adj=[],q=new T.Vector3();
 root.updateWorldMatrix(true,true);
 root.traverse(m=>{
  if(!m.isMesh)return;
  const id=report.meshCount++,g=m.geometry,p=g?.attributes?.position,idx=g?.index,n=idx?.count??p?.count;
  if(!p||!n||n%3||m.isInstancedMesh||m.isSkinnedMesh||g.morphAttributes?.position?.length||report.triangles+n/3>150000||g.drawRange.start!==0||g.drawRange.count<n){
   report.skipped.push(id);report.status='partial';return
  }
  report.triangles+=n/3;
  const ids=new Map();
  function vertex(i){
   const j=idx?idx.getX(i):i;
   if(ids.has(j))return ids.get(j);
   q.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld);
   if(!q.toArray().every(Number.isFinite))return -1;
   const k=q.toArray().join(',');
   if(!keys.has(k)){keys.set(k,vertices.length);vertices.push(q.clone())}
   const v=keys.get(k);ids.set(j,v);return v
  }
  for(let i=0;i<n;i+=3){
   const tri=[vertex(i),vertex(i+1),vertex(i+2)];
   if(tri.includes(-1)||new Set(tri).size<3||new T.Triangle(...tri.map(v=>vertices[v])).getArea()<1e-18){report.degenerate++;if(tri.includes(-1))report.status='partial';continue}
   const f=faces.length;faces.push({tri,id,open:0,bad:0});adj.push([]);
   for(let j=0;j<3;j++){
    const a=tri[j],b=tri[(j+1)%3],k=Math.min(a,b)*500000+Math.max(a,b);
    if(!edges.has(k))edges.set(k,[]);
    edges.get(k).push({f,a,b})
   }
  }
 });
 for(const list of edges.values()){
  const [a,b]=list;
  if(list.length===1){
   report.openEdges++;faces[a.f].open++;
   if(report.boundarySamplesMm.length<32)report.boundarySamplesMm.push([a.a,a.b].map(k=>vertices[k].toArray().map(x=>x*1000)));
  }else if(list.length!==2){
   report.nonManifold++;for(const x of list)faces[x.f].bad++
  }else{
   const parity=+(a.a===b.a);report.windingErrors+=parity;
   if(faces[a.f].id!==faces[b.f].id)report.sharedSeams++;
   adj[a.f].push([b.f,parity]);adj[b.f].push([a.f,parity])
  }
 }
 const signs=new Int8Array(faces.length).fill(-1);
 for(let start=0;start<faces.length;start++){
  if(signs[start]!==-1)continue;
  const group=[start],ids=new Set();signs[start]=0;
  let open=0,bad=0,conflict=false,vol=0;
  const ref=vertices[faces[start].tri[0]];
  for(let i=0;i<group.length;i++){
   const f=group[i],face=faces[f];ids.add(face.id);open+=face.open;bad+=face.bad;
   for(const [to,parity] of adj[f]){
    const next=signs[f]^parity;
    if(signs[to]===-1){signs[to]=next;group.push(to)}else if(signs[to]!==next)conflict=true
   }
   const [a,b,c]=face.tri.map(j=>vertices[j].clone().sub(ref));
   vol+=(signs[f]?-1:1)*a.dot(b.cross(c))/6
  }
  const eligible=!open&&!bad&&!conflict&&Math.abs(vol)>1e-15&&group.length>=4;
  const flips=eligible?group.reduce((n,f)=>n+(signs[f]^+(vol<0)),0):0;
  const item={index:report.components.length,meshIds:[...ids],triangles:group.length,openEdges:open,nonManifoldIncidences:bad,conflict,eligible,flips};
  if(item.index>=4096){report.status='partial';break}
  report.components.push(item);
  if(!eligible)continue;
  report.closed++;report.flipped+=flips;
  if(ids.size>1||flips)report.rebuilt++;
  if(!build)continue;
  const data=new Float64Array(group.length*9);
  for(const [i,f] of group.entries()){
   const [a,b,c]=faces[f].tri;
   const tri=(signs[f]^+(vol<0))?[a,c,b]:[a,b,c];
   tri.forEach((v,j)=>vertices[v].toArray(data,9*i+3*j))
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(data,3));g.computeBoundingBox();g.computeVertexNormals();
  shells.push({g,o:{matrixWorld:new T.Matrix4()},box:g.boundingBox.clone(),ids,index:item.index})
 }
 if(!faces.length)report.status='empty';
 return {report,shells}
}
export function recheck(T,BVH,caseRoot,boardRoot,hits){
 const A=topology(T,caseRoot,true),B=topology(T,boardRoot,true),cache=new Map();
 const data={release,approval:false,case:A.report,board:B.report,results:[],limitations:['Exact shared-edge reconstruction only','No hole filling, no self-intersection proof','Each chord concerns a shell pair, not necessarily the original intersection site']};
 let work=0;
 try{
  for(const [index,h] of hits.entries()){
   const row={index,tests:[],status:'no-closed-pair',approval:false};data.results.push(row);
   if(A.report.status!=='complete'||B.report.status!=='complete'){row.status='partial-source';continue}
   const region=new T.Box3(...[h.overlapBoundsMm.minMm,h.overlapBoundsMm.maxMm].map(v=>new T.Vector3(...v).multiplyScalar(.001))).expandByScalar(1e-7);
   outer:for(const a of A.shells){
    if(!a.ids.has(h.caseId)||!a.box.intersectsBox(region))continue;
    for(const b of B.shells){
     if(++work>150000||row.tests.length>=32){row.status='budget';break outer}
     if(!b.ids.has(h.boardId)||!b.box.intersectsBox(region)||!a.box.intersectsBox(b.box))continue;
     const key=a.index+'-'+b.index;
     if(!cache.has(key)){
      if(cache.size>=128){row.status='budget';break outer}
      for(const x of [a,b])x.tree??=new BVH(x.g,{indirect:true});
      cache.set(key,sampleOverlap(T,a,b,a.box.clone().intersect(b.box)))
     }
     row.tests.push({shells:[a.index,b.index],measurement:cache.get(key)});row.status='checked'
    }
   }
  }
  return data
 }finally{for(const x of [...A.shells,...B.shells])x.g.dispose()}
}
function offsets(radius){
 const a=[[0,0]];
 for(let ring=1;ring<=3;ring++)for(let i=0;i<ring*12;i++){
  const t=i*Math.PI/(6*ring);a.push([Math.cos(t)*radius*ring/3,Math.sin(t)*radius*ring/3])
 }
 return a
}
// Rear ATX adapter uses the existing six-port evidence, never mutates visible materials.
export function openingStudy(T,assembly,depth,planeMm,baseline){
 const cuts=(baseline?.ports??[]).filter(p=>p.profiles.some(x=>x.diameterMm===8&&x.byCase>0)).map(p=>p.centerMm);const out={radiusMm:4.1,cuts,method:"virtual steel-only cylindrical exclusion, original geometry unchanged",approval:false,ports:[],scope:'local rear plane ±2 mm, panel and shield only, assumed round envelopes'};
 if(!Number.isFinite(planeMm)||depth?.ports?.length!==6)return {...out,status:'missing'};
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),steel=[],shield=[];
 try{
  assembly.updateMatrixWorld(true);
  for(const [i,group] of assembly.children.entries())group.traverse(m=>{
   if(!m.isMesh||!(i===0?/steel.chassis.panels/i:/rear.io.shield/i).test(m.name))return;
   const proxy=new T.Mesh(m.geometry,mat);proxy.matrixWorld.copy(m.matrixWorld);
   (i===0?steel:shield).push(proxy)
  });
  if(!steel.length||!shield.length)return {...out,status:'missing'};
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),0,.004);
  for(const p of depth.ports){
   const center=p.samples?.[0]?.originMm;
   if(!center?.every(Number.isFinite)||center.length!==3)return {...out,status:'invalid'};
   const port={mesh:p.mesh,centerMm:center.slice(0,2),profiles:[]};out.ports.push(port);
   const cast=(dx,dy)=>{
    ray.ray.origin.set((center[0]+dx)/1000,(center[1]+dy)/1000,(planeMm-2)/1000);
    const a=ray.intersectObjects(steel,false),b=ray.intersectObjects(shield,false);
    const relieved=cuts.some(([x,y])=>Math.hypot(center[0]+dx-x,center[1]+dy-y)<=4.1);
    return [!!a.length&&!relieved,!!b.length]
   };
   for(const diameterMm of [3.5,6,8,10]){
    const points=offsets(diameterMm/2);let blocked=0,byCase=0,byShield=0;
    for(const [x,y] of points){const [a,b]=cast(x,y);if(a||b)blocked++;if(a)byCase++;if(b)byShield++}
    port.profiles.push({diameterMm,total:points.length,blocked,byCase,byShield,approval:false})
   }
   
  }
  return {...out,status:'sampled'}
 }finally{mat.dispose()}
}

export function topologyTests(T){
 const t=(name,pass)=>({name,pass:!!pass}),root=new T.Group(),mat=new T.MeshBasicMaterial();
 const geo=new T.BoxGeometry(.02,.02,.02),raw=geo.toNonIndexed(),src=raw.attributes.position.array;
 const add=values=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(values,3));const m=new T.Mesh(g,mat);root.add(m);return m};
 const first=add(src.slice(0,18)),b=topology(T,root).report;
 const rest=add(src.slice(18)),c=topology(T,root).report;
 const p=first.geometry.attributes.position.array;
 for(let i=3;i<6;i++)[p[i],p[i+3]]=[p[i+3],p[i]];
 const saved=p.slice(),d=topology(T,root,true);
 const e=d.shells.length?topology(T,new T.Mesh(d.shells[0].g,mat)).report:null;
 add(src.slice(0,9));const f=topology(T,root).report;
 const test=[t('open sheet preserved',b.openEdges===4&&b.closed===0),t('cross-mesh seam',c.sharedSeams===4&&c.closed===1),t('winding conflict counted',d.report.windingErrors===3),
 t('repair of flipped triangle',d.report.flipped===1),t('rechecked shell',e?.windingErrors===0&&e.closed===1),
 t('source untouched',saved.every((x,i)=>x===p[i])),t('nonmanifold refused',f.nonManifold>0&&!f.closed),
 t('empty topology',topology(T,new T.Group()).report.status==='empty'),t('no assembly release',!d.report.approval),t('missing aperture data',openingStudy(T,null,null,0,null).status==='missing')];
 root.children.forEach(m=>m.geometry.dispose());d.shells.forEach(x=>x.g.dispose());geo.dispose();raw.dispose();mat.dispose();return test
}