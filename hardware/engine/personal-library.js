// Only the account check contacts the Campus auth service. Models stay on this device.
const sessionKey='lernwelt-auth-session';
export async function account(){
 const session=JSON.parse(localStorage.getItem(sessionKey)||'null'),config=window.LERNWELT_AUTH;
 if(!session?.access_token||!config?.publishableKey)return null;
 const url=new URL(config.url);
 if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co'))return null;
 const r=await fetch(url.origin+'/auth/v1/user',{cache:'no-store',redirect:'error',
  headers:{apikey:config.publishableKey,Authorization:'Bearer '+session.access_token},signal:AbortSignal.timeout(10000)});
 if(!r.ok)return null;
 const user=await r.json();
 return user.id&&user.id===session.user?.id&&!user.is_anonymous?user.id:null
}
export function watchAccount(){
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
 window.addEventListener('storage',e=>{
  if(e.key===sessionKey||e.key===null){
   try{if(JSON.parse(e.oldValue)?.user?.id!==JSON.parse(e.newValue)?.user?.id||!e.newValue)location.reload()}catch{location.reload()}
  }
 })
}
export async function store(owner,op,key,value){
 if(!owner||owner!==await account())throw Error('Bitte im Campus erneut anmelden.');
 const db=await new Promise((ok,fail)=>{
  const req=indexedDB.open('lernfachit-models-v1',1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('models');req.result.createObjectStore('index')};
  req.onerror=()=>fail(req.error);req.onsuccess=()=>ok(req.result)
 });
 try{return await new Promise((ok,fail)=>{
  const tx=db.transaction(['models','index'],op==='list'||op==='get'?'readonly':'readwrite');
  const models=tx.objectStore('models'),idx=tx.objectStore('index'),id=[owner,key];let result;
  tx.onabort=()=>fail(tx.error||Error('Speichern fehlgeschlagen'));
  tx.oncomplete=()=>ok(result?.result);
  if(op==='list')result=idx.getAll(IDBKeyRange.bound([owner,''],[owner,'\uffff']));
  else if(op==='get')result=models.get(id);
  else if(op==='save'){
   const {file,report,info}=value;
   idx.put(info,id);models.put({file,report},id)
  }else if(op==='delete'){models.delete(id);idx.delete(id)}
  else tx.abort()
 })}finally{db.close()}
}
export async function validateFile(file){
 if(!file||file.size<20||file.size>100*1024*1024)throw Error('GLB bis 100 MB auswählen.');
 const head=new DataView(await file.slice(0,20).arrayBuffer()),n=head.getUint32(12,true);
 if(head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==file.size||head.getUint32(16,true)!==0x4e4f534a||n+20>file.size)throw Error('Ungültige GLB-Datei.');
 const json=JSON.parse(await file.slice(20,20+n).text());
 for(const item of [...json.buffers||[],...json.images||[]]){
  if(item.uri!=null&&!/^data:/i.test(item.uri))throw Error('Bitte ein GLB ohne externe Dateien verwenden.')
 }
}
