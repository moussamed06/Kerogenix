/* Folds the long lists of the Roadmap and Tools sheets on phones, so a student opens only what they need.
   Loaded by roadmap.html and tools.html in every language. Above 600px, on paper and without JavaScript nothing changes:
   the buttons exist only on a narrow screen, and the hiding itself is CSS for that width (.fd in petropath.css).
   The site search opens a fold when its hit lies inside one: PP.unfold(element), called by PP.seek. */
(function(){
'use strict';
var T=PP.pick({
 en:{all:'Show all {n}',less:'Show less',open:'Details: {x}'},
 fr:{all:'Tout afficher ({n})',less:'Afficher moins',open:'Détails : {x}'},
 de:{all:'Alle {n} anzeigen',less:'Weniger anzeigen',open:'Details: {x}'},
 es:{all:'Ver todo ({n})',less:'Ver menos',open:'Detalles: {x}'},
 ar:{all:'عرض الكل ({n})',less:'عرض أقل',open:'التفاصيل: {x}'}});
/* lists: [box, items, how many stay in view] */
var LISTS=[['#rm-found','li',3],['#rm-cred','tr',2],['#kit-list','li',3],['#logo-field','.logo-field>*',6],['#sources-list','li',3],['.rm-spec','.rm-card',0]];
var small=matchMedia('(max-width:600px)'),ids=0;

function set(box,open){box.classList.toggle('fd',!open);var b=box._fb;b.setAttribute('aria-expanded',String(open));if(b._say)b._say(open)}
/* a list: the first few items stay, one button below shows the rest */
function list(box,items,keep){
 if(box._fb)return;
 var all=[].slice.call(box.querySelectorAll(items));if(all.length<keep+3)return;
 var spec=box.matches('.rm-spec'),more=spec?[].slice.call(box.querySelectorAll('.rm-stages,.rm-prac')):all.slice(keep);
 more.forEach(function(e){e.classList.add('fd-x')});
 var b=document.createElement('button'),scope=box.closest('section'),h=scope&&scope.querySelector('h2,h3'),table=box.closest('table');
 b.type='button';b.className='btn fd-b';box.id=box.id||'fd-'+(++ids);b.setAttribute('aria-controls',box.id);
 b.innerHTML='<span></span><span class="vh"></span>';b.lastChild.textContent=h?': '+h.textContent.replace(/\s+/g,' ').trim():'';
 b._say=function(open){b.firstChild.textContent=open?T.less:T.all.replace('{n}',all.length)};
 if(spec)box.insertBefore(b,box.querySelector('.rm-read'));else(table||box).insertAdjacentElement('afterend',b);
 box._fb=b;set(box,false);
 b.addEventListener('click',function(){
  var open=box.classList.contains('fd');set(box,open);
  if(open){more[0].tabIndex=-1;more[0].focus({preventScroll:true})} /* the new part comes before the button: go on reading there */
  else (spec?box:all[0]).scrollIntoView({block:spec?'start':'center'});
 });
}
/* a tool: its name stays, with the maker and licence below it; the button at the end shows the rest */
function row(tr,open){
 if(tr._fb||tr.classList.contains('empty'))return;
 var c=tr.cells,b=document.createElement('button'),s=document.createElement('span'),a=c[0].querySelector('a'),name=(a?a.firstChild:c[0].firstChild).textContent.trim();
 b.type='button';b.className='fd-r';b.setAttribute('aria-label',T.open.replace('{x}',name));
 s.className='fd-s';s.textContent=c[1].textContent.trim()+' · '+c[4].textContent.trim();s.setAttribute('aria-hidden','true');
 c[0].appendChild(s);c[0].appendChild(b);tr._fb=b;tr._fs=s;set(tr,open);
 b.addEventListener('click',function(){set(tr,tr.classList.contains('fd'))});
}
function on(){
 LISTS.forEach(function(l){document.querySelectorAll(l[0]).forEach(function(b){list(b,l[1],l[2])})});
 var rows=[].slice.call(document.querySelectorAll('#tool-rows tr'));
 rows.forEach(function(tr){row(tr,rows.length<4)}); /* a search with few hits shows them whole */
 var id=decodeURIComponent(location.hash.slice(1)),el=id&&document.getElementById(id);if(el&&el!==on.at){on.at=el;PP.unfold(el)}
}
function off(){
 document.querySelectorAll('.fd-b,.fd-r,.fd-s').forEach(function(e){e.remove()});
 document.querySelectorAll('.fd').forEach(function(e){e.classList.remove('fd')});
 document.querySelectorAll('.fd-x').forEach(function(e){e.classList.remove('fd-x')});
 document.querySelectorAll('main *').forEach(function(e){if(e._fb)e._fb=null});
}
PP.unfold=function(el){for(;el;el=el.parentElement)if(el._fb&&el.classList.contains('fd'))set(el,true)};
document.addEventListener('DOMContentLoaded',function(){
 var main=document.querySelector('main'),wait;if(!main)return;
 function go(){if(small.matches)on();else off()}
 /* the lists are drawn by the page, and again after every filter */
 new MutationObserver(function(){if(wait||!small.matches)return;wait=true;Promise.resolve().then(function(){wait=false;on()})}).observe(main,{childList:true,subtree:true});
 small.addEventListener('change',go);go();
 /* the seven buttons of the roadmap open the specialty they jump to */
 var jump=document.getElementById('rm-btns');
 if(jump)jump.addEventListener('click',function(e){var b=e.target.closest('button');if(b)PP.unfold(document.getElementById(b.dataset.id))});
 addEventListener('hashchange',function(){PP.unfold(document.getElementById(decodeURIComponent(location.hash.slice(1))))});
});
})();
