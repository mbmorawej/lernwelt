// UHEE V027.5.7 – extensible component contract, no implicit certification.
export const release='027.5.7-r1';
export const schemaVersion=2;
const copy=x=>JSON.parse(JSON.stringify(x));
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const identifier=x=>nonempty(x)&&/^[a-z][a-z0-9._-]*$/i.test(x);
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/i.test(x);
const finiteVec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const issue=(id,state,message)=>({id,state,message});
const quality=new Set(['unknown','declared','measured','verified']);
const fact=(value,source,kind='declared',scope='catalog metadata, not manufacturer verified')=>({value:value??null,quality:value==null?'unknown':kind,source:source??null,scope});
export function createPassport({catalog=null,report=null,category=null,name=null}={}){
 const c=catalog??{},r=report??{},id=c.id??(hash(r.sha256)?'import-'+r.sha256:'unidentified');
 const facts=Object.fromEntries(Object.entries(c.spec??{}).map(([k,v])=>[k,fact(v,c.source)]));
 const candidates=(r.candidates??[]).map((a,i)=>({id:'candidate-'+i,type:a.type??'unknown',positionMm:a.positionMm??null,quaternion:null,quality:'measured',method:a.method??'geometry candidate',verified:false,sourceMesh:a.meshId??null}));
 return {schemaVersion,id,category:category??c.category??'unknown',name:name??c.name??r.asset??'Unbekanntes Bauteil',
 identity:{manufacturer:null,model:null,revision:null,quality:'unknown'},
 asset:{path:r.asset??c.asset??null,sha256:r.sha256??null,license:c.license??null,source:c.source??null,creator:c.creator??null,originalPreserved:true},
 facts,geometry:{unit:'mm',coordinateSystem:'root world, glTF right-handed Y-up',scale:{factor:1,quality:'unknown',reference:null},bounds:r.geometry?fact(copy(r.geometry),r.sha256,'measured','mesh bounds assuming glTF metres; physical scale unverified'):fact(null,null),legacy:c.engineering?.geometry?fact(copy(c.engineering.geometry),c.source):null},
 interfaces:[],anchorCandidates:candidates,verifiedAnchors:[],evidence:r.sha256?[{kind:'geometry-scan',assetSha256:r.sha256,scope:'static mesh geometry only',version:r.version??null}]:[],variants:[],approval:{status:'unverified',mechanical:false,electrical:false,system:false}};
}
export function validateComponent(p){
 const out=[];if(!p||typeof p!=='object')return [issue('passport','fail','Passport fehlt')];
 if(p.schemaVersion!==2)out.push(issue('schema','fail','Nicht unterstützte Version'));
 for(const k of ['id','category','name'])if(k==='name'?!nonempty(p[k]):!identifier(p[k]))out.push(issue(k,'fail','Ungültiges Feld '+k));
 if(!p.asset||!nonempty(p.asset.path))out.push(issue('asset','unknown','Modelldatei fehlt'));
 if(!hash(p.asset?.sha256))out.push(issue('hash','unknown','Dateiidentität nicht gemessen'));
 if(!nonempty(p.asset?.source)||!nonempty(p.asset?.license))out.push(issue('rights','unknown','Quelle oder Lizenz fehlt'));
 if(p.geometry?.unit!=='mm'||!Number.isFinite(p.geometry?.scale?.factor)||p.geometry.scale.factor<=0)out.push(issue('geometry','fail','Ungültige Einheiten oder Skalierung'));
 if(p.geometry?.scale?.quality!=='verified')out.push(issue('scale','unknown','Physischer Maßstab nicht bestätigt'));
 if(p.identity?.quality!=='verified')out.push(issue('identity','unknown','Produktidentität nicht bestätigt'));
 for(const [k,f] of Object.entries(p.facts??{})){if(!f||!quality.has(f.quality)||((f.quality==='verified'||f.quality==='measured')&&!nonempty(f.source))||(f.value==null&&f.quality!=='unknown'))out.push(issue('fact:'+k,'fail','Ungültiger Nachweis'))}
 for(const key of ['interfaces','verifiedAnchors','anchorCandidates','evidence','variants'])if(!Array.isArray(p[key]))out.push(issue(key,'fail','Liste fehlt oder ungültig'));const ids=new Set();for(const a of (Array.isArray(p.verifiedAnchors)?p.verifiedAnchors:[])){if(!a||!identifier(a.id)||ids.has(a.id)||!identifier(a.type)||!finiteVec(a.positionMm,3)||!finiteVec(a.quaternion,4)||Math.abs(Math.hypot(...a.quaternion)-1)>.001||!nonempty(a.source)||a.quality!=='verified')out.push(issue('anchor','fail','Ungültiger bestätigter Anker'));if(a)ids.add(a.id)}
 for(const a of (Array.isArray(p.interfaces)?p.interfaces:[])){if(!a||!identifier(a.id)||ids.has(a.id)||!identifier(a.standardId)||!['plug','socket','mount','surface','wireless','logical'].includes(a.role)||!quality.has(a.quality)||(a.quality==='verified'&&!nonempty(a.source)))out.push(issue('interface','fail','Ungültige Schnittstelle'));if(a)ids.add(a.id)}
 if(!p.verifiedAnchors?.length)out.push(issue('anchors','unknown','Keine bestätigten Montageanker'));
 if(p.approval?.mechanical||p.approval?.electrical||p.approval?.system||p.approval?.status!=='unverified')out.push(issue('approval','fail','Freigabe durch diesen Import nicht zulässig'));
 return out;
}
// Registry consumes category/contract predicates, never a fixed list of allowed categories.
// Each provider must return an explicit state and explain its scope.
export function createRegistry(){
 const handlers=new Map();
 return {register(h){if(!identifier(h?.id)||!identifier(h.kind)||typeof h.supports!=='function'||typeof h.evaluate!=='function'||handlers.has(h.id))throw Error('Ungültiger oder doppelter Handler');handlers.set(h.id,h);return this},
 describe(){return [...handlers.values()].map(({id,kind,scope})=>({id,kind,scope}))},
 async evaluate(kind,context){const results=[];for(const h of handlers.values()){if(h.kind!==kind)continue;try{if(!await h.supports(context))continue;const r=await h.evaluate(context);if(!r||!['pass','fail','unknown','candidate','not-applicable'].includes(r.state))throw Error('Ungültiger Handlerzustand');results.push({handler:h.id,scope:h.scope,...copy(r),approval:false})}catch(e){results.push({handler:h.id,state:'unknown',message:e.message,approval:false})}}return results.length?results:[{state:'unknown',message:'Kein passender Handler registriert',approval:false}]}
 };
}
const declaredRule=(id,a,b,check)=>{if(a?.value==null||b?.value==null)return issue(id,'unknown','Angaben fehlen');const ok=check(a.value,b.value);return {...issue(id,ok?'candidate':(a.quality==='verified'&&b.quality==='verified'?'fail':'unknown'),ok?'Angaben stimmen überein; keine Montagefreigabe':'Angaben widersprechen sich; Quellen prüfen'),left:a,right:b,conflict:!ok}};
export function comparePassports(a,b){
 const by=k=>[a,b].find(p=>p.category===k),f=(p,k)=>p?.facts?.[k],board=by('mainboard'),cpu=by('cpu'),ram=by('ram'),chassis=by('case'),gpu=by('gpu'),psu=by('psu'),cooler=by('cooler'),rules=[];
 if(board&&cpu)rules.push(declaredRule('cpu-socket',f(board,'socket'),f(cpu,'socket'),(x,y)=>x===y));
 if(board&&ram)rules.push(declaredRule('memory-type',f(board,'memoryType'),f(ram,'memoryType'),(x,y)=>x===y));
 if(board&&chassis)rules.push(declaredRule('form-factor',f(board,'formFactor'),f(chassis,'supportedFormFactors'),(x,y)=>Array.isArray(y)&&y.includes(x)));
 for(const [part,k,l,id] of [[gpu,'lengthMm','gpuClearanceMm','gpu-clearance'],[psu,'lengthMm','psuClearanceMm','psu-clearance'],[cooler,'heightMm','coolerClearanceMm','cooler-clearance']])if(part&&chassis)rules.push(declaredRule(id,f(part,k),f(chassis,l),(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>0&&y>0&&x<=y));
 if(!rules.length)rules.push(issue('relation','unknown','Keine spezifische Regel vorhanden'));
 rules.push(issue('mechanical','unknown','Montage- und Kollisionsnachweis fehlt'));
 return {partIds:[a.id,b.id],status:rules.some(r=>r.state==='fail')?'incompatible':'unknown',rules,approval:false};
}
export function buildUniversalReport(catalog,scans,selection){
 const measured=Object.entries(scans).filter(([,r])=>r?.geometry&&r.sha256).map(([key,r])=>({key,passport:createPassport({catalog:r.catalog??null,report:r,category:r.declaredCategory??null}),diagnostics:r.universalDiagnostics??null}));
 const catalogPassports=catalog.map(c=>createPassport({catalog:c}));
 const pairs=[];for(let i=0;i<catalogPassports.length;i++)for(let j=i+1;j<catalogPassports.length;j++)pairs.push(comparePassports(catalogPassports[i],catalogPassports[j]));
 const importedComparisons=measured.filter(x=>x.key==='single'||!x.passport.asset.source).flatMap(({key,passport})=>catalogPassports.filter(p=>p.id!==passport.id).map(p=>({scan:key,...comparePassports(passport,p)})));
 return {schemaVersion,release,selection:copy(selection),catalog:catalogPassports.map(passport=>({passport,issues:validateComponent(passport)})),scans:measured.map(({key,passport,diagnostics})=>({key,passport,issues:validateComponent(passport),diagnostics})),catalogPairs:pairs,importedComparisons,approval:false,limitations:['Metadata screening only; not a standards database','Unknown categories accepted, no invented rules','No persistent database or general geometry repair in this release','Physical measurements and product identity unverified']};
}
export async function runUniversalTests(){
 const mk=(id,category,spec={})=>createPassport({catalog:{id,category,name:id,asset:id+'.glb',source:'fixture',license:'fixture',spec}}),b=mk('board','mainboard',{socket:'AM5',memoryType:'DDR5',formFactor:'ATX'}),cpu=mk('cpu','cpu',{socket:'AM4'}),ram=mk('ram','ram',{memoryType:'DDR5'}),future=mk('sensor','future.sensor'),ch=mk('case','case',{candidateFormFactors:['ATX']}),raw=createPassport({report:{asset:'new.glb',sha256:'a'.repeat(64),geometry:{sizeMm:[1,2,3]},candidates:[{type:'port',positionMm:[0,0,0]}]}}),reg=createRegistry();
 reg.register({id:'future-plugin',kind:'diagnostic',scope:'fixture',supports:c=>c.category==='future.sensor',evaluate:()=>({state:'candidate'})});
 const hit=await reg.evaluate('diagnostic',future),miss=await reg.evaluate('diagnostic',ram);let dup=false;try{reg.register({id:'future-plugin',kind:'diagnostic',supports:()=>true,evaluate:()=>({state:'pass'})})}catch{dup=true}
 const verified=copy(cpu);verified.facts.socket.quality='verified';const verifiedB=copy(b);verifiedB.facts.socket.quality='verified';
 const bad=copy(raw);bad.approval.mechanical=true;
 const noSource=copy(b);noSource.facts.socket.quality='verified';noSource.facts.socket.source=null;
 const rep=buildUniversalReport([{id:'ram',name:'RAM',category:'ram',asset:'ram.glb'}],{single:{asset:'x.glb',sha256:'b'.repeat(64),geometry:{sizeMm:[1,2,3]}}},{});
 return [{name:'future category accepted',pass:!validateComponent(future).some(x=>x.state==='fail')},{name:'unknown imported identity stays unknown',pass:raw.category==='unknown'&&raw.identity.quality==='unknown'},{name:'measured geometry not physical scale',pass:raw.geometry.bounds.quality==='measured'&&raw.geometry.scale.quality==='unknown'},{name:'candidate anchors never verified',pass:raw.anchorCandidates.length===1&&raw.verifiedAnchors.length===0},{name:'catalog metadata mismatch not certified',pass:comparePassports(b,cpu).rules[0].conflict&&comparePassports(b,cpu).status==='unknown'},{name:'verified mismatch rejects',pass:comparePassports(verifiedB,verified).status==='incompatible'},{name:'declared match not approval',pass:comparePassports(b,ram).rules[0].state==='candidate'&&!comparePassports(b,ram).approval},{name:'candidate form factor not supported claim',pass:comparePassports(b,ch).rules[0].state==='unknown'},{name:'new category handler registered',pass:hit[0].handler==='future-plugin'&&hit[0].state==='candidate'},{name:'missing handler stays unknown',pass:miss[0].state==='unknown'},{name:'duplicate handler rejected',pass:dup},{name:'import cannot self-approve',pass:validateComponent(bad).some(x=>x.id==='approval'&&x.state==='fail')},{name:'verified claim needs source',pass:validateComponent(noSource).some(x=>x.id==='fact:socket'&&x.state==='fail')},{name:'new scan compared with library',pass:rep.importedComparisons.length===1&&rep.scans[0].passport.asset.sha256==='b'.repeat(64)},{name:'input metadata unchanged',pass:b.facts.socket.quality==='declared'&&cpu.facts.socket.quality==='declared'}];
}

export function createDefaultRegistry(){
 return createRegistry()
 .register({id:'geometry-contract',kind:'diagnostic',scope:'Any static component model',supports:c=>!!c.asset,evaluate:c=>({state:c.geometry.bounds.quality==='measured'?'candidate':'unknown',message:'Mesh-Abmessungen; physische Skalierung separat prüfen'})})
 .register({id:'interface-contract',kind:'diagnostic',scope:'Any interface type or category',supports:()=>true,evaluate:c=>({state:c.verifiedAnchors.length?'candidate':'unknown',message:'Bestätigte Anker und Schnittstellen erforderlich',anchorCandidates:c.anchorCandidates.length})})
 .register({id:'metadata-pair',kind:'compatibility',scope:'Initial declared metadata rules; not full standard registry',supports:c=>!!c.left&&!!c.right,evaluate:c=>{const r=comparePassports(c.left,c.right);return {state:r.status==='incompatible'?'fail':'unknown',rules:r.rules}}});
}
export async function inspectComponentContract(passport,registry=createDefaultRegistry()){
 return {providers:registry.describe(),validation:validateComponent(passport),diagnostics:await registry.evaluate('diagnostic',passport),approval:false};
}
