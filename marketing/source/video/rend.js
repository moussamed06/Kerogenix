const {chromium}=require('playwright');const fs=require('fs');
const [,,out,a,b,step,scale]=process.argv;fs.mkdirSync(out,{recursive:true});
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:540,height:960},deviceScaleFactor:+(scale||2)});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'mg.html'),{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(let f=+a;f<+b;f+=+(step||1)){await p.evaluate(t=>render(t),f/60);await p.screenshot({path:`${out}/${String(f).padStart(4,'0')}.png`});}
await br.close();})();
