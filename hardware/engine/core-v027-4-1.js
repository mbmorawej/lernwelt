// UHEE V027.4.1 – shared, renderer-independent diagnostic foundation.
export {checkConnection,validateAnchor,validateProfile} from '../connector-engine-v026-0.js';
export const VERSION='027.4.1';
const known=v=>typeof v==='string'&&v.trim().length>0;
const positive=v=>Number.isFinite(v)&&v>0;
const vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const issue=(id,state,message,action)=>({id,state,message,action});
export function validatePassport(p){
 const out=[];if(!p||typeof p!=='object')return [issue('profile','fail','Profil fehlt','Profil importieren')];
 for(const k of ['id','category','name','asset','source','license'])if(!known(p[k]))out.push(issue('field:'+k,'fail','Pflichtfeld fehlt: '+k,'Metadaten ergänzen'));
 if(p.passportVersion!==1)out.push(issue('version','fail','Profilversion nicht unterstützt','Migration durchführen'));
 if(!p.engineering||!Array.isArray(p.engineering.anchors))out.push(issue('anchors','fail','Ankerliste fehlt','Ankerliste anlegen'));
 else {const seen=new Set();for(const a of p.engineering.anchors){if(!known(a.id)||seen.has(a.id)||!known(a.type)||!vec(a.positionMm,3)||!vec(a.quaternion,4)||Math.abs(Math.hypot(...a.quaternion)-1)>.001)out.push(issue('anchor','fail','Ungültiger oder doppelter Anker','Anker korrigieren'));seen.add(a.id);}}
 if(!p.engineering?.geometry)out.push(issue('geometry','unknown','Geometrie nicht vermessen','GLB im Geometrie-Studio prüfen'));
 if(!p.engineering?.anchors?.length)out.push(issue('anchor-data','unknown','Keine Montageanker','Montagepunkte vermessen'));
 if(p.engineering?.approval!=='verified')out.push(issue('approval','unknown','Keine technische Freigabe','Prüfbericht und Quellen ergänzen'));
 return out;
}
function compare(id,a,b,label,action){return issue(id,!known(a)||!known(b)?'unknown':a===b?'pass':'fail',label+': '+(a||'?')+' / '+(b||'?'),action)}
function limit(id,value,max,label){return issue(id,!positive(value)||!positive(max)?'unknown':value<=max?'pass':'fail',label+': '+(value??'?')+' / '+(max??'?')+' mm','Abmessungen und Freiraum messen')}
export function evaluatePair(a,b){
 if(!a||!b)return {status:'unknown',rules:[issue('selection','unknown','Zwei Teile auswählen','Auswahl ergänzen')]};
 if(a.id===b.id&&a.category!=='ram')return {status:'incompatible',rules:[issue('same','fail','Identisches Profil als Gegenstück','Anderes Bauteil auswählen')]};
 const by=c=>[a,b].find(p=>p.category===c),board=by('mainboard'),chassis=by('case'),cpu=by('cpu'),ram=by('ram'),gpu=by('gpu'),cooler=by('cooler'),psu=by('psu'),ssd=by('ssd'),r=[];
 const s=p=>p?.spec||{};
 if(board&&cpu){r.push(compare('socket',s(board).socket,s(cpu).socket,'CPU-Sockel','Sockel und CPU-Supportliste prüfen'));r.push(issue('bios','unknown','BIOS- und CPU-Support nicht nachgewiesen','Herstellerliste prüfen'))}
 if(board&&ram)r.push(compare('memory',s(board).memoryType,s(ram).memoryType,'RAM-Typ','DIMM-Typ, Kapazität und QVL prüfen'));
 if(board&&chassis){const ff=s(board).formFactor,list=s(chassis).supportedFormFactors;r.push(issue('form-factor',!known(ff)||!Array.isArray(list)?'unknown':list.includes(ff)?'pass':'fail','Mainboard-Formfaktor: '+(ff||'?'),'Befestigungsmuster und Herstellerfreigabe prüfen'))}
 if(chassis&&gpu)r.push(limit('gpu-length',s(gpu).lengthMm,s(chassis).gpuClearanceMm,'GPU-Länge'));
 if(chassis&&cooler)r.push(limit('cooler-height',s(cooler).heightMm,s(chassis).coolerClearanceMm,'Kühlerhöhe'));
 if(chassis&&psu)r.push(limit('psu-length',s(psu).lengthMm,s(chassis).psuClearanceMm,'Netzteil-Länge'));
 if(board&&gpu)r.push(issue('pcie','unknown','PCIe-Lanes, Bracket und Slotbelegung offen','Slot- und Bracket-Anker prüfen'));
 if(board&&ssd)r.push(issue('storage','unknown','M.2/SATA-Protokoll und Lanes offen','Handbuch und Steckplatz prüfen'));
 if(cpu&&cooler)r.push(issue('cooling','unknown','Sockelbefestigung und Kühlleistung offen','Kühlerfreigabe prüfen'));
 if(!r.length)r.push(issue('relation','unknown','Keine spezifische Paarregel','Technische Daten ergänzen'));
 r.push(issue('mechanical','unknown','Montagepassung und Kollision nicht freigegeben','3D-Prüfung durchführen'));
 return {status:r.some(x=>x.state==='fail')?'incompatible':'unknown',rules:r};
}
export function diagnoseBuild(parts,state={}){
 const rules=[];const list=Array.isArray(parts)?parts.filter(Boolean):[];
 for(const p of list)for(const e of validatePassport(p))rules.push({...e,partId:p.id});
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];for(const e of evaluatePair(a,b).rules)rules.push({...e,partIds:[a.id,b.id]})}
 for(const c of ['case','mainboard','cpu','ram','psu','cooler'])if(!list.some(p=>p.category===c))rules.push(issue('missing:'+c,'fail','Komponente fehlt: '+c,'Bauteil auswählen'));
 for(const c of ['case','mainboard','cpu','psu','cooler'])if(list.filter(p=>p.category===c).length>1)rules.push(issue('duplicate:'+c,'fail','Mehrfachbelegung: '+c,'Auswahl korrigieren'));
 if(state.powerConnected===true)rules.push(issue('safety','fail','Netzspannung vor Montage trennen','Ausschalten und Netzstecker ziehen'));
 for(const key of ['boardFixed','cpuLocked','ramLocked','coolerFixed','atxConnected','epsConnected','cpuFanConnected'])rules.push(issue('assembly:'+key,state[key]===true?'pass':state[key]===false?'fail':'unknown',key+': '+(state[key]===true?'bestätigt':state[key]===false?'fehlt':'nicht geprüft'),'Montagezustand kontrollieren'));
 return {version:VERSION,status:rules.some(r=>r.state==='fail')?'incompatible':'unknown',powerOnApproved:false,rules};
}
