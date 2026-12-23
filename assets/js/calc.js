/* Kerogenix calculators (Sheet 14). Numbers, units and maths live here; every word lives in data/calculators.json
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
/* Each calculator: inputs [key, unit kind, default in oilfield units, min, max, slider from, slider to, 1 = slider in equal ratios], outputs [key, unit kind, decimals oilfield, decimals SI],
   f(v) returns the outputs in oilfield units, or {err:'key'} for an impossible case. */
var C={
 hydrostatic:{grp:'drill',
  in:[['mw','dens',10.5,0.1,25,7,20],['tvd','len',10000,1,60000,500,25000]],
  out:[['p','press',0,1],['g','grad',3,2],['sg','sg',2,2]],
  f:function(v){return {p:0.052*v.mw*v.tvd,g:0.052*v.mw,sg:v.mw/8.33}}},
 mwreq:{grp:'drill',
  in:[['pp','press',5200,1,40000,200,20000],['tvd','len',10000,1,60000,500,25000],['tm','dens',0.3,0,3,0,1.5]],
  out:[['emw','dens',2,0],['mw','dens',2,0],['g','grad',3,2]],
  f:function(v){var e=v.pp/(0.052*v.tvd);return {emw:e,mw:e+v.tm,g:v.pp/v.tvd}}},
 ecd:{grp:'drill',
  in:[['mw','dens',10.5,0.1,25,7,20],['apl','press',250,0,10000,0,1500],['tvd','len',10000,1,60000,500,25000]],
  out:[['ecd','dens',2,0],['bhcp','press',0,1],['bhp','press',0,1]],
  f:function(v){var h=0.052*v.mw*v.tvd;return {ecd:v.mw+v.apl/(0.052*v.tvd),bhcp:h+v.apl,bhp:h}}},
 kill:{grp:'drill',
  in:[['omw','dens',10,0.1,25,7,20],['sidpp','press',400,0,20000,0,2000],['tvd','len',10000,1,60000,500,25000],['scr','press',800,0,10000,100,3000]],
  out:[['kmw','dens',2,0],['icp','press',0,1],['fcp','press',0,1]],
  f:function(v){var k=v.omw+v.sidpp/(0.052*v.tvd);return {kmw:k,icp:v.scr+v.sidpp,fcp:v.scr*k/v.omw}}},
 annvel:{grp:'drill',
  in:[['q','flow',500,1,5000,50,1500],['dh','dia',8.5,1,40,4,26],['dp','dia',5,0,30,2,10]],
  out:[['av','vel',0,1],['cap','none',4,4]],
  f:function(v){var d=v.dh*v.dh-v.dp*v.dp;if(d<=0)return {err:'pipeHole'};return {av:24.51*v.q/d,cap:d/1029.4}}},
 ooip:{grp:'res',
  in:[['a','area',640,0.01,1e7,10,20000,1],['h','len',50,0.1,5000,5,500,1],['phi','pct',20,0.1,60,2,40],['sw','pct',25,0,100,0,100],['bo','bo',1.25,1,4,1,2.5],['rf','pct',30,0,100,0,80]],
  out:[['n','oil',0,0],['r','oil',0,0]],
  f:function(v){var n=7758*v.a*v.h*(v.phi/100)*(1-v.sw/100)/v.bo;return {n:n,r:n*v.rf/100}}},
 ogip:{grp:'res',
  in:[['a','area',640,0.01,1e7,10,20000,1],['h','len',50,0.1,5000,5,500,1],['phi','pct',15,0.1,60,2,40],['sw','pct',30,0,100,0,100],['bg','bg',0.005,0.0001,0.1,0.002,0.05,1],['rf','pct',75,0,100,0,95]],
  out:[['g','gas',0,0],['r','gas',0,0]],
  f:function(v){var g=43560*v.a*v.h*(v.phi/100)*(1-v.sw/100)/v.bg;return {g:g,r:g*v.rf/100}}},
 darcy:{grp:'res',
  in:[['k','perm',100,0.001,1e5,0.1,5000,1],['h','len',30,0.1,5000,5,500,1],['pe','press',3000,1,30000,500,10000],['pwf','press',2000,0,30000,0,10000],['mu','cp',1.5,0.01,1e4,0.2,100,1],['bo','bo',1.2,1,4,1,2.5],['re','len',1000,1,1e5,100,5000,1],['rw','len',0.354,0.01,5,0.1,1],['s','none',0,-6,100,-5,30]],
  out:[['q','rate',0,1],['j','pi',3,3]],
  f:function(v){var dp=v.pe-v.pwf;if(dp<=0)return {err:'noDrawdown'};if(v.re<=v.rw)return {err:'reRw'};
   var den=Math.log(v.re/v.rw)+v.s;if(den<=0)return {err:'skin'};
   var q=0.00708*v.k*v.h*dp/(v.mu*v.bo*den);return {q:q,j:q/dp}}},
 arps:{grp:'prod',
  in:[['qi','rate',1000,1,1e6,10,20000,1],['di','peryr',40,0.1,99,1,95],['b','none',0.5,0,1,0,1],['t','yr',5,0.1,50,0.5,40],['qel','rate',20,0.1,1e6,1,500,1]],
  out:[['qt','rate',0,1],['np','oil',0,0],['tel','yr',1,1],['eur','oil',0,0]],
  f:function(v){var D=v.di/100/365.25,b=v.b,qi=v.qi,qe=v.qel;if(qe>=qi)return {err:'qel'};
   function q(td){return b===0?qi*Math.exp(-D*td):qi/Math.pow(1+b*D*td,1/b)}
   function np(qq){return b===0?(qi-qq)/D:b===1?qi/D*Math.log(qi/qq):qi/((1-b)*D)*(1-Math.pow(qq/qi,1-b))}
   var tel=b===0?Math.log(qi/qe)/D:(Math.pow(qi/qe,b)-1)/(b*D),qt=q(v.t*365.25);
   return {qt:qt,np:np(qt),tel:tel/365.25,eur:np(qe),_q:q,_tel:tel}}},
 api:{grp:'fluid',
  in:[['api','api',35,-10,100,5,60]],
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
 var chart='<figure class="c-chart"><svg role="img" aria-label="'+PP.esc(t.chart)+'"></svg><figcaption class="note">'+PP.esc(t.chart)+'</figcaption></figure>';
 var h='<article class="calc" id="'+id+'" data-calc="'+id+'"><header><h3>'+PP.esc(t.name)+'</h3><p class="serif">'+PP.esc(t.what)+'</p></header>'+chart+
  '<form class="c-in" novalidate>';
 c.in.forEach(function(p){var k=p[0],uid=id+'-'+k;
  h+='<div class="c-fld"><label for="'+uid+'"><span class="l">'+PP.esc(t.in[k])+'</span><span class="f"><input id="'+uid+'" name="'+k+'" type="number" inputmode="decimal" step="any" required data-kind="'+p[1]+'"><span class="u" data-u="'+p[1]+'"></span></span></label><input type="range" data-r="'+k+'" aria-label="'+PP.esc(t.in[k]+', '+T.ui.slide)+'"></div>'});
 h+='</form><div class="c-out" role="status" aria-live="polite"><p class="mono">'+PP.esc(T.ui.result)+'</p><dl>';
 c.out.forEach(function(o){h+='<div data-o="'+o[0]+'"><dt>'+PP.esc(t.out[o[0]])+'</dt><dd><b></b> <span class="u"></span></dd></div>'});
 h+='</dl><p class="c-err" hidden></p></div>';
 h+='<details class="c-f" open><summary class="mono">'+PP.esc(T.ui.formula)+'</summary><pre>'+PP.esc(t.formula.replace(/[\u0600-\u06ff]+(?: [\u0600-\u06ff]+)*/g,'\u2067$&\u2069'))+'</pre><p>'+PP.esc(t.where)+'</p>'+(t.tip?'<p class="tip"><span class="mono">'+PP.esc(T.ui.tip)+'</span> '+PP.esc(t.tip)+'</p>':'')+'</details>'+
  '<div class="acts"><button type="button" class="btn s" data-a="reset">'+PP.esc(T.ui.reset)+'</button></div></article>';
 return h;
}
function setInputs(el,vals){var c=C[el.dataset.calc];
 c.in.forEach(function(p,i){var inp=el.querySelector('[name='+p[0]+']'),x=fromField(p[1],vals[i]);inp.value=num(x,inDecimals(p[1],x))});slides(el)}
/* Sliders cover the usual range of each value; a typed number may lie outside it. A slider holds the value itself in the
   units on screen, or, for values that span several sizes (p[7]), a place from 0 to 1000 in equal ratios. */
function scale(p){var a=fromField(p[1],p[5]),b=fromField(p[1],p[6]);
 if(p[7])return {min:0,max:1000,step:5,at:function(x){return 1000*Math.log(x/a)/Math.log(b/a)},val:function(s){return +(a*Math.pow(b/a,s/1000)).toPrecision(2)}};
 var st=Math.pow(10,Math.floor(Math.log10(b-a)+1e-9)-2),up=function(x){return +(Math.round(x/st)*st).toFixed(6)};
 return {min:up(a),max:up(b),step:st,at:function(x){return x},val:function(s){return up(s)}}}
function say(r,p,x){r.setAttribute('aria-valuetext',fmt(x,4)+' '+unit(p[1]))}
function slides(el,not){C[el.dataset.calc].in.forEach(function(p){var r=el.querySelector('[data-r='+p[0]+']'),x=parseFloat(el.querySelector('[name='+p[0]+']').value),c=scale(p);
 if(r===not||!isFinite(x))return;r.min=c.min;r.max=c.max;r.step=c.step;r.value=p[7]&&x<=0?0:c.at(x);say(r,p,x)})}
function slid(el,r){var p=C[el.dataset.calc].in.filter(function(q){return q[0]===r.dataset.r})[0],x=scale(p).val(+r.value);el.querySelector('[name='+p[0]+']').value=x;say(r,p,x)}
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
 chart(el,ok?r.v:null,ok?res:null);
 return res;
}
/* ---------- graphs ----------
   Drawn at the size they have on screen, so the letters stay readable on a phone. */
var LH=11; /* letters */
function txt(x,y,s,a,c){s=String(s);var ar=/[\u0600-\u06ff]/.test(s);if(ar&&a!=='middle')a=a==='end'?'start':'end';
 return '<text class="'+(c||'sm')+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="'+(a||'start')+'"'+(ar?' direction="rtl"':'')+'>'+PP.esc(s)+'</text>'}
function ln(x1,y1,x2,y2,c){return '<line class="'+c+'" x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'"/>'}
/* round steps up to and past the largest value, so the frame stays still while a slider moves and then takes a step */
function axis(m,n){var r=m*1.02/(n||4),e=Math.pow(10,Math.floor(Math.log10(r))),k=[1,2,2.5,5,10].filter(function(q){return q*e>=r-1e-12})[0]*e,o=[];
 for(var i=0;i<=Math.ceil(m*1.02/k-1e-9);i++)o.push(i*k);return o}
/* o: x and y {kind, max, label}, y.down for depth, lines [{p:[[x,y]..], c:class}], dots [[x,y,text,1 = text below]], band [y1,y2]; all in oilfield units */
function plot(svg,W,H,o){
 var x=function(q){return fromField(o.x.kind,q)},y=function(q){return fromField(o.y.kind,q)},tx=o.x.ticks||axis(x(o.x.max),W<420?3:5),ty=axis(y(o.y.max),4),mx=tx[tx.length-1],my=ty[ty.length-1];
 var fy=ty.map(function(q){return fmt(q,3)}),L=14+LH*.62*Math.max.apply(0,fy.map(function(q){return q.length})),R=18,A=26,B=36;
 var X=function(q){return L+(W-L-R)*q/mx},Y=function(q){return o.y.down?A+(H-A-B)*q/my:A+(H-A-B)*(1-q/my)},h='';
 if(o.band)h+='<rect class="bd" x="'+L+'" y="'+Y(Math.min(my,y(o.band[1]))).toFixed(1)+'" width="'+(W-L-R)+'" height="'+Math.max(0,Y(Math.min(my,y(o.band[0])))-Y(Math.min(my,y(o.band[1])))).toFixed(1)+'"/>';
 ty.forEach(function(q,i){h+=ln(L,Y(q),W-R,Y(q),'gr')+txt(L-6,Y(q)+4,fy[i],'end')});
 var free=W; /* from the right: the last number always shows, one without room is left out */
 tx.slice().reverse().forEach(function(q){var n=fmt(q,3),w=n.length*LH*.62,c=Math.min(X(q),W-2-w/2);h+=ln(X(q),H-B,X(q),H-B+4,'ax');if(c+w/2<free){h+=txt(c,H-B+16,n,'middle');free=c-w/2-6}});
 h+=ln(L,o.y.down?A:H-B,W-R,o.y.down?A:H-B,'ax')+ln(L,A,L,H-B,'ax');
 var nm=function(a){var u=unit(a.kind);return a.label+(u&&a.kind!=='pct'&&a.kind!=='yr'?', '+u:'')},ar=PP.lang_==='ar';
 var fit=function(t,n){var m=W-R-6;return n.length*LH*.62>m&&!ar?t.replace('<text','<text textLength="'+m+'" lengthAdjust="spacingAndGlyphs"'):t}; /* a long name is squeezed on a narrow phone */
 h+=fit(txt(ar?W-R:4,14,nm(o.y),ar?'end':'start'),nm(o.y))+fit(txt(W-R,H-4,nm(o.x),'end'),nm(o.x));
 o.lines.forEach(function(l){h+='<polyline class="'+l.c+'" points="'+l.p.map(function(q){return X(x(q[0])).toFixed(1)+','+Y(y(q[1])).toFixed(1)}).join(' ')+'"/>'});
 o.dots.forEach(function(q){var a=X(x(q[0])),b=Y(y(q[1])),w=q[2].length*13*.62+12,left=a+w>W-2;h+=ln(a,b,a,o.y.down?A:H-B,'gd')+'<circle class="tg" cx="'+a.toFixed(1)+'" cy="'+b.toFixed(1)+'" r="5"/>'+txt(left?Math.max(a-10,w-8):a+10,b<A+18||(o.low||q[3])&&b+24<H-B&&(o.y.down||q[3]||!left)?b+18:b-8,q[2],left?'end':'start','vl')});
 svg.innerHTML=h}
function val(k,x,d){return fmt(fromField(k,x),d)+' '+unit(k)}
/* the colour key: rows of two, or one below the other where that is too narrow */
var NARROW=300;
function key(W,y,m,ps){var ar=PP.lang_==='ar',n=W<NARROW?1:2;return ps.map(function(p,i){var x=m+(i%n)*(W/2-m),q=y+22*Math.floor(i/n);if(ar)x=W-x;
 return '<rect class="'+p[1]+' ky" x="'+(ar?x-12:x)+'" y="'+(q-10)+'" width="12" height="12"/>'+txt(ar?x-18:x+18,q,p[0],ar?'end':'start')}).join('')}
/* parts of a whole, as one bar with a key below it */
function bar(svg,W,H,ps){var x=1,h='',ar=PP.lang_==='ar';
 (ar?ps.slice().reverse():ps).forEach(function(p){var w=(W-2)*p[1];h+='<rect class="'+p[2]+'" x="'+x.toFixed(1)+'" y="1" width="'+Math.max(0,w).toFixed(1)+'" height="'+(H-62)+'"/>';x+=w});
 h+='<rect class="fr" x="1" y="1" width="'+(W-2)+'" height="'+(H-62)+'"/>';
 h+=key(W,H-38,2,ps.map(function(p){return [p[0]+' '+fmt(100*p[1],1)+'%',p[2]]}));
 svg.innerHTML=h}
/* the classes of crude; from 0 to 60 °API, further when the value asks for it */
function classes(svg,W,H,v,t){var hi=Math.max(60,Math.ceil(v/10)*10),lo=Math.min(0,Math.floor(v/10)*10),X=function(q){return 10+(W-20)*(q-lo)/(hi-lo)},z=[['xheavy',lo,10,'k4'],['heavy',10,22.3,'k3'],['medium',22.3,31.1,'k2'],['light',31.1,hi,'k1']],h='',b=H-88;
 z.forEach(function(q){h+='<rect class="'+q[3]+'" x="'+X(q[1]).toFixed(1)+'" y="34" width="'+(X(q[2])-X(q[1])).toFixed(1)+'" height="'+(b-34)+'"/>'});
 [lo,10,22.3,31.1,hi].forEach(function(q){h+=txt(X(q),b+16,fmt(q,1),'middle')});
 h+=ln(X(10),24,X(10),34,'el')+ln(X(10),34,X(10),b,'el wt')+ln(X(v),26,X(v),b,'gd')+'<circle class="tg" cx="'+X(v).toFixed(1)+'" cy="'+((b+34)/2).toFixed(1)+'" r="6"/>'+txt(Math.min(W-34,Math.max(34,X(v))),18,fmt(v,1)+' °API','middle','vl');
 h+=key(W,H-34,10,z.reverse().map(function(q){return [t.cls[q[0]],q[3]]}));
 svg.innerHTML=h}
/* pressure against depth: ways are [mud weight, class] */
function depth(t,tvd,ways,p,label){var m=0;ways.forEach(function(w){m=Math.max(m,0.052*w[0]*tvd)});
 return {x:{kind:'press',max:Math.max(m,p),label:label},low:1,y:{kind:'len',max:tvd*1.16,label:t.in.tvd,down:1},lines:ways.map(function(w){return {c:w[1],p:[[0,0],[0.052*w[0]*tvd,tvd]]}}),dots:[[p,tvd,val('press',p,0)]]}}
var G={
 hydrostatic:function(v,r,t){return depth(t,v.tvd,[[8.33,'el'],[v.mw,'crv']],r.p,t.out.p)},
 mwreq:function(v,r,t){return depth(t,v.tvd,[[r.emw,'el'],[r.mw,'crv']],v.pp,T.ui.press)},
 ecd:function(v,r,t){return depth(t,v.tvd,[[v.mw,'el'],[r.ecd,'crv']],r.bhcp,T.ui.press)},
 kill:function(v,r){return {x:{kind:'pct',max:150,ticks:[0,50,100,150],label:T.ui.bit},y:{kind:'press',max:Math.max(r.icp,r.fcp),label:T.ui.press},lines:[{c:'crv',p:[[0,r.icp],[100,r.fcp],[150,r.fcp]]}],dots:[[0,r.icp,val('press',r.icp,0)],[100,r.fcp,val('press',r.fcp,0),1]]}},
 annvel:function(v,r,t){var q=Math.max(v.q*1.25,200);return {low:1,x:{kind:'flow',max:q,label:t.in.q},y:{kind:'vel',max:Math.max(r.av*q/v.q,240),label:t.out.av},band:[100,200],lines:[{c:'crv',p:[[0,0],[q,r.av*q/v.q]]}],dots:[[v.q,r.av,val('vel',r.av,0)]]}},
 darcy:function(v,r,t){return {x:{kind:'rate',max:r.j*v.pe,label:t.out.q},y:{kind:'press',max:v.pe,label:t.in.pwf},lines:[{c:'crv',p:[[0,v.pe],[r.j*v.pe,0]]}],dots:[[r.q,v.pwf,val('rate',r.q,0)]]}},
 arps:function(v,r){var m=Math.max(v.t*365.25,Math.min(r._tel,50*365.25)),p=[],yr=function(d){return d/365.25};for(var i=0;i<=120;i++)p.push([yr(m*i/120),r._q(m*i/120)]);
  return {x:{kind:'yr',max:yr(m),label:T.ui.years},y:{kind:'rate',max:v.qi,label:T.calcs.darcy.out.q},lines:[{c:'el',p:[[0,v.qel],[yr(m),v.qel]]},{c:'crv',p:p}],dots:[[v.t,r.qt,val('rate',r.qt,0)]]}}
};
function chart(el,v,res){
 var svg=el.querySelector('.c-chart svg'),id=el.dataset.calc,t=T.calcs[id],W=Math.round(svg.clientWidth)||500,small=/^(ooip|ogip|api)$/.test(id),H=small?W<NARROW?194:150:220;
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.style.height=H+'px';svg.classList.toggle('no',!res);
 if(!res)return; /* no answer: the last picture stays, faded */
 if(id==='api')return classes(svg,W,150,v.api,t);
 if(small){var f=v.phi/100,o=f*(1-v.sw/100),r=v.rf/100;return bar(svg,W,150,[[T.ui.rock,1-f,'k0'],[T.ui.water,f-o,'kw'],[T.ui.stays,o*(1-r),'k3'],[T.ui.rec,o*r,'kr']])}
 plot(svg,W,H,G[id](v,res,t));
}
function renderAll(app){
 var order=['hydrostatic','mwreq','ecd','kill','annvel','ooip','ogip','darcy','arps','api'],grp=null,h='';
 order.forEach(function(id){var g=C[id].grp;if(g!==grp){if(grp)h+='</div>';h+='<h3 class="c-grp mono" id="g-'+g+'">'+PP.esc(T.groups[g])+'</h3><div class="c-grid">';grp=g}h+=card(id)});
 app.innerHTML=h+'</div>';
 app.querySelectorAll('.calc').forEach(function(el){var c=C[el.dataset.calc];
  setInputs(el,c.in.map(function(p){return p[2]}));
  el.querySelector('form').addEventListener('input',function(e){if(e.target.dataset.r)slid(el,e.target);else slides(el);run(el)});
  el.querySelector('form').addEventListener('submit',function(e){e.preventDefault()});
  el.querySelector('[data-a=reset]').addEventListener('click',function(){setInputs(el,c.in.map(function(p){return p[2]}));run(el)});
 });
 units(app);
 var w=app.clientWidth;window.addEventListener('resize',function(){if(app.clientWidth!==w){w=app.clientWidth;app.querySelectorAll('.calc').forEach(run)}});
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
