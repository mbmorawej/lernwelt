// Static mesh inventory and independent display / assembly states.
export const release='027.6.4-r1';
const axes=['X','Y','Z'],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function inventory(T,root){
 root.updateWorldMatrix(true,true);
 const rows=[],box=new T.Box3(),skipped=[];let total=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,p=g?.attributes?.position,n=g?.index?.count??p?.count,id='mesh-'+(rows.length+skipped.length);
  if(!p||!n||n%3||o.isSkinnedMesh||o.isInstancedMesh||g.morphAttributes?.position?.length||total+n>1600000||p.count>650000||g.drawRange.start!==0||g.drawRange.count<n){skipped.push(id);return}
  const xyz=new Float64Array(p.count*3),q=new T.Vector3(),bounds=new T.Box3();
  for(let i=0;i<p.count;i++){
   q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   if(!Number.isFinite(q.x+q.y+q.z)){skipped.push(id);return}
   bounds.expandByPoint(q);q.toArray(xyz,i*3)
  }
  total+=n;box.union(bounds);
  const size=bounds.getSize(new T.Vector3()).toArray(),k=size.indexOf(Math.min(...size)),sorted=size.slice().sort((a,b)=>a-b);
  const flat=sorted[1]>0&&sorted[0]<sorted[1]*.16;
  const path=[];for(let m=o;m!==root&&m.parent;m=m.parent)path.unshift(m.parent.children.indexOf(m));
  rows.push({id,path:path.join('/'),label:o.name||id,xyz,idx:g.index,n,o,bounds,axis:k,flat,area:sorted[1]*sorted[2],sizeMm:size.map(x=>1000*x),role:'unknown',view:'normal',removed:false,opened:false,hinge:null})
 });
 const center=box.getCenter(new T.Vector3()),span=Math.max(...box.getSize(new T.Vector3()).toArray(),1e-8);
 for(const r of rows)r.candidate=r.flat&&r.area>=span**2*.045;
 return {rows,skipped,center,span,box}
}
export const directions=[[0,0],[Math.PI,0],[Math.PI/2,0],[-Math.PI/2,0],[0,Math.PI/2],[0,-Math.PI/2]];
function moved(T,r){
 if(!r.opened||!r.hinge)return r.xyz;
 const {axis,point,angle}=r.hinge,q=new T.Vector3(),p=new T.Vector3(...point).multiplyScalar(.001),u=new T.Vector3().setComponent(axis,1),out=new Float64Array(r.xyz.length);
 for(let i=0;i<out.length;i+=3)q.fromArray(r.xyz,i).sub(p).applyAxisAngle(u,angle*Math.PI/180).add(p).toArray(out,i);
 return out
}
// Orthographic z-buffer. Counts first geometric surfaces, independent of material alpha and names.
export function project(T,model,opt={}){
 const {rows,center,span}=model,{width:w=160,height:h=160,angles=[0,0],zoom=1,omit=new Set(),baseline=false,only=null,ghost=false}=opt;
 const [yaw,pitch]=angles,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const scale=.9*Math.min(w,h)*zoom/span;
 const owner=new Int32Array(w*h).fill(-1),depth=new Float64Array(w*h).fill(-Infinity),shade=new Uint8Array(w*h);
 for(let j=0;j<rows.length;j++){
  const r=rows[j];if(omit.has(r.id)||!baseline&&(r.removed||r.view==='hidden'||only&&!only.has(r.id)||(r.view==='glass')!==ghost))continue;
  const src=baseline?r.xyz:moved(T,r),pts=new Float64Array(src.length);
  for(let i=0;i<src.length;i+=3){
   const x=src[i]-center.x,y=src[i+1]-center.y,z=src[i+2]-center.z,t=sy*x+cy*z;
   pts[i]=w/2+scale*(cy*x-sy*z);pts[i+1]=h/2-scale*(cp*y-sp*t);pts[i+2]=scale*(sp*y+cp*t)
  }
  const pos=i=>3*(r.idx?r.idx.getX(i):i);
  for(let i=0;i<r.n;i+=3){
   const a=pos(i),b=pos(i+1),c=pos(i+2),x=pts[a],y=pts[a+1],z=pts[a+2],dx=pts[b]-x,dy=pts[b+1]-y,dz=pts[b+2]-z,ex=pts[c]-x,ey=pts[c+1]-y,ez=pts[c+2]-z,D=dx*ey-dy*ex;
   if(!Number.isFinite(D)||Math.abs(D)<1e-8)continue;
   const lo=Math.max(0,Math.floor(Math.min(x,x+dx,x+ex))),hi=Math.min(w-1,Math.ceil(Math.max(x,x+dx,x+ex)));
   const top=Math.max(0,Math.floor(Math.min(y,y+dy,y+ey))),bottom=Math.min(h-1,Math.ceil(Math.max(y,y+dy,y+ey)));
   const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez;
   const light=clamp(115+115*Math.sign(D)*(-.35*nx-.5*ny+.72*D)/Math.hypot(nx,ny,D),56,245);
   for(let v=top;v<=bottom;v++)for(let u=lo;u<=hi;u++){
    const s=((u+.5-x)*ey-(v+.5-y)*ex)/D,t=((v+.5-y)*dx-(u+.5-x)*dy)/D;
    if(s<0||t<0||s+t>1)continue;
    const d=z+s*dz+t*ez,k=v*w+u;if(d>depth[k]){depth[k]=d;owner[k]=j;shade[k]=light}
   }
  }
 }
 const counts=Array(rows.length).fill(0);for(const j of owner)if(j>=0)counts[j]++;
 return {owner,counts,shade,depth}
}
export function compare(T,model,from,to){
 return model.rows.flatMap((r,i)=>from.counts[i]===to.counts[i]?[]:[{id:r.id,label:r.label,before:from.counts[i],after:to.counts[i]}]).sort((a,b)=>(b.after-b.before)-(a.after-a.before))
}
export function survey(T,root){
 const m=inventory(T,root),rows=m.rows.map(({id,path,label,sizeMm,candidate,axis})=>({id,path,label,sizeMm,candidate,thinAxis:axes[axis],role:'unknown'}));
 const views=directions.map((angles,k)=>{
  const base=project(T,m,{angles,baseline:true}),axis=[2,2,0,0,1,1][k];
  const choices=m.rows.map((r,i)=>({r,n:base.counts[i]})).filter(x=>x.r.candidate&&x.r.axis===axis&&x.n>=16).sort((a,b)=>b.n-a.n).slice(0,3);
  return {direction:(k%2?'-':'+')+axes[axis],counts:base.counts,probes:choices.map(({r})=>({omitted:r.id,changes:compare(T,m,base,project(T,m,{angles,baseline:true,omit:new Set([r.id])}))}))}
 });
 return {release,rows,skipped:m.skipped,views,approval:false,method:'160x160 orthographic geometry, six axes, up to three visible broad thin surfaces per side. Omission for visibility only. No inferred fasteners.'}
}
export function operate(rows,ids,op){
 const selected=rows.filter(r=>ids.has(r.id));if(!selected.length)return false;
 if(op==='remove'&&selected.some(r=>r.role!=='removable'))return false;
 if(op==='open'&&selected.some(r=>r.role!=='hinged'||!r.hinge||r.removed))return false;
 for(const r of selected){
  if(['normal','hidden','glass'].includes(op))r.view=op;
  if(op==='remove'){r.removed=true;r.opened=false}
  if(op==='mount'){r.removed=false;r.view='normal'}
  if(op==='open'||op==='close')r.opened=op==='open'
 }
 return true
}
export async function interactions(T,model,ids){
 const {MeshBVH}=await import('https://esm.sh/three-mesh-bvh@0.8.3?deps=three@0.170.0');
 const items=[],pairs=[];let tests=0,broad=0;
 const result={approval:false,status:model.skipped.length?'partial':'complete',pairs,scope:'selected mounted meshes against other mounted meshes, static surfaces only'};
 try{
  for(const r of model.rows){
   if(r.removed)continue;
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(moved(T,r).slice(),3));if(r.idx)g.setIndex(r.idx.clone());g.computeBoundingBox();
   items.push({g,r,selected:ids.has(r.id)})
  }
  const I=new T.Matrix4();
  outer:for(const a of items.filter(x=>x.selected))for(const b of items){
   if(b.selected)continue;
   if(++broad>250000){result.status='partial';break outer}
   if(!a.g.boundingBox.intersectsBox(b.g.boundingBox))continue;
   if(++tests>750){result.status='partial';break outer}
   a.tree??=new MeshBVH(a.g,{indirect:true});b.tree??=new MeshBVH(b.g,{indirect:true});b.g.boundsTree=b.tree;
   if(a.tree.intersectsGeometry(b.g,I))pairs.push([a.r.id,b.r.id])
  }
  return {...result,tests,broad,selectedMounted:items.filter(i=>i.selected).length,active:items.length}
 }finally{items.forEach(i=>i.g.dispose())}
}

export function componentTests(T){
 const g=new T.Group();
 for(let z of [0,.3]){const a=new T.Mesh(new T.BoxGeometry(1,1,.04));a.position.z=z;g.add(a)}
 const m=inventory(T,g),ids=new Set(['mesh-1']),r=m.rows[1],out=[],check=(name,pass)=>out.push({name:'Bauteile · '+name,pass:!!pass});
 check('Fläche',r.candidate&&survey(T,g).views[0].probes[0].changes.some(x=>x.id==='mesh-0'&&x.after>x.before));
 check('Unbekannt bleibt montiert',!operate(m.rows,ids,'remove'));
 operate(m.rows,ids,'hidden');check('Nur Ansicht',!r.removed&&project(T,m).counts[0]>0&&project(T,m,{baseline:true}).counts[0]===0);
 r.role='removable';operate(m.rows,ids,'remove');check('Ausbau',r.removed&&g.children[1].visible);
 operate(m.rows,ids,'mount');check('Einbau',!r.removed&&r.view==='normal');
 r.role='hinged';check('Drehachse erforderlich',!operate(m.rows,ids,'open'));
 r.hinge={point:[0,0,0],axis:1,angle:90};operate(m.rows,ids,'open');check('Drehung',moved(T,r)[0]!==r.xyz[0]);operate(m.rows,ids,'close');check('Rückkehr',moved(T,r)===r.xyz);
 g.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});return out
}
export function setupComponents(T,sources){
 const dlg=document.createElement('dialog');document.body.append(dlg);
 dlg.style.cssText='width:min(1080px,96vw);max-height:94vh;overflow:auto;background:#102338;color:#e3efff;border:1px solid #43869e;border-radius:20px;padding:18px';
 dlg.innerHTML='<style>dialog::backdrop{background:#020a17cc}.cpgrid{display:grid;grid-template-columns:1.15fr 1fr;gap:14px}.cpgrid>*{min-width:0}.cpgrid button,.cpgrid select,.cpgrid input{width:auto;max-width:100%;margin:3px;padding:7px;background:#203e56;color:white;border:1px solid #48728b;border-radius:7px}.cpgrid button:hover{background:#136e82}.cpgrid label{display:block;cursor:pointer;overflow-wrap:anywhere}.cpgrid input[type=checkbox]{accent-color:cyan}.cpgrid pre{color:#8ceadc;white-space:pre-wrap;overflow-wrap:anywhere;max-height:135px;overflow:auto}.cpgrid summary{cursor:pointer;color:#9ce3ff;padding:8px 0}@media(max-width:740px){.cpgrid{grid-template-columns:1fr}}</style><button id="done" style="float:right">Zurück</button><h2>Bauteile &amp; Abdeckungen</h2><div class="cpgrid"><div><select id="src" aria-label="Modell"></select><select id="dir" aria-label="Blickrichtung"><option>Vorne +Z</option><option>Hinten −Z</option><option>Rechts +X</option><option>Links −X</option><option>Oben +Y</option><option>Unten −Y</option></select><canvas width="500" height="500" style="touch-action:none;width:100%;display:block;max-height:54vh;object-fit:contain"></canvas><button id="orig">Original ansehen</button><button id="minus">−</button><button id="plus">+</button> Ziehen zum Drehen · Klick zur Auswahl<pre id="diff"></pre></div><div><b id="info"></b><p>Flache Außenflächen prüfen · Klick blendet aus</p><div id="quick"></div><input id="find" placeholder="Name oder Mesh-ID"><button id="none">Auswahl leeren</button><div id="list" style="height:175px;overflow:auto;background:#091828;padding:7px"></div><p id="sel"></p><div id="ops"></div><details><summary>Lokale Zuordnung und Scharnier</summary><select id="role"><option value="unknown">Unbekannt</option><option value="fixed">Fest</option><option value="removable">Abnehmbar</option><option value="hinged">Beweglich</option></select><div id="pivot">Drehpunkt in mm (Weltkoordinaten)<br></div><select id="axis"><option>X</option><option>Y</option><option>Z</option></select><input id="angle" type="number" placeholder="Winkel °" style="width:95px"><button id="save">Zuordnen</button><p>Nur lokal im Browser. Keine mechanische Freigabe.</p></details><div id="physical"></div><pre id="msg" role="status"></pre><button id="reset">Modell zurücksetzen</button><p>Ausblenden und Isolieren ändern keine Kollisionen. Montageänderungen gelten nur für diese Prüfkopie. Statische Endlagen, kein Bewegungsweg.</p></div></div>';
 const $=id=>dlg.querySelector('#'+id),c=dlg.querySelector('canvas'),ctx=c.getContext('2d'),sessions=new Map(),roles={unknown:'?',fixed:'Fest',removable:'Abnehmbar',hinged:'Beweglich'};
 let s,src,frame,original=false,lock=false;
 const button=(id,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(id).append(b)};
 for(const a of axes)$('pivot').insertAdjacentHTML('beforeend',a+'<input type="number" style="width:75px" id="p'+a+'">');
 function init(){
  const {key,root,hash}=src[$('src').selectedIndex];original=false;
  if(!sessions.has(key)){
   const m=inventory(T,root);
   for(const r of m.rows){
    r.store=hash?'lf64:'+hash+':'+r.path:null;
    try{const p=JSON.parse(localStorage.getItem(r.store));if(r.store&&p&&Object.hasOwn(roles,p.role)&&p.label===r.label&&(p.role!=='hinged'||(Array.isArray(p.hinge?.point)&&p.hinge.point.length===3&&p.hinge.point.every(Number.isFinite)&&[0,1,2].includes(p.hinge.axis)&&Number.isFinite(p.hinge.angle)&&Math.abs(p.hinge.angle)<=180))){r.role=p.role;r.hinge=p.hinge}}catch{}
   }
   sessions.set(key,{key,hash,m,ids:new Set(),only:null,angles:directions[0],zoom:1,log:[]})
  }
  s=sessions.get(key);$('find').value='';$('dir').selectedIndex=directions.indexOf(s.angles);$('msg').textContent=s.log.at(-1)?.summary||'';refresh()
 }
 function list(){
  const y=$('list').scrollTop;$('list').replaceChildren();
  for(const r of s.m.rows){
   if(!(r.id+' '+r.label).toLowerCase().includes($('find').value.toLowerCase()))continue;
   const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=s.ids.has(r.id);
   i.onchange=()=>{i.checked?s.ids.add(r.id):s.ids.delete(r.id);draw()};
   l.append(i,r.id+' · '+r.label+' · '+roles[r.role]+(r.removed?' · ausgebaut':r.opened?' · offen':'')+({glass:' · transparent',hidden:' · verborgen'}[r.view]||''));$('list').append(l)
  }
  $('list').scrollTop=y
 }
 function draw(){
  const opt={width:500,height:500,angles:s.angles,zoom:s.zoom,only:s.only},m=s.m;
  const base=project(T,m,{...opt,baseline:true}),now=project(T,m,opt),f=original?base:now;
  const glass=!original&&m.rows.some(r=>r.view==='glass')?project(T,m,{...opt,ghost:true}):null;
  frame=f;s.delta=compare(T,m,base,now);
  const img=ctx.createImageData(500,500),d=img.data;
  for(let i=0;i<f.owner.length;i++){
   const j=f.owner[i],edge=j!==f.owner[i-1]||j!==f.owner[i-500]||Math.abs(f.depth[i]-f.depth[i-1])>4,v=f.shade[i]*(edge?.48:1);
   let rgb=j<0?[8,20,34]:s.ids.has(m.rows[j].id)?[255,v*.85,48]:[v*(.52+j%4*.09),v*.85,v];
   if(glass&&glass.depth[i]>f.depth[i])rgb=rgb.map((x,k)=>x*.68+[14,65,77][k]);
   d.set([...rgb,255],i*4)
  }
  ctx.putImageData(img,0,0);$('orig').textContent=original?'Zur Prüfkopie':'Original ansehen';
  $('diff').textContent=(original?'Original':'Prüfkopie')+' · Sichtbare Pixel Original → Prüfkopie (500 × 500)\n'+(s.delta.map(x=>x.label+' '+x.before+' → '+x.after).join('\n')||'Keine Änderung');
  $('sel').textContent=s.ids.size+' ausgewählt'+(s.only?' · Isolation aktiv':'');
  $('info').textContent=m.rows.length+' Bauteile · '+m.skipped.length+' übersprungen';
  $('quick').replaceChildren();
  m.rows.map((r,j)=>({r,n:now.counts[j]})).filter(x=>x.r.candidate&&x.n>100).sort((a,b)=>b.n-a.n).slice(0,4).forEach(({r})=>button('quick',r.label,()=>{s.ids=new Set([r.id]);act('hidden')}));
 }
 function refresh(){list();draw()}
 async function act(op){
  if(lock)return;original=false;$('msg').textContent='';
  if(op==='all'){s.only=null;for(const r of s.m.rows)r.view='normal';return refresh()}
  if(!s.ids.size){$('msg').textContent='Zuerst Bauteil auswählen.';return}
  if(op==='only'){s.only=new Set(s.ids);return refresh()}
  if(['normal','glass','hidden'].includes(op)){operate(s.m.rows,s.ids,op);return refresh()}
  const state=s,ids=new Set(s.ids);lock=true;dlg.querySelector('.cpgrid').inert=true;$('msg').textContent='Kontakte werden geprüft …';
  const check=()=>interactions(T,state.m,ids).catch(e=>({status:'unknown',error:e.message}));
  try{
   const before=await check();
   if(!operate(state.m.rows,ids,op)){$('msg').textContent='Bitte zuerst alle gewählten Teile als abnehmbar oder beweglich mit Drehachse zuordnen.';return}
   const after=await check(),summary='Kontaktpaare der Auswahl: '+(before.pairs?.length??'?')+' → '+(after.pairs?.length??'?')+' · '+after.status;
   state.log.push({op,ids:[...ids],before,after,summary});$('msg').textContent=summary;refresh()
  }finally{lock=false;dlg.querySelector('.cpgrid').inert=false}
 }
 for(const [op,label] of Object.entries({normal:'Anzeigen',hidden:'Ausblenden',glass:'Transparent',only:'Isolieren',all:'Alle anzeigen',open:'Öffnen',close:'Schließen',remove:'Demontieren',mount:'Montieren'}))button(['open','close','remove','mount'].includes(op)?'physical':'ops',label,()=>act(op));
 $('save').onclick=()=>{
  const rows=s.m.rows.filter(r=>s.ids.has(r.id)),role=$('role').value,point=axes.map(a=>$('p'+a).valueAsNumber),angle=$('angle').valueAsNumber;
  if(!rows.length||rows.some(r=>r.removed||r.opened))return $('msg').textContent='Montierte, geschlossene Teile auswählen.';
  if(role==='hinged'&&(!point.every(Number.isFinite)||!angle||Math.abs(angle)>180))return $('msg').textContent='Drehpunkt und Winkel bis ±180° eingeben.';
  for(const r of rows){
   r.role=role;r.hinge=role==='hinged'?{point,axis:$('axis').selectedIndex,angle}:null;
   try{if(r.store)localStorage.setItem(r.store,JSON.stringify({role,label:r.label,hinge:r.hinge}))}catch{}
  }
  $('msg').textContent='Lokal zugeordnet.';refresh()
 };
 $('done').onclick=()=>{if(!lock)dlg.close()};dlg.oncancel=e=>{if(lock)e.preventDefault()};
 $('reset').onclick=()=>{for(const r of s.m.rows)try{if(r.store)localStorage.removeItem(r.store)}catch{}sessions.delete(s.key);init()};
 $('none').onclick=()=>{s.ids.clear();refresh()};$('find').oninput=list;$('orig').onclick=()=>{original=!original;draw()};
 $('src').onchange=init;$('dir').onchange=()=>{s.angles=directions[$('dir').selectedIndex];draw()};
 for(const id of ['plus','minus'])$(id).onclick=()=>{s.zoom=clamp(s.zoom*(id==='plus'?1.25:.8),.25,5);draw()};
 let drag;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...s.angles]};
 c.onpointerup=e=>{
  if(!drag)return;
  const [x,y,a,b]=drag,dx=e.clientX-x,dy=e.clientY-y;drag=null;
  if(Math.abs(dx)+Math.abs(dy)>4){s.angles=[a-dx*.01,b+dy*.01];$('dir').selectedIndex=-1;draw();return}
  const rect=c.getBoundingClientRect(),width=Math.min(rect.width,rect.height),u=Math.floor(250+(e.clientX-rect.x-rect.width/2)*500/width),v=Math.floor(250+(e.clientY-rect.y-rect.height/2)*500/width);
  const r=u>=0&&u<500&&s.m.rows[frame.owner[v*500+u]];if(r){s.ids=new Set([r.id]);$('find').value=r.id;refresh()}
 };
 return {open(){src=sources();if(!src.length||lock)return;$('src').replaceChildren(...src.map(x=>new Option(x.label,x.key)));dlg.showModal();init()},reset(){sessions.clear();s=src=frame=null;dlg.close()},report:()=>Array.from(sessions.values(),v=>({key:v.key,hash:v.hash,angles:v.angles,zoom:v.zoom,only:v.only&&[...v.only],changes:v.delta,log:v.log,skipped:v.m.skipped,approval:false,rows:v.m.rows.map(({id,label,path,role,view,removed,opened,hinge})=>({id,label,path,role,view,removed,opened,hinge}))}))}
}
