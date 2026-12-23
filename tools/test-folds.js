#!/usr/bin/env node
/* Opens the Roadmap and Tools sheets on a phone and checks the folded lists (assets/js/folds.js), in five languages.
   Needs Playwright. Run: node tools/test-folds.js */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',png:'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'});r.end(fs.readFileSync(f))});
(async()=>{
 await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port,b=await chromium.launch();let n=0;
 const ok=x=>{n++;console.log('  ok  '+x)};
 const open=async(u,w=390)=>{const ctx=await b.newContext({viewport:{width:w,height:844},reducedMotion:'reduce'}),p=await ctx.newPage();p.bad=[];p.on('pageerror',e=>p.bad.push(e.message));
  await ctx.route(/^https:\/\/(?!localhost)/,r=>r.abort());await p.goto(U+u);await p.waitForSelector('#sources-list li',{state:'attached'});await p.waitForTimeout(500);return p};
 const H=p=>p.evaluate(()=>document.documentElement.scrollHeight),seen=(p,s)=>p.locator(s).evaluateAll(l=>l.filter(e=>e.getClientRects().length).length);
 const inView=(p,s)=>p.locator(s).first().evaluate(e=>{const r=e.getBoundingClientRect();return r.height>0&&r.top<innerHeight&&r.bottom>0});

 await Promise.all(['','fr/','de/','es/','ar/'].flatMap(l=>['roadmap','tools'].map(async f=>{
  const p=await open('/'+l+f+'.html'),at=l+f,h=await H(p);
  assert(h<14000,at+' is still '+h+' px tall');
  const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.equal(await wide(),0,at+' overflows');
  /* every button opens, says so and closes again; opened, nothing is left hidden */
  const r=await p.evaluate(()=>{const o=[];document.querySelectorAll('.fd-b,.fd-r').forEach(x=>{if(!x.getClientRects().length)o.push('button without place');const was=x.getAttribute('aria-expanded');x.click();if(was!=='false'||x.getAttribute('aria-expanded')!=='true')o.push('does not open: '+x.textContent)});
   return {o,n:document.querySelectorAll('.fd-b,.fd-r').length,left:[...document.querySelectorAll('.fd-x,#tool-rows td')].filter(e=>!e.getClientRects().length).length}});
  assert.deepEqual([r.o,r.left],[[],0],at);assert(r.n>8,at+' has only '+r.n+' buttons');assert.equal(await wide(),0,at+' overflows when open');
  await p.evaluate(()=>document.querySelectorAll('.fd-b,.fd-r').forEach(x=>x.click()));assert.equal(await H(p),h,at+' does not close to the same height');
  /* turned to a wide screen: no trace, and back */
  await p.setViewportSize({width:900,height:600});await p.waitForTimeout(80);assert.equal(await p.locator('.fd,.fd-x,.fd-b,.fd-r,.fd-s').count(),0,at+' wide');
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(80);assert.equal(await H(p),h,at+' back to phone');
  assert.deepEqual(p.bad,[],at);await p.context().close()})));
 ok('10 pages: short, every fold opens and closes, no trace on a wide screen');

 let p=await open('/tools.html#find=Petrel');await p.waitForTimeout(2200);
 assert.equal(await p.locator('#tool-rows tr:first-child .fd-r').getAttribute('aria-expanded'),'true');assert(await inView(p,'#tool-rows tr:first-child td:nth-child(4)'));ok('site search opens the tool it finds');
 await p.fill('#q','petrel');await p.waitForTimeout(100);assert.equal(await seen(p,'#tool-rows tr.fd'),0);assert(await seen(p,'#tool-rows td:nth-child(4)')>0);
 await p.fill('#q','');await p.waitForTimeout(100);assert.equal(await seen(p,'#tool-rows tr.fd'),58);ok('few hits show whole; all tools fold again');
 await p.fill('#q','zzzz');await p.waitForTimeout(100);assert.equal(await p.locator('.fd-r').count(),0);assert.equal(await seen(p,'#tool-rows .empty'),1);ok('no hits');
 p=await open('/roadmap.html#drilling');await p.waitForTimeout(400);
 assert.equal(await p.locator('#drilling.fd').count(),0);assert.equal(await p.locator('.rm-spec.fd').count(),6);assert(await inView(p,'#drilling h3'));ok('a link to a specialty opens it');
 await p.locator('#rm-btns [data-id=hse]').click();await p.waitForTimeout(1500);assert.equal(await p.locator('#hse.fd').count(),0);assert(await inView(p,'#hse h3'));ok('the jump buttons open the specialty');
 const name=await p.locator('#completions .rm-card h5 a').last().evaluate(a=>a.firstChild.textContent);
 await p.evaluate(x=>{location.hash='find='+encodeURIComponent(x)},name);await p.waitForTimeout(2600);assert.equal(await p.locator('[data-pp-hit]').count()+await p.locator('.rm-spec:not(.fd)').count()>2,true);ok('search finds a folded resource');
 p=await open('/roadmap.html');const btn=p.locator('.fd-b').first();await btn.focus();await p.keyboard.press('Enter');
 assert.equal(await p.evaluate(()=>document.activeElement.matches('#rm-found li:nth-child(4)')),true);ok('keyboard goes on in the new part');
 await p.emulateMedia({media:'print'});assert.equal(await p.locator('.rm-card').evaluateAll(l=>l.every(e=>e.getClientRects().length)),true);ok('printing shows everything');
 await b.close();srv.close();console.log('ok: '+n+' checks')
})().catch(e=>{console.error(e.message.slice(0,1500));process.exit(1)});
