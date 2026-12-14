// One immutable data source for active clients. Keep legacy IDs and historical snapshots.
export const source=new URL('./components-v027-4-1.json',import.meta.url);
export function validateCatalog(data){
 if(data?.schemaVersion!==1||!Array.isArray(data.parts)||!data.parts.length)throw Error('Katalogformat unbekannt');
 const ids=new Set();
 for(const p of data.parts){
  if(![p?.id,p?.category,p?.name].every(s=>typeof s==='string'&&s.trim())||ids.has(p.id))throw Error('Fehlende oder doppelte Komponenten-ID');
  if(p.asset!=null&&typeof p.asset!=='string')throw Error('Unbekannter Modellpfad');
  ids.add(p.id)
 }
 return data
}
let cached;
export function loadCatalog(){
 return cached??=fetch(source).then(r=>{if(!r.ok)throw Error('Katalog '+r.status);return r.json()})
  .then(async data=>{
   const response=await fetch(new URL('./examples.json',import.meta.url));
   if(!response.ok)throw Error('Beispielmodelle '+response.status);
   return validateCatalog({...data,version:'027.6.11',parts:[...data.parts,...await response.json()]})
  }).catch(e=>{cached=null;throw e})
}
export function uniqueAsset(parts,category){
 const candidates=parts.filter(p=>p.category===category&&p.asset);
 return candidates.length===1?candidates[0]:null
}
