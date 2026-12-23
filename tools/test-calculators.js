#!/usr/bin/env node
/* Moves every slider of the calculators in a real browser, in five languages and both unit systems, on a phone and a wide screen,
   and checks the results and the graphs. Needs Playwright. Run: node tools/test-calculators.js */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))});

/* runs in the page: every slider at both ends and in the middle, one at a time, then all together */
function sweep(){
 const out=[],say=(el,why)=>{if(out.length<12)out.push(el.id+': '+why)};let states=0;
 const fire=e=>e.dispatchEvent(new Event('input',{bubbles:true}));
 const look=(el,at)=>{states++;
  const svg=el.querySelector('.c-chart svg'),bad=el.classList.contains('bad'),[,,W,H]=svg.getAttribute('viewBox').split(' ').map(Number);
  if(bad!==svg.classList.contains('no'))say(el,at+' picture and answer disagree');
  if(bad)return;
  if(/NaN|Infinity|undefined/.test(svg.innerHTML+el.querySelector('dl').textContent))say(el,at+' broken number');
  const t=[...svg.querySelectorAll('text')].map(x=>[x.textContent,x.getBBox()]);
  t.forEach(([s,b])=>{if(b.x<-1||b.x+b.width>W+1||b.y<-1||b.y+b.height>H+1)say(el,at+' word outside: '+s)});
  [...svg.querySelectorAll('.ky')].map(k=>k.getBBox()).forEach(k=>t.forEach(([s,b])=>{if(k.x<b.x+b.width&&b.x<k.x+k.width&&k.y<b.y+b.height&&b.y<k.y+k.height)say(el,at+' word on the key: '+s)}));
  t.forEach(([s,b],i)=>t.slice(i+1).forEach(([q,c])=>{if(Math.min(b.x+b.width,c.x+c.width)-Math.max(b.x,c.x)>1&&Math.min(b.y+b.height,c.y+c.height)-Math.max(b.y,c.y)>3)say(el,at+' words touch: '+s+' | '+q)}));
  svg.querySelectorAll('polyline,circle,rect').forEach(m=>{const b=m.getBBox();if(b.x<-1||b.x+b.width>W+1||b.y<-1||b.y+b.height>H+1)say(el,at+' shape outside: '+m.getAttribute('class'))})};
 document.querySelectorAll('.calc').forEach(el=>{
  const rs=[...el.querySelectorAll('input[type=range]')],home=()=>el.querySelector('[data-a=reset]').click();
  const put=(r,k)=>{r.value=k===0?r.min:k===1?r.max:(+r.min+ +r.max)/2;fire(r)};
  look(el,'start');
  rs.forEach(r=>[0,.5,1].forEach(k=>{home();put(r,k);
   const n=el.querySelector('[name='+r.dataset.r+']');if(n.getAttribute('aria-invalid')==='true')say(el,r.dataset.r+' slider gives a value out of range');
   const was=+r.value;fire(n);if(Math.abs(+r.value-was)>(+r.max-+r.min)/60)say(el,r.dataset.r+' slider and number disagree: '+was+' '+r.value);
   look(el,r.dataset.r+'@'+k)}));
  for(let m=0;m<Math.min(64,2**rs.length);m++){home();rs.forEach((r,i)=>put(r,m*2654435761>>>i&1));look(el,'mix '+m)}
  home()});
 return {out,states,over:document.documentElement.scrollWidth-innerWidth}}

(async()=>{
 await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port,b=await chromium.launch();let states=0,n=0;const wrong=[];
 const jobs=['','fr/','de/','es/','ar/'].flatMap(l=>['field','si'].flatMap(u=>[320,390,1280].map(w=>[l,u,w])));
 const open=async(l,u,w)=>{const ctx=await b.newContext({viewport:{width:w,height:900}}),p=await ctx.newPage();p.bad=[];p.on('pageerror',e=>p.bad.push(e.message));
  await ctx.route(/^https:\/\/(?!localhost)/,r=>r.abort());await ctx.addInitScript(x=>localStorage.setItem('pp-calc-units',x),u);
  await p.goto(U+'/'+l+'calculators.html');await p.waitForSelector('.calc svg text');return p};
 const one=async()=>{for(let j;(j=jobs.shift());){const p=await open(...j),r=await p.evaluate(sweep);
  if(r.out.length||r.over>0||p.bad.length)wrong.push(j.join(' ')+' overflow '+r.over+'\n  '+r.out.concat(p.bad).join('\n  '));states+=r.states;n++;await p.context().close()}};
 await Promise.all([one(),one(),one(),one()]);
 assert(!wrong.length,wrong.join('\n'));
 console.log('  ok  '+n+' pages, '+states+' slider positions');

 const p=await open('','field',1280),res=(id,o)=>p.locator('#'+id+' [data-o='+o+'] b').innerText(),slide=(id,k)=>p.locator('#'+id+' [data-r='+k+']');
 await slide('hydrostatic','mw').fill('12');assert.equal(await p.locator('#hydrostatic-mw').inputValue(),'12');assert.equal(await res('hydrostatic','p'),'6,240');
 await p.locator('#hydrostatic-tvd').fill('50000');assert.equal(await res('hydrostatic','p'),'31,200');assert.equal(await slide('hydrostatic','tvd').inputValue(),'25000');
 console.log('  ok  slider moves the number; a typed number may lie beyond the slider');
 await slide('darcy','s').focus();for(let i=0;i<3;i++)await p.keyboard.press('ArrowRight');
 assert.equal(await p.locator('#darcy-s').inputValue(),'0.3');console.log('  ok  arrow keys');
 await p.locator('#darcy-pwf').fill('4000');assert(await p.locator('#darcy .c-err').isVisible());assert.equal(await p.locator('#darcy svg.no').count(),1);console.log('  ok  impossible case: message, faded picture');
 await b.close();srv.close();console.log('ok: calculators')
})().catch(e=>{console.error(e.message);process.exit(1)});
