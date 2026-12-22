/* The journey down the well. render(p) draws the whole stage from scroll progress p, 0 to 1, and keeps no state of its
   own, so scrolling up plays it backwards. tick() eases p toward the scroll position. */
(function(){
'use strict';
var root=document.documentElement,trip=document.getElementById('trip');if(!trip)return;
root.classList.add('home-js');
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var Q=new URLSearchParams(location.search),calm=root.classList.contains('rm'),base=(root.getAttribute('data-root')||'')+'assets/home/';
var clamp=function(v,a,b){a=a===undefined?0:a;b=b===undefined?1:b;return v<a?a:v>b?b:v},lerp=function(a,b,t){return a+(b-a)*t},seg=function(p,a,b){return clamp((p-a)/(b-a))},
 smooth=function(t){return t*t*(3-2*t)},out=function(t){return 1-Math.pow(1-t,3)};

/* where each part of the journey sits on the track */
var K={zoom:[.045,.315],s2:[.315,.455],fall:[.455,.575],s7:[.52,.72],fire:[.6,.7],dive:[.725,.9],end:1};
var STOPS=[0,.385,.66,1];
var DEPTH=[[0,0],[.1,0],[.315,40],[.385,80],[.455,110],[.575,3060],[.6,3130],[.7,3240],[.725,3185],[1,3185]];

/* ---------- pictures ---------- */
var S={},F={},P={};
['s1','s2','s7','s8','floor','floor0'].forEach(function(i){S[i]=document.getElementById(i)});
$$('[data-l]',trip).forEach(function(e){F[e.dataset.l]=e});
$$('[data-s]',trip).forEach(function(e){(P[e.dataset.s]=P[e.dataset.s]||[]).push(e)});
/* rows of perforations between 3130 and 3240 m, a pair to a row */
var ROWS=8,shots=[],jets=[],LEN=[.86,1,.78,.95,.9,.74,1,.84,.92,.8,.97,.88,.82,.94,.76,.9];
for(var i=0;i<ROWS*2;i++){var a=new Image(),b=new Image();a.alt=b.alt='';a.dataset.s='shot';b.dataset.s='jet';$('#shots').appendChild(a);$('#jets').appendChild(b);shots.push(a);jets.push(b)}
var mq=matchMedia('(prefers-color-scheme: dark)'),night=false,tall=innerWidth<innerHeight,big;
function isNight(){var t=root.getAttribute('data-theme');return t?t==='dark':mq.matches}
function url(e){var n=e.dataset.l||e.dataset.s,t=night?'-night':'';return base+n+t+'-'+(e.dataset.s?'1':tall?'p':big?'3840':'2048')+'.webp'}
function pics(r){return r.matches('img')?[r]:$$('img',r)}
var want=[];
function load(list){want=want.concat(list);return Promise.all(list.map(function(e){var u=url(e);if(e.getAttribute('src')===u)return;e.src=u;return e.decode?e.decode().catch(function(){}):0}))}
function reink(){night=isNight();root.toggleAttribute('data-night',night);want.forEach(function(e){var u=url(e);if(e.getAttribute('src')!==u)e.src=u})}

/* ---------- layout ---------- */
var ww,vw,vh,W,H,X,Y,u0,q2,q7,ax2,ax7,G=[],diag,word=$('#word'),stage=$('#stage');
var BOX={'rig-mast':[900,1560],'rig-base':[2300,430],deck:[640,560],table:[400,400],bore:[500,500],cas30:[380,1500],hole26:[280,1500],pipe:[120,1500],bit26:[270,340],cas7:[270,1300],shot:[620,150],jet:[260,200],throat:[1000,1000]};
/* sprites keep a large natural size and are scaled down, so a zoom never runs out of pixels early */
var NAT={'rig-mast':1300,'rig-base':2600,deck:1900,table:1800,bore:1800,throat:2000};
function unit(n){return (NAT[n]||BOX[n][0])/BOX[n][0]}
var GL=[[.155,.3],[.135,.71],[.36,.835],[.64,.835],[.865,.7],[.845,.3],[.5,.165]],GS=[[.13,.47],[.37,.47],[.61,.47],[.85,.47],[.13,.81],[.37,.81],[.61,.81]],GP=[[.25,.355],[.7,.38],[.27,.53],[.72,.555],[.26,.705],[.7,.73],[.27,.88]];
var ZR=function(d){return (d-3030)/260};
function layout(){
 vw=stage.clientWidth;vh=stage.clientHeight;var t=vw<vh;if(t!==tall){tall=t;reink()}
 var ar=tall?.5:16/9;H=Math.max(vh,vw/ar)*1.04;W=H*ar;X=(vw-W)/2;Y=(vh-H)/2;diag=Math.hypot(vw,vh)/2;
 Object.keys(F).forEach(function(k){F[k].style.width=W+'px';F[k].style.height=H+'px'});
 Object.keys(BOX).forEach(function(k){var e=k==='shot'?shots:k==='jet'?jets:P[k];(e||[]).forEach(function(i){i.style.width=BOX[k][0]*unit(k)+'px';i.style.height=BOX[k][1]*unit(k)+'px'})});
 u0=tall?Math.min(vh*.56,vw*1.5)/1830:vh*.735/1830;
 q2=tall?Math.min(vw/390*.36,vh/844*.4):vh/900*.62;q7=tall?Math.min(vw/390*.4,vh/844*.45):vh/900*.62;
 ax2=tall?.5:.7;ax7=tall?.155:.24;
 var fs=tall?vw*.192:Math.min(vw*.19,vh*.38);word.style.fontSize=fs+'px';
 var low=!tall&&vh<=520,L=tall?GP:low?GS:GL,r=tall?Math.min(vw*.385,vh*.172):low?vh*.33:Math.min(vh*.305,vw*.195);ww=word.offsetWidth;
 G=$$('.grains a').map(function(e,i){e.style.width=e.style.height=r+'px';e.style.fontSize=clamp(r*.069,13.5,22)+'px';return {e:e,x:L[i][0]*vw,y:L[i][1]*vh,r:r}});
}
/* a part inherits, so it always goes when its scene goes */
var show=function(e,v){var s=v?(e.classList.contains('sc')?'visible':'inherit'):'hidden';if(e._v!==s)e.style.visibility=e._v=s;return !!v};
var put=function(e,x,y,sx,sy){e.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+sx.toFixed(5)+(sy===undefined||sy===sx?'':','+sy.toFixed(5))+')'};
/* a sprite by its own units: (bx,by) in its box lands on (x,y), k px to a unit, ky for foreshortening */
var pin=function(e,n,bx,by,x,y,k,ky){ky=ky===undefined?k:ky;var c=unit(n);put(e,x-bx*k,y-by*ky,k/c,ky/c)};
/* a full frame scaled by k about frame point (fx,fy), which lands on (x,y) */
var frame=function(n,fx,fy,x,y,k){put(F[n],x-fx*W*k,y-fy*H*k,k)};
var circle=function(e,x,y,rx,ry){e.style.clipPath=rx>diag*1.6&&ry>diag*1.6?'none':'ellipse('+rx.toFixed(1)+'px '+ry.toFixed(1)+'px at '+x.toFixed(1)+'px '+y.toFixed(1)+'px)'};

/* ---------- the drawing ---------- */
function render(p){
 var z=seg(p,K.zoom[0],K.zoom[1]),cx=vw/2;
 /* 1. The rig. The camera cranes over it: the side view foreshortens as the plan view of the floor opens up. */
 var on1=z<1,zl=z*(.35+.65*z)*1.0,rEnd=diag*1.12,s=Math.exp(Math.log(rEnd/(42.5*u0))*zl),k=u0*s;
 var th=lerp(.1,Math.PI/2,smooth(seg(z,.1,.66))),co=Math.cos(th),si=Math.sin(th);
 var gy=vh*(tall?.745:.8),fy0=gy-372*u0,fx=cx,fy=lerp(fy0,vh/2,smooth(seg(z,0,.55)));
 show(S.floor,on1);show(S.floor0,on1);var side=on1&&z<.68;
 if(show(S.s1,side)){
  var g=fy+(350*si+372*co)*k,b=Math.pow(s,.42),drift=seg(p,0,K.zoom[0])*.012;
  frame('s1-sky',.5,tall?.6:.63,cx,(tall?.6:.63)*H+Y-(gy-g)*.35-si*vh*.55*smooth(seg(z,.1,.6))+0,1+.12*z+.02);
  put(word,-ww/2,vh*(tall?.165:.09)-z*vh*.9-drift*vh,1+z*.9);
  frame('s1-mid',.5,(gy-Y)/H,cx,g,b);
  pin(P['rig-base'][0],'rig-base',1150,0,fx,fy+350*si*k,k,k*co);
 }
 if(on1){
  var rh=42.5*k,tb=230/400*k;
  pin(P.deck[0],'deck',320,280,fx,fy,k*1.25,k*1.25*si);pin(P.table[0],'table',200,200,fx,fy,tb,tb*si);
  show(P.deck[0],rh<diag*.8);
  /* the derrick is nearer the lens than the floor, so it opens up and passes on every side */
  var mk=k*Math.exp(2.3*smooth(seg(z,.2,.62)));if(show(P['rig-mast'][0],mk*150<diag*1.4&&z<.62))pin(P['rig-mast'][0],'rig-mast',450,1560,fx,fy,mk,mk*Math.max(co,.12));
  /* down the hole: the bore closes ahead, then passes */
  var gb=Math.exp(Math.log(3.1)*smooth(seg(z,.5,1))),ri=rh*.371*gb,bk=rh/248*gb;
  put($('#pit'),fx-rh*1.03,fy-rh*1.03*si,rh*1.03/100,rh*1.03*si/100);
  var bo=P.bore[0];if(show(bo,z>.18)){pin(bo,'bore',250,250,fx,fy,bk,bk*si);var c=rh/bk*unit('bore')*1.02,m=250*unit('bore');bo.style.clipPath='circle('+c.toFixed(1)+'px at '+m+'px '+m+'px)'}
 }
 if(show(F['s1-near'],z<.5))frame('s1-near',tall?.5:.1,1,tall?cx:vw*.1,vh-Y+z*vh*1.5-seg(p,0,K.zoom[0])*vh*.01,(tall?1:1.3)+z*1.4);

 var pan=smooth(seg(p,.445,.525));
 /* 2. The first 80 metres, first seen through the bore */
 var fall=smooth(seg(p,K.fall[0],K.fall[1])),drop=fall*(H+vh*.9);
 if(show(S.s2,z>.45&&drop<H)){
  if(on1){circle(S.s2,fx,fy,ri,ri*si)}else S.s2.style.clipPath='none';
  var e=smooth(seg(p,K.zoom[1]-.03,K.zoom[1]+.05)),x=lerp(lerp(cx,vw*ax2,e),vw*ax7,pan),lead=smooth(seg(p,.42,.475)),kz=lerp(1.9,1,smooth(seg(z,.5,1))),t2=seg(p,K.zoom[0]+.12,K.fall[0]),q=q2*kz;
  var mid=vh*.5,lift=tall?vh*.11*(1-smooth(seg(z,.78,1))):0,sy=function(y){return mid+(y-mid)*kz-drop+lift};
  frame('s2-soil',.5,.5,cx+(lerp(cx,vw*ax2,e)-vw*ax2)*.12-pan*W*.012,sy(Y+H*.5-t2*H*.012),kz*1.03);
  var shoe=sy(vh*lerp(tall?.3:.44,tall?.42:.66,smooth(seg(p,.28,K.s2[1]-.05)))),bit=sy(vh*lerp(tall?.43:.72,tall?.5:.83,t2)+vh*.55*lead);
  pin(P.hole26[0],'hole26',140,1500,x,bit-150*q,q);pin(P.cas30[0],'cas30',190,1453,x,shoe,q);
  pin(P.pipe[0],'pipe',60,1500,x,bit-300*q,q);pin(P.pipe[1],'pipe',60,1500,x,bit-1799*q,q);pin(P.bit26[0],'bit26',135,340,x,bit,q);
  frame('s2-near',.5,1,cx-(e-.5)*vw*.03,vh-Y+(1-seg(z,.6,1))*vh*.4-fall*(H+vh*.9)*1.35-t2*vh*.02,1.06*kz);
 }

 /* 7. The reservoir rises from below; 3 to 6 will fill the shale between */
 var rise=(1-fall)*(H+vh*.9),d=seg(p,K.dive[0],K.dive[1]),row=function(i){return Y+H*ZR(lerp(3134,3236,i/(ROWS-1)))};
 var x7=vw*lerp(ax2,ax7,pan),sk=tall?q7*.84:q7*1.02,wall=91*q7,tip=[x7+wall+606*sk*LEN[3],row(3)],dz=d*d*(1.6-.6*d),ds=Math.exp(Math.log(26)*dz);
 var tx=lerp(tip[0],vw/2,smooth(seg(d,0,.6))),ty=lerp(tip[1],vh*(tall?.45:.5),smooth(seg(d,0,.6)));
 if(show(S.s7,fall>.02&&d<.86)){
  var ox=tx-tip[0]*ds,oy=ty-tip[1]*ds;S.s7.style.transformOrigin='0 0';S.s7.style.transform=ds>1.0001?'translate3d('+ox.toFixed(2)+'px,'+oy.toFixed(2)+'px,0) scale('+ds.toFixed(4)+')':'none';
  frame('s7-rock',0,0,X,Y+rise,1);var sh=$('#shale');sh.style.height=vh*1.1+'px';sh.style.transform='translate3d(0,'+(Y+rise-vh*1.1+2).toFixed(1)+'px,0)';
  P.cas7.forEach(function(e,i){pin(e,'cas7',135,0,x7,Y+rise-vh*1.1+2+i*1200*q7,q7)});
  var f=seg(p,K.fire[0],K.fire[1])*(ROWS+2.2);
  for(var i=0;i<ROWS*2;i++){var r=i>>1,L=i%2,k1=clamp((f-r)/1.6),l=LEN[(i*5+3)%16];if(i===6)l=LEN[3];var y=row(r)+rise,dir=L?-1:1;
   if(show(shots[i],k1>0)){shots[i].style.transform='translate3d('+(x7+dir*wall*.93).toFixed(1)+'px,'+(y-75).toFixed(1)+'px,0) scale('+(dir*sk*l*out(k1)).toFixed(4)+','+(sk*(.55+.45*k1)).toFixed(4)+')'}
   var j=clamp((f-r)/.9),jk=Math.sin(Math.PI*Math.pow(j,.6));if(show(jets[i],j>0&&j<1))jets[i].style.transform='translate3d('+(x7+dir*(wall-60*q7*jk)).toFixed(1)+'px,'+(y-100).toFixed(1)+'px,0) scale('+(dir*q7*1.5*jk).toFixed(4)+','+(q7*1.5*jk).toFixed(4)+')'}
  if(show(F['s7-near'],d<.4))frame('s7-near',.5,1,cx,vh-Y+rise*1.25+d*vh*.8,1.03+d);
 }else if(d>=.86)show(S.s7,false);

 /* into the pore: the mouth is ringed with sand grains */
 var pr=lerp(.6,1,seg(d,0,.05))*Math.exp(lerp(Math.log(vh*.006),Math.log(diag*1.35),smooth(seg(d,.05,1))*.35+seg(d,.05,1)*.65)),tro=document.getElementById('throat');
 if(show(tro,d>.05&&d<1))pin(tro,'throat',500,500,tx,ty,pr/120);
 SAY.t8.style.opacity=d>.05?1:0;
 if(show(S.s8,d>.05)){
  circle(S.s8,tx,ty,d<1?pr*1.42:1e6,d<1?pr*1.42:1e6);
  var a=smooth(seg(d,.35,1)),st=seg(p,K.dive[1],1),c0=vw/2,c1=vh*(tall?.45:.5);
  frame('pore-oil',.5,tall?.45:.5,lerp(tx,c0,a),lerp(ty,c1,a),lerp(1.35,1.06,a)-st*.02);
  G.forEach(function(g,i){var far=.8+(i*37%10)/25,n=lerp(.12,1,Math.pow(a,far)),xx=lerp(lerp(tx,c0,a)+(g.x-c0)*n,g.x,st),yy=lerp(ty,c1,a)+(g.y-c1)*n;g.e.style.transform='translate3d('+(xx-g.r/2).toFixed(1)+'px,'+(yy-g.r/2+Math.sin(st*3+i)*3*st).toFixed(1)+'px,0) scale('+lerp(.16,1,Math.pow(a,far)).toFixed(4)+')'});
  var pn=smooth(seg(p,K.dive[1]-.06,K.dive[1]+.05));frame('pore-near',.5,.5,cx,vh/2,lerp(1.9,1.02,pn));
  var hd=seg(p,K.dive[1]-.03,K.dive[1]);T8.forEach(function(e){e.style.opacity=hd.toFixed(3)});
 }

 /* words */
 say('t1',p,-1,.05);say('t2',p,.335,tall?.43:.455);say('tw',p,.51,.545);say('t7',p,.585,.735);say('t8',p,.86,2);
 var m=0;for(i=1;i<DEPTH.length;i++)if(p<=DEPTH[i][0]){m=lerp(DEPTH[i-1][1],DEPTH[i][1],seg(p,DEPTH[i-1][0],DEPTH[i][0]));break}
 m=Math.round(m);if(m!==render.m){render.m=m;depth.textContent=(m>999?Math.floor(m/1000)+' '+('00'+m%1000).slice(-3):m)+' m'}
 mark.style.transform='translate3d(0,'+(gh*p).toFixed(1)+'px,0)';
 /* light ink on steel and shale, dark ink on sand */
 var gc=(night?p<.86:(p>.16&&p<.3)||(p>.5&&p<.575))?'#f6efe2':'#111';if(gc!==render.c){render.c=gc;stage.style.setProperty('--gc',gc)}
 nav.classList.toggle('chip',p>.05);ctl.classList.toggle('done',p>.985);
 var hc=!tall||p>.03;gauge.style.opacity=hc?1:0;ctl.style.opacity=hc?1:0;ctl.style.pointerEvents=hc?'':'none';
}
var T8=[$('#t8 .mid')],SAY={},depth=$('#depth'),mark=$('#mark'),nav=$('nav.top'),ctl=$('#ctl'),gauge=$('#gauge'),gh=0;
$$('.say',trip).forEach(function(e){SAY[e.id]=e});
function say(id,p,a,b){var e=SAY[id],w=.016,i=a<0?1:seg(p,a,a+w),o=seg(p,b-w,b),v=i*(1-o);if(e._o!==v){e._o=v;if(id!=='t8')e.style.opacity=v;e.classList.toggle('on',v>.5)}if(id!=='t8'){var y=(1-smooth(i))*28-smooth(o)*28;e.style.transform=y?'translate3d(0,'+y.toFixed(1)+'px,0)':'none'}}

/* ---------- driving ---------- */
var top=function(){return trip.getBoundingClientRect().top+scrollY},span=function(){return trip.offsetHeight-stage.clientHeight};
var wasPast=false,cur=0,last=-1,ride=0,then=0,pos=0,btn=$('#auto'),BASE=75;
function drive(v){ride=v;pos=scrollY;btn.setAttribute('aria-pressed',v?'true':'false');btn.textContent=btn.getAttribute(v?'data-on':'data-off')}
function target(){var p=clamp((scrollY-top())/span());return calm?STOPS.reduce(function(a,b){return Math.abs(b-p)<Math.abs(a-p)?b:a}):p}
function goto(p){drive(0);scrollTo(0,top()+p*span())}
function tick(now){
 var gap=Math.min(250,now-then),dt=Math.min(50,gap);then=now;
 if(ride){pos+=span()*gap/1000/BASE;var end=top()+span();if(pos>=end){pos=end;drive(0)}scrollTo(0,pos)}
 var past=scrollY>top()+span()+20;if(past!==wasPast){wasPast=past;nav.classList.toggle('past',past);last=-1}
 var t=target();cur=calm||Math.abs(t-cur)<1e-5?t:cur+(t-cur)*(1-Math.exp(-dt/110));
 if(cur!==last){render(cur);last=cur}
 requestAnimationFrame(tick);
}
['wheel','touchstart','keydown'].forEach(function(n){addEventListener(n,function(e){var own=e.target.closest&&e.target.closest('#auto,#start')&&(n==='touchstart'||e.key==='Enter'||e.key===' ');if(ride&&!own)drive(0)},{passive:true})});
btn.onclick=function(){drive(ride?0:1)};
$('#start').onclick=function(){if(calm)goto(STOPS[1]);else drive(1)};
$$('[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();goto(+a.dataset.go)})});
/* tabbing to a link brings its scene with it */
stage.addEventListener('focusin',function(e){var s=e.target.closest('.say');if(s&&s.dataset.at&&!s.classList.contains('on')){goto(+s.dataset.at);cur=target()}stage.scrollTop=stage.scrollLeft=0});
if(calm)ctl.querySelector('button').hidden=true;

function size(){layout();gh=$('#gauge').clientHeight;$$('#gauge a').forEach(function(a){a.style.top=+a.dataset.go*100+'%'});last=-1}
var lw=0;addEventListener('resize',function(){if(innerWidth===lw&&Math.abs(stage.clientHeight-vh)<2)return;lw=innerWidth;size()});
big=innerWidth*Math.min(devicePixelRatio||1,2)>2100&&!matchMedia('(pointer: coarse)').matches;
reink();size();lw=innerWidth;cur=target();render(cur);
new MutationObserver(function(){reink();last=-1}).observe(root,{attributes:true,attributeFilter:['data-theme']});mq.addEventListener('change',function(){reink();last=-1});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ww=word.offsetWidth;last=-1});
/* the first scene, then each next one decoded before it is reached */
var first=[F['s1-sky'],F['s1-mid'],F['s1-near']].concat(P['rig-mast'],P['rig-base']);
var rest=[P.deck.concat(P.table,P.bore),pics(S.s2),pics(S.s7).concat(P.throat),pics(S.s8)];
requestAnimationFrame(function(t){then=t;tick(t)});
load(first).then(function(){root.setAttribute('data-first','');return rest.reduce(function(a,g){return a.then(function(){return load(g)})},Promise.resolve())}).then(function(){root.setAttribute('data-ready','')});
window.TRIP={at:function(p){drive(0);scrollTo(0,top()+p*span());cur=p;render(p);last=p}};
})();
