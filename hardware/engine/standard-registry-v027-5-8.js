// UHEE 027.5.8-r1 — data-driven screening, never a mechanical/electrical approval.
import {buildUniversalReport,validateComponent} from './universal-core-v027-5-7.js';
export const release='027.5.8-r1';
const clone=x=>JSON.parse(JSON.stringify(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const id=x=>typeof x==='string'&&/^[a-z][a-z0-9._-]*$/i.test(x);
const url=x=>typeof x==='string'&&/^https:\/\/[^\s/]+(?:\/|$)/i.test(x);
const types=['token','integer','length'],ops=['equal','member','contains','subset','lte'];
export function validateRegistry(d){
 const errors=[],seen=new Set(),na=new Set(),ss=d?.sources;
 if(d?.schemaVersion!==1||!id(d?.registryId)||d?.version!==release||!ss||typeof ss!=='object'||!Array.isArray(d?.rules)||!d.rules.length||!Array.isArray(d?.notApplicable))return ['Ungültige Registry-Struktur'];
 for(const [k,s] of Object.entries(ss))if(!id(k)||!url(s?.url)||!s?.publisher||!s?.title||!s?.scope||!/^\d{4}-\d{2}-\d{2}$/.test(s?.reviewedOn??''))errors.push('Quelle '+k);
 const selector=s=>Array.isArray(s?.categories)&&s.categories.length>0&&s.categories.every(id)&&id(s.fact);
 for(const r of d.rules){
  if(!id(r?.id)||seen.has(r.id)||!Number.isInteger(r.revision)||r.revision<1||!selector(r.left)||!selector(r.right)||!ops.includes(r.op)||!types.includes(r.type)||!r.scope||!Array.isArray(r.sourceIds)||!r.sourceIds.length||!r.sourceIds.every(k=>own(ss,k))||(r.op==='lte'&&!['length','integer'].includes(r.type))||(r.when&&(!['left','right'].includes(r.when.side)||!id(r.when.fact)||typeof r.when.prefix!=='string'||!r.when.prefix))){errors.push('Regel '+(r?.id??'?'));continue}
  seen.add(r.id);
 }
 for(const n of d.notApplicable){if(!Array.isArray(n?.categories)||n.categories.length!==2||!n.categories.every(id)||!n.scope){errors.push('Nicht-anwendbar Eintrag');continue}
  const [a,b]=n.categories,k=[a,b].sort().join('|');if(na.has(k)||d.rules.some(r=>r?.left?.categories?.includes(a)&&r?.right?.categories?.includes(b)||r?.left?.categories?.includes(b)&&r?.right?.categories?.includes(a)))errors.push('Überlappende Relation '+k);na.add(k)}
 return errors;
}
const token=x=>{if(typeof x!=='string'||!x.trim())return null;const t=x.trim().toLowerCase().replace(/\s+/g,' ');const aliases={'micro atx':'micro-atx','matx':'micro-atx','µatx':'micro-atx','mini itx':'mini-itx','m2 2280':'m.2 2280','m.2-2280':'m.2 2280','pci express':'pcie','pci-e':'pcie'};return aliases[t]??t};
function normalize(x,type){
 if(type==='token')return token(x);
 if(type==='integer')return Number.isSafeInteger(x)&&x>0?x:null;
 if(type==='length'){
  if(typeof x==='number')return Number.isFinite(x)&&x>0?x:null;
  if(!x||typeof x!=='object'||typeof x.value!=='number'||!Number.isFinite(x.value)||x.value<=0)return null;
  const u={mm:1,cm:10,m:1000,in:25.4};return own(u,x.unit)&&Number.isFinite(x.value*u[x.unit])?x.value*u[x.unit]:null;
 }
 return null;
}
function operand(p,key,type,list){
 const f=own(p?.facts,key)?p.facts[key]:null;
 const base={partId:p?.id??null,key,quality:f?.quality??'unknown',source:f?.source??null,complete:f?.complete===true,raw:f?.value??null,normalized:null,trusted:false};
 if(!f||!['declared','measured','verified'].includes(f.quality)||f.value==null)return {...base,reason:'missing-fact'};
 const v=list?(Array.isArray(f.value)?f.value.map(x=>normalize(x,type)):null):normalize(f.value,type);
 if(v===null||(list&&v.some(x=>x===null)))return {...base,reason:'invalid-value'};
 // A verified label without a product identity and an HTTPS product source is not trusted.
 // This is a provenance gate, not network authentication of the source.
 const trusted=f.quality==='verified'&&url(f.source)&&p.identity?.quality==='verified'&&typeof p.identity.manufacturer==='string'&&!!p.identity.manufacturer.trim()&&typeof p.identity.model==='string'&&!!p.identity.model.trim()&&url(p.identity.source);
 return {...base,normalized:v,trusted,reason:null};
}
function pairRule(r,a,b){
 const direct=r.left.categories.includes(a.category)&&r.right.categories.includes(b.category),reverse=r.left.categories.includes(b.category)&&r.right.categories.includes(a.category);
 if(!direct&&!reverse)return null;
 // Same-category pairs can have ambiguous orientation; do not infer host/guest.
 if(direct&&reverse)return {id:r.id,revision:r.revision,sourceIds:r.sourceIds,scope:r.scope,state:'unknown',reason:'ambiguous-role',approval:false};
 const l=direct?a:b,h=direct?b:a;
 const base={id:r.id,revision:r.revision,sourceIds:r.sourceIds,scope:r.scope,jointGroup:r.jointGroup??null,approval:false};
 if(r.when){const c=operand(r.when.side==='left'?l:h,r.when.fact,'token',false);
  if(c.reason)return {...base,state:'unknown',reason:'applicability-unknown',condition:c};
  if(!c.normalized.startsWith(r.when.prefix))return {...base,state:'not-applicable',reason:'condition-not-met',condition:c}}
 const x=operand(l,r.left.fact,r.type,['contains','subset'].includes(r.op)),y=operand(h,r.right.fact,r.type,['member','subset'].includes(r.op)),out={...base,left:x,right:y};
 if(x.reason||y.reason)return {...out,state:'unknown',reason:x.reason==='invalid-value'||y.reason==='invalid-value'?'invalid-value':'missing-fact'};
 const av=x.normalized,bv=y.normalized;
 if(r.op==='subset'&&av.length===0&&!x.complete)return {...out,state:'unknown',reason:'incomplete-required-list'};
 let match;
 switch(r.op){case 'equal':match=av===bv;break;case 'member':match=bv.includes(av);break;case 'contains':match=av.includes(bv);break;case 'subset':match=av.every(v=>bv.includes(v));break;case 'lte':match=av<=bv;break}
 const trusted=x.trusted&&y.trusted;
 // A missing list item is a real contradiction only when the supported list is exhaustive.
 const complete=r.op==='member'||r.op==='subset'?y.complete:r.op==='contains'?x.complete:true;
 if(!match)return {...out,state:trusted&&complete?'fail':'unknown',reason:trusted&&complete?'verified-conflict':!complete?'incomplete-supported-list':'unverified-conflict',conflict:true};
 // Aggregated host slot capabilities may refer to different sockets. No joint pass.
 if(r.jointGroup)return {...out,state:'candidate',reason:'same-slot-binding-required'};
 return {...out,state:trusted?'pass':'candidate',reason:trusted?'verified-criterion-match':'unverified-match'};
}
export function evaluateStandardPair(data,a,b){
 const base={partIds:[a?.id??null,b?.id??null],categories:[a?.category??null,b?.category??null],registryVersion:data?.version??null,approval:false};
 const errors=validateRegistry(data);
 if(errors.length||!id(a?.category)||!id(b?.category))return {...base,status:'unknown',relation:'invalid-input',rules:[],errors};
 const issues=[...validateComponent(a),...validateComponent(b)].filter(x=>x.state==='fail');
 if(issues.length)return {...base,status:'unknown',relation:'invalid-passport',rules:[],issues};
 const rules=data.rules.map(r=>pairRule(r,a,b)).filter(Boolean);
 if(!rules.length){const n=data.notApplicable.find(x=>x.categories.includes(a.category)&&x.categories.includes(b.category)&&a.category!==b.category);
  return {...base,status:n?'not-applicable':'unknown',relation:n?'no-direct-relation':'no-rule',scope:n?.scope??'Keine Regel für diese Relation',rules}}
 const applicable=rules.filter(r=>r.state!=='not-applicable');
 const status=applicable.some(r=>r.state==='fail')?'incompatible':!applicable.length?'unknown':applicable.some(r=>r.state==='unknown')?'unknown':'conditional';
 return {...base,status,relation:'screened',rules,limitations:['Only listed criteria screened','No complete assembly, insertion, firmware, electrical or thermal approval','Product source authenticity not independently verified at runtime']};
}
export function buildStandardReport(data,catalog,scans,selection){
 const u=buildUniversalReport(catalog,scans,selection),errors=validateRegistry(data);
 const profiles=u.catalog.map(x=>x.passport),scanned=u.scans.map(x=>x.passport);
 const pair=(a,b)=>evaluateStandardPair(data,a,b);
 u.release=release;u.legacyCatalogPairs=u.catalogPairs;u.legacyImportedComparisons=u.importedComparisons;
 u.catalogPairs=profiles.flatMap((a,i)=>profiles.slice(i+1).map(b=>pair(a,b)));
 u.importedComparisons=u.scans.filter(x=>x.key==='single'||!x.passport.asset.source).flatMap(({key,passport})=>profiles.filter(p=>p.id!==passport.id).map(p=>({scan:key,...pair(passport,p)})));
 const selectedA=u.scans.find(x=>x.key==='board')?.passport,selectedB=u.scans.find(x=>x.key==='case')?.passport;
 const counts={unknown:0,conditional:0,incompatible:0,'not-applicable':0};for(const p of u.catalogPairs)counts[p.status]++;
 u.standardRegistry={version:data?.version??null,schemaVersion:data?.schemaVersion??null,valid:!errors.length,errors,ruleCount:data?.rules?.length??0,sources:data?.sources??{},rules:data?.rules??[],counts,selectedPair:selectedA&&selectedB?pair(selectedA,selectedB):null,approval:false};
 u.limitations=['Declarative screening only; not full normative standards','Catalog metadata not promoted to verified facts','Missing or unrelated relation kept separate','No persistent database or general geometry repair','No mechanical/electrical/system approval'];
 return u;
}
export function runStandardTests(data){
 const mk=(category,facts={},verified=true)=>({schemaVersion:2,id:'fixture-'+category,category,name:category,identity:{manufacturer:'Fixture',model:category,quality:verified?'verified':'unknown',source:'https://example.invalid/fixture'},asset:{path:'fixture.glb',source:'https://example.invalid/fixture',license:'fixture'},geometry:{unit:'mm',scale:{factor:1,quality:'unknown'}},facts:Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,{value:v,quality:verified?'verified':'declared',source:'https://example.invalid/fixture',complete:true}])),interfaces:[],verifiedAnchors:[],anchorCandidates:[],evidence:[],variants:[],approval:{status:'unverified',mechanical:false,electrical:false,system:false}});
 const t=(name,pass)=>({name,pass:!!pass}),ev=(a,b,d=data)=>evaluateStandardPair(d,a,b),rule=(r,k)=>r.rules.find(x=>x.id===k);
 const cpu=mk('cpu',{socket:'AM5',productId:'cpu-1'}),board=mk('mainboard',{socket:'am5',supportedCpuIds:['cpu-1'],memoryType:'DDR5',supportedModuleTypes:['UDIMM'],supportedExpansionInterfaces:['PCI Express'],supportedPcieCardWidths:[16],supportedStorageFormFactors:['M.2 2280'],supportedStorageProtocols:['NVMe'],supportedM2Keys:['M']});
 const old=mk('cpu',{socket:'AM4',productId:'cpu-1'}),unverified=mk('cpu',{socket:'AM4',productId:'cpu-1'},false);
 const ram=mk('ram',{memoryType:'ddr5',moduleType:'UDIMM'}),badRam=mk('ram',{memoryType:'DDR4',moduleType:'UDIMM'});
 const ch=mk('case',{gpuClearanceMm:300}),gpu=mk('gpu',{lengthMm:{value:29,unit:'cm'},interface:'PCIe',pcieCardWidth:16}),long=mk('gpu',{lengthMm:301});
 const invalid=mk('gpu',{lengthMm:{value:2,unit:'feet'}}),badSource=clone(old);badSource.facts.socket.source='fixture';
 const incomplete=clone(board);incomplete.facts.supportedCpuIds.value=['other'];incomplete.facts.supportedCpuIds.complete=false;
 const listConflict=clone(incomplete);listConflict.facts.supportedCpuIds.complete=true;
 const ssd=mk('ssd',{formFactor:'M.2 2280',interface:'NVMe',m2Key:'M'}),sata=mk('ssd',{formFactor:'M.2 2280',interface:'SATA',m2Key:'M'});
 const powered=mk('gpu',{requiredPowerConnectors:['pcie-8pin']}),psu=mk('psu',{providedPowerConnectors:['eps-8pin']});
 const ext=clone(data);ext.rules.push({id:'future-pair',revision:1,left:{categories:['future.sensor'],fact:'protocol'},right:{categories:['future.hub'],fact:'protocol'},type:'token',op:'equal',sourceIds:['pcie'],scope:'synthetic test only'});
 const broken=clone(data);broken.rules[0].op='eval';const dup=clone(data);dup.rules.push(clone(dup.rules[0]));
 const raw=JSON.stringify([cpu,board]);
 const result=[
 t('registry schema and provenance',validateRegistry(data).length===0),
 t('verified socket and CPU list only conditional',ev(cpu,board).status==='conditional'),
 t('verified socket conflict',ev(old,board).status==='incompatible'),
 t('unverified conflict is unknown',ev(unverified,board).status==='unknown'),
 t('reversed pair same rule states',JSON.stringify(ev(cpu,board).rules)===JSON.stringify(ev(board,cpu).rules)),
 t('missing fact unknown',rule(ev(mk('cpu'),board),'cpu-socket')?.reason==='missing-fact'),
 t('DDR generation mismatch rejects',ev(badRam,board).status==='incompatible'),
 t('DDR module match no assembly approval',ev(ram,board).status==='conditional'&&!ev(ram,board).approval),
 t('unit conversion cm to mm',rule(ev(gpu,ch),'gpu-clearance')?.left.normalized===290&&ev(gpu,ch).status==='conditional'),
 t('verified length exceeds clearance',ev(long,ch).status==='incompatible'),
 t('invalid units unknown',rule(ev(invalid,ch),'gpu-clearance')?.reason==='invalid-value'),
 t('incomplete list cannot reject',rule(ev(cpu,incomplete),'cpu-support')?.state==='unknown'),
 t('complete verified list can reject',ev(cpu,listConflict).status==='incompatible'),
 t('untrusted source cannot reject',ev(badSource,board).status==='unknown'),
 t('PCIe aliases and card widths',ev(gpu,board).status==='conditional'),
 t('storage same-slot binding remains candidate',rule(ev(ssd,board),'ssd-protocol')?.reason==='same-slot-binding-required'),
 t('SATA vs NVMe verified protocol conflict',ev(sata,board).status==='incompatible'),
 t('EPS not PCIe device-side connector',ev(powered,psu).status==='incompatible'),
 t('explicit unrelated pair distinct',ev(ram,ssd).status==='not-applicable'),
 t('unseen relation not silently unrelated',ev(mk('future.sensor'),board).relation==='no-rule'),
 t('new rule without changing interpreter',ev(mk('future.sensor',{protocol:'X'}),mk('future.hub',{protocol:'X'}),ext).status==='conditional'),
 t('unsupported operator rejected',validateRegistry(broken).length>0&&ev(cpu,board,broken).status==='unknown'),
 t('duplicate rule rejected',validateRegistry(dup).length>0),
 t('no mutation of passport',raw===JSON.stringify([cpu,board])),
 t('no pair approval', [ev(cpu,board),ev(old,board),ev(ram,ssd),ev(ssd,board)].every(x=>!x.approval&&x.rules.every(y=>!y.approval)))
 ];
 return result;
}
