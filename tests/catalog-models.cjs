const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage(),errors=[];p.setDefaultTimeout(75000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 const url='http://127.0.0.1:8137/workshop.html';
 for(const [name,count] of [['Mini-ITX · 10 L · Explosionsansicht',10],['Mini-ITX · 10 L · Gehäuse',5],['Mini-PC · Explosionsansicht',8]]){
 await p.goto(url);await p.click('#library');
 const card=p.locator('.result').filter({has:p.getByText(name,{exact:true})});
 await card.getByText('Einzeln prüfen').click();
 await p.waitForSelector('#dock67',{state:'visible'});
 await p.waitForSelector('#stage canvas',{state:'visible'});
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-tab=save]')]);
 const report=JSON.parse(fs.readFileSync(await dl.path())),r=report.parts.single;
 assert.equal(r.geometry.meshCount,count);assert.equal(report.approval,false);assert(report.selfTests.every(x=>x.pass));
 console.log(JSON.stringify({name,sha256:r.sha256,geometry:r.geometry,topology:r.topology.status,openEdges:r.topology.openEdges,components:r.topology.components.length,visibility:r.visibility.status,approval:report.approval}))
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,400),e.stack.split('\n').slice(-2));process.exitCode=1})
