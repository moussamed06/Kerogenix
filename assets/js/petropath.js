/* PetroPath shared helpers. All JSON values are inserted as escaped text. */
(function(){
'use strict';
var PP=window.PP=window.PP||{};
var root=document.documentElement;
root.classList.add('js');

PP.esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* Fetch JSON relative to the site root. <html data-root=""> or "../". */
PP.load=function(path){
 var base=root.getAttribute('data-root')||'';
 return fetch(base+path).then(function(r){
  if(!r.ok)throw new Error('Could not load '+path+' ('+r.status+')');
  return r.json();
 });
};

/* Safe URL: only http(s) links are rendered as links. */
PP.url=function(u){return /^https?:\/\//i.test(u||'')?u:''};

/* "to confirm" tag for unverified items. Returns an HTML string ('' when verified). */
PP.confirm=function(item){
 return item&&item.verified===false?' <span class="tag-confirm" title="Not yet checked against a primary source">to confirm</span>':'';
};

/* Render a de-duplicated sources list. Items: {source_name|name, source_url|url, as_of, verified}. */
PP.sources=function(listEl,items){
 if(!listEl)return;
 var seen={},out=[];
 (items||[]).forEach(function(it){
  var name=it.source_name||it.name,url=PP.url(it.source_url||it.url);
  if(!name)return;
  var key=url||name;
  if(seen[key])return;
  seen[key]=1;
  out.push('<li><span>'+(url?'<a href="'+PP.esc(url)+'" rel="noopener">'+PP.esc(name)+'</a>':PP.esc(name))+PP.confirm(it)+
   (it.as_of?'<span class="asof">As of '+PP.esc(it.as_of)+'</span>':'')+'</span></li>');
 });
 listEl.innerHTML=out.join('');
};

/* Stack tables: copy header text into data-l on each cell. */
PP.stackLabels=function(scope){
 (scope||document).querySelectorAll('table.stack').forEach(function(t){
  var heads=[].map.call(t.querySelectorAll('thead th'),function(th){return th.textContent.trim()});
  t.querySelectorAll('tbody tr').forEach(function(tr){
   [].forEach.call(tr.children,function(td,i){if(!td.hasAttribute('data-l')&&heads[i])td.setAttribute('data-l',heads[i])});
  });
 });
};

/* Mobile nav toggle. */
PP.nav=function(){
 var nav=document.querySelector('nav.top');if(!nav)return;
 var btn=nav.querySelector('.menu-btn'),links=nav.querySelector('.links');
 if(btn&&links){
  btn.addEventListener('click',function(){
   var open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',open?'true':'false');
  });
  document.addEventListener('keydown',function(e){
   if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}
  });
 }
 /* current-page highlighting */
 var here=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
 (links?links.querySelectorAll('a'):[]).forEach(function(a){
  var p=new URL(a.getAttribute('href'),location.href).pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
  if(p===here||(/\/specialties\/$/.test(p)&&here.indexOf(p)===0))a.setAttribute('aria-current','page');
 });
};

/* Creator credit, added to the footer of every page */
PP.credit=function(){
 var f=document.querySelector('footer.site');if(!f||f.querySelector('.credit'))return;
 var root=document.documentElement.getAttribute('data-root')||'';
 f.insertAdjacentHTML('beforeend','<div class="credit"><img src="'+root+'assets/img/moussa.jpg" alt="Moussa Mohamed Sid\u2019Ahmed" width="56" height="56"><div><span class="credit-k">Created by</span><b>Moussa Mohamed Sid\u2019Ahmed</b><span class="credit-s">Founder of PetroPath</span></div></div>');
};
function init(){PP.nav();PP.stackLabels();PP.credit()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* PP.logos(el, items, logoMap, opts): render a floating logo field.
   items: [{name, url, kind:'major'|'noc'|'service'|'tool', label}] ; logoMap: data/logos.json section (name/id -> {src}).
   Uses the real logo file when logoMap has one, else a drafted name mark. */
PP.logos=function(el,items,logoMap,opts){
  if(!el)return;opts=opts||{};var root=document.documentElement.getAttribute('data-root')||'';logoMap=logoMap||{};
  el.classList.add('logo-field');
  el.innerHTML=items.map(function(it,i){
    var key=it.key||it.name,m=logoMap[key],href=PP.url(it.url),d=((i*0.37)%3).toFixed(2);
    var mark='<i class="sq" aria-hidden="true"></i><span>'+PP.esc(it.name)+'</span>';
    var src=m&&m.src?(/^https:\/\//.test(m.src)?m.src:root+m.src):'';
    var inner;
    if(it.kind==='tool'){
      var w=String(it.name).replace(/[^A-Za-z0-9 ]/g,' ').trim().split(/\s+/),mono=(w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase();
      inner='<span class="ic" data-m="'+PP.esc(mono)+'">'+(src?'<img src="'+PP.esc(src)+'" alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" data-fallback="1">':'<b>'+PP.esc(mono)+'</b>')+'</span><span>'+PP.esc(it.name)+'</span>';
    } else inner=src?'<img src="'+PP.esc(src)+'" alt="'+PP.esc(it.name)+' logo" loading="eager" decoding="async" referrerpolicy="no-referrer" data-fallback="'+PP.esc(it.name)+'"><span class="lg-n">'+PP.esc(it.name)+'</span>':mark;
    var lab=it.label?' <small>'+PP.esc(it.label)+'</small>':'';
    return (href?'<a class="lg" href="'+PP.esc(href)+'" target="_blank" rel="noopener"':'<span class="lg"')+' data-k="'+PP.esc(it.kind||'')+'" style="--d:-'+d+'s">'+inner+lab+(href?'</a>':'</span>');
  }).join('');
  el.querySelectorAll('img[data-fallback]').forEach(function(img){img.addEventListener('error',function(){var ic=img.parentNode;if(ic&&ic.classList.contains('ic')){var b=document.createElement('b');b.textContent=ic.getAttribute('data-m');img.replaceWith(b);return}var sp=document.createElement('i');sp.className='sq';sp.setAttribute('aria-hidden','true');img.replaceWith(sp);});});
};
