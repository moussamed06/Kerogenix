/* PetroPath calculators (Sheet 14). Numbers, units and maths live here; every word lives in data/calculators.json
   (and data/<lang>/calculators.json), so a translation never touches the maths.
   All maths runs in oilfield units. SI inputs are converted to oilfield on the way in and back on the way out. */
(function(){
'use strict';
/* Unit kinds: [oilfield unit, SI unit, factor] where oilfield value = SI value × factor */
var U={
 len:['ft','m',3.28084],
 dia:['in','mm',1/25.4],
 dens:['ppg','kg/m³',1/119.826],
 press:['psi','bar',14.5038],
 grad:['psi/ft','kPa/m',0.0442075],
 area:['acres','ha',2.47105],
 rate:['STB/d','m³/d',6.28981],
 flow:['gpm','L/min',0.264172],
 vel:['ft/min','m/min',3.28084],
 oil:['STB','m³',6.28981],
 gas:['scf','sm³',35.3147],
 pi:['STB/d/psi','m³/d/bar',6.28981/14.5038],
 perm:['mD','mD',1],cp:['cP','cP',1],pct:['%','%',1],
 bo:['rb/STB','rm³/sm³',1],bg:['rcf/scf','rm³/sm³',1],
 none:['','',1],yr:['yr','yr',1],peryr:['%/yr','%/yr',1],sg:['SG','SG',1],api:['°API','°API',1]
};
/* Each calculator: inputs [key, unit kind, default in oilfield units, min, max], outputs [key, unit kind, decimals oilfield, decimals SI],
   f(v) returns the outputs in oilfield units, or {err:'key'} for an impossible case. */
var C={
 hydrostatic:{grp:'drill',
  in:[['mw','dens',10.5,0.1,25],['tvd','len',10000,1,60000]],
  out:[['p','press',0,1],['g','grad',3,2],['sg','sg',2,2]],
  f:function(v){return {p:0.052*v.mw*v.tvd,g:0.052*v.mw,sg:v.mw/8.33}}},
 mwreq:{grp:'drill',
  in:[['pp','press',5200,1,40000],['tvd','len',10000,1,60000],['tm','dens',0.3,0,3]],
  out:[['emw','dens',2,0],['mw','dens',2,0],['g','grad',3,2]],
  f:function(v){var e=v.pp/(0.052*v.tvd);return {emw:e,mw:e+v.tm,g:v.pp/v.tvd}}},
 ecd:{grp:'drill',
  in:[['mw','dens',10.5,0.1,25],['apl','press',250,0,10000],['tvd','len',10000,1,60000]],
  out:[['ecd','dens',2,0],['bhcp','press',0,1],['bhp','press',0,1]],
  f:function(v){var h=0.052*v.mw*v.tvd;return {ecd:v.mw+v.apl/(0.052*v.tvd),bhcp:h+v.apl,bhp:h}}},
 kill:{grp:'drill',
  in:[['omw','dens',10,0.1,25],['sidpp','press',400,0,20000],['tvd','len',10000,1,60000],['scr','press',800,0,10000]],
  out:[['kmw','dens',2,0],['icp','press',0,1],['fcp','press',0,1]],
  f:function(v){var k=v.omw+v.sidpp/(0.052*v.tvd);return {kmw:k,icp:v.scr+v.sidpp,fcp:v.scr*k/v.omw}}},
 annvel:{grp:'drill',
  in:[['q','flow',500,1,5000],['dh','dia',8.5,1,40],['dp','dia',5,0,30]],
  out:[['av','vel',0,1],['cap','none',4,4]],
  f:function(v){var d=v.dh*v.dh-v.dp*v.dp;if(d<=0)return {err:'pipeHole'};return {av:24.51*v.q/d,cap:d/1029.4}}},
 ooip:{grp:'res',
  in:[['a','area',640,0.01,1e7],['h','len',50,0.1,5000],['phi','pct',20,0.1,60],['sw','pct',25,0,100],['bo','bo',1.25,1,4],['rf','pct',30,0,100]],
  out:[['n','oil',0,0],['r','oil',0,0]],
  f:function(v){var n=7758*v.a*v.h*(v.phi/100)*(1-v.sw/100)/v.bo;return {n:n,r:n*v.rf/100}}},
 ogip:{grp:'res',
  in:[['a','area',640,0.01,1e7],['h','len',50,0.1,5000],['phi','pct',15,0.1,60],['sw','pct',30,0,100],['bg','bg',0.005,0.0001,0.1],['rf','pct',75,0,100]],
  out:[['g','gas',0,0],['r','gas',0,0]],
  f:function(v){var g=43560*v.a*v.h*(v.phi/100)*(1-v.sw/100)/v.bg;return {g:g,r:g*v.rf/100}}},
 darcy:{grp:'res',
  in:[['k','perm',100,0.001,1e5],['h','len',30,0.1,5000],['pe','press',3000,1,30000],['pwf','press',2000,0,30000],['mu','cp',1.5,0.01,1e4],['bo','bo',1.2,1,4],['re','len',1000,1,1e5],['rw','len',0.354,0.01,5],['s','none',0,-6,100]],
  out:[['q','rate',0,1],['j','pi',3,3]],
  f:function(v){var dp=v.pe-v.pwf;if(dp<=0)return {err:'noDrawdown'};if(v.re<=v.rw)return {err:'reRw'};
   var den=Math.log(v.re/v.rw)+v.s;if(den<=0)return {err:'skin'};
   var q=0.00708*v.k*v.h*dp/(v.mu*v.bo*den);return {q:q,j:q/dp}}},
 arps:{grp:'prod',chart:1,
  in:[['qi','rate',1000,1,1e6],['di','peryr',40,0.1,99],['b','none',0.5,0,1],['t','yr',5,0.1,50],['qel','rate',20,0.1,1e6]],
  out:[['qt','rate',0,1],['np','oil',0,0],['tel','yr',1,1],['eur','oil',0,0]],
  f:function(v){var D=v.di/100/365.25,b=v.b,qi=v.qi,qe=v.qel;if(qe>=qi)return {err:'qel'};
   function q(td){return b===0?qi*Math.exp(-D*td):qi/Math.pow(1+b*D*td,1/b)}
   function np(qq){return b===0?(qi-qq)/D:b===1?qi/D*Math.log(qi/qq):qi/((1-b)*D)*(1-Math.pow(qq/qi,1-b))}
   var tel=b===0?Math.log(qi/qe)/D:(Math.pow(qi/qe,b)-1)/(b*D),qt=q(v.t*365.25);
   return {qt:qt,np:np(qt),tel:tel/365.25,eur:np(qe),_q:q,_tel:tel}}},
 api:{grp:'fluid',
  in:[['api','api',35,-10,100]],
  out:[['sg','sg',4,4],['rho','dens',2,0],['cls','none',0,0]],
  f:function(v){var sg=141.5/(v.api+131.5);if(!(sg>0))return {err:'api'};
   return {sg:sg,rho:sg*8.33,cls:v.api>31.1?'light':v.api>=22.3?'medium':v.api>=10?'heavy':'xheavy'}}}
};
PP.CALC=C;PP.UNITS=U;

var T,sys='field',KEY='pp-calc-units';
try{var s=localStorage.getItem(KEY);if(s==='si'||s==='field')sys=s}catch(e){}
var loc=PP.lang_==='ar'?'ar-u-nu-latn':PP.lang_;
function unit(kind){return U[kind][sys==='si'?1:0]}
function toField(kind,x){return sys==='si'?x*U[kind][2]:x}
function fromField(kind,x){return sys==='si'?x/U[kind][2]:x}
function fmt(x,d){if(!isFinite(x))return '–';var a=Math.abs(x);
 if(a>=1e9)return new Intl.NumberFormat(loc,{maximumFractionDigits:2}).format(x/1e9)+' '+T.ui.bn;
 if(a>=1e6)return new Intl.NumberFormat(loc,{maximumFractionDigits:2}).format(x/1e6)+' '+T.ui.mn;
 return new Intl.NumberFormat(loc,{minimumFractionDigits:0,maximumFractionDigits:d}).format(x)}
function num(x,d){return +x.toFixed(d)}
function inDecimals(kind,x){var v=Math.abs(x);return v===0?0:v<0.01?5:v<1?4:v<100?2:0}

function card(id){
 var c=C[id],t=T.calcs[id];if(!t)return '';
 var h='<article class="calc" id="'+id+'" data-calc="'+id+'"><header><h3>'+PP.esc(t.name)+'</h3><p class="serif">'+PP.esc(t.what)+'</p></header>'+
  '<form class="c-in" novalidate>';
 c.in.forEach(function(p){var k=p[0],uid=id+'-'+k;
  h+='<label for="'+uid+'"><span class="l">'+PP.esc(t.in[k])+'</span><span class="f"><input id="'+uid+'" name="'+k+'" type="number" inputmode="decimal" step="any" required data-kind="'+p[1]+'"><span class="u" data-u="'+p[1]+'"></span></span></label>'});
 h+='</form><div class="c-out" role="status" aria-live="polite"><p class="mono">'+PP.esc(T.ui.result)+'</p><dl>';
 c.out.forEach(function(o){h+='<div data-o="'+o[0]+'"><dt>'+PP.esc(t.out[o[0]])+'</dt><dd><b></b> <span class="u"></span></dd></div>'});
 h+='</dl><p class="c-err" hidden></p></div>';
 if(c.chart)h+='<figure class="c-chart"><svg viewBox="0 0 1000 320" role="img" aria-label="'+PP.esc(t.chart||'')+'"></svg><figcaption class="note">'+PP.esc(t.chart||'')+'</figcaption></figure>';
 h+='<details class="c-f" open><summary class="mono">'+PP.esc(T.ui.formula)+'</summary><pre>'+PP.esc(t.formula)+'</pre><p>'+PP.esc(t.where)+'</p>'+(t.tip?'<p class="tip"><span class="mono">'+PP.esc(T.ui.tip)+'</span> '+PP.esc(t.tip)+'</p>':'')+'</details>'+
  '<div class="acts"><button type="button" class="btn s" data-a="reset">'+PP.esc(T.ui.reset)+'</button></div></article>';
 return h;
}
function setInputs(el,vals){var c=C[el.dataset.calc];
 c.in.forEach(function(p,i){var inp=el.querySelector('[name='+p[0]+']'),x=fromField(p[1],vals[i]);inp.value=num(x,inDecimals(p[1],x))})}
function readInputs(el){var c=C[el.dataset.calc],v={},bad=null;
 c.in.forEach(function(p){var inp=el.querySelector('[name='+p[0]+']'),raw=String(inp.value).replace(',','.'),x=parseFloat(raw);
  var f=toField(p[1],x),ok=raw!==''&&isFinite(x)&&f>=p[3]-1e-9&&f<=p[4]+1e-9;
  inp.setAttribute('aria-invalid',ok?'false':'true');if(!ok&&!bad)bad=p;v[p[0]]=f});
 return {v:v,bad:bad}}
function run(el){
 var id=el.dataset.calc,c=C[id],t=T.calcs[id],r=readInputs(el),err=el.querySelector('.c-err'),res=null;
 if(r.bad){var p=r.bad;err.textContent=T.ui.range.replace('{name}',t.in[p[0]]).replace('{min}',fmt(fromField(p[1],p[3]),4)).replace('{max}',fmt(fromField(p[1],p[4]),4)).replace(/\{u\}/g,unit(p[1]))}
 else{res=c.f(r.v);if(res.err)err.textContent=(t.err&&t.err[res.err])||T.ui.invalid}
 var ok=res&&!res.err;err.hidden=ok;el.classList.toggle('bad',!ok);
 c.out.forEach(function(o){var row=el.querySelector('[data-o='+o[0]+']'),b=row.querySelector('b'),u=row.querySelector('.u');
  if(!ok){b.textContent='–';u.textContent='';return}
  var x=res[o[0]];
  if(typeof x==='string'){b.textContent=t.cls[x];u.textContent='';return}
  var val=fromField(o[1],x);b.textContent=fmt(val,sys==='si'?o[3]:o[2]);u.textContent=unit(o[1])});
 if(c.chart)chart(el,ok?r.v:null,ok?res:null);
 return res;
}
function chart(el,v,res){
 var svg=el.querySelector('.c-chart svg');if(!svg)return;
 if(!res){svg.innerHTML='';return}
 var W=1000,H=320,L=64,R=16,Tp=14,B=36,tmax=Math.max(v.t*365.25,Math.min(res._tel,50*365.25)),qmax=v.qi;
 var X=function(td){return L+(W-L-R)*td/tmax},Y=function(q){return Tp+(H-Tp-B)*(1-q/qmax)};
 var pts=[],n=120;for(var i=0;i<=n;i++){var td=tmax*i/n;pts.push(X(td).toFixed(1)+','+Y(res._q(td)).toFixed(1))}
 var ru=unit('rate'),fq=function(q){return fmt(fromField('rate',q),0)};
 var h='<line class="ax" x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'"/><line class="ax" x1="'+L+'" y1="'+Tp+'" x2="'+L+'" y2="'+(H-B)+'"/>';
 for(var k=0;k<=4;k++){var qq=qmax*k/4,y=Y(qq);h+='<line class="gr" x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'"/><text class="sm" x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end">'+PP.esc(fq(qq))+'</text>'}
 var yrs=tmax/365.25,step=yrs>20?5:yrs>8?2:1;
 for(var yv=0;yv<=yrs+1e-9;yv+=step){var x=X(yv*365.25);h+='<text class="sm" x="'+x+'" y="'+(H-B+16)+'" text-anchor="middle">'+PP.esc(fmt(yv,0))+'</text>'}
 h+='<text class="sm" x="'+((L+W-R)/2)+'" y="'+(H-4)+'" text-anchor="middle">'+PP.esc(T.ui.years)+'</text>';
 h+='<text class="sm" x="'+(L+6)+'" y="'+(Tp+12)+'">'+PP.esc(ru)+'</text>';
 var ye=Y(v.qel);h+='<line class="el" x1="'+L+'" y1="'+ye+'" x2="'+(W-R)+'" y2="'+ye+'"/>';
 h+='<polyline class="crv" points="'+pts.join(' ')+'"/>';
 var xt=X(v.t*365.25),yt=Y(res.qt);h+='<line class="gd" x1="'+xt+'" y1="'+yt+'" x2="'+xt+'" y2="'+(H-B)+'"/><circle class="tg" cx="'+xt+'" cy="'+yt+'" r="5"/>';
 svg.innerHTML=h;
}
function renderAll(app){
 var order=['hydrostatic','mwreq','ecd','kill','annvel','ooip','ogip','darcy','arps','api'],grp=null,h='';
 order.forEach(function(id){var g=C[id].grp;if(g!==grp){if(grp)h+='</div>';h+='<h3 class="c-grp mono" id="g-'+g+'">'+PP.esc(T.groups[g])+'</h3><div class="c-grid">';grp=g}h+=card(id)});
 app.innerHTML=h+'</div>';
 app.querySelectorAll('.calc').forEach(function(el){var c=C[el.dataset.calc];
  setInputs(el,c.in.map(function(p){return p[2]}));
  el.querySelector('form').addEventListener('input',function(){run(el)});
  el.querySelector('form').addEventListener('submit',function(e){e.preventDefault()});
  el.querySelector('[data-a=reset]').addEventListener('click',function(){setInputs(el,c.in.map(function(p){return p[2]}));run(el)});
 });
 units(app);
}
function units(app){
 app.querySelectorAll('[data-u]').forEach(function(s){s.textContent=unit(s.dataset.u)});
 app.querySelectorAll('.calc').forEach(run);
 document.querySelectorAll('.c-sys button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.sys===sys))});
}
function switchSys(app,to){
 if(to===sys)return;
 /* keep what the student typed: read in the old system, write back in the new one */
 var keep=[];app.querySelectorAll('.calc').forEach(function(el){var c=C[el.dataset.calc],r=readInputs(el);keep.push([el,c.in.map(function(p){return r.v[p[0]]})])});
 sys=to;try{localStorage.setItem(KEY,sys)}catch(e){}
 keep.forEach(function(k){setInputs(k[0],k[1].map(function(x,i){return isFinite(x)?x:C[k[0].dataset.calc].in[i][2]}))});
 units(app);
}
/* arriving at calculators.html#<id> (from the site search) scrolls to that card and flashes it */
function flash(){var id=location.hash.slice(1);if(!/^[a-z]+$/.test(id)||!C[id])return;var el=document.getElementById(id);if(!el)return;
 el.scrollIntoView({block:'start'});el.removeAttribute('data-pp-hit');void el.offsetWidth;el.setAttribute('data-pp-hit','');setTimeout(function(){el.removeAttribute('data-pp-hit')},2600)}
PP.calcInit=function(){
 var app=document.getElementById('calc-app');if(!app)return;
 PP.load('data/calculators.json').then(function(d){
  T=d;renderAll(app);
  document.querySelectorAll('.c-sys button').forEach(function(b){b.addEventListener('click',function(){switchSys(app,b.dataset.sys)})});
  PP.sources(document.getElementById('sources-list'),d.sources);
  if(/^#find=/.test(location.hash)&&PP.seek)PP.seek();
  else flash();
  window.addEventListener('hashchange',flash);
 }).catch(function(e){console.warn(e.message);app.innerHTML='<p class="noscript-note">'+PP.esc(PP.t.loadFail)+'</p>'});
};
document.addEventListener('DOMContentLoaded',PP.calcInit);
})();
