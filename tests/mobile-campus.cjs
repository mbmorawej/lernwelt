const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true});p.setDefaultTimeout(5000);
 await p.route('**/*',async r=>{
 const url=new URL(r.request().url());if(url.hostname!=='127.0.0.1'||url.pathname.includes('preview')||url.pathname.includes('montage-projects'))return r.abort();
 if(url.pathname!='/index.html')return r.continue();
 const res=await r.fetch();
 const source=await res.text();
 const header=source.match(/function measureHeader\(\)\{[^}]+\}/)[0]+source.match(/measureHeader\(\);window.addEventListener\("resize",measureHeader\);[^\n]*?observe\(\$\("topbar"\)\);/)[0];
 const body=source.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi,(tag,content)=>content.includes('const root=document.getElementById("lfHardware")')?'<script>const activeUser={id:"fixture"};const $=id=>document.getElementById(id);'+header+content+'</script>':'');
 await r.fulfill({response:res,body})
 });
 p.on('pageerror',e=>console.log(e.message.slice(0,100)));
 await p.goto('http://127.0.0.1:8137/index.html');
 await p.evaluate(()=>{document.querySelector('#lwFutureCampus').hidden=true;window.LernFachHardware.open()});
 await p.waitForSelector('#hwCards .hwCard');
 for(const width of [320,375,390,430,600,601,768,844,1024,1440]){
 await p.setViewportSize({width,height:width===844?390:650});
 const bad=await p.evaluate(()=>[...document.querySelectorAll('#lfHardware .hwNav,#lfHardware .hwNav>button,#hwCatalog,#hwCategoryPicker,#hwCategories,#hwCards .hwCard')].filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.id||e.className));
 console.log(width,bad);assert.deepEqual(bad,[]);
 if(width<=850){await p.waitForFunction(()=>document.querySelector('#hwLab').getBoundingClientRect().top>=document.querySelector('#topbar').getBoundingClientRect().bottom-1);assert(await p.locator('#hwCategoryPicker').isVisible());assert.equal(await p.locator('#hwCategories button:visible').count(),0)}
 if(width<=850){
 await p.selectOption('#hwCategoryPicker','system');assert.equal(await p.locator('#hwCards .hwCard').count(),2);
 await p.selectOption('#hwCategoryPicker','case');assert.equal(await p.locator('#hwCards .hwCard').count(),2)
 }else assert.equal(await p.locator('#hwCategories button[aria-pressed=true]').getAttribute('data-category'),'case')
 }
 await p.setViewportSize({width:375,height:650});await p.tap('#hwLab');await p.waitForSelector('#hwLabPane iframe');await p.tap('#hwLibrary');await p.waitForSelector('#hwCategoryPicker');console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,670));process.exitCode=1})
