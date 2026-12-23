#!/usr/bin/env node
/* Opens the site in a real browser, switches the server off, and checks what still works (sw.js, offline.html, reader.js).
   Needs Playwright. Run: node tools/test-offline.js */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright'),root=path.join(__dirname,'..');
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
let mode='on',edit=null;const hits=[];
const srv=http.createServer((q,r)=>{
 if(mode==='off')return q.socket.destroy();
 let p=decodeURIComponent(new URL(q.url,'http://x').pathname);hits.push(p);
 const go=()=>{
  if(/^\/[a-z0-9-]+$/.test(p)&&fs.existsSync(path.join(root,p+'.html'))){r.writeHead(307,{location:p+'.html'});return r.end()}
  if(p.endsWith('/'))p+='index.html';
  const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404,{'content-type':'text/html'});return r.end('<title>404</title>')}
  let b=fs.readFileSync(f);if(edit&&edit[0]===p)b=Buffer.from(b.toString().replace(edit[1],edit[2]));
  r.writeHead(200,{'content-type':TYPE[p.split('.').pop()]||'application/octet-stream','cache-control':'public, max-age=0, must-revalidate'});r.end(b);
 };
 mode==='slow'?setTimeout(go,9000):go();
});
(async()=>{
 await new Promise(r=>srv.listen(0,r));const U='http://localhost:'+srv.address().port;
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage(),bad=[];
 p.on('pageerror',e=>bad.push(e.message));
 await ctx.route(/^https:\/\/(?!localhost)/,r=>r.abort()); /* only the site itself is tested */
 const h1=()=>p.locator('h1').first().innerText(),go=u=>p.goto(U+u,{waitUntil:'load'});
 const saved=()=>p.evaluate(async()=>(await (await caches.open('kx-pages-1')).keys()).map(k=>new URL(k.url).pathname));
 let n=0;const ok=(name,x)=>{assert(x,name);n++;console.log('  ok  '+name)};

 await go('/tools.html');const title=await h1();
 for(let i=0;i<60&&!(await saved()).length;i++)await p.waitForTimeout(250);
 await p.waitForTimeout(1500);
 const S0=await saved();ok('the very first page is saved: '+S0,S0[0]==='/tools.html');
 await go('/fr/specialties/drilling.html');await go('/book/ch03.html');await go('/ar/progress.html');await go('/journey/');await p.waitForTimeout(1500);
 await go('/nothing-here.html');ok('a missing page is not saved',!(await saved()).some(x=>/nothing/.test(x)));

 await go('/');await p.waitForSelector('html[data-ready]',{state:'attached',timeout:20000});await p.waitForTimeout(1500);

 mode='off';
 await go('/');await p.waitForSelector('html[data-ready]',{state:'attached',timeout:20000});ok('the landing page starts offline',true);
 await go('/tools.html');ok('an opened page works offline',await h1()===title&&await p.evaluate(()=>!!window.PP&&getComputedStyle(document.body).margin==='0px'&&document.querySelectorAll('#tool-list *, .rev tr').length>5));
 await go('/tools');ok('its short address works offline',await h1()===title);
 await go('/tools.html?from=mail');ok('and with extra words in the address',await h1()===title);
 await go('/fr/specialties/drilling.html');ok('French page with its picture',await p.evaluate(async()=>{const u=/url\("(.*?)"\)/.exec(getComputedStyle(document.querySelector('.hd-art')).backgroundImage)[1];return (await fetch(u)).ok}));
 await go('/book/ch03.html');ok('book chapter',/Hydrocarbons/.test(await h1()));
 await go('/journey/');ok('oil journey',!/connection/i.test(await h1()));
 await go('/ar/progress.html');await p.waitForSelector('#pg-app:not([hidden])');ok('My progress',/\d/.test(await p.locator('#pg-saved').innerText()));
 for(const [u,w] of [['/leaders.html','No internet connection'],['/de/leaders.html','Keine Internetverbindung'],['/fr/ai.html','Pas de connexion Internet'],['/es/ai.html','Sin conexión a internet'],['/ar/ai.html','لا يوجد اتصال بالإنترنت'],['/field-lab/','No internet connection']]){
  await go(u);ok('page never opened: '+u,await h1()===w)}
 await go('/leaders.html');await p.waitForSelector('#saved:not([hidden])');const L=await p.locator('#saved a').allInnerTexts();
 ok('it lists the saved pages: '+L.length,L.length===6&&L.every(x=>x.length>3));
 await p.locator('#saved a').first().click();await p.waitForLoadState();ok('and they open',!/connection/.test(await h1()));


 /* the worker starts while the second page is still loading: that page must be saved too */
 mode='on';{const c2=await b.newContext(),q=await c2.newPage();await c2.route(/^https:/,r=>r.abort());
  const reg=()=>q.evaluate(()=>{navigator.serviceWorker.register('/sw.js')});
  await q.goto(U+'/ai.html',{waitUntil:'commit'});await q.waitForLoadState('domcontentloaded');await reg();await q.waitForFunction(()=>navigator.serviceWorker.controller);
  await q.waitForTimeout(3500);mode='off';await q.goto(U+'/ai.html');ok('a page the worker joined halfway is saved',!/connection/.test(await q.locator('h1').first().innerText()));await c2.close()}

 mode='slow';let t=Date.now();await p.goto(U+'/tools.html',{waitUntil:'domcontentloaded'});t=Date.now()-t;
 ok('very slow internet: saved copy after about 5 s ('+t+' ms)',await h1()===title&&t<8500);
 mode='on';edit=['/tools.html',/<h1>/,'<h1>NEW '];
 await go('/tools.html');ok('an update shows at once',/^NEW/.test(await h1()));
 mode='off';await go('/tools.html');ok('and replaces the saved copy',/^NEW/.test(await h1()));
 mode='on';edit=null;

 await go('/progress.html');await p.waitForSelector('#pg-free:not([hidden])');await p.click('#pg-free');await p.waitForSelector('#pg-free',{state:'hidden'});
 ok('saved pages can be removed',/: 0\./.test(await p.locator('#pg-saved').innerText()));
 /* the way out written in docs/offline.md */
 const out=/```js\n([\s\S]*?)```/.exec(fs.readFileSync(path.join(root,'docs/offline.md'),'utf8'))[1];
 edit=['/sw.js',/^[\s\S]*$/,()=>out];await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 const gone=()=>p.evaluate(async()=>!(await navigator.serviceWorker.getRegistration())&&!(await caches.keys()).some(k=>/^kx-/.test(k)));
 for(t=0;t<30&&!await gone();t++)await p.waitForTimeout(500);
 ok('offline use can be switched off, after '+t/2+' s',await gone());
 ok('no script errors '+bad.join(' | '),!bad.length);
 console.log('ok: '+n+' checks');await b.close();srv.close();process.exit(0);
})().catch(e=>{console.error('FAILED:',e.message);process.exit(1)});
