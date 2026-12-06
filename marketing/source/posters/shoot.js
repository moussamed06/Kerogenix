const {chromium}=require('playwright');require('fs').mkdirSync('out',{recursive:true});(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:+(process.argv[2]||1)});
p.on('pageerror',e=>console.log('ERR',e.message));
for(const n of [1,2,3,4])for(const l of ['en','ar']){await p.goto(`file://${require('path').resolve(__dirname,'posters.html')}?p=${n}&l=${l}`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:`out/p${n}-${l}.png`})}
await b.close()})();
