/* Company and software fields on the landing page. */
(function(){
'use strict';
var LG=(document.documentElement.getAttribute('lang')||'en').slice(0,2);
/* ---------- data: counts and floating fields ---------- */
function kindOf(t){t=(t||'').toLowerCase();if(t.indexOf('national')>-1||t.indexOf('وطني')>-1)return 'noc';if(t.indexOf('major')>-1||t.indexOf('midstream')>-1||t.indexOf('independent')>-1||t.indexOf('كبرى')>-1||t.indexOf('الأوسط')>-1)return 'major';return 'service'}
/* order tools so two programs from the same vendor never sit next to each other */
function spread(list){var g={},o=[];list.forEach(function(t){var v=String(t.vendor||t.name).split(/[\s(]/)[0].toLowerCase();(g[v]=g[v]||[]).push(t)});
 Object.keys(g).forEach(function(k,ki){var n=g[k].length,ph=((ki*0.618)%1);g[k].forEach(function(t,j){o.push({t:t,p:(j+ph)/n})})});
 o.sort(function(a,b){return a.p-b.p});return o.map(function(x){return x.t})}
function boot(){
 if(!window.PP)return setTimeout(boot,30);
 Promise.all([PP.load('data/companies.json'),PP.load('data/tools.json'),PP.load('data/logos.json').catch(function(){return {}}),PP.load('data/countries.json').catch(function(){return null})]).then(function(r){
  var co=(r[0].companies||[]).filter(function(c){return PP.url(c.website)}),tl=(r[1].tools||[]).filter(function(t){return PP.url(t.url)}),lg=r[2]||{};
  var TL=({ar:{'National oil company':'شركة نفط وطنية','International major':'شركة كبرى عالمية','Oilfield services':'خدمات حقول النفط','Offshore driller':'حفر بحري','Land driller':'حفر برّي','Engineering contractor':'مقاول هندسي','Geoscience services':'خدمات علوم الأرض','Midstream':'القطاع الأوسط','Independent producer':'منتج مستقل'},
   fr:{'National oil company':'Compagnie pétrolière nationale','International major':'Major internationale','Oilfield services':'Services pétroliers','Offshore driller':'Foreur offshore','Land driller':'Foreur terrestre','Engineering contractor':'Entrepreneur d’ingénierie','Geoscience services':'Services géoscientifiques','Midstream':'Midstream','Independent producer':'Producteur indépendant'},
   de:{'National oil company':'Nationale Ölgesellschaft','International major':'Internationaler Major','Oilfield services':'Ölfelddienstleister','Offshore driller':'Offshore-Bohrunternehmen','Land driller':'Onshore-Bohrunternehmen','Engineering contractor':'Engineering-Auftragnehmer','Geoscience services':'Geowissenschaftliche Dienste','Midstream':'Midstream','Independent producer':'Unabhängiger Produzent'},
   es:{'National oil company':'Compañía petrolera nacional','International major':'Major internacional','Oilfield services':'Servicios petroleros','Offshore driller':'Perforador costa afuera','Land driller':'Perforador terrestre','Engineering contractor':'Contratista de ingeniería','Geoscience services':'Servicios de geociencias','Midstream':'Midstream','Independent producer':'Productor independiente'}})[LG]||{};
  var items=co.map(function(c){return {name:c.name,url:c.website,kind:kindOf(c.type),label:TL[c.type]||c.type}});
  PP.logos(document.getElementById('co-field'),items,lg.companies||{});
  PP.logos(document.getElementById('tl-field'),spread(tl).map(function(t){return {name:t.name,key:t.id,url:t.url,kind:'tool'}}),lg.tools||{});
  document.querySelectorAll('.ff .lg').forEach(function(a){a.setAttribute('role','listitem')});
  if(PP.escalator){PP.escalator(document.getElementById('co-field'),2,40);PP.escalator(document.getElementById('tl-field'),3,40)}
  var tc=document.querySelector('#toolcount');if(tc&&r[1].tools){tc.setAttribute('data-count',r[1].tools.length);tc.textContent=r[1].tools.length}
  var cc=document.querySelector('#ctrycount');if(cc&&r[3]&&r[3].oil_production_top10){cc.setAttribute('data-count',r[3].oil_production_top10.length);cc.textContent=cc.getAttribute('data-count')}
 }).catch(function(){});
}
boot();
})();
