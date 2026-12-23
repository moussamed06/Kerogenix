/* Offline use: keeps a copy of the pages a student has opened, so they open again without internet.
   Started by assets/js/reader.js. How it works, its limits and how to switch it off: docs/offline.md.

   Rule: the internet always comes first, the saved copy is only the spare. So an update to the site shows at once,
   and nobody can get stuck on an old version. The spare is used when there is no connection, or when the connection
   has not answered after WAIT ms and a copy exists.

   Change V when offline.html changes. */
'use strict';
const V='1',BASE='kx-base-'+V,PAGES='kx-pages-1',FILES='kx-files-1';
const MAX={[PAGES]:60,[FILES]:320},WAIT=5000,BIG=3e6;
const ROOT=new URL('./',self.location),LOCAL=self.location.origin;
/* never saved: the Field Lab (38 MB of well data), sound, video, downloads and Vercel's own addresses */
const NEVER=/^(field-lab\/|_vercel\/|assets\/(video|audio|og)\/|sw\.js$)|\.(pdf|mp3|mp4|webm|zip|xml|txt)$/;
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const old=new Set(); /* open pages that came from a saved copy: their files come from the same place */

self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(BASE);
 await c.addAll(['offline.html','assets/css/petropath.css','assets/css/rtl.css'].map(u=>new Request(new URL(u,ROOT),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith('kx-')&&![BASE,PAGES,FILES].includes(n))await caches.delete(n);
 if(self.registration.navigationPreload)await self.registration.navigationPreload.enable();
 await self.clients.claim();
})()));

/* one name per page: /quiz, /quiz.html and /quiz.html?x=1 are the same page */
function pageKey(url){
 const u=new URL(url);let p=u.pathname;
 if(/^\/((fr|ar|de|es)\/?)?((book|specialties|lessons|journey|engineering)\/?)?$/.test('/'+p.slice(ROOT.pathname.length)))p=p.replace(/\/?$/,'/')+'index.html';
 else if(!/\.[a-z0-9]+$/i.test(p))p+='.html';
 return u.origin+p;
}
function wanted(url){
 if(FONTS.test(url))return true;
 const u=new URL(url);
 return u.origin===LOCAL&&u.pathname.startsWith(ROOT.pathname)&&!NEVER.test(u.pathname.slice(ROOT.pathname.length));
}
const isPage=r=>r.ok&&!r.redirected&&/text\/html/.test(r.headers.get('content-type')||'');
const isFile=r=>r.status===200&&r.type!=='opaque'&&!/text\/html/.test(r.headers.get('content-type')||'')&&!(+r.headers.get('content-length')>BIG);

async function put(name,key,res){
 try{
  const c=await caches.open(name);
  await c.put(key,res);
  const k=await c.keys();
  for(let i=0;i<k.length-MAX[name];i++)await c.delete(k[i]); /* oldest first */
 }catch(err){/* storage full or switched off: the page itself is not affected */}
}
async function spare(name,key){
 try{return await (await caches.open(name)).match(key)||await (await caches.open(BASE)).match(key)}catch(err){}
}
const later=()=>new Promise(r=>setTimeout(r,WAIT));
/* Google sends its font list without saying it may be read; asking again openly gives the same file, readable */
const get=q=>FONTS.test(q.url)?fetch(q.url,{mode:'cors',credentials:'omit'}):fetch(q);

function page(e){
 const key=pageKey(e.request.url);let saving;
 const net=(async()=>{
  const r=await e.preloadResponse||await fetch(e.request);
  if(isPage(r)&&wanted(e.request.url))saving=put(PAGES,key,r.clone());
  else if(r.status===404||r.status===410)saving=caches.open(PAGES).then(c=>c.delete(key));
  return r;
 })();
 e.waitUntil(net.then(()=>saving,()=>{}));
 return (async()=>{
  const have=await spare(PAGES,key);
  const use=()=>{if(e.resultingClientId)old.add(e.resultingClientId);return have};
  try{return have?await Promise.race([net,later().then(use)]):await net}
  catch(err){
   if(have)return use();
   const o=await spare(BASE,new URL('offline.html',ROOT).href);
   return o?new Response(o.body,{status:503,headers:{'content-type':'text/html; charset=utf-8'}}):Response.error();
  }
 })();
}
function file(e){
 const q=e.request;let saving;
 return (async()=>{
  const have=await spare(FILES,q.url);
  if(have&&old.has(e.clientId))return have;
  const net=get(q).then(r=>{
   const tag=r.headers.get('etag');
   if(isFile(r)&&!(have&&tag&&tag===have.headers.get('etag')))saving=put(FILES,q.url,r.clone());
   return r;
  });
  e.waitUntil(net.then(()=>saving,()=>{}));
  try{return have?await Promise.race([net,later().then(()=>have)]):await net}
  catch(err){return have||Response.error()}
 })();
}
self.addEventListener('fetch',e=>{
 const q=e.request;
 if(q.method!=='GET'||q.headers.has('range')||(q.cache==='only-if-cached'&&q.mode!=='same-origin'))return;
 if(q.mode==='navigate'){ /* a page, or the oil journey's inner frame; downloads are left alone */
  if(q.url.startsWith(ROOT.href)&&/(^|\/)[^.\/]*(\.html)?$/.test(new URL(q.url).pathname))e.respondWith(page(e));
  return;
 }
 if(!wanted(q.url))return;
 e.respondWith(file(e));
});

/* the first page a visitor opens is already loaded when this worker starts: save it from the browser's own store */
self.addEventListener('message',e=>{
 const d=e.data||{};if(!d.page||!Array.isArray(d.files))return;
 e.waitUntil((async()=>{
  try{
   if(wanted(d.page)&&!await spare(PAGES,pageKey(d.page))){const r=await fetch(d.page,{cache:'force-cache'});if(isPage(r))await put(PAGES,pageKey(d.page),r)}
   for(const u of [...new Set(d.files)].filter(wanted).slice(0,200)){
    if(await spare(FILES,u))continue;
    try{const r=await get(new Request(u,{cache:'force-cache'}));if(isFile(r))await put(FILES,u,r)}catch(err){}
   }
  }catch(err){}
 })());
});
