/* Kerogenix homepage. Scrolling drills the well.
   One requestAnimationFrame loop reads scroll, maps it to a measured depth by interpolating between the chapter
   markers (.mk[data-d]), and writes CSS variables (--depth, --pay, --p, --sy) plus a few SVG attributes.
   Scroll devices: wipe, kinetic type, count, parallax, staggered reveal, lateral pan (never the same twice in a row). */
(function(){
'use strict';
var root=document.documentElement,rm=root.classList.contains('rm');
var AR=root.getAttribute('lang')==='ar';
var LG=(root.getAttribute('lang')||'en').slice(0,2);
var L=({ar:{
 md:'MD (م)',surface:'السطح',pay:'المكمن',perfs:'تثقيب',m:'م',liner:'بطانة',
 stages:[[0,'السطح'],[1,'حفر فتحة 36″'],[80,'إنزال أنبوب التغليف التوجيهي 30″'],[600,'إنزال أنابيب التغليف السطحية 20″'],[1800,'إنزال أنابيب التغليف 13⅜″'],[2900,'إنزال أنابيب تغليف الإنتاج 9⅝″'],[3100,'داخل المنطقة المنتجة'],[3260,'أسفل المنطقة المنتجة، تثبيت البطانة 7″'],[3400,'الوصول إلى العمق النهائي'],[3480,'تم بلوغ العمق النهائي']]
},
en:{
 md:'MD (m)',surface:'SURFACE',pay:'PAY',perfs:'Perfs',m:'m',liner:'liner',
 stages:[[0,'Surface'],[1,'Drilling 36″ hole'],[80,'Running 30″ conductor'],[600,'Running 20″ surface casing'],[1800,'Running 13⅜″ casing'],[2900,'Running 9⅝″ production casing'],[3100,'In the pay zone'],[3260,'Below the pay, setting 7″ liner'],[3400,'Reaching total depth'],[3480,'Total depth reached']]
},
fr:{
 md:'MD (m)',surface:'SURFACE',pay:'RÉSERVOIR',perfs:'Perfos',m:'m',liner:'liner',
 stages:[[0,'Surface'],[1,'Forage du trou 36″'],[80,'Descente du tube guide 30″'],[600,'Descente du cuvelage de surface 20″'],[1800,'Descente du cuvelage 13⅜″'],[2900,'Descente du cuvelage de production 9⅝″'],[3100,'Dans la zone productrice'],[3260,'Sous la zone productrice, pose du liner 7″'],[3400,'Approche de la profondeur finale'],[3480,'Profondeur finale atteinte']]
},
de:{
 md:'MD (m)',surface:'OBERFLÄCHE',pay:'LAGERSTÄTTE',perfs:'Perfs',m:'m',liner:'Liner',
 stages:[[0,'Oberfläche'],[1,'Bohren des 36″-Lochs'],[80,'Einbau des 30″-Standrohrs'],[600,'Einbau der 20″-Oberflächenrohrtour'],[1800,'Einbau der 13⅜″-Rohrtour'],[2900,'Einbau der 9⅝″-Produktionsrohrtour'],[3100,'In der Lagerstätte'],[3260,'Unter der Lagerstätte, Setzen des 7″-Liners'],[3400,'Endteufe in Sicht'],[3480,'Endteufe erreicht']]
},
es:{
 md:'MD (m)',surface:'SUPERFICIE',pay:'YACIMIENTO',perfs:'Perfs',m:'m',liner:'liner',
 stages:[[0,'Superficie'],[1,'Perforando hoyo de 36″'],[80,'Bajando conductor de 30″'],[600,'Bajando revestimiento superficial de 20″'],[1800,'Bajando revestimiento de 13⅜″'],[2900,'Bajando revestimiento de producción de 9⅝″'],[3100,'En la zona productora'],[3260,'Bajo la zona productora, asentando liner de 7″'],[3400,'Llegando a la profundidad total'],[3480,'Profundidad total alcanzada']]
}})[LG]||null;
if(!L)L=({en:{
 md:'MD (m)',surface:'SURFACE',pay:'PAY',perfs:'Perfs',m:'m',liner:'liner',
 stages:[[0,'Surface'],[1,'Drilling 36″ hole'],[80,'Running 30″ conductor'],[600,'Running 20″ surface casing'],[1800,'Running 13⅜″ casing'],[2900,'Running 9⅝″ production casing'],[3100,'In the pay zone'],[3260,'Below the pay, setting 7″ liner'],[3400,'Reaching total depth'],[3480,'Total depth reached']]
}}).en;
var LR=AR?'\u200E':'';
var D=3500,TOP=40,H=640,CX=110,NS='http://www.w3.org/2000/svg';
var y=function(d){return TOP+d/D*H};
var home=document.body,drill=document.getElementById('drill');
if(!drill)return;

/* ---------- build the schematic ---------- */
var mono='font-family="IBM Plex Mono,IBM Plex Sans Arabic,monospace"';
var CAS=[['30"',40,0,80],['20"',31,0,600],['13⅜"',23,0,1800],['9⅝"',17,0,2900],['7" '+L.liner,12,2800,3400]];
var CASN=['30″ conductor','20″ surface','13⅜″ intermediate','9⅝″ production','7″ liner'];
var s='<defs><pattern id="hh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--sec)" stroke-width="1"/></pattern>'
 +'<clipPath id="cb"><rect id="cbr" x="0" y="'+TOP+'" width="520" height="0"/></clipPath></defs>';
s+='<rect id="pay" x="30" y="'+y(3100)+'" width="480" height="'+(y(3260)-y(3100))+'" fill="var(--orange)" opacity="0"/>';
[3100,3260].forEach(function(d){s+='<line x1="34" x2="510" y1="'+y(d)+'" y2="'+y(d)+'" stroke="var(--sec)" stroke-dasharray="4 5" stroke-width=".7"/>'});
for(var d=0;d<=D;d+=500)s+='<line x1="28" x2="36" y1="'+y(d)+'" y2="'+y(d)+'" stroke="var(--ink)"/><text x="24" y="'+(y(d)+3.5)+'" text-anchor="end" font-size="9.5" '+mono+' fill="var(--sec)">'+d+'</text>';
s+='<line x1="36" x2="36" y1="'+TOP+'" y2="'+(TOP+H)+'" stroke="var(--ink)"/><text x="4" y="'+(TOP-14)+'" font-size="10" '+mono+' fill="var(--sec)">'+L.md+'</text>';
s+='<line x1="46" x2="'+(CX+60)+'" y1="'+TOP+'" y2="'+TOP+'" stroke="var(--blue)" stroke-width="1.5"/><text x="46" y="'+(TOP-6)+'" font-size="9.5" '+mono+' fill="var(--blue)">'+L.surface.toUpperCase()+'</text>';
/* open hole, drawn to the bit */
s+='<g clip-path="url(#cb)"><rect x="'+(CX-6)+'" y="'+TOP+'" width="12" height="'+H+'" fill="var(--warm)" stroke="var(--ink)" stroke-width="1"/></g>';
/* casing strings: appear when the shoe is passed */
CAS.forEach(function(c,i){
 var w=c[1],a=c[2],b=c[3],cs=i===0?a:(i===4?a:Math.max(a,b-500));
 var ly=[y(b)+2,y(b)+2,y(b)+2,y(b)+2,y(b)+2][i];
 s+='<g class="cas" id="cas'+i+'">'
  +'<g class="cg"><rect x="'+(CX-w-6)+'" y="'+y(cs)+'" width="6" height="'+(y(b)-y(cs))+'" fill="url(#hh)"/><rect x="'+(CX+w)+'" y="'+y(cs)+'" width="6" height="'+(y(b)-y(cs))+'" fill="url(#hh)"/>'
  +'<line x1="'+(CX-w)+'" x2="'+(CX-w)+'" y1="'+y(a)+'" y2="'+y(b)+'" stroke="var(--ink)" stroke-width="2.2"/><line x1="'+(CX+w)+'" x2="'+(CX+w)+'" y1="'+y(a)+'" y2="'+y(b)+'" stroke="var(--ink)" stroke-width="2.2"/>'
  +'<path d="M'+(CX-w)+' '+y(b)+' l-5 0 l5 -6Z M'+(CX+w)+' '+y(b)+' l5 0 l-5 -6Z" fill="var(--ink)"/></g>'
  +'<g class="lbl"><line x1="'+(CX+w+8)+'" y1="'+(y(b)-3)+'" x2="162" y2="'+(ly-3)+'" stroke="var(--blue)" stroke-width=".8"/><circle cx="'+(CX+w+8)+'" cy="'+(y(b)-3)+'" r="2" fill="var(--blue)"/>'
  +'<text x="166" y="'+(ly+1)+'" font-size="9.5" '+mono+' fill="var(--ink)">'+c[0]+'<tspan fill="var(--sec)"> '+LR+b+' '+L.m+'</tspan></text></g></g>';
});
/* completion appears at the reservoir */
s+='<g class="cas" id="cmp"><g class="cg">';
for(var p=3130;p<=3240;p+=18)s+='<path d="M'+(CX+12)+' '+y(p)+' l15 0 M'+(CX-12)+' '+y(p)+' l-15 0" stroke="var(--orange)" stroke-width="2.2"/>';
s+='</g><g class="lbl"><line x1="'+(CX+28)+'" y1="'+y(3185)+'" x2="162" y2="'+(y(3185)+8)+'" stroke="var(--orange)" stroke-width=".8"/><text x="166" y="'+(y(3185)+12)+'" font-size="9.5" '+mono+' fill="var(--orange-t)">'+L.perfs+' '+LR+'3130–3240 '+L.m+'</text></g></g>';
s+='<g class="lbl"><text x="166" y="'+(y(3100)-5)+'" font-size="9" '+mono+' fill="var(--orange-t)">'+L.pay.toUpperCase()+' '+LR+'3100–3260</text></g>';
/* bit */
s+='<g id="bit"><path d="M'+(CX-9)+' 0 L'+(CX+9)+' 0 L'+(CX+5)+' 9 L'+(CX-5)+' 9Z" fill="var(--ink)"/><path d="M'+(CX-5)+' 9 L'+CX+' 14 L'+(CX+5)+' 9Z" fill="var(--blue)"/></g>';
/* log tracks drawn alongside, clipped to bit depth */
var g0=346,gw=78,r0=432,rw=78;
s+='<rect x="'+g0+'" y="'+TOP+'" width="'+gw+'" height="'+H+'" fill="var(--bg)" stroke="var(--ink)"/><rect x="'+r0+'" y="'+TOP+'" width="'+rw+'" height="'+H+'" fill="var(--bg)" stroke="var(--ink)"/>';
for(var k=1;k<4;k++)s+='<line x1="'+(g0+k*gw/4)+'" x2="'+(g0+k*gw/4)+'" y1="'+TOP+'" y2="'+(TOP+H)+'" stroke="var(--edge)"/>';
for(k=1;k<3;k++)s+='<line x1="'+(r0+k*rw/3)+'" x2="'+(r0+k*rw/3)+'" y1="'+TOP+'" y2="'+(TOP+H)+'" stroke="var(--edge)"/>';
s+='<text x="'+g0+'" y="'+(TOP-18)+'" font-size="9.5" '+mono+' fill="var(--ink)">GAMMA</text><text x="'+g0+'" y="'+(TOP-7)+'" font-size="8.5" '+mono+' fill="var(--sec)">0–150 API</text>';
s+='<text x="'+r0+'" y="'+(TOP-18)+'" font-size="9.5" '+mono+' fill="var(--blue)">RESISTIVITY</text><text x="'+r0+'" y="'+(TOP-7)+'" font-size="8.5" '+mono+' fill="var(--sec)">0.2–200 ohm·m</text>';
var n=function(d){return Math.sin(d/37)*.5+Math.sin(d/11+1.3)*.3+Math.sin(d/5.3+.4)*.2};
var gp='',rp='';
for(d=0;d<=D;d+=8){
 var sand=d>=3100&&d<3300,chalk=d>=1200&&d<1700;
 var gr=sand?32+n(d)*10:chalk?25+n(d)*6:92+n(d)*18;
 var rs=sand?(d<3260?45*Math.exp(n(d)*.5):1.2*Math.exp(n(d)*.2)):chalk?8*Math.exp(n(d)*.4):2.2*Math.exp(n(d)*.35);
 var gx=g0+Math.min(150,Math.max(0,gr))/150*gw,rx=r0+(Math.log10(Math.max(.2,Math.min(200,rs)))-Math.log10(.2))/3*rw;
 gp+=(d?'L':'M')+gx.toFixed(1)+' '+y(d).toFixed(1);rp+=(d?'L':'M')+rx.toFixed(1)+' '+y(d).toFixed(1);
}
s+='<g clip-path="url(#cb)"><path d="'+gp+'" fill="none" stroke="var(--ink)" stroke-width="1"/><path d="'+rp+'" fill="none" stroke="var(--blue)" stroke-width="1.2"/></g>';
s+='<text x="'+(g0+gw-3)+'" y="'+(y(3185)+3)+'" text-anchor="end" font-size="9" '+mono+' fill="var(--orange-t)">'+L.pay.toUpperCase()+'</text>';
var wellEl=document.getElementById('well');
/* Arabic labels: right-to-left text, anchored on the same side as the English ones */
if(AR)s=s.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/g,function(m,a,b){if(!/[\u0600-\u06FF]/.test(b.replace(/<[^>]+>/g,'')))return m;var an=(a.match(/text-anchor="(\w+)"/)||[0,'start'])[1],nw=an==='start'?'end':an==='end'?'start':an;a=/text-anchor=/.test(a)?a.replace(/text-anchor="\w+"/,'text-anchor="'+nw+'"'):a+' text-anchor="'+nw+'"';return '<text'+a+' direction="rtl">'+b+'</text>'});
wellEl.innerHTML='<svg viewBox="0 0 520 700" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">'+s+'</svg>';
var cbr=document.getElementById('cbr'),bit=document.getElementById('bit'),payEl=document.getElementById('pay');
var casEls=CAS.map(function(c,i){return document.getElementById('cas'+i)}),cmp=document.getElementById('cmp');
var style=document.createElement('style');
style.textContent='.cas .cg{transform-box:fill-box;transform-origin:50% 0;transition:transform .55s cubic-bezier(.2,.7,.2,1),opacity .3s}.cas .lbl{transition:opacity .4s .15s}.cas:not(.on) .cg{transform:scaleY(0);opacity:0}.cas:not(.on) .lbl{opacity:0}'
 +'.rm .cas .cg,.rm .cas .lbl{transition:none}';
document.head.appendChild(style);

/* ---------- wording for each depth band ---------- */
var STAGES=L.stages;
var stage=document.getElementById('stage'),depthEl=document.getElementById('depth');
function stageFor(d){var t=STAGES[0][1];for(var i=0;i<STAGES.length;i++)if(d>=STAGES[i][0])t=STAGES[i][1];return t}

/* ---------- kinetic words ---------- */
document.querySelectorAll('.kw').forEach(function(el){
 var i=0;(function walk(node){
  Array.prototype.slice.call(node.childNodes).forEach(function(c){
   if(c.nodeType===3){var f=document.createDocumentFragment();c.nodeValue.split(/(\s+)/).forEach(function(t){
     if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}
     var w=document.createElement('span');w.className='w';w.style.setProperty('--i',i++);w.textContent=t;f.appendChild(w)});
    node.replaceChild(f,c)}else if(c.nodeType===1)walk(c)});
 })(el);
 el.style.setProperty('--n',i);
});

/* ---------- scroll mapping ---------- */
var marks=[],devs=[],counts=[],vh=innerHeight,phone=false,dirty=true,lastD=-1;
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
function measure(){
 vh=innerHeight;phone=matchMedia('(max-width:800px)').matches;
 var sy=scrollY;
 marks=Array.prototype.map.call(drill.querySelectorAll('.mk'),function(m){return {y:m.getBoundingClientRect().top+sy,d:+m.getAttribute('data-d')}});
 marks.sort(function(a,b){return a.y-b.y});
 devs=Array.prototype.map.call(document.querySelectorAll('.dev,[data-dev]'),function(e){e.classList.add('dev');return e});
 counts=Array.prototype.map.call(document.querySelectorAll('[data-count]'),function(e){return {el:e,t:+e.getAttribute('data-count'),dev:e.closest('[data-dev]')}});
 dirty=true;
}
function depthAt(s){
 if(!marks.length)return 0;
 if(s<=marks[0].y)return marks[0].d;
 for(var i=1;i<marks.length;i++){if(s<=marks[i].y){var a=marks[i-1],b=marks[i];return a.d+(b.d-a.d)*(s-a.y)/Math.max(1,b.y-a.y)}}
 return marks[marks.length-1].d;
}
function render(d){
 d=Math.round(clamp(d,0,D+0));if(d===lastD&&!dirty)return;lastD=d;dirty=false;
 drill.style.setProperty('--depth',d);
 var pay=clamp((d-3100)/160,0,1);
 drill.style.setProperty('--pay',pay.toFixed(3));
 cbr.setAttribute('height',Math.max(0,y(d)-TOP));
 bit.setAttribute('transform','translate(0 '+(y(d)-1)+')');
 payEl.setAttribute('opacity',(pay*.28).toFixed(3));
 casEls.forEach(function(e,i){e.classList.toggle('on',d>=CAS[i][3])});
 cmp.classList.toggle('on',d>=3260);
 depthEl.textContent=String(d);
 var st=stageFor(d);if(stage.textContent!==st){stage.textContent=st}
 stage.classList.toggle('hot',d>=3100&&d<3400);
}
function frame(){
 if(rm){finished();return}
 var sy=scrollY;
 var ref=sy+vh*(phone?.68:.5);
 render(depthAt(ref));
 for(var i=0;i<devs.length;i++){
  var e=devs[i],r=e.getBoundingClientRect();
  if(r.bottom<-200||r.top>vh+200)continue;
  var top=r.top;
  e.style.setProperty('--p',clamp((vh*.92-top)/(vh*.4),0,1).toFixed(3));
  e.style.setProperty('--sy',clamp((top+r.height/2-vh/2)/vh,-1,1).toFixed(3));
 }
 counts.forEach(function(c){
  var p=c.dev?parseFloat(c.dev.style.getPropertyValue('--p')):1;if(isNaN(p))p=0;
  var e=1-Math.pow(1-clamp(p*1.3,0,1),3);c.el.textContent=Math.round(c.t*e);
 });
}
var ticking=false;
function req(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;frame()})}}

function finished(){
 /* reduced motion: the finished drawing, all chapters readable */
 render(3470);dirty=true;render(3480);
 counts.forEach(function(c){c.el.textContent=c.t});
}
measure();
if(rm){finished();addEventListener('resize',function(){measure();finished()})}
else{
 frame();
 addEventListener('scroll',req,{passive:true});
 addEventListener('resize',function(){measure();req()});
 addEventListener('load',function(){measure();frame()});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();frame()});
}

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
  if(PP.escalator){PP.escalator(document.getElementById('co-field'),4,40);PP.escalator(document.getElementById('tl-field'),6,40)}
  var tc=document.querySelector('#toolcount');if(tc&&r[1].tools){tc.setAttribute('data-count',r[1].tools.length);if(rm)tc.textContent=r[1].tools.length;measure();req()}
  if(r[3]&&r[3].oil_production_top10){var cc=document.querySelector('#ctrycount');cc.setAttribute('data-count',r[3].oil_production_top10.length);if(rm)cc.textContent=cc.getAttribute('data-count');measure();req()}
 }).catch(function(){});
}
boot();
})();
