const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const url=new URL('/montage-projects-v026-3.html?account=fixture',process.argv[2]||'http://127.0.0.1:8137');
 assert(['localhost','127.0.0.1'].includes(url.hostname));
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
 const p=await b.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
 const key='lernfachit:montage:v1:fixture';
 const raw=JSON.stringify({schemaVersion:1,projects:[{schemaVersion:1,id:'old-draft',name:'Legacy test',kind:'draft',parts:{cpu:'cpu-7600x',ram:'ram-ddr5'},assemblyState:null,profileVersion:null}]});
 await p.addInitScript(([k,r])=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,r)},[key,raw]);
 await p.goto(url.href);await p.click('.projectOpen');
 await p.waitForSelector('#editor option[value="psu-basic"]',{state:'attached'});
 const values=await p.locator('#editor select').evaluateAll(list=>list.map(x=>x.value));
 assert(values.includes('cpu-7600x')&&values.includes('ram-ddr5'));
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw);
 const result=await p.evaluate(async()=>{
  const {loadCatalog,uniqueAsset,validateCatalog}=await import('./hardware/catalog/catalog.js');
  const data=await loadCatalog(),legacy=await (await fetch('./hardware/catalog/components-v025-6.json')).json();
  const subset=legacy.parts.every(x=>data.parts.some(y=>x.id===y.id&&x.category===y.category&&(!x.asset||x.asset===y.asset)));
  let rejected=false;try{validateCatalog({schemaVersion:1,parts:[data.parts[0],data.parts[0]]})}catch{rejected=true}
  return [subset,rejected,uniqueAsset([...data.parts,...data.parts],'gpu')===null,data.parts.filter(p=>p.asset).length]
 });
 assert.deepEqual(result.slice(0,3),[true,true,true]);
 await p.locator('#editor select').first().selectOption('case-open-atx');
 await p.locator('#editor select').nth(7).selectOption('psu-basic');
 await p.reload();await p.click('.projectOpen');await p.waitForSelector('#editor option[value="psu-basic"]',{state:'attached'});
 const stored=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).projects[0],key);
 assert.deepEqual(stored.parts,{cpu:'cpu-7600x',ram:'ram-ddr5',case:'case-open-atx',psu:'psu-basic'});
 assert.deepEqual(errors,[]);console.log('PASS legacy draft, unchanged on read, save/reload, catalog checks',result)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,600),e.stack.split('\n').slice(-2));process.exitCode=1})
