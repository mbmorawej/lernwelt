const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),z=require('zlib');
(async()=>{
 const url='http://127.0.0.1:8137/workshop.html';
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-webgl']});
 try{
 const p=await b.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>console.log(e.message.slice(0,200)));p.on('dialog',d=>d.accept());
 await p.route('**/lernwelt-auth-config.js*',r=>r.fulfill({contentType:'text/javascript',body:'window.LERNWELT_AUTH={url:"https://fixture.supabase.co",publishableKey:"fixture"}'}));
 await p.route('https://fixture.supabase.co/**',r=>r.fulfill({headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey,authorization'},json:{id:r.request().headers().authorization?.split(' ')[1]}}));
 await p.goto(url);const login=async id=>{await p.evaluate(id=>localStorage.setItem('lernwelt-auth-session',JSON.stringify({user:{id},access_token:id})),id);await p.reload();await p.click('#library')};
 await p.click('#library');await p.getByText('Für eigene Modelle',{exact:false}).waitFor();assert.equal(await p.locator('#personalFile').count(),0);
 await login('A');
 const inp=p.locator('#personalFile');
 await inp.setInputFiles({name:'invalid.glb',mimeType:'model/gltf-binary',buffer:Buffer.alloc(64)});
 await p.waitForFunction(()=>document.querySelector('#personalMessage').textContent.includes('Nicht gespeichert'));
 const parts=await p.evaluate(async()=> (await (await import('./hardware/catalog/catalog.js')).loadCatalog()).parts);
 const list=parts.filter(x=>['itx-exploded','itx-console','mini-pc-exploded'].includes(x.id));
 assert.equal(list.length,3);
 for(const item of [...list,list[0]]){
  const buffer=z.gunzipSync(fs.readFileSync(item.asset));
  await inp.setInputFiles({name:item.id+'.glb',mimeType:'model/gltf-binary',buffer});
  await p.waitForFunction(()=>/Lokal gespeichert|Nicht gespeichert/.test(document.querySelector('#personalMessage').textContent)&&document.querySelector('#personalMessage').textContent.indexOf('Ungültig')<0,null,{timeout:90000});
  const t=await p.locator('#personalMessage').textContent();console.log(t);assert.match(t,/Lokal gespeichert/);
  await p.reload();await p.click('#library')
 }
 await inp.waitFor({state:'attached'});assert.equal(await p.getByText('Bericht laden').count(),3);
 for(const btn of await p.getByText('Bericht laden').all()){
  const [dl]=await Promise.all([p.waitForEvent('download'),btn.click()]);
  const report=JSON.parse(fs.readFileSync(await dl.path()));assert.equal(report.approval,false);assert(report.selfTests.every(x=>x.pass));console.log(report.parts.single.geometry.sizeMm,report.selfTests.length)
 }
 await p.getByText('Löschen',{exact:true}).first().click();await p.waitForFunction(()=>[...document.querySelectorAll('button')].filter(e=>e.textContent==='Bericht laden').length===2);
 await login('B');await inp.waitFor({state:'attached'});assert.equal(await p.getByText('Bericht laden').count(),0);await login('A');await inp.waitFor({state:'attached'});assert.equal(await p.getByText('Bericht laden').count(),2);console.log('PASS delete and account separation')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,400),e.stack.split('\n').slice(-2));process.exitCode=1})
