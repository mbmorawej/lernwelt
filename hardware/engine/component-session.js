import {inventory,directions,interactions,operate,project,compare} from './components-v027-6-4.js';
const axes=['X','Y','Z'],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const roles={unknown:'?',fixed:'Fest',removable:'Abnehmbar',hinged:'Beweglich'};
export function partName(r){
 return (r.label===r.id?'Bauteil':r.label.replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim())+' · Nr. '+(Number(r.id.slice(5))+1)
}
export function assignRole(r,role,hinge=null,persist=false){
 if(!Object.hasOwn(roles,role)||r.opened||r.removed)return false;
 if(role==='hinged'&&!(Array.isArray(hinge?.point)&&hinge.point.length===3&&hinge.point.every(Number.isFinite)&&[0,1,2].includes(hinge.axis)&&Number.isFinite(hinge.angle)&&hinge.angle!==0&&Math.abs(hinge.angle)<=180))return false;
 r.role=role;r.hinge=role==='hinged'?hinge:null;
 if(persist&&r.store)try{localStorage.setItem(r.store,JSON.stringify({role,label:r.label,hinge:r.hinge}))}catch{return false}
 return true
}
export function hingeMatrix(T,r){
 const {axis,angle,point}=r.hinge,p=new T.Vector3(...point).multiplyScalar(.001);
 return new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new T.Matrix4().makeRotationAxis(new T.Vector3().setComponent(axis,1),angle*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))
}
export function sessionsFor(T){
 const sessions=new Map();
 function attach(key,root,hash){
  const m=inventory(T,root);m.key=key;
  const old=sessions.get(key);
  const same=old&&old.hash===hash&&old.m.rows.length===m.rows.length&&m.rows.every((r,i)=>{
   const prev=old.m.rows[i];return prev.path===r.path&&prev.label===r.label&&prev.o.geometry===r.o.geometry&&prev.base.equals(r.o.matrixWorld)
  });
  for(const [i,r] of m.rows.entries()){
   r.initial=r.o.visible;r.base=r.o.matrixWorld.clone();
   r.store=hash?'lf64:'+hash+':'+r.path:null;
   if(same){
    const p=old.m.rows[i];
    for(const k of ['view','removed','role','hinge','opened'])r[k]=p[k]
   }else if(r.store)try{
    const p=JSON.parse(localStorage.getItem(r.store));
    if(p?.label===r.label)assignRole(r,p.role,p.hinge)
   }catch{}
  }
  const state=same?old:{key,hash,ids:new Set(),only:null,angles:directions[0],zoom:1,log:[],parts:new Map(),undo:[]};
  state.m=m;sessions.set(key,state);return state
 }
 return {sessions,attach}
}
export async function changeAssembly(T,state,ids,op){
 const selected=new Set(ids),m=state.m;
 if(state.parts.size)return {error:'Für die Montage zuerst die Verschiebung zurücksetzen.'};
 const check=()=>interactions(T,m,selected).catch(e=>({status:'unknown',error:e.message}));
 const before=await check();
 if(!operate(m.rows,selected,op))return {error:'Bitte zuerst die passende Befestigung zuordnen.'};
 state.only=null;
 const after=await check(),summary='Kontaktpaare der Auswahl: '+(before.pairs?.length??'?')+' → '+(after.pairs?.length??'?')+' · '+after.status;
 const event={op,ids:[...selected],before,after,summary,approval:false};
 state.log.push(event);return event
}
function preview(T,m){
 return {...m,rows:m.rows.map(r=>{
  if(!r.offset)return r;
  const xyz=r.xyz.slice(),v=new T.Vector3();
  for(let i=0;i<xyz.length;i+=3)v.fromArray(xyz,i).applyMatrix4(r.offset).toArray(xyz,i);
  return {...r,xyz}
 })}
}
export function setupComponents(T,sources,store,onClose){
 const dlg=document.createElement('dialog');document.body.append(dlg);
 dlg.style.cssText='width:min(1080px,96vw);max-height:94vh;overflow:auto;background:#102338;color:#e3efff;border:1px solid #43869e;border-radius:20px;padding:18px';
 dlg.innerHTML='<style>dialog::backdrop{background:#020a17cc}.cpgrid{display:grid;grid-template-columns:1.15fr 1fr;gap:14px}.cpgrid>*{min-width:0}.cpgrid button,.cpgrid select,.cpgrid input{width:auto;max-width:100%;margin:3px;padding:7px;background:#203e56;color:white;border:1px solid #48728b;border-radius:7px}.cpgrid button:hover{background:#136e82}.cpgrid label{display:block;cursor:pointer;overflow-wrap:anywhere}.cpgrid input[type=checkbox]{accent-color:cyan}.cpgrid pre{color:#8ceadc;white-space:pre-wrap;overflow-wrap:anywhere;max-height:135px;overflow:auto}.cpgrid summary{cursor:pointer;color:#9ce3ff;padding:8px 0}@media(max-width:740px){.cpgrid{grid-template-columns:1fr}}</style><button id="done" style="float:right">Zurück</button><h2>Bauteile &amp; Abdeckungen</h2><div class="cpgrid"><div><select id="src" aria-label="Modell"></select><select id="dir" aria-label="Blickrichtung"><option>Vorne +Z</option><option>Hinten −Z</option><option>Rechts +X</option><option>Links −X</option><option>Oben +Y</option><option>Unten −Y</option></select><canvas width="500" height="500" style="touch-action:none;width:100%;display:block;max-height:54vh;object-fit:contain"></canvas><button id="orig">Original ansehen</button><button id="minus">−</button><button id="plus">+</button> Ziehen zum Drehen · Klick zur Auswahl<pre id="diff"></pre></div><div><b id="info"></b><p>Flache Außenflächen prüfen · Klick blendet aus</p><div id="quick"></div><input id="find" placeholder="Name oder Mesh-ID"><button id="none">Auswahl leeren</button><div id="list" style="height:175px;overflow:auto;background:#091828;padding:7px"></div><p id="sel"></p><div id="ops"></div><details><summary>Lokale Zuordnung und Scharnier</summary><select id="role"><option value="unknown">Unbekannt</option><option value="fixed">Fest</option><option value="removable">Abnehmbar</option><option value="hinged">Beweglich</option></select><div id="pivot">Drehpunkt in mm (Weltkoordinaten)<br></div><select id="axis"><option>X</option><option>Y</option><option>Z</option></select><input id="angle" type="number" placeholder="Winkel °" style="width:95px"><button id="save">Zuordnen</button><p>Nur lokal im Browser. Keine mechanische Freigabe.</p></details><div id="physical"></div><pre id="msg" role="status"></pre><button id="reset">Modell zurücksetzen</button><p>Ausblenden und Isolieren ändern keine Kollisionen. Montageänderungen gelten nur für diese Prüfkopie. Statische Endlagen, kein Bewegungsweg.</p></div></div>';
 const $=id=>dlg.querySelector('#'+id),c=dlg.querySelector('canvas'),ctx=c.getContext('2d'),sessions=store.sessions;
 const signature=v=>JSON.stringify([v.m.rows.map(r=>[r.view,r.opened,r.removed,r.hinge]),[...v.parts],v.only&&[...v.only],v.zoom,v.angles]);
 let s,src,frame,original=false,lock=false;
 const button=(id,label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(id).append(b)};
 for(const a of axes)$('pivot').insertAdjacentHTML('beforeend',a+'<input type="number" style="width:75px" id="p'+a+'">');
 function init(){
  const {key,root,hash}=src[$('src').selectedIndex];original=false;
  s=sessions.get(key)||store.attach(key,root,hash);$('find').value='';$('dir').selectedIndex=directions.indexOf(s.angles);$('msg').textContent=s.log.at(-1)?.summary||'';refresh()
 }
 function list(){
  const y=$('list').scrollTop;$('list').replaceChildren();
  for(const r of s.m.rows){
   if(!(r.id+' '+r.label).toLowerCase().includes($('find').value.toLowerCase()))continue;
   const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=s.ids.has(r.id);
   i.onchange=()=>{i.checked?s.ids.add(r.id):s.ids.delete(r.id);draw()};
   l.append(i,partName(r)+' · '+roles[r.role]+(r.removed?' · ausgebaut':r.opened?' · offen':'')+({glass:' · transparent',hidden:' · verborgen'}[r.view]||''));$('list').append(l)
  }
  $('list').scrollTop=y
 }
 function draw(){
  const opt={width:500,height:500,angles:s.angles,zoom:s.zoom,only:s.only},m=s.m;
  const base=project(T,m,{...opt,baseline:true}),current=preview(T,m),now=project(T,current,opt),f=original?base:now;
  const glass=!original&&m.rows.some(r=>r.view==='glass')?project(T,current,{...opt,ghost:true}):null;
  frame=f;s.delta=compare(T,m,base,now);s.lastSurvey={changes:s.delta,state:signature(s)};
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
  m.rows.map((r,j)=>({r,n:now.counts[j]})).filter(x=>x.r.candidate&&x.n>100).sort((a,b)=>b.n-a.n).slice(0,4).forEach(({r})=>button('quick',partName(r),()=>{s.ids=new Set([r.id]);act('hidden')}));
 }
 function refresh(){list();draw()}
 async function act(op){
  if(lock)return;original=false;$('msg').textContent='';
  if(op==='all'){s.only=null;for(const r of s.m.rows)r.view='normal';return refresh()}
  if(!s.ids.size){$('msg').textContent='Zuerst Bauteil auswählen.';return}
  if(op==='only'){s.only=new Set(s.ids);return refresh()}
  if(['normal','glass','hidden'].includes(op)){operate(s.m.rows,s.ids,op);return refresh()}
  const state=s,ids=new Set(s.ids);lock=true;dlg.querySelector('.cpgrid').inert=true;$('msg').textContent='Kontakte werden geprüft …';
  try{
   const result=await changeAssembly(T,state,ids,op);
   $('msg').textContent=result.error||result.summary;refresh()
  }finally{lock=false;dlg.querySelector('.cpgrid').inert=false}
 }
 for(const [op,label] of Object.entries({normal:'Anzeigen',hidden:'Ausblenden',glass:'Transparent',only:'Isolieren',all:'Alle anzeigen',open:'Öffnen',close:'Schließen',remove:'Demontieren',mount:'Montieren'}))button(['open','close','remove','mount'].includes(op)?'physical':'ops',label,()=>act(op));
 $('save').onclick=()=>{
  const rows=s.m.rows.filter(r=>s.ids.has(r.id)),role=$('role').value,point=axes.map(a=>$('p'+a).valueAsNumber),angle=$('angle').valueAsNumber;
  if(!rows.length||rows.some(r=>r.removed||r.opened))return $('msg').textContent='Montierte, geschlossene Teile auswählen.';
  if(role==='hinged'&&(!point.every(Number.isFinite)||!angle||Math.abs(angle)>180))return $('msg').textContent='Drehpunkt und Winkel bis ±180° eingeben.';
  const saved=rows.map(r=>assignRole(r,role,{point,axis:$('axis').selectedIndex,angle},true));
  $('msg').textContent=saved.every(Boolean)?'Zugeordnet.':'Nur für diese Sitzung gespeichert.';refresh()
 };
 $('done').onclick=()=>{if(!lock)dlg.close()};dlg.oncancel=e=>{if(lock)e.preventDefault()};
 $('reset').onclick=()=>{for(const r of s.m.rows)try{if(r.store)localStorage.removeItem(r.store)}catch{}for(const a of s.m.rows){a.view='normal';a.removed=a.opened=false;a.role='unknown';a.hinge=null;a.offset=null}s.ids.clear();s.only=null;s.parts.clear();s.undo.length=0;s.angles=directions[0];s.zoom=1;s.log.push({op:'reset',approval:false});init()};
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
 dlg.onclose=()=>onClose?.();return {open(key){src=sources();if(!src.length||lock)return;$('src').replaceChildren(...src.map(x=>new Option(x.label,x.key)));if(src.some(x=>x.key===key))$('src').value=key;dlg.showModal();init()},reset(){sessions.clear();s=src=frame=null;dlg.close()},report:()=>Array.from(sessions.values(),v=>({key:v.key,selection:[...v.ids],hash:v.hash,angles:v.angles,zoom:v.zoom,only:v.only&&[...v.only],changes:v.lastSurvey?.state===signature(v)?v.lastSurvey.changes:null,log:v.log,skipped:v.m.skipped,approval:false,rows:v.m.rows.map(({id,label,path,role,view,removed,opened,hinge})=>({id,label,path,role,view,removed,opened,hinge}))}))}
}
