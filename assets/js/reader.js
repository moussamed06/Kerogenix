/* My progress (the recorder) and offline use (the switch).
   Loaded by petropath.js on every site page and by the geology book's own script.

   1. It notes which pages a student has read, in this browser only: localStorage['kx-progress-v1'].
      Nothing is sent anywhere. The page progress.html shows it, lets the student correct it and deletes it.
      A page counts as read when most of it has scrolled past AND it was open long enough to be read (rule() below).
      The same page in another language is the same page: the key is the English address, e.g. "book/ch03.html".
   2. It starts /sw.js, which keeps a copy of the pages a student has opened. See docs/offline.md.

   The rules are plain functions in KX, with no page code, so tools/test-progress.js can test them. */
(function(G){
'use strict';
var KEY='kx-progress-v1',LANGS=['fr','ar','de','es'];
/* everything that can be read, in a sensible order */
var LIST={
 sheets:['what-is','tools','opportunities','leaders','countries','future','influence','sustainability','ai'].map(function(x){return x+'.html'}),
 spec:['geoscience','reservoir','drilling','completions','production','midstream','hse'].map(function(x){return 'specialties/'+x+'.html'}),
 lab:['journey/index.html','field-lab/index.html','lessons/shoot.html','lessons/logs.html','lessons/well.html','lessons/field.html'],
 book:[]};
for(var i=1;i<24;i++)LIST.book.push('book/ch'+(i<10?'0':'')+i+'.html');
var ALL=LIST.sheets.concat(LIST.spec,LIST.lab,LIST.book);

/* "/fr/specialties/drilling" -> "specialties/drilling.html" (base = path of the site root) */
function id(path,base){
 var p=path.indexOf(base)===0?path.slice(base.length):path.replace(/^\//,'');
 p=p.replace(new RegExp('^('+LANGS.join('|')+')(/|$)'),'');
 if(!p||/\/$/.test(p))p+='index.html';
 return /\.[a-z]+$/.test(p)?p:p+'.html';
}
/* seconds the page must be open, and whether it must also be scrolled to near its end */
function rule(k){
 if(/^(journey|field-lab)\//.test(k))return {s:120,end:false};
 return {s:/^book\//.test(k)?90:/^lessons\//.test(k)?45:30,end:true};
}
function pad(n){return (n<10?'0':'')+n}
function day(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(raw){
 try{var o=JSON.parse(raw);if(o&&o.v===1&&o.pages&&typeof o.pages==='object'&&!Array.isArray(o.pages)){
  for(var k in o.pages)if(!o.pages[k]||typeof o.pages[k]!=='object')delete o.pages[k];
  return o}}catch(e){}
 return {v:1,pages:{}};
}
/* add reading time and depth (0 to 100) to one page; marks it read once both are enough */
function add(o,k,sec,pct,today){
 var p=o.pages[k]=o.pages[k]||{s:0,p:0},r=rule(k);
 p.s=Math.min(9999,(p.s||0)+sec);p.p=Math.max(p.p||0,pct);p.at=today;
 if(!p.done&&p.s>=r.s&&(!r.end||p.p>=85))p.done=today;
 return p;
}
function state(o,k){var p=o.pages[k];return !p?'new':p.done?'done':'open'}
function count(o,list){return (list||ALL).filter(function(k){return state(o,k)==='done'}).length}
/* how far along a started page is, 1 to 99 */
function part(k,p){var r=rule(k),t=Math.min(1,(p.s||0)/r.s);return Math.max(1,Math.min(99,Math.round(100*(r.end?Math.min(1,(p.p||0)/85)*.7+t*.3:t))))}
var KX={KEY:KEY,LIST:LIST,ALL:ALL,id:id,rule:rule,day:day,parse:parse,add:add,state:state,count:count,part:part};
if(typeof module!=='undefined'&&module.exports)module.exports=KX;
if(typeof document==='undefined'||G.KX)return;

/* ---------- in the page ---------- */
G.KX=KX;
var src=document.currentScript&&document.currentScript.src;
if(!src||!/^http/.test(location.protocol))return; /* the book also opens from a folder: nothing to record there */
var ROOT=new URL('../../',src),here=id(location.pathname,ROOT.pathname);
var m=/^(fr|ar|de|es)\//.exec(location.pathname.slice(ROOT.pathname.length)),L=m?m[1]:'en';
KX.read=function(){try{return parse(localStorage.getItem(KEY))}catch(e){return parse()}};
KX.write=function(o){try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}};

var T={
 en:{t:'My progress',r:'Pages read: {n} of {a}',off:'You are offline. Pages you have already opened still work.'},
 fr:{t:'Ma progression',r:'Pages lues : {n} sur {a}',off:'Vous êtes hors ligne. Les pages déjà ouvertes fonctionnent encore.'},
 de:{t:'Mein Fortschritt',r:'Gelesene Seiten: {n} von {a}',off:'Du bist offline. Bereits geöffnete Seiten funktionieren weiter.'},
 es:{t:'Mi progreso',r:'Páginas leídas: {n} de {a}',off:'No tienes conexión. Las páginas que ya abriste siguen funcionando.'},
 ar:{t:'تقدّمي',r:'الصفحات المقروءة: {n} من {a}',off:'أنت غير متصل بالإنترنت. الصفحات التي فتحتها من قبل ما زالت تعمل.'}}[L];

/* a line in the footer of every site page */
var line;
function footer(){
 var f=document.querySelector('footer.site');
 if(!f||here==='progress.html')return;
 if(!line){
  line=document.createElement('p');line.className='kx-line';
  line.innerHTML='<a></a> <span></span>';
  line.firstChild.href=ROOT.pathname+(L==='en'?'':L+'/')+'progress.html';line.firstChild.textContent=T.t;
  (f.querySelector('.wrap')||f).appendChild(line);
 }
 line.lastChild.textContent=T.r.replace('{n}',count(KX.read())).replace('{a}',ALL.length);
}

/* the recorder: counts seconds while the page is in view and in use */
function record(){
 var main=document.querySelector('main');if(!main||ALL.indexOf(here)<0)return;
 var sec=0,pct=0,saved=0,last=Date.now(),known=state(KX.read(),here)==='done';
 function look(){
  var b=main.getBoundingClientRect();if(b.height<1)return;
  pct=Math.max(pct,Math.min(100,Math.max(0,Math.round((innerHeight-b.top)/b.height*100))));
 }
 function save(){
  if(!sec||sec+saved<5)return; /* a glance is not reading */
  var o=KX.read(),was=state(o,here),p=add(o,here,sec,pct,day());
  if(KX.write(o)){saved+=sec;sec=0}
  if(p.done&&was!=='done'){known=true;footer()}
 }
 function busy(){last=Date.now()}
 ['scroll','pointerdown','pointermove','keydown','touchstart'].forEach(function(n){addEventListener(n,busy,{passive:true})});
 addEventListener('scroll',look,{passive:true});look();
 setInterval(function(){
  if(document.visibilityState!=='visible'||Date.now()-last>90000)return; /* left open and forgotten */
  sec++;look();
  if(sec>=15||(!known&&sec+saved>=rule(here).s&&sec>=3))save();
 },1000);
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')save()});
}

/* one quiet line while the connection is gone */
var bar;
function net(){
 var off=navigator.onLine===false;
 if(off&&!bar){
  bar=document.createElement('div');bar.setAttribute('role','status');bar.lang=L;bar.dir=L==='ar'?'rtl':'ltr';
  bar.style.cssText='position:fixed;z-index:90;inset-inline:0;bottom:0;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#111;color:#f6efe2;font:400 14px/1.4 Inter,"IBM Plex Sans Arabic",system-ui,sans-serif;text-align:center';
  document.body.appendChild(bar);
 }
 if(bar){bar.hidden=!off;bar.textContent=off?T.off:''}
}

/* keep opened pages for offline use */
function offline(){
 var sw=navigator.serviceWorker;if(!sw||!G.isSecureContext)return;
 sw.register(ROOT.pathname+'sw.js',{scope:ROOT.pathname}).then(function(){return sw.ready}).then(function(reg){
  /* A page that began to load before the worker was ready did not pass through it. "Is there a worker now?" is the wrong
     question, it may have started halfway: ask the browser whether this page came through one. If not, hand over the list. */
  var nav=performance.getEntriesByType('navigation')[0];
  setTimeout(function(){
   var u=nav&&nav.workerStart>0?[]:performance.getEntriesByType('resource').map(function(e){return e.name});
   reg.active.postMessage({page:location.href.split('#')[0],files:u}); /* already saved: nothing happens */
  },2500);
 }).catch(function(e){console.warn('Offline use is not available:',e&&e.message)});
}

function init(){
 footer();record();net();addEventListener('online',net);addEventListener('offline',net);
 addEventListener('pageshow',function(e){if(e.persisted)footer()});
 if(document.readyState==='complete')offline();else addEventListener('load',offline);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof window!=='undefined'?window:this);
