export const release='027.6.2-r1';
// Closed, consistently oriented edge incidence after welding at 0.0001 model mm.
function closed(g){
 const p=g.attributes.position,ix=g.index,n=ix?.count??p.count;
 if(n<12||n>450000||n%3)return false;
 const ids=new Map(),edges=new Map(),vertices=[];
 for(let i=0;i<n;i++){
  const k=ix?ix.getX(i):i;
  if(vertices[k]==null){
   const a=[p.getX(k),p.getY(k),p.getZ(k)];if(!a.every(Number.isFinite))return false;
   const key=a.map(v=>Math.round(v*1e7)).join(',');
   if(!ids.has(key))ids.set(key,ids.size);
   vertices[k]=ids.get(key)
  }
  if(i%3!==2)continue;
  const tri=[i-2,i-1,i].map(j=>vertices[ix?ix.getX(j):j]);
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3];if(a===b)return false;
   const key=Math.min(a,b)*500000+Math.max(a,b),sign=a<b?1:-1;
   if(!edges.has(key))edges.set(key,sign);
   else if(edges.get(key)===-sign)edges.set(key,0);else return false
  }
 }
 return [...edges.values()].every(x=>x===0)
}
function intervals(hits){
 if(!hits.length)return [];
 hits.sort((a,b)=>a.d-b.d);
 const result=[];
 for(let i=0;i<hits.length;i++){
  const h=hits[i];if(!Number.isFinite(h.d)||Math.abs(h.cos)<1e-6||i&&h.d-hits[i-1].d<.0001)return null;
  if(Math.sign(h.cos)!==Math.sign(hits[0].cos)*(i%2?-1:1))return null;
  if(i%2)result.push([hits[i-1].d,h.d])
 }
 return hits.length%2?null:result
}
function spans(T,item,ray){
 const matrix=item.o.matrixWorld;
 if(Math.abs(matrix.determinant())<1e-18)return null;
 const local=ray.clone().applyMatrix4(matrix.clone().invert());
 return intervals(item.tree.raycast(local,T.DoubleSide).map(h=>({d:h.point.clone().applyMatrix4(matrix).distanceTo(ray.origin)*1000,cos:h.face.normal.dot(local.direction)})))
}
// Require closed topology plus all triangles tiled on the six AABB faces.
function boxSolid(T,item){
 const pos=item.g.attributes.position,ix=item.g.index,n=ix?.count??pos.count;
 if(n!==36||!item.closed)return false;
 const faces=Array(6).fill(0),size=item.box.getSize(new T.Vector3()).toArray();
 if(Math.min(...size)<1e-6)return false;
 for(let i=0;i<n;i+=3){
  const tri=[i,i+1,i+2].map(j=>new T.Vector3().fromBufferAttribute(pos,ix?ix.getX(j):j).applyMatrix4(item.o.matrixWorld));
  const k=faces.findIndex((_,j)=>tri.every(p=>Math.abs(p.getComponent(j%3)-(j<3?item.box.min:item.box.max).getComponent(j%3))<1e-9));
  if(k<0)return false;
  const area=new T.Triangle(...tri).getArea();
  if(Math.abs(area/(size[(k+1)%3]*size[(k+2)%3])-.5)>1e-6)return false;
  faces[k]++
 }
 return faces.every(x=>x===2)
}
function boxDepth(a,b){
 return 1000*Math.max(0,Math.min(...[0,1,2].flatMap(k=>[a.max.getComponent(k)-b.min.getComponent(k),b.max.getComponent(k)-a.min.getComponent(k)])))
}
export function sampleOverlap(T,a,b,box){
 const result={method:'bounded axial chord overlap, model mm',approval:false,separationDepthMm:null,maxSampleMm:null,valid:0,uncertain:0,attempted:0,axis:null,segmentMm:null};
 for(const item of [a,b])item.closed??=closed(item.g);
 result.closedEdges=[a.closed,b.closed];
 if(!a.closed||!b.closed)return {...result,status:'open-or-unverified'};
 if(box.isEmpty())return {...result,status:'disjoint'};
 if(boxSolid(T,a)&&boxSolid(T,b))result.separationDepthMm=boxDepth(a.box,b.box);
 if(Math.min(...box.getSize(new T.Vector3()).toArray())<=1e-9)return {...result,status:'zero-extent'};
 const size=box.getSize(new T.Vector3()),min=a.box.min.clone().min(b.box.min);
 for(let k=0;k<3;k++)for(const u of [.173,.479,.827])for(const v of [.219,.521,.781]){
  const start=box.min.clone(),dir=new T.Vector3().setComponent(k,1);
  start.setComponent(k,min.getComponent(k)-.001);
  for(const [j,t] of [[(k+1)%3,u],[(k+2)%3,v]])start.setComponent(j,start.getComponent(j)+t*size.getComponent(j));
  const ray=new T.Ray(start,dir),A=spans(T,a,ray),B=spans(T,b,ray);
  result.attempted++;
  if(!A||!B||A.length*B.length>4096){result.uncertain++;continue}
  result.valid++;
  for(const x of A)for(const y of B){
   const from=Math.max(x[0],y[0]),to=Math.min(x[1],y[1]);
   if(to-from>Math.max(.001,result.maxSampleMm??0)){
    result.maxSampleMm=to-from;result.axis='XYZ'[k];
    result.segmentMm=[from,to].map(t=>ray.at(t/1000,new T.Vector3()).multiplyScalar(1000).toArray())
   }
  }
 }
 result.status=result.maxSampleMm!==null?'sampled-overlap':result.valid?'no-positive-sample':'unknown';
 return result
}
function gap(hits){
 const z=hits.map(h=>h.point.z*1000).sort((a,b)=>a-b);
 const unique=z.filter((x,i)=>!i||x-z[i-1]>.005);
 return unique.length===2?unique[1]-unique[0]:null
}
function offsets(radius){
 const a=[[0,0]];
 for(let ring=1;ring<=3;ring++)for(let i=0;i<ring*12;i++){
  const t=i*Math.PI/(6*ring);a.push([Math.cos(t)*radius*ring/3,Math.sin(t)*radius*ring/3])
 }
 return a
}
// Rear ATX adapter uses the existing six-port evidence, never mutates visible materials.
export function rearGauge(T,assembly,depth,planeMm){
 const out={approval:false,ports:[],panelSpanMm:null,shieldSpanMm:null,scope:'local rear plane ±2 mm, panel and shield only, assumed round envelopes'};
 if(!Number.isFinite(planeMm)||depth?.ports?.length!==6)return {...out,status:'missing'};
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),steel=[],shield=[],panel=[],layers=[];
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
    const s=gap(a),t=gap(b);if(s!==null)panel.push(s);if(t!==null)layers.push(t);
    return [!!a.length,!!b.length]
   };
   for(const diameterMm of [3.5,6,8,10]){
    const points=offsets(diameterMm/2);let blocked=0,byCase=0,byShield=0;
    for(const [x,y] of points){const [a,b]=cast(x,y);if(a||b)blocked++;if(a)byCase++;if(b)byShield++}
    port.profiles.push({diameterMm,total:points.length,blocked,byCase,byShield,approval:false})
   }
   for(const d of [6,9,12])for(const sign of [-1,1]){cast(0,d*sign);cast(d*sign,0)}
  }
  const range=a=>a.length?{min:Math.min(...a),max:Math.max(...a),samples:a.length}:null;
  return {...out,status:'sampled',panelSpanMm:range(panel),shieldSpanMm:range(layers)}
 }finally{mat.dispose()}
}
export function clearanceTests(T){
 const test=(name,pass)=>({name,pass:!!pass}),box=new T.BoxGeometry(.01,.01,.01),plane=new T.PlaneGeometry(),h=(d,cos)=>({d,cos});
 const sample=intervals([h(4,1),h(2,-1)]),out=[
 test('closed box edge pairs',closed(box)),test('open sheet rejected',!closed(plane)),
 test('ordered chord',sample?.[0][1]-sample?.[0][0]===2),
 test('odd intersections unresolved',intervals([h(1,1)])===null),
 test('grazing rejected',intervals([h(0,0),h(1,-1)])===null),
 test('duplicate hit unresolved',intervals([h(1,1),h(1,-1)])===null),
 test('same winding rejected',intervals([h(1,1),h(2,1)])===null),
 test('diameter profile',offsets(4).length===73&&offsets(4).every(p=>Math.hypot(...p)<4.00001)),
 test('single surface not thickness',gap([{point:{z:0}}])===null),
 test('paired span',gap([{point:{z:0}},{point:{z:.0008}}])===.8),
 test('missing ports',rearGauge(T,null,null,0).status==='missing')];
 const a=new T.Box3(new T.Vector3(0,0,0),new T.Vector3(.01,.01,.01)),b=a.clone().translate(new T.Vector3(.005,.001,.002));
 out.push(test('separation along shortest axis',Math.abs(boxDepth(a,b)-5)<1e-6),test('touch depth zero',boxDepth(a,a.clone().translate(new T.Vector3(.01,0,0)))===0),test('contained box separation',Math.abs(boxDepth(a,new T.Box3(new T.Vector3(.003,.003,.003),new T.Vector3(.007,.007,.007)))-7)<1e-6));
 box.dispose();plane.dispose();return out
}