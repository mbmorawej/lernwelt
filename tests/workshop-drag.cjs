// Run from repository root with a local HTTP server and Playwright installed.
// node tests/workshop-drag.cjs http://127.0.0.1:8137
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const url=new URL('/workshop.html',process.argv[2]||'http://127.0.0.1:8137');
 assert(['localhost','127.0.0.1'].includes(url.hostname));
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:920,height:650},hasTouch:true}),errors=[];
 p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 // Instrument the local test response only. No test hooks in the deployed document.
 await p.route(url.href,async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('initState();render();try{parts=(await loadCatalog()).parts;',`
  window.inspectScene=()=>({view:inlineModel.key,selected:partSelect.value,cam:camera.position.toArray(),axes:camera.matrixWorld.toArray(),moved:displayMoved,
    centers:inlineModel.rows.map(a=>a.o.getWorldPosition(new T.Vector3()).toArray()),rows:inlineModel.rows.map(a=>[a.id,...a.o.matrixWorld.toArray()]),last:manipChecks.at(-1)});
  window.testPose=()=>{poseMap.alternative={rotation:[[0,-1,0],[1,0,0],[0,0,1]],translationMm:[40,30,10]};showView('alternative')};
  initState();render();try{parts=(await loadCatalog()).parts;`);
  // A rotated and non-uniformly scaled parent must still follow screen-space drag.
  const scene=body.replace("inlineModel=stateStore.attach(k,visibilityRootForView(),definitionHash(k)).m",
    "if(k==='alternative'){visible.rotation.y=.28;visible.scale.set(1.05,.91,1.08);visible.updateMatrixWorld(true)}inlineModel=stateStore.attach(k,visibilityRootForView(),definitionHash(k)).m");
  await route.fulfill({response,body:scene})
 });
 await p.goto(url.href);await p.click('#expertToggle');
 for(const [i,name] of ['desktop-monitor-24-inch.glb','tower-workstation-pc.glb'].entries())
  await p.locator('input[type=file]').nth(i).setInputFiles((process.env.FIXTURES||'')+name);
 await p.click('#expertToggle');await p.click('#action');await p.waitForSelector('#dock67',{state:'visible'});
 const read=()=>p.evaluate(()=>window.inspectScene()),stage=p.locator('#stage canvas');
 const center=async()=>{let r=await stage.boundingBox();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]};
 async function drag(touch=false){
  const [x,y]=await center();
  if(touch){
   const cd=await p.context().newCDPSession(p);
   for(const [type,dx] of [['touchStart',0],['touchMove',62],['touchEnd',0]])await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]});
   await cd.detach()
  }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+62,y+16,{steps:2});await p.mouse.up()}
 }
 for(const key of ['case','board','alternative']){
  if(key==='alternative')await p.evaluate(()=>window.testPose());else await p.selectOption('#view',key);
  const before=await read();
  await stage.click();let clicked=(await read()).selected;assert(clicked,'no pick: '+key);
  await p.locator('#sheet67 .line67 button').first().click();
  if(key==='case'){
   const edit=async name=>{
    const sheet=p.locator('#sheet67');
    if(!await sheet.isVisible())await p.click('[data-tab=edit]');
    await sheet.getByText(name,{exact:true}).click({timeout:8000});
   };
   await edit('Ausblenden');await edit('Weitere Ansichten');
   const dlg=p.locator('dialog[open]');
   await dlg.waitFor({timeout:8000});
   assert.equal(await dlg.locator('#src').inputValue(),key);
   assert.equal(await dlg.locator('#list input:checked').count(),1);
   assert.match(await dlg.locator('#list label').filter({has:p.locator('input:checked')}).innerText(),/verborgen/);
   await dlg.getByRole('button',{name:'Transparent',exact:true}).click();
   await dlg.locator('#done').click();
   await p.waitForFunction(()=>document.querySelector('#visibilityTarget').selectedOptions[0]?.textContent.includes('transparent'),null,{timeout:8000});
   await edit('Anzeigen');
   if(await p.locator('#sheet67').isVisible())await p.locator('#sheet67 .line67 button').first().click();
   console.log('PASS shared selection and visibility');
  }
  await drag(key==='board');
  const pan=await read();
  assert.deepEqual(pan.rows,before.rows);assert(!pan.moved);
  assert.notDeepEqual(pan.cam,before.cam);assert.equal(pan.last.type,'pan');assert(pan.last.pass);
  console.log('PASS pan',key);
  await p.click('#fit');
  await stage.click();
  await p.locator('#sheet67').getByText('Nur dieses Teil bewegen',{exact:true}).click();
  await drag(key==='board');const after=await read();
  const changed=after.rows.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(before.rows[i]));
  console.log(key,clicked,changed.map(r=>r[0]),after.last);
  assert.deepEqual(changed.map(r=>r[0]),[clicked]);assert.equal(after.selected,clicked);assert(after.moved&&after.last.pass);
  assert.deepEqual(after.cam,before.cam);
  const j=after.rows.findIndex(row=>row[0]===clicked);
  const delta=after.centers[j].map((x,i)=>x-before.centers[j][i]);
  const length=Math.hypot(...delta);
  const axes=after.axes;
  const dot=k=>delta.reduce((sum,d,i)=>sum+d*axes[k+i],0);
  assert(length>0&&dot(0)>0&&Math.abs(dot(8))<length*1e-5,'wrong screen plane '+delta);
  await p.selectOption('#view',key==='board'?'case':'board');await p.selectOption('#view',key);
  assert.deepEqual((await read()).rows,after.rows);
  if(key==='case')await p.keyboard.press('Control+z');
  else if(key==='board')await p.click('#undoMove');
  else{await p.click('[data-tab=edit]');await p.locator('#sheet67').getByText('Modell zurücksetzen',{exact:true}).click()}
  const restored=await read();assert.deepEqual(restored.rows,before.rows);assert(!restored.moved);
  console.log('restored',key)
 }
 const r=await stage.boundingBox(),x=r.x+18,y=r.y+r.height*.5;const old=await read();
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+42,y+32,{steps:3});await p.mouse.up();
 const next=await read();assert.notDeepEqual(next.cam,old.cam);assert.deepEqual(next.rows,old.rows);
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-tab=save]')]);
 const report=JSON.parse(fs.readFileSync(await dl.path()));
 assert(report.selfTests.length&&report.selfTests.every(t=>t.pass));assert.equal(report.approval,false);
 assert.deepEqual(errors,[]);console.log('PASS',report.selfTests.length,dl.suggestedFilename())
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,800),e.stack.split('\n').slice(-2));process.exitCode=1})
