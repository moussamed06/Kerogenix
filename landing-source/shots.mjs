/* node landing-source/shots.mjs outdir [--p=0,.1] [--size=desk,phone] [--night] [--lang=] [--rm]  Runs sizes side by side. */
import {createRequire} from 'module';import {spawn} from 'child_process';import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright');const A=Object.fromEntries(process.argv.slice(3).map(a=>{const [k,v]=a.replace(/^--/,'').split('=');return [k,v??true]}));
const out=process.argv[2],root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');fs.mkdirSync(out,{recursive:true});
const port=8100+Math.floor(Math.random()*800),srv=spawn('python3',['-m','http.server',port,'-d',root],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const ps=(A.p||'0,.1,.16,.2,.24,.28,.31,.385,.46,.52,.58,.63,.69,.76,.8,.84,.88,1').split(',').map(Number),SZ={desk:[1440,900],phone:[390,844],tab:[820,1180],wide:[1920,1080]};
const b=await chromium.launch();
try{await Promise.all((A.size||'desk,phone').split(',').map(async z=>{const [w,h]=SZ[z],pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:+(A.dpr||1),colorScheme:A.night?'dark':'light',reducedMotion:A.rm?'reduce':'no-preference',isMobile:z==='phone',hasTouch:z==='phone'});
  pg.on('pageerror',e=>console.log(z,'ERR',e.message));pg.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1'))console.log(z,r.status(),r.url())});
  await pg.goto(`http://127.0.0.1:${port}/${A.lang?A.lang+'/':''}index.html`,{waitUntil:'domcontentloaded'});await pg.waitForSelector('html[data-ready]',{state:'attached',timeout:15000});
  for(const p of ps){await pg.evaluate(p=>TRIP.at(p),p);await pg.waitForTimeout(120);await pg.screenshot({path:`${out}/${z}${A.night?'-night':''}-${String(Math.round(p*1000)).padStart(4,'0')}.png`})}}))}
finally{await b.close();srv.kill()}
