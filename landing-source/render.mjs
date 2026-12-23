/* Paints the landing-page layers. node landing-source/render.mjs [name-filter] [--quick]
   Each ART entry paints one layer in day or night inks, landscape or portrait. Entries with a dir go to assets/<dir>. */
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'../assets/home');fs.mkdirSync(out,{recursive:true});
const args=process.argv.slice(2),quick=args.includes('--quick'),f=args.find(a=>!a.startsWith('--'))||'';
const J=3; /* three browsers side by side */
const pages=await Promise.all(Array.from({length:J},async()=>{const b=await chromium.launch(),pg=await b.newPage();pg.on('console',m=>console.log(m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));
for(const s of ['painter.js',...fs.readdirSync(path.join(dir,'art')).filter(x=>x.endsWith('.js')&&x!=='painter.js').sort()])await pg.addScriptTag({path:path.join(dir,'art',s)});return [b,pg]}));const pg0=pages[0][1];
const names=await pg0.evaluate(()=>Object.entries(ART).map(([k,v])=>[k,v.sizes,v.dir]));let tot=0;
const q=[];for(const [n,sizes,sub] of names)if(new RegExp(f).test(n))for(const [tag,px] of Object.entries(sizes))if(!quick||/^(2048|p|1)$/.test(tag))for(const night of [false,true])q.push([n,tag,px,night,sub]);
await Promise.all(pages.map(async([b,pg])=>{for(let j;j=q.shift();){const [n,tag,px,night,sub]=j;
  const d=await pg.evaluate(async([n,tag,px,night])=>{const a=ART[n],port=tag[0]==='p',[w,h]=a.box?a.box:a.boxes?a.boxes[port?'p':'d']:port?[1080,2160]:[1920,1080];const P=new Painter(w,h,px);a.paint(P,INK[night?'night':'day'],{w,h,port,night});return P.out(px>3000?Math.min(a.q||.78,.62):a.q||.78)},j);
  const file=`${n}${night?'-night':''}-${tag}.webp`,buf=Buffer.from(d,'base64');const to=sub?path.join(out,'..',sub):out;fs.mkdirSync(to,{recursive:true});fs.writeFileSync(path.join(to,file),buf);tot+=buf.length;console.log(file,(buf.length/1024|0)+' KB')}await b.close()}));
console.log('total',(tot/1048576).toFixed(1)+' MB');
